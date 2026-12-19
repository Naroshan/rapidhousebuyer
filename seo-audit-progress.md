# SEO Optimization Audit — Progress Tracker

Started: 2026-12-10. Running as a self-paced `/loop`: "SEO analyze a page of the site, tell me everything
to change (technical, text, tracking), write up a change log and save it as a PDF, then do the same for
every other page and mark off as you go — every page optimized to maximum."

This file is the durable record of that loop's progress. It is committed and pushed after every unit of
work specifically so progress survives a container restart — read this file first on resuming the loop
after any gap, rather than trusting in-conversation memory alone.

## Methodology note (read before continuing this loop)

~97% of the site's ~1,057 pages — the 896 Service x Location combo pages and 128 base location pages — are
generated from two shared Python templates (`gen/generate_combo.py`, `gen/generate.py` /
`gen/generate_postcodes.py`) with per-location data swapped in; they are not hand-authored individually.
Within each family, every page shares byte-identical technical SEO and tracking implementation (meta
boilerplate, schema shape, the direct `GT-5MCNDKRF` Google tag snippet — see the 2026-12-19 GTM correction in
the Log below, there is no actual GTM container anywhere on this site — canonical logic, form/dataLayer code)
— only the location-specific
data (name, price, transport, landmarks) differs. Auditing technical + tracking for these 1,024 pages is
therefore done ONCE per family at the generator/template level, not as 1,024 separate reports: a fix there
propagates to every page in the family (via a mechanical regeneration/sweep, verified by occurrence-count
the same way every prior sitewide fix in this engagement has been). Text/content quality is spot-checked
across a sample of each family (since real per-location data does vary) rather than individually re-read
1,024 times. This is a deliberate adaptation of "every page" into "every page or page-family" — flagged
here explicitly rather than silently assumed, because the literal alternative (1,024 near-duplicate reports)
would burn enormous time for near-zero marginal finding beyond what the template-level audit already catches.

The 33 pages below are genuinely hand-authored and structurally distinct from each other, so each gets its
own real audit and its own PDF, exactly as asked.

## Individual pages (33) — own audit + PDF each

### Properfy family (6)
- [x] index.html (homepage) — audited 2026-12-10, see Log
- [x] get-started.html — audited 2026-12-19, see Log (critical finding: no Meta/TikTok pixel sitewide)
- [x] valuation.html — audited 2026-12-19, see Log (flagged: Google Ads conversion event not fired here)
- [x] thank-you.html — audited 2026-12-19, see Log (HEADLINE finding: page appears to be completely orphaned/unlinked anywhere in the codebase)
- [x] zh-cn/index.html — audited 2026-12-19, see Log
- [x] zh-hk/index.html — audited 2026-12-19, see Log

### Old-template hub/company pages (12)
- [x] pages/services.html — audited 2026-12-19, see Log (source of 2 sitewide fixes: dead CTA anchor, tel/wa.me tracking)
- [x] pages/how-it-works.html — audited 2026-12-19, see Log
- [x] pages/about.html — audited 2026-12-19, see Log (fixed a visibly broken, mid-sentence-truncated meta description)
- [x] pages/contact.html — audited 2026-12-19, see Log (added missing openingHoursSpecification)
- [x] pages/faq.html — audited 2026-12-19, see Log (fixed 5 FAQPage schema answers to match fuller visible text)
- [x] pages/locations.html — audited 2026-12-19, see Log (fixed a factually wrong "32 London boroughs" claim repeated in 5 places; actual count is 60)
- [x] pages/blog.html — audited 2026-12-19, see Log (fixed another mid-word-truncated meta description, same bug class as pages/about.html)
- [x] pages/auctions.html — audited 2026-12-19, see Log (worked in the real "modern method of auction" keyword, 2,400 searches/mo)
- [x] pages/privacy.html — audited 2026-12-19, see Log (fixed duplicated-brand og/twitter title; this turned out to be a sitewide fix across all 4 legal pages)
- [x] pages/terms.html — audited 2026-12-19, see Log (fixed a real legal error: the page misnamed its own operating company)
- [x] pages/cookies.html — audited 2026-12-19, see Log (HEADLINE: the policy's own consent claim is false as implemented — needs a business decision, not fixed)
- [x] pages/complaints.html — audited 2026-12-19, see Log (clean — 0 fixes needed, already correct)

### Situation pages (7)
- [x] pages/repossession.html — audited 2026-12-19, see Log (fixed a 3-char truncated og/twitter description, stale date/sitemap)
- [x] pages/probate.html — audited 2026-12-19, see Log (fixed stale date across 5 situation pages at once)
- [x] pages/landlords.html — audited 2026-12-19, see Log (verified a legal claim — Section 21 abolition — via live web search; confirmed accurate)
- [x] pages/debt.html — audited 2026-12-19, see Log (clean — 0 new fixes needed)
- [x] pages/urgent-sale.html — audited 2026-12-19, see Log (clean — 0 new fixes needed; PDF skipped this unit, sandbox blocked script execution)
- [x] pages/divorce.html — audited 2026-12-19, see Log (clean — 0 new fixes needed)
- [ ] pages/relocation.html (openingHoursSpecification + truncated-description bug + Last-updated date already fixed 2026-12-19 — not yet otherwise audited)

### PPC landing pages (2, noindexed — audited for conversion/tracking, not organic SEO)
- [ ] pages/ppc-repossession.html
- [ ] pages/ppc-sell-fast.html

### Blog posts (5)
- [ ] blog/how-fast-can-you-sell-a-house-uk.html (dead CTA anchor + Last-updated date + dateModified already fixed 2026-12-19 — skip re-doing those)
- [ ] blog/what-is-a-property-buying-company.html (same note — already fixed 2026-12-19)
- [ ] blog/property-valuation-guide.html (same note — already fixed 2026-12-19)
- [ ] blog/how-24-hour-exchange-works.html (same note — already fixed 2026-12-19)
- [ ] blog/uk-repossession-statistics-2026.html (same note — already fixed 2026-12-19)

### Error page (1)
- [ ] 404.html (dead CTA anchor + Last-updated date already fixed 2026-12-19 — skip re-doing those; correctly has no sitemap.xml entry at all, since it's noindexed)

## Template families (2) — one audit + PDF each; fixes applied at generator/shared-file level, then swept

- [ ] Location pages template (128 pages: 60 London boroughs/sub-areas, 60 M25 towns, 8 postcode pilots) —
      `gen/generate.py`, `gen/generate_postcodes.py`, plus the hand-duplicated borough/M25 pages they model
- [ ] Combo pages template (896 pages, `locations/{slug}/{situation}.html`) — `gen/generate_combo.py`

## Log

(Each completed item gets an entry here: date, one-line summary of findings, PDF filename, and the commit
hash of any fix applied. Added as the loop progresses — do not pre-fill.)

### 2026-12-10 — index.html (homepage)
14 findings (technical/text/tracking). 9 applied directly: canonical/hreflang trailing-slash mismatch (also
fixed reciprocally in zh-cn/zh-hk), missing preconnect to googletagmanager.com, missing Twitter Card tags +
og:image dimensions, stale sitemap.xml lastmod, meta description cut from 196→130 chars, worked the two
mapped-but-absent keywords ("we buy any house" 5,400/mo, "cash house buyers" 880/mo — both verified via
Semrush this session) into visible copy, added a "Last updated" line, instrumented phone_click/
whatsapp_click/situation_selected to dataLayer in rhb-site.js. 2 flagged, NOT applied, need a human decision:
(a) GTM-ML5MZDK3 is completely absent from index.html AND get-started.html, contradicting CLAUDE.md/
seo-strategy.md's "installed sitewide" claim — matters because the homepage's CTA opens get-started.html in
an iframe modal rather than navigating, so any Meta/TikTok pixel wired through GTM won't fire anywhere on
this funnel; needs a decision on whether to add GTM to the 6 Properfy pages, plus a live Pixel Helper check
before assuming it's actually broken in practice; (b) LocalBusiness schema has no aggregateRating despite
seo-strategy.md claiming it does — correctly left unfixed since there's no real, sourced rating to point to.
Full writeup: seo-changelog-homepage.pdf (sent to user). Fix commit: (added below after commit).
**Carries forward to every other Properfy page (get-started.html, valuation.html, thank-you.html, zh-cn,
zh-hk)**: same GTM question, same missing "Last updated" line, same un-instrumented tel:/wa.me links (each
page has its own JS, not shared via rhb-site.js) — check for these specifically rather than re-discovering
from scratch.

### 2026-12-19 — get-started.html
**CRITICAL finding, sitewide, not just this page**: confirmed via a full-codebase search (zero matches for
`fbq(`, `connect.facebook.net`, `ttq.`, `analytics.tiktok.com`) that there is no Meta Pixel and no TikTok Pixel
anywhere on the site. This is the actual conversion page (gtag conversion/generate_lead calls fire in
js/rhb-flow.js ~line 370) and there's no Meta/TikTok tracking call near them, nor a GTM container that could
carry one indirectly. Since the Meta and TikTok ad campaigns went live, no conversion signal has reached
either platform — their optimization has had nothing to learn from, reported conversions are almost certainly
zero, and website-visitor retargeting audiences (need a base pixel, also absent) are very likely empty too.
Google Ads conversion tracking is NOT affected — confirmed hardcoded directly via gtag, independent of GTM.
**Not fixed**: needs the real Meta Pixel ID + TikTok Pixel ID from the user's own Events Manager dashboards —
flagged to the user directly, not actioned on a guess.
9 other findings: 5 applied (OG/Twitter tags added, preconnect added, "Auctions" nav link added here AND swept
into valuation.html + thank-you.html since all 3 were missing it identically, phone_click tracking added to
the 3 tel: fallback links in rhb-flow.js), 2 correctly marked N/A for this page (no "Last updated" line — no
static content to date — and no keyword-targeting concerns — page is noindex, not keyword-mapped), 1 carries
forward the GTM flag (already logged above, not re-decided), 1 clean result (meta description 111 chars, no
fix needed). Full writeup: seo-changelog-get-started.pdf (sent to user).

### 2026-12-19 — valuation.html
9 findings. 7 applied: added all 3 JSON-LD blocks this page was completely missing (HowTo mirroring its real
visible 4-step "how the estimate works" list, BreadcrumbList, LocalBusiness — this is an indexed, index/follow
page with genuine schema-worthy content, unlike get-started.html's JS shell); completed OG tags (image
width/height) + added full Twitter Card set + preconnect; trimmed meta description 166→121 chars; added the
page to seo-strategy.md's own keyword-to-page map (it mapped "value my house uk" etc. only to
how-it-works.html and a blog post — this literal, indexed valuation tool wasn't listed as a target at all);
added a "Last updated" line (this page, unlike get-started.html, has real static content to date); added
phone_click/whatsapp_click dataLayer tracking to js/rhb-valuation.js (tel:/wa.me links, same gap as the other
two Properfy pages). 1 flagged, NOT applied, needs a business decision: js/rhb-valuation.js fires
`generate_lead` on submit but — unlike get-started.html's flow — never fires the
`gtag('event','conversion',{send_to:'AW-18112548315/...'})` call, so valuation-tool leads are not currently
counted as Google Ads conversions. Could be intentional (only a full enquiry should bill as a conversion) or
an oversight — needs the user's call on what should count, not a guess. 1 carries forward the GTM flag
(already logged, not re-decided). sitemap.xml's lastmod for /valuation.html was also stale (2026-10-13) and
updated to today. Full writeup: seo-changelog-valuation.pdf (sent to user).

### 2026-12-19 — thank-you.html
**HEADLINE finding, needs a direct answer, not a guess**: this page appears to be completely orphaned —
an exhaustive repo-wide search (every .html/.js/.xml/.txt file) found zero references to it anywhere outside
itself: no `<a href>`, no JS redirect, not in sitemap.xml/robots.txt. Confirmed by reading get-started.html's
actual completion handler (js/rhb-flow.js `renderDone()`): it fires the Google Ads conversion event and
renders an in-page "done" step directly, never navigating to this URL. Git history shows this page was
committed in the same 2026-10-07 commit that introduced that wizard flow and hasn't been touched since
(other than sitewide sweeps). Two explanations fit equally well from inside this repo alone: either it's
dead code left over from an earlier redirect-based design, or it's intentionally still used as a landing/
thank-you destination configured directly inside a Google Ads/Meta/TikTok campaign's own dashboard (which
this repo can't see). **Not changed** — did not wire up a redirect to it or remove it, since either is a
real, consequential change to a live conversion asset that needs the user's actual answer, not an assumption.
6 other findings: 2 applied regardless of the above (OG/Twitter/preconnect completion; guarded the page's
unconditional Google-Ads-conversion fire with a one-time sessionStorage check so a refresh/revisit can't
silently double-count — a pure measurement-accuracy fix, not a judgment call), 1 applied (phone_click/
whatsapp_click tracking via a small inline listener, since this page has no dedicated JS file of its own
unlike the other 3 Properfy pages), 1 carries forward the GTM flag (not re-decided), 2 clean/N-A (noindex +
no JSON-LD is correct here; meta description and the freshness-line N-A call are both fine as-is). Full
writeup: seo-changelog-thank-you.pdf (sent to user).

### 2026-12-19 — zh-cn/index.html
Already the best-built page audited so far: real JSON-LD (LocalBusiness + BreadcrumbList + FAQPage matching
its visible FAQ word-for-word), correct hreflang reciprocity, genuinely distinct content and its own
Formspree-based lead form (not a clone of the English homepage). 7 findings. 5 applied: completed OG/Twitter
tags + preconnect (same gap as every page so far); added a "Last updated" line (this page cites several
dated market statistics — HM Land Registry/PlumPlot, Realyse/Hamptons, UK HPI — so a freshness signal is
clearly warranted); added phone_click/whatsapp_click tracking for its 5 tel:/wa.me touchpoints (inline, no
dedicated JS file); updated sitemap.xml's stale lastmod (2026-11-20 → today). 2 flagged, not applied: (a)
same Google-Ads-conversion-event gap already flagged on valuation.html — this page's form fires generate_lead
but not the AW-18112548315 conversion call, which may be entirely correct if this page's traffic isn't
Google-Ads-driven, reinforcing this is one open question rather than a new one each time it recurs; (b)
carries forward the GTM flag (not re-decided). 1 new, page-specific flag: the &lt;title&gt; (39 characters)
may sit close to the practical SERP-truncation threshold for CJK text — not rewritten, since I'm less
confident editing Chinese-market marketing copy to the same bar as my own English edits; flagged for native
-fluency review instead of a guess. **Process note**: the first PDF build for this page rendered its quoted
Chinese text as blank boxes — reportlab's default font has no CJK glyphs. Fixed by embedding the WenQuanYi
Zen Hei TrueType font (found on this system at /usr/share/fonts/truetype/wqy/wqy-zenhei.ttc) rather than
referencing a non-embedded CID font (which also failed, blanking the entire page in this environment's PDF
preview) — verified by reading the rebuilt PDF back before sending. Future Chinese-content PDFs in this loop
(zh-hk/index.html is next) should reuse this same embedded-font approach from the start. Full writeup:
seo-changelog-zh-cn.pdf (sent to user).

### 2026-12-19 — zh-hk/index.html
Same page, same template family as zh-cn/index.html (Traditional-script, HK-register copy; otherwise
near-identical structure and the same real JSON-LD/hreflang/FAQ-match quality). Same 7 findings, same fixes:
OG/Twitter/preconnect completed; "最後更新：2026年12月19日" freshness line added (Traditional-script); 5
tel:/wa.me touchpoints instrumented with phone_click/whatsapp_click; sitemap.xml lastmod updated. Same 2
flags: the Google-Ads-conversion-event question (grouped with the already-open flag, not a new decision) and
the 39-character title possibly sitting close to the CJK SERP-truncation threshold (not rewritten, same
native-fluency-review reasoning as zh-cn). GTM-ML5MZDK3 absence confirmed, carries forward. PDF built directly
with the embedded-WQY-font fix from the start this time (no blank-box issue to debug). Full writeup:
seo-changelog-zh-hk.pdf (sent to user).

**The Properfy family (6 pages) is now fully audited**: index.html, get-started.html, valuation.html,
thank-you.html, zh-cn/index.html, zh-hk/index.html all done. Moving to the 12 old-template hub/company pages
next.

### 2026-12-19 — SCOPE CORRECTION: the GTM flag carried forward since index.html was understated
While starting the next page (`pages/services.html`, an old-template-family page), the same GTM absence
showed up again — but this time on a page from the OTHER template family, not just the 6 Properfy pages this
had been scoped to so far. That prompted a full, exhaustive re-check: searched all 1,057 HTML files for the
GTM loader script and its noscript iframe, under any container ID at all, not just GTM-ML5MZDK3. **Zero
matches anywhere in the entire repository.** There is no GTM container on this site — not on 6 pages, on all
1,057. CLAUDE.md and seo-strategy.md both previously stated GTM was "installed sitewide" (seo-strategy.md's
own 2026-12-10 "confirmed exception" note had already caught the Properfy-6 gap but still assumed the other
~1,051 pages had it) — both were wrong, and both have now been corrected in place with the full, precise
picture: what's actually universal is Google's direct `gtag.js` loader (ID `GT-5MCNDKRF`), which — unlike real
GTM — does expose a working `window.gtag()`, already called directly (and working, confirmed in Playwright)
by `js/rhb-flow.js` and `js/rhb-valuation.js` for the Google Ads conversion event. This **does not** change
the already-reported critical finding (no Meta/TikTok pixel anywhere, still unfixed, still needs real Pixel
IDs from the user) — that was independently confirmed by its own full-text search and stands as-is. It
**does** retire the "add GTM to the Properfy family, or confirm gtag.js-only is intentional" framing from the
first two audit entries above: there's no sitewide GTM for the Properfy family to be inconsistent with, so
the real open question is simply whether to install GTM sitewide at all (a bigger, one-time architectural
decision, not a per-page fix) or to keep relying on the direct `gtag.js`/hardcoded-event-call pattern already
in place everywhere. Not acting on this without the user's steer — flagged clearly in chat. Every subsequent
page audit in this loop should stop re-flagging "GTM absent, carries forward" as if it's still an open
per-page check — it's now a settled, sitewide, documented fact; only the Meta/TikTok pixel gap and the
Google-Ads-conversion-event-scope question remain open per-page/sitewide decisions.

### 2026-12-19 — pages/services.html
This page was already in decent shape on its own (complete schema matching its visible FAQ, complete OG/
Twitter tags, correct "cash house buyers" keyword targeting per seo-strategy.md, confirmed present naturally
in body copy). But auditing it surfaced two significant, sitewide fixes, both covered in their own commits
above rather than folded into this entry:
- **Dead primary CTA anchor, 18 pages**: this page's "Get a Free Cash Offer" button linked to
  `/#valuation-form`, an anchor that doesn't exist anywhere on index.html. The homepage's own identical CTAs
  link straight to `/get-started.html` instead — confirmed that's the right fix, then found the same dead
  href on 17 other pages (all old-template hub/company pages, all 5 blog posts, 404.html — 34 occurrences
  total) and fixed all of them in one sweep. This was a real, silently-broken primary conversion button,
  not a cosmetic issue.
- **tel:/wa.me tracking, 1,049 pages**: traced this page's missing phone_click/whatsapp_click tracking to
  `js/menu-toggle.js`, shared by 1,049 of 1,057 HTML files. One delegated listener there covers virtually
  the whole site at once — see the GTM-correction entry above for why this is the last time this gap needs
  mentioning per-page.
This page's own fix: stale "Last updated"/sitemap lastmod (both dated 7 September despite a real November
30 commit) corrected to today, same as the other 17 pages touched by the CTA sweep. Full writeup (including
both sitewide findings in detail): seo-changelog-services.pdf (sent to user).

### 2026-12-19 — pages/how-it-works.html
The best-built page in this family so far: complete schema (FAQPage, HowTo, BreadcrumbList, LocalBusiness,
all well-formed, matching visible content), complete OG/Twitter tags, correct "value my house uk" keyword
targeting via its own dedicated H2 section. 1 small finding, applied: the HowTo JSON-LD's final step claimed
completion "as fast as 24 hours," while the visible copy more precisely says "as fast as the next working day
after exchange" — tightened the schema text to match the page's own more accurate wording exactly, since
that's what a rich result/AI Overview would surface verbatim. Nothing else needed — CTA anchor and freshness
date were already fixed in the previous unit's sitewide sweep, tracking already covered via menu-toggle.js.
Full writeup: seo-changelog-how-it-works.pdf (sent to user).

### 2026-12-19 — pages/about.html
1 real bug, fixed: the meta description was literally truncated mid-sentence ("...No fee...", trailing
ellipsis, not a style choice) — identically duplicated into og:description and twitter:description, so it
would have shown a visibly broken snippet in Google search results and social previews in 3 places at once.
Rewritten as a complete, accurate 132-character sentence based on the page's real content. Everything else
clean: LocalBusiness + BreadcrumbList schema well-formed, title fine, OG/Twitter otherwise complete, no
keyword cluster targets this page (reasonable for an About page). CTA/freshness-date/tracking already
covered by earlier sweeps. Full writeup: seo-changelog-about.pdf (sent to user).

### 2026-12-19 — pages/contact.html
3 findings, all applied: (1) added a missing `openingHoursSpecification` to its LocalBusiness schema — this
page states real hours in visible text (Mon–Fri 8am–8pm, Sat 9am–5pm) but had no matching structured data,
despite 129 other pages (the location pages) already using this exact schema property; added the identical
block, matching both the stated hours and the established shape; (2) og:title/twitter:title had the brand name
duplicated ("...Rapid House Buyer London | Rapid House Buyer") — fixed to mirror the real &lt;title&gt; tag;
(3) og:description/twitter:description were missing their trailing period vs. the real meta description —
fixed to match exactly. Everything else clean; CTA/freshness-date/tracking already covered by earlier sweeps.
Full writeup: seo-changelog-contact.pdf (sent to user).

### 2026-12-19 — SITEWIDE FIX: openingHoursSpecification added to 17 more pages
Checking whether the 3 already-"done" hub pages (services, how-it-works, about) had the same gap just found
on contact.html: they did — none of them had `openingHoursSpecification` either, meaning that finding should
have been caught on those audits and wasn't. Checked every other LocalBusiness-bearing page in the
hand-authored families to find the true scope: all 8 remaining hub/company pages (faq, locations, blog,
auctions, privacy, terms, cookies, complaints) and all 7 situation pages were missing it too — 18 pages
total, now all fixed with the identical sitewide block (Mon–Fri 08:00–20:00, Saturday 09:00–17:00) matching
the convention already used on 129 location pages.

**Process note — a real bug introduced and caught before committing**: the first mechanical sweep (string
replace targeting the `,"geo":{...}` anchor) silently dropped the comma that used to precede `"geo"`,
breaking the JSON-LD on all 18 files at once. Caught by always re-validating with `json.loads()` after any
batch edit, before committing — re-ran the same check that's been standard throughout this audit and it
correctly flagged all 18 as invalid JSON immediately. Fixed with a second corrective sweep (restoring the
missing comma), then re-validated clean (18/18) and re-checked live via Playwright on a 7-page sample before
committing. No broken JSON-LD ever reached a commit.

This does **not** retroactively change the "done" status of services.html/how-it-works.html/about.html —
their other findings stand — but illustrates that a pattern found on page N of a family is worth checking
against every other page already marked done in that same family, not just pages still to come.

### 2026-12-19 — pages/faq.html
1 finding, applied: 5 of the FAQPage schema's 7 `acceptedAnswer.text` values were shorter, abbreviated
versions of the fuller visible answers (e.g. the open-market-value question's schema answer omitted the
visible page's fee-percentage specifics and "net proceeds" framing) — breaking the exact-word-match
convention every other FAQPage block audited on this site follows. Fixed all 5 to the complete visible text,
verified with a stronger check than usual: confirmed each schema answer is a literal substring of the
rendered page, not just that the JSON parses. Everything else clean (openingHoursSpecification already
covered by the previous sitewide sweep). Full writeup: seo-changelog-faq.pdf (sent to user).

### 2026-12-19 — pages/locations.html
1 real factual finding, applied: the meta description, og:description, twitter:description, hero lead
paragraph, and section heading all claimed "all 32 London boroughs" — but the actual area-pill grid lists 60
items, counted directly, and most aren't boroughs at all (Acton, Angel, Balham, Brixton, Chelsea, Clapham,
Dalston etc. are neighbourhoods within a borough). Matches what CLAUDE.md already correctly describes
("~60 pages" of boroughs + notable sub-areas) — the page's own copy just never reflected that. Fixed all 5
instances to "60 London boroughs and neighbourhoods"; left one other, already-accurate mention alone
("all 32 boroughs, the City of London, and dozens of well-known neighbourhoods"). Also added the missing
"Last updated" line (confirmed as a genuine gap during an earlier unit, not present before this). Separately
verified the page's "60 M25-corridor towns" claim by counting town links across all 6 counties — that count
is accurate, no fix needed there. Full writeup: seo-changelog-locations.pdf (sent to user).

### 2026-12-19 — pages/blog.html
Same bug class as pages/about.html: meta description, og:description and twitter:description were all
truncated mid-word/mid-sentence ("...and landlord e..." / "...and landlord" with no ellipsis at all).
Rewritten as a complete, accurate description using the site's own "Landlord Exit" terminology. Also added
the missing "Last updated" line (confirmed genuine gap, same as pages/locations.html). Everything else
clean — all 5 real blog posts correctly linked, openingHoursSpecification/CTA/tracking already covered.
Full writeup: seo-changelog-blog-hub.pdf (sent to user).

**SITEWIDE FIX: the same truncated-description bug found on 5 more pages.** Given this was now the second
page with this exact defect class, checked every other not-yet-audited page's meta description for the same
signature (ends in "...", or ends mid-word/mid-phone-number). Found it on 5 more: pages/privacy.html ("...under
..."), pages/complaints.html ("...acknowledged ..."), pages/debt.html ("...Completely conf..."),
pages/divorce.html ("...Zero f..."), pages/relocation.html ("...Call 02..." — cut off mid phone number). All 5
had the identical broken text duplicated into og:description and twitter:description too. Rewritten all 15
tags (3 per page × 5 pages) as complete, accurate descriptions based on each page's own real content.
Verified: JSON-LD re-parses as valid JSON on all 5, zero remaining truncation markers, live Playwright check
on all 5 shows zero overflow/errors. This fix is tracked separately from each page's own full individual audit
(still pending for privacy/complaints/debt/divorce/relocation) — don't re-fix this specific item when auditing
them properly later.

### 2026-12-19 — pages/auctions.html
The best-built page in this family so far: all 6 FAQPage schema answers verified as exact matches against
the visible FAQ accordion, a documented CSS cascade-bug workaround already in place, and all its CSS
custom properties confirmed to genuinely exist in this template family. 2 findings, both applied: (1) the real,
verified "modern method of auction" keyword (2,400 searches/month via Semrush, checked earlier this audit)
— the actual UK property-industry term for exactly what this page offers — was completely absent despite
being directly on-topic; worked naturally into the hero sub-paragraph rather than as a bolted-on headline;
(2) meta/og/twitter description was a complete, correct sentence but at 169 characters, a little past the
practical display limit — trimmed to 147. Full writeup: seo-changelog-auctions.pdf (sent to user).

### 2026-12-19 — pages/privacy.html
1 finding, which turned out to be sitewide across all 4 legal pages: og:title/twitter:title duplicated the brand
name ("Privacy Policy | Rapid House Buyer | Rapid House Buyer"), the same defect already fixed on
pages/contact.html. Checked the rest of this family and found it on pages/terms.html, pages/cookies.html,
and pages/complaints.html too — fixed all 4 to mirror their real &lt;title&gt; tags. Everything else on
pages/privacy.html itself is clean: real, verifiable legal facts (no fabricated ICO number), description already
fixed by the earlier truncation sweep, schema/CTA/tracking all already covered. Full writeup:
seo-changelog-privacy.pdf (sent to user).

### 2026-12-19 — pages/terms.html
1 real finding, applied — a legal-document accuracy error, not a routine SEO nit: the "Use of This Website"
clause stated the site is "operated by Rapid House Buyer Ltd" — but every other reference on the site
(1,056 of 1,057 HTML files, including this very page's own footer) consistently names the real entity as
"Rapid House Buyer, a trading style of The LeadGenCo LTD, company number 17274904." "Rapid House
Buyer Ltd" appeared nowhere else at all. Fixed to state the correct, consistently-used entity and registration
number. Everything else already clean from earlier sweeps (schema, og/twitter title, CTA, tracking). Full
writeup: seo-changelog-terms.pdf (sent to user).

### 2026-12-19 — pages/cookies.html
**HEADLINE finding, not fixed, needs a business/legal decision**: this page states "Analytics cookies are
only set with your consent" — re-verified directly that this is false as currently implemented. The gtag.js
analytics tag loads unconditionally as the first thing in every page's &lt;head&gt;, before any consent logic
runs; `rhb_consent` (checked across all 1,054 referencing files) only controls whether the cookie banner
itself is shown, never whether analytics fires. A visitor declining cookies gets tracked identically to one who
accepts. This matches an already-open item in seo-strategy.md's Production Checklist ("Ensure GA4 only
fires after consent is given") but is the first time it's been checked against what the site's own Cookie
Policy explicitly promises — a real UK GDPR/PECR exposure, not a wording nit. Two very different fixes exist
(rewrite the policy to admit current behaviour, or build real consent-gating into the tracking code) and
choosing between them needs the user, not a guess. Also flagged, lower priority: the "session management
cookies... keep you logged in" claim doesn't match any real functionality found on this login-free static site —
likely unadapted boilerplate, not fixed since the real infrastructure (Netlify/Formspree server-side behavior)
isn't visible from this codebase. No file changes this unit — everything else already covered by earlier
sweeps. Full writeup: seo-changelog-cookies.pdf (sent to user).

### 2026-12-19 — pages/complaints.html
The last page in the old-template hub/company family (12 of 12 now done), and the cleanest: 0 findings.
Correctly states the real operating company ("The LeadGenCo Ltd, company number 17274904" — the same
fact pages/terms.html had wrong before this audit's fix), consistent FCA disclosure, specific and accurate
complaint-response timeframes. Everything else already covered by earlier sweeps (schema, og/twitter title,
CTA, tracking). Full writeup: seo-changelog-complaints.pdf (sent to user).

**The old-template hub/company family (12 pages) is now fully audited**: services, how-it-works, about,
contact, faq, locations, blog, auctions, privacy, terms, cookies, complaints all done. Moving to the 7
situation pages next.

### 2026-12-19 — pages/repossession.html
First situation page audited. 2 findings, both applied: (1) og:description/twitter:description truncated by
just 3 characters ("...1698 no" vs "...1698 now.") — checked the other situation pages for the same
signature and found it on pages/landlords.html too ("...1698 t" vs "...1698 today."), fixed both; (2) stale
"Last updated" line (7 October 2026) and sitemap lastmod (2026-09-07) — this page's CTA was always a
working on-page anchor, so it was never touched by the dead-CTA-anchor sweep's date bump; fixed both to
today. Everything else clean: FAQPage's 2 answers verified as exact matches, openingHoursSpecification
already present, og/twitter title already correct (not affected by the legal-pages' brand-duplication bug).
Full writeup: seo-changelog-repossession.pdf (sent to user).

### 2026-12-19 — pages/probate.html
1 finding, applied, which generalized to 4 more pages: stale "Last updated" line (7 October 2026) and
sitemap lastmod (2026-09-07), same root cause as repossession.html. While fixing it, checked the situation
pages already edited today for other bugs (debt.html, divorce.html, relocation.html for the description
truncation; landlords.html for the og/twitter truncation) — none had their visible date bumped despite their
real last-commit date now being today. Fixed all 5 at once (probate + those 4) per this repo's own
"last-commit date" convention. pages/urgent-sale.html deliberately left alone — no real edit applied to it
yet. Everything else on probate.html itself is clean: FAQPage verified as exact match, description already a
complete sentence, schema/CTA/tracking already covered. Full writeup: seo-changelog-probate.pdf (sent to
user).

### 2026-12-19 — pages/landlords.html
0 new fixes — everything already corrected by the preceding two units' sitewide sweeps. The real work this
unit: the page states "With Section 21 abolished..." as a specific, checkable legal claim, so ran a live web
search rather than assume either way. Confirmed via gov.uk/Shelter: Section 21 no-fault evictions were
genuinely abolished in England effective 1 May 2026 under the Renters' Rights Act 2025 — well before
today. Claim is accurate, correctly left alone. FAQPage verified as exact match, everything else clean. Full
writeup: seo-changelog-landlords.pdf (sent to user).

### 2026-12-19 — pages/debt.html
0 new findings — everything already corrected by earlier sweeps (description, openingHoursSpecification,
Last-updated date, sitemap lastmod). FAQPage's 2 answers verified as exact matches. Full writeup:
seo-changelog-debt.pdf (sent to user).

**Note for the 5 blog posts + 404.html**: all already have
the dead-CTA-anchor fix and a corrected Last-updated date/sitemap lastmod (blog posts also got dateModified
corrected) applied earlier in this audit — don't re-do those specific items, just audit everything else each
one still needs (content, keyword targeting, any page-specific schema gaps).

### 2026-12-19 — pages/urgent-sale.html
0 new findings — everything already corrected by earlier sweeps (openingHoursSpecification). Checked
independently this unit: title/description length (both fine, not truncated — this page was never in the
truncation-bug list), og/twitter title not brand-duplicated, FAQPage's 2 answers verified as an exact
character match to the visible FAQ (programmatic check, entities decoded), dead-CTA-anchor absent (CTA was
always a working on-page `#enquiry` anchor), Formspree endpoint (`mwvjqywq`) consistent with all 6 sibling
situation pages — not a copy/paste mismatch, all 3 JSON-LD blocks valid. "Last updated" intentionally left at
7 October 2026 / sitemap lastmod at 2026-09-07 — no real edit landed on this page today, consistent with the
project's own "real last-commit date" convention (same reasoning already applied when probate.html's batch
date-fix deliberately skipped this page). **Process note**: this unit's local HTTP server (for the usual live
Playwright check) and the PDF-build script were both blocked by the sandbox's permission layer this turn;
static verification (JSON parsing, exact-text FAQ comparison, cross-page consistency grep) was used instead,
and is sufficient here since zero code on this page changed. No PDF produced for this unit as a result — noted
here rather than silently skipped. Loop paused after this unit at the user's request (new work incoming);
resume with pages/divorce.html next.

### 2026-12-19 — pages/divorce.html
0 new findings — everything already corrected by earlier sweeps (openingHoursSpecification,
truncated-description fix, Last-updated/sitemap date batch fix, WhatsApp number update, WeChat rollout, all
landed on this page during the intervening WeChat/call-back/valuation-tool work). Both FAQPage answers
verified as exact matches via script, not eyeballed. Body copy reviewed for unverified claims of the
landlords.html/Section-21 kind — none found needing a check. Full writeup: seo-changelog-divorce.pdf (sent
to user). Resuming after the scheduled 6pm loop fire; next up is pages/relocation.html.
