/* Rapid House Buyer — "Auctions" page behaviour.
   Vanilla ES5, no dependencies. Loaded after main.js (header/menu/cookie/
   wechat-copy/rhbTrack already wired up there). */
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
		var form = document.getElementById('auctionEnquiryForm');
		if (!form) return;

		form.addEventListener('submit', function (e) {
			e.preventDefault();
			var el = form.elements;
			var errorEl = form.querySelector('[data-form-error]');
			form.querySelectorAll('[aria-invalid]').forEach(function (x) { x.removeAttribute('aria-invalid'); });

			var problems = [];
			if (!el.name.value.trim()) { problems.push('name'); el.name.setAttribute('aria-invalid', 'true'); }
			if (el.phone.value.replace(/\D/g, '').length < 10) { problems.push('phone'); el.phone.setAttribute('aria-invalid', 'true'); }
			if (!el.postcode.value.trim()) { problems.push('postcode'); el.postcode.setAttribute('aria-invalid', 'true'); }
			if (!el.gdpr.checked) problems.push('consent to being contacted');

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
			fd.append('form_name', 'Auctions enquiry');
			fd.append('_subject', 'New auction enquiry \u2014 Rapid House Buyer (' + el.name.value.trim() + ')');
			fd.append('source', 'pages/auctions.html');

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
					track('auction_enquiry_submitted', { source_page: 'auctions' });
					form.innerHTML = '<p style="color:var(--teal);font-weight:700;font-size:1.1rem;text-align:center;margin:0 0 .6em">Enquiry received \u2014 thank you.</p>' +
						'<p style="text-align:center;font-size:.9rem;color:var(--text-muted);margin:0">A consultant will contact you within <strong style="color:var(--teal)">2 hours</strong>. Call <a href="tel:+442071991698" style="color:var(--teal);font-weight:700">020 7199 1698</a> or <a href="https://wa.me/447757137797" target="_blank" rel="noopener" style="color:var(--teal);font-weight:700">WhatsApp us</a>, or add us on WeChat (07757 137 797).</p>';
				});
		});
	});
})(window, document);
