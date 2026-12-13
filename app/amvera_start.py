"""Load this deployment's authenticated client settings before the image's normal CMD."""

import base64
import hashlib
import json
import os
import sys
import tempfile
from pathlib import Path

from cryptography.fernet import Fernet, InvalidToken


def load_bundle(key: str, token: bytes, digest: str, directory: Path) -> dict[str, str]:
    if hashlib.sha256(token).hexdigest() != digest:
        raise ValueError("incomplete configuration upload")
    payload = json.loads(Fernet(key).decrypt(token))
    settings = payload["settings"]
    for field, encoded in payload["assets"].items():
        path = directory / Path(settings[field]).name
        path.write_bytes(base64.b64decode(encoded, validate=True))
        settings[field] = str(path)
    return settings


def main() -> None:
    try:
        digest = Path("/srv/amvera-bundle").read_text().strip()
        settings = load_bundle(
            os.environ.pop("AMVERA_CONFIG_KEY"),
            Path(f"/data/cfc-{digest}.bin").read_bytes(),
            digest,
            Path(tempfile.mkdtemp(prefix="cfc-brand-")),
        )
        if settings["STORAGE_BACKEND"] == "volume":
            uploads = Path("/data/uploads")
            uploads.mkdir(exist_ok=True)
            with tempfile.TemporaryFile(dir=uploads):
                pass
    except (KeyError, ValueError, OSError, InvalidToken):
        sys.exit("Check the Amvera configuration secret, Data upload and volume permissions.")
    os.environ.update(settings)
    os.execvp(sys.argv[1], sys.argv[1:])


if __name__ == "__main__":
    main()
