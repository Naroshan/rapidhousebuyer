/* Rapid House Buyer — "Concept A: Clear Street" homepage behaviour.
   Vanilla ES5, no dependencies — matches the sitewide convention. */
(function () {
	'use strict';

	/* ── Analytics helper, shared with flow.js ─────────────────── */
	window.rhbTrack = window.rhbTrack || function (event, data) {
		window.dataLayer = window.dataLayer || [];
		data = data || {};
		data.event = event;
		window.dataLayer.push(data);
	};

	/* Short page slug for source_page, matching the literal slugs every
	   page-specific script hardcodes (e.g. flow.js uses 'get-started',
	   listing.js uses 'list-your-property'). main.js loads on every page
	   sitewide, so unlike those single-page scripts it can't hardcode one
	   value — this derives the equivalent slug from the URL instead. */
	function currentPageSlug() {
		var path = window.location.pathname.replace(/^\/+|\/+$/g, '').replace(/\.html$/i, '');
		if (!path) return 'homepage';
		var parts = path.split('/');
		return parts[parts.length - 1];
	}

	var POSTCODE_RE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;

	document.addEventListener('DOMContentLoaded', function () {

		/* ── Footer year stamp ──────────────────────────────────── */
		document.querySelectorAll('[data-year]').forEach(function (el) {
			el.textContent = new Date().getFullYear();
		});

		/* ── Header scroll state ───────────────────────────────── */
		var header = document.querySelector('.ca-header');
		if (header) {
			var onScroll = function () {
				if (window.scrollY > 12) header.classList.add('is-scrolled');
				else header.classList.remove('is-scrolled');
			};
			window.addEventListener('scroll', onScroll, { passive: true });
			onScroll();
		}

		/* ── Hero tabs ──────────────────────────────────────────── */
		var TABS = {
			'cash-offer': { label: 'Get my free offer', link: false },
			'valuation':  { label: 'Get my free valuation', link: false },
			'list':       { label: 'Get my free listing appraisal', target: '/list-your-property.html' },
			'auction':    { label: 'See how auction works', link: '/pages/auctions.html' }
		};
		document.querySelectorAll('[data-ca-tabs]').forEach(function (group) {
			var tabs = group.querySelectorAll('.ca-tab');
			var form = document.getElementById(group.getAttribute('data-ca-tabs'));
			if (!form) return;
			var btn = form.querySelector('[data-submit-label]');
			var valuationLink = form.querySelector('[data-valuation-link]');
			var hiddenIntent = form.querySelector('input[name="intent"]');

			function select(tab) {
				tabs.forEach(function (t) { t.setAttribute('aria-selected', t === tab ? 'true' : 'false'); });
				var key = tab.getAttribute('data-tab');
				var cfg = TABS[key] || TABS['cash-offer'];
				form.setAttribute('data-intent', key);
				if (hiddenIntent) hiddenIntent.value = key;
				if (btn) btn.textContent = cfg.label;
				if (valuationLink) valuationLink.style.display = (key === 'cash-offer') ? '' : 'none';
			}

			tabs.forEach(function (tab) {
				tab.addEventListener('click', function () { select(tab); });
			});
		});

		/* ── Postcode validation + submit ──────────────────────── */
		document.querySelectorAll('[data-postcode-form]').forEach(function (form) {
			var input = form.querySelector('input[name="postcode"]');
			var errorEl = document.getElementById(form.id + '-error');

			function showError(msg) {
				if (errorEl) { errorEl.textContent = msg; errorEl.hidden = false; }
				if (input) input.setAttribute('aria-invalid', 'true');
			}
			function clearError() {
				if (errorEl) errorEl.hidden = true;
				if (input) input.removeAttribute('aria-invalid');
			}
			if (input) input.addEventListener('input', clearError);

			form.addEventListener('submit', function (e) {
				var intent = form.getAttribute('data-intent') || 'cash-offer';
				var cfg = TABS[intent] || TABS['cash-offer'];

				if (cfg.link) {
					e.preventDefault();
					window.location.href = cfg.link;
					return;
				}
				var val = (input && input.value || '').trim();
				if (!POSTCODE_RE.test(val)) {
					e.preventDefault();
					showError('Please enter a valid UK postcode, e.g. SE1 9SG.');
					if (input) input.focus();
					return;
				}
				clearError();
				rhbTrack('postcode_submitted', { source_page: currentPageSlug(), intent: intent });
				if (cfg.target) {
					e.preventDefault();
					window.location.href = cfg.target + '?postcode=' + encodeURIComponent(val.toUpperCase()) + '&intent=' + encodeURIComponent(intent);
					return;
				}
				/* otherwise let the form's native GET submission continue to get-started.html */
			});
		});

		/* ── Mobile slide-in menu ──────────────────────────────── */
		var menu = document.getElementById('ca-menu');
		var menuToggle = document.querySelector('.ca-menu-toggle');
		var lastFocused = null;
		function openMenu() {
			if (!menu) return;
			lastFocused = document.activeElement;
			menu.classList.add('is-open');
			menu.removeAttribute('hidden');
			var closeBtn = menu.querySelector('.ca-menu__close');
			if (closeBtn) closeBtn.focus();
			document.body.style.overflow = 'hidden';
		}
		function closeMenu() {
			if (!menu) return;
			menu.classList.remove('is-open');
			document.body.style.overflow = '';
			if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
			if (lastFocused) lastFocused.focus();
			window.setTimeout(function () {
				if (!menu.classList.contains('is-open')) menu.setAttribute('hidden', '');
			}, 260);
		}
		if (menuToggle) menuToggle.addEventListener('click', function () {
			openMenu();
			menuToggle.setAttribute('aria-expanded', 'true');
		});
		if (menu) {
			menu.querySelectorAll('.ca-menu__close, .ca-menu__backdrop').forEach(function (el) {
				el.addEventListener('click', closeMenu);
			});
			menu.addEventListener('keydown', function (e) {
				if (e.key === 'Escape') { closeMenu(); return; }
				if (e.key !== 'Tab') return;
				var focusable = menu.querySelectorAll('a[href], button:not([disabled])');
				if (!focusable.length) return;
				var first = focusable[0], last = focusable[focusable.length - 1];
				if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
				else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
			});
		}

		/* ── Cookie banner (same key/pattern as the rest of the site) ── */
		var cookieBanner = document.getElementById('ca-cookie-banner');
		if (cookieBanner) {
			if (!localStorage.getItem('rhb_consent')) {
				window.setTimeout(function () { cookieBanner.classList.add('visible'); }, 1800);
			}
			var accept = document.getElementById('ca-cookie-accept');
			var decline = document.getElementById('ca-cookie-decline');
			if (accept) accept.addEventListener('click', function () {
				localStorage.setItem('rhb_consent', 'all');
				cookieBanner.classList.remove('visible');
			});
			if (decline) decline.addEventListener('click', function () {
				localStorage.setItem('rhb_consent', 'essential');
				cookieBanner.classList.remove('visible');
			});
		}

		/* ── WeChat "tap to copy" — no deep-link scheme exists, so any
		   element with data-wechat-copy becomes a copy-to-clipboard
		   control. Delegated + self-contained (this page doesn't load
		   js/menu-toggle.js, which has the same handler for the other
		   template family). ─────────────────────────────────────── */
		function copyText(text) {
			if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
			return new Promise(function (resolve, reject) {
				try {
					var ta = document.createElement('textarea');
					ta.value = text;
					ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
					document.body.appendChild(ta);
					ta.focus(); ta.select();
					var ok = document.execCommand('copy');
					document.body.removeChild(ta);
					ok ? resolve() : reject();
				} catch (err) { reject(err); }
			});
		}
		document.addEventListener('click', function (e) {
			var btn = e.target.closest ? e.target.closest('[data-wechat-copy]') : null;
			if (!btn) return;
			e.preventDefault();
			var id = btn.getAttribute('data-wechat-copy') || '07757137797';
			rhbTrack('wechat_clicked', { source_page: currentPageSlug() });
			if (btn.dataset.copying) return;
			btn.dataset.copying = '1';
			var original = btn.hasAttribute('data-orig-label') ? btn.getAttribute('data-orig-label') : btn.textContent;
			if (!btn.hasAttribute('data-orig-label')) btn.setAttribute('data-orig-label', original);
			copyText(id).then(function () {
				btn.textContent = 'Copied!';
			}, function () {
				btn.textContent = 'Copy failed';
			}).then(function () {
				window.setTimeout(function () {
					btn.textContent = btn.getAttribute('data-orig-label');
					delete btn.dataset.copying;
				}, 1600);
			});
		});

		/* ── Call / WhatsApp click tracking (delegated) ────────── */
		document.addEventListener('click', function (e) {
			var el = e.target.closest ? e.target.closest('[data-track]') : null;
			if (!el) return;
			rhbTrack(el.getAttribute('data-track'), { source_page: currentPageSlug() });
		});

		/* ── Hero headline A/B test ─────────────────────────────
		   A: "Sell your home for cash, on your timeline"
		   B: "Know your cash price instantly"                ──── */
		var headline = document.querySelector('[data-hero-headline]');
		if (headline) {
			var variant = localStorage.getItem('rhb_hero_variant');
			if (variant !== 'A' && variant !== 'B') {
				variant = Math.random() < 0.5 ? 'A' : 'B';
				localStorage.setItem('rhb_hero_variant', variant);
			}
			if (variant === 'B') {
				var textB = headline.getAttribute('data-variant-b');
				if (textB) headline.textContent = textB;
			}
			rhbTrack('experiment_view', { experiment: 'hero_headline', variant: variant });
		}
	});
})();
