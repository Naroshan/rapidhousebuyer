/* Rapid House Buyer — "List your property" page behaviour.
   Vanilla ES5, no dependencies. Loaded after main.js (header/menu/cookie/
   wechat-copy/rhbTrack already wired up there) and listing-config.js. */
(function (w, d) {
	'use strict';

	var FORM_ENDPOINT = 'https://formspree.io/f/mwvjqywq';
	var POSTCODE_RE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;
	var CONTACT = { phone: '020 7199 1698' };

	function track(event, extra) {
		w.rhbTrack ? w.rhbTrack(event, extra) : (function () {
			w.dataLayer = w.dataLayer || [];
			extra = extra || {}; extra.event = event; w.dataLayer.push(extra);
		})();
	}

	document.addEventListener('DOMContentLoaded', function () {

		/* ── Config-driven text (buyer count / fees / compliance) ───────── */
		var cfg = w.RHB_LISTING_CONFIG || {};
		function setConfigText(key, value, isPlaceholder) {
			document.querySelectorAll('[data-config="' + key + '"]').forEach(function (el) {
				el.textContent = value;
				if (!isPlaceholder) el.classList.remove('ca-compliance-placeholder');
			});
		}
		setConfigText('buyerCount', cfg.buyerCount ? (Number(cfg.buyerCount).toLocaleString('en-GB') + '+ registered buyers') : 'a growing network of registered buyers', false);
		if (cfg.agencyFeeText) setConfigText('agencyFeeText', cfg.agencyFeeText, false);
		if (cfg.auctionFeeText) setConfigText('auctionFeeText', cfg.auctionFeeText, false);
		if (cfg.redressScheme) setConfigText('redressScheme', cfg.redressScheme, false);
		if (cfg.redressMembershipNumber) setConfigText('redressMembershipNumber', cfg.redressMembershipNumber, false);
		if (cfg.amlRegistrationNumber) setConfigText('amlRegistrationNumber', cfg.amlRegistrationNumber, false);

		/* ── Hero postcode box: scrolls to and prefills the appraisal form ── */
		var heroForm = document.getElementById('listingHeroForm');
		if (heroForm) {
			heroForm.addEventListener('submit', function (e) {
				e.preventDefault();
				var input = document.getElementById('hero-listing-postcode');
				var errorEl = document.getElementById('listingHeroForm-error');
				var val = (input.value || '').trim();
				if (!POSTCODE_RE.test(val)) {
					errorEl.textContent = 'Please enter a valid UK postcode, e.g. SE1 9SG.';
					errorEl.hidden = false;
					input.focus();
					return;
				}
				errorEl.hidden = true;
				var addressField = document.getElementById('ap-address');
				if (addressField && !addressField.value) addressField.value = val.toUpperCase();
				track('postcode_submitted', { source_page: 'list-your-property' });
				document.getElementById('appraisal-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
				if (addressField) window.setTimeout(function () { addressField.focus(); }, 500);
			});
		}
		// Arriving from the homepage's "List with us" tab with ?postcode=XXX
		var qsPostcode = (new URLSearchParams(w.location.search)).get('postcode');
		if (qsPostcode) {
			var heroInput = document.getElementById('hero-listing-postcode');
			var addrField = document.getElementById('ap-address');
			if (heroInput) heroInput.value = qsPostcode.toUpperCase();
			if (addrField) addrField.value = qsPostcode.toUpperCase();
		}

		/* ── "Already listed with another agent?" toggle ────────────────── */
		var alreadyListed = '';
		document.querySelectorAll('[data-already-listed]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				document.querySelectorAll('[data-already-listed]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
				btn.setAttribute('aria-pressed', 'true');
				alreadyListed = btn.getAttribute('data-already-listed');
			});
		});

		/* ── Appraisal form submit ───────────────────────────────────────── */
		var appraisalForm = document.getElementById('appraisalForm');
		if (appraisalForm) {
			appraisalForm.addEventListener('submit', function (e) {
				e.preventDefault();
				var el = appraisalForm.elements;
				var errorEl = appraisalForm.querySelector('[data-form-error]');
				appraisalForm.querySelectorAll('[aria-invalid]').forEach(function (x) { x.removeAttribute('aria-invalid'); });

				var problems = [];
				if (!el.name.value.trim()) { problems.push('name'); el.name.setAttribute('aria-invalid', 'true'); }
				if (el.phone.value.replace(/\D/g, '').length < 10) { problems.push('phone'); el.phone.setAttribute('aria-invalid', 'true'); }
				if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.email.value.trim())) { problems.push('email'); el.email.setAttribute('aria-invalid', 'true'); }
				if (!el.address.value.trim()) { problems.push('address'); el.address.setAttribute('aria-invalid', 'true'); }
				if (problems.length) {
					errorEl.textContent = 'Please check your ' + problems.join(', ') + '.';
					errorEl.hidden = false;
					return;
				}
				errorEl.hidden = true;

				var btn = appraisalForm.querySelector('[type="submit"]');
				var orig = btn.textContent;
				btn.disabled = true; btn.textContent = 'Sending\u2026';

				var fd = new FormData(appraisalForm);
				fd.append('already_listed_elsewhere', alreadyListed || 'Not answered');
				fd.append('form_name', 'List your property');
				fd.append('_subject', 'New listing appraisal request — Rapid House Buyer (' + el.address.value.trim() + ')');
				fd.append('source', 'list-your-property.html');

				fetch(FORM_ENDPOINT, { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
					.then(function (res) { return res.ok; })
					.catch(function () { return false; })
					.then(function (sent) {
						if (!sent) {
							btn.disabled = false; btn.textContent = orig;
							errorEl.textContent = 'Something went wrong. Please call us on ' + CONTACT.phone + ' instead.';
							errorEl.hidden = false;
							return;
						}
						track('listing_appraisal_submitted', { source_page: 'list-your-property' });
						appraisalForm.innerHTML = '<p style="color:var(--teal);font-weight:700;font-size:1.1rem;text-align:center;margin:0">Thanks \u2014 we\u2019ve got your details and will be in touch shortly with your free appraisal.</p>';
					});
			});
		}

		/* ── Call-back popup (manual trigger only — no exit-intent/idle) ──── */
		var popup = document.getElementById('ca-callback-popup');
		var lastFocused = null;
		function openPopup() {
			if (!popup || !popup.hidden) return;
			lastFocused = document.activeElement;
			popup.hidden = false;
			w.requestAnimationFrame(function () {
				popup.classList.add('is-visible');
				var first = popup.querySelector('input');
				if (first) w.setTimeout(function () { first.focus(); }, 200);
			});
		}
		function closePopup() {
			if (!popup || popup.hidden) return;
			popup.classList.remove('is-visible');
			w.setTimeout(function () { popup.hidden = true; if (lastFocused) lastFocused.focus(); }, 200);
		}
		document.querySelectorAll('[data-callback-open]').forEach(function (el) {
			el.addEventListener('click', function (e) { e.preventDefault(); openPopup(); });
		});
		if (popup) {
			popup.querySelectorAll('[data-cb-close]').forEach(function (el) { el.addEventListener('click', closePopup); });
			popup.addEventListener('keydown', function (e) {
				if (e.key === 'Escape') { closePopup(); return; }
				if (e.key !== 'Tab') return;
				var focusable = popup.querySelectorAll('a[href], button:not([disabled]), input, select');
				if (!focusable.length) return;
				var first = focusable[0], last = focusable[focusable.length - 1];
				if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
				else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
			});
			popup.querySelectorAll('[data-when]').forEach(function (btn) {
				btn.addEventListener('click', function () {
					popup.querySelectorAll('[data-when]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
					btn.setAttribute('aria-pressed', 'true');
				});
			});
			var cbForm = popup.querySelector('[data-cb-form]');
			if (cbForm) cbForm.addEventListener('submit', function (e) {
				e.preventDefault();
				var name = popup.querySelector('#cb-name').value.trim();
				var mobile = popup.querySelector('#cb-mobile').value.trim();
				popup.querySelectorAll('[aria-invalid]').forEach(function (x) { x.removeAttribute('aria-invalid'); });
				var ok = true;
				if (!name) { ok = false; popup.querySelector('#cb-name').setAttribute('aria-invalid', 'true'); }
				if (mobile.replace(/\D/g, '').length < 10) { ok = false; popup.querySelector('#cb-mobile').setAttribute('aria-invalid', 'true'); }
				if (!ok) return;

				var whenBtn = popup.querySelector('[data-when][aria-pressed="true"]');
				var when = whenBtn ? whenBtn.getAttribute('data-when') : 'Now';
				var btn = cbForm.querySelector('[type="submit"]');
				var orig = btn.textContent;
				btn.disabled = true; btn.textContent = 'Sending\u2026';

				var fd = new FormData();
				fd.append('name', name); fd.append('mobile', mobile); fd.append('when', when);
				fd.append('form_name', 'List your property — call-back request');
				fd.append('_subject', 'Call-back request — Rapid House Buyer (' + when + ')');
				fd.append('source', 'list-your-property.html');

				fetch(FORM_ENDPOINT, { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
					.then(function (res) { return res.ok; })
					.catch(function () { return false; })
					.then(function (sent) {
						if (!sent) {
							btn.disabled = false; btn.textContent = orig;
							cbForm.insertAdjacentHTML('beforeend', '<p class="ca-field-error">We couldn\u2019t send that just now \u2014 please call us on ' + CONTACT.phone + '.</p>');
							return;
						}
						track('callback_requested', { source_page: 'list-your-property', when: when });
						var body = popup.querySelector('[data-cb-body]');
						body.innerHTML = '<h2>Got it, thanks' + (name ? ', ' + name.replace(/[<>&]/g, '') : '') + '.</h2>' +
							'<p>A member of our team will call you ' + when.toLowerCase() + '.</p>' +
							'<button type="button" class="btn btn-primary btn-lg" data-cb-close>Close</button>';
						body.querySelector('[data-cb-close]').addEventListener('click', closePopup);
					});
			});
		}
	});
})(window, document);
