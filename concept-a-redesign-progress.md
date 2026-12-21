# Concept A sitewide redesign — progress tracker

Started: 2026-12-21. Self-paced, ~15 pages/day, prioritized by nav-proximity
(real Semrush organic-traffic data has almost no signal yet for this site —
confirmed 2026-12-21, only 4 URLs show any traffic at all, nearly all zero —
so "most landed on" is approximated by how many clicks a page is from the
main nav/footer, which is a reasonable proxy regardless of entry channel).

Already on Concept A: index.html, get-started.html, list-your-property.html,
register-buyer.html.

Committed and pushed after every batch so progress survives a container
restart — read this file first on resuming, rather than trusting
in-conversation memory alone.

## Hand-authored pages (31) — individually converted

### Wave 1 (highest nav-proximity)
- [x] pages/how-it-works.html
- [x] pages/about.html
- [x] pages/contact.html
- [x] pages/faq.html

### Wave 2
- [ ] pages/services.html
- [ ] pages/auctions.html
- [ ] valuation.html
- [ ] thank-you.html

### Wave 3
- [ ] pages/locations.html
- [ ] pages/blog.html
- [ ] zh-cn/index.html
- [ ] zh-hk/index.html

### Wave 4 — legal (simpler pages)
- [ ] pages/privacy.html
- [ ] pages/terms.html
- [ ] pages/cookies.html
- [ ] pages/complaints.html

### Wave 5 — PPC landing pages (real paid traffic, noindexed)
- [ ] pages/ppc-repossession.html
- [ ] pages/ppc-sell-fast.html

### Wave 6 — situation pages (7)
- [ ] pages/repossession.html
- [ ] pages/debt.html
- [ ] pages/probate.html
- [ ] pages/divorce.html
- [ ] pages/relocation.html
- [ ] pages/landlords.html
- [ ] pages/urgent-sale.html

### Wave 7 — blog (5) + error page
- [ ] blog/how-fast-can-you-sell-a-house-uk.html
- [ ] blog/what-is-a-property-buying-company.html
- [ ] blog/property-valuation-guide.html
- [ ] blog/how-24-hour-exchange-works.html
- [ ] blog/uk-repossession-statistics-2026.html
- [ ] 404.html

## Generated pages (1,024) — NOT a per-day job

These are produced by `gen/generate.py` + `gen/towns_data.py` (location
pages), `gen/generate_postcodes.py` (8 postcode-pilot pages), and
`gen/generate_combo.py` (896 combo pages), all of which embed the current
design directly in their Python template strings. The unit of work here is
"rewrite each generator's template to Concept A, review a sample, then
regenerate everything in one run" — not a daily page count. Scoped as its
own task once the hand-authored wave is done and reviewed.

- [ ] Rewrite gen/generate.py + gen/generate_postcodes.py (128 location pages)
- [ ] Rewrite gen/generate_combo.py (896 combo pages)
- [ ] Regenerate all 1,024 pages, spot-check a sample, update sitemap.xml if needed

## Log

(Each wave's entry: what was converted, any content-fidelity notes, any fixes
needed.)

### Wave 1 — all 4 done (2026-12-21)

Converted how-it-works.html, about.html, faq.html, contact.html.

- All real facts (phone/WhatsApp numbers, timings, process steps, FAQ answers,
  JSON-LD schema) carried over faithfully — nothing invented, nothing dropped.
- Added three small, reusable CSS components to main.css for patterns these
  "plain content" pages need that the original Concept A build (homepage +
  flow pages) didn't: `.ca-hero-ctas` (two side-by-side button CTAs in a
  hero, no search form), `.ca-link-pills` (a row of plain tag-style links,
  e.g. "Areas we cover"), and `.ca-section-head p.lead` (a lead paragraph
  under a centered section heading — this was already being used as a class
  name on the List-your-property page but had no actual CSS rule backing it,
  so that page's comparison-table intro paragraph had been rendering
  unstyled; now fixed sitewide by the same rule).
- **Chrome-consistency bug found and resolved — this is the important one**:
  the four Wave-1 forks were each told to copy header/mobile-menu/footer
  chrome byte-for-byte from `list-your-property.html`. Turns out
  `list-your-property.html` itself was missing things `index.html` (the
  original, user-reviewed-and-approved Concept A build) already has: "How it
  works" in the top nav and mobile menu, "Services" in the mobile menu,
  "How it works"/"Services"/"Areas we cover"/a Facebook link in the footer,
  and the `.ca-mobile-bar` sticky mobile action bar entirely. Different
  forks noticed this independently and made different, uncoordinated calls
  (one added the missing items to faq.html only, another reverted that same
  page back to the incomplete baseline and logged it as an open question,
  a later one used index.html's fuller chrome on contact.html only, another
  started retrofitting the mobile bar onto about.html/faq.html mid-flight
  before hitting a rate limit and stopping) — leaving all five pages
  (list-your-property.html + the four Wave-1 pages) in different,
  inconsistent states.
  Resolved by treating **`index.html`'s chrome as the single source of
  truth** (it's the first-built, screenshot-reviewed, user-approved Concept A
  page, so list-your-property.html's gaps look like an authoring miss, not a
  deliberate omission) and bringing all five pages to match it exactly:
  header nav, mobile menu, mobile bar + `has-mobile-bar` body class, and
  footer (Company column, Legal column's Facebook link, both disclaimer
  paragraphs) are now byte-identical in markup across all five. Also
  normalized one stray CTA label on about.html ("Get my free cash offer" →
  "Get my free offer", matching the CTA text used everywhere else).
  Re-verified afterwards: tag-balance, 0 missing CSS classes, and a
  Playwright check confirming the newly-added mobile bar on
  list-your-property.html renders correctly (flush to the viewport bottom,
  body padding already accounts for it, mobile menu opens) on all 5 pages.
- Verified per page: HTML tag-balance (custom checker), every CSS class used
  confirmed to exist in main.css, FAQ visible-text vs FAQPage-schema exact
  match (faq.html: 7/7), and full visual Playwright screenshots (hero, body
  sections, footer, mobile menu/bar) against a fake-origin harness (`file://`
  doesn't work for this site's root-relative asset paths — confirmed again
  this session).
- **Known pre-existing cosmetic issue, not introduced by this wave**: when
  the cookie banner and the mobile action bar are both visible at once on a
  narrow viewport, a CSS rule in main.css (`body:has(.ca-cookie.visible)
  .ca-mobile-bar { transform: translateY(0); }`) looks like a leftover no-op
  rather than something that actually repositions the bar, so they can
  visually overlap until the banner is dismissed. Confirmed via git history
  this predates this session's work and already affects every page that had
  the mobile bar before today (index.html included) — flagged here rather
  than fixed, since it's outside this wave's scope.
