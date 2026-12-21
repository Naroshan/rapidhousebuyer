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
- [x] pages/services.html
- [x] pages/auctions.html
- [x] valuation.html
- [x] thank-you.html

### Wave 3
- [x] pages/locations.html
- [x] pages/blog.html
- [x] zh-cn/index.html
- [x] zh-hk/index.html

### Wave 4 — legal (simpler pages)
- [x] pages/privacy.html
- [x] pages/terms.html
- [x] pages/cookies.html
- [x] pages/complaints.html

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

### Wave 4 — all 4 done (2026-12-21)

Converted the 4 legal pages: privacy, terms, cookies, complaints. All built
with the same legal-text-preservation discipline as a 1,000-link directory
page — every clause extracted and diffed programmatically against the
pre-conversion file, never retyped by hand.

- **Confirmed clean** (nothing invented, nothing altered): all 4 pages'
  legal/policy text is verbatim-identical to the pre-conversion originals,
  with the sole intentional change being the "Last updated" date bump.
- **cookies.html contains the known false consent-gating claim** CLAUDE.md
  already documents ("Analytics cookies are only set with your consent" —
  not true; the gtag snippet fires unconditionally sitewide). Preserved
  verbatim, not silently fixed — this is a business/compliance decision,
  not a redesign task. Needs a decision: rewrite the policy to match
  reality, or build real consent-gating.
- **complaints.html confirmed to name no redress scheme or ombudsman
  anywhere** (grepped for Ombudsman/Redress Scheme/TPOS and found zero
  matches in both the original and converted text) — consistent with
  CLAUDE.md's note that this isn't filled in yet. Nothing invented.
- **Found and fixed a real drift**: `pages/about.html`'s header CTA read
  "Get a free cash offer" instead of the sitewide "Get my free offer" used
  everywhere else, including its own other two CTAs and index.html itself.
  Three separate forks converting other pages independently noticed this
  while diffing their own work against index.html and flagged it. Swept
  all 16 converted pages' header CTAs to confirm this was the only
  instance, then fixed it.
- Minor, consistently-made judgment calls worth noting since multiple
  forks hit the same ones independently: where a page's "Areas We Cover"
  block had no real heading in the original (just a styled label), each
  fork promoted it to a real heading using the ORIGINAL page's own exact
  casing/wording rather than copying a sibling page's phrasing; where a
  page's original section count didn't include a closing marketing CTA
  band, some forks added one (matching most other converted pages) and
  one didn't (preserving the original's exact structure) — both are
  defensible, inconsistent only in this one narrow respect, not worth a
  follow-up pass on its own.

### Wave 3 — all 4 done (2026-12-21)

Converted pages/blog.html, zh-cn/index.html, zh-hk/index.html, and
pages/locations.html (1,237 lines, ~1,023 location-page links — the
largest page in the hand-authored set).

- **blog.html**: straightforward conversion. Surfaced a sitewide gap: the
  old design's footer linked to the blog hub ("Property Insights") on every
  page, but index.html's Concept A footer never had an equivalent link —
  meaning once the whole site adopts this chrome, the blog hub and its 5
  posts would become unreachable from navigation. Fixed by adding
  "Property Insights" → /pages/blog to the footer Company column and
  mobile menu on all 10 pages that carry this chrome (separate commit,
  already pushed). Also added a small `a.ca-info-tile` CSS variant (linked
  card version of the existing non-interactive tile) for the post-card grid.
- **zh-cn/index.html, zh-hk/index.html**: these are NOT translated copies
  of the English homepage — each is its own standalone single-page site
  (anchor-link nav, no separate /list-your-property.html or
  /register-buyer.html equivalents yet) targeting overseas sellers of UK
  new-build property in China/Hong Kong/Singapore. Scoped as a visual/
  structural reskin only: every sentence of existing Chinese copy was
  required to survive untouched, with only the CSS framework and component
  markup converted to Concept A. Added 7 new CSS classes/components that
  these pages' own content needed and no existing Concept A page did yet:
  `.ca-pill-badges` (country-flag badges in the hero), `.ca-stat-grid`/
  `.ca-stat-num`/`.ca-stat-src` (a sourced statistics callout grid),
  `.ca-contact-methods`/`.ci` (an icon+label contact list), and `.fi`
  (emoji-icon variant of `.ca-info-tile`, since these pages use emoji
  rather than inline SVGs for their situation-tile icons).
  Verified via a scripted text-containment diff between each page's
  pre-conversion and converted content (every CJK text fragment accounted
  for — only expected changes: the requested "last updated" date bump,
  two footer labels dropped in favour of the Concept A footer's established
  bare-value convention — "Address:"/"Email:" labels, not the values
  themselves — and new, pre-authorized short Chinese labels for brand-new
  chrome these pages didn't have before, like the sticky mobile action bar).
  One of my own mistakes caught and fixed during this check: I initially
  copied zh-hk's callback-popup "ASAP" dropdown wording onto zh-cn, but
  zh-cn's own original source has a genuine (pre-existing, not a bug)
  mismatch between that dropdown's text and a same-meaning JS attribute
  elsewhere on the page — fixed to restore zh-cn's own original wording
  rather than harmonizing it to match its sibling page.
  Both pages render correctly in a live browser (desktop + mobile), with
  the new components (stat grid, pill badges, contact cards) looking
  visually consistent with the rest of the site.
- **pages/locations.html**: the earlier fork assigned to this page hit a
  rate limit before writing any HTML (only a CSS block survived, planning
  ahead for this page's "Browse by Situation" accordion — see below), so
  this one was done directly rather than resumed blind. Given the page's
  entire value is its ~1,000-link directory, the conversion deliberately
  did **not** touch any of the 7 borough-pill grids or the "Browse by
  Situation" accordion's markup at all — only the head, header/nav/menu,
  hero, 3 intro paragraphs, and footer were rewritten with real Concept A
  markup. The repeated content keeps its original class names
  (`boroughs-grid`, `borough-pill`, `directory`, `directory__group`,
  `directory__summary`, `directory__links`, `content-section`,
  `section__label`), with new CSS written to match those existing names
  instead of renaming anything — zero risk of a find/replace silently
  dropping or duplicating a link.
  Verified with a full occurrence-count and set diff of every
  `/locations/...` href between the pre- and post-conversion file: the
  only difference found was 7 links that each appeared twice in the
  original (once in the main content, once in the old footer's "Key Areas"
  shortcut column) and now appear once, since the canonical Concept A
  footer — matching every other converted page — doesn't have that extra
  column. The distinct (deduplicated) set of location links is byte-for-
  byte identical before and after. A first pass at this check used `grep -c`
  and wrongly suggested one link had gone missing — that was a line-count
  vs. occurrence-count mistake on my part, not a real loss; redone with
  occurrence counting and confirmed clean.
  Confirmed in a live browser: all 7 regional pill grids, the "Browse by
  Situation" accordion (opens/closes correctly, 120 pills render per
  situation), and the footer all look visually consistent with the rest
  of the site.

### Wave 2 — all 4 done (2026-12-21)

Converted services.html, auctions.html, valuation.html, thank-you.html. All
four forks correctly sourced chrome from index.html this time (the Wave 1
bug fix held — no drift found on re-verification).

- services.html, auctions.html: straightforward content rebuilds, all
  JSON-LD/facts verified byte-identical to pre-conversion content.
  auctions.html gained its own `assets/concept-a/js/auctions.js` for its
  on-page enquiry form (same Formspree endpoint/pattern as listing.js).
- thank-you.html: the live Google Ads conversion-tracking script
  (`AW-18112548315/...`) was verified byte-identical to the original,
  untouched — this page converts money, so this got extra scrutiny.
- valuation.html: this one also required rewriting `js/rhb-valuation.js`'s
  rendered-markup template strings (not its logic/state machine) from old
  CSS classes to Concept A ones, since that script drives the page's
  embedded estimate tool. Two real bugs were found and fixed in the
  process, both verified via a full live-browser click-through of all 5
  tool stages (form → generating → results → lead-reveal → done):
  1. The progress bar's `--p` CSS custom property was being set as a bare
     0–1 fraction, but the CSS consumes it as a `<percentage>` — invalid
     values were silently falling back to a hardcoded 10% width regardless
     of actual progress. Fixed in rhb-valuation.js to emit `NN%`.
  2. `.ca-flow-card` (the white card component) never set its own text
     color, so when valuation.html became the first page to nest it inside
     `.ca-hero` (a dark-background, white-text section) for its static
     "sample estimate" preview, two of its three value cells inherited
     invisible white-on-white text. Fixed by giving `.ca-flow-card` an
     explicit `color: var(--text)` in main.css — confirmed via regression
     check this is a no-op (not a visual change) everywhere else the class
     is already used (get-started.html, list-your-property.html,
     register-buyer.html, auctions.html all sit on plain light backgrounds,
     not inside `.ca-hero`).
  Both bugs were invisible to static analysis (tag-balance, CSS-class-
  existence, JSON-LD diffing) and were only caught by actually clicking
  through the live tool in a browser — a reminder that pages with real
  interactive JS (not just chrome + static content) need a browser-level
  check before being considered verified, not just the structural checks
  that sufficed for Wave 1.
- Separately, while verifying this wave, found and fixed a sitewide
  analytics bug unrelated to any specific page: `assets/concept-a/js/main.js`
  (loaded on every page) hardcoded `source_page: 'homepage'` in its 3
  tracking calls, instead of reporting the actual page — meaning every
  click/postcode-submit event tracked via the shared script has been
  mislabeled since it was written, including on pages already live on
  `main` (list-your-property.html, register-buyer.html). Fixed with a small
  `currentPageSlug()` helper derived from the URL, matching the slug
  convention every page-specific script (flow.js, listing.js, etc.) already
  uses. Verified in a live browser: faq.html now correctly reports
  `source_page: "faq"`, index.html still correctly reports `"homepage"`.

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
