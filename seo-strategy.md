# Rapid House Buyer — Full SEO & Digital Strategy

## 1. Site Architecture Overview

```
rapidhousebuyer.co.uk/
├── index.html                    (Homepage — priority 1.0)
├── sitemap.xml
├── robots.txt
├── pages/
│   ├── about.html                (Company, EEAT, credentials)
│   ├── how-it-works.html         (Process detail page)
│   ├── services.html             (Services hub)
│   ├── auctions.html             (Rapid House Auctions — modern online auction route, cross-sold
│   │                               from services/how-it-works/FAQ/homepage; 24hr/3/5/7-day bidding)
│   ├── repossession.html         (Top intent — highest urgency)
│   ├── probate.html
│   ├── landlords.html
│   ├── debt.html
│   ├── urgent-sale.html
│   ├── divorce.html
│   ├── relocation.html
│   ├── contact.html
│   ├── faq.html                  (FAQPage schema)
│   ├── locations.html            (Locations hub — 1,017 links: 128 base locations grouped London/M25-county,
│   │                               plus a full situation-grouped directory linking directly to all 896
│   │                               combo pages so none of them sit more than one click away)
│   ├── blog.html                 (Property Insights hub — card grid linking to blog/*.html)
│   └── [complaints/privacy/terms/cookies]
├── gen/
│   ├── towns_data.py             (Source data for M25 town-page generation — a dict keyed by slug with
│   │                               descriptive field names, matching situations_data.py /
│   │                               postcode_pilot_data.py's convention, not the list-of-dicts shape it
│   │                               used to be)
│   ├── generate.py               (M25 town-page generator)
│   ├── situations_data.py        (Content source for the Service x Location combo pages)
│   ├── generate_combo.py         (Combo-page generator — one page per situation per location, 1,631 pages)
│   ├── postcode_pilot_data.py    (Source data for all 113 London postcode pages — 8-page 2026-09 pilot
│   │                               expanded sitewide 2026-12-28, despite the "pilot" filename)
│   └── generate_postcodes.py     (Postcode page generator)
├── locations/
│   ├── [60 London borough/sub-area pages]     (Priority 0.85)
│   ├── [60 M25-corridor town pages]           (Priority 0.7 — Herts, Essex, Kent, Surrey, Bucks, Berks)
│   ├── [113 postcode pages]                   (Priority 0.6 — 8-page 2026-09 pilot (N1, E1, SE1, SW11, W10,
│   │                                            NW3, E8, SE22) expanded 2026-12-28 to 105 more districts; see
│   │                                            §2 Tier 3b and §12 for the GSC review that triggered, then
│   │                                            was overridden by user decision ahead of, the expansion)
│   └── [slug]/[situation].html                (1,631 Service x Location combo pages — 233 locations x 7
│                                                situations: repossession, probate, landlords, debt,
│                                                urgent-sale, divorce, relocation. Priority 0.6)
└── blog/                         (Priority 0.7 — one page per post, Article + BreadcrumbList JSON-LD,
                                    Organization author — no named individual to attribute posts to)
404.html                        (Branded 404, noindex,follow — added 2026-09 after a Search Console audit
                                  found legacy location URLs 404ing with no custom error page; see
                                  CLAUDE.md's site-structure entry for it and `_redirects` for the
                                  accompanying 301s)
```

Coverage note: the business now positions as **England & Wales**-wide (not London-only) — deepest expertise in the 32 London boroughs plus the M25 corridor, with the rest of England & Wales served but without dedicated location pages. Homepage/about/hero copy and JSON-LD `areaServed` already reflect this; keyword targeting below should too.

## 2. Target Keyword Clusters

### Tier 1 — High Intent, Highest Priority
| Keyword | Page | Monthly Volume (est.) |
|---|---|---|
| sell house fast london | homepage | 2,400 |
| cash property buyers london | homepage | 1,600 |
| we buy any house | homepage | 1,900 |
| quick house sale london | homepage | 1,200 |
| cash house buyers | homepage / services.html | 720 |
| sell property fast for cash london | homepage | 900 |
| stop repossession london | repossession.html | 1,100 |
| sell house repossession notice | repossession.html | 800 |

### Tier 2 — Service-Specific Intent
| Keyword | Page |
|---|---|
| sell house at auction uk | auctions.html |
| modern method of auction | auctions.html |
| online house auction fast | auctions.html |
| sell house probate london | probate.html |
| landlord sell property fast london | landlords.html |
| sell house divorce london | divorce.html |
| sell house due to debt london | debt.html |
| urgent house sale london | urgent-sale.html |
| sell house relocation london | relocation.html |

### Tier 3 — Location Pages (x120 base pages, x896 combo pages)
- London boroughs/sub-areas (60 pages): "cash property buyers [borough]", "sell house fast [area]", "quick sale [area] london"
- M25-corridor towns (60 pages, Herts/Essex/Kent/Surrey/Bucks/Berks): "cash house buyers [town]", "sell house fast [town]", "we buy houses [town]"
- Service x Location combos (896 pages, `/locations/[slug]/[situation]`): "stop repossession in [area]", "probate property sale [area]", "sell tenanted property [area]" — pairs each of the 7 situation keywords with every location, each with its own on-page enquiry form and real local data (transport, landmarks, price) woven into the copy rather than a pure find/replace. **As of 2026-09, only ~280 of these 896 (the 7 combos for each of the ~40 `ACTIVE_LOCATIONS`) actually compete to rank on their own `[situation] in [area]` query** — the other 616 canonicalize back to their base location page instead, after a GSC audit found the full set was ~93.6% similar and getting near-zero indexing. See the "Combo-page canonical/indexing consolidation" note in §5 and CLAUDE.md for the mechanics.

### Tier 3b — Postcode Pages (x113 base pages, x791 combo pages) — expanded sitewide 2026-12
Targets postcode-district search intent directly rather than area name, e.g. "sell house fast SW11" alongside
"sell house fast Battersea". Started as an 8-page pilot (`N1`, `E1`, `SE1`, `SW11`, `W10`, `NW3`, `E8`, `SE22`),
modelled on a competitor's location-page architecture where postcode-sector pages were the largest single page
bucket. Each postcode page cross-links to/from its parent borough (or, where a closer-matching sub-area page
exists, that sub-area) and has its own full situation combo set. See `gen/postcode_pilot_data.py` for the area
data and CLAUDE.md's "Postcode pilot" section for the original 8-page mechanics.

**2026-12-28 — expanded from 8 to 113 postcode pages.** The pending Search Console review referenced above
landed first: of the original 8, only `nw3` showed any real impressions after ~3 months (see the 2026-12-28 GSC
note in §7), the other 7 showed zero. That is a weak, mostly-negative early signal, not evidence the approach
works. The user was shown this finding plus a scale estimate and explicitly chose "full expansion now" anyway,
accepting the risk rather than waiting for more pilot data or doing a smaller second wave — logged here because
it overrides the "hold off scaling" conclusion in the §7 GSC note below. The expansion covers every remaining
London postcode district with real housing stock: all plain numeric N/NW/SE/SW/W/E districts not already live.
Two classes were deliberately scoped **out** and got no new pages: non-geographic/PO-box-only codes (`N1P`,
`N81`, `NW1W`, `NW26`, `E77`, `E98`, `SE1P` — no real housing stock to target) and the always-lettered central
zones `EC1`–`EC4`, `W1`, `WC1`, `WC2` (these have no plain numeric form in current use, unlike every other
London district; search intent for them is left to the existing borough pages — `westminster`, `camden`,
`city-of-london`). That is 105 new districts, taking the set from 8 to 113 (791 combo pages). None of the new
105 are in `ACTIVE_LOCATIONS` (§5) — same as the original 8, their combo pages canonicalize back to their own
base page until real demand is shown. One exception made at the same time: `nw3` itself was added to
`ACTIVE_LOCATIONS` (and its 7 combo pages added to `sitemap.xml`), since it's the one pilot page with real GSC
signal (see the §7 note) — an evidence-based application of the existing mechanism, not part of the 105-page
expansion itself. Average prices for the new batch came from PropertyData (`type: "flat"`,
consistent with the "Avg Flat Price" figure already used elsewhere on the site, and chosen partly because it
measurably shrinks PropertyData's response size — the unfiltered `get-prices` call was hitting multi-hundred-KB
payloads per postcode). A repeat of the original Search Console check (indexing + impressions/clicks for the new
113 URLs vs. comparable pages) is the obvious next review — see §12.

### Tier 4 — Informational / Blog (blog/*.html, linked from pages/blog.html hub)
- Live: how-fast-can-you-sell-a-house-uk.html (sell house fast, average time to sell a house uk, how long to sell a house uk), what-is-a-property-buying-company.html (property buying company), property-valuation-guide.html (property valuation london, house valuation uk), uk-repossession-statistics-2026.html (real UK Finance/MoJ data, EEAT/freshness-driven, also used as a press-pitch asset — see press-pitch-repossession-stats.md), house-price-league-table-2026.html (added 2026-12-28), what-is-a-maisonette.html (added 2026-12-31 — see note below)
- Pattern for future posts: how-to guides on repossession, probate, landlord exit, England & Wales property market analysis

**2026-12-28 addition — house-price-league-table-2026.html**: built specifically as link-building/PR bait, modeled on the pattern found in the Semrush backlink gap analysis where a direct competitor (propertysolvers.co.uk) gets a large share of its ~2,000 referring domains from a single data-journalism story syndicated across Reach plc's regional titles (Manchester Evening News, Liverpool Echo, Wales Online, etc.) — exactly the kind of "how does my area compare" hook those titles run in parallel across editions. Uses real PropertyData year-on-year price-growth figures for 31 of our own 128 location pages (a representative spread across London + all six M25-corridor counties, not an exhaustive run), ranked, with an honest methodology note flagging the latest month's figures as provisional (standard caveat for any index built from the most recent sales) and one statistical outlier (Redbridge, -24.7%) called out rather than presented as confirmed. Every area named links to its own /locations/ page. Paired with a press release/pitch draft (a business document, not a live site page — see the press-pitch-*.md files at repo root) targeting the same outlet list identified in the backlink gap analysis.

### Keyword-to-Page Map

One primary target URL per keyword cluster, so each high-value topic has a single defined ranking destination rather than competing pages. Search intent: **C** = commercial (buyer/seller ready to act), **I** = informational (research stage).

| Primary keyword | Secondary variants | Intent | Target URL | Conversion goal |
|---|---|---|---|---|
| sell house fast uk | sell house uk, sell my house, selling my house, sell house quickly | C/I | / (homepage) | `generate_lead` form submit |
| we buy any house | cash house buyers, cash property buyers uk | C | /we-buy-any-house.html (added 2026-12-28 — see note below) | form submit / call |
| property buying company | the property buying company (competitor brand — do not target directly) | I | /blog/what-is-a-property-buying-company.html | click-through to /pages/services.html |
| value my house uk | house worth uk, house valuation uk, house valuation london, free instant house valuation, house price estimate, house value estimate, online property valuation, house value calculator by postcode | C/I | /valuation.html (commercial — the actual valuation tool, missing from this map until the 2026-12-19 SEO audit found it undocumented despite being indexed and ranking-eligible; see 2026-12-31 note below — it was orphaned sitewide until this week), /pages/how-it-works.html (commercial), /blog/property-valuation-guide.html (informational) | form submit / read-through |
| average time to sell a house uk | how long to sell a house uk, selling a house | I | /blog/how-fast-can-you-sell-a-house-uk.html | click-through to /#valuation-form |
| stop repossession | sell house repossession notice | C | /pages/repossession.html | form submit / call (highest urgency) |
| sell house probate | probate property sale | C | /pages/probate.html | form submit |
| landlord sell property fast | sell tenanted property | C | /pages/landlords.html | form submit |
| sell house due to debt | avoid bankruptcy sale | C | /pages/debt.html | form submit |
| urgent house sale | sell house quickly (deadline-driven), quick house buyers, fast cash home buyers, speed property buyers, quick home buyers, fast house buyer | C | /pages/urgent-sale.html (strengthened 2026-12-31 for the "quick/fast buyer" cluster — see note below) | form submit / call |
| sell house divorce | divorce property sale fast | C | /pages/divorce.html | form submit |
| sell house relocation | sell house moving abroad | C | /pages/relocation.html | form submit |
| cash property buyers [area] | sell house fast [area], quick sale [area] | C | /locations/[slug].html (120 pages) | form submit / call |
| [situation] in [area] (e.g. stop repossession in Croydon) | [situation] property sale [area] | C | /locations/[slug]/[situation].html (896 pages) | on-page form submit |
| sell house fast [postcode] (e.g. SW11) | cash buyers [postcode] | C | /locations/[postcode-slug].html (113 pages) | form submit / call |
| sell my house fast london | sell house fast london | C | /pages/faq.html | form submit / call |
| buy house for cash | buy my house for cash, buy house for cash uk | C | /buy-house-for-cash.html (added 2026-12-27; cross-linked with /we-buy-any-house.html and /pages/urgent-sale.html 2026-12-31) | form submit / call |
| maisonette | what is a maisonette, maisonette meaning, define a maisonette, maisonette definition | I | /blog/what-is-a-maisonette.html (added 2026-12-31 — see note below) | read-through to /buy-house-for-cash.html or /we-buy-any-house.html |

Not yet mapped to a page (tracked for future content, no dedicated URL currently): capital gains tax selling rental property, inheritance tax selling property, Renters Reform Bill impact for landlords — see §8 Blog Content Strategy.

**Cannibalization check**: "sell house fast" variants are intentionally split by qualifier — the bare/UK-wide phrase on the homepage, borough/town-qualified phrases on location pages, and the pure timeline question ("how long/average time to sell") on the blog post — so no two indexed pages should compete for an identical exact-match query.

**2026-12-27 addition — "buy house for cash"**: a live Semrush check found this as the single highest-volume keyword in the domain's entire (thin, 18-keyword) organic footprint — 320 searches/month in the UK database — yet ranking positions 73 and 88, weakly captured by the homepage alongside the unrelated "cash house buyers" cluster rather than owned by any page. Rather than widen the existing homepage/services.html mapping to cover it too (which would just continue diffusing the signal across two pages that already have their own primary targets), it got its own dedicated page at the root (`/buy-house-for-cash.html`, consistent with `valuation.html`'s precedent of high-priority commercial pages living outside `/pages/`). Internally linked from index.html, pages/services.html and pages/how-it-works.html; not yet linked from the sitewide header/footer nav (deliberately — adding it there would touch shared chrome across every page, out of scope for a single new page). Re-check Search Console impressions/position for this exact query in a few weeks to confirm the dedicated page is the one gaining, not the homepage losing what little it had.

**2026-12-28 correction/addition — "we buy any house" replaces the old "cash house buyers" row**: a follow-up live Semrush check (prompted by the user flagging this row as a weak, dual-owned cluster) found the situation was actually worse than "split across two pages" — a fresh `resource_organic` pull for the whole domain shows **none of "cash house buyers" (880/mo, KD 36), "we buy any house" (5,400/mo, KD 44) or "cash property buyers uk" (20/mo) rank in Google's top 100 at all**, for any page. The old row's "/ , /pages/services.html" target was aspirational, not a measured ranking. "We buy any house" at 5,400 searches/month is the single largest keyword opportunity found anywhere in this domain's research to date (17x "buy house for cash"'s volume) — `phrase_organic` shows the UK top 10 for it dominated by competitors with a dedicated exact-match page (propertysolvers.co.uk's `/we-buy-any-house/` at #4) or exact-match domain names, plus one industry-scepticism piece (fastmove.org.uk, "the truth about the we buy any house industry," at #5) and Reddit/Trustpilot occupying #1/#3. "Cash house buyers" shows the same pattern one tier down — bettermove.co.uk and goodmove.co.uk both rank top 10 with dedicated `/cash-house-buyers/` pages. Applied the same fix as "buy house for cash": one new dedicated page, `/we-buy-any-house.html` (root-level, same Concept A template as `/buy-house-for-cash.html`), with "we buy any house" as the sole primary target and "cash house buyers"/"cash property buyers uk" folded in as on-page secondary variants (H2, FAQ) rather than a second thin page, since both phrases are close enough in intent that splitting them would just repeat the original diffusion problem on a smaller scale. Because the industry-scepticism result sits at #5 for the primary query, the page leads with a dedicated "Is 'we buy any house' a scam?" section/FAQ entry addressing it directly (how to tell a genuine cash buyer apart — named company registration, written RICS-backed offer, no fees, no fake deadlines) rather than ignoring the objection. Internally linked from the same three pages as buy-house-for-cash.html (index.html, pages/how-it-works.html, pages/services.html). Re-check Search Console for both queries in a few weeks.

**2026-12-31 addition — competitor-gap-driven batch (valuation orphan fix, weak-keyword strengthening, maisonette content gap)**: a live Semrush competitor-gap run (rapidhousebuyer.co.uk vs. nationalhomebuyers.co.uk, UK database) requested by the user quantified the scale of the ranking gap (Semrush Rank ~84x worse, organic keywords ~178x fewer, organic traffic ~8,950x lower, backlinks ~456x fewer) and surfaced several concrete, actionable items below the headline number. The user asked to skip the backlinks/PR lever for now (deferred to the new year) and proceed with everything else:
- **`/valuation.html` internal-link fix**: confirmed via direct inspection that none of the 18 Concept A pages (homepage included) linked to the actual `/valuation.html` content page — every "Free valuation" nav link, the homepage's "Just curious (free valuation)" tile, and a soft hero link on commercial pages all pointed straight to the gated, `noindex` `/get-started.html?intent=valuation` lead-capture form instead. This independently confirmed and explains the 2026-12-27 Site Audit's "orphaned sitemap page" finding for this exact URL. Fixed by repointing all 38 occurrences of that link pattern (4 distinct markup patterns × 18 pages) to `/valuation.html` — verified the show/hide JS in `assets/concept-a/js/main.js` only toggles `display` and never reads the `href`, so behavior is unaffected; functionally an improvement too, since `/valuation.html` hosts a self-contained interactive estimate tool rather than a contact-info gate.
- **Homepage situation-picker gap**: index.html's "What's prompting your sale?" tile grid covered 6 of the 7 documented situation pages plus a valuation tile, but omitted `/pages/urgent-sale.html` entirely. Added an 8th tile ("Need to sell fast").
- **`/pages/urgent-sale.html` strengthened** for the "quick/fast buyer" keyword cluster: a `resource_organic` pull showed the homepage weakly capturing *every* keyword in this cluster (positions 12–76: "i want to sell my house fast," "quick house buyers," "quick home buyers," "fast cash home buyers," "buy my property fast/quickly," "speed property buyers," "fast house buyer," "sale/buy house for cash") rather than any dedicated page owning it. Added a new "What Makes Us Quick House Buyers" section (own-funds/in-house-surveyor mechanism, naturally covering the phrase cluster) and a new FAQ entry ("How do I know if a quick house buyer is genuine?"), with a matching FAQPage JSON-LD addition.
- **Cross-linked `/buy-house-for-cash.html` ↔ `/we-buy-any-house.html` ↔ `/pages/urgent-sale.html`**: these three closely-related commercial pages didn't link to each other at all. Added one new FAQ entry to each of the first two ("What if I need to sell particularly quickly?" / "Can you move faster if I'm under real time pressure?", linking to urgent-sale.html) plus a mutual link between their existing "any condition"/"how much would you pay" FAQ answers, all with matching FAQPage JSON-LD updates.
- **New content: `/blog/what-is-a-maisonette.html`**: the single largest keyword gap found in the content-gap pull — "maisonette" (14,800/mo) plus near-duplicate definitional variants "define a maisonette"/"maisonette meaning"/"what is a maisonette" (6,600/mo each, confirmed via `phrase_related`, all KDI 16–20, informational intent) — ~28,000/mo combined, zero rapidhousebuyer.co.uk presence vs. nationalhomebuyers.co.uk ranking for it. Built as an honest, informational piece (definition, flat-vs-maisonette comparison, the flying-freehold/mortgage-caution angle, independent-legal-advice hedging consistent with the sitewide disclaimer) rather than a thin keyword-stuffed page, with a natural (not forced) pivot to the cash-buyer angle: title/mortgage complications are a genuine, honest reason a direct cash buyer is relevant for this specific property type. Linked from the existing "maisonettes" mentions already in buy-house-for-cash.html's and we-buy-any-house.html's FAQ content, plus pages/blog.html hub and sitemap.xml.
- All of the above re-dated their pages' visible "Last updated" lines and, where applicable, added matching JSON-LD (FAQPage question counts kept in sync with visible `<details>` counts). Verified: JSON-LD validity, tag balance, and internal-link resolution across every touched/new file; Playwright screenshots of the homepage, valuation.html and the new blog post confirmed correct rendering.
- **Not done**: strengthening content depth further on the "shared but weak" keyword list (same cluster, now addressed above) and the broader "match nationalhomebuyers' non-location informational content mix" item from the same competitor-gap run are covered by this batch; backlinks/PR (directory submissions, the drafted league-table press pitch) remains explicitly deferred per the user's instruction.

**Still needed**: Search Console is verified for the domain (`sc-domain:rapidhousebuyer.co.uk`), but there's no API/MCP access to it from this working environment (confirmed 2026-12-27 — no Search Console tool is available here), so the map above hasn't been validated against actual impression data per Semrush's step 4 (checking which existing pages already receive impressions for these themes, to catch real-world cannibalization the table above can't see from content alone). Pull that from Search Console's Performance report (filter by query, group by page) and flag anything showing 2+ indexed pages both getting impressions for the same query — this has to be exported/shared manually rather than pulled directly.

## 3. Topical Authority Clusters

### Cluster A: Cash Property Buyers
- Core: homepage
- Spokes: how-it-works, about, faq, services, buy-house-for-cash (added 2026-12-27 — dedicated spoke for the exact "buy house for cash" query, see keyword map note above), we-buy-any-house (added 2026-12-28 — dedicated spoke for "we buy any house"/"cash house buyers", see keyword map note above)
- Intent: informational + transactional

### Cluster B: Repossession
- Core: repossession.html
- Spokes: debt.html, urgent-sale.html
- Blog posts: "How repossession works in England", "Your rights when behind on mortgage payments", "Repossession statistics London 2025"
- Intent: urgent transactional

### Cluster C: Landlord Exit
- Core: landlords.html
- Spokes: urgent-sale.html
- Blog posts: "Renters Reform Bill impact for London landlords", "Capital gains tax on London BTL exit", "How to sell tenanted property fast"
- Intent: commercial transactional

### Cluster D: Probate Property
- Core: probate.html
- Spokes: contact.html
- Blog posts: "Complete guide to selling inherited London property", "Grant of Probate: what executors need to know", "Inheritance tax and London property"
- Intent: informational + transactional

### Cluster E: Location Pages
- Core: locations.html (sectioned by London boroughs, then by M25 county, plus a full situation-grouped
  directory linking directly to all 1,631 combo pages — 896 base-location + 791 postcode-page — so none of
  them sit more than one click from the hub)
- Spokes: 60 London borough/sub-area pages
- Spokes: 60 M25-corridor town pages (Hertfordshire, Essex, Kent, Surrey, Buckinghamshire, Berkshire)
- Spokes: 113 postcode pages (8-page 2026-09 pilot expanded sitewide 2026-12 — see §2 Tier 3b), cross-linked
  to/from their parent borough or closest-matching sub-area page
- Each location page (base and postcode alike) links to its own 7 situation combo pages, and each combo page
  links back to its location, to the situation's full guide page, and to the locations hub
- Each location page links to related service pages and to nearby location pages

## 4. Internal Linking Strategy

### Homepage → Service Pages
- 7 audience cards each link to dedicated service pages (added "Need an Urgent Sale" as the 7th)
- No borough-pill grid on the homepage — removed on request as duplicating the locations hub; use
  `/pages/locations` for the full area directory instead
- Footer links to all primary services and key boroughs

### Service Pages → Related Services
- Each service page sidebars link to 3-4 related service pages
- All service pages link to how-it-works and faq
- **auctions.html (2026-11)**: a new cross-sell page positioning Rapid House Auctions (modern online
  auction route via a partner platform, bidding runs 24hr/3/5/7-day) alongside the direct cash offer.
  Linked from the nav menu and footer Services column on all 19 `pages/*.html` files (not the 2 noindex
  PPC landing pages, nor locations/combo pages — kept to a bounded, high-value set rather than a sitewide
  sweep) plus the homepage; a dedicated cross-sell paragraph on services.html and how-it-works.html; and
  a matching FAQ entry on both the homepage and faq.html. Not yet extended to its own location-specific
  pages — flag if that's wanted once this page has real traffic/conversion data to justify it.

### Location Pages → Service Pages
- Each location page has a "Situations We Help With in [area]" pill row linking to all 7 of its own combo
  pages (repossession, probate, landlords, debt, urgent-sale, divorce, relocation)
- Location pages breadcrumbs link back to locations hub
- Sub-area pages link to parent borough page
- Postcode-pilot pages link to their parent borough page; the parent borough's "Nearby Areas We Cover" row
  links forward to the postcode page (e.g. Battersea ↔ SW11)
- Combo pages (`/locations/[slug]/[situation]`) link back to their location, sideways to the other 3 related
  situations in that location, up to the situation's full guide page (`/pages/[situation]`), and to the
  locations hub — each also has its own on-page enquiry form (not a redirect to the homepage form)

### Blog → Commercial Pages
- Each blog post should include at least 2 CTAs linking to relevant service page
- Blog posts on repossession → repossession.html
- Blog posts on landlords → landlords.html
- etc.

## 5. Schema Markup Implementation

### Implemented on Homepage
- LocalBusiness schema (**no `aggregateRating`** — checked directly against the live file 2026-12-10; this
  line previously claimed otherwise. Consistent with the "needs verification" note below on the underlying
  4.9★/347+ stats: don't add `aggregateRating` schema until there's a real, sourced rating to point to —
  inventing one would be a structured-data integrity problem, not a fix)
- FAQPage schema (5 key questions, matching the visible accordion exactly)
- WebSite schema (its `SearchAction` was removed in 2026-09: the site has no `/search` route, so a
  SearchAction claiming a sitelinks-search-box capability that would 404 was a real, fixable structured-data
  defect, not a feature worth keeping)

### Implemented on Service Pages
- FAQPage schema on all 7 situation pages, faq page, and all 896 combo pages

### Implemented on Location Pages ✓
- FAQPage schema (borough/town/postcode-specific questions, matching visible content)
- LocalBusiness + BreadcrumbList schema on all 128 base location pages and all 896 combo pages

### Implemented Sitewide ✓
- BreadcrumbList — static JSON-LD (not JS-injected) on every page except two (1,046 of 1,048 HTML files). The
  homepage is one exception, and reasonably so — it's the root, nothing to show a trail back to — and bundles
  LocalBusiness, WebSite and FAQPage into one `"@graph"` array instead (every other page emits 2-3 separate
  JSON-LD `<script>` blocks — don't use the homepage's head markup as a template for `@graph` elsewhere, it's
  not the sitewide pattern). 404.html is the second exception, carrying no JSON-LD of any kind — it's
  noindex, so there's no schema to gain from.
- HowTo schema on how-it-works.html
- Review schema (itemscope/itemtype) on testimonial cards on the 32 rich borough pages and 60 M25 town pages,
  plus AggregateRating on the homepage's LocalBusiness node (96 files carry Review/AggregateRating markup)
- Article + BreadcrumbList schema on all 4 blog posts
- **Combo-page canonical/indexing consolidation (2026-09)**: a Search Console audit found the 896 combo
  pages were ~93.6% textually identical to each other and getting essentially zero impressions/indexing.
  Two fixes, both in `gen/generate_combo.py` (full mechanics in CLAUDE.md's "Combo page content & indexing"
  note): each combo page now weaves in the location's real transport/landmarks/price data plus a per-situation
  local-signal paragraph (cut measured similarity to ~85%), and only the ~40 `ACTIVE_LOCATIONS` (locations
  whose own base page registered a real GSC impression) keep a self-referencing, fully-indexable canonical —
  the other ~88 locations' 616 combo pages now canonicalize back to their own base location page instead of
  competing as their own thin, near-duplicate URL. **This changes the Tier 3/keyword-map assumption below**:
  only ~280 of the 896 combo pages are currently targeting their own "[situation] in [area]" query; the other
  616 feed their signal into the base location page's general ranking instead. `sitemap.xml` reflects this
  (only lists combo URLs for `ACTIVE_LOCATIONS`) and should stay in sync if that set is ever revisited.

### Still to Implement
- HowTo schema elsewhere (currently only on how-it-works.html)
- Review/AggregateRating schema on the ~25 sub-area location pages (Acton, Battersea, Angel, etc. — the
  single-average-price template) and the 113 postcode pages, which don't carry it yet

## 6. Technical SEO Recommendations

### Core Web Vitals
- **LCP (Largest Contentful Paint):** Hero text renders before images; the site uses no raster `<img>` tags
  anywhere (icons are emoji/inline SVG) so there's no LCP image to optimise. Google Fonts load via the async
  preconnect+preload+`media=print onload` pattern sitewide (not a plain blocking `<link rel=stylesheet>`) ✓
- **FID/INP:** JavaScript is minimal and deferred ✓; no heavy frameworks
- **CLS:** No `<img>` tags to size, and no dynamically injected above-fold content ✓
- **Resolved this way rather than self-hosting fonts:** the async font-loading pattern above was applied
  sitewide instead of self-hosting Google Fonts — it removes the render-blocking request without taking on
  font-file hosting/updates. Self-hosting remains a further option if Search Console still flags fonts as a
  bottleneck after this.
- **Not applicable / already N/A:** "add width/height to `<img>` tags" and "`loading=lazy` on below-fold
  images" — moot, since the site has zero `<img>` elements to apply either to.

### Technical Implementation
```html
<!-- Actual pattern used sitewide (see any page's <head>) -->
<link rel="preconnect" href="https://www.googletagmanager.com">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=DM+Sans:...&display=swap">
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:...&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
<noscript><link href="https://fonts.googleapis.com/css2?family=DM+Sans:...&display=swap" rel="stylesheet"></noscript>
<meta name="theme-color" content="#f7f9fc">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
```

### URL Structure ✓
Netlify's default pretty-URL behaviour already serves clean URLs without needing an explicit rewrite rule — canonical tags, internal links, and JSON-LD all use extensionless paths (`/locations/camden`, `/pages/repossession`) while the actual files remain `.html` on disk. Non-www is forced to the canonical `https://rapidhousebuyer.co.uk` host via `_redirects` (301). Nothing further needed here.

**2026-12-28 correction — the `.html`-duplicate redirect fix never actually worked**: an earlier audit (see the comment above the relevant `_redirects` block) found 13 pages — `pages/about.html`/`repossession.html`/`probate.html`/`debt.html` and `locations/lambeth.html`/`bermondsey.html`/`kensington-and-chelsea.html`/`chelsea.html`/`chingford.html`/`angel.html`/`battersea.html`/`barking.html`/`camberwell.html` — still indexed under their `.html` URL as well as the extensionless canonical, and added a `301` rule for each to consolidate them. The first real GSC Performance export pulled for this domain (3-month Pages report, 2026-12-28) proved that fix never took effect in production: `locations/bermondsey.html` alone is still showing **1,280 impressions** at position ~40 — the single largest non-homepage page in the whole export — while the canonical `/locations/bermondsey` (no suffix) doesn't appear in the data at all. Root cause: Netlify does not apply a redirect rule to a path that matches an existing static file *unless* the rule has the `!` force flag (see `netlify.toml`'s non-www rules, which do use `!`) — these 13 rules didn't, so since `locations/bermondsey.html` etc. are real files on disk (not stubs), Netlify served the file directly and the redirect never ran. Fixed by adding `!` to all 13 rules. This does not affect the extensionless canonical URLs at all — those are served by Netlify's normal pretty-URL resolution of the same underlying files, untouched by this change — it only forces the literal `.html`-suffixed path to redirect instead of double-serving. Re-check GSC in a few weeks to confirm `bermondsey.html`'s impressions move to the canonical URL rather than just disappearing.

**2026-12-28 — first real GSC validation pass, see also §7/§2 notes**: beyond the redirect bug above, a 3-month Performance export (Pages + Queries, Web search type) gave the first real cross-check against the Semrush-modeled data used throughout this doc:
- "buy house for cash" confirmed at GSC position 86.67 (3 impressions) — same ballpark as Semrush's 73/88, cross-validating that finding.
- "cash house buyers" shows 7 real impressions at position 65.14 in GSC despite not appearing in Semrush's `resource_organic` top-100 pull at all — Semrush's organic keyword database is itself sampled/modeled and can miss low-impression long-tail queries a site technically does get shown for. Doesn't change the "effectively not ranking" conclusion behind the `we-buy-any-house.html` build, but worth knowing GSC and Semrush won't always agree at the margins.
- `buy-house-for-cash.html` (added 2026-12-27) and `we-buy-any-house.html` (added 2026-12-28) are both too new to show anything in this window — re-check in a few weeks.
- Of the 8 postcode-pilot pages (§2 Tier 3b), only `/locations/nw3` shows real impressions in this window (142, beating the comparison borough `/locations/croydon`'s 36) — the other 7 (`n1`, `e1`, `se1`, `sw11`, `w10`, `e8`, `se22`) show zero. One pilot page doing well isn't yet evidence the approach generalizes; hold off scaling the postcode pilot further until more of the 8 show real signal.
  - **2026-12-28 update: scaled anyway, by explicit user decision.** Shown this exact finding plus a scale
    estimate (~150 London postcode districts, ~1,200 new files), the user chose "full expansion now" over
    waiting for more pilot data or a smaller second wave. Expansion shipped the same day — 8 → 113 postcode
    pages, 56 → 791 combo pages — see the full §2 Tier 3b note for scope and mechanics. The underlying
    evidence here didn't change; this is a risk the user chose to accept, not a reversal of the finding. Worth
    re-running this exact GSC check in a few weeks against the new 105 pages once they've had time to index.
- Broad pattern across both Pages and Queries: plenty of real impressions exist for on-target queries (valuation/sell-fast queries for Bermondsey, Chelsea, Hackney, Canary Wharf, etc.) but average position sits in the 30s–60s almost everywhere, driving near-zero clicks — consistent with the backlink audit's finding that the domain's near-zero Authority Score (6) is likely the binding constraint on rankings, not page content.
- Not yet checked: the specific page-level cannibalization review (whether any single query gets impressions split across 2+ indexed pages) — the single-dimension Pages/Queries export doesn't show that; would need a combined Page+Query export to close out properly.

### Canonical Tags ✓
All pages have canonical tags matching the extensionless production URLs.

### Hreflang
Not required (English-language site, England & Wales only).

### AI Search / AEO Crawlability ✓ (verified 2026-09)
`robots.txt` is wide open (`User-agent: * / Allow: /`, only `/admin/` and `/.netlify/` disallowed) — GPTBot,
ClaudeBot, PerplexityBot, Google-Extended and Bingbot are all free to crawl and cite the site; nothing is
blocking any AI search engine. `llms.txt` exists at the site root with a short company overview and links to
all 7 situation pages plus key pages. See CLAUDE.md for the full audit (canonical/meta-robots/sitemap-orphan
checks, all clean).

## 7. EEAT Signals (Experience, Expertise, Authoritativeness, Trustworthiness)

### Implemented
- ✓ Founding date and years of operation stated ("direct cash buyer since 2012")
- ✓ In-house RICS-accredited surveyors mentioned (no named individual credential — avoid inventing one)
- ✓ NAPB, TPO and ICO membership prominently displayed
- ✓ Trading style disclosure: "Rapid House Buyer is a trading style and subsidiary of The LeadGenCo LTD" (Companies House no. 17274904)
- ✓ Physical office address (30 St Mary Axe)
- ✓ Review schema with AggregateRating (4.9★ stated)
- ✓ Transparent pricing disclosure (75-85% of market value)
- ✓ "We recommend independent advice" statements
- ✓ Visible "Last updated: [date]" line on every page (2026-09) — a real, git/generation-time-derived date,
  never fabricated; see CLAUDE.md's "Last updated dates" section for the convention and how the three
  generators keep it current automatically

### Needs verification before further reliance (flagged, not yet confirmed)
- [ ] NAPB / TPO / ICO membership numbers — currently stated but not individually verified against the registers
- [ ] "347+ properties since 2012" and "4.9★" stats — need a source or should be softened/removed if unverifiable
- [ ] Testimonial authenticity/consent

### Still to Implement
- [ ] Add author bylines to blog posts (with real, verifiable credentials only)
- [ ] Obtain and embed Google Business Profile reviews
- [ ] Add Trustpilot widget with live review count
- [ ] Add company photo (registered office) to About page
- [ ] Add LinkedIn company page link to footer
- [ ] Create Wikipedia-eligible profile via NAPB or trade press coverage

## 8. Blog Content Strategy (12-Month Plan)

### Month 1-3: Foundation Content
- "How to Stop Repossession in England: A Complete Guide" (target: 2,500 words)
- "Selling an Inherited London Property: Executor's Guide" (target: 2,000 words)
- "The Renters Reform Bill: What London Landlords Need to Know" (target: 1,800 words)
- "Cash vs Open Market Sale: A Genuine Comparison for London Homeowners" (target: 1,500 words)

### Month 4-6: Location-Specific Content
- "London Property Market By Borough: 2025 Analysis"
- "Best and Worst London Boroughs to Sell Property in 2025"
- "The Impact of Crossrail/Elizabeth Line on Property Values by Station"
- "Selling Property Along the M25 Corridor: A Town-by-Town Guide" (ties into the 60 new M25 town pages)

### Month 7-9: Legal/Financial Depth
- "Capital Gains Tax When Selling a Buy-to-Let Property in London"
- "Inheritance Tax and London Property: What Executors Need to Know"
- "IVA and Selling Your Home: What You Need to Know"

### Month 10-12: Seasonal/News
- "Repossession Statistics UK: Annual Analysis"
- Quarterly London property market updates
- Budget/Autumn Statement property tax commentary

## 9. Conversion Optimisation Strategy

### Form Optimisation
- A/B test: Short 3-field form vs current 5-field form (confirmed current: name, phone, email, postcode,
  reason-for-selling — 5 real fields, matching the stated baseline)
- Test: "Get Cash Offer" vs "Get Free Valuation" vs "Request Callback" CTA copy
- Add social proof near form: "247 homeowners contacted us this month" (illustrative copy — do not ship a
  specific number without a real, current source; see the EEAT "needs verification" list in §7)
- "We respond within 2 hours" is already shown prominently near the form sitewide ✓ — still outstanding:
  office hours (08:00-20:00 Mon-Fri, 09:00-17:00 Sat) exist only in JSON-LD `openingHoursSpecification`, not
  as visible on-page text anywhere

### WhatsApp First Strategy
- WhatsApp float button visible on all pages (desktop) ✓
- Persistent mobile contact bar (call + WhatsApp) replaces the float on screens ≤768px ✓
- Nav has a Call button on desktop; no WhatsApp button in the header itself (WhatsApp lives in the floating
  button, mobile contact bar, and hero/page CTAs instead)
- WhatsApp as primary CTA in urgent pages (repossession) ✓
- Pre-filled WhatsApp message text ✓ — personalized per page (names the specific location, and the
  situation too on combo pages), not a single generic message
- Track WhatsApp clicks separately from form submissions in GA4 (not yet instrumented — see §12)

### Trust Trigger Sequencing
Homepage scroll order (current — the boroughs-grid section that used to sit before FAQ was removed on request,
since it duplicated the locations hub without adding conversion value on the homepage itself):
1. Hero (what we do + form) — immediate conversion opportunity
2. Stats bar — credibility
3. Who we help — identification
4. How it works — education
5. Comparison table — rational case
6. Testimonials — social proof
7. Trust signals — authority (NAPB/TPO/ICO credentials)
8. FAQ — objection handling
9. CTA band — final conversion push

### Exit Intent (Production)
Implement exit intent popup with WhatsApp CTA:
```js
document.addEventListener('mouseleave', (e) => {
  if (e.clientY < 0 && !sessionStorage.getItem('exitShown')) {
    showExitPopup();
    sessionStorage.setItem('exitShown', '1');
  }
});
```

## 10. GDPR & Cookie Compliance

### Implemented ✓
- Cookie banner with accept/decline, consent stored in localStorage — **sitewide, all 1,048 pages including
  404.html** (fixed:
  previously only on the homepage + 128 base location pages, missing from all 896 combo pages, 18
  `pages/*.html` files and 4 blog posts. Added to `gen/generate_combo.py`'s template and regenerated all 896
  combo pages, plus hand-added to the other 22 files)
- Privacy Policy page ✓
- Cookie Policy page ✓
- ICO registration noted ✓
- Form consent checkboxes on all forms ✓ (verified all 1,032 `<form>` elements across every page type carry
  a `name="gdpr"` checkbox)
- Link to Privacy Policy in all forms ✓ (same 1,032/1,032 verification)

### Production Checklist
- [ ] Integrate proper Consent Management Platform (OneTrust, Cookiebot) — the current banner is a simple
  accept/decline toggle, not a granular CMP
- [ ] Ensure GA4 only fires after consent is given — the `GT-5MCNDKRF` direct Google tag (see §12; there is no
  GTM on this site) still loads and fires unconditionally regardless of the banner's accept/decline choice;
  the banner UI exists sitewide now but doesn't yet gate the tag itself
- [ ] Implement server-side consent logging
- [ ] Annual DPIA review
- [ ] Privacy Policy review with qualified solicitor

## 11. Accessibility Compliance

### Implemented ✓
- Skip links on all pages ✓
- ARIA labels on forms, navigation, interactive elements ✓
- Semantic HTML (main, nav, header, footer, article) ✓
- Focus-visible styles ✓
- prefers-reduced-motion media query ✓
- Colour contrast: blue accent on light background meets AA (site redesigned from dark/gold to light/blue) ✓
- Form labels explicitly linked to inputs ✓
- N/A: no `<img>` elements exist sitewide (icons are emoji/inline SVG with `aria-hidden`/`aria-label` as
  appropriate) — nothing to alt-text

### Production Checklist
- [ ] Run automated accessibility audit (axe, Lighthouse)
- [ ] Manual keyboard navigation test
- [ ] Screen reader test (NVDA, VoiceOver)
- [ ] Colour contrast audit for all text/background combinations
- [ ] WCAG 2.1 AA certification via qualified auditor

## 12. Analytics & Tracking Setup

### Tag management — CORRECTED 2026-12-19, this section was previously wrong
**This section used to claim Google Tag Manager (`GTM-ML5MZDK3`) is installed sitewide. That is false, full
stop** — not "false except for 6 Properfy pages" as a 2026-12-10 partial check first found. The 2026-12-19
full-site SEO audit ran an exhaustive search of all 1,057 HTML files for the GTM loader script
(`googletagmanager.com/gtm.js?id=GTM-...`) and its `<noscript>` iframe, under any container ID, and found
**zero matches anywhere in the repo** — including representative samples from every page family: the old
`css/main.css` template (`pages/services.html` confirmed clean), location pages, combo pages, blog posts,
even `404.html`. There is no GTM container on this site. Whatever earlier work installed it or documented it
as installed either never shipped or was removed without this file being updated — don't trust any older
reference to it (PR descriptions, commit messages) without re-verifying.

What's actually installed, confirmed universal across every page family above: Google's direct unified tag
loader, `<script async src="https://www.googletagmanager.com/gtag/js?id=GT-5MCNDKRF">` plus the standard
inline bootstrap (`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);}
gtag('js', new Date()); gtag('config', 'GT-5MCNDKRF');`). The `GT-` prefix (not `G-`/GA4-property or
`GTM-`/tag-manager) is Google's newer linked tag container — it can fan out to a linked GA4 property and
linked Google Ads account without GTM, but what's actually linked to it lives on Google's own dashboards
(tagmanager.google.com / Google Ads / Analytics) and isn't visible from this repo. Unlike real GTM, this
snippet **does** expose a real, working global `window.gtag()` — `js/rhb-flow.js` and `js/rhb-valuation.js`
both call it directly (`gtag('event','conversion',{send_to:'AW-18112548315/...'})` and
`gtag('event','generate_lead',...)`), hardcoded, independent of any tag-manager layer, confirmed firing
correctly in Playwright. So the old instruction "never call gtag(...) directly, GTM doesn't expose it" no
longer applies anywhere on this site — there's nothing for it to have ever applied to.

**Separately confirmed, critical, not yet fixed**: a full-codebase search for `fbq(`, `connect.facebook.net`,
`ttq.`, `analytics.tiktok.com` returns zero matches anywhere. No Meta Pixel, no TikTok Pixel, sitewide. If
Meta/TikTok campaigns are running, they have had no conversion signal and no retargeting base-pixel audience
since launch. Needs the real Pixel IDs from the business's own Meta/TikTok Events Manager dashboards — not
something to invent. See `seo-audit-progress.md` for the full per-page audit trail and what's been fixed vs.
flagged so far.

### Events pushed from page JS
```js
// Enquiry form success handler (homepage + every locations/*.html copy, combo pages, situation pages)
window.dataLayer.push({ event: 'generate_lead', event_category: 'Lead' });
```
`generate_lead` is the GA4-recommended event name. There is no GTM trigger it's "wired to" (see above) — if a
Google Ads "Submit lead form" conversion action exists, it would need to read this straight out of
`window.dataLayer`/GA4, or via the same kind of hardcoded `gtag('event','conversion',...)` call already used
in `js/rhb-flow.js` and `js/rhb-valuation.js`. Keep the event name in sync with whatever actually consumes it.

### Still to instrument (status as of the 2026-12-19 per-page SEO audit)
- [x] phone_click / whatsapp_click — **done sitewide**. The 6 Properfy-family pages got their own delegated
      dataLayer-push listeners (each has its own JS file). Every other page (hub/company pages, situation
      pages, all 128 location pages, all 896 combo pages, blog posts — 1,049 of 1,057 files) shares one file,
      `js/menu-toggle.js`, so a single delegated listener added there on 2026-12-19 (while auditing
      `pages/services.html`) covers all of them at once — verified via Playwright on 5 pages spanning
      different families (hub page, 2 location-page shapes, a situation page, a blog post), all firing
      correctly with zero unexpected errors. No per-page or per-family repeat of this fix is needed.
- [ ] scroll_depth (50%/75%/100%) — not yet instrumented anywhere
- [ ] form_start (on first field focus) — not yet instrumented anywhere

### Google Ads Conversion Tracking
- `generate_lead`: primary conversion, confirm it shows "Recording" (not "Unverified") in the Ads UI
- Phone click / WhatsApp click: intended as micro-conversions once instrumented above

### Search Console Setup
- Verify via DNS TXT record
- Submit sitemap.xml
- Monitor: repossession, cash buyers, sell house fast clusters
- Set up weekly performance report email
- **Done (2026-09 pilot), superseded**: the original review of the 8 postcode-pilot pages found only `nw3`
  showing real signal (see the 2026-12-28 GSC note in §7) — the user chose to expand anyway (§2 Tier 3b), so
  this is no longer a gate on anything, just background.
- **New pending (2026-12-28 expansion)**: the same indexing + Performance check, re-run for the 105 new
  postcode pages (and their 735 combo pages) once they've had a few weeks to be crawled/indexed — filtered to
  `/locations/[new-postcode-slug]` and subpaths, compared against both the original 8's results and a
  similar-age borough page. Given the original pilot's weak result, this re-check matters more than most —
  it's the first real evidence on whether the full-expansion bet paid off. No Search Console access from this
  environment, so this has to be pulled and shared manually.
- **Pending (scheduled ~2026-09-28)**: re-check GSC indexing/impressions for the `ACTIVE_LOCATIONS`-canonicalized
  combo pages (§5) — whether the ~40 active locations' combo pages have started getting indexed/impressed, and
  whether the ~40 active base location pages moved at all now that they're competing against fewer
  near-duplicate URLs — to decide whether `ACTIVE_LOCATIONS` should expand or hold. Same check-in can cover
  the postcode-pilot review above.

## 13. Off-Page / Link Building Strategy

### High-Priority Link Targets
1. NAPB member directory listing — guaranteed link
2. TPO member listing — guaranteed link
3. Citizens Advice resource pages (repossession content)
4. Mortgage broker and IFA referral networks
5. Probate solicitor referral partnerships
6. Local London newspaper property sections (Ham & High, Hackney Gazette, etc.)
7. Property Investor Today, Property118 contributor articles
8. RICS resources / case studies

### Content-Led Link Building
- "London Repossession Statistics" annual data post (journalist bait)
- "London Landlord Exit Survey" original data
- Borough-level property market reports (local press pickup)

---

*Strategy document prepared for rapidhousebuyer.co.uk. Review quarterly. Last synced to live site: 2026-12-31
(233 base location pages + 1,631 Service x Location combo pages, including 113 postcode pages — an 8-page
2026-09 pilot expanded sitewide 2026-12-28 to every London postcode district with real housing stock outside
EC1-4/W1/WC1-2 — with their own 791 combo pages; England & Wales positioning; GTM/dataLayer analytics;
light/blue site redesign; combo-page content differentiation + `ACTIVE_LOCATIONS` canonical consolidation;
404.html added; sitewide "Last updated" freshness dates; homepage SearchAction removed; `/zh-cn/` and `/zh-hk/`
overseas-investor landing pages added; `pages/auctions.html` — Rapid House Auctions — added as a new cross-sell
page; 7 blog posts, latest `what-is-a-maisonette.html` added 2026-12-31; `/valuation.html` internal-link orphan
fixed 2026-12-31 — see §2 Keyword-to-Page Map note).*
