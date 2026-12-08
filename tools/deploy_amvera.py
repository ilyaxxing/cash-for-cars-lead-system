"""Deploy a prepared client installation through Amvera CLI and its private Git remote."""

from __future__ import annotations

import argparse
import base64
import fcntl
import hashlib
import hmac
import io
import json
import os
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
from dataclasses import dataclass
from pathlib import Path
from urllib.parse import urlsplit

from cryptography.fernet import Fernet

if __package__ in (None, ""):
    sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from tools import deploy
from tools.deploy import DeployError

PLATFORM = {"AMVERA_REGION", "AMVERA_ACCOUNT", "AMVERA_APP", "AMVERA_DB", "AMVERA_CONFIG_KEY"}
S3_KEYS = ("S3_ENDPOINT_URL", "S3_REGION", "S3_BUCKET", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY")
# Only the release's image inputs travel through Git. All client files travel separately.
IMAGE_FILES = [
    "Dockerfile",
    ".dockerignore",
    "requirements.txt",
    "alembic.ini",
    "app",
    "frontend",
    "locales",
    "presets",
    "brand/README.md",
    "deploy/amvera",
]


@dataclass(frozen=True)
class Target:
    region: str
    account: str
    app: str
    db: str
    domain: str

    @classmethod
    def from_env(cls, env: dict[str, str]) -> Target:
        names = []
        for key in ("AMVERA_REGION", "AMVERA_ACCOUNT", "AMVERA_APP", "AMVERA_DB"):
            value = env.get(key, "")
            if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", value):
                raise DeployError(f"Set {key} to its exact Amvera account, region or project slug.")
            names.append(value)
        url = urlsplit(env.get("PUBLIC_URL", ""))
        if (
            not url.hostname
            or url.scheme != "https"
            or url.netloc != url.hostname
            or (
                url.path not in ("", "/")
                or url.query
                or url.fragment
                or url.hostname.endswith((".amvera.tech", ".up.railway.app"))
            )
        ):
            raise DeployError("Set PUBLIC_URL to the client's own HTTPS domain.")
        target = cls(*names, domain=url.hostname)
        db = urlsplit(env.get("DATABASE_URL", ""))
        if (
            target.app == target.db
            or db.hostname != f"cnpg-{target.db}-rw"
            or db.scheme not in ("postgresql", "postgresql+asyncpg", "postgres")
            or not db.username
            or not db.password
            or not db.path.strip("/")
        ):
            raise DeployError(
                "Set DATABASE_URL to this client's private PostgreSQL write endpoint."
            )
        return target

    @property
    def remote(self) -> str:
        return f"https://git.{self.region}.amvera.ru/{self.account}/{self.app}"


def prepare(path: Path) -> tuple[dict[str, str], Target]:
    if not path.resolve().is_relative_to(deploy.ROOT / "clients") or not path.is_file():
        raise DeployError("Use this checkout's private clients/<id>.env file.")
    with (path.parent / (path.name + ".lock")).open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        with tempfile.TemporaryDirectory(dir=path.parent) as tmp:
            draft = Path(tmp) / "settings"
            draft.touch(mode=0o600)
            shutil.copyfile(path, draft)
            result = prepare_settings(draft)
            os.replace(draft, path)
            return result


def prepare_settings(path: Path) -> tuple[dict[str, str], Target]:
    env = deploy.read_env(path)
    target = Target.from_env(env)
    deploy.fill_secrets(path, env)
    if not env.get("AMVERA_CONFIG_KEY"):
        env["AMVERA_CONFIG_KEY"] = Fernet.generate_key().decode()
        deploy.write_env_value(
            path,
            "AMVERA_CONFIG_KEY",
            env["AMVERA_CONFIG_KEY"],
            "Store as an Amvera secret on this client's app.",
        )
    Fernet(env["AMVERA_CONFIG_KEY"])
    photo_storage(env)
    deploy.validate({k: v for k, v in env.items() if k not in PLATFORM})
    return env, target


def photo_storage(env: dict[str, str]) -> dict[str, str]:
    backend = env.get("STORAGE_BACKEND") or "local"
    if backend in ("local", "volume"):
        return {"STORAGE_BACKEND": "volume", "LOCAL_STORAGE_DIR": "/data/uploads"}
    if backend != "s3" or not all(env.get(key) for key in S3_KEYS):
        raise DeployError("For Amvera photos use volume, or s3 with all five S3 settings.")
    endpoint = urlsplit(env["S3_ENDPOINT_URL"])
    if (
        endpoint.scheme != "https"
        or not endpoint.hostname
        or endpoint.username is not None
        or endpoint.path not in ("", "/")
        or endpoint.query
        or endpoint.fragment
    ):
        raise DeployError("S3_ENDPOINT_URL must be the bucket provider's HTTPS endpoint.")
    return {"STORAGE_BACKEND": "s3", **{key: env[key] for key in S3_KEYS}}


def storage_binding(storage: dict[str, str], key: str) -> str:
    if storage["STORAGE_BACKEND"] == "volume":
        return "volume"
    identity = [storage["S3_ENDPOINT_URL"].rstrip("/"), storage["S3_BUCKET"]]
    return hmac.new(key.encode(), json.dumps(identity).encode(), "sha256").hexdigest()


def require_versioning(storage: dict[str, str]) -> None:
    if storage["STORAGE_BACKEND"] != "s3":
        return
    import boto3
    from botocore.config import Config
    from botocore.exceptions import BotoCoreError, ClientError

    try:
        client = boto3.client(
            "s3",
            endpoint_url=storage["S3_ENDPOINT_URL"],
            region_name=storage["S3_REGION"],
            aws_access_key_id=storage["S3_ACCESS_KEY_ID"],
            aws_secret_access_key=storage["S3_SECRET_ACCESS_KEY"],
            config=Config(connect_timeout=5, read_timeout=10, retries={"total_max_attempts": 2}),
        )
        status = client.get_bucket_versioning(Bucket=storage["S3_BUCKET"]).get("Status")
    except (BotoCoreError, ClientError, ValueError):
        raise DeployError(
            "Could not verify the photo bucket. Check HTTPS, credentials and GetBucketVersioning."
        ) from None
    if status != "Enabled":
        raise DeployError("Enable versioning for this client's photo bucket before deploying.")


def configuration(env: dict[str, str], target: Target, sha: str) -> tuple[bytes, str]:
    values = deploy.app_values({k: v for k, v in env.items() if k not in PLATFORM})
    values = {k: v for k, v in values.items() if v}
    values.update(
        APP_ENV="production",
        DATABASE_URL=env["DATABASE_URL"],
        PORT="8000",
        CLIENT_IP_HEADER=env.get("CLIENT_IP_HEADER", ""),
        FORWARDED_ALLOW_IPS="127.0.0.1",
    )
    values.update(photo_storage(env))
    header = values["CLIENT_IP_HEADER"]
    if header and (
        not re.fullmatch(r"[a-zA-Z0-9-]+", header) or header.lower() == "x-forwarded-for"
    ):
        raise DeployError("Use a verified single-address proxy header or leave it blank.")
    assets = {}
    for field in sorted(deploy.CLIENT_FILES.keys() & values.keys()):
        path = deploy.local_file(values[field])
        assets[field] = base64.b64encode(path.read_bytes()).decode()
        values[field] = deploy.uploaded_name(field, values[field])
    payload = {"settings": values, "assets": assets, "target": target.remote}
    key = env["AMVERA_CONFIG_KEY"].encode()
    signature = hmac.new(key, json.dumps(payload, sort_keys=True).encode(), "sha256").hexdigest()
    version = f"{sha}-{signature[:16]}"
    values["GIT_SHA"] = version
    return Fernet(key).encrypt(json.dumps(payload).encode()), version


def run(args: list[str], cwd: Path | None = None) -> str:
    # The caller has selected this one encrypted bundle and validated the target.
    answer = "yes\n" if args[:3] == ["amvera", "upload", "data"] else None
    result = subprocess.run(
        args, cwd=cwd, input=answer, capture_output=True, text=True, check=False
    )
    if (
        result.returncode == 2
        and args[:3] == ["amvera", "psql", "scheduled"]
        and "--enable" in args
        and args[args.index("--enable") + 1 :][:1] == ["true"]
        and re.search(
            r"(?m)^The same value(?:Exception in thread|$)", result.stdout + "\n" + result.stderr
        )
    ):
        return result.stdout
    if result.returncode:
        # CLI errors may echo credentials or private project data.
        raise DeployError(
            f"{' '.join(args[:2])} failed. Check login, region and access, then retry."
        )
    return result.stdout


def cli(target: Target, *args: str) -> str:
    return run(["amvera", *args, "--region", target.region])


def require_database(target: Target) -> None:
    # CLI 1.2.3 can fail to decode billing details in "describe postgresql".
    listing = cli(target, "get", "postgresql")
    for line in listing.splitlines():
        columns = [cell.strip() for cell in line.strip().strip("│|").replace("│", "|").split("|")]
        if (
            len(columns) == 8
            and columns[0].isdigit()
            and columns[2] == target.db
            and columns[6:] == ["POSTGRESQL", target.region]
        ):
            return
    raise DeployError("The selected PostgreSQL cluster was not found in this region.")


def stage_image(repo: Path, sha: str, digest: str, binding: str, version: str) -> None:
    archive = subprocess.check_output(["git", "archive", sha, "--", *IMAGE_FILES], cwd=deploy.ROOT)
    with tarfile.open(fileobj=io.BytesIO(archive)) as tar:
        tar.extractall(repo, filter="data")
    shutil.copyfile(repo / "deploy/amvera/amvera.yaml", repo / "amvera.yaml")
    (repo / ".cfc-version").write_text(version)
    (repo / ".cfc-instance").write_text(binding)
    (repo / "amvera-bundle").write_text(digest)
    with (repo / "Dockerfile").open("a") as docker:
        docker.write(
            '\nCOPY amvera-bundle /srv/\nENTRYPOINT ["python", "-m", "app.amvera_start"]\n'
        )


def check_remote(repo: Path, binding: str) -> None:
    marker = repo / ".cfc-instance"
    if marker.is_file() and not marker.is_symlink() and marker.read_text() == binding:
        return
    if any(p.name != ".git" for p in repo.iterdir()):
        raise DeployError(
            "The Amvera repository is already in use. Select the original or an empty project."
        )


def push_release(repo: Path, message: str) -> None:
    run(["git", "add", "--all"], repo)
    run(
        [
            "git",
            "-c",
            "user.name=Cash for Cars installer",
            "-c",
            "user.email=installer@users.noreply.github.com",
            "-c",
            "commit.gpgsign=false",
            "commit",
            "-m",
            message,
        ],
        repo,
    )
    run(["git", "push", "origin", "HEAD:refs/heads/master"], repo)


def prepare_storage(repo: Path, target: Target, binding: str, empty: bool) -> None:
    # Amvera only creates Data after the first successful application deployment.
    marker = repo / ".cfc-storage-init"
    if not empty and not marker.is_file():
        return
    version = "storage-" + hashlib.sha256(binding.encode()).hexdigest()[:16]
    if empty:
        templates = deploy.ROOT / "deploy/amvera"
        shutil.copyfile(templates / "bootstrap.Dockerfile", repo / "Dockerfile")
        shutil.copyfile(templates / "amvera.yaml", repo / "amvera.yaml")
        (repo / ".cfc-instance").write_text(binding)
        marker.write_text(version)
        (repo / "healthz").write_text(json.dumps({"status": "ok", "version": version}))
        push_release(repo, "Initialize persistent storage")
    print("Waiting for Amvera to initialize the app's Data volume.", flush=True)
    deploy.wait_until_live(target.domain, version, logs=f"amvera logs build --slug {target.app}")


def deploy_client(env: dict[str, str], target: Target, sha: str, *, repair: bool = False) -> None:
    storage = photo_storage(env)
    photo_binding = storage_binding(storage, env["AMVERA_CONFIG_KEY"])
    token, version = configuration(env, target, sha)
    binding = hmac.new(
        env["AMVERA_CONFIG_KEY"].encode(), target.remote.encode(), "sha256"
    ).hexdigest()
    digest = hashlib.sha256(token).hexdigest()
    with tempfile.TemporaryDirectory(prefix="amvera-deploy-") as tmp:
        repo = Path(tmp) / "code"
        run(["git", "clone", "--no-checkout", target.remote, str(repo)])
        refs = run(["git", "branch", "-r"], repo).split()
        if "origin/master" in refs:
            run(["git", "checkout", "-B", "master", "origin/master"], repo)
        elif refs:
            raise DeployError("Expected Amvera's master branch or an empty repository.")
        check_remote(repo, binding)
        storage_marker = repo / ".cfc-photo-storage"
        marker = repo / ".cfc-version"
        if marker.is_file():
            previous = storage_marker.read_text() if storage_marker.is_file() else "volume"
            if previous != photo_binding:
                raise DeployError(
                    "The app already uses a different photo store. Use the original store, "
                    "or rehearse migration on a fresh Amvera app before switching traffic."
                )
        require_versioning(storage)
        domains = cli(target, "get", "domains", "--slug", target.app)
        if not re.search(r"(?<![\w.-])" + re.escape(target.domain) + r"(?![\w.-])", domains):
            raise DeployError("Attach the client's HTTPS domain to this app in Amvera, then retry.")
        require_database(target)
        cli(target, "psql", "scheduled", "--slug", target.db, "--enable", "true")
        if not repair and marker.is_file() and marker.read_text() == version:
            print("This version was already pushed. Checking the existing deployment.", flush=True)
            deploy.wait_until_live(
                target.domain, version, logs=f"amvera logs run --slug {target.app}"
            )
            print("Already healthy. Check the backup history in Amvera.")
            return
        prepare_storage(repo, target, binding, empty=not refs)
        run(["git", "rm", "-r", "--", "."], repo)
        stage_image(repo, sha, digest, binding, version)
        storage_marker.write_text(photo_binding)
        blob = Path(tmp) / f"cfc-{digest}.bin"
        blob.write_bytes(token)
        cli(target, "upload", "data", "--slug", target.app, "--source", str(blob), "--target", "/")
        push_release(repo, f"Deploy {version}")
    deploy.wait_until_live(target.domain, version, logs=f"amvera logs build --slug {target.app}")
    print(f"Healthy: https://{target.domain} ({version}). Database backup schedule requested.")
    print("Confirm the first backup and test a photo and a push on the owner's phone.")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("env_file", type=Path)
    parser.add_argument("--prepare", action="store_true", help="validate and generate keys locally")
    parser.add_argument("--repair", action="store_true", help="upload a fresh bundle and rebuild")
    args = parser.parse_args()
    os.umask(0o077)
    try:
        env, target = prepare(args.env_file)
        if args.prepare:
            print("Settings ready. Copy AMVERA_CONFIG_KEY privately to the app's Amvera secrets.")
            return
        deploy_client(env, target, deploy.git_sha(), repair=args.repair)
    except (DeployError, OSError, subprocess.CalledProcessError, ValueError) as exc:
        if isinstance(exc, DeployError):
            sys.exit(str(exc))
        sys.exit("Check the client files, CLI login and Git access. See docs/deploy-amvera.md.")


if __name__ == "__main__":
    main()
