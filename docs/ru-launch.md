# Russia · launch and handover

Use for the RU phone region. The translations are AI-made. Arrange native
and local legal review before using real data.

## Before installing or upgrading

1. Confirm the public legal name, address, monitored mailbox and effective
   date. Set OPERATOR_NAME, OPERATOR_ADDRESS, OPERATOR_EMAIL and
   POLICY_EFFECTIVE_DATE (YYYY-MM-DD). Update the private client copies of
   texts.json and policy.md. Keep the exact separator from countries/ru/policy.md.
   Review /privacy, /consent and the checkbox on the deployed domain.
2. Agree on purposes, legal bases, processors, support access, evidence and
   backup retention. Document the actual providers and schedules in the
   client's copy. Verify [operator notification](https://pd.rkn.gov.ru/)
   or an applicable exception before collection. Review device subscriptions,
   Web Push, messaging and any cross-border flows separately. The app does
   not file notices. Arrange a processing agreement for delegated access.
3. **An upgrade can permanently erase old data on first startup.** The daily
   sweep runs at startup too. Closed leads become eligible after 29 days
   (one day for scheduling), open ones after 90 days without a lead row
   update. A note alone does not reset that clock. These are product defaults.
   Review existing records including previously partially purged leads and
   obtain owner approval before upgrading. Back up privately and verify
   recovery. Preserve the register before any migration rollback.
4. Use owner-controlled accounts. Check Russian placement of app, PostgreSQL,
   uploads, previous object versions, exports, logs and backups. Verify TLS,
   trusted proxy address replacement, log redaction, private photo access,
   restricted keys and isolated recovery with synthetic data. Follow the
   [Amvera checklist](amvera-release-checklist.md) for preview deployments.
   Reapply erasures after restoration before allowing access.

## Acceptance and handover

- Use the test source and fictional data. Verify consent starts unchecked,
  both links work and the contact step creates the lead. Check photos,
  attribution, login, locked-screen push and tap on the owner's phone.
- Add a note to a test lead. At the bottom confirm personal data deletion.
  Verify contacts, answers, notes and photos are gone. Failed photo removals
  retry daily. Investigate pending requests until they complete.
- Agree scope, payment, support and access period in writing. Record date,
  test outcome, recovery result, account owner, support contact, backup
  schedule and outstanding items in a private acceptance record. Have the
  owner change passwords and revoke installer access unless agreed.

## Requests and evidence

Verify the requester privately. Locate all related leads, check the legal
basis for records that must be kept, then handle the request promptly.
An open lead is marked rejected on erasure. Closed outcomes remain.
Dates, source, status history and evidence remain. Use impersonal source
codes. Check exports, backups, messages and processor copies separately.
Set a review and disposal schedule for the evidence itself.

The authorized administrator can export the following query from the
client's private SQL console. Keep the results out of issues and Git.

~~~sql
SELECT id, purged_at, erasure_record
FROM leads WHERE erasure_record IS NOT NULL ORDER BY id;
~~~

Only a completed event confirms application cleanup. Record operator,
system, subject reference, categories, basis, method, date, responsible
person and signatures in the destruction act. Keep the act and log extract
according to applicable rules. The query alone does not constitute an act.
Retrieve consent_record by lead ID under restricted access for inquiries.
It contains document snapshots, checkbox text, time, operator and document
fingerprint. Previous leads have no retroactive evidence. The browser
declaration does not independently verify identity.

For incidents, limit access, record time and scope, preserve evidence,
notify the operator immediately and follow applicable reporting deadlines.
Review [152-FZ](https://www.consultant.ru/document/cons_doc_LAW_61801/)
and [destruction evidence](https://www.consultant.ru/law/hotdocs/78098.html)
with the business before opening the form to sellers.
