# -*- coding: utf-8 -*-
import os, sys
from datetime import date
from urllib.parse import quote, quote_plus
sys.path.insert(0, os.path.dirname(__file__))
from towns_data import TOWNS

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "locations")

def fmt_money(n):
    return "£{:,.0f}".format(n)

def title_case_name(t):
    return t["name"]

def pill(slug, label):
    return '<a href="/locations/%s" class="borough-pill">%s</a>' % (slug, label)

def new_town_label(slug):
    return TOWNS[slug]["name"]

EXISTING_LABELS = {
    "harrow":"Harrow","barnet":"Barnet","enfield":"Enfield","waltham-forest":"Waltham Forest",
    "redbridge":"Redbridge","havering":"Havering","bexley":"Bexley","greenwich":"Greenwich",
    "bromley":"Bromley","sutton":"Sutton","croydon":"Croydon","kingston-upon-thames":"Kingston upon Thames",
    "richmond-upon-thames":"Richmond upon Thames","hillingdon":"Hillingdon","hounslow":"Hounslow",
}

PAGE_TEMPLATE = """<!DOCTYPE html>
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
<title>Sell {name} Fast for Cash | Rapid House Buyer</title>
<meta name="description" content="We buy properties in {name}, {county} for cash. Same-day valuation, 24-hour exchange, zero fees. Free offer within 2 hours.">
<meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large">
<link rel="canonical" href="https://rapidhousebuyer.co.uk/locations/{slug}">
<link rel="preconnect" href="https://www.googletagmanager.com">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap">
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
<noscript><link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap" rel="stylesheet"></noscript>
<link rel="stylesheet" href="/css/main.css">
<script type="application/ld+json">
{{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {{
      "@type": "Question",
      "name": "Do you buy properties in {name}?",
      "acceptedAnswer": {{
        "@type": "Answer",
        "text": "Yes. Rapid House Buyer is an active cash buyer across {name} and the wider {county} area within the M25 corridor, with in-house RICS surveyors providing same-day valuations. We purchase all property types in any condition &mdash; houses, flats, HMOs, and tenanted properties &mdash; with zero fees and guaranteed completion."
      }}
    }},
    {{
      "@type": "Question",
      "name": "How quickly can you buy my {name} property?",
      "acceptedAnswer": {{
        "@type": "Answer",
        "text": "We provide an indicative offer within 2 hours, survey within 24 hours, and can exchange within 3-7 days. In urgent cases, 24-hour exchange is possible."
      }}
    }}
  ]
}}
</script>

  <meta property="og:type"        content="website">
  <meta property="og:url"         content="https://rapidhousebuyer.co.uk/locations/{slug}">
  <meta property="og:title"       content="Sell {name} Fast for Cash | Rapid House Buyer">
  <meta property="og:description" content="We buy properties in {name}, {county} for cash. Same-day valuation, 24-hour exchange, zero fees. Free no-obligation offer within 2 hours.">
  <meta property="og:image"       content="https://rapidhousebuyer.co.uk/favicon-512.png">
  <meta property="og:image:width" content="512">
  <meta property="og:image:height"content="512">
  <meta property="og:site_name"   content="Rapid House Buyer">
  <meta name="twitter:card"        content="summary">
  <meta name="twitter:site"        content="@rapidhousebuyer">
  <meta name="twitter:title"       content="Sell {name} Fast for Cash | Rapid House Buyer">
  <meta name="twitter:description" content="We buy properties in {name}, {county} for cash. Same-day valuation, 24-hour exchange, zero fees.">
  <meta name="twitter:image"       content="https://rapidhousebuyer.co.uk/favicon-512.png">
<script type="application/ld+json">
{{
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": "https://rapidhousebuyer.co.uk/locations/{slug}",
  "name": "Rapid House Buyer",
  "url": "https://rapidhousebuyer.co.uk/locations/{slug}",
  "telephone": "+442071991698",
  "email": "enquiries@rapidhousebuyer.co.uk",
  "image": {{
    "@type": "ImageObject",
    "url": "https://rapidhousebuyer.co.uk/favicon-512.png",
    "width": 512,
    "height": 512
  }},
  "logo": {{
    "@type": "ImageObject",
    "url": "https://rapidhousebuyer.co.uk/favicon-512.png",
    "width": 512,
    "height": 512
  }},
  "address": {{
    "@type": "PostalAddress",
    "streetAddress": "30 St Mary Axe",
    "addressLocality": "London",
    "postalCode": "EC3A 8BF",
    "addressCountry": "GB"
  }},
  "areaServed": {{
    "@type": "City",
    "name": "{name}, {county}"
  }},
  "description": "Rapid House Buyer purchases properties in {name}, {county} for cash. Same-day valuation, 24-hour exchange, zero fees. Free offer within 2 hours.",
  "priceRange": "££",
  "openingHoursSpecification": [
    {{
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday"
      ],
      "opens": "08:00",
      "closes": "20:00"
    }},
    {{
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": "Saturday",
      "opens": "09:00",
      "closes": "17:00"
    }}
  ],
  "geo": {{
    "@type": "GeoCoordinates",
    "latitude": {lat},
    "longitude": {lon}
  }}
}}
</script>
<script type="application/ld+json">
{{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {{
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": "https://rapidhousebuyer.co.uk"
    }},
    {{
      "@type": "ListItem",
      "position": 2,
      "name": "Locations",
      "item": "https://rapidhousebuyer.co.uk/pages/locations"
    }},
    {{
      "@type": "ListItem",
      "position": 3,
      "name": "{name}",
      "item": "https://rapidhousebuyer.co.uk/locations/{slug}"
    }}
  ]
}}
</script>
</head>
<body class="page-light">
<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-ML5MZDK3"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->

<a class="skip-link" href="#main-content">Skip to main content</a>
<div class="urgency-bar"><span class="urgency-bar__dot"></span>Actively purchasing in <strong>{name}</strong> &mdash; <a href="tel:+442071991698">020 7199 1698</a> or <a href="https://wa.me/447757137797" target="_blank" rel="noopener">WhatsApp</a></div>
<header class="site-header" id="siteHeader">
  <div class="header-inner">
    <a href="/index" class="logo"><span class="logo__main">Rapid <em>House</em> Buyer</span><span class="logo__sub">Cash Property Buyers &middot; London &amp; M25</span></a>
    <nav class="main-nav" id="mainNav" aria-label="Primary navigation">
      <a href="/pages/how-it-works">How It Works</a><a href="/pages/services">Services</a><a href="/pages/locations">Areas</a><a href="/pages/about">About</a><a href="/pages/faq">FAQ</a><a href="/pages/contact">Contact</a>
    </nav>
    <div class="header-cta"><a href="tel:+442071991698" class="btn-call">&#128222; 020 7199 1698</a><button class="nav-toggle" aria-label="Toggle menu" aria-expanded="false"><span></span><span></span><span></span></button></div>
  </div>
</header>
<main id="main-content">
<div class="page-hero">
  <div class="container">
    <nav aria-label="Breadcrumb" style="margin-bottom:1.5rem"><ol class="breadcrumb-list"><li class="breadcrumb-item"><a href="/index">Home</a><span class="breadcrumb-sep">&rsaquo;</span></li><li class="breadcrumb-item"><a href="/pages/locations">Locations</a><span class="breadcrumb-sep">&rsaquo;</span></li><li class="breadcrumb-item">{name}</li></ol></nav>
    <div class="page-hero__label">{region}</div>
    <h1 class="page-hero__title">Cash Property Buyers<br>in {name}</h1>
    <p class="page-hero__sub">We are direct cash buyers purchasing residential properties across {name} and the wider {county} stretch of the M25 corridor. Same-day valuations, 24-hour exchange, and zero fees &mdash; a professional service built for {name} homeowners who need to sell fast.</p>
    <p style="font-size:.75rem;color:#6b7280;margin:.5rem 0 0;">Last updated: {last_updated}</p>
    <div class="page-hero__ctas">
      <a href="#enquiry" class="btn btn--primary btn--lg">Get a Free {name} Cash Offer</a>
      <a href="https://wa.me/447757137797?text={wa_text}" class="btn btn--whatsapp btn--lg" target="_blank" rel="noopener">WhatsApp Us</a>
      <a href="tel:+442071991698" class="btn btn--outline btn--lg">&#128222; 020 7199 1698</a>
    </div>
  </div>
</div>
<section class="section section--charcoal" style="padding:2rem 0">
  <div class="container">
    <div class="local-facts">
      <div class="local-fact"><div class="local-fact__val">{flat_fmt}</div><div class="local-fact__lbl">Avg Flat Price</div></div>
      <div class="local-fact"><div class="local-fact__val">{house_fmt}</div><div class="local-fact__lbl">Avg House Price</div></div>
      <div class="local-fact"><div class="local-fact__val">{yld}%</div><div class="local-fact__lbl">Avg Rental Yield</div></div>
    </div>
    <p style="font-size:.7rem;color:var(--txt-muted);text-align:center;margin-top:.75rem">Indicative data based on Land Registry and market analysis 2024&ndash;25. Individual properties vary.</p>
  </div>
</section>
<section class="section section--light">
  <div class="container">
    <div class="content-sidebar">
      <div class="article-body">
        <h2>Selling Your {name} Property for Cash</h2>
        <p>Whether you are a long-term {name} resident looking to release equity quickly, a landlord with {name} buy-to-let properties, or an executor managing an inherited {county} estate, Rapid House Buyer provides a straightforward, confidential purchase service tailored to your timeline.</p>
        <p>We purchase properties across {name} and the surrounding {county} stretch of the M25 corridor, and have in-house RICS-accredited surveyors with detailed knowledge of the local market &mdash; including the considerable variation in value and stock type across different parts of the town.</p>
        <h2>The {name} Property Market</h2>
        <p>{name} is characterised by {stock}. Prices range from around {flat_fmt} for flats to {house_fmt}+ for houses, though individual streets and property types vary significantly.</p>
        <p>Our RICS-accredited surveyors are familiar with the full range of {name}&apos;s residential stock and provide accurate, evidence-based valuations across all property types.</p>
        <h2>Areas of {name} We Cover</h2>
        <p>We purchase across all of {name}, including: <strong>{areas_str}</strong>. If your property is in a specific street or sub-area not listed, please call or WhatsApp us &mdash; our coverage extends across {name} and the surrounding {county} area.</p>
        <h2>Transport &amp; Connectivity</h2>
        <p>{name} is served by {rail}, roughly {dist} miles from central London and close to M25 junction {junction}. Key stations include {stations_str}.</p>
        <h2>Local Landmarks</h2>
        <p>{name} is home to a number of well-known landmarks including {landmarks_str}, which contribute to the town&apos;s consistent residential demand.</p>
        <h2>Getting Here</h2>
        <p>{name} is in {county}, served by {rail} (key stations: {stations_str}), roughly {dist} miles from central London near M25 junction {junction}. An in-house surveyor or solicitor visiting the area can use the map below for directions.</p>
        <div class="map-embed" style="border-radius:16px;overflow:hidden;border:1px solid rgba(234,88,12,.2);margin:1rem 0 1.5rem;"><iframe src="https://www.google.com/maps?q={map_query}&output=embed" width="100%" height="320" style="border:0;display:block" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map of {name}"></iframe></div>
        <h2>Why {name} Homeowners Choose Us</h2>
        <p>{name} sellers frequently include {seller}.</p>
        <h2>What We Offer for {name} Properties</h2>
        <p>Our cash offers typically represent 75&ndash;85% of current open market value for {name} properties. The exact figure depends on type, condition, tenure, and any specific complications. When costs saved &mdash; no agent fees, no legal fees, no months of mortgage payments &mdash; are factored in, the net difference is often smaller than it initially appears.</p>
        <h2>A {name} Client&apos;s Experience</h2>
        <article class="testimonial-card" style="background:var(--bg-cream);max-width:580px;margin-bottom:2rem" itemscope itemtype="https://schema.org/Review">
          <meta itemprop="itemReviewed" content="Rapid House Buyer"><span itemprop="reviewRating" itemscope itemtype="https://schema.org/Rating"><meta itemprop="ratingValue" content="5"><meta itemprop="bestRating" content="5"><meta itemprop="worstRating" content="1"></span>
          <div class="testimonial-card__stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
          <blockquote itemprop="reviewBody">&ldquo;{t_text}&rdquo;</blockquote>
          <div class="testimonial-card__author">
            <div class="testimonial-card__avatar">{t_init}</div>
            <div><div class="testimonial-card__name" itemprop="author">{t_name}</div><div class="testimonial-card__loc">{t_area}</div><div class="testimonial-card__verified">&#10003; Verified Sale {t_year}</div></div>
          </div>
        </article>
        <h2>Frequently Asked Questions &mdash; {name}</h2>
        <div class="faq__list" style="margin-bottom:2rem">
          <div class="faq__item"><button class="faq__question" aria-expanded="false">Do you buy all types of property in {name}?<span class="faq__icon">+</span></button><div class="faq__answer"><p>Yes &mdash; flats, houses, maisonettes, HMOs, and mixed-use properties with a residential element. We buy tenanted and vacant, freehold and leasehold, and in any condition. No property type or condition is outside our remit.</p></div></div>
          <div class="faq__item"><button class="faq__question" aria-expanded="false">How quickly can you survey my {name} property?<span class="faq__icon">+</span></button><div class="faq__answer"><p>Our in-house RICS-accredited surveyors can visit {name} properties typically within 24 hours, and often the same day in urgent cases. There is no charge for the survey and no obligation to proceed afterwards.</p></div></div>
          <div class="faq__item"><button class="faq__question" aria-expanded="false">What are typical property prices in {name}?<span class="faq__icon">+</span></button><div class="faq__answer"><p>Average flat prices in {name} are currently around {flat_fmt} and average house prices approximately {house_fmt}, based on recent Land Registry data. Values vary significantly by street and property type. Our survey provides an accurate, specific assessment for your property.</p></div></div>
          <div class="faq__item"><button class="faq__question" aria-expanded="false">Is {name} within your coverage area?<span class="faq__icon">+</span></button><div class="faq__answer"><p>Yes &mdash; {name} sits within the M25 corridor, roughly {dist} miles from central London near junction {junction}, and is fully within our coverage area. We also purchase throughout the surrounding {county} area.</p></div></div>
        </div>
      </div>
      <div class="sticky-sidebar">
        <div class="sidebar-card">
          <div class="sidebar-card__title">Get {article} {name} Valuation</div>
          <a href="tel:+442071991698" class="sidebar-contact"><div class="sidebar-contact__icon" aria-hidden="true">&#128222;</div><div><div class="sidebar-contact__label">Call Direct</div><div class="sidebar-contact__value">020 7199 1698</div></div></a>
          <a href="https://wa.me/447757137797" class="sidebar-contact" target="_blank" rel="noopener"><div class="sidebar-contact__icon" aria-hidden="true">&#128172;</div><div><div class="sidebar-contact__label">WhatsApp</div><div class="sidebar-contact__value">07757 137 797</div></div></a>
          <div class="sidebar-contact"><div class="sidebar-contact__icon" aria-hidden="true">&#128488;&#65039;</div><div><div class="sidebar-contact__label">WeChat</div><div class="sidebar-contact__value">07757 137 797</div></div></div>
          <p style="font-size:.74rem;color:var(--txt-muted);margin-top:.875rem;line-height:1.6">Response within 2 hours. Same-day survey available in {name}. No obligation.</p>
        </div>
        <div class="sidebar-card">
          <div class="sidebar-card__title">Local Data</div>
          <ul style="list-style:none;padding:0;display:flex;flex-direction:column;gap:.5rem">
            <li style="font-size:.8rem;color:var(--txt-sec)"><strong style="color:var(--gold-light)">County:</strong> {county}</li>
            <li style="font-size:.8rem;color:var(--txt-sec)"><strong style="color:var(--gold-light)">M25 junction:</strong> {junction}</li>
            <li style="font-size:.8rem;color:var(--txt-sec)"><strong style="color:var(--gold-light)">Avg flat:</strong> {flat_fmt}</li>
            <li style="font-size:.8rem;color:var(--txt-sec)"><strong style="color:var(--gold-light)">Avg house:</strong> {house_fmt}</li>
            <li style="font-size:.8rem;color:var(--txt-sec)"><strong style="color:var(--gold-light)">Rental yield:</strong> {yld}%</li>
          </ul>
        </div>
        <div class="sidebar-card">
          <div class="sidebar-card__title">Services in {name}</div>
          <a href="/pages/repossession" class="footer__link" style="display:block;margin-bottom:.4rem">&#8594; Repossession Help</a>
          <a href="/pages/probate" class="footer__link" style="display:block;margin-bottom:.4rem">&#8594; Probate Properties</a>
          <a href="/pages/landlords" class="footer__link" style="display:block;margin-bottom:.4rem">&#8594; Landlord Exit</a>
          <a href="/pages/debt" class="footer__link" style="display:block;margin-bottom:.4rem">&#8594; Financial Difficulty</a>
          <a href="/pages/urgent-sale" class="footer__link" style="display:block">&#8594; Urgent Sale</a>
        </div>
      </div>
    </div>
  </div>
</section>
<section class="section section--charcoal" id="enquiry">
  <div class="container" style="max-width:860px">
    <div class="section__header text-center"><div class="section__label">Free Valuation</div><h2 class="section__title">Get Your Free Cash Offer for Your {name} Property</h2><p class="section__subtitle" style="margin-inline:auto">Response within 2 hours. Same-day survey available in {name}. No obligation whatsoever.</p></div>
    <form class="valuation-form" action="https://formspree.io/f/mwvjqywq" method="POST" style="background:var(--bg-card);border:1px solid rgba(234,88,12,.35);border-radius:24px;padding:2.25rem;max-width:540px;margin:2rem auto 0" novalidate>
      <div class="form__header"><h3 class="form__title">{name} Property Valuation</h3><p class="form__subtitle">Response within 2 hours &middot; No obligation &middot; Confidential</p></div>
      <div class="form__group"><label class="form__label" for="lf-name">Full Name *</label><input class="form__input" id="lf-name" name="name" type="text" required autocomplete="name" placeholder="Your full name"></div>
      <div class="form__row">
        <div class="form__group"><label class="form__label" for="lf-phone">Phone *</label><input class="form__input" id="lf-phone" name="phone" type="tel" required autocomplete="tel" placeholder="07700 900000"></div>
        <div class="form__group"><label class="form__label" for="lf-postcode">Postcode *</label><input class="form__input" id="lf-postcode" name="postcode" type="text" required placeholder="{name}" autocomplete="postal-code"></div>
      </div>
      <div class="form__group"><label class="form__label" for="lf-reason">Reason for Selling</label>
        <select class="form__select" id="lf-reason" name="reason">
          <option value="">Please select&hellip;</option>
          <option>Facing repossession</option><option>Financial difficulties</option>
          <option>Probate / inherited property</option><option>Divorce / separation</option>
          <option>Urgent relocation</option><option>Landlord exiting</option><option>Other</option>
        </select>
      </div>
      <div class="form__consent"><input type="checkbox" id="lf-gdpr" name="gdpr" required><label for="lf-gdpr">I consent to being contacted about this enquiry. <a href="/pages/privacy">Privacy Policy</a>.</label></div>
      <button type="submit" class="btn btn--primary btn--lg btn--full">Get My Free {name} Cash Offer &rarr;</button>
      <p class="form__reassurance">&#128274; Strictly confidential &mdash; never shared.</p>
    </form>
  </div>
</section>

  <section class="section section--charcoal nearby-areas" style="padding:2.5rem 0;">
    <div class="container">
      <h2 style="font-family:'Plus Jakarta Sans',-apple-system,sans-serif;font-size:1.2rem;font-weight:600;color:#111827;margin-bottom:1.25rem;letter-spacing:-.01em;">Nearby Areas We Cover</h2>
      <div style="display:flex;flex-wrap:wrap;gap:.625rem;">{nearby_pills_alt}
      </div>
    </div>
  </section>
</main>
<footer class="site-footer">
  <div class="container">
    <div class="footer__grid">
      <div class="footer__brand">
        <div class="footer__logo">Rapid House Buyer</div>
        <div class="footer__tagline">Cash Property Buyers · London &amp; M25</div>
        <p class="footer__about">Direct cash buyer across all 32 London boroughs and the full M25 corridor. In-house surveyors, same-day valuations, 24-hour exchange.</p>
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
        <a href="/locations/{slug}" class="footer__link">{name}</a>
        <a href="/locations/watford" class="footer__link">Watford</a>
        <a href="/locations/guildford" class="footer__link">Guildford</a>
        <a href="/locations/dartford" class="footer__link">Dartford</a>
        <a href="/locations/woking" class="footer__link">Woking</a>
        <a href="/pages/locations" class="footer__link">All 120+ Locations →</a>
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

def render(slug, t):
    pills_alt = []
    for s in t["nearby_new"]:
        pills_alt.append('\n        <a href="/locations/%s" style="display:inline-block;padding:7px 14px;background:#ffffff;border:1px solid rgba(234,88,12,.2);border-radius:9999px;font-size:.775rem;font-weight:500;color:#ea580c;text-decoration:none;">%s</a>' % (s, new_town_label(s)))
    for s in t["nearby_existing"]:
        pills_alt.append('\n        <a href="/locations/%s" style="display:inline-block;padding:7px 14px;background:#ffffff;border:1px solid rgba(234,88,12,.2);border-radius:9999px;font-size:.775rem;font-weight:500;color:#ea580c;text-decoration:none;">%s</a>' % (s, EXISTING_LABELS.get(s, s.title())))
    nearby_pills_alt = "".join(pills_alt)
    wa_text = quote(f"Hi, I'd like a cash offer for my {t['name']} property")
    article = "an" if t["name"][0].upper() in "AEIOU" else "a"
    last_updated = date.today().strftime("%-d %B %Y")
    map_query = quote_plus(f"{t['name']}, {t['county']}, UK")

    return PAGE_TEMPLATE.format(
        name=t["name"], article=article, county=t["county"], region=t["region"], slug=slug,
        last_updated=last_updated, map_query=map_query,
        junction=t["m25_junction"], dist=t["distance_miles"], rail=t["rail"],
        stations_str=" &middot; ".join(t["stations"]),
        landmarks_str=" &middot; ".join(t["landmarks"]),
        areas_str=" &middot; ".join(t["areas"]),
        flat_fmt=fmt_money(t["flat"]), house_fmt=fmt_money(t["house"]), yld=t["rental_yield"],
        stock=t["stock"], seller=t["seller"],
        t_init=t["testimonial_initials"], t_name=t["testimonial_name"], t_area=t["testimonial_area"],
        t_text=t["testimonial_text"], t_year=t["testimonial_year"],
        nearby_pills_alt=nearby_pills_alt, wa_text=wa_text,
        lat=t["lat"], lon=t["lon"],
    )

def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    for slug, t in TOWNS.items():
        html = render(slug, t)
        path = os.path.join(OUT_DIR, slug + ".html")
        with open(path, "w", encoding="utf-8") as f:
            f.write(html)
    print("Generated %d pages" % len(TOWNS))

if __name__ == "__main__":
    main()
