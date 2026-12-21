# Changelog

## v1.2.0

**Before upgrading an existing Russian installation:** the first startup can permanently erase old vehicle details, contacts, photos and notes. Review the [RU checklist](https://github.com/ilyaxxing/cash-for-cars-lead-system/blob/v1.2.0/docs/ru-launch.md), verify a private backup and confirm the schedule with the operator. Closed leads become eligible after 29 days and open leads after 90 days without a lead update. Erased open leads count as rejected.

- Refresh private RU texts and both sections of the policy template. Set `OPERATOR_NAME`, `OPERATOR_ADDRESS`, `OPERATOR_EMAIL` and `POLICY_EFFECTIVE_DATE` (YYYY-MM-DD). Have the operator review both documents before collecting real data.
- Apply the included database migration with the new app. RU forms now record consent with document snapshots. Owners can erase a lead's personal data and track pending photo removal. Earlier leads have no retroactive consent record.
- Personalize demo links and preview images on the project page. This release also updates the README video and patches the Vite development dependency.
- Web Push content is unchanged. Amvera remains an opt-in preview. No new Python dependencies.

## v1.1.0

### Added

- Amvera as an opt-in deployment preview alongside Railway and a client-owned
  server. Deploy from a local checkout through Amvera CLI and private Amvera
  Git, with a client-owned HTTPS domain, managed PostgreSQL and a versioned
  photo bucket.
- Guided accounts, billing, DNS, resume and recovery steps for Codex and Claude
  Code. The Moscow-1 rehearsal confirmed photo restoration with Yandex Object
  Storage and locked-screen Web Push on iPhone.

### Fixed

- Redirect `/app` into the dashboard service worker's scope while preserving
  the query string. Bound service-worker readiness during notification setup
  and make the dashboard send its test notification to the current device.
- Keep the mobile lead panel stationary and opaque. Fade in its contents on opening and return directly to the list on closing.
- Keep the current screen visible until a lead is ready to open, then show its cached cover thumbnail while the original loads.
- Preserve the lead's scroll position while closing. Show the selected photo's thumbnail immediately and preload neighboring originals in the photo viewer.
- Keep photos zoomed after a pinch. Drag a zoomed photo with one finger and double-tap to zoom in or return to full view. Fit photos against a black viewer background and let them follow the gesture smoothly near the edges.
- Show a branded dashboard launch screen until the first view and fonts are ready. Overlay photo controls so the header takes up no space in the viewer.
- Make the mobile bottom navigation and lead action bar more compact while respecting the home indicator.
- Require a business-owned domain for printable QR links on Amvera, as on
  Railway.
- Pin the fixed OpenTelemetry API dependency used by FastAPI (GHSA-mf5v-w3w3-f6cg).
- Remove the Python package installer from the running Docker image after dependencies are installed.

### Preview limits

- First-time installation in both agents, Android delivery, and combined
  database and separate photo-bucket recovery still need end-to-end checks.
  Use synthetic leads until the
  [Amvera checks for real client data](docs/amvera-release-checklist.md#before-accepting-real-customer-leads-on-amvera)
  pass for the installation.
