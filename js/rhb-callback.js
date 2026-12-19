/*
  Rapid House Buyer — instant call-back popup (get-started.html)
  Offered once per browser session, triggered by whichever comes first:
  20 seconds of visitor idle time, exit intent (mouse leaving toward the
  browser chrome), or either of those while the visitor is still mid-wizard
  (hasn't reached the final contact-details/done step) — i.e. "abandoning
  the form halfway through". A permanent link above the wizard offers the
  same option any time, bypassing the once-per-session rule since that's
  an explicit request, not an interruption.
*/
(function (w, d) {
	'use strict';

	var SHOWN_KEY = 'rhb.callback.offered.v1';
	var IDLE_MS = 20000;

	function alreadyOffered() {
		try { return sessionStorage.getItem(SHOWN_KEY) === '1'; } catch (e) { return false; }
	}
	function markOffered() {
		try { sessionStorage.setItem(SHOWN_KEY, '1'); } catch (e) {}
	}

	var popup = d.getElementById('rhb-callback-popup');
	if (!popup) return;

	function isOpen() { return !popup.hidden; }

	/* Mirrors the open/close sequence rhb-site.js already uses for the homepage's
	   #flowModal (same CSS, same transition), so this popup animates in/out the
	   same way rather than just appearing abruptly. */
	function openPopup() {
		if (alreadyOffered() || isOpen()) return;
		markOffered();
		popup.hidden = false;
		d.body.classList.add('flow-modal-open');
		w.requestAnimationFrame(function () {
			popup.classList.add('is-visible');
			var first = popup.querySelector('input,select');
			if (first) w.setTimeout(function () { first.focus(); }, 250);
		});
	}
	function closePopup() {
		if (!isOpen()) return;
		popup.classList.remove('is-visible');
		d.body.classList.remove('flow-modal-open');
		w.setTimeout(function () { popup.hidden = true; }, 250);
	}

	Array.prototype.slice.call(popup.querySelectorAll('[data-callback-close]')).forEach(function (el) {
		el.addEventListener('click', function (e) { e.preventDefault(); closePopup(); });
	});
	d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) closePopup(); });

	/* Permanent link(s) — always work, regardless of the once-per-session rule */
	Array.prototype.slice.call(d.querySelectorAll('[data-callback-open]')).forEach(function (el) {
		el.addEventListener('click', function (e) {
			e.preventDefault();
			markOffered();
			if (isOpen()) return;
			popup.hidden = false;
			d.body.classList.add('flow-modal-open');
			w.requestAnimationFrame(function () { popup.classList.add('is-visible'); });
		});
	});

	/* Idle timer — any interaction resets the clock */
	var idleTimer;
	function resetIdle() {
		w.clearTimeout(idleTimer);
		if (!alreadyOffered()) idleTimer = w.setTimeout(openPopup, IDLE_MS);
	}
	['mousemove', 'keydown', 'scroll', 'touchstart', 'click'].forEach(function (evt) {
		d.addEventListener(evt, resetIdle, { passive: true });
	});
	resetIdle();

	/* Exit intent — the pointer leaving via the top of the viewport (desktop only;
	   there's no equivalent signal on touch devices, where the idle timer and the
	   permanent link are the relevant triggers instead) */
	d.addEventListener('mouseout', function (e) {
		if (!e.relatedTarget && !e.toElement && e.clientY <= 0) openPopup();
	});

	/* Form submit */
	var form = popup.querySelector('[data-callback-form]');
	if (!form) return;

	/* User-facing strings come from data-i18n-* attributes on the popup itself,
	   with English defaults, so the one script serves both the English page and
	   the Chinese ones (which set these attributes to translated text) without
	   needing a separate copy of this file per language. */
	function t(name, fallback) {
		return popup.getAttribute('data-i18n-' + name) || fallback;
	}
	var WHEN_LABEL = {
		ASAP: t('when-asap', 'as soon as possible'),
		Morning: t('when-morning', 'this morning'),
		Afternoon: t('when-afternoon', 'this afternoon'),
		Evening: t('when-evening', 'this evening')
	};

	form.addEventListener('submit', function (e) {
		e.preventDefault();
		var el = form.elements;

		Array.prototype.slice.call(form.querySelectorAll('[aria-invalid]')).forEach(function (x) { x.removeAttribute('aria-invalid'); });
		var ok = true;
		if (!el.name.value.trim()) { ok = false; el.name.setAttribute('aria-invalid', 'true'); }
		if (el.phone.value.replace(/\D/g, '').length < 10) { ok = false; el.phone.setAttribute('aria-invalid', 'true'); }
		if (!ok) { (el.name.hasAttribute('aria-invalid') ? el.name : el.phone).focus(); return; }

		var btn = form.querySelector('[type="submit"]');
		var orig = btn ? btn.textContent : '';
		if (btn) { btn.disabled = true; btn.textContent = t('sending', 'Sending…'); }

		var fd = new FormData(form);
		fd.append('_subject', 'Call-back request — Rapid House Buyer (' + el.when.value + ')');
		fd.append('source', 'Instant call-back popup');

		fetch(form.getAttribute('action'), { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
			.then(function (res) { return res.ok; })
			.catch(function () { return false; })
			.then(function (sent) {
				if (!sent) {
					if (btn) { btn.disabled = false; btn.textContent = orig; }
					form.insertAdjacentHTML('beforeend', '<p class="field-error">' + t('error', 'We couldn\u2019t send that just now. Please call us instead.') + '</p>');
					return;
				}
				w.dataLayer = w.dataLayer || [];
				w.dataLayer.push({ event: 'callback_request' });
				var body = popup.querySelector('[data-callback-body]');
				if (body) {
					var when = WHEN_LABEL[el.when.value] || t('when-fallback', 'soon');
					var bodyTpl = t('thanks-body', 'A member of our team will call you {when}.');
					body.innerHTML = '<p class="eyebrow">' + t('thanks-eyebrow', 'Thanks') + '</p>' +
						'<h2 style="font-weight:700;font-size:1.3rem;line-height:1.3;color:#18181b;margin:0 0 .5em;">' + t('thanks-title', 'Got it.') + '</h2>' +
						'<p style="color:#4b5563;line-height:1.7;margin:0 0 1.5em;font-size:.95rem;">' + bodyTpl.replace('{when}', when) + '</p>' +
						'<button type="button" class="btn btn-primary btn-lg" data-callback-close>' + t('close', 'Close') + '</button>';
					var closeBtn = body.querySelector('[data-callback-close]');
					if (closeBtn) closeBtn.addEventListener('click', closePopup);
				}
			});
	});
})(window, document);
