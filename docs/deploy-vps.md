# Deploy on a server of the client's own

Use this option if the client's lawyer confirms that seller data must stay
in the country, if the business cannot pay for Railway, or if it prefers
its own server. The instance is the same app as on Railway; only
where it runs differs. [SETUP.md](../SETUP.md) drives these steps for an
installer.

One command deploys and updates it, `tools/deploy_vps.py`, with the client's
settings file in and a working address out, as `tools/deploy.py` does for
Railway ([Deploy and run an instance](deploy.md)).

## Before you start

Ask whether the client already has a hosting account and a suitable server.
For a new server, compare providers in the chosen country, show a specific
plan and its recurring price, and provide the selected provider's official
signup link. Guide the owner through registration and payment after approval.
Reuse a suitable dedicated server after verifying access and available disk.
Follow the shared [domain and account steps](../SETUP.md#accounts-tools-and-domain).

- **A server in the client's name**: Ubuntu 24.04, 2 GB of memory (the build
  needs it), 20 GB of disk and a public IPv4 address, at a provider in the
  client's country. Any provider works.
- **SSH access with a key.** The installer's public key
  (`~/.ssh/id_ed25519.pub`; `ssh-keygen -t ed25519` makes one) is added when
  the server is created, in the provider's panel, or once with
  `ssh-copy-id root@<address>` and the root password. The script signs in with
  the key only.
- **The client's domain, pointing at the server**: an A record such as
  `buy.example.com` → `203.0.113.10` at the registrar, before the first
  deploy. Caddy gets the HTTPS certificate for it, which needs the record in
  place.
- This repository with the Python environment from
  [local setup](development.md#local-setup), and a clean git checkout of the
  commit to ship.

## Settings

The client's settings file is the same as for Railway (`.env.example`), plus:

```bash
VPS_HOST=root@203.0.113.10          # the server, over SSH
PUBLIC_URL=https://buy.example.com   # required: the client's domain
DOCKER_MIRROR=                      # optional, see below
BACKUP_DAYS=14                      # optional: how long the daily dumps are kept
```

The script fills in `SECRET_KEY`, the VAPID keys and `POSTGRES_PASSWORD` the
first time and writes them back into the file; keep them, as on Railway.

Where Docker Hub is slow or closed, `DOCKER_MIRROR` names a mirror the server
pulls images through: the hosting provider's own, if it has one, or
`https://mirror.gcr.io`.

## Deploy

```bash
.venv/bin/python tools/deploy_vps.py clients/acme.env
```

It checks the code, the settings (as production loads them, with the
client's own files) and that the domain points at the server; installs
Docker if it is missing (Ubuntu's packages); uploads exactly the commit with
the client's own files and the settings (over SSH's stdin, never on a
command line) to `/opt/cash-for-cars/<name>/`; starts
[deploy/vps/compose.yaml](../deploy/vps/compose.yaml); waits until
`https://<domain>/healthz` reports the commit and the latest migration; and
checks that the daily dump runs. Its last lines say so (`backups:`), or show
**Backups are OFF** with the command for the dump's log. The
first run takes 5-15 minutes, most of it the build.

On the server:

- `app`: the same image as on Railway; migrations run before it answers.
- `db`: PostgreSQL 16 in a Docker volume.
- `backup`: a dump of the database every day, kept `BACKUP_DAYS` days, in
  the `backups` volume.
- `caddy`: HTTPS with a certificate it gets and renews, in front of the app.
  It passes the visitor's address in `X-Real-IP` from the connection itself
  (`CLIENT_IP_HEADER`), never from what a visitor sends.

Photos are kept in a volume (`STORAGE_BACKEND=volume`), as they would be in
Railway's bucket, and are not in the dumps: they are working material that
retention erases anyway.

## Updating

**Installing for a client**, with no code changes of your own: move to the
newest release using [the setup instructions](../SETUP.md#select-the-release), then run the same command again. There are no checks to run:
they need Node, Docker and gitleaks, which an installer does not.

```bash
.venv/bin/pip install -q -r requirements.txt
.venv/bin/python tools/deploy_vps.py clients/acme.env
```

**Changed the code yourself**: commit it (the deploy uploads exactly the
checked-out commit) and run the checks before deploying:

```bash
tools/check.sh
.venv/bin/python tools/deploy_vps.py clients/acme.env
```

A business with texts of its own in another language (`LOCALE_FILE`): a
release can add texts, and a translation made before it does not have them.
The deploy stops before it uploads anything and lists the ones the file
lacks. Add them in that language (`countries/<code>/texts.json` has them for
the countries that ship, `locales/en.json` in English) and run it again. A
form of its own (`PRESET_FILE`) keeps its questions and their order; what a
release changed in the shipped forms is in its notes.

Migrations run before the new version starts serving.

## Logs, backups, restore

The script prints the command for the app's log at the end:

```bash
ssh root@203.0.113.10 'docker compose -p <name> logs app'
```

The dumps are on the server itself (`app-<date>.sql.gz` in the `backups`
volume), next to the database they copy.

**Keep a copy off the server**: if the server is lost, its dumps go with it.
The simplest way is the hosting provider's automatic backups or snapshots of
the server, if it offers them: they cover the photos volume too, which the
dumps do not. Otherwise copy the newest dump to your own computer now and
then:

```bash
ssh root@203.0.113.10 'cd /opt/cash-for-cars/<name> && docker compose -p <name> --project-directory . -f src/deploy/vps/compose.yaml exec -T backup sh -c "cat \$(ls -1t /backups/app-*.sql.gz | head -n 1)"' > app-latest.sql.gz
```

A copy holds sellers' personal data: keep it somewhere private, and delete
copies older than `BACKUP_DAYS`, so none outlives the time the privacy policy
promises.

To restore a dump, from `/opt/cash-for-cars/<name>` on the server:

```bash
compose="docker compose -p <name> --project-directory . -f src/deploy/vps/compose.yaml"
$compose stop app
$compose exec -T db psql -U app -d app -c 'DROP SCHEMA public CASCADE; CREATE SCHEMA public;'
$compose exec -T backup sh -c 'gunzip -c /backups/app-<date>.sql.gz' | $compose exec -T db psql -U app -d app
$compose start app
```

## Hand over

The client owns the server and the domain. The installer's key is the only
way in: with a support plan it stays; without one, the client removes it in
the provider's panel or from `/root/.ssh/authorized_keys`. The settings file
stays with whoever supports the system, as with Railway.
