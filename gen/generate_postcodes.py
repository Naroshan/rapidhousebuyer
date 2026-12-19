import os, sys, json
from datetime import date
from urllib.parse import quote, quote_plus

sys.path.insert(0, os.path.dirname(__file__))
from postcode_pilot_data import POSTCODES

OUT_DIR = os.path.join(os.path.dirname(__file__), "..", "locations")

def render_faq(code, area_name, parent_name, parent_slug):
    faqs = [
        (f"Do you buy houses in all parts of {code}?",
         f"Yes — {code} covers {area_name}, and we purchase flats, houses, maisonettes and HMOs anywhere within it, freehold or leasehold, tenanted or vacant, in any condition."),
        (f"Is {code} covered by your {parent_name} team?",
         f"Yes. {code} falls within the London Borough of {parent_name}, and our in-house surveyors who work across {parent_name} are familiar with the specific streets and property types in {area_name}. See our <a href=\"{parent_slug}.html\">{parent_name} borough page</a> for the wider area."),
        (f"How quickly can you survey a property in {code}?",
         f"Typically within 24 hours of enquiry, and often the same day. There is no charge for the survey and no obligation to proceed with our offer."),
    ]
    return faqs

def esc(s):
    return s.replace('"', '&quot;')

def render_page(slug, d):
    code = d["code"]
    area_name = d["area_name"]
    compass = d["compass"]
    parent_slug = d["parent_slug"]
    parent_name = d["parent_name"]
    avg_price = d["avg_price"]
    transport = d["transport"]
    character = d["character"]
    map_query = quote_plus(f"{code} {area_name}, {parent_name}, London, UK")
    nearby = [n for n in d["nearby"] if n != slug]
    faqs = render_faq(code, area_name, parent_name, parent_slug)
    wa_text = quote(f"Hi, I'd like a cash offer for my {code} property")
    # Postcode codes are read aloud as spoken letter names (e.g. "SE1" -> "ess
    # ee one"), not spelled words -- the area letter's own spoken name decides
    # "a"/"an", not the printed first character (hence W10 stays "a": "double-u").
    article = "an" if code[0].upper() in "AEFHILMNORSX" else "a"
    last_updated = date.today().strftime("%-d %B %Y")

    title = f"Sell Your House Fast in {code} | Rapid House Buyer"
    meta_desc = f"Cash property buyers in {code} ({area_name}). Same-day valuation, 24hr exchange, zero fees. Call 020 7199 1698."
    canonical = f"https://rapidhousebuyer.co.uk/locations/{slug}"

    faq_schema_items = ",".join(
        '{"@type":"Question","name":"%s","acceptedAnswer":{"@type":"Answer","text":"%s"}}' % (
            esc(q), esc(a.replace(f'<a href="{parent_slug}.html">', '').replace('</a>', '').replace(f'{parent_name} borough page', f'{parent_name} borough page'))
        ) for q, a in faqs
    )
    # simpler: strip html tags from schema text
    import re
    def strip_tags(s):
        return re.sub(r'<[^>]+>', '', s)
    faq_schema_items = ",".join(
        '{"@type":"Question","name":"%s","acceptedAnswer":{"@type":"Answer","text":"%s"}}' % (
            esc(q), esc(strip_tags(a))
        ) for q, a in faqs
    )

    faq_html = "\n".join(
        f'          <div class="faq__item"><button class="faq__question" aria-expanded="false">{q}<span class="faq__icon">+</span></button><div class="faq__answer"><p>{a}</p></div></div>'
        for q, a in faqs
    )

    nearby_links = "\n".join(
        f'        <a href="/locations/{n}" style="display:inline-block;padding:7px 14px;background:#ffffff;border:1px solid rgba(234,88,12,.2);border-radius:9999px;font-size:.775rem;font-weight:500;color:#ea580c;text-decoration:none;">{n.replace("-", " ").title()}</a>'
        for n in nearby
    )

    sys.path.insert(0, os.path.join(os.path.dirname(__file__)))
    from situations_data import SITUATIONS
    situation_links = "\n".join(
        f'        <a href="/locations/{slug}/{sit_slug}" style="display:inline-block;padding:7px 14px;background:#ffffff;border:1px solid rgba(234,88,12,.2);border-radius:9999px;font-size:.775rem;font-weight:500;color:#ea580c;text-decoration:none;">{sit_data["label"]}</a>'
        for sit_slug, sit_data in SITUATIONS.items()
    )

    html = f"""<!DOCTYPE html>
<html lang="en-GB">
<head>
<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){{w[l]=w[l]||[];w[l].push({{'gtm.start':
new Date().getTime(),event:'gtm.js'}});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
}})(window,document,'script','dataLayer','GTM-ML5MZDK3');</script>
<!-- End Google Tag Manager -->

<meta charset="UTF-8">
<link rel="icon" type="image/x-icon" href="/favicon.ico?v=2">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png?v=2">
<link rel="icon" type="image/png" sizes="192x192" href="/favicon-192.png?v=2">
<link rel="icon" type="image/png" sizes="512x512" href="/favicon-512.png?v=2">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=2">
<meta name="theme-color" content="#f7f9fc"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>{title}</title>
<meta name="description" content="{meta_desc}">
<meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large">
<link rel="canonical" href="{canonical}">
<link rel="preconnect" href="https://www.googletagmanager.com">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap">
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
<noscript><link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap" rel="stylesheet"></noscript>
<link rel="stylesheet" href="/css/main.css">
<script type="application/ld+json">{{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{faq_schema_items}]}}</script>

  <meta property="og:type"        content="website">
  <meta property="og:url"         content="{canonical}">
  <meta property="og:title"       content="{title}">
  <meta property="og:description" content="{meta_desc}">
  <meta property="og:image"       content="https://rapidhousebuyer.co.uk/favicon-512.png">
  <meta property="og:image:width" content="512">
  <meta property="og:image:height"content="512">
  <meta property="og:site_name"   content="Rapid House Buyer">
  <meta name="twitter:card"        content="summary">
  <meta name="twitter:site"        content="@rapidhousebuyer">
  <meta name="twitter:title"       content="{title}">
  <meta name="twitter:description" content="{meta_desc}">
  <meta name="twitter:image"       content="https://rapidhousebuyer.co.uk/favicon-512.png">
<script type="application/ld+json">{{"@context":"https://schema.org","@type":"LocalBusiness","@id":"{canonical}","name":"Rapid House Buyer","url":"{canonical}","telephone":"+442071991698","email":"enquiries@rapidhousebuyer.co.uk","image":{{"@type":"ImageObject","url":"https://rapidhousebuyer.co.uk/favicon-512.png","width":512,"height":512}},"logo":{{"@type":"ImageObject","url":"https://rapidhousebuyer.co.uk/favicon-512.png","width":512,"height":512}},"address":{{"@type":"PostalAddress","streetAddress":"30 St Mary Axe","addressLocality":"London","postalCode":"EC3A 8BF","addressCountry":"GB"}},"areaServed":{{"@type":"PostalCodeArea","name":"{code}"}},"description":"Rapid House Buyer purchases properties in {code} ({area_name}) for cash. Same-day valuation, 24-hour exchange, zero fees. Free offer within 2 hours.","priceRange":"££","openingHoursSpecification":[{{"@type":"OpeningHoursSpecification","dayOfWeek":["Monday","Tuesday","Wednesday","Thursday","Friday"],"opens":"08:00","closes":"20:00"}},{{"@type":"OpeningHoursSpecification","dayOfWeek":"Saturday","opens":"09:00","closes":"17:00"}}],"geo":{{"@type":"GeoCoordinates","latitude":51.5141,"longitude":-0.0826}},"sameAs":["https://www.facebook.com/profile.php?id=61590900291698&locale=en_GB"]}}</script>
<script type="application/ld+json">{{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{{"@type":"ListItem","position":1,"name":"Home","item":"https://rapidhousebuyer.co.uk"}},{{"@type":"ListItem","position":2,"name":"Locations","item":"https://rapidhousebuyer.co.uk/pages/locations"}},{{"@type":"ListItem","position":3,"name":"{code}","item":"{canonical}"}}]}}</script>
</head>
<body class="page-light">
<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-ML5MZDK3"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->

<a class="skip-link" href="#main-content">Skip to main content</a>
<div class="urgency-bar"><span class="urgency-bar__dot"></span>Actively purchasing in <strong>{code}</strong> &mdash; <a href="tel:+442071991698">020 7199 1698</a> or <a href="https://wa.me/447757137797" target="_blank" rel="noopener">WhatsApp</a></div>
<header class="site-header" id="siteHeader">
  <div class="header-inner">
    <a href="/" class="logo"><span class="logo__main">Rapid <em>House</em> Buyer</span><span class="logo__sub">Cash Property Buyers &middot; London &amp; M25</span></a>
    <nav class="main-nav" id="mainNav" aria-label="Primary navigation">
      <a href="/pages/how-it-works">How It Works</a><a href="/pages/services">Services</a><a href="/pages/locations">Areas</a><a href="/pages/about">About</a><a href="/pages/faq">FAQ</a><a href="/pages/contact">Contact</a>
    </nav>
    <div class="header-cta"><a href="tel:+442071991698" class="btn-call">&#128222; 020 7199 1698</a><button class="nav-toggle" aria-label="Toggle menu" aria-expanded="false"><span></span><span></span><span></span></button></div>
  </div>
</header>
<main id="main-content">
<div class="page-hero">
  <div class="container">
    <nav aria-label="Breadcrumb" style="margin-bottom:1.5rem"><ol class="breadcrumb-list"><li class="breadcrumb-item"><a href="/">Home</a><span class="breadcrumb-sep">&rsaquo;</span></li><li class="breadcrumb-item"><a href="/pages/locations">Locations</a><span class="breadcrumb-sep">&rsaquo;</span></li><li class="breadcrumb-item">{code}</li></ol></nav>
    <div class="page-hero__label">{compass} &mdash; {area_name}</div>
    <h1 class="page-hero__title">Sell Your House Fast in {code}</h1>
    <p class="page-hero__sub">{code} covers {area_name}, part of the London Borough of {parent_name}. We are direct cash buyers across {code} with same-day survey capability and 24-hour exchange available when urgency demands it.</p>
    <p style="font-size:.75rem;color:#6b7280;margin:.5rem 0 0;">Last updated: {last_updated}</p>
    <div class="page-hero__ctas">
      <a href="#enquiry" class="btn btn--primary btn--lg">Get a Free {code} Cash Offer</a>
      <a href="https://wa.me/447757137797?text={wa_text}" class="btn btn--whatsapp btn--lg" target="_blank" rel="noopener">WhatsApp Us</a>
      <a href="tel:+442071991698" class="btn btn--outline btn--lg">&#128222; 020 7199 1698</a>
    </div>
  </div>
</div>
<section class="section section--light">
  <div class="container">
    <div class="content-sidebar">
      <div class="article-body">
        <h2>Selling Your {code} Property for Cash</h2>
        <p>{code} is one of the postcode districts within the London Borough of {parent_name}, covering {area_name}. We have been purchasing properties across {parent_name} since 2012 and understand the specific characteristics of the {code} residential market in detail.</p>
        <div style="background:var(--bg-cream);border-radius:var(--r12);padding:1.5rem;margin:1.5rem 0;display:grid;grid-template-columns:1fr 1fr;gap:1rem">
          <div><div style="font-size:.68rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--gold-deep)">Average Property Price</div><div style="font-family:var(--serif);font-size:1.4rem;font-weight:600;color:var(--txt-dark);margin-top:3px">{avg_price}</div></div>
          <div><div style="font-size:.68rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--gold-deep)">Transport</div><div style="font-size:.85rem;color:var(--smoke);margin-top:3px">{transport}</div></div>
        </div>
        <h2>Getting Here</h2>
        <p>{code} covers {area_name} in {compass}, within the London Borough of {parent_name}, served by {transport}. An in-house surveyor or solicitor visiting the area can use the map below for directions.</p>
        <div class="map-embed" style="border-radius:16px;overflow:hidden;border:1px solid rgba(234,88,12,.2);margin:1rem 0 1.5rem;"><iframe src="https://www.google.com/maps?q={map_query}&output=embed" width="100%" height="320" style="border:0;display:block" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map of {code}"></iframe></div>
        <h2>The {code} Property Market</h2>
        <p>{code} takes in {character}</p>
        <p>Our in-house RICS-accredited surveyors are familiar with the specific stock and market dynamics of {code} and provide accurate, evidence-based valuations reflecting the local micro-market rather than broad borough averages.</p>
        <h2>Why Homeowners in {code} Choose Us</h2>
        <p>We work with {code} homeowners across a range of circumstances: financial difficulty, repossession risk, probate and inherited properties, landlord portfolio exits, divorce-related sales, and urgent relocations. Every situation is different, and every enquiry is treated with complete discretion.</p>
        <h2>What We Offer for {code} Properties</h2>
        <p>Our cash offers for {code} properties typically represent 75&ndash;85% of current open market value. The exact figure depends on property type, condition, tenure, and specific complications. When the costs of a conventional sale &mdash; agent fees, legal fees, months of mortgage payments, and the risk of a buyer pulling out &mdash; are factored in, the net difference is often considerably smaller than it first appears.</p>
        <div class="faq__list" style="margin:2rem 0">
{faq_html}
        </div>
        <p style="margin-top:1.5rem"><a href="{parent_slug}.html" class="btn btn--outline-dark btn--sm">&#8592; Back to {parent_name} Borough Page</a></p>
      </div>
      <div class="sticky-sidebar">
        <div class="sidebar-card">
          <div class="sidebar-card__title">Get {article} {code} Valuation</div>
          <a href="tel:+442071991698" class="sidebar-contact"><div class="sidebar-contact__icon" aria-hidden="true">&#128222;</div><div><div class="sidebar-contact__label">Call Direct</div><div class="sidebar-contact__value">020 7199 1698</div></div></a>
          <a href="https://wa.me/447757137797" class="sidebar-contact" target="_blank" rel="noopener"><div class="sidebar-contact__icon" aria-hidden="true">&#128172;</div><div><div class="sidebar-contact__label">WhatsApp</div><div class="sidebar-contact__value">07757 137 797</div></div></a>
          <div class="sidebar-contact"><div class="sidebar-contact__icon" aria-hidden="true">&#128488;&#65039;</div><div><div class="sidebar-contact__label">WeChat</div><div class="sidebar-contact__value">07757 137 797</div></div></div>
          <p style="font-size:.74rem;color:var(--txt-muted);margin-top:.875rem;line-height:1.6">Response within 2 hours. Same-day survey in {code}.</p>
        </div>
        <div class="sidebar-card">
          <div class="sidebar-card__title">Also in {parent_name}</div>
          <a href="{parent_slug}.html" class="footer__link" style="display:block;margin-bottom:.4rem">&#8594; {parent_name} Borough Page</a>
          <a href="/pages/services" class="footer__link" style="display:block;margin-bottom:.4rem">&#8594; All Our Services</a>
          <a href="/pages/faq" class="footer__link" style="display:block">&#8594; Frequently Asked Questions</a>
        </div>
      </div>
    </div>
  </div>
</section>
<section class="section section--charcoal" id="enquiry">
  <div class="container" style="max-width:700px">
    <div class="section__header text-center"><div class="section__label">Free Valuation</div><h2 class="section__title">Get Your Free {code} Cash Offer</h2></div>
    <form class="valuation-form" action="https://formspree.io/f/mwvjqywq" method="POST" style="background:var(--bg-card);border:1px solid rgba(234,88,12,.35);border-radius:24px;padding:2.25rem;max-width:520px;margin:2rem auto 0" novalidate>
      <div class="form__header"><h3 class="form__title">{code} Property Enquiry</h3><p class="form__subtitle">Response within 2 hours &middot; No obligation</p></div>
      <div class="form__group"><label class="form__label" for="sf-name">Full Name *</label><input class="form__input" id="sf-name" name="name" type="text" required autocomplete="name" placeholder="Your full name"></div>
      <div class="form__row">
        <div class="form__group"><label class="form__label" for="sf-phone">Phone *</label><input class="form__input" id="sf-phone" name="phone" type="tel" required autocomplete="tel" placeholder="07700 900000"></div>
        <div class="form__group"><label class="form__label" for="sf-postcode">Postcode *</label><input class="form__input" id="sf-postcode" name="postcode" type="text" required placeholder="e.g. {code}" autocomplete="postal-code"></div>
      </div>
      <div class="form__consent"><input type="checkbox" id="sf-gdpr" name="gdpr" required><label for="sf-gdpr">I consent to being contacted. <a href="/pages/privacy">Privacy Policy</a>.</label></div>
      <button type="submit" class="btn btn--primary btn--lg btn--full">Get My Free Cash Offer &rarr;</button>
      <p class="form__reassurance">&#128274; Strictly confidential.</p>
    </form>
  </div>
</section>

  <section class="section section--charcoal" style="padding:2rem 0;">
    <div class="container">
      <h2 style="font-family:'Plus Jakarta Sans',-apple-system,sans-serif;font-size:1.2rem;font-weight:600;color:#111827;margin-bottom:1.25rem;letter-spacing:-.01em;">Situations We Help With in {code}</h2>
      <div style="display:flex;flex-wrap:wrap;gap:.625rem;">
{situation_links}
      </div>
    </div>
  </section>

  <section class="section section--charcoal nearby-areas" style="padding:2.5rem 0;">
    <div class="container">
      <h2 style="font-family:'Plus Jakarta Sans',-apple-system,sans-serif;font-size:1.2rem;font-weight:600;color:#111827;margin-bottom:1.25rem;letter-spacing:-.01em;">Nearby Areas We Cover</h2>
      <div style="display:flex;flex-wrap:wrap;gap:.625rem;">
{nearby_links}
      </div>
    </div>
  </section>
</main>
<footer class="site-footer">
  <div class="container">
    <div class="footer__grid">
      <div class="footer__brand">
        <div class="footer__logo">Rapid House Buyer</div>
        <div class="footer__tagline">Cash Property Buyers &middot; London &amp; M25</div>
        <p class="footer__about">Direct cash buyer across all 32 London boroughs and within the M25. In-house surveyors, same-day valuations, 24-hour exchange.</p>
        <div class="footer__contacts">
          <a href="tel:+442071991698" class="footer__contact">📞 020 7199 1698</a>
          <a href="https://wa.me/447757137797" class="footer__contact" target="_blank" rel="noopener">💬 WhatsApp: 07757 137 797</a>
          <span class="footer__contact">🗨️ WeChat: 07757 137 797<button type="button" class="wechat-copy-btn" data-wechat-copy="07757137797" aria-label="Copy WeChat ID">📋</button></span>
          <a href="mailto:enquiries@rapidhousebuyer.co.uk" class="footer__contact">✉️ enquiries@rapidhousebuyer.co.uk</a>
          <span class="footer__contact">📍 30 St Mary Axe, London EC3A 8BF</span>
        </div>
        <div class="footer__social">
          <a href="https://www.facebook.com/profile.php?id=61590900291698&locale=en_GB" class="footer__social-link" target="_blank" rel="noopener" aria-label="Rapid House Buyer on Facebook">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.51 1.49-3.9 3.77-3.9 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.89h2.78l-.44 2.91h-2.34V22c4.78-.79 8.44-4.94 8.44-9.94z"/></svg>
          </a>
        </div>
      </div>
      <div>
        <h3 class="footer__col-title">Services</h3>
        <a href="/pages/services" class="footer__link">Sell Property Fast</a>
        <a href="/pages/repossession" class="footer__link">Facing Repossession</a>
        <a href="/pages/probate" class="footer__link">Probate Properties</a>
        <a href="/pages/landlords" class="footer__link">Landlord Exit</a>
        <a href="/pages/debt" class="footer__link">Selling Due to Debt</a>
        <a href="/pages/urgent-sale" class="footer__link">Urgent Sale</a>
        <a href="/pages/divorce" class="footer__link">Divorce Sale</a>
        <a href="/pages/relocation" class="footer__link">Relocation Sale</a>
      </div>
      <div>
        <h3 class="footer__col-title">Key Areas</h3>
        <a href="/locations/camden" class="footer__link">Camden</a>
        <a href="/locations/hackney" class="footer__link">Hackney</a>
        <a href="/locations/islington" class="footer__link">Islington</a>
        <a href="/locations/southwark" class="footer__link">Southwark</a>
        <a href="/locations/tower-hamlets" class="footer__link">Tower Hamlets</a>
        <a href="/locations/wandsworth" class="footer__link">Wandsworth</a>
        <a href="/pages/locations" class="footer__link">All 120+ Locations &rarr;</a>
      </div>
      <div>
        <h3 class="footer__col-title">Company</h3>
        <a href="/pages/about" class="footer__link">About Us</a>
        <a href="/pages/how-it-works" class="footer__link">How It Works</a>
        <a href="/pages/faq" class="footer__link">FAQ</a>
        <a href="/pages/blog" class="footer__link">Property Insights</a>
        <a href="/pages/contact" class="footer__link">Contact</a>
        <a href="/pages/privacy" class="footer__link">Privacy Policy</a>
        <a href="/pages/terms" class="footer__link">Terms</a>
        <a href="/pages/complaints" class="footer__link">Complaints</a>
      </div>
    </div>
    <div class="footer__bottom">
      <div class="footer__legal">
        <p>© <span id="footerYear"></span> Rapid House Buyer, a trading style of The LeadGenCo LTD. Registered in England &amp; Wales No. 17274904. 30 St Mary Axe, London EC3A 8BF.</p>
        <p>NAPB Member · TPO Registered · ICO Registered. Not FCA regulated. We typically offer 75–85% of open market value. Independent legal and financial advice is encouraged. <a href="/pages/privacy">Privacy</a> · <a href="/pages/cookies">Cookies</a> · <a href="/pages/complaints">Complaints</a></p>
      </div>
      <div class="footer__badges"><span class="footer__badge">🏆 NAPB</span><span class="footer__badge">✓ TPO</span><span class="footer__badge">🔒 ICO</span></div>
    </div>
  </div>
</footer>
<a href="https://wa.me/447757137797?text=Hi+I'd+like+a+free+cash+offer" class="whatsapp-float" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp — free cash offer">
  <svg viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
  <span class="whatsapp-float__label">Free Cash Offer</span>
</a>
<div class="mobile-contact-bar">
  <a href="tel:+442071991698" class="mobile-contact-bar__btn mobile-contact-bar__btn--call">📞 Call Now</a>
  <a href="https://wa.me/447757137797?text=Hi+I'd+like+a+free+cash+offer" class="mobile-contact-bar__btn mobile-contact-bar__btn--wa" target="_blank" rel="noopener">💬 WhatsApp</a>
  <button type="button" class="mobile-contact-bar__btn mobile-contact-bar__btn--wechat" data-wechat-copy="07757137797">🗨️ WeChat</button>
</div>
<div class="cookie-banner" id="cookieBanner" role="dialog" aria-label="Cookie consent">
  <p>We use cookies to improve your experience. <a href="/pages/privacy">Privacy Policy</a> · <a href="/pages/cookies">Cookie Policy</a>.</p>
  <div class="cookie-banner__actions">
    <button id="cookieDecline" class="btn btn--outline btn--sm">Essential Only</button>
    <button id="cookieAccept" class="btn btn--primary btn--sm">Accept All</button>
  </div>
</div>
<script>
/* NAV */
(function(){{
  var btn = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.main-nav');
  if(!btn || !nav) return;

  if(!nav.querySelector('.nav-close-btn')){{
    var x = document.createElement('button');
    x.className = 'nav-close-btn';
    x.innerHTML = '&times;';
    x.setAttribute('aria-label','Close menu');
    x.style.cssText = 'position:fixed;top:14px;right:16px;width:44px;height:44px;border-radius:50%;background:rgba(0,0,0,.05);border:1px solid rgba(0,0,0,.12);color:#111827;font-size:1.6rem;cursor:pointer;z-index:10001;display:flex;align-items:center;justify-content:center;line-height:1;';
    x.addEventListener('click', close);
    nav.insertBefore(x, nav.firstChild);
  }}

  function open(){{
    nav.classList.add('open');
    btn.classList.add('active');
    btn.setAttribute('aria-expanded','true');
    document.body.style.overflow='hidden';
  }}
  function close(){{
    nav.classList.remove('open');
    btn.classList.remove('active');
    btn.setAttribute('aria-expanded','false');
    document.body.style.overflow='';
  }}

  btn.addEventListener('click',function(e){{
    e.stopPropagation();
    nav.classList.contains('open') ? close() : open();
  }});

  nav.querySelectorAll('a').forEach(function(a){{
    a.addEventListener('click', close);
  }});

  document.addEventListener('keydown',function(e){{
    if(e.key==='Escape') close();
  }});

  document.addEventListener('click',function(e){{
    if(nav.classList.contains('open') && !nav.contains(e.target) && !btn.contains(e.target)) close();
  }});
}})();
</script>
<script>
/* SCROLL + FAQ + FORM + COOKIE + STATS + FADE */
(function(){{
  var header = document.getElementById('siteHeader');
  if(header){{
    window.addEventListener('scroll',function(){{
      header.classList.toggle('scrolled', window.scrollY > 20);
    }},{{passive:true}});
  }}

  document.querySelectorAll('.faq__answer').forEach(function(a){{ a.hidden=true; }});
  document.querySelectorAll('.faq__question').forEach(function(btn){{
    btn.addEventListener('click',function(){{
      var open = btn.getAttribute('aria-expanded')==='true';
      var list = btn.closest('.faq__list');
      if(list){{ list.querySelectorAll('.faq__question').forEach(function(b){{ b.setAttribute('aria-expanded','false'); var a=b.nextElementSibling; if(a) a.hidden=true; }}); }}
      if(!open){{ btn.setAttribute('aria-expanded','true'); var ans=btn.nextElementSibling; if(ans) ans.hidden=false; }}
    }});
  }});

  document.querySelectorAll('form.valuation-form').forEach(function(form){{
    form.setAttribute('action','https://formspree.io/f/mwvjqywq');
    form.setAttribute('method','POST');
    if(!form.querySelector('input[name="_gotcha"]')){{
      var t=document.createElement('input'); t.type='text'; t.name='_gotcha'; t.style.display='none'; t.tabIndex=-1; form.appendChild(t);
    }}
    form.addEventListener('submit',function(e){{
      e.preventDefault();
      var valid=true;
      form.querySelectorAll('[required]').forEach(function(f){{ if(!f.value.trim()){{ valid=false; f.style.borderColor='#e74c3c'; f.addEventListener('input',function(){{ f.style.borderColor=''; }},{{once:true}}); }} }});
      if(!valid) return;
      var btn=form.querySelector('[type=submit]'), orig=btn?btn.innerHTML:'';
      if(btn){{ btn.disabled=true; btn.innerHTML='Sending&hellip;'; }}
      fetch('https://formspree.io/f/mwvjqywq',{{ method:'POST', body:new FormData(form), headers:{{'Accept':'application/json'}} }})
      .then(function(r){{ return r.json(); }})
      .then(function(j){{
        if(j.ok){{
          var s=document.createElement('div');
          s.style.cssText='padding:2rem;text-align:center';
          s.innerHTML='<div style="font-size:2.5rem;margin-bottom:1rem">&#9989;</div><h3 style="font-family:\\'Plus Jakarta Sans\\',-apple-system,sans-serif;color:#111827;margin-bottom:.5rem">Enquiry Received</h3><p style="color:#4b5563;font-size:.875rem;line-height:1.7">A consultant will contact you within <strong style="color:#ea580c">2 hours</strong>.<br>Call <a href="tel:+442071991698" style="color:#ea580c">020 7199 1698</a> or <a href="https://wa.me/447757137797" style="color:#25D366" target="_blank">WhatsApp us</a>, or add us on WeChat (07757 137 797).</p>';
          form.style.display='none'; form.parentNode.appendChild(s);
          window.dataLayer = window.dataLayer || []; window.dataLayer.push({{event:'generate_lead',event_category:'Lead'}});
        }} else {{
          if(btn){{ btn.disabled=false; btn.innerHTML=orig; }}
          alert('Something went wrong. Please call 020 7199 1698.');
        }}
      }})
      .catch(function(){{ if(btn){{ btn.disabled=false; btn.innerHTML=orig; }} alert('Error. Please call 020 7199 1698.'); }});
    }});
  }});

  var banner=document.getElementById('cookieBanner');
  if(banner && !localStorage.getItem('rhb_consent')){{
    setTimeout(function(){{ banner.classList.add('visible'); }},1800);
    var a=document.getElementById('cookieAccept'), d=document.getElementById('cookieDecline');
    if(a) a.addEventListener('click',function(){{ localStorage.setItem('rhb_consent','all'); banner.classList.remove('visible'); }});
    if(d) d.addEventListener('click',function(){{ localStorage.setItem('rhb_consent','essential'); banner.classList.remove('visible'); }});
  }}

  if('IntersectionObserver' in window){{
    var obs=new IntersectionObserver(function(entries){{ entries.forEach(function(e){{ if(!e.isIntersecting) return; var el=e.target,target=parseFloat(el.dataset.count),suffix=el.dataset.suffix||'',isFloat=String(target).includes('.'),dur=1800,start=performance.now(); (function tick(now){{ var p=Math.min((now-start)/dur,1),ease=1-Math.pow(1-p,3); el.textContent=(isFloat?(ease*target).toFixed(1):Math.round(ease*target))+suffix; if(p<1) requestAnimationFrame(tick); }})(start); obs.unobserve(el); }}); }},{{threshold:0.5}});
    document.querySelectorAll('[data-count]').forEach(function(el){{ obs.observe(el); }});
  }}

  var fy=document.getElementById('footerYear'); if(fy) fy.textContent=new Date().getFullYear();

document.body.classList.add('js-loaded');
if('IntersectionObserver' in window){{
  var fo=new IntersectionObserver(function(entries){{
    entries.forEach(function(e){{ if(e.isIntersecting){{ e.target.classList.add('in'); fo.unobserve(e.target); }} }});
  }},{{threshold:0.08,rootMargin:'0px 0px -20px 0px'}});
  document.querySelectorAll('.fade-up').forEach(function(el){{ fo.observe(el); }});
}} else {{
  document.querySelectorAll('.fade-up').forEach(function(el){{ el.classList.add('in'); }});
}}

}})();
</script>
</body>
</html>
"""
    return html

def main():
    for slug, d in POSTCODES.items():
        html = render_page(slug, d)
        path = os.path.join(OUT_DIR, f"{slug}.html")
        with open(path, "w", encoding="utf-8") as f:
            f.write(html)
        print(f"wrote {path} ({len(html)} bytes)")

if __name__ == "__main__":
    main()
