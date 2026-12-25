/* Rapid House Buyer — "Concept A: Clear Street" valuation → cash offer flow.
   Vanilla ES5, no dependencies. Drives #ca-flow-stage on get-started.html. */
(function (w, d) {
	'use strict';

	var stage = d.querySelector('[data-ca-flow-stage]');
	if (!stage) return;
	var progressBar = d.querySelector('[data-ca-flow-progress] span');

	/* Pricing mirrors js/rhb-valuation.js's BASE_VALUES/BEDROOM_MULT/CONDITION_MULT/
	   OFFER_PERCENT/roundOfferDown exactly (same real figures, same rounding rule) —
	   duplicated rather than shared, because rhb-valuation.js is a self-contained
	   IIFE that binds to its own [data-stage] element on valuation.html; loading it
	   here too would double-bind this page's wizard to the same selector. Keep the
	   two tables in sync if the pricing model is ever retuned. Tenure isn't asked
	   for in this flow's step 2, so it's left out of this copy (assumed Freehold). */
	var BASE_VALUES = {
		'Detached house': 650000,
		'Semi-detached house': 480000,
		'Terraced house': 420000,
		'Flat / Apartment': 380000,
		'Bungalow': 500000,
		'Maisonette': 360000
	};
	var BEDROOM_MULT = {
		'Studio': 0.55, '1 bedroom': 0.7, '2 bedrooms': 0.9,
		'3 bedrooms': 1.0, '4 bedrooms': 1.25, '5+ bedrooms': 1.55
	};
	// Extended from the original 4-tier table (1.08/1.0/0.92/0.82) to the 5-tier
	// scale PropertyData's finish_quality enum uses, keeping the same spread.
	var CONDITION_MULT = {
		'Exceptional — luxury finish': 1.12,
		'High — recently renovated': 1.05,
		'Average — well maintained': 1.0,
		'Below average — some work needed': 0.90,
		'Unmodernised — needs full refurbishment': 0.78
	};
	var OFFER_PERCENT = 0.75;
	function round(n) { return Math.round(n / 1000) * 1000; }
	function roundOfferDown(n) { return Math.floor(n / 1000) * 1000; }
	function money(n) { return '£' + Math.round(n).toLocaleString('en-GB'); }

	// Local fallback formula — used only if the real PropertyData lookup below
	// fails (network error, rate limit, service misconfigured, etc.) so a visitor
	// is never left stuck on the valuation step.
	function valuateFallback(type, bedrooms, condition) {
		var base = BASE_VALUES[type] || 420000;
		var bedMult = BEDROOM_MULT[bedrooms] || 1.0;
		var condMult = CONDITION_MULT[condition] || 1.0;
		return round(base * bedMult * condMult);
	}

	// Real valuation via PropertyData's get-sale-valuation model, proxied through
	// netlify/edge-functions/valuation-estimate.js so the credit-metered API key
	// never reaches the browser. Falls back to the local formula on any failure.
	function fetchValuation(details) {
		var payload = {
			postcode: details.postcode,
			property_type: TYPE_TO_API[details.type] || 'terraced_house',
			bedrooms: BEDROOM_TO_INT[details.bedrooms] != null ? BEDROOM_TO_INT[details.bedrooms] : 3,
			bathrooms: BATHROOM_TO_INT[details.bathrooms] || 1,
			construction_date: CONSTRUCTION_TO_API[details.built] || '1914_2000',
			finish_quality: CONDITION_TO_FINISH[details.condition] || 'average',
			internal_area: details.area,
			off_street_parking: PARKING_TO_INT[details.parking] != null ? PARKING_TO_INT[details.parking] : 0,
			outdoor_space: OUTDOOR_TO_API[details.outdoor] || 'none'
		};

		var controller = w.AbortController ? new AbortController() : null;
		var timer = controller ? w.setTimeout(function () { controller.abort(); }, 8000) : null;

		return fetch('/api/valuation-estimate', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(payload),
			signal: controller ? controller.signal : undefined
		}).then(function (res) {
			if (timer) w.clearTimeout(timer);
			if (!res.ok) throw new Error('bad status');
			return res.json();
		}).then(function (json) {
			if (typeof json.estimate !== 'number') throw new Error('no estimate');
			return { estimate: round(json.estimate), margin: json.margin, confidence: json.confidence, source: 'propertydata' };
		}).catch(function () {
			if (timer) w.clearTimeout(timer);
			return { estimate: valuateFallback(details.type, details.bedrooms, details.condition), margin: null, confidence: null, source: 'fallback' };
		});
	}
	function estimateFees(estimate) {
		/* Estate agent ~1.5% + VAT, plus ~£1,500 legal — an estimate, labelled as such. */
		var agent = estimate * 0.015 * 1.2;
		return Math.round((agent + 1500) / 100) * 100;
	}

	// Fetches comparable-sale and live-SDLT data for the Valuation Report PDF
	// (assets/concept-a/js/valuation-report.js). Same never-rejects pattern as
	// fetchValuation above: on any failure, resolves with empty/null data so
	// the report still generates (its own rendering already handles missing
	// comparables/SDLT gracefully) rather than blocking the download.
	function fetchReportData(s) {
		var controller = w.AbortController ? new AbortController() : null;
		var timer = controller ? w.setTimeout(function () { controller.abort(); }, 8000) : null;
		return fetch('/api/valuation-report-data', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ postcode: s.postcode, estimate: s.estimate }),
			signal: controller ? controller.signal : undefined
		}).then(function (res) {
			if (timer) w.clearTimeout(timer);
			if (!res.ok) throw new Error('bad status');
			return res.json();
		}).then(function (json) {
			return { comparables: Array.isArray(json.comparables) ? json.comparables : [], sdlt: json.sdlt || null };
		}).catch(function () {
			if (timer) w.clearTimeout(timer);
			return { comparables: [], sdlt: null };
		});
	}

	// Fires once per visit, as soon as a valuation is shown (step 3) --
	// deliberately NOT gated on reaching the step-4 contact form, since the
	// whole point is to capture a signal from visitors who see their
	// valuation but never give their name/email/phone. Uses sendBeacon so the
	// request survives the visitor closing the tab immediately afterwards
	// (a plain fetch() can be cancelled mid-flight by navigation; sendBeacon
	// is built for exactly this "fire and forget on page exit" case). All the
	// real work (resolving the postcode to addresses, notifying the business)
	// happens server-side in netlify/edge-functions/postcode-capture.js --
	// nothing here waits for or reads a response.
	var postcodeCaptured = false;
	function capturePostcodeIfAbandoned(s) {
		if (postcodeCaptured || !w.navigator || !w.navigator.sendBeacon) return;
		postcodeCaptured = true;
		var payload = JSON.stringify({
			postcode: s.postcode, type: s.type, bedrooms: s.bedrooms,
			condition: s.condition, situation: s.situation, estimate: s.estimate
		});
		w.navigator.sendBeacon('/api/postcode-capture', new Blob([payload], { type: 'application/json' }));
	}

	var FORM_ENDPOINT = 'https://formspree.io/f/mwvjqywq';
	var CONTACT = {
		phone: '020 7199 1698', phoneHref: '+442071991698',
		whatsapp: 'https://wa.me/447757137797', wechat: '07757137797'
	};

	// How long an accepted offer stays open before it needs re-confirming.
	var OFFER_EXPIRY_DAYS = 14;
	function formatUkDate(date) {
		return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
	}
	var DISCLAIMER_SHORT = 'Indicative only, not a contractual commitment. Not FCA regulated — please seek independent legal and financial advice.';
	var DISCLAIMER_FULL = [
		'This is an indicative cash offer based on the information you provided and is not a contractual commitment to buy. It is valid for ' + OFFER_EXPIRY_DAYS + ' days from the date shown above.',
		'The final figure is confirmed only after a free, no-obligation RICS-accredited survey of the property, and the sale becomes binding only once a formal contract is signed by both parties.',
		'Rapid House Buyer (a trading style of The LeadGenCo Ltd, company number 17274904) is not regulated by the Financial Conduct Authority. We strongly encourage you to seek independent legal and financial advice before accepting any offer.'
	];

	function downloadOfferPdf(s) {
		var J = w.jspdf && w.jspdf.jsPDF;
		if (!J) { w.alert('Sorry, the PDF generator didn\u2019t load. Please call or WhatsApp us and we\u2019ll send your offer summary directly.'); return; }
		var doc = new J({ unit: 'pt', format: 'a4' });
		var left = 56, width = 483, y = 64;

		doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.setTextColor('#0b5d6b');
		doc.text('Rapid House Buyer', left, y); y += 22;
		doc.setFontSize(13); doc.setTextColor('#122024');
		doc.text('Cash offer summary', left, y); y += 28;

		doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor('#4b5d61');
		doc.text('Issued ' + formatUkDate(new Date()) + '  \u00b7  Property: ' + (s.postcode || '') + ', ' + (s.type || ''), left, y); y += 28;

		function row(label, value, bold) {
			doc.setFont('helvetica', bold ? 'bold' : 'normal');
			doc.setTextColor(bold ? '#0b5d6b' : '#122024');
			doc.setFontSize(bold ? 13 : 11);
			doc.text(label, left, y);
			doc.text(value, left + width, y, { align: 'right' });
			y += bold ? 24 : 20;
		}
		doc.setDrawColor('#e3e9ea'); doc.line(left, y - 12, left + width, y - 12); y += 6;
		row('Estimated market value', money(s.estimate));
		row('Fees and costs you avoid (est.)', '~' + money(s.fees));
		doc.setDrawColor('#e3e9ea'); doc.line(left, y - 12, left + width, y - 12); y += 6;
		row('Our cash offer', money(s.offer), true);
		y += 12;

		doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.setTextColor('#1d0b05');
		doc.text('Valid until ' + formatUkDate(s.offerExpiryDate), left, y); y += 28;

		doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor('#4b5d61');
		DISCLAIMER_FULL.forEach(function (para) {
			var lines = doc.splitTextToSize(para, width);
			doc.text(lines, left, y);
			y += lines.length * 13 + 8;
		});

		y += 10;
		doc.setDrawColor('#e3e9ea'); doc.line(left, y, left + width, y); y += 20;
		doc.setFontSize(9); doc.setTextColor('#4b5d61');
		doc.text('30 St Mary Axe, London EC3A 8BF  \u00b7  ' + CONTACT.phone + '  \u00b7  enquiries@rapidhousebuyer.co.uk', left, y);

		doc.save('Rapid-House-Buyer-cash-offer-' + (s.postcode || '').replace(/\s+/g, '') + '.pdf');
	}

	var POSTCODE_RE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;
	var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

	var SITUATIONS = [
		{ id: 'repossession', label: 'Facing repossession' },
		{ id: 'debt', label: 'Dealing with debt' },
		{ id: 'probate', label: 'Inherited property (probate)' },
		{ id: 'divorce', label: 'Separating or divorcing' },
		{ id: 'relocation', label: 'Relocating' },
		{ id: 'landlords', label: 'Landlord selling up' },
		{ id: 'urgent-sale', label: 'Need to sell fast' },
		{ id: 'other', label: 'Something else' }
	];
	var TYPES = ['Detached house', 'Semi-detached house', 'Terraced house', 'Flat / Apartment', 'Bungalow', 'Maisonette'];
	var BEDROOMS = ['Studio', '1 bedroom', '2 bedrooms', '3 bedrooms', '4 bedrooms', '5+ bedrooms'];
	var BATHROOM_OPTIONS = ['1', '2', '3', '4', '5+'];
	var CONDITIONS = [
		'Exceptional — luxury finish',
		'High — recently renovated',
		'Average — well maintained',
		'Below average — some work needed',
		'Unmodernised — needs full refurbishment'
	];
	var CONSTRUCTION_DATES = ['Built before 1914', 'Built 1914–2000', 'Built after 2000'];
	var PARKING_OPTIONS = ['None', '1 space', '2 spaces', '3+ spaces'];
	var OUTDOOR_OPTIONS = ['None', 'Balcony or terrace', 'Garden', 'Large garden'];

	// Form-label -> PropertyData API value lookups (assets/concept-a/js/flow.js's
	// own GET-style local fallback formula below uses the form labels directly and
	// doesn't need these; only the real /api/valuation-estimate call does).
	var BEDROOM_TO_INT = { 'Studio': 0, '1 bedroom': 1, '2 bedrooms': 2, '3 bedrooms': 3, '4 bedrooms': 4, '5+ bedrooms': 5 };
	var BATHROOM_TO_INT = { '1': 1, '2': 2, '3': 3, '4': 4, '5+': 5 };
	var PARKING_TO_INT = { 'None': 0, '1 space': 1, '2 spaces': 2, '3+ spaces': 3 };
	var CONSTRUCTION_TO_API = { 'Built before 1914': 'pre_1914', 'Built 1914–2000': '1914_2000', 'Built after 2000': '2000_onwards' };
	var CONDITION_TO_FINISH = {
		'Exceptional — luxury finish': 'very_high',
		'High — recently renovated': 'high',
		'Average — well maintained': 'average',
		'Below average — some work needed': 'below_average',
		'Unmodernised — needs full refurbishment': 'unmodernised'
	};
	var OUTDOOR_TO_API = { 'None': 'none', 'Balcony or terrace': 'balcony_terrace', 'Garden': 'garden', 'Large garden': 'garden_very_large' };

	// PropertyData's property_type enum has no bungalow/maisonette option, so these
	// two map to the closest real type (most UK bungalows are detached; a
	// maisonette is a multi-level flat) rather than skip the real API entirely —
	// flagged to the visitor on the valuation-result screen (TYPE_APPROXIMATED).
	var TYPE_TO_API = {
		'Detached house': 'detached_house', 'Semi-detached house': 'semi-detached_house',
		'Terraced house': 'terraced_house', 'Flat / Apartment': 'flat',
		'Bungalow': 'detached_house', 'Maisonette': 'flat'
	};
	var TYPE_APPROXIMATED = { 'Bungalow': 'detached houses', 'Maisonette': 'flats' };

	function esc(s) {
		return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
			return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
		});
	}
	function options(list, placeholder) {
		var html = placeholder ? '<option value="">' + esc(placeholder) + '</option>' : '';
		list.forEach(function (v) { html += '<option value="' + esc(v) + '">' + esc(v) + '</option>'; });
		return html;
	}
	function track(event, extra) {
		w.rhbTrack ? w.rhbTrack(event, extra) : (function () {
			w.dataLayer = w.dataLayer || [];
			extra = extra || {}; extra.event = event; w.dataLayer.push(extra);
		})();
	}

	var params = new URLSearchParams(w.location.search);
	var state = {
		step: 1,
		postcode: (params.get('postcode') || '').trim().toUpperCase(),
		intent: params.get('intent') || 'cash-offer',
		type: '', bedrooms: '', condition: '', situation: '',
		estimate: 0, fees: 0, offer: 0,
		firstName: '', mobile: '', email: ''
	};
	if (POSTCODE_RE.test(state.postcode)) state.step = 2;

	function setProgress() {
		if (!progressBar) return;
		progressBar.style.width = Math.round((Math.min(state.step, 6) / 6) * 100) + '%';
	}

	function focusFirst() {
		var el = stage.querySelector('input, select, button');
		if (el) el.focus();
	}

	function submitLead(payload, subject) {
		var fd = new FormData();
		Object.keys(payload).forEach(function (k) { fd.append(k, payload[k] == null ? '' : payload[k]); });
		fd.append('_subject', subject);
		fd.append('source', 'Concept A — get-started.html');
		return fetch(FORM_ENDPOINT, { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
			.then(function (res) { return res.ok; })
			.catch(function () { return false; });
	}

	function render() {
		setProgress();
		if (state.step === 1) renderPostcodeStep();
		else if (state.step === 2) renderDetailsStep();
		else if (state.step === 3) renderValuationStep();
		else if (state.step === 4) renderContactStep();
		else if (state.step === 5) renderOfferStep();
		else if (state.step === 6) renderConfirmationStep();
		focusFirst();
	}

	/* ── Step 1: postcode fallback (normally arrives pre-filled from the homepage hero) ── */
	function renderPostcodeStep() {
		stage.innerHTML =
			'<p class="ca-eyebrow">Step 1 of 5</p>' +
			'<h1>What\u2019s your postcode?</h1>' +
			'<p class="ca-flow-help">We\u2019ll use recent sales nearby to work out a free estimate.</p>' +
			'<div class="ca-field"><label for="fp-postcode">Postcode</label>' +
			'<input type="text" id="fp-postcode" placeholder="e.g. SE1 9SG" autocomplete="postal-code">' +
			'<p class="ca-field-error" hidden></p></div>' +
			'<div class="ca-flow-actions"><button type="button" class="btn btn-primary btn-lg" data-next>Continue</button></div>';

		stage.querySelector('[data-next]').addEventListener('click', function () {
			var input = stage.querySelector('#fp-postcode');
			var errorEl = stage.querySelector('.ca-field-error');
			var val = input.value.trim();
			if (!POSTCODE_RE.test(val)) {
				errorEl.textContent = 'Please enter a valid UK postcode.';
				errorEl.hidden = false;
				input.setAttribute('aria-invalid', 'true');
				input.focus();
				return;
			}
			state.postcode = val.toUpperCase();
			track('postcode_submitted', { source_page: 'get-started' });
			state.step = 2;
			render();
		});
	}

	/* ── Step 2: property details + situation ──────────────────────────────── */
	function renderDetailsStep() {
		stage.innerHTML =
			'<p class="ca-eyebrow">Step 2 of 5 &middot; ' + esc(state.postcode) + '</p>' +
			'<h1>Tell us about your home</h1>' +
			'<div class="ca-field"><label for="d-type">Property type</label><select id="d-type">' + options(TYPES, 'Select type') + '</select></div>' +
			'<div class="ca-fields-2col">' +
			'<div class="ca-field"><label for="d-beds">Bedrooms</label><select id="d-beds">' + options(BEDROOMS, 'Select') + '</select></div>' +
			'<div class="ca-field"><label for="d-baths">Bathrooms</label><select id="d-baths">' + options(BATHROOM_OPTIONS, 'Select') + '</select></div>' +
			'</div>' +
			'<div class="ca-field"><label for="d-cond">Condition / finish</label><select id="d-cond">' + options(CONDITIONS, 'Select') + '</select></div>' +
			'<div class="ca-fields-2col">' +
			'<div class="ca-field"><label for="d-built">When was it built?</label><select id="d-built">' + options(CONSTRUCTION_DATES, 'Select') + '</select></div>' +
			'<div class="ca-field"><label for="d-area">Internal floor area (sq ft)</label><input type="number" id="d-area" min="300" step="1" placeholder="e.g. 850">' +
			'<p class="ca-bubble">Don\u2019t know the exact number? Don\u2019t worry \u2014 your best guess is perfectly fine.</p></div>' +
			'</div>' +
			'<div class="ca-fields-2col">' +
			'<div class="ca-field"><label for="d-parking">Off-street parking</label><select id="d-parking">' + options(PARKING_OPTIONS, 'Select') + '</select></div>' +
			'<div class="ca-field"><label for="d-outdoor">Outdoor space</label><select id="d-outdoor">' + options(OUTDOOR_OPTIONS, 'Select') + '</select></div>' +
			'</div>' +
			'<div class="ca-field"><label>What\u2019s prompting the sale? <span style="font-weight:500;color:var(--text-muted)">(optional)</span></label>' +
			'<div class="ca-pill-group" role="group" aria-label="Situation">' +
			SITUATIONS.map(function (s) { return '<button type="button" data-situation="' + s.id + '" aria-pressed="false">' + esc(s.label) + '</button>'; }).join('') +
			'</div></div>' +
			'<p class="ca-field-error" data-form-error hidden></p>' +
			'<div class="ca-flow-actions"><button type="button" class="btn btn-primary btn-lg" data-next>Show my valuation</button></div>';

		stage.querySelectorAll('[data-situation]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				var already = btn.getAttribute('aria-pressed') === 'true';
				stage.querySelectorAll('[data-situation]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
				btn.setAttribute('aria-pressed', already ? 'false' : 'true');
				state.situation = already ? '' : btn.getAttribute('data-situation');
			});
		});

		stage.querySelector('[data-next]').addEventListener('click', function () {
			var type = stage.querySelector('#d-type').value;
			var beds = stage.querySelector('#d-beds').value;
			var baths = stage.querySelector('#d-baths').value;
			var cond = stage.querySelector('#d-cond').value;
			var built = stage.querySelector('#d-built').value;
			var areaVal = stage.querySelector('#d-area').value;
			var parking = stage.querySelector('#d-parking').value;
			var outdoor = stage.querySelector('#d-outdoor').value;
			var area = parseInt(areaVal, 10);
			var errorEl = stage.querySelector('[data-form-error]');

			if (!type || !beds || !baths || !cond || !built || !parking || !outdoor) {
				errorEl.textContent = 'Please answer every question so we can give you an accurate estimate.';
				errorEl.hidden = false;
				return;
			}
			if (!areaVal || isNaN(area) || area < 300) {
				errorEl.textContent = 'Please enter the internal floor area in square feet (300 or more) \u2014 an approximate figure is fine.';
				errorEl.hidden = false;
				stage.querySelector('#d-area').focus();
				return;
			}
			errorEl.hidden = true;

			state.type = type; state.bedrooms = beds; state.bathrooms = baths;
			state.condition = cond; state.built = built; state.area = area;
			state.parking = parking; state.outdoor = outdoor;

			var btn = stage.querySelector('[data-next]');
			var orig = btn.textContent;
			btn.disabled = true; btn.textContent = 'Getting your valuation\u2026';

			fetchValuation(state).then(function (result) {
				state.estimate = result.estimate;
				state.estimateMargin = result.margin;
				state.estimateSource = result.source;
				state.fees = estimateFees(state.estimate);
				state.step = 3;
				render();
			}).catch(function () {
				btn.disabled = false; btn.textContent = orig;
				errorEl.textContent = 'Something went wrong getting your valuation. Please try again, or call us on ' + CONTACT.phone + '.';
				errorEl.hidden = false;
			});
		});
	}

	/* ── Step 3: valuation result (no contact details collected yet) ──────── */
	function renderValuationStep() {
		track('valuation_viewed', { source_page: 'get-started', postcode: state.postcode });
		capturePostcodeIfAbandoned(state);
		stage.innerHTML =
			'<p class="ca-eyebrow">Step 3 of 5 &middot; ' + esc(state.postcode) + '</p>' +
			'<h1>Your home is worth around</h1>' +
			'<p class="ca-value-figure">' + money(state.estimate) + '</p>' +
			(TYPE_APPROXIMATED[state.type] ? '<p class="ca-flow-help" style="margin-top:-.5rem">Based on comparable ' + esc(TYPE_APPROXIMATED[state.type]) + ' nearby \u2014 we don\u2019t yet have a model specific to ' + esc(state.type.toLowerCase()) + '.</p>' : '') +
			'<p>Based on recent sales near ' + esc(state.postcode) + '. Want to know what we\u2019d pay, today, in cash?</p>' +
			'<div class="ca-flow-actions">' +
			'<button type="button" class="btn btn-primary btn-lg" data-reveal-offer>Fancy finding out what we\u2019d offer you?</button>' +
			'<p class="ca-flow-help" style="text-align:center;margin:-.5rem 0 0">Takes 10 seconds. No obligation.</p>' +
			'<button type="button" class="link-muted" data-email-toggle style="margin:.4rem auto 0">Not now, email me my valuation</button>' +
			'</div>' +
			'<div data-email-wrap hidden style="margin-top:1.25rem;border-top:1px solid var(--border);padding-top:1.25rem">' +
			'<div class="ca-field"><label for="ev-email">Email address</label><input type="email" id="ev-email" autocomplete="email"></div>' +
			'<p class="ca-field-error" data-email-error hidden></p>' +
			'<button type="button" class="btn btn-outline btn-block" data-send-email>Email me my valuation</button>' +
			'</div>';

		stage.querySelector('[data-reveal-offer]').addEventListener('click', function () {
			state.step = 4;
			render();
		});
		stage.querySelector('[data-email-toggle]').addEventListener('click', function () {
			var wrap = stage.querySelector('[data-email-wrap]');
			wrap.hidden = !wrap.hidden;
			if (!wrap.hidden) wrap.querySelector('input').focus();
		});
		stage.querySelector('[data-send-email]').addEventListener('click', function () {
			var input = stage.querySelector('#ev-email');
			var errorEl = stage.querySelector('[data-email-error]');
			var val = input.value.trim();
			if (!EMAIL_RE.test(val)) {
				errorEl.textContent = 'Please enter a valid email address.';
				errorEl.hidden = false;
				input.focus();
				return;
			}
			var btn = stage.querySelector('[data-send-email]');
			btn.disabled = true; btn.textContent = 'Sending…';
			submitLead({
				postcode: state.postcode, type: state.type, bedrooms: state.bedrooms,
				condition: state.condition, situation: state.situation,
				estimate: state.estimate, email: val
			}, 'Valuation emailed — Rapid House Buyer (' + state.postcode + ')').then(function (ok) {
				var wrap = stage.querySelector('[data-email-wrap]');
				if (ok) {
					wrap.innerHTML = '<p style="color:var(--teal);font-weight:700;margin:0">Check your inbox — we\u2019ve sent your valuation to ' + esc(val) + '.</p>';
				} else {
					btn.disabled = false; btn.textContent = 'Email me my valuation';
					errorEl.textContent = 'Something went wrong. Please call us on ' + CONTACT.phone + ' instead.';
					errorEl.hidden = false;
				}
			});
		});
	}

	/* ── Step 4: contact details (collected before any offer figure is shown) ── */
	function renderContactStep() {
		stage.innerHTML =
			'<p class="ca-eyebrow">Step 4 of 5</p>' +
			'<h1>Where should we send your offer?</h1>' +
			'<p class="ca-flow-help">Your estimated value: <strong style="color:var(--teal)">' + money(state.estimate) + '</strong></p>' +
			'<div class="ca-field"><label for="c-name">First name</label><input type="text" id="c-name" autocomplete="given-name"></div>' +
			'<div class="ca-field"><label for="c-mobile">Mobile</label><input type="tel" id="c-mobile" autocomplete="tel" inputmode="tel"></div>' +
			'<div class="ca-field"><label for="c-email">Email</label><input type="email" id="c-email" autocomplete="email"></div>' +
			'<p class="ca-field-error" data-form-error hidden></p>' +
			'<div class="ca-flow-actions"><button type="button" class="btn btn-primary btn-lg" data-next>Send me my offer</button></div>';

		stage.querySelector('[data-next]').addEventListener('click', function () {
			var name = stage.querySelector('#c-name').value.trim();
			var mobile = stage.querySelector('#c-mobile').value.trim();
			var email = stage.querySelector('#c-email').value.trim();
			var errorEl = stage.querySelector('[data-form-error]');
			stage.querySelectorAll('[aria-invalid]').forEach(function (x) { x.removeAttribute('aria-invalid'); });
			var problems = [];
			if (!name) { problems.push('name'); stage.querySelector('#c-name').setAttribute('aria-invalid', 'true'); }
			if (mobile.replace(/\D/g, '').length < 10) { problems.push('mobile number'); stage.querySelector('#c-mobile').setAttribute('aria-invalid', 'true'); }
			if (!EMAIL_RE.test(email)) { problems.push('email'); stage.querySelector('#c-email').setAttribute('aria-invalid', 'true'); }
			if (problems.length) {
				errorEl.textContent = 'Please check your ' + problems.join(', ') + '.';
				errorEl.hidden = false;
				return;
			}
			state.firstName = name; state.mobile = mobile; state.email = email;
			state.offer = roundOfferDown(state.estimate * OFFER_PERCENT);
			submitLead({
				name: name, mobile: mobile, email: email, postcode: state.postcode,
				type: state.type, bedrooms: state.bedrooms, condition: state.condition,
				situation: state.situation, estimate: state.estimate, offer_shown_to_customer: money(state.offer)
			}, 'New cash offer enquiry — Rapid House Buyer (' + state.postcode + ')');
			track('offer_viewed', { source_page: 'get-started', postcode: state.postcode });
			state.step = 5;
			render();
		});
	}

	/* ── Step 5: instant cash offer ────────────────────────────────────────── */
	function renderOfferStep() {
		stage.innerHTML =
			'<p class="ca-eyebrow">Step 5 of 5</p>' +
			'<h1>Your guaranteed cash offer</h1>' +
			'<p class="ca-offer-figure">' + money(state.offer) + '</p>' +
			'<ul class="ca-breakdown">' +
			'<li><span class="label">Estimated market value</span><span>' + money(state.estimate) + '</span></li>' +
			'<li><span class="label">Fees and costs you avoid (est.)</span><span>~' + money(state.fees) + '</span></li>' +
			'<li class="total"><span class="label">Our cash offer</span><span>' + money(state.offer) + '</span></li>' +
			'</ul>' +
			'<p>Completion on a date you choose.</p>' +
			'<div class="ca-flow-actions">' +
			'<button type="button" class="btn btn-primary btn-lg" data-accept>Accept and book my survey</button>' +
			'<p class="ca-flow-help" style="text-align:center;margin:-.5rem 0 0">Not binding until you sign. Final figure confirmed after a free survey.</p>' +
			'<button type="button" class="btn btn-outline btn-lg" data-download-report>Download your Valuation Report (PDF)</button>' +
			'<button type="button" class="btn btn-outline btn-lg" data-talk>Talk it through with us first</button>' +
			'<a class="link-muted" style="text-align:center" href="/pages/auctions">Prefer to try auction? See how it works</a>' +
			'</div>' +
			'<p class="ca-honesty-line">Cash buyers typically pay 75–85% of market value. In return you get speed, certainty and no fees.</p>';

		stage.querySelector('[data-accept]').addEventListener('click', function () {
			state.offerExpiryDate = new Date(Date.now() + OFFER_EXPIRY_DAYS * 86400000);
			track('offer_accepted', { source_page: 'get-started', postcode: state.postcode, offer: state.offer });
			state.step = 6;
			render();
		});
		stage.querySelector('[data-talk]').addEventListener('click', function () {
			openCallbackPopup(true);
		});
		stage.querySelector('[data-download-report]').addEventListener('click', function () {
			var btn = stage.querySelector('[data-download-report]');
			var originalLabel = btn.textContent;
			btn.disabled = true; btn.textContent = 'Preparing your report\u2026';
			fetchReportData(state).then(function (reportData) {
				var ref = w.RHB_generateValuationReportPdf ? w.RHB_generateValuationReportPdf(state, reportData) : null;
				btn.disabled = false; btn.textContent = originalLabel;
				if (!ref) return;
				// Same real Formspree lead endpoint every other form on the site uses —
				// there is no HubSpot integration anywhere in this codebase (confirmed
				// across the whole project), so this cannot create an actual tagged
				// HubSpot contact/deal yet. The 'event' field below at least makes this
				// submission identifiable in the inbox until that integration exists.
				submitLead({
					name: state.firstName, mobile: state.mobile, email: state.email, postcode: state.postcode,
					estimate: money(state.estimate), offer: money(state.offer), event: 'valuation-report-download', reference: ref
				}, 'Valuation Report downloaded \u2014 Rapid House Buyer (' + state.postcode + ')');
				track('valuation_report_downloaded', { source_page: 'get-started', postcode: state.postcode, reference: ref });
			});
		});

		armOfferScreenTriggers();
	}

	/* ── Step 6: survey booking confirmation ───────────────────────────────── */
	function renderConfirmationStep() {
		var tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
		stage.innerHTML =
			'<p class="ca-eyebrow">Almost there</p>' +
			'<h1>Book your free survey</h1>' +
			'<p>We\u2019ll call to confirm within the hour.</p>' +
			'<div class="ca-note-box">Your cash offer of <strong>' + money(state.offer) + '</strong> is valid until <strong>' + formatUkDate(state.offerExpiryDate) + '</strong>. ' + DISCLAIMER_SHORT + '</div>' +
			'<div class="ca-field"><label for="s-date">Preferred survey date</label><input type="date" id="s-date" min="' + tomorrow + '"></div>' +
			'<div class="ca-field"><label for="s-time">Preferred time</label><select id="s-time">' +
			options(['Morning (9am\u201312pm)', 'Afternoon (12pm\u20134pm)', 'Evening (4pm\u20137pm)']) +
			'</select></div>' +
			'<p class="ca-field-error" data-form-error hidden></p>' +
			'<div class="ca-flow-actions">' +
			'<button type="button" class="btn btn-primary btn-lg" data-book>Confirm survey time</button>' +
			'<button type="button" class="btn btn-outline btn-lg" data-download-pdf>Download your offer summary (PDF)</button>' +
			'</div>';

		stage.querySelector('[data-download-pdf]').addEventListener('click', function () { downloadOfferPdf(state); });

		stage.querySelector('[data-book]').addEventListener('click', function () {
			var dateVal = stage.querySelector('#s-date').value;
			var timeVal = stage.querySelector('#s-time').value;
			var errorEl = stage.querySelector('[data-form-error]');
			if (!dateVal) {
				errorEl.textContent = 'Please choose a date for your survey.';
				errorEl.hidden = false;
				return;
			}
			var btn = stage.querySelector('[data-book]');
			btn.disabled = true; btn.textContent = 'Booking…';
			submitLead({
				name: state.firstName, mobile: state.mobile, email: state.email,
				postcode: state.postcode, estimate: state.estimate, offer_accepted: money(state.offer),
				survey_date: dateVal, survey_time: timeVal
			}, 'Survey booking confirmed — Rapid House Buyer (' + state.postcode + ')').then(function (ok) {
				if (ok) {
					track('survey_booked', { source_page: 'get-started', postcode: state.postcode });
					stage.innerHTML =
						'<p class="ca-eyebrow">Thank you</p>' +
						'<h1>Your survey is booked</h1>' +
						'<p>We\u2019ll call to confirm within the hour. In the meantime, you can reach us any time:</p>' +
						'<div class="ca-flow-actions">' +
						'<button type="button" class="btn btn-primary btn-lg" data-download-pdf>Download your offer summary (PDF)</button>' +
						'<a class="btn btn-outline btn-lg" href="tel:' + CONTACT.phoneHref + '" data-track="call_clicked">Call ' + CONTACT.phone + '</a>' +
						'<a class="btn btn-outline btn-lg" href="' + CONTACT.whatsapp + '" target="_blank" rel="noopener" data-track="whatsapp_clicked">WhatsApp us</a>' +
						'</div>' +
						'<p class="ca-honesty-line">Offer valid until ' + formatUkDate(state.offerExpiryDate) + '. ' + DISCLAIMER_SHORT + '</p>';
					stage.querySelector('[data-download-pdf]').addEventListener('click', function () { downloadOfferPdf(state); });
				} else {
					btn.disabled = false; btn.textContent = 'Confirm survey time';
					errorEl.textContent = 'Something went wrong. Please call us on ' + CONTACT.phone + ' to confirm instead.';
					errorEl.hidden = false;
				}
			});
		});
	}

	/* ── Call-back popup (offer screen only — section 5 of the Concept A brief) ── */
	var CB_KEY = 'rhb.ca.offer.callback.v1';
	var popup = d.getElementById('ca-callback-popup');
	var cbTriggersArmed = false;
	var lastFocused = null;

	function cbAlreadyOffered() {
		try { return sessionStorage.getItem(CB_KEY) === '1'; } catch (e) { return false; }
	}
	function cbMarkOffered() {
		try { sessionStorage.setItem(CB_KEY, '1'); } catch (e) {}
	}
	function ukNow() {
		var parts, hour = 12, weekday = 'Mon';
		try {
			parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: 'numeric', hour12: false, weekday: 'short' }).formatToParts(new Date());
			parts.forEach(function (p) { if (p.type === 'hour') hour = parseInt(p.value, 10); if (p.type === 'weekday') weekday = p.value; });
		} catch (e) {}
		return { hour: hour, weekday: weekday };
	}
	function isOpeningHours() {
		var t = ukNow();
		var weekdayOk = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(t.weekday) !== -1;
		return weekdayOk && t.hour >= 8 && t.hour < 20;
	}

	function openCallbackPopup(manual) {
		if (!popup) return;
		if (!manual && (cbAlreadyOffered() || state.step !== 5)) return;
		if (!popup.hidden) return;
		cbMarkOffered();
		lastFocused = d.activeElement;

		var intro = popup.querySelector('[data-cb-intro]');
		var whenWrap = popup.querySelector('[data-cb-when-wrap]');
		var timeWrap = popup.querySelector('[data-cb-time-wrap]');
		if (isOpeningHours()) {
			intro.textContent = 'A property specialist will call you within 5 minutes. No pressure, no hard sell.';
			whenWrap.hidden = false;
			timeWrap.hidden = true;
		} else {
			intro.textContent = 'We\u2019ll call you first thing tomorrow. No pressure, no hard sell.';
			whenWrap.hidden = true;
			timeWrap.hidden = false;
		}
		var mobileField = popup.querySelector('#cb-mobile');
		if (mobileField && state.mobile) mobileField.value = state.mobile;
		var nameField = popup.querySelector('#cb-name');
		if (nameField && state.firstName) nameField.value = state.firstName;

		popup.hidden = false;
		w.requestAnimationFrame(function () {
			popup.classList.add('is-visible');
			var first = popup.querySelector('input');
			if (first) w.setTimeout(function () { first.focus(); }, 200);
		});
	}
	function closeCallbackPopup() {
		if (!popup || popup.hidden) return;
		popup.classList.remove('is-visible');
		w.setTimeout(function () { popup.hidden = true; if (lastFocused) lastFocused.focus(); }, 200);
	}

	if (popup) {
		popup.querySelectorAll('[data-cb-close]').forEach(function (el) {
			el.addEventListener('click', closeCallbackPopup);
		});
		popup.addEventListener('keydown', function (e) {
			if (e.key === 'Escape') { closeCallbackPopup(); return; }
			if (e.key !== 'Tab') return;
			var focusable = popup.querySelectorAll('a[href], button:not([disabled]), input, select');
			if (!focusable.length) return;
			var first = focusable[0], last = focusable[focusable.length - 1];
			if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
			else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
		});

		popup.querySelectorAll('[data-when]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				popup.querySelectorAll('[data-when]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
				btn.setAttribute('aria-pressed', 'true');
			});
		});

		var cbForm = popup.querySelector('[data-cb-form]');
		cbForm.addEventListener('submit', function (e) {
			e.preventDefault();
			var name = popup.querySelector('#cb-name').value.trim();
			var mobile = popup.querySelector('#cb-mobile').value.trim();
			popup.querySelectorAll('[aria-invalid]').forEach(function (x) { x.removeAttribute('aria-invalid'); });
			var ok = true;
			if (!name) { ok = false; popup.querySelector('#cb-name').setAttribute('aria-invalid', 'true'); }
			if (mobile.replace(/\D/g, '').length < 10) { ok = false; popup.querySelector('#cb-mobile').setAttribute('aria-invalid', 'true'); }
			if (!ok) return;

			var whenBtn = popup.querySelector('[data-when][aria-pressed="true"]');
			var when = whenBtn ? whenBtn.getAttribute('data-when') : ('Tomorrow at ' + (popup.querySelector('#cb-time').value || 'a time to be confirmed'));

			var btn = cbForm.querySelector('[type="submit"]');
			var orig = btn.textContent;
			btn.disabled = true; btn.textContent = 'Sending…';

			submitLead({
				name: name, mobile: mobile, when: when, postcode: state.postcode,
				estimate: state.estimate, offer_shown_to_customer: state.offer ? money(state.offer) : ''
			}, 'Call-back request — Rapid House Buyer (' + when + ')').then(function (sent) {
				if (!sent) {
					btn.disabled = false; btn.textContent = orig;
					cbForm.insertAdjacentHTML('beforeend', '<p class="ca-field-error">We couldn\u2019t send that just now — please call us on ' + CONTACT.phone + '.</p>');
					return;
				}
				track('callback_requested', { source_page: 'get-started', when: when });
				var body = popup.querySelector('[data-cb-body]');
				body.innerHTML =
					'<h2>Got it, thanks' + (name ? ', ' + esc(name) : '') + '.</h2>' +
					'<p>A member of our team will call you ' + esc(when.toLowerCase()) + '.</p>' +
					'<button type="button" class="btn btn-primary btn-lg" data-cb-close>Close</button>';
				body.querySelector('[data-cb-close]').addEventListener('click', closeCallbackPopup);
			});
		});
	}

	function armOfferScreenTriggers() {
		if (cbTriggersArmed) return;
		cbTriggersArmed = true;
		var isTouch = w.matchMedia && w.matchMedia('(pointer: coarse)').matches;

		if (isTouch) {
			var idleTimer;
			var resetIdle = function () {
				w.clearTimeout(idleTimer);
				idleTimer = w.setTimeout(function () { openCallbackPopup(false); }, 45000);
			};
			['touchstart', 'scroll', 'click', 'input'].forEach(function (evt) {
				d.addEventListener(evt, resetIdle, { passive: true });
			});
			resetIdle();
		} else {
			d.addEventListener('mouseout', function (e) {
				if (!e.relatedTarget && !e.toElement && e.clientY <= 0) openCallbackPopup(false);
			});
		}
	}

	render();
})(window, document);
