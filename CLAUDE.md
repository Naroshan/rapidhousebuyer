# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository state (important)

The site's source files (`index.html`, `css/`, `js/`, `pages/`, `locations/`, etc.) are committed directly
at the repo root — there is no `package.json` and no build tooling. Edit files in place; there is no
zip/package step required before committing.

Note: this repo previously stored the site as a single zipped deploy archive
(`deploy-*.zip`) instead of extracted source. That archive was extracted and committed directly to `main`
after it became clear Netlify's continuous deployment builds straight from this repo's root — shipping the
zip (with no `index.html` at root) produced a live 404 on the production site. Do not reintroduce a
zip-only repo state; keep the actual site files committed.

## What the site is

Rapid House Buyer (rapidhousebuyer.co.uk) — a marketing site for a UK cash property-buying business
(London boroughs + M25 corridor). It is a **static HTML/CSS/JS site with no framework, no bundler, and no
package manager** — every page is hand-authored HTML with shared `css/` and `js/` assets. It's deployed to
Netlify (see `_headers` / `_redirects` at the site root).

### Site structure

```
index.html                 Homepage
sitemap.xml, robots.txt, llms.txt
_headers, _redirects        Netlify config (security headers, caching, non-www redirect)
seo-strategy.md             SEO/content strategy notes (keyword clusters, internal linking plan)
css/
  main.css                  Production stylesheet actually linked from every page's <head> (all 1,048 HTML
                             files, including 404.html). The original stylesheet is one ~30KB minified line (line 1) — most of
                             the site's actual CSS rules live there, so grep/read that line specifically
                             rather than assuming `wc -l`'s line count reflects where the rules are. Fixes
                             and new rules added since (the light/blue redesign overrides, the locations-hub
                             directory styling, region-block-banner, mobile-contact-bar) were appended as
                             their own readable lines rather than minified into line 1 — prefer that pattern
                             (a new appended block, not a rewrite of line 1) for further changes, since :root
                             custom-property redeclarations later in the cascade override earlier ones
                             regardless of source line
  pages.css                 Minified per-page-type overrides, linked alongside main.css — not just on
                             `pages/*.html` as the name suggests, but also on all 896 combo pages
                             (`locations/{slug}/{situation}.html`), the blog posts, and 404.html
                             (919 files total). Redeclares its own `:root` subset (colours, fonts) that takes precedence over
                             main.css's on every page that loads both, since it's linked second — keep the
                             two in sync when changing shared tokens (this bit both files during the
                             light/blue redesign and had to be fixed in each separately)
  style.css, global.css     Stale/unused — use a different, non-matching class naming convention
                             (dash-case `.footer-grid` etc. vs. the BEM `.footer__grid` etc. actually used in
                             the HTML) and are not `<link>`ed from any page. Edit main.css/pages.css directly
                             (append a new readable block rather than minifying into the existing line) rather
                             than these files.
js/main.js                  All interactive behavior (nav scroll state, hamburger menu, FAQ accordion, etc.),
                             wrapped in a single DOMContentLoaded handler, vanilla JS, ES5-style (var, function)
pages/                      Secondary pages: about, contact, faq, how-it-works, services, and one page per
                             "situation" (repossession, probate, landlords, debt, divorce, urgent-sale,
                             relocation), plus locations.html (hub), blog.html (Property Insights hub — card
                             grid linking to blog/*.html, not an article itself), legal pages (privacy, terms,
                             cookies, complaints)
locations/                  One HTML page per London borough + notable sub-area (~60 pages) plus ~60 M25-corridor
                             town pages across Hertfordshire, Essex, Kent, Surrey, Buckinghamshire and Berkshire,
                             plus 8 pilot postcode-district pages (see "Postcode pilot" below) — 128 base location
                             pages total, e.g. locations/hackney.html, locations/watford.html, locations/sw11.html.
                             These follow a shared structural template, but each carries genuinely distinct
                             per-location data (prices, transport, landmarks, testimonial, seller-profile copy)
                             rather than a pure name find/replace — see gen/towns_data.py and gen/generate.py for
                             the M25 town-page generator and its source data.
locations/{slug}/           Service x Location combo pages — one per situation (repossession, probate, landlords,
                             debt, urgent-sale, divorce, relocation) for every base location, e.g.
                             locations/croydon/repossession.html, locations/sw11/repossession.html. 128 locations
                             x 7 situations = 896 pages, all generated (not hand-authored) by gen/generate_combo.py
                             from gen/situations_data.py — see "Generators" below before editing any of these by
                             hand, since a direct edit will be silently overwritten by the next regeneration. A
                             2026-09 Search Console audit found these were ~93.6% textually identical to each
                             other (only name/zone/price varied) and were getting essentially zero impressions —
                             see the "Combo page content & indexing" note under Generators for the fix applied.
blog/                       One HTML page per blog post (e.g. blog/how-fast-can-you-sell-a-house-uk.html),
                             linked from the pages/blog.html hub. Each carries Article + BreadcrumbList JSON-LD
                             with an Organization (not named-person) author — no named individual with real
                             credentials exists on the site to attribute posts to; do not invent one.
404.html                    Branded 404 (noindex,follow) added 2026-09 after a GSC audit found legacy location
                             URLs 404ing with no custom error page (see `_redirects` for the accompanying 301s
                             for those specific dead slugs). Loads main.css/pages.css and carries the cookie
                             banner like every other page, but has no JSON-LD of any kind and no enquiry form —
                             don't assume it matches the "every page has X" claims below without checking.
```

### Content architecture

- **Topical clusters**: homepage + how-it-works/about/faq/services form the core cluster; each "situation"
  page (repossession, probate, landlords, debt, divorce, urgent-sale, relocation) is its own cluster with
  cross-links back to `how-it-works.html` and `faq.html`. See `seo-strategy.md` for the full internal-linking
  and keyword-targeting plan — consult it before adding/renaming pages or changing URL structure.
- **Location pages** (`locations/*.html`) are near-identical templates swapping in borough/area name, so when
  fixing a bug or changing shared markup/copy on one location page, check whether the same change is needed
  across all of them. The 120 borough/sub-area/M25-town pages are static, hand-duplicated files (not
  regenerated from `gen/generate.py` — see "Generators" below for why); the 8 postcode-pilot pages *are*
  generator-produced from `gen/generate_postcodes.py` and should be edited via that generator, not by hand.
- **Structured data**: JSON-LD in `<head>` on effectively every page except two (1,046 of 1,048 HTML files
  carry `BreadcrumbList`). The homepage bundles everything into a single `"@graph"` array (`LocalBusiness`,
  `WebSite`, `FAQPage` — the `WebSite` entry's `SearchAction` was removed in 2026-09, since the site has no
  `/search` route and a dead SearchAction risked a broken sitelinks search box); 404.html carries no JSON-LD
  at all (it's noindex, so there's nothing to gain from schema there). Every other page — all 128 base
  location pages, all 896 combo pages, the situation/blog/legal pages — instead emits 2-3 separate
  `<script type="application/ld+json">` blocks (typically `FAQPage`, `LocalBusiness`, `BreadcrumbList`), not a
  single `@graph`. Don't assume the `@graph` pattern when copying homepage head markup to another page. Keep
  NAP (name/address/phone) and business details consistent across pages when editing.
- **Analytics**: **Correction (2026-12-19 SEO audit)**: this section previously claimed Google Tag Manager
  (container `GTM-ML5MZDK3`) is installed sitewide. That was checked during a full-site SEO audit and is
  false — an exhaustive search of all 1,057 HTML files for both the GTM loader script
  (`googletagmanager.com/gtm.js?id=GTM-...`) and its `<noscript>` iframe (`googletagmanager.com/ns.html?id=GTM-...`),
  under any container ID, returned zero matches anywhere in the repo. There is no GTM container on this site,
  full stop — not on a subset of pages, not under a different ID. Whatever earlier work installed it (or
  documented it as installed) either never actually shipped it or it was later removed without this file being
  updated; don't trust this claim's prior wording if you see it anywhere else (e.g. in old PR descriptions).
  What **is** actually installed on every page (confirmed across every page family: homepage, old-template
  hub pages, location pages, combo pages, blog posts, even 404.html) is Google's direct unified tag loader —
  `<script async src="https://www.googletagmanager.com/gtag/js?id=GT-5MCNDKRF">` plus the standard inline
  `gtag.js` bootstrap snippet (`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', 'GT-5MCNDKRF');`).
  Note the `GT-` prefix (Google's newer linked/unified tag container, not a `G-` GA4 property ID or `GTM-`
  tag-manager container) — it can fan out to a linked GA4 property and linked Google Ads account without
  needing GTM at all, but what's actually linked to it is configured on Google's own dashboards
  (tagmanager.google.com / Google Ads / Analytics), outside this repo, and wasn't verifiable from here.
  Unlike real GTM, this direct snippet **does** expose a real, callable global `window.gtag()` — several
  files call it directly and it works (confirmed in Playwright): `js/rhb-flow.js` and `js/rhb-valuation.js`
  both call `gtag('event', 'conversion', {send_to: 'AW-18112548315/...'})` and `gtag('event', 'generate_lead', ...)`
  directly from page JS, hardcoded, independent of any tag-manager layer. So "GTM doesn't expose gtag(), push
  to dataLayer instead" is also not an accurate constraint in practice — both patterns (`window.gtag(...)` and
  `window.dataLayer.push(...)`) are used across the codebase and both work, because the universal snippet
  defines both. Keep using `window.dataLayer.push({event: '...'})` for new event instrumentation to stay
  consistent with the existing convention (that's what every dataLayer-based example elsewhere in this file
  refers to), but don't assume a GTM container receives it — nothing in tagmanager.google.com exists for this
  site as far as this repo shows.
  **Separately confirmed critical gap, not yet fixed**: a full-codebase search for `fbq(`, `connect.facebook.net`,
  `ttq.`, and `analytics.tiktok.com` returns zero matches anywhere — there is no Meta Pixel and no TikTok Pixel
  on this site at all, sitewide. If Meta/TikTok ad campaigns are running, they have no conversion signal and
  no base-pixel retargeting audience from this site. Needs the real Pixel IDs from the business's own Meta/
  TikTok Events Manager dashboards to fix — do not invent placeholder IDs.
  The cookie-consent banner (sitewide on all 1,048 pages, 404.html included — `#cookieBanner`, `rhb_consent`
  in localStorage) is UI-only: it doesn't gate the `GT-5MCNDKRF` snippet above, which loads and fires
  unconditionally regardless of the visitor's Accept/Decline choice. Don't assume accepting/declining the
  banner has any effect on tracking unless that's wired up. Every page with its own enquiry form pushes
  `{event:'generate_lead', event_category:'Lead'}` to `window.dataLayer` on successful submission — that's not
  just the homepage and the 128 base location pages, but also all 896 combo pages and all 7 situation pages
  (each has its own on-page form now, not a redirect to the homepage's — see the git history for that fix).
  1,032 of 1,048 HTML files carry this push in total (404.html has no form, just CTA links, so it's not among
  them). There is no GTM trigger/tag to keep this in sync with — if new tag config is ever added for an event
  like this, it has to be hardcoded via `gtag()` the same way the existing conversion calls are, or a real GTM
  container has to be installed sitewide first.

### Postcode pilot (inner London)

In addition to the 120 borough/sub-area/M25-town location pages, there are 8 pilot pages targeting inner-London
postcode-district search intent directly (e.g. "sell house fast SW11") rather than area names: `n1`, `e1`, `se1`,
`sw11`, `w10`, `nw3`, `e8`, `se22` (see `locations/sw11.html` etc.). This was modelled on a competitor's location-page
architecture, where postcode-sector pages were the single largest page bucket. Each postcode page:

- Is generated by `gen/generate_postcodes.py` from data in `gen/postcode_pilot_data.py` (area name, compass region,
  parent borough, an indicative average price, transport, and a short description of the real neighbourhoods the
  postcode covers) — edit the data file and re-run the generator rather than hand-editing the HTML.
- Links back to its parent borough page (e.g. SW11 → `battersea.html`), and the parent borough's own "Nearby Areas
  We Cover" pill row links forward to it (added by hand, not the generator — see the git history for which 8
  borough pages carry a `{CODE} postcode` pill).
- Has its own full Service x Location combo set (all 7 situations), generated the same way as any other location
  via `gen/generate_combo.py` — postcode pages are indistinguishable from borough pages as far as that generator
  is concerned, since it reads location data out of the BreadcrumbList schema / hero label / average-price markup
  rather than assuming a specific location-page template.
- Is listed in `sitemap.xml` and in the full situation-grouped directory on `pages/locations.html` (see below).

This is a deliberately small, explicitly-labelled pilot — not yet extended to more postcodes or outer-London areas.
A Search Console check (indexing + impressions/clicks for these 64 URLs vs. a comparable borough page) was
scheduled for ~3 weeks after launch to inform whether to scale it up; if you're asked to expand the postcode
approach, check whether that data has been reviewed first.

### Generators (`gen/`)

Several parts of `locations/` are generated from data files rather than hand-authored — running the wrong one, or
hand-editing generated output, will either be silently clobbered on the next run or drift out of sync with its
siblings:

- `gen/generate.py` + `gen/towns_data.py` — the 60 M25-corridor town pages. `TOWNS` is a dict keyed by slug with
  descriptive field names (`m25_junction`, `distance_miles`, `rental_yield`, `testimonial_*`), matching the
  convention below — not the list-of-dicts-with-a-repeated-slug-field shape it used to be.
- `gen/generate_combo.py` + `gen/situations_data.py` — the 896 Service x Location combo pages
  (`locations/{slug}/{situation}.html`) for every base location (boroughs, sub-areas, M25 towns, and the 8
  postcode-pilot pages alike). Usage: `python3 gen/generate_combo.py <location-slug> [...]` or `--all` to
  regenerate every location's combo set. Pulls each location's name/zone/price straight out of its own
  `locations/{slug}.html` page, so it stays in sync automatically as long as that page's BreadcrumbList schema,
  hero label, and price markup follow the existing conventions.
- `gen/generate_postcodes.py` + `gen/postcode_pilot_data.py` — the 8 postcode-pilot base pages (see above).

All three embed the current site design directly in their Python template strings (colours, font stack, page
structure) rather than relying solely on `css/main.css` — if the sitewide design changes again, these generators
need the same treatment or they'll start shipping pages in the old look. This has already happened once: the
initial dark/gold-themed generators were missed by the light/blue redesign and had to be patched separately
before generating any new pages.

**Combo page content & indexing (2026-09):** A Search Console audit found the 896 combo pages were ~93.6%
textually identical to each other and getting essentially zero impressions/indexing — Google's URL Inspection
tool reported sample combo URLs as fully unknown to it despite being present in `sitemap.xml`, consistent with
a scaled/duplicate-content signal rather than a crawl-discovery problem. Two changes address this in
`gen/generate_combo.py`:
- `extract_transport()`/`extract_landmarks()` pull each location's real transport lines/stations and local
  landmarks (already published on its own `locations/{slug}.html` page) and combine them with per-situation
  `local_signal`/`landmark_signal` templates in `situations_data.py`, plus a real price-based FAQ entry — all
  real, already-published facts, no invented content — cutting measured similarity to ~85%.
- `ACTIVE_LOCATIONS` (a hardcoded set of the ~40 locations whose own base page registered any real impression
  in the audited GSC export) controls the `<link rel="canonical">` on each combo page: active locations keep a
  self-referencing canonical (fully indexable); every other location's 7 combo pages canonicalize back to that
  location's own base page instead of competing as their own near-duplicate URL, consolidating ~616 of the
  896 combo pages' signal onto the base page. `sitemap.xml` only lists combo URLs for `ACTIVE_LOCATIONS`
  accordingly — keep both in sync if `ACTIVE_LOCATIONS` is ever revisited (e.g. after a later GSC re-check
  shows more locations gaining real demand).

### "Last updated" dates (freshness signal, 2026-09)

Every one of the 1,048 HTML files (homepage, `pages/*.html` including the 4 legal pages, all 128
`locations/*.html`, all 896 combo pages, all 4 `blog/*.html` posts, and 404.html) carries a small
`<p style="font-size:.75rem;color:#6b7280;...">Last updated: [date]</p>` line right after the page's
`<p class="lead">`/`<p class="page-hero__sub">` paragraph and before its CTA buttons. This exists purely as
an AI-search/AEO and general E-E-A-T freshness signal — undated content is weighted worse than dated content
by both Google's core ranking systems and non-Google AI engines (ChatGPT, Perplexity, Claude).

**The date is always real, never fabricated**: for hand-authored files it's that file's actual last-commit
date (`git log -1 --format=%ad --date=short -- <file>`); for generator-produced files it's `date.today()` at
generation time. This means:

- If you hand-edit any page's content, update its visible "Last updated" line to match (or re-derive it from
  `git log` after committing) — it's a hardcoded string, not a live template variable, so it will silently go
  stale otherwise, which is the exact problem this feature exists to solve.
- `gen/generate.py`, `gen/generate_postcodes.py`, and `gen/generate_combo.py` all already bake this in
  automatically (a `last_updated`/`date.today()` value passed into each template) — regenerating any of them
  naturally produces a correct, current date, nothing extra to do.
- The 4 blog posts' Article JSON-LD `dateModified` was found stale (frozen at the original `datePublished`)
  when this was added and was corrected to match the real last-commit date at the same time; `datePublished`
  itself was left untouched. If you edit a blog post's content, update `dateModified` in its schema too, not
  just the visible line.

## Working conventions

- No build/lint/test commands exist for this project — it's static files served as-is. Validate changes by
  opening the HTML directly or serving the repo root (e.g. `python3 -m http.server`).
- Keep new/edited pages consistent with the existing head boilerplate (favicons, meta description, canonical,
  Open Graph/Twitter tags, JSON-LD) found in `index.html` and `pages/*.html`.
