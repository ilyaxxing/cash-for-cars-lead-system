# The business

Who buys this system, what you sell, what to charge, where the clients are,
and the other niches and countries it fits. The short version is in the
[README](../README.md).

![Six demo screens showing the seller form, incoming leads, seller contact, statistics, and source links with QR codes](media/screens.png)

## Who buys it

Businesses that buy used cars straight from private sellers:

- cash-for-cars and "we buy cars" buyers;
- junk and salvage car buyers;
- small used car lots and independent dealers;
- wholesalers and people who flip cars.

How many there are depends on the area: count the cards under wipers, the
road signs and the map listings where you live. The best client already hands
out cards or puts up signs: they already spend on getting sellers, and a code
reaches people who would not call.

## What you sell

A done-for-you lead system under the buyer's own name. Many people who find a
card under their wiper or see a sign would rather not call a stranger, calls
come at odd hours, and each one starts with the same questions. With a QR code
or a link the seller answers three short steps about the car and leaves their
contacts, and the owner gets a push, usually within seconds, so they call
while the seller is still looking for a buyer. The car (make, model, year,
mileage and condition) is always in the lead; the asking price and photos are
there when the seller adds them.

Use Claude Code or Codex. On Railway, build the project on your account and
transfer it to the client's account. If the client uses its own server,
install directly there. The client owns the hosting and domain. You charge
for the setup and, if they want it, for support. Some cities and private lots
restrict leaving flyers on cars, so the client should check the local rules.

## What the business gets

- **Windshield cards with a QR code** on both sides: business-card size (3.5 x 2 in in the US), made
  to be left under wipers, in their color from edge to edge on the front,
  with their logo and phone. A print-ready PDF (bleed, CMYK) for any print shop. A QR code or a
  link for every other place sellers see, each counted separately (below).
- **A form for sellers** that asks for the car first (make, model, year,
  mileage, condition), then the contact details: at that point the lead is
  saved and the owner notified. Accident and loan history, asking price,
  location, VIN and guided photos follow as optional extras, added to the
  same lead, so a seller who stops early is not lost.
- **A push notification** to the owner's phone for every new lead, usually
  within seconds. iPhone and Android.
- **An app on the owner's phone**: leads by status (New, In Progress,
  Purchased, Rejected), photos, notes, a one-tap call and a second button
  for the way the seller asked to be reached (a text, an email, WhatsApp, or
  Telegram where the business offers it), and
  statistics: how many sellers came and how many cars were bought, from
  each place.
- **Their own brand and their own accounts**: their name, color, logo and
  domain, hosting account and database.
- **Privacy built in**: a privacy policy template, a consent checkbox, and
  automatic cleanup of the form's contact fields and uploaded photos 90 days
  after a lead is closed. Staff notes are kept separately.

## Where leads come from

A card under a wiper comes first. Every other place gets its own QR code
(printed) or link (online), and statistics show how many sellers and bought
cars each one brings:

- **A card under a wiper**: the card's own code.
- **A sticker on the buyer's own car**: seen in traffic and parking lots.
- **A poster at a partner repair shop or tow company**: one code per
  partner, so each one's sellers are counted.
- **A sign or banner**: a large code for people who stop, and the address in
  large letters (someone who types the address by hand shows up as Other).
- **A link in the business's map listing**: use the website field on the
  map service local sellers use to find the business.
- **A link in the social profiles and local groups**: in the bio, and in
  posts in neighborhood and car groups.

## Pricing

Suggested starting points.

| | Price | What it covers |
|---|---|---|
| Setup | $300-600 once | Turnkey: installation, their name, color and logo, connecting their domain, the app on the owner's phone, the card PDF, and QR codes and links for every place. |
| Support (optional) | $25-50 a month | Up to two small changes a month (form questions, texts, new QR codes and labels), updates to new releases, a reply within a working day. New features and rework are extra. |
| Hosting | Railway from $5 a month, or the server provider's rate | The client pays its hosting provider directly. |
| Domain | about $10-15 a year | Required, in the business's name. Free if the business has a website: use a subdomain such as `buy.<their domain>`. |
| Printing | usually under $150 per 1,000 cards | Any print shop; the PDF is print-ready. |

Hosting, the domain and printing are paid by the client directly, on top of the setup price.

Railway hosting is from $5 a month (Railway Hobby includes $5 of usage; anything above is billed, taxes may apply).
Check the bill after the first week.

You pick the price within the range, and whether to sell the setup alone or
with monthly support. You need access to Claude Code or Codex. For Railway installations,
you also need a Railway Hobby account while building and testing the project.
For a client-owned server, the client pays its hosting provider directly.

The argument for the owner is arithmetic, not a promise: if a car earns them
a few hundred dollars, one extra car from the system pays for the setup.
Whether it brings one, the first weeks will show.

## Finding clients

The short list. What to say first, what buyers ask and how to offer the
setup are in [Getting your first client](first-client.md).

- "We buy cars" cards under windshield wipers, and road signs with a phone
  number.
- Google Maps: "we buy cars", "cash for cars", "junk car buyer" with a city
  name.
- Facebook Marketplace and local groups: accounts that post "we buy cars, any
  condition".
- Craigslist: "we buy" posts in cars and trucks.
- Tow companies, repair shops and junkyards: they know every buyer in town.

When you talk to one, send them [the page for car buyers](https://car-buyer-demo.github.io/) with their
name and color in the link (`?name=Rapid+Cash+Cars&color=ff8a00`, or the
link maker on the project page): a live demo of the form and the app in
their own look, with no prices or setup details on it.

## Other niches

At its core the system is a questionnaire with photos, an instant
notification and an app to work the leads. How much of it changes for
another niche depends on whether the thing has a make (or brand) and model.

### Form settings only

The questions are a preset file, the wording a texts file and the photo
slots a list. A lead is titled by its make and model, with the year and
mileage under it, so vehicles and electronics fit with no change to the app:

| Niche | The form asks | Photos |
|---|---|---|
| Junk and scrap cars | Running or not, title, pickup address | The car, the damage |
| Motorcycles, boats, RVs, trailers | Make, model, year, miles or engine hours, title | A walkaround |
| Trucks and heavy equipment | Make, model, year, hours, maintenance, location | The machine, the hour meter |
| Phones, electronics, appliances | Brand and model (in the make and model fields), condition, accessories | Front, back, screen |

Photo guide sketches are drawn for cars; other items get plain photo tiles unless new sketches are added.

Engine hours or a boat's hull number are questions of their own: they show
in the lead, not on its card in the list. To adapt it, tell your assistant what
the business buys, for example:
*"Adapt this system for a business that buys motorcycles. Ask for make,
model, year, mileage, title status and photos of both sides and the
dashboard."*

### Needs changes to the app

| Niche | The form asks | Photos |
|---|---|---|
| "We buy houses" investors | Address, condition, timeline, mortgage | Rooms, roof, problems |
| Repair and service quotes: auto body, roofing, junk removal | The problem, address, urgency | The damage, the job |

These have no make and model: the lead cards and the lead's fields (make,
model, year and mileage, also in the notification's title) have to change.

## Other countries

The system is adapted to another country during setup: the sellers'
language, the questions, the privacy policy and the card's size. The legal
side is for the business's local lawyer to check. Ready files for several
countries are in [countries/](../countries/); see
[SETUP.md](../SETUP.md#another-country).
