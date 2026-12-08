# Amvera installation (preview)

This path is in preview. The app ran on Amvera and recovered a test lead from
managed PostgreSQL. [Photo recovery and the phone test](amvera-release-checklist.md)
must pass before stable Amvera support. Offer it when the available
region, payment method and managed hosting fit the business. Tell the person
about the preview before asking them to spend money. Use a release containing
`tools/deploy_amvera.py`. Use the shared business interview in SETUP.md.

## Prepare together

1. Agree on the business's region, own HTTPS domain and one installation per
   business. Check current [app pricing](https://docs.amvera.ru/general/price.html)
   and [PostgreSQL pricing](https://amvera.ru/managedpostgresql). The rehearsal
   used an Initial Plus app, one Initial PostgreSQL replica and its 2 GB disk
   at 490 + 290 + 36 RUB per 30 days. Quote the chosen photo store separately.
   Check its version storage, requests and traffic, plus Amvera builds,
   database disk, the domain and any temporary recovery resources.
   Confirm the actual tariffs in the chosen region and obtain explicit
   permission before creating either project or pushing code.
2. First establish whether the owner already has an account. For a new account, guide registration from [Amvera](https://amvera.ru/), verify the
   account and add funds privately. Check for Git and Amvera CLI. If the CLI
   is missing, explain the installation, obtain permission and follow the
   [official platform instructions](https://docs.amvera.ru/general/cli.html).
   The commands below follow v1.2.3. Have the owner enter credentials in
   their terminal with `amvera login`. Open the terminal at the password prompt for them; explain that typed characters stay invisible. Verify `amvera whoami` and the region.
   If commands stop with exit code 2 and no explanation, check the session with `whoami`. Renew an expired login before retrying. A TLS timeout before the password prompt is a connection problem; test connectivity with certificate verification enabled before asking for the password again. For Git use the project HTTPS remote
   and the OS credential helper. Never embed credentials in its URL.
3. Run `amvera get --region REGION` first, including on resume. Reuse the
   two projects already assigned to this client. CLI v1.2.3 can return exit
   code 2 with "No services found" for an empty region. Other failures need
   investigation. If `tariff list` fails to decode the response, use the
   published rates for the estimate and verify the actual quote in the
   account before submitting a paid action. For a missing app use
   `amvera create project --region REGION`; choose the agreed tariff, one
   instance and an empty repository (skip initial code and configuration).
   For a missing database run `amvera create postgresql --region REGION`.
   For provisioning, start `amvera` in an interactive terminal and enter the
   creation commands at its prompt. In v1.2.3 invoking the creation wizard
   directly can exit after the project name. If the wizard does not show disk
   size and price, select them in the dashboard. Check the region again.
   For a rehearsal in Moscow-1, the database wizard initially selected 18 GB.
   Generate a long, random alphanumeric database password: the dashboard rejects
   punctuation. Disable Superuser Access unless the client requires it. Use a dedicated database
   owner and private write endpoint; keep the database password in a password
   manager. After an interruption check the project list before retrying.
4. Help the owner add their domain in the app's **Domains** tab with HTTPS.
   Verify the exact hostname is free. Read the records shown there, including
   any separate ownership TXT record. Make approved changes where possible
   and wait for DNS and the certificate. The CLI's
   `get domains` reads the result. [Domain instructions](https://docs.amvera.ru/applications/configuration/network.html).
5. Extend the usual private `clients/<id>.env` with `AMVERA_ACCOUNT` (Git
   account slug), `AMVERA_REGION` (for example `msk1`), `AMVERA_APP` and
   `AMVERA_DB` (project slugs). Set `PUBLIC_URL` to the client's real HTTPS
   origin. Check that the HTTPS Git URL in the app's Repository tab matches
   `https://git.<region>.amvera.ru/<account>/<app>`. Privately fill
   `DATABASE_URL` with the dedicated user's PostgreSQL URI, percent-encoding
   special characters in credentials. Use the internal `cnpg-<db>-rw` host
   in the same account and region. Keep the settings and assets in this
   client's ignored directory. Leave `CLIENT_IP_HEADER` empty until the
   provider confirms a header it overwrites; requests may share a rate limit.
6. Choose and configure [photo recovery](#photo-recovery) before deploying.
   Run the local preparation command to validate the settings and save keys.
   Put **AMVERA_CONFIG_KEY** in the app's **Variables → secret** with the same
   name. Use the private interactive CLI prompt if available. If an owner must
   enter the value, guide them directly to the secret field. Keep the existing
   key for updates. Keep passwords and keys out of chat, logs, arguments and Git.

   ```sh
   .venv/bin/python tools/deploy_amvera.py clients/<id>.env --prepare
   ```

## Deploy and update

After approval, run from the selected clean release:

```sh
.venv/bin/python tools/deploy_amvera.py clients/<id>.env
```

The installer checks the app's domain and database, requests scheduled database
backups and, for an empty repository, deploys a small initialization image.
Amvera creates the Data volume on that first deployment. The image exposes
a readiness file and prepares the photos directory. Include this first build
in the estimate. An interrupted invocation can resume from this image.
After the volume is ready, the installer uploads an encrypted settings and branding file into the app's Data
storage, and pushes only release build inputs to its private Git master. The
container verifies the file, opens it with the per-client secret, checks write
access for photos and runs migrations before serving. Health must report the
expected release and configuration and current database revision. Photos go
to the configured store. There is no dependency on GitHub hosting for
client code or on MCP. The delivery commit exists only in the client's Amvera
repository. Keep the private settings file and original assets in secure storage.

Repeat the same command after selecting a compatible new release or changing
the client's settings. A matching published version resumes its health check.
With a failed build check `amvera logs build --slug APP --region REGION`; for
startup use `amvera logs run --slug APP --region REGION`. Fix a missing
secret, Data permissions or database connectivity first. To retry the same
failed build use `amvera rebuild --slug APP --region REGION` after confirming
the build cost. If a bundle was lost, rerun the deployment command with
`--repair` to upload a fresh one and trigger a new build. If Git rejects a concurrent push, rerun after the other
installation finishes. A nonempty unrecognized repository is refused: check
the original account, key and app. Never force-push or delete a live project.
Keep old encrypted bundles for versions that may still run or be rolled back.

## Photo recovery

### Versioned photo bucket

For a new installation, use a dedicated private S3-compatible bucket in a
region approved for client data. Check that the provider supports versioning,
listing and reading versions, and expiry of old versions. Obtain cost approval
first. Enable versioning **before** the first upload. Schedule expiry of
noncurrent versions to match the business's agreed retention period. Keep
current objects available for the application’s normal lead-retention process.
Use encryption at rest and block public access. Keep recovery access with the
client, separately from application credentials.

Set `STORAGE_BACKEND=s3` and fill `S3_ENDPOINT_URL`, `S3_REGION`, `S3_BUCKET`,
`S3_ACCESS_KEY_ID` and `S3_SECRET_ACCESS_KEY` in the private file. The deployer
checks `GetBucketVersioning` with that identity. Grant read, write and ordinary
delete for photos, plus the versioning check. Reserve access to previous
versions, permanent version deletion and lifecycle changes for the client’s
recovery role. Photos get recoverable versions on write without a schedule or
an active Amvera CLI session. Saving versions in the same bucket covers
accidental object removal or overwrite. For loss of the bucket or account,
use a separately approved replica or backup and test it separately.
[Versioning and recovery](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html).

To rehearse recovery, submit a synthetic lead with a photo and record SHA-256
of the full image and thumbnail. Use a completed PostgreSQL backup taken
after submission. On an isolated restore app and restored database, recover
both keys using versions from at or before that database backup. In the
provider console or S3 CLI, list object versions and fetch each selected
`VersionId`, then write the recovered file under the same key in the private
recovery bucket. Compare both SHA-256 values through the restored owner
dashboard. Keep the live app pointed at its original store throughout the
rehearsal.
For recovery in place, copy a known good version forward as the current
version. Preserve existing versions.
[Recovering previous versions](https://docs.aws.amazon.com/AmazonS3/latest/userguide/RestoringPreviousVersions.html).

With an AWS CLI-compatible provider the installer can replay an approved
list of object keys and version IDs into the isolated bucket. For each
original or thumbnail, run this from a private temporary directory with
an authenticated recovery profile. Set `FILE` to a separate local path for
each object and compare its SHA-256 with the stored test value before upload.

```sh
aws --profile "$RECOVERY_PROFILE" --endpoint-url "$S3_ENDPOINT_URL" s3api get-object \
  --bucket "$SOURCE_BUCKET" --key "$PHOTO_KEY" --version-id "$VERSION_ID" "$FILE"
aws --profile "$RECOVERY_PROFILE" --endpoint-url "$S3_ENDPOINT_URL" s3api put-object \
  --bucket "$RECOVERY_BUCKET" --key "$PHOTO_KEY" --content-type image/jpeg --body "$FILE"
```

Verify the source and recovery bucket names before each write. Use credentials
that can read the original version and write only to the recovery bucket.
For a retry, compare the destination first and leave a byte-identical object
in place. Remove temporary local files after the rehearsal.

The installer refuses to switch an existing app to a different photo store
during an update. A migration from Data needs a fresh recovery rehearsal,
the original keys copied to the new store, and a checked cutover on the
business’s domain. Retain the old store through the agreed rollback period.

### Existing Data installations

The volume mode keeps photos in `/data/uploads`. In the cloud rehearsal the
volume and its photos exported correctly, but preparing the automatic snapshot
returned “Not found” twice. Amvera documents daily snapshots on Initial Plus
and higher, with two days of retention, and warns that changed file ownership
or permissions may prevent backup reads. The bootstrap changes ownership of
`/data/uploads` to the unprivileged application user; the rehearsal does not
establish whether that caused the error. To confirm, repeat with a completed
snapshot from **after** a synthetic upload, compare a provider-owned fixture
with app-created photos, and provide Amvera support with the snapshot time,
region and project ID if preparation fails.

Manual fallback: privately export the whole volume using
`amvera download data --slug APP --target PRIVATE_ARCHIVE.zip --region REGION`.
Validate the archive and restore its `uploads/` tree to a clean approved
volume. Check both photo hashes. Keep the archive and deployment key in
separate secure storage. Amvera CLI sessions expire, so an unattended export
using an interactive session needs monitoring and renewal.
[Amvera Data and permissions](https://docs.amvera.ru/common_questions/data.html).

## Verify and hand over

- Review the client privacy policy with the owner: photos in Data backups survive
  deletion until backup rotation. Record the actual retention windows.
- Check the database Backups tab
  for the enabled schedule and the first completed backup (it can appear the
  next day). A successful scheduling command alone does not prove recoverability.
  After a database stop/start recheck the schedule. [Database restore](https://docs.amvera.ru/databases/postgreSQL.html)
  creates a new billable cluster. In the restore dialog, check the compute plan and disk size against the source before applying. The wizard can select a more expensive plan and a larger disk. Update the private DB slug and URL together, then redeploy and read a known lead.
- Confirm a recoverable copy for the chosen [photo store](#photo-recovery).
  Keep the private settings file, original assets and restoration credentials
  under separate client-owned access. Handle temporary charges and copies of
  personal data with the owner.
- Follow SETUP steps 7–9 on the custom domain. Check form, test lead, upload,
  dashboard, owner password change and the [phone test](../SETUP.md#step-8-the-owners-phone). In a test
  instance verify that a photo survives an approved restart and update. Verify
  the proxy supplies a trustworthy client address before accepting public traffic.
- The business owns both projects and the domain from day one. If support is
  agreed, grant the installer only the necessary access to both projects.
  Record verified backup dates, restoration procedure and remaining checks
  in the handover. Keep the preview label until the
  [release checks](amvera-release-checklist.md) pass.
