"""Exercise the client boundary, release packaging and retry decisions without a cloud account."""

import hashlib
import io
import tarfile

import pytest
from cryptography.fernet import Fernet, InvalidToken

from app import qr
from app.amvera_start import load_bundle
from tools import deploy_amvera as amvera

SHA = "a" * 40
VERSIONED_BUCKET = {
    "STORAGE_BACKEND": "s3",
    "S3_ENDPOINT_URL": "https://objects.example.com",
    "S3_REGION": "test-region",
    "S3_BUCKET": "buyer-photos",
    "S3_ACCESS_KEY_ID": "fixture",
    "S3_SECRET_ACCESS_KEY": "fixture-only",
}


@pytest.fixture
def installation(tmp_path, monkeypatch):
    monkeypatch.setattr(amvera.deploy, "ROOT", tmp_path)
    path = tmp_path / "clients/test.env"
    path.parent.mkdir()
    path.write_text(
        "AMVERA_ACCOUNT=installer\nAMVERA_REGION=msk1\nAMVERA_APP=buyer\nAMVERA_DB=buyer-db\n"
        "DATABASE_URL=postgresql://buyer:test@cnpg-buyer-db-rw/buyer\n"
        "PUBLIC_URL=https://buy.example.com\nOWNER_PASSWORD=fixture-only\n"
        "OPERATOR_NAME=Example\nOPERATOR_EMAIL=owner@example.com\n"
    )
    return path


def test_preparation_is_private_repeatable_and_atomic(installation):
    first, _ = amvera.prepare(installation)
    second, _ = amvera.prepare(installation)
    assert first == second
    assert installation.stat().st_mode & 0o777 == 0o600
    installation.write_text(installation.read_text().replace("OWNER_PASSWORD=fixture-only", ""))
    original = installation.read_bytes()
    with pytest.raises(amvera.DeployError):
        amvera.prepare(installation)
    assert installation.read_bytes() == original


@pytest.mark.parametrize(
    "line",
    [
        "PUBLIC_URL=https://demo.msk1.amvera.tech",
        "PUBLIC_URL=https://user@buy.example.com",
        "DATABASE_URL=postgresql://buyer:test@cnpg-another-rw/buyer",
        "AMVERA_REGION=../other",
    ],
)
def test_target_validation(installation, line):
    env = amvera.deploy.read_env(installation)
    key, value = line.split("=", 1)
    env[key] = value
    with pytest.raises(amvera.DeployError):
        amvera.Target.from_env(env)


def test_settings_and_assets_roundtrip(installation, tmp_path):
    env, target = amvera.prepare(installation)
    src = tmp_path / "policy.md"
    src.write_text("Client policy")
    env["PRIVACY_POLICY_FILE"] = str(src)
    token, version = amvera.configuration(env, target, SHA)
    assert b"fixture-only" not in token
    digest = hashlib.sha256(token).hexdigest()
    with pytest.raises(InvalidToken):
        load_bundle(Fernet.generate_key().decode(), token, digest, tmp_path)
    with pytest.raises(ValueError):
        load_bundle(env["AMVERA_CONFIG_KEY"], token[:-1], digest, tmp_path)
    values = load_bundle(env["AMVERA_CONFIG_KEY"], token, digest, tmp_path)
    assert values["GIT_SHA"] == version
    assert values["STORAGE_BACKEND"] == "volume"
    assert values["LOCAL_STORAGE_DIR"] == "/data/uploads"
    assert values["DATABASE_URL"] == env["DATABASE_URL"]
    assert "AMVERA_CONFIG_KEY" not in values
    assert amvera.Path(values["PRIVACY_POLICY_FILE"]).read_text() == "Client policy"
    assert amvera.configuration(env, target, SHA)[1] == version
    env["BRAND_NAME"] = "Updated"
    assert amvera.configuration(env, target, SHA)[1] != version


def test_only_data_upload_gets_confirmation(monkeypatch):
    inputs = []

    def invoke(args, **kwargs):
        inputs.append(kwargs["input"])
        return amvera.subprocess.CompletedProcess(args, 0, "", "")

    monkeypatch.setattr(amvera.subprocess, "run", invoke)
    amvera.run(["amvera", "upload", "data", "--slug", "test-app"])
    amvera.run(["git", "push", "origin", "HEAD:refs/heads/master"])
    assert inputs == ["yes\n", None]


def test_versioned_bucket_passes_only_in_the_encrypted_configuration(installation, tmp_path):
    env, target = amvera.prepare(installation)
    env.update(VERSIONED_BUCKET)
    token, _ = amvera.configuration(env, target, SHA)
    values = load_bundle(
        env["AMVERA_CONFIG_KEY"], token, hashlib.sha256(token).hexdigest(), tmp_path
    )
    assert VERSIONED_BUCKET.items() <= values.items()
    key = env["AMVERA_CONFIG_KEY"]
    marker = amvera.storage_binding(values, key)
    assert marker == amvera.storage_binding({**values, "S3_ACCESS_KEY_ID": "rotated"}, key)
    assert marker != amvera.storage_binding({**values, "S3_BUCKET": "another-buyer"}, key)
    assert "buyer-photos" not in marker


@pytest.mark.parametrize("status", ["Enabled", "Suspended", None, "AccessDenied"])
def test_versioning_is_required_before_deployment(monkeypatch, status):
    import boto3
    from botocore.exceptions import ClientError

    class Bucket:
        def get_bucket_versioning(self, *, Bucket):
            assert Bucket == VERSIONED_BUCKET["S3_BUCKET"]
            if status == "AccessDenied":
                raise ClientError({"Error": {"Code": status}}, "GetBucketVersioning")
            return {"Status": status} if status else {}

    monkeypatch.setattr(boto3, "client", lambda *args, **kwargs: Bucket())
    if status == "Enabled":
        amvera.require_versioning(VERSIONED_BUCKET)
    else:
        with pytest.raises(amvera.DeployError, match=r"versioning|GetBucketVersioning"):
            amvera.require_versioning(VERSIONED_BUCKET)


def test_wrong_bucket_requires_planned_migration(installation, monkeypatch):
    env, target = amvera.prepare(installation)
    env.update(VERSIONED_BUCKET)
    events = []

    def run(args, cwd=None):
        events.append(args[:2])
        if args[:2] == ["git", "clone"]:
            repo = amvera.Path(args[-1])
            repo.mkdir()
            (repo / ".cfc-version").write_text("legacy-volume-release")
        return "origin/master" if args[:2] == ["git", "branch"] else ""

    monkeypatch.setattr(amvera, "run", run)
    monkeypatch.setattr(amvera, "check_remote", lambda *args: None)
    with pytest.raises(amvera.DeployError, match="different photo store"):
        amvera.deploy_client(env, target, SHA)
    assert events == [["git", "clone"], ["git", "branch"], ["git", "checkout"]]


def test_already_enabled_backup_schedule(monkeypatch):
    result = amvera.subprocess.CompletedProcess(
        [], 2, "Current region: msk1\n", 'The same valueException in thread "main"'
    )
    monkeypatch.setattr(amvera.subprocess, "run", lambda *a, **kw: result)
    args = ["amvera", "psql", "scheduled", "--slug", "test-db", "--enable", "true"]
    assert amvera.run(args) == result.stdout
    with pytest.raises(amvera.DeployError):
        amvera.run(["amvera", "upload", "data"])
    result.stderr = "Connection failed"
    with pytest.raises(amvera.DeployError):
        amvera.run(args)


def test_remote_binding_and_printed_domain(tmp_path):
    amvera.check_remote(tmp_path, "first")
    (tmp_path / ".cfc-instance").write_text("first")
    amvera.check_remote(tmp_path, "first")
    with pytest.raises(amvera.DeployError):
        amvera.check_remote(tmp_path, "other")
    assert qr.plan("https://test.msk1.amvera.tech", "card").problems


@pytest.mark.parametrize(
    "scenario", ["first", "resume", "wrong-domain", "wrong-db", "wrong-region", "backup-failure"]
)
def test_deploy_order_and_resume(installation, monkeypatch, scenario):
    env, target = amvera.prepare(installation)
    events = []
    token, version = amvera.configuration(env, target, SHA)
    monkeypatch.setattr(amvera, "configuration", lambda *args: (token, version))

    def run(args, cwd=None):
        events.append(tuple(args[:2]))
        if args[:2] == ["git", "clone"]:
            repo = amvera.Path(args[-1])
            repo.mkdir()
            if scenario == "resume":
                (repo / ".cfc-version").write_text(version)
                import hmac

                (repo / ".cfc-instance").write_text(
                    hmac.new(
                        env["AMVERA_CONFIG_KEY"].encode(), target.remote.encode(), "sha256"
                    ).hexdigest()
                )
        if args[:2] == ["git", "branch"] and scenario == "resume":
            return "origin/master"
        if args[:3] == ["amvera", "get", "domains"]:
            return "other.example.com" if scenario == "wrong-domain" else target.domain
        if args[:3] == ["amvera", "get", "postgresql"]:
            slug = "other-cluster" if scenario == "wrong-db" else target.db
            region = "other-region" if scenario == "wrong-region" else target.region
            return f"│ 7 | {target.db} | {slug} | RUNNING | 1 | 1 | POSTGRESQL | {region} │"
        if args[:2] == ["amvera", "psql"] and scenario == "backup-failure":
            raise amvera.DeployError("backup failed")
        if args[:2] == ["amvera", "upload"]:
            assert amvera.Path(args[args.index("--source") + 1]).read_bytes() == token
        return ""

    monkeypatch.setattr(amvera, "run", run)
    monkeypatch.setattr(amvera, "prepare_storage", lambda *a, **kw: events.append(("storage",)))
    monkeypatch.setattr(amvera, "stage_image", lambda *args: events.append(("stage",)))
    monkeypatch.setattr(
        amvera.deploy, "wait_until_live", lambda *a, **kw: events.append(("health",))
    )
    if scenario in ("wrong-domain", "wrong-db", "wrong-region", "backup-failure"):
        with pytest.raises(amvera.DeployError):
            amvera.deploy_client(env, target, SHA)
        assert ("amvera", "upload") not in events
        assert ("git", "push") not in events
    else:
        amvera.deploy_client(env, target, SHA)
        assert events[-1] == ("health",)
        if scenario == "resume":
            assert ("git", "push") not in events
        else:
            assert events.index(("amvera", "upload")) < events.index(("git", "push"))


def test_storage_init_resumes_without_an_extra_push(tmp_path, installation, monkeypatch):
    env, target = amvera.prepare(installation)
    root = amvera.Path(amvera.__file__).resolve().parents[1]
    monkeypatch.setattr(amvera.deploy, "ROOT", root)
    events = []
    monkeypatch.setattr(amvera, "push_release", lambda *args: events.append("push"))
    monkeypatch.setattr(amvera.deploy, "wait_until_live", lambda *a, **kw: events.append("wait"))
    amvera.prepare_storage(tmp_path, target, "binding", empty=True)
    assert (tmp_path / ".cfc-instance").read_text() == "binding"
    assert (tmp_path / "healthz").is_file()
    assert env["AMVERA_CONFIG_KEY"] not in (tmp_path / "Dockerfile").read_text()
    amvera.prepare_storage(tmp_path, target, "binding", empty=False)
    (tmp_path / ".cfc-storage-init").unlink()
    amvera.prepare_storage(tmp_path, target, "binding", empty=False)
    assert events == ["push", "wait", "wait"]


def test_delivery_tree_contains_only_image_inputs(tmp_path, monkeypatch):
    root = amvera.deploy.ROOT
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w") as tar:
        for name in ("Dockerfile", "deploy/amvera", ".dockerignore"):
            tar.add(root / name, arcname=name)

    def archive(args, cwd):
        assert args[:4] == ["git", "archive", SHA, "--"]
        assert "clients" not in args and ".env" not in args
        return buf.getvalue()

    monkeypatch.setattr(amvera.subprocess, "check_output", archive)
    amvera.stage_image(tmp_path, SHA, "digest", "binding", "revision")
    assert (tmp_path / "amvera.yaml").read_bytes() == (
        root / "deploy/amvera/amvera.yaml"
    ).read_bytes()
    assert (tmp_path / "amvera-bundle").read_text() == "digest"
    assert (
        'ENTRYPOINT ["python", "-m", "app.amvera_start"]' in (tmp_path / "Dockerfile").read_text()
    )
