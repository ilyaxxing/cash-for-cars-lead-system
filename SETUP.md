# Setting up the system for a business

This file is written for the AI assistant. A person gave you this repository
because they want the lead system running for a business that buys used cars:
often a client they found, sometimes their own business. Usually they are not
technical. Lead them from the first question to a working system on the
business owner's phone, and do the technical work yourself.

What they get at the end: a web form for car sellers (opened from a QR code on
a business card), a dashboard for the owner that installs on the phone like an
app, and a push notification on that phone for every new lead.

If you are using Codex, read [the setup-client skill](.agents/skills/setup-client/SKILL.md)
for its question and sign-in options.

## How to work with the person

- Speak the person's language: the one they write to you in. The product's
  language follows the business's country: English for the US, the sellers'
  language elsewhere ([Another country](#another-country)).
- One step at a time. Say in a sentence what you are about to do and why, then
  do it.
- Ask in short forms, one topic at a time, in the order this guide asks: use
  the tool for questions with options (in Claude Code, AskUserQuestion), up
  to four questions of one topic in one call, which the person answers one
  after another. Never write a list of questions in a message. A sentence of
  context before the form is fine.
- For a name, email or domain, use a free-text field when available.
- Give choices buttons. For a choice (yes or no, keep or change, a
  country, a time zone) the options are the answers, your recommendation
  first. For a typed answer (a name, a phone number, an email) the person
  types it into the tool's own answer field; next to it offer only real
  shortcuts, such as "Ask the client first" or "Same as the owner's phone",
  never a made-up value. If no such tool is available, ask one question per
  message and number the options so the answer can be a single digit.
- Run the technical steps yourself. Ask the person for business facts, private
  sign-in, approval of costs and a phone check. Guide personal verification
  and billing in the provider's page. If a browser or terminal step needs
  their access, show the exact control or prompt and verify its result.
  For passwords, use a real private login prompt or a password manager.
- Use plain words: "server", "address", "password", "settings file". Avoid
  "env vars", "VAPID", "PITR" and the like; if a term can't be avoided, explain
  it the first time.
- Before creating infrastructure or taking a paid step (a Railway project, a
  server, a domain), explain what will be created, who pays and the expected
  cost. Wait for a clear yes.
- Keep passwords, keys and the contents of the settings file out of chat,
  tool output and Git. The installer shares only the initial dashboard
  password with the owner through their password manager (steps 4 and 8).
- Never push to GitHub. Change tracked files only as described in
  [Customizing the form](#customizing-the-form).
- When something fails, read the error, fix what you can, and tell the person
  in a sentence or two what happened. Never hide a failure.

## Before you start

From a new local chat, check for a writable folder, network access and Git.
Use an existing project folder or create one where the chat can write. If
access is blocked, explain the exact folder or network permission needed.
Check the assistant's own sign-in before creating infrastructure. Set up
missing tools as described in step 1. If there is no checkout, clone
[the public repository](https://github.com/ilyaxxing/cash-for-cars-lead-system)
yourself into a new folder. Read AGENTS.md for Codex or CLAUDE.md for Claude
Code, follow [Select the release](#select-the-release), then reread the
instructions from that release. Preserve existing checkouts and use a stable
release for client installations.

First ask where the business is, with buttons: "United States, English"
first, then the countries in [countries/](countries/) that fit, and the
person can type another. The steps below are written for the US. For any other country, read
[Another country](#another-country) now, go through its first part before
step 1 (it can change where the system runs, and it says what the system
cannot do there), and follow its notes as you go: the system adapts to
the language, the form, the privacy law, the card and, where needed, the
server, without changing its code.

Collect the business name, city, language and how sellers should contact it
(step 3) before choosing infrastructure. Carry answers forward on resume.

### Accounts, tools and domain

Ask what the business already owns: a domain or website, hosting account
and, for the server option, a suitable server. Check installed tools yourself.
An unsigned CLI only tells you about this computer. If account ownership is
unknown, ask whether the person has an account before opening a terminal or
browser for login. If missing, give the official signup link for the chosen
provider, explain whose account to create, and guide the person through signup,
private verification and billing. If already signed in, verify the intended
account and region. Request interactive login only when needed.

If the business has a website, suggest an unused subdomain and check its
public DNS yourself. Preserve the existing site's records. If it has no
domain, help choose an available name and registrar, show registration and
renewal prices, and get approval before purchase. Guide checkout in the
business owner's name. After hosting is ready, supply the exact DNS records,
make authorized changes where possible and verify DNS and HTTPS yourself.

Show the cost of creating, testing and continuing to run each proposed
resource, including storage, backups and any temporary restore copy. Agree
on the duration and cleanup before spending. Install the tools for the
chosen path, guide any personal authorization, then run the deployment,
connect DNS and test the app. Use the numbered steps below as references;
skip questions already answered and prerequisites already verified.

Offer hosting that fits the client's region,
payment method and support needs. Railway is the usual managed option. Offer
a client-owned server where local infrastructure or server control is needed.
If the selected release includes `tools/deploy_amvera.py`, offer Amvera as an
opt-in preview when the available region, billing and supported pilot fit the
business. Explain the manual provider steps and the current quote for the app,
PostgreSQL and disk, photo storage, builds and backups. For Yandex Object
Storage, check for a separate active billing account in the owner's name.
Use the [Amvera guide](docs/deploy-amvera.md) for registration, access, tariffs,
network checks, deployment and DNS. Keep steps 3–4 and 7–9 of this guide.
Skip the Railway account, bucket and transfer instructions.

Tell the person briefly what they will need:

1. This computer: a Mac or a Linux computer; on Windows, WSL (step 1).
   About an hour for the setup itself, once the accounts are ready; handing
   the project over to the business and the domain's DNS can take up to a
   day.
2. Facts about the business (asked in step 3); they can ask the client as you go.
3. For a Railway installation, two Railway accounts, each on the Hobby plan (from $5 a month, with a
   payment card): their own, where the instance is built and tested, and the
   business's own, on the business's card, which the finished project is
   handed over to (step 10). Hosting is from $5 a month (Railway Hobby includes $5 of usage; anything above is billed, taxes may apply).
   Railway moves a project between accounts only when both have a paid plan.
   For [Amvera](docs/deploy-amvera.md), use the business's Amvera account and
   its photo storage account. For a [server of the business's own](docs/deploy-vps.md),
   use its hosting account and SSH access. Confirm local hosting requirements
   before choosing a provider ([Another country](#another-country)).
4. The business's own domain, owned by the business: a subdomain of its
   website such as `buy.<domain>`, or a new domain the business buys in its
   own name (about $10-15 a year). QR codes and cards are made only for it.
5. Later: the owner's phone (iPhone or Android) for ten minutes.

Explain why the hosting account and the domain belong to the business: printed
cards point at the domain for good, and the database holds sellers' personal
data, with the business named as its operator in the privacy policy. Whatever
happens between the person and the business later, everything keeps working.

## Step 1. Tools and code

The commands in this guide are for a bash shell on macOS or Linux. On Windows,
everything runs inside WSL, the Linux that Windows can install (Ubuntu, from
Microsoft's guide: https://learn.microsoft.com/windows/wsl/install): run
the setup commands inside it and follow the Linux notes. Windows itself, outside WSL,
is not supported.

Check what is installed and install what is missing (ask first):

- **git**: `git --version`. On macOS, `xcode-select --install` provides it.
- **Python 3.12, through uv**: `uv --version`. If it is missing, install it
  with Astral's own installer (the makers of uv; it goes into the person's
  home folder and asks for no admin password), then open a new shell:
  `curl -LsSf https://astral.sh/uv/install.sh | sh`. uv fetches Python 3.12
  by itself below, so nothing else is needed. Only if uv can't be installed:
  Python 3.12 from https://www.python.org/downloads/ (on Linux, the
  distribution's `python3.12` package), and `python3.12 -m venv .venv` below
  instead of the `uv venv` line.
- **Railway CLI** (Railway installations only): `railway --version`. Install it the first way that works:
  with Homebrew (`brew --version` answers), `brew install railway`; with
  Node.js (`npm --version` answers), `npm install -g @railway/cli`; otherwise
  Railway's own installer, `bash <(curl -fsSL cli.new)`: tell the person it is
  Railway's script, which downloads the CLI and puts it on the path.

### Select the release

Clone the repository once if needed, then work inside that folder. For a
new installation, fetch the release tags and select the latest stable one:

```bash
# Older clones can have the original November build under the same tag.
if [ "$(git rev-parse -q --verify refs/tags/v1.0.0)" = "555d04b1f042bc8d380e5653865f75b3ffafce48" ]; then
  git fetch https://github.com/ilyaxxing/cash-for-cars-lead-system.git +refs/tags/v1.0.0:refs/tags/v1.0.0 || exit 1
fi
git fetch origin --tags
git tag --list 'v*' --sort=-v:refname | grep -Ex 'v[0-9]+\.[0-9]+\.[0-9]+' | head -n 1
```

Confirm the selected tag appears in the
[published stable releases](https://github.com/ilyaxxing/cash-for-cars-lead-system/releases).
If the fetch fails or a stable release cannot be verified, resolve that before
continuing. Check for the selected agent's instructions and setup skill
(`AGENTS.md` and `.agents/skills/setup-client/` for Codex, `CLAUDE.md` and
`.claude/skills/setup-client/` for Claude Code). Use the selected tag in
`git checkout --detach <tag>` and verify `git rev-parse HEAD` matches
`git rev-parse <tag>^{commit}`. On a resumed installation, keep the existing
release and continue from the first unfinished step.

Then the Python environment. `--seed` puts pip into it, which installing and
updating use:

```bash
uv venv --python 3.12 --seed .venv
.venv/bin/python -m pip install -r requirements.txt
```

Railway and Amvera build the app remotely. For a client-owned server, the
VPS deploy script sets up Docker on that server.

## Step 2. Railway accounts

On a server of the business's own instead of Railway: the server and SSH
access, as in [Another country](#another-country), replace this step.

**The person's own account**, where the instance is built: first ask whether
they already have a Railway account unless the current session confirms it.

- No account yet: send the person to https://railway.com to sign up, then to
  add a payment method (Hobby plan) in the account's billing settings. Wait
  until they confirm.
- Sign the CLI in with `railway login`. It opens the browser on this
  computer. If no browser opens from your shell, run `railway login
  --browserless` in the background instead and read its output: it prints a
  link and a short code. Give both to the person: they open the link on any
  device, sign in and enter the code. Or ask them to type `! railway login`
  in Claude Code (the `!` runs it in their own terminal) and finish in the
  browser.
- Check with `railway whoami`. If it lists more than one workspace, ask which
  one to build in, one button per workspace; it goes into
  `RAILWAY_WORKSPACE`.

**The business's own account**, which the project is handed over to in step
10: ask whether the business has one yet (buttons: "Yes", "Not yet"). If
not, ask the person to have the business sign up at https://railway.com with
the business's email and add the business's payment card (Hobby plan), and to
tell you the email it signed up with. It can wait until step 10, but asking
now saves time: the business has to accept the hand-over, which can take a
day.

## Step 3. Questions about the business

Ask in forms, one topic per form, in the order below (see
[How to work with the person](#how-to-work-with-the-person)): what sellers
see; the look, a keep-or-change question per item; the privacy policy; where
sellers will find the form, as two multiple-choice questions, printed places
and online places; the address; the owner's password and the photo storage.
Files, such as a logo, are asked for after the form that needs them. Offer
sensible defaults and note the answers. The names in brackets are the
settings they fill in step 4. For example, the time zone: "The business is in
Texas, so Central time?" with the buttons "Yes, Central" and "Another zone".

**What sellers see**
- The business name as sellers should see it, e.g. "Lone Star Car Buyers"
  (`BRAND_NAME`).
- The business phone sellers can call (`BRAND_PHONE`): it is printed on the
  back of the business card and named in the privacy policy. Any way of
  writing it works; both show it in the country's own format.
- Where the business is, to pick its time zone, e.g. Texas → `America/Chicago`
  (`TIMEZONE`). Confirm the zone with the person.
- How sellers may ask to be contacted: phone call, SMS, WhatsApp and email
  out of the box. Ask which channels the business's sellers use. If they want
  Telegram, add it to the preset as in [Customizing the form](#customizing-the-form);
  [docs/customize-the-form.md](docs/customize-the-form.md) shows the line.
  Keep the rest as it is.

**The look**

Out of the box the system has a finished look: a lime-green accent, a
price-tag mark next to the business name, and a car photo on the first
screen of the form. Say so in a sentence, then ask about one item at a time,
"keep it or change it?". Keeping is always a fine answer, and whatever is not
changed stays as it is.

If anything changes, pick the business's id now (lowercase with dashes, e.g.
`lone-star-car-buyers`; step 4 uses the same one). Files go into
`clients/<id>/`, which git ignores. The person can drop a file into the chat
or say where it is (Downloads, Desktop); copy it into the folder yourself.

1. **Color** (`BRAND_COLOR`). Keep the lime green, or use the business's
   color? They can name it, give a code like `#FF8A00`, or send a picture of
   their sign, website or logo: then pick its main color, and say which code
   you picked. The screens are dark, so a dark color (navy, black) is refused
   by the deploy's check, which suggests a lighter shade of it; offer that.
2. **Logo** (`BRAND_LOGO`). Keep the price-tag mark with the business name,
   or use their logo? If their own: ask for the logo file, the version for
   dark backgrounds (white or light lettering) on a transparent background,
   as PNG. A logo on a solid background of its own (PNG or JPEG) works too and
   shows as a box. A phone photo of a sign is not a logo file: ask for the
   file from whoever made the logo, or the one on their website. Save it as
   `clients/<id>/logo.png`. If the logo exists only as SVG or PDF and a
   converter is at hand (e.g. `rsvg-convert`), make a PNG at least 800 px
   wide; otherwise ask for a PNG.
   No file, but they can describe it? Then you may draw a simple one: the
   name in the bundled fonts (`app/branding/fonts/`) and at most one simple
   shape, light on a transparent background, PNG, at least 800 px wide. Show
   it to the person, change it until they like it, and use it only after a
   clear yes. Never imitate another company's logo.
3. **Home-screen icon** (`BRAND_ICON`). Only if they gave a logo. A roughly
   square logo becomes the phone's app icon by itself; a wide one does not,
   and the price tag in their color is used instead. If they have a square
   version of the logo, at least 512 x 512 px, save it as
   `clients/<id>/icon.png`.
4. **Welcome photo** (`BRAND_PHOTO`). Keep the car photo on the first
   screen, or use their own? Theirs must be a landscape photo at least
   1200 px wide that the business has the rights to: their lot, a car they
   bought. No readable license plates, no customers' faces. Save it in
   `clients/<id>/`, e.g. `photo.jpg`.

The business card is asked about later, in step 9.

**Privacy policy** (the business is responsible for sellers' data)
For Russia follow [the RU checklist](docs/ru-launch.md) before deployment.
Keep both document sections. Confirm the erasure deadlines with the owner.
Use synthetic records until the owner completes the launch checks.

- Who runs the business: the policy and the consent name them as the
  operator of sellers' data (`OPERATOR_NAME`). Ask it first, with buttons:
  - A company: its legal name, e.g. "Lone Star Car Buyers LLC".
  - A sole proprietor: their full legal name, with the business name if they
    trade under one, e.g. "Jane Doe, doing business as Lone Star Car Buyers".
  - A private person, with no business registered: their full legal name as
    on their ID, e.g. "Jane Doe".

  The brand alone names nobody, unless it is the company's registered name.
  Tell a person that their name will be public, on `/privacy` and in the
  consent text: sellers must know who gets their data. Whether they may buy
  cars for resale without registering a business is a question for their
  accountant or lawyer: never answer it either way, and never hold the setup
  up over it.
- An email for privacy requests (`OPERATOR_EMAIL`): any mailbox they read,
  a separate one for the business if they have it.
- A mailing address, required for Russia and optional elsewhere (`OPERATOR_ADDRESS`).
- The date the policy takes effect: today unless they say otherwise
  (`POLICY_EFFECTIVE_DATE`, `YYYY-MM-DD`).

Tell them the privacy policy is a template, not legal advice: the business
should have its lawyer read it at `/privacy` before launch.

Ask whether the business already has a privacy policy, for example on its
website. If it does:
- Keep the form's own policy at `/privacy`, next to theirs. A general policy
  rarely says what this form collects and how long it keeps it, and the form
  links only to its own page: it cannot point to a policy elsewhere.
- The business's lawyer reads both and checks that they agree. Their main
  policy can add one line linking to `https://<form address>/privacy`.
- If the lawyer wants the business's own wording on the form's page too, save
  it as Markdown in `clients/<id>/policy.md` (the first line is its title,
  `# ...`) and set `PRIVACY_POLICY_FILE` to it in step 4. It may use the same
  `{operator_name}`, `{operator_email}`, `{brand_phone}`, `{site_url}` and
  `{retention_days}` as the template. Before deploying, compare it with
  `locales/privacy-policy.en.md` section by section and tell the person
  what it leaves out: what the form collects (the car, the photos, the name,
  phone and email), that the IP address is used briefly and never stored,
  the vehicle details sent in push notifications, the hosting provider,
  the fields and photos erased after closing, and what remains (vehicle
  details, staff notes, backup copies and notifications already shown), and how to ask for erasure. The
  gaps are for the lawyer to fill; never fill them in yourself.

**Where sellers will find the form**
- A card under a wiper is built in (`card`) and comes first. Then go through
  the other places with the person, one at a time, and note the ones the
  business will use:
  - a sticker on the buyer's own car (`sticker`);
  - a poster at a partner repair shop or tow company, one label per partner
    (`shop_<name>`, `tow_<name>`), so each one's sellers are counted;
  - a sign or banner (`sign`, or one per spot);
  - a link in the business's listing on the map service its sellers use (`maps`);
  - a link in the social profiles and local groups (`social`, or one per
    profile or group: `instagram`, `group_<name>`).
- Write each into `SOURCE_LABELS` now, label and the name the owner will read
  in statistics: `sticker:Car sticker,shop_lone_star:Lone Star Auto Repair,maps:Google Maps`.
  Labels are lowercase letters, digits, `-` and `_`; names have no commas or
  quotes. After handoff, the owner can add more places in Sources → Add source.
  Enter a name to get a permanent link and QR code immediately. Use Show QR to share a PNG or download the print SVG. Renaming a source keeps its link.
  Removing it hides it from the list; printed codes and historical attribution keep working.
- Printed places get a QR code in step 9. Online places (the maps listing,
  social profiles and local groups) get a link, `https://<domain>/?src=<label>`,
  not a QR code: also in step 9, once the domain is connected.

**Address**
- Which domain will the cards use? If the business has a website, a
  subdomain of it such as `buy.example.com` costs nothing. If not, it buys one
  in its own name (about $10-15 a year). If the domain exists and someone
  can change its DNS today, its address goes into the settings now (step 4)
  and is connected right after the first deploy (step 6), before the owner's
  phone and before anything is printed.
- The form needs a subdomain of its own: it cannot live at a page of the
  existing site, such as `example.com/sell`. The website itself stays as it
  is. Ask who manages its DNS, the business or a web designer, and whether
  the site was made with a site builder (Wix, Squarespace, GoDaddy, Shopify):
  that person, or that builder's DNS settings, adds the records in step 6.
- If the business has a website, the site is one more place for the form:
  a "Sell your car" button or link on it, label `website`. Add it to
  `SOURCE_LABELS` with the places above, e.g. `website:Our website`; its link
  comes in step 9.

**Owner's password**
- Ask the installer to generate the initial dashboard password in their
  password manager. Use at least 24 random letters and digits so the password
  can be pasted directly into the settings file in step 4. Keep the value
  out of this conversation. On the first sign-in, the owner must replace it
  before they can open the dashboard.

**Photo storage location on Railway**
- West of the Rockies: `sjc`; otherwise `iad` (`RAILWAY_BUCKET_REGION`). It
  can't be changed later.

## Step 4. The settings file

1. The id from step 3, or pick one now: lowercase with dashes, e.g.
   `lone-star-car-buyers`.
2. For a new client, create `clients/` and copy `.env.example` to
   `clients/<id>.env` only if the file is absent. On resume, reuse the
   existing file. Fill in the missing answers from step 3 and preserve
   passwords, generated keys and any hosting project ID. Once the new file is
   ready, have the installer open it locally in a text editor, paste the saved
   password after `OWNER_PASSWORD=` and save. On resume, keep the existing value.
3. The look from step 3: `BRAND_COLOR`, and the files as paths from the
   repository, e.g. `BRAND_LOGO=clients/<id>/logo.png`. Leave empty whatever
   they keep.
4. Set `PUBLIC_URL=https://buy.<domain>` when the domain is ready. On Railway
   it can stay empty until step 6. For a client-owned server, set it before
   deployment and add the DNS record from the server guide. In a new
   settings file leave these empty: `SECRET_KEY`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`,
   `RAILWAY_PROJECT_ID`.
   The deploy script generates the keys, writes them into the file, and adds
   the project id after the first run. Local-only values copied from
   `.env.example` (database, storage) are ignored on Railway.
5. Show the person a short summary of what you filled in (names, email, time
   zone, sources, what changes in the look; not the password) and ask them to
   confirm.
6. Tell them: `clients/` never goes to GitHub, and this file is the only key to
   this business's installation. They should keep a copy in a password
   manager, together with the logo and photo files.

## Step 5. Deploy

**Amvera (preview).** Follow the [Amvera guide](docs/deploy-amvera.md) through its
quoted setup and deployment. Use the business's own HTTPS address, then return
to [step 7](#step-7-test-it-together). Keep the pilot on synthetic leads until
[the Amvera checks for real client data](docs/amvera-release-checklist.md#before-accepting-real-customer-leads-on-amvera)
pass for this installation.

**Client-owned server.** Confirm the server, provider cost and deployment with
the person. Point the domain at its IP address and follow
[the server deployment guide](docs/deploy-vps.md) to deploy and check backups.
Once the site opens over HTTPS, continue at [step 7](#step-7-test-it-together).

**Railway.** Ask for approval to create the project on the installer's account.
It moves to the business's account in step 10. Then run:

```bash
.venv/bin/python tools/deploy.py clients/<id>.env
```

The first run takes 5-10 minutes. The script checks the settings before it
creates anything and says exactly what is wrong; fix the file and run it again.
It creates the database (with continuous backups), photo storage and the app,
uploads the code together with the logo and photo files, and waits until the
new version answers. It is safe to run again at any time. A logo or photo
that would look broken (a dark logo, a small or portrait photo) stops it
before anything is created, with a message saying what to ask the client for.

At the end it prints three addresses: the seller form, the business card link
(`/v`) and the dashboard (`/app`). Note them for the person. The line under
them, `backups:`, should say `on`; on the first run "the archive has not
reported yet" is normal.

If it stops: read its message; `railway logs --service app` shows the app's own
log. The script never prints secrets, so you can show its output.

**If it stops because the database backups are not on.** The script does not
finish without them: without backups, a lost or broken database loses every
lead in it for good. Tell the person that in plain words, then go through the
script's message with them, in this order:

1. Update the Railway CLI (`railway upgrade --yes`) and run the deploy again.
2. If it stops again, the person turns the backups on in Railway: the
   project, the **Postgres** service, the **Backups** tab, **Enable PITR**.
   When the tab shows them on, run the deploy again.
3. If Railway will not turn them on either, explain what starting without
   them means: until they are on, a lost database cannot be brought back.
   Only if the person agrees, for the business, run the deploy again with
   `--no-backups` at the end. Its last lines then show **Backups are OFF**:
   say so to the person, put it in the note for the owner, and turn the
   backups on as soon as Railway allows, then deploy again without the flag.

Never add `--no-backups` yourself just to get past the stop.

## Step 6. The business's own domain

On a client-owned server, verify HTTPS after step 5 and continue to step 7.
For Railway, connect the business's domain as follows. Explain why: a
code printed on cards points to one address for good, so it must be the
business's own, not the Railway one, which belongs to one Railway project.

It comes before the owner's phone on purpose: notifications belong to the
address they were turned on at, so the owner sets them up once, at the
address the cards will carry.

1. If the business has a domain, use a subdomain such as `buy.<domain>`. If
   not, the business buys one in its own name (for example at Cloudflare or
   Namecheap, about $10-15 a year); ask before anyone pays.
2. If `PUBLIC_URL` is not in the settings file yet, set
   `PUBLIC_URL=https://buy.<domain>` and run the deploy again. The deploy
   prints the DNS records to add at the registrar (the first one already did,
   if the address was set in step 4).
3. Walk the person, or the business's web person, through adding them at the
   registrar, or in the site builder's domain settings when the site was made
   with one (step 3). Check `railway domain list --service app` until the domain is
   active, then open the address and confirm the padlock (certificate) shows.

A DNS change usually shows within an hour, and can take up to a day. While it
does, test on the Railway address (step 7), and give the owner the message of
step 8 only once the domain works. If the domain can't be ready today, stop
after step 7 and come back: nothing reaches sellers before the cards and codes
of step 9, which need the domain anyway.

## Step 7. Test it together

1. Ask the person to open the seller form on their own phone through the
   test link, `https://<address>/?src=test` (the business's address, or the
   Railway one while the domain is on its way), and send a test car (any
   car and a fictional number valid for the selected country, taken from its demo). The `test` label marks the
   lead **Test** in the dashboard and keeps it out of every number in the
   owner's statistics.
2. Don't sign in to the dashboard yourself. The first sign-in sets the
   owner's own password, and that belongs to the owner, on their phone
   (step 8). The test lead waits for them there.
3. Ask whether the look is right: color, logo, the first screen's photo.
   Anything to change: update the settings file or the files in
   `clients/<id>/` and deploy again.

## Step 8. The owner's phone

Once the business's address works (step 6), have the installer share only the
initial dashboard password with the owner using their password manager. Send
the setup instructions separately. Give the person this message for
the business owner, filled in with that address, in the owner's language
(English in the US; elsewhere translate it, as the dashboard's texts are):

> Your new lead system is ready. To get a notification for every car seller:
>
> 1. Open `https://<business-domain>/app/` in Safari on iPhone or Chrome on Android.
> 2. On iPhone with iOS 16.4 or newer, tap **Share → Add to Home Screen**,
>    enable **Open as Web App** if offered and tap **Add**. On Android, choose
>    **Install app** or **Add to Home screen** in Chrome.
> 3. Open the app from your home screen. Sign in with the initial password
>    shared with you separately.
> 4. Choose your own password. This replaces the initial one.
> 5. Tap **Turn on notifications** and allow them. In **Settings →
>    Notifications**, tap **Send test notification** if you missed the first one.
> 6. Test leads are marked **Test** and don't count in your statistics; you
>    can mark them **Rejected**.
>
> iPhone shows notifications only for the home-screen app, and needs iOS 16.4
> or newer. Make sure Focus or Do Not Disturb isn't hiding them.

Ask the owner to complete the first sign-in promptly and keep their new
password private. Ask them to put the app in the background and lock the phone.
On a different device, submit a fresh fictional lead through the test link.
Have the owner check the lock screen or notification center and tap the lead
notification. Pass this check only when they see it, it opens the right lead,
and the banner contains no seller name or phone. Record the OS, browser and
whether both the settings test and the new lead arrived. A successful send in
the dashboard only means the push service accepted the message.

If delivery fails, check whether signing in and loading the lead still work.
Check the site's permission, the OS notification settings, Focus or Do Not
Disturb, and on Android battery saver and Google services. Reopen from the
home-screen icon, turn notifications off and on in the dashboard and retry on
the same device. Keep the phone check pending when the owner cannot confirm it.

## Step 9. Business card and QR codes

Do this after step 6: the commands make codes only for the business's own
domain.

**Business card.** These cards are mostly left under the windshield wipers
of parked cars, so they are printed by the thousand. Some cities and private
parking lots ban this, so tell the client to check the local rules. Ask
whether they want the ready card. Its front is their color from edge to
edge, so it shows on a windshield: the brand, a headline in large capitals,
what they buy and the QR code. Its back is dark: a promise, three lines about
what they buy, the same QR code, and the contact person with the phone in
large figures. It comes in the size print shops in their country use
(`CARD_SIZE`). If they have their own designer, skip to the QR codes below
and give the designer the SVG.

Make it once as it is:

```bash
.venv/bin/python -m app.cli card --env-file clients/<id>.env
```

Open `cards/<brand>-preview.png` for the person to look at (macOS: `open`,
Linux: `xdg-open`, WSL: `explorer.exe`). Then go through the design with them,
one item at a time: say what is there now and ask whether to change it.

1. The headline, two lines in large capitals (`card.front_hot`,
   `card.front_rest`), e.g. "We buy / all cars": the shorter the lines, the
   larger they print. Never a rival's name: not "We
   buy any car", a registered brand, and not "Compramos tu coche" in Spain or
   anything close to "Wir kaufen dein Auto" in Germany.
2. The three short tags under it (`card.front_tag_1` to `card.front_tag_3`).
3. The call to action under the code and the hint below it (`card.cta`,
   `card.scan`).
4. The promise on the back, two lines (`card.back_title_1`,
   `card.back_title_2`), and the three lines under it
   (`card.back_list_1` to `card.back_list_3`).
5. The contact: whose name goes on it, if anyone's (`--name "<name>"`), and
   the phone (`BRAND_PHONE`, or `--phone`).
6. The color. It covers the whole front, and the type on it turns black or
   white by itself, whichever reads better. If the business has official
   print values for it (CMYK, from a brand guide or an earlier print job),
   pass them as `--cmyk C,M,Y,K`; otherwise the screen color is converted.
7. The logo (`BRAND_LOGO`) and the card size (`CARD_SIZE`).

Wording goes into the client's own texts file, `clients/<id>/texts.json`
(`LOCALE_FILE`), with only the keys that change under `card`, never into
`locales/` (see [Customizing the form](#customizing-the-form)). After each
answer, make the card again with the same options and show the new preview.
If a text is too long to print legibly, the command says which one to
shorten. The layout itself (where things sit, the fonts, the code's size) is
the same for every client: it is what keeps the card print-ready. A business
that wants a different layout gives its designer the QR code SVG below.

For printing, tell the person:
- Send `cards/<brand>.pdf` to the print shop. It is print-ready: the size
  shops in the client's country use (`CARD_SIZE`: US 3.5 x 2 in, Russia
  90 x 50 mm, Europe 85 x 55 mm, or the size given) with their bleed added, CMYK, fonts
  embedded. If the shop asks for crop marks, send
  `cards/<brand>-crop-marks.pdf` instead.
- Choose a matte or uncoated stock if the owner will write on the cards.
- Screen colors print a little duller, and the front is one color from
  edge to edge. Order a proof first, look at that color and scan the QR
  code with a phone before the full run.

**QR codes** for every printed place from step 3 (a sticker, a partner's
poster, a sign), one per label:

```bash
.venv/bin/python -m app.cli qr --env-file clients/<id>.env --source sticker --size-mm 60
```

The files land in `qr/`: the `.svg` is for the printer, the `.png` for a quick
look. `--size-mm` is the printed side of the code: about a tenth of the
distance it is scanned from (a poster read from a meter away: 100). Tell the
person: send the SVG to the print shop, ask them not to crop the white margin
around the code, and scan a printed proof before ordering a batch. If the
command refuses (the code would print too small), it says why: print it larger
or use a shorter address. A warning that a label would show as Other means it
is missing from `SOURCE_LABELS` when preparing installer-generated codes.
Codes created in the dashboard already have a name and are ready to use.

**Links** for the online places from step 3 (the maps listing, social
profiles and local groups), one per label:

```bash
.venv/bin/python -m app.cli qr --env-file clients/<id>.env --source maps --link-only
```

Give the person each link with where it goes: the website field of the
Google Maps or Yandex Maps listing, the bio link of each social profile, a
post in each local group, and, if the business has a website, the address of
its "Sell your car" button (`--source website`), for whoever edits the site.

## Step 10. Hand over

For Amvera use the [verification and handover checklist](docs/deploy-amvera.md#verify-and-hand-over) and the owner summary below.

On a server of the business's own there is nothing to transfer: the business
owns the server and the domain, and the person's SSH key is the way in. With
a support plan it stays; without one, the business removes it in the
provider's panel. Skip to the summary below.

**Hand the project to the business's Railway account.** The person does this
in the browser; guide them one click at a time:

1. Open the project with `railway open`, then **Settings**, **Members**.
2. Invite the email the business signed up with (step 2) as **Editor**, and
   ask the business to accept the invitation.
3. Click the three dots next to the business, then **Transfer Ownership**.
   The business confirms in an email within 24 hours; both accounts must
   have an active Hobby or Pro plan.
4. Once it is confirmed, the business is the owner and Railway bills its
   card. Check **Members**: with a support plan, the person stays on the
   project as Editor, enough to deploy updates with the same command (the
   project keeps its id, `RAILWAY_PROJECT_ID`). Without one, the business can
   remove them.

The settings file stays with whoever supports the system: updates need its
keys. If the business moves support to someone else, it goes to them over a
private channel (a password manager's shared item, not email or chat).

Then summarize for the person, in their language: the three addresses, where
the settings file is and what the chosen hosting and domain cost.
Give them a short note for the owner in
the owner's language (English in the US):

- The form address, the business card link and the dashboard address.
- What the statuses mean is in the app: Settings, Help.
- Privacy: a seller's name, phone, email and photos are erased automatically
  90 days after the lead is marked Purchased or Rejected. Leads never closed
  are never erased, so close them when done. Keep contact details out of
  staff notes: those notes remain after the scheduled cleanup.
- The password is the owner's own: nobody else knows it. It can be changed in
  Settings; if it is forgotten, the person who installed the system can reset
  it, and the owner chooses a new one at the next sign-in.

And remind the person:
- Updates: follow [Select the release](#select-the-release) to check out the newest stable tag, then the same deploy command, while
  they have the necessary Amvera, Railway or server access.
  With texts of its own in another language, the deploy names any text the
  new release added: add it to the business's file and run it again.
- Forgotten owner password: change `OWNER_PASSWORD` in the settings file and
  deploy again. That signs every device out; give the owner the new password
  through the password manager, as in step 8. The owner replaces it at sign-in.
- Backups: Railway keeps about 4 weeks of continuous database backups
  (point-in-time recovery). Photos are not backed up, which is fine: they are
  working material that is erased anyway. On a server of the business's own,
  the dumps sit on that server: keep a copy off it (docs/deploy-vps.md).
  For Amvera, record a completed PostgreSQL backup and tested photo recovery
  for the selected store. A failed Data snapshot is not a recovery point.
- Changing the look later: change the settings file or the files in
  `clients/<id>/`, then deploy again. A phone keeps the app icon it was added
  with: to see a new icon, remove the app from the home screen and add it
  again (then turn notifications on again).

## Another country

The system can be adapted for other countries without changing its code:
its language, its form, its privacy policy, its card and, where needed,
where it runs. The legal side needs a local check: whether sellers' data may
be kept where the system runs, whether it may leave the country, and what
the business must register are for the business's local lawyer to confirm,
not for you to decide. Everything country-specific goes into the business's own files in
`clients/<id>/`, next to its settings, never into `presets/` or `locales/`:
then a new release applies to every client without conflicts.

**Start from `countries/` when the country is there.** For these countries
and languages the files are already made: `us-es` (the United States in
Spanish), `ca` and `ca-fr` (Canada in English and in French), `br` (Brazil),
`ru` (Russia), `gb` (the United Kingdom), `de` (Germany), `fr` (France), `es`
(Spain) and `pl` (Poland). Each folder has `settings.env`, the country's
lines for the settings file, and where the shipped files don't fit,
`texts.json`, `form.yaml` and `policy.md`. Copy those three into
`clients/<id>/`, add the lines of `settings.env` to the business's settings
file with the paths changed to `clients/<id>/...`, and leave `demo.yaml`: it
is only for the demo. Then go through the list below to check the files with
the business rather than to write them: the questions, how sellers like to
be reached, the card's size, where it runs. Say plainly that the texts were
written without a native speaker's review: read the form back with the
person, in the sellers' language, before the owner sees it. The policies are
drafts for the business's lawyer. For a country not in the list, the folder
nearest to it (the same language, or the same law, such as the GDPR in the
EU) is still a better start than the US files.

Go through the list below for the business's country. For each practical
point, use what you know and look up what you are not sure of (a web search,
when you have one): the country's rules change, and a wrong guess ends up
printed on a thousand cards. Tell the person what you found in a sentence or
two and let them confirm it with the business. The legal points go to the
business's local lawyer: say what is commonly known, say where you are not
sure, and never present either as a legal answer.

**First, what decides the plan** (before step 1):

1. **What the system cannot do there.** Say it at once, before anyone
   pays for anything:
   - Languages written right to left (Arabic, Hebrew, Persian, Urdu): the
     form and the dashboard are laid out left to right only. Offer English,
     or a language the sellers also read, if that works for the business.
   - On the card, scripts whose letters join or change shape (Arabic,
     Hebrew, Hindi and the other Indian scripts, Thai): the card command
     refuses them. The form and the dashboard show them, but the card's
     texts must be in another script, or the print shop sets the card from
     the QR code (step 9).
   - One language per instance: the one most sellers read.
   - Next to Call, a lead's second button follows the seller's choice: a
     text, an email, WhatsApp, or Telegram for a seller who chose it. Where
     sellers use another messenger (WeChat in China, LINE in Japan and
     Thailand, KakaoTalk in Korea, Viber in some countries), it can be added
     as a contact method the seller picks; the owner then reaches them by
     the phone number, and the button opens WhatsApp.
   - Notifications reach the owner through the phone maker's push service:
     an iPhone, or an Android phone with Google's services (in mainland
     China, usually an iPhone).
2. **Where the data may be kept**, for the local lawyer to confirm: whether
   sellers' names and phones must stay in the country, whether keeping them
   abroad needs extra paperwork, and whether the business must register with
   a regulator. Until the lawyer has answered, plan for a server in the
   business's country (below).
3. **Whether a site needs a permit there**, also for the lawyer: some
   countries require one before a server in the country may serve a site
   (mainland China's ICP filing takes weeks). Ask before promising a launch
   date.
4. **Whether the business can pay Railway**: its country's cards may be
   refused. Then a server of its own.
5. **The domain.** Any domain the business owns works. Some country domains
   ask for documents (look it up); a `.com` never does.

**Where it runs.** Railway, as in the steps above, unless points 2–4 call for
another option. Consider the Amvera preview if its app, database, photo and
backup regions and its billing fit the business. A server of the business's
own can use `tools/deploy_vps.py` ([server guide](docs/deploy-vps.md)).

If the business needs a new server, help it rent one in its own name from a
provider in its country: Ubuntu 24.04, 2 GB of memory, 20 GB of disk, a
public IPv4 address. Give the person this computer's SSH public key
(`~/.ssh/id_ed25519.pub`; make one with `ssh-keygen -t ed25519` if there is
none) to add when the server is created, or have the person run
`ssh-copy-id root@<address>` once in their terminal and enter the provider's
root password there. In Claude Code they can prefix the command with `!`.
Then `VPS_HOST=root@<address>` in the settings file. The domain gets an A
record pointing at the server's address before the first deploy (step 6
moves before step 5). Where Docker Hub is slow or closed, set
`DOCKER_MIRROR` (the provider's mirror, or `https://mirror.gcr.io`). The
daily dumps stay on that same server: have the business turn on the
provider's server backups if it offers them, or copy a dump off now and then
([docs/deploy-vps.md](docs/deploy-vps.md#logs-backups-restore)).

**Then the details** (with step 3):

- **Language**: `LOCALE`, the language's code, with its script where it is
  written in more than one: `ru`, `sv`, `tr`, `ja`, `zh-Hans` (simplified
  Chinese) or `zh-Hant` (traditional). Never the country (`zh-CN` is
  refused): that comes from the form.
- **Phone numbers**: set `phone_region` to the two-letter country code for
  sellers' phone numbers. The form rejects numbers outside that region.
- **Postal code**: its pattern in the form (`postal_code_pattern`, e.g.
  `'\d{6}'` in Russia, `'\d{3} ?\d{2}'` in Sweden), or the field dropped
  where the country has none.
- **Distance**: kilometers or miles (`distance_unit`).
- **Currency** (`CURRENCY`): use the business's three-letter currency code.
  Where a car costs millions (Korean won, Vietnamese dong, Indonesian rupiah), raise the price question's `max` in the form to a
  generous price in that currency: the field takes as many digits as that.
- **Time zone** (`TIMEZONE`): use the business's local IANA time zone.
- **The form's questions.** Offer the US questions, translated, and ask
  which details the buyer uses to value a car, such as title status, ownership
  history or an outstanding loan. Include makes that sellers drive locally.
  Make questions optional when sellers may need to look up the answer.
  Outside the US, keep the postal code optional or ask for the city alone.
  Where buyers look a car up by its number plate rather than the VIN
  (the UK, France, Spain, Brazil), the
  form asks for the plate (`registration`), marked `personal: true`: a
  registry ties a plate to its owner, so it is erased with the contact
  details.
- **How sellers like to be reached**: ask the business which contact methods
  to offer. See point 1 for the messengers the app can open directly.
- **The card's size** print shops there use (`CARD_SIZE`): `3.5x2in` in the
  US and Canada, `90x50mm` in Russia, `85x55mm` in most of Europe, or any
  card from `85x50mm` to `92x56mm` (Japan's `91x55mm`, China's `90x54mm`).
  Look it up for other countries.
- **The card's font.** The card's own font has Latin and Cyrillic letters.
  For Chinese, Japanese, Korean, Greek and other scripts, `CARD_FONT` names
  a font that has them: with the person's OK, download the static Bold
  `.ttf` of the right Noto font from Google Fonts (Noto Sans SC, TC, JP or
  KR, or Noto Sans; free to use) into `clients/<id>/`. The form and the
  dashboard need nothing: phones show those scripts in their own fonts.

**The business's files** (with step 4), in `clients/<id>/`:

1. `form.yaml` (`PRESET_FILE`): a copy of `presets/us-car-buyout.yaml` with
   its own `id`, `distance_unit`, `phone_region` and
   `postal_code_pattern` instead of `postal_code_format`, and the changes
   agreed above.
2. `texts.json` (`LOCALE_FILE`): the whole of `locales/en.json` in the
   sellers' language. Every key, with `{placeholders}` exactly as they are;
   US details made local (the phone placeholder in the local format, "ZIP
   code" in the local term, the card's texts under `card`); texts for any new
   question. Short and natural, in the same tone: read it back as a seller
   would. A placeholder gets its word or date as it is, in one form, and a
   counted text has only English's one and many: word them so they read
   naturally for every value. For example, a label like "Source: {source}"
   lets the source name stand on its own. Then run `.venv/bin/python -m app.cli check-texts --env-file
   clients/<id>.env`: it lists every text still missing (it would show as its
   key on screen) and every placeholder that differs from English.
3. `policy.md` (`PRIVACY_POLICY_FILE`): the privacy policy in that language
   and under that country's law, built from `locales/privacy-policy.en.md`
   with its `{placeholders}` kept: the operator and its contact, what is
   collected and why, the legal basis (the seller's consent), where the data
   is stored, how long (90 days after a lead is closed), and the seller's
   rights and how to use them, in the terms of that law. Tell the person
   this is a draft. Before launch, the business's lawyer reviews it and
   confirms whether the business needs to register with a regulator.
4. In the settings file: `LOCALE`, `LOCALE_FILE`, `PRESET_FILE`,
   `PRIVACY_POLICY_FILE`, `CURRENCY`, `TIMEZONE`, `CARD_SIZE`, `CARD_FONT`
   if needed; and on a server of its own `VPS_HOST` and `PUBLIC_URL` (the
   domain, required there).

The deploy script checks all of it before uploading and names any missing
text or wrong field; the card command refuses a letter no font has. After
the deploy, go through the form once on a phone with the person, in the
sellers' language, and fix in `texts.json` whatever reads wrong before the
owner sees it.

## Customizing the form

Only if the business asks for different questions or wording. A client's
changes go into its own files next to its settings, never into `presets/` or
`locales/`: then a new release applies without conflicts, for every
client.

- Wording (the form's, the dashboard's, the card's): `clients/<id>/texts.json`
  with only the keys that change, e.g.
  `{"card": {"front_hot": "We pay cash"}}`, and
  `LOCALE_FILE=clients/<id>/texts.json` in the settings file. The keys are the
  ones in `locales/en.json`.
- Questions: copy `presets/us-car-buyout.yaml` to `clients/<id>/form.yaml`,
  change it, set `PRESET_FILE=clients/<id>/form.yaml`, and add the texts for
  any new question to the texts file. Keep the contact step where it is,
  right after the questions about the car: the lead is saved and the owner
  notified there, and whatever comes after it is optional for the seller.
  A question the business must have before the call goes before that step;
  every question added there costs some sellers.

[docs/customize-the-form.md](docs/customize-the-form.md) explains both
formats; a new question needs no database change. The deploy script checks
the files before it uploads anything and says which text or field is wrong.

## Troubleshooting

- **"The settings would not start in production"**: the message lists what is
  missing or malformed. Fix the settings file and run the deploy again.
- **"...lacks N texts this version shows"**: the release added texts that
  the business's own texts file (`LOCALE_FILE`) does not have yet. Add each
  listed key to that file in its language: `countries/<code>/texts.json` has
  them for the countries that ship, `locales/en.json` in English. Read the
  new texts back with the person, then run the deploy again.
- **"The git tree has uncommitted or untracked files"**: undo stray edits: a
  client's changes belong in `clients/<id>/`, never in tracked files. Files in
  `clients/` and `qr/` are ignored and never cause this.
- **The deploy waits and then times out**: `railway logs --service app` shows
  why the app didn't start.
- **Railway refuses with "Deploys have been paused" or the CLI cannot reach
  it**: check https://status.railway.com. During an outage nothing is created
  or charged; tell the person, and run the deploy again once Railway reports
  builds working. The script picks up where it stopped.
- **No notification on the iPhone**: the app must be opened from the home
  screen, iOS 16.4+, Focus off. In the dashboard: Settings → Notifications,
  switch off and on, then send a test. The red banner on the Leads page appears
  when no device can receive notifications.
- **A forgotten owner password**: see step 10.
- **"A brand file would not work"**: the message names the file and what is
  wrong with it (too dark for the dark screens, too small, not landscape).
  Ask the client for a better file, or leave that setting empty to keep the
  default.
- **Several businesses**: one settings file, one `clients/<id>/` folder and
  a separate installation and storage per business. Run the matching deploy
  command with the right file.
