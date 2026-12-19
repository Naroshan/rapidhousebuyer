# Free Valuation Tool v2 — current state & plan

Written up per request, before any further changes: how the tool works today, then a
plan for each of the three asks (accuracy/real data, the gated 75% offer, the
accept-offer flow), including what's genuinely buildable now vs. what needs a real
decision or credential first.

## How it works today

`valuation.html` is powered entirely by `js/rhb-valuation.js` — a single client-side
script, zero backend, zero live data of any kind. This is by original design, stated in
the file's own header comment: *"The estimate is a client-side formula, not a live data
lookup... every figure it shows is traceable to the multipliers below."*

**Inputs collected:** postcode (free text — used only for display and the lead email
subject line, never geocoded or used in the formula), bedrooms, bathrooms (collected
into state but **not currently used in the price formula at all**), property type,
condition, and — added in the most recent session — tenure (Freehold/Leasehold/Share
of freehold) plus, for leasehold, remaining lease years, ground rent and service charge.

**Formula:**
```
estimate = round(BASE_VALUES[type] × BEDROOM_MULT[bedrooms] × CONDITION_MULT[condition]
                  × TENURE_MULT[tenure] × leaseLengthReduction(leaseYears))
```
rounded to the nearest £1,000. `BASE_VALUES` is a hardcoded £ per property type (e.g.
Terraced house £420,000) — not derived from any real sale. The range shown is ±5% of
the estimate; the cash-offer range shown is 75–85% of it (`OFFER_LOW`/`OFFER_HIGH`).

**Lead capture:** an inline form (name/phone/email) submits to the same Formspree
endpoint every other form on the site uses, fires `generate_lead` to `dataLayer` on
success, then shows a "done" screen with Call/WhatsApp/WeChat.

Nothing here is a real AVM. It's a fast, free, honest-about-its-limits placeholder.

## Part 1a — Accuracy via real market data

**What's asked:** Land Registry sold prices within 0.5mi (widen if too few) from the
last 24 months; EPC data for floor area/type similarity; UK HPI to bring old sale
prices to today's values; tenure + lease-length (done); widen-then-mix-tenure with a
lower confidence level when data is thin; recency/proximity/similarity weighting;
show range + central figure + confidence (high/medium/low); API keys in env vars;
designed so a paid source (e.g. PropertyData) can be added later.

**Data source reality** (checked just now, not assumed from memory):

| Source | Live query API? | Notes |
|---|---|---|
| HM Land Registry Price Paid Data | **No.** Monthly bulk CSV only (OGL-licensed, full UK history). | To answer "sales within 0.5mi, last 24mo" I'd need to ingest a regional subset into my own queryable, geo-indexed store — there is no official way to query this live by postcode/radius. |
| Postcode → lat/lon | Yes — **postcodes.io**, free, no key, built on the ONS Postcode Directory. | Solved, no decision needed. |
| EPC floor area / property type | Yes — **EPC Open Data Communities API**, free but requires a registered API key. | Must be called server-side — an API key can't be exposed in browser JS. |
| UK House Price Index | No live API — published index tables (ONS/HMLR), refreshed monthly. | A small reference table to bundle, used only to inflate an old sale price to today's equivalent. |
| PropertyData / Searchland (paid) | Yes, both have a dedicated sold-prices endpoint. | Confirmed the endpoints exist; have **not** confirmed pricing for that specific endpoint or whether tenure/radius filtering is included — would need a trial signup to check. |

**The real implication: this site has no backend today, and real comps search needs
one.** Specifically, a Netlify Function that: geocodes the postcode (postcodes.io),
queries a small comps database for same-tenure sales within the radius (widening and
then mixing tenure if too few, lowering confidence accordingly), calls the EPC API
for similarity matching, applies the HPI inflation factor, and returns a weighted
`{low, central, high, confidence}`. The weighting/confidence math itself is pure logic
I can design and build; the comps database and EPC proxy are genuine new
infrastructure, not a JS change.

**What I'd need from you to build this for real:**
1. Confirmation that adding a real backend (Netlify Functions) is wanted — this is a
   first for the project; everything else on the site is static files.
2. An EPC Open Data Communities API key (registered under your own business — I can't
   create this on your behalf).
3. A call on PropertyData/Searchland (paid, faster to integrate, cost unconfirmed) vs.
   a DIY Land Registry ingestion pipeline (free, more setup) — at least for v1. I've
   designed the plan so either slots in behind the same interface, per your own
   "pluggable paid source" requirement.
4. Somewhere to host a small comps database — a hosted Postgres (Neon/Supabase) is the
   natural fit for a Netlify Function and likely free at this data volume.

Without 1–4, I can't honestly build the comps-search half of this — I'd either have to
fabricate "confidence" numbers with no real search behind them (which I won't do, since
it directly contradicts this tool's own stated design principle and would mislead real
home sellers), or leave it unbuilt. Everything else below doesn't block on this.

## Part 1b — "Fancy finding out what we would offer you?" (flat 75% offer)

Straightforward, no new infrastructure: a new `OFFER_PERCENT = 0.75` config (kept
separate from the existing `OFFER_LOW`/`OFFER_HIGH` used for the always-shown 75–85%
range), a button under the result, gated on name/phone/email if not already collected,
showing `round500(estimate × OFFER_PERCENT)`.

**One open question, not a guess I want to make silently:** the tool already shows a
75–85% *range* unprompted, the moment the estimate appears. Adding a flat 75% *point*
figure behind a click risks looking inconsistent to a real visitor — "why did it say
75–85% a second ago, and now it's a specific, lower number?" Options: (a) this new flat
figure **replaces** the unprompted range entirely, (b) it sits alongside it as "the
real number, once you're ready to talk," or (c) something else you have in mind. I'd
rather get your steer than guess at the messaging.

## Part 1c — "Accept the offer" flow

- **PDF generation:** needs a Node-compatible library inside a serverless function
  (e.g. `pdf-lib` or `pdfkit`) — not the Python/reportlab I use for this session's own
  audit PDFs, which only exists in my sandbox, not in production.
- **Reference number:** rather than stand up a second database just for this, I'd
  derive the ref number from the HubSpot deal once it's created, keeping HubSpot as
  the single source of truth instead of a redundant store.
- **Emailing the PDF** to both the customer and your team needs a real transactional
  email service — Formspree (what every form on the site uses today) forwards
  submitted *data* by email but can't attach a generated PDF file. Nothing like this
  is configured anywhere in the repo currently.
- **HubSpot deal, stage "Offer Accepted":** I checked the connected HubSpot account
  (portal "Rapid House Buyer") — there's no deal pipeline set up yet with a matching
  stage, and creating deals from the live site (not from me, in this chat) needs the
  same kind of backend + credential as the call-back popup's HubSpot-contact piece
  below.
- The binding/non-binding disclaimer wording itself is just copy — no blocker there.

## Carried over from the WeChat call-back popup (already built on the frontend)

The call-back popup (shipped) emails your team on every submission already, via
Formspree — that part works today. What's **not** wired up yet: creating an actual
HubSpot contact tagged "Call-back request". I checked your HubSpot account's Contact
properties — there's no existing field for this kind of tag (no custom property, nothing
suitable already in `hs_lead_status`), and the site has no backend to hold a private
API token securely enough to call HubSpot directly from a visitor's browser.

## Everything I need from you, in one place

1. OK to add a real backend (Netlify Functions) — needed for the comps search *and*
   for both HubSpot integrations below.
2. An EPC Open Data Communities API key.
3. PropertyData/Searchland (paid) vs. DIY Land Registry ingestion, at least for v1.
4. A HubSpot **Private App token** (HubSpot → Settings → Integrations → Private Apps)
   — needed for both the call-back contact tag and the "Offer Accepted" deal.
5. How you want "Call-back request" represented in HubSpot: a new custom contact
   property, the existing Lead Status field, or a List.
6. A deal pipeline + an "Offer Accepted" stage in HubSpot (doesn't exist yet) to
   target, or confirmation you want me to create one.
7. A transactional email service + credential (Postmark/SendGrid/Mailgun/SES — happy
   to recommend one if you don't have a preference) for the PDF-attachment email.
8. Your steer on the 75–85% range vs. flat-75% messaging question in Part 1b.

Nothing above blocks the parts that *don't* need it — I can build the flat-75%-offer
button's math/config and PDF template right away once 1b's messaging question is
answered; the rest waits on real credentials rather than guesses.
