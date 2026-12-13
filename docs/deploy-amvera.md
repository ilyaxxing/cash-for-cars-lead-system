# Amvera installation (preview)

Amvera is an opt-in preview. The Moscow-1 rehearsal confirmed delivery from a
local checkout through Amvera CLI and private Git, managed PostgreSQL, HTTPS,
photo recovery with Yandex Object Storage and a lead notification on a locked
iPhone. [Other checks are still open](amvera-release-checklist.md). Start with a
synthetic lead and tell the owner about the manual account, database and DNS
steps before anyone pays. Follow the [shared setup guide](../SETUP.md) for the
business interview. Choose a published release that contains `tools/deploy_amvera.py`.
The business owns the accounts and data from day one.

## Prepare together

1. **Check what exists.** Ask whether the business already has an Amvera account,
   a domain and a suitable photo storage account. Reuse an unused subdomain of
   its site where possible. If a domain is missing, help compare registration
   and renewal costs before purchase. Agree on the data region for the app,
   database, photos and backups. For Yandex Object Storage, a separate
   [Yandex Cloud account and active billing account](#yandex-object-storage)
   are needed. Start registrations only for the chosen providers.
2. **Quote costs, then verify the exact offer.** In Moscow-1 the rehearsal used
   an Initial Plus app for 490 RUB, one Initial PostgreSQL replica for 290 RUB
   and its 2 GB disk for 36 RUB per 30 days. The two services and disk totalled
   816 RUB per 30 days (about 13.60 RUB for 12 hours of runtime), before builds,
   optional restoration resources, domains and photo storage. This is the
   rehearsal configuration. Look up [current Amvera prices](https://amvera.ru/pricing)
   and the photo provider's pricing for the initial estimate. After sign-in,
   confirm the currency, region, plans, disk size and rates in the account.
   For a test give the owner a separate spend limit, duration and cleanup plan.
   Get explicit permission before creating resources, adding funds or starting
   a billable deployment.
3. **Establish access.** If the owner has no Amvera account, guide them from
   [Amvera](https://amvera.ru/) through registration, verification and private
   billing. Check Git and `amvera --version` locally. If needed, install the CLI
   using [Amvera's instructions](https://docs.amvera.ru/general/cli.html). The
   commands below were tested with v1.2.3. Verify `amvera whoami` without
   showing account details in chat. If sign-in is needed, open a real terminal
   at `amvera login` for the owner. At `Password:` they type the Amvera password
   there and press Enter. The characters stay invisible. Treat a TLS error
   before the prompt as a [connection problem](#when-the-region-or-login-is-unavailable).
   Keep CLI and Git credentials in the owner's session or OS credential store.
   Before provisioning, also verify access to the chosen photo provider and
   confirm its active billing and region. For Yandex, start with step 1 in
   [Yandex Object Storage](#yandex-object-storage).
4. **Create or resume the two projects.** Run `amvera get --region REGION`
   first, including after any interrupted wizard. v1.2.3 may use exit code 2
   for an empty list. Trust the exact project, region and current state in the
   regional list and dashboard. A single `describe` response can be stale.
   Compare the approved quote before confirming either project.

   - **Application.** Open `amvera` in a real terminal, then enter
     `create project --region REGION` at the `amvera-sh:>` prompt. Confirm
     the requested project name and the exact highlighted tariff. If you
     cannot verify the selection, leave the terminal at that prompt for the
     owner. At `Would you like to add configuration?`, explicitly choose
     **No**. The project should have one requested replica and an empty Git
     repository. The release already supplies its Docker configuration.
     If you accidentally open the environment list, cancel and check the
     regional project list before retrying. Expect 0 running replicas before
     the first build. One-shot `amvera create project` can exit after the name.
   - **PostgreSQL.** Use the dashboard wizard if the CLI does not show both
     disk size and cost. Select the same region as the app and confirm the
     compute tariff and disk in GB before moving on. In the rehearsal the
     dashboard defaulted to Miami-0 and showed 18 GB after selecting Moscow-1.
     On the configuration page, **Cluster
     size** is the number of replicas. Use one replica for this configuration,
     a dedicated database and username, and a long random alphanumeric database
     password. Disable **Superuser Access**. Keep the password in the client's
     password manager. Wait for `RUNNING` and 1/1 before deployment. Use the
     private write endpoint for the app and leave public database access off.
5. **Connect the business domain.** Open the app's **Domains** tab and choose
   **HTTPS** and **Own domain**. Read the actual records from the wizard. For a
   subdomain use the displayed CNAME and the separate ownership TXT record if
   shown. With Cloudflare set the CNAME to **DNS only** for this setup. Keep
   changes limited to approved names. Verify both records in public DNS before
   pressing **Apply**. Read back the domain with
   `amvera get domains --slug APP --region REGION` and check its certificate.
   A valid certificate and HTTP 503 can appear before the app is running.
   [Amvera domain instructions](https://docs.amvera.ru/applications/configuration/network.html).
6. **Prepare the private settings.** Extend `clients/<id>.env` with
   `AMVERA_ACCOUNT` (Git account slug), `AMVERA_REGION` (for example `msk1`),
   `AMVERA_APP` and `AMVERA_DB` (project slugs). Set `PUBLIC_URL` to the
   business's HTTPS origin. Confirm that the Repository tab shows
   `https://git.<region>.amvera.ru/<account>/<app>` and run
   `git -c credential.useHttpPath=true ls-remote REMOTE` using that exact URL.
   An empty result with exit code 0 is expected for a new project. Git and the Amvera CLI can request separate sign-ins. If Git
   needs credentials, use its private terminal prompt and an OS credential
   helper scoped to the repository path. Never put credentials in the URL.
   A 404 during provisioning can mean the repo is not ready yet. Recheck the
   region, name and state before trying a password again.

   Set `DATABASE_URL` to the dedicated user's PostgreSQL URI at
   `cnpg-<db>-rw`, the same account and region. Percent-encode special
   characters if using an existing password. Keep the file and assets under
   the checkout's ignored `clients/` directory. Leave `CLIENT_IP_HEADER`
   empty until the provider confirms a header it writes and overwrites at
   the trusted proxy. With the default, visitors can share one rate limit.
7. **Prepare photo storage and the app secret.** Complete
   [photo storage and recovery](#photo-recovery) for this client, then run:

   ```sh
   .venv/bin/python tools/deploy_amvera.py clients/<id>.env --prepare
   ```

   Save `AMVERA_CONFIG_KEY` as a secret on this app in **Variables**. In the
   interactive `amvera` shell use `env add --slug APP --region REGION` and
   select secret storage. If you cannot use the private terminal prompt,
   guide the owner directly to the secret field in the dashboard. Verify the
   name and secret flag with the value hidden. Keep the original key for
   updates. Keep passwords, static access keys and private settings out of
   chat, screenshots, logs, arguments and Git.

## When the region or login is unavailable

- A working dashboard sign-in does not establish that the regional API or
  private Git is reachable. A TLS timeout, reset or `SSL_ERROR_SYSCALL`
  before a password prompt needs a connection check first. Check the URL,
  selected region, network and provider status. An HTTPS response such as
  HTTP 401 to an unauthenticated API request shows the certificate and
  connection worked. It does not confirm the tariff or credentials.
- If a VPN is needed for the assistant, keep it running. Use a permitted
  direct route limited to the provider, or another approved network or device
  for the browser step. On macOS an installer can compare an unauthenticated
  request with `curl --interface` on the active Wi-Fi interface (often `en0`).
  This diagnostic applies to that request only. In the rehearsal, the CLI,
  Git and test HTTPS checks used a separate local route while the VPN stayed
  on. The isolated browser needed its own sign-in. Recheck the CLI, Git and
  the business's HTTPS address after changing routes. The build and runtime
  logs can use a separate provider host. Yandex sign-in worked on the owner's
  phone when the desktop route failed. Keep TLS verification on.
  If the tools cannot access the provider's window, give the owner the exact
  step and verify its result once they return.
- If `whoami` fails after a working TLS connection, renew the CLI login.
  If the CLI shows a stack trace and `No services found`, verify the region
  and list before deciding the account is empty. If `tariff list` cannot
  decode its response or the cabinet shows that tariffs are unavailable,
  use published rates only for an estimate. Wait for a current quote in the
  approved region. Use a different region only with the owner's explicit
  agreement and the data-location check.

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
container authenticates the file with the per-client secret and runs
migrations before serving. It checks local photo-volume write access when
using Data. The installer checks S3 versioning before delivery. Confirm an
actual upload after startup. Check `/healthz` for the expected release and
configuration and the database revision. There is no dependency on GitHub hosting for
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
Monitor Data usage and keep encrypted bundles for active versions and the
approved rollback window. Review older bundles after checking which versions
are still in use.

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

### Yandex Object Storage

1. Ask whether the business already has Yandex Cloud. If not, guide the owner
   through [registration and billing](https://yandex.cloud/en/docs/getting-started/)
   in their name. They complete personal sign-in, verification, any card
   binding or top-up, and accept charges in the provider's page. Verify the
   cloud is connected to its active billing account. Treat grant eligibility
   as account-specific. Quote [storage, requests and traffic](https://yandex.cloud/en/docs/storage/pricing)
   for the expected usage and region.
2. In [Object Storage](https://yandex.cloud/en/docs/storage/operations/buckets/create),
   create a dedicated **Standard** bucket in the approved region. Keep reading
   objects, listing objects and viewing settings private. Enable [versioning](https://yandex.cloud/en/docs/storage/operations/buckets/versioning)
   before the first upload. Verify encryption and the approved [expiry rules](https://yandex.cloud/en/docs/storage/operations/buckets/lifecycles)
   for old versions. Keep the current files available for normal retention.
3. Use a dedicated service account and a static key for the app. Scope its
   policy to this bucket, with `GetBucketVersioning` on the bucket and
   `GetObject`, `PutObject` and `DeleteObject` on its photo keys. Verify these
   permissions with the real provider before handover. Keep version recovery,
   permanent version deletion, and changes to versioning or lifecycle with
   the owner's separate recovery identity. A broad `storage.editor` role was
   used on the disposable test bucket. It exceeds the app's intended access.
   [Yandex policy actions](https://yandex.cloud/en/docs/storage/s3/api-ref/policy/actions).
4. Enter the key only in the private settings file. For the Russia region
   the Yandex endpoint is `https://storage.yandexcloud.net` and the S3 region
   is `ru-central1`. Use the bucket name on its own. If the owner has to copy
   the generated secret, take them to the exact private field or local file.

### Configure and verify recovery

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

- Review the privacy policy with the owner. Previous S3 versions and Data
  backups may retain deleted photos. Record the actual retention windows and
  check lifecycle settings on a disposable test object before accepting real data.
- Check the database Backups tab
  for the enabled schedule and the first completed backup (it can appear the
  next day). A successful scheduling command alone does not prove recoverability.
  After a database stop/start recheck the schedule. [Database restore](https://docs.amvera.ru/databases/postgreSQL.html)
  creates a new billable cluster. In the restore dialog, check the compute plan and disk size against the source before applying. The wizard can select a more expensive plan and a larger disk. Update the private DB slug and URL together, then redeploy and read a known lead.
- Confirm a recoverable copy for the chosen [photo store](#photo-recovery).
  Keep the private settings file, original assets and restoration credentials
  under separate client-owned access. Handle temporary charges and copies of
  personal data with the owner.
- Follow SETUP steps 7–9 on the custom domain. Check the form, a synthetic
  lead, both photo sizes, dashboard, owner password change and the
  [phone test](../SETUP.md#step-8-the-owners-phone). Confirm a locked-screen
  alert opens that lead and omits the seller's name and phone. Provider
  acceptance alone does not establish display on the phone.
- Keep an unvalidated Amvera pilot on synthetic data. Before sending public
  traffic, verify that the trusted proxy reliably identifies visitors for
  rate limiting, that the app's storage credential cannot purge the recovery
  versions, and that the owner's restore procedure works. A shared proxy
  address can cause unrelated sellers or the owner to share a limit.
- The business owns both projects and the domain from day one. If support is
  agreed, grant the installer only the necessary access to both projects.
  Record verified backup dates, restoration procedure and remaining checks
  in the handover. Keep the preview label until the
  [release checks](amvera-release-checklist.md) pass.
