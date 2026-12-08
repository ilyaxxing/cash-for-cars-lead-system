# Amvera installation (preview)

This path is in preview. Check the full handover on the client’s actual device and domain. Offer it when the available
region, payment method and managed hosting fit the business. Tell the person
about the preview before asking them to spend money. Use a release containing
`tools/deploy_amvera.py`. Use the shared business interview in SETUP.md.

## Prepare together

1. Agree on the business's region, own HTTPS domain and one installation per
   business. Check current [app pricing](https://docs.amvera.ru/general/price.html)
   and [PostgreSQL pricing](https://amvera.ru/managedpostgresql). Budget one
   app **with Data backups** (Initial Plus or higher), one database replica
   and its disk. At 490 + 290 + 36 RUB for a 2 GB database, the example is
   about 816 RUB per 30 days, plus builds, excess storage, traffic and domain.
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
   Read the records shown there, guide them through adding exactly those
   records at the registrar and wait for DNS and the certificate. The CLI's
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
6. Run the local preparation command. It validates the business settings and
   saves generated keys in the private settings file. Ask the owner to copy
   **only AMVERA_CONFIG_KEY** from that file into the app's **Variables →
   secret** with the same name. Existing installations must retain the key.
   Do not paste secrets into chat, logs, command arguments or Git.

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
expected release and configuration and current database revision. Seller photos
stay under `/data/uploads`. There is no dependency on GitHub hosting for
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

## Verify and hand over

- Review the client privacy policy with the owner: photos in Data backups survive
  deletion until backup rotation. Record the actual retention windows.
- Confirm the app tariff includes Data backups. Check the database Backups tab
  for the enabled schedule and the first completed backup (it can appear the
  next day). A successful scheduling command alone does not prove recoverability.
  After a database stop/start recheck the schedule. [Database restore](https://docs.amvera.ru/databases/postgreSQL.html)
  creates a new billable cluster. In the restore dialog, check the compute plan and disk size against the source before applying. The wizard can select a more expensive plan and a larger disk. Update the private DB slug and URL together, then redeploy and read a known lead.
- Confirm a Data backup includes the photos and deployment bundle. Rehearse a
  restore to a separate approved test instance, including access to the original
  configuration key. Handle charges and copies of personal data with the owner.
  A separate manual export can be downloaded with `amvera download data --slug APP --target PRIVATE_ARCHIVE.zip --region REGION`. Download the volume root, validate the archive and compare restored photos with the originals. Keep this archive private.
  [Data backups](https://docs.amvera.ru/applications/backups.html).
- Follow SETUP steps 7–9 on the custom domain. Check form, test lead, upload,
  dashboard, owner password change and push on the owner's phone. In a test
  instance verify that a photo survives an approved restart and update. Verify
  the proxy supplies a trustworthy client address before accepting public traffic.
- The business owns both projects and the domain from day one. If support is
  agreed, grant the installer only the necessary access to both projects.
  Record verified backup dates, restoration procedure and remaining checks
  in the handover. Keep the preview label until a full cloud rehearsal passes.
