/* Rapid House Buyer — "Register as a buyer" page behaviour.
   Vanilla ES5, no dependencies. Loaded after main.js (cookie banner,
   wechat-copy and rhbTrack are already wired up there). */
(function (w, d) {
	'use strict';

	var FORM_ENDPOINT = 'https://formspree.io/f/mwvjqywq';
	var CONTACT = { phone: '020 7199 1698' };

	function track(event, extra) {
		w.rhbTrack ? w.rhbTrack(event, extra) : (function () {
			w.dataLayer = w.dataLayer || [];
			extra = extra || {}; extra.event = event; w.dataLayer.push(extra);
		})();
	}

	document.addEventListener('DOMContentLoaded', function () {
		var form = document.getElementById('buyerForm');
		if (!form) return;

		/* ── Individual / company toggle ─────────────────────────────── */
		var buyerType = 'individual';
		var companyWrap = document.querySelector('[data-company-name-wrap]');
		document.querySelectorAll('[data-buyer-type]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				document.querySelectorAll('[data-buyer-type]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
				btn.setAttribute('aria-pressed', 'true');
				buyerType = btn.getAttribute('data-buyer-type');
				if (companyWrap) companyWrap.hidden = buyerType !== 'company';
			});
		});

		/* ── Property-type multi-select ──────────────────────────────── */
		var selectedTypes = [];
		document.querySelectorAll('[data-prop-type]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				var type = btn.getAttribute('data-prop-type');
				var pressed = btn.getAttribute('aria-pressed') === 'true';
				btn.setAttribute('aria-pressed', pressed ? 'false' : 'true');
				if (pressed) selectedTypes = selectedTypes.filter(function (t) { return t !== type; });
				else selectedTypes.push(type);
			});
		});

		/* ── Cash / mortgage toggle ───────────────────────────────────── */
		var funding = '';
		document.querySelectorAll('[data-funding]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				document.querySelectorAll('[data-funding]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
				btn.setAttribute('aria-pressed', 'true');
				funding = btn.getAttribute('data-funding');
			});
		});

		/* ── Submit ───────────────────────────────────────────────────── */
		form.addEventListener('submit', function (e) {
			e.preventDefault();
			var el = form.elements;
			var errorEl = form.querySelector('[data-form-error]');
			form.querySelectorAll('[aria-invalid]').forEach(function (x) { x.removeAttribute('aria-invalid'); });

			var problems = [];
			if (!el.name.value.trim()) { problems.push('name'); el.name.setAttribute('aria-invalid', 'true'); }
			if (el.phone.value.replace(/\D/g, '').length < 10) { problems.push('phone'); el.phone.setAttribute('aria-invalid', 'true'); }
			if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.email.value.trim())) { problems.push('email'); el.email.setAttribute('aria-invalid', 'true'); }
			if (buyerType === 'company' && !el.company_name.value.trim()) { problems.push('company name'); el.company_name.setAttribute('aria-invalid', 'true'); }
			if (!el.budget_range.value) { problems.push('budget range'); el.budget_range.setAttribute('aria-invalid', 'true'); }
			if (!el.areas.value.trim()) { problems.push('areas of interest'); el.areas.setAttribute('aria-invalid', 'true'); }
			if (!selectedTypes.length) problems.push('at least one property type');
			if (!funding) problems.push('how you\u2019re purchasing');

			if (problems.length) {
				errorEl.textContent = 'Please check: ' + problems.join(', ') + '.';
				errorEl.hidden = false;
				return;
			}
			errorEl.hidden = true;

			var btn = form.querySelector('[type="submit"]');
			var orig = btn.textContent;
			btn.disabled = true; btn.textContent = 'Sending\u2026';

			var fd = new FormData(form);
			fd.append('buyer_type', buyerType);
			fd.append('property_types', selectedTypes.join(', '));
			fd.append('funding', funding === 'cash' ? 'Cash buyer' : 'Mortgage / finance');
			fd.append('form_name', 'Register as a buyer');
			fd.append('_subject', 'New buyer registration — Rapid House Buyer (' + el.name.value.trim() + ')');
			fd.append('source', 'register-buyer.html');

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
					track('buyer_registered', { source_page: 'register-buyer' });
					form.innerHTML = '<p style="color:var(--teal);font-weight:700;font-size:1.1rem;text-align:center;margin:0">Thanks \u2014 you\u2019re registered. We\u2019ll be in touch as soon as a property pack matches your criteria.</p>';
				});
		});
	});
})(window, document);
