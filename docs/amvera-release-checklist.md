# Amvera release checklist

The first Moscow-1 rehearsal confirmed a private Git deployment, HTTPS,
seller intake, photo persistence through an update, and recovery of a submitted
lead from managed PostgreSQL. Both JPEGs matched the manual Data export after
restore. Preparing the provider's automatic Data snapshot failed twice.
Chrome subscribed and the push service accepted the test, but display on a
device was unconfirmed. Keep Amvera in preview until the gates below pass.

## Before the cloud rehearsal

- [ ] Run Python tests on PostgreSQL, frontend tests, type check and production
  build, review the diff, and scan for secrets and client data. Check Railway
  and VPS paths in the shared guide and retain their existing defaults.
- [ ] Check the exact release candidate on its own branch. Verify the setup
  prompt and repository link in README point to the shared flow, and that
  every required file is present in the candidate. Verify a new installation
  selects the newest stable tag and resume uses the existing checkout.
- [ ] Agree on the test owner, budget, test deadline, test DNS names and
  cleanup. Quote the actual prices for Amvera, the target bucket/retention and
  the temporary restore resources before approval. Use synthetic data.

## Install and recover

- [ ] Start fresh chats in Codex and Claude Code with the README prompt. On
  one setup, simulate no account or domain. On the other, resume after a
  deliberately interrupted step. Verify the agent clones the repository, asks
  for real values, checks accounts before opening login, handles private entry,
  checks the price, and performs available technical steps itself.
- [ ] On the candidate, verify a fresh local deployment via Amvera CLI and
  private Git, HTTPS and the intended PostgreSQL migration. Submit a synthetic
  lead with a JPEG, update with the same command, and verify that the lead
  and both images survive. Rerun and confirm no duplicate build is triggered.
- [ ] With the target photo provider, test that versioning is confirmed and the
  lifecycle expires only the intended old versions. Keep the synthetic
  original and thumbnail hashes. In an isolated test bucket, hide the current
  versions and restore both by exact version IDs without deleting old versions.
  Point a recovery app at the recovered bucket and a PostgreSQL backup taken
  after submission. Confirm login and both image hashes from the recovered
  lead. Record the last restorable point, time to recover and provider charges.
- [ ] If Data is advertised as a supported automatic photo backup path, obtain
  a successful scheduled snapshot made after the upload and restore both
  matching JPEGs from it. Retest the directory ownership hypothesis with
  Amvera support if the snapshot remains unavailable. A manual Data export is
  evidence for the manual fallback only.
- [ ] On a real iPhone (iOS 16.4 or newer) and an Android phone with Chrome and
  Google services, follow [the phone instructions](../SETUP.md#step-8-the-owners-phone).
  Confirm device-specific test dispatch, then confirm a real synthetic lead
  alert appears with the app backgrounded and screen locked. Tap it to open the
  correct lead. Check that the alert omits the seller’s name and phone. Repeat
  the lead alert after an update with the same domain and VAPID keys. Record
  device/OS/browser and whether the alert was actually seen.
- [ ] Delete approved test resources and DNS, and verify the final spend.

## Before publishing

- [ ] Keep setup guidance in sync in README, SETUP.md, AGENTS.md, CLAUDE.md
  and both setup skills. Remove preview wording only when the supported
  recovery and phone paths have passed. A general stable release may still
  describe Amvera as preview while those checks remain open.
- [ ] Check the release notes, version and package against the tested commit.
  Get explicit approval for push, tag and release publication.
