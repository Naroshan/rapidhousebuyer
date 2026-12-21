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
- [ ] pages/how-it-works.html
- [ ] pages/about.html
- [ ] pages/contact.html
- [ ] pages/faq.html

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
