# Privacy and personal data

What the system stores, for how long, and what it never does.

The privacy policy at `/privacy` is generated from
[locales/privacy-policy.en.md](../locales/privacy-policy.en.md) and the operator
settings. It is a starting point, not legal advice: have the client's lawyer
review it before launch. A business that already has a policy keeps this one
for the form, next to its own; if its lawyer wants the business's wording
here too, `PRIVACY_POLICY_FILE` points to it, checked against this template
for what it leaves out (SETUP.md, step 3).

For Russia see [RU privacy and handover](ru-launch.md). The RU form uses
separate consent, shorter closed retention and an inactivity limit.
The following retention defaults apply elsewhere.

Retention runs once at startup and then daily, and logs one line per pass.
It erases the seller's name, phone, email (every `personal: true` field) and
the photos 90 days after a lead is closed (Purchased or Rejected). The period
counts from closing, so leads still being worked keep their contacts. What it
cannot reach, and the policy says so: database backups until they rotate out,
notifications already shown, and calls and chats on both sides. Leads that
are never closed are never erased, so close the ones you are done with.
Vehicle details (including the VIN where collected) and the outcome remain.
Staff notes survive this cleanup, including notes hidden with Delete so they
can be restored. Keep sellers' contact details out of notes.

A visitor's IP address is used in memory for the rate limits and is never
stored, as the policy says, so it is kept out of every log: the app logs its
own events with ids only, uvicorn's access log is off, and on a server of the
client's own (docs/deploy-vps.md) Caddy's log filter drops the address, and
Docker keeps a few megabytes of each container's log, not an unlimited history.
The policy's "kept for a limited time" is, in practice:

- On Railway, about 4 weeks. Point-in-time recovery keeps the last 4 weekly
  full backups and the database changes between them (Railway's
  [Point-in-Time Recovery](https://docs.railway.com/volumes/point-in-time-recovery)
  docs), so erased contacts can stay in that archive for about 4 weeks more.
- On a server of the client's own, 14 days: the daily dumps are kept
  `BACKUP_DAYS` days, plus whatever copies off the server are kept
  (docs/deploy-vps.md asks to delete those after the same time).
- On Amvera, database backups and Data backups have separate schedules.
  Data backups also retain seller photos until rotation. Confirm both retention
  periods and any exported copies with the owner. Adapt the client's policy
  to cover photos in backups before launch.
