# Amvera release checklist

## Evidence from the Moscow-1 rehearsals

- The first rehearsal covered private Amvera Git delivery, HTTPS, seller intake,
  an update and an idempotent rerun, managed PostgreSQL recovery, and a manual
  Data export and restore. Preparing the provider's automatic Data snapshot
  failed twice.
- The final cloud rehearsal (`20da872`) covered a fresh private Git deployment,
  HTTPS, managed PostgreSQL migrations, and actual upload and recovery of a
  synthetic photo and its thumbnail from Yandex Object Storage. Both matched
  their SHA-256 checksums after restoration. The owner saw a notification on a
  locked iPhone, opened the correct lead, and confirmed the banner omitted the
  seller's name and phone. Android was not available. The approved test resources
  and DNS records were removed and spending was verified.
- The cloud rehearsal used a scoped but broad `storage.editor` key for a
  disposable bucket. It does not validate the narrower runtime permissions or
  expiry policy for handling real customer photos. Cold-start Codex reached the
  repository and first questions. Cold-start Claude Code stopped at sign-in.
  Neither completed the full journey from the README prompt in that test.

## Before publishing a release with Amvera in preview

- [ ] Run Python tests on PostgreSQL, frontend tests, type checking and the
  production frontend build for the release candidate. Review the diff, scan
  dependencies, secrets and tracked personal data, and verify that the Railway
  and VPS defaults still work.
- [ ] Verify the exact release ref, package versions and generated assets.
  Confirm README has the original setup prompt and points to SETUP.md. Check
  AGENTS.md, CLAUDE.md and both setup skills against that guide. Verify new
  users choose a published stable tag and resumed setups keep their checkout.
- [ ] Mark Amvera as an opt-in preview everywhere. Tell users that account
  steps, the database wizard and DNS may need manual work. Quote costs in the
  actual region, including disk and optional builds and restore copies. Keep
  pilots on synthetic leads until their production safeguards pass.
- [ ] Publish only claims supported by the evidence above. Get approval for
  push, tag and release publication.

## Before accepting real customer leads on Amvera

- [ ] Confirm the region and retention for the app, database, photos and backup
  copies with the business. Verify that a trusted proxy supplies an address
  that distinguishes visitors for rate limits and overwrites client-supplied
  values. A shared ingress address can throttle unrelated sellers or block an
  owner's login. Leave the header unset during the synthetic pilot if it has
  not been verified.
- [ ] Scope the application identity to the client's bucket and the necessary
  photo operations. Verify that it cannot purge recovery versions or change
  lifecycle rules. Verify expiry of previous versions against the client's
  policy. Confirm a completed database backup and exercise the owner's restore
  procedure on synthetic data before opening the service to sellers.

## Before removing the preview label

- [ ] Start fresh chats in Codex and Claude Code with only the README prompt.
  Complete a run with no pre-existing provider accounts or domain, and resume
  another after an intentional interruption. Check repo selection, private
  input, authorization, price and exact visible handoff steps.
- [ ] Update an S3-backed deployment through the one-command workflow. Check
  that both photos and the lead survive, and that rerunning an unchanged
  release does not start another build.
- [ ] Practice combined recovery on an isolated app pointed at a restored
  PostgreSQL backup and an isolated recovery bucket. Retrieve both photo keys
  by version ID, sign in, and verify checksums. Record the recoverable point,
  recovery time and charges. Confirm old versions expire as intended.
- [ ] On real iPhone and Android devices, follow
  [the phone instructions](../SETUP.md#step-8-the-owners-phone). Check a device
  test, a locked-screen lead notification, the correct lead on tap and the
  absence of seller name and phone. Verify push after an update with the same
  domain and keys. Record OS and device evidence.
- [ ] If automatic Data snapshots are advertised for photo recovery in a later
  release, prove a successful scheduled snapshot after upload and recover both
  matching JPEGs. Keep manual Data exports documented as a fallback.
- [ ] After any new rehearsal, delete the approved resources and DNS and verify
  the final spend. Use synthetic data and agree on exact prices and cleanup
  before creating new infrastructure.
