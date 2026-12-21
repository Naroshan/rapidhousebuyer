/* Rapid House Buyer — "Valuation Report" PDF, generated client-side from the
   get-started.html valuation/offer flow's own state plus live comparable-
   sale and stamp-duty data fetched from /api/valuation-report-data.
   Vanilla ES5, no dependencies beyond jsPDF (already loaded by get-started.html
   for the existing offer-summary PDF) — matches the sitewide convention.

   Cost-breakdown assumptions live in report-config.js (window.RHB_REPORT_CONFIG),
   loaded before this file, so they can be edited in one place without
   touching this generation logic. */
(function (w, d) {
	'use strict';

	// Small, deliberately duplicated copies of flow.js's CONTACT/money/
	// formatUkDate — flow.js is a self-contained IIFE with nothing exported
	// on window, same reasoning rhb-valuation.js gives for its own
	// duplicated pricing tables. Keep in sync if those ever change.
	var CONTACT = {
		phone: '020 7199 1698', phoneHref: '+442071991698',
		whatsapp: 'https://wa.me/447757137797', wechat: '07757 137 797', wechatHref: '07757137797',
		email: 'enquiries@rapidhousebuyer.co.uk'
	};
	function money(n) { return '£' + Math.round(n).toLocaleString('en-GB'); }
	function formatUkDate(date) {
		return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
	}

	var TEAL = '#0b5d6b', TEXT = '#122024', MUTED = '#4b5d61', BORDER = '#e3e9ea', ORANGE = '#ff6a3d';

	function referenceNumber(postcode) {
		var d2 = new Date();
		var ymd = d2.getFullYear() + String(d2.getMonth() + 1).padStart(2, '0') + String(d2.getDate()).padStart(2, '0');
		var pc = (postcode || '').replace(/\s+/g, '').toUpperCase().slice(0, 4);
		var rand = Math.floor(1000 + Math.random() * 9000);
		return 'RHB-' + ymd + '-' + pc + '-' + rand;
	}

	// Cost breakdown, computed from the property's estimated market value and
	// window.RHB_REPORT_CONFIG. Every figure here is illustrative except SDLT
	// (a real, live-calculated figure passed in via reportData.sdlt) and the
	// target-return percentage (given directly in the brief) — see
	// report-config.js's own header comment before changing any of this.
	function buildCostBreakdown(estimate, sdlt) {
		var cfg = w.RHB_REPORT_CONFIG || {};
		var holdYears = (cfg.assumedHoldPeriodMonths || 6) / 12;
		var lines = [];

		lines.push({
			label: 'Stamp Duty Land Tax (investor rate)',
			amount: sdlt ? sdlt.amount : null,
			note: sdlt ? ('Effective rate ' + sdlt.effectiveRate + '%, calculated live for this property') : 'Not available for this property — estimated separately'
		});
		lines.push({
			label: 'Legal and conveyancing (purchase and resale)',
			amount: (cfg.legalFeesPerTransactionFlat || 0) * 2,
			note: 'Two transactions — buying now, reselling later'
		});
		lines.push({
			label: 'Surveys and searches',
			amount: cfg.surveysAndSearchesFlat || 0,
			note: null
		});
		lines.push({
			label: 'Refurbishment and repairs to resale standard',
			amount: estimate * ((cfg.refurbishmentPercent || 0) / 100),
			note: 'Illustrative estimate — varies by the property\u2019s actual condition'
		});
		lines.push({
			label: 'Holding costs (council tax, insurance, utilities, maintenance)',
			amount: (cfg.holdingCostsPerMonthFlat || 0) * (cfg.assumedHoldPeriodMonths || 6),
			note: 'Assumes a ' + (cfg.assumedHoldPeriodMonths || 6) + '-month hold before resale'
		});
		lines.push({
			label: 'Cost of finance on the capital we tie up',
			amount: estimate * ((cfg.financeCostAnnualPercent || 0) / 100) * holdYears,
			note: (cfg.financeCostAnnualPercent || 0) + '% a year, for the assumed hold period'
		});
		lines.push({
			label: 'Estate agent and marketing fees on resale',
			amount: estimate * ((cfg.agentAndMarketingFeesPercent || 0) / 100),
			note: null
		});
		lines.push({
			label: 'Risk buffer (market movement, unforeseen issues)',
			amount: estimate * ((cfg.riskBufferPercent || 0) / 100),
			note: null
		});
		lines.push({
			label: 'Our return (target ' + (cfg.targetReturnPercent || 0) + '% a year on capital invested)',
			amount: estimate * ((cfg.targetReturnPercent || 0) / 100) * holdYears,
			note: null
		});

		var total = lines.reduce(function (sum, l) { return sum + (l.amount || 0); }, 0);
		return { lines: lines, total: total };
	}

	/* ── Low-level jsPDF table helper (no autoTable plugin — this environment
	     can't verify a cdnjs URL for it, so tables are drawn manually to avoid
	     shipping an unverified new dependency) ──────────────────────────── */
	function Report(doc) {
		this.doc = doc;
		this.left = 48;
		this.width = 499;
		this.y = 56;
		this.page = 1;
	}
	Report.prototype.ensureSpace = function (needed) {
		if (this.y + needed > 780) {
			this.doc.addPage();
			this.page += 1;
			this.y = 56;
		}
	};
	Report.prototype.heading = function (text, size) {
		this.ensureSpace(30);
		this.doc.setFont('helvetica', 'bold');
		this.doc.setFontSize(size || 15);
		this.doc.setTextColor(TEAL);
		this.doc.text(text, this.left, this.y);
		this.y += (size || 15) + 10;
	};
	Report.prototype.paragraph = function (text, opts) {
		opts = opts || {};
		this.doc.setFont('helvetica', opts.bold ? 'bold' : 'normal');
		this.doc.setFontSize(opts.size || 10);
		this.doc.setTextColor(opts.color || TEXT);
		var lines = this.doc.splitTextToSize(text, this.width);
		this.ensureSpace(lines.length * 14 + 6);
		this.doc.text(lines, this.left, this.y);
		this.y += lines.length * 14 + (opts.gap != null ? opts.gap : 10);
	};
	Report.prototype.rule = function () {
		this.ensureSpace(14);
		this.doc.setDrawColor(BORDER);
		this.doc.line(this.left, this.y, this.left + this.width, this.y);
		this.y += 14;
	};
	Report.prototype.keyValueRow = function (label, value, bold) {
		this.ensureSpace(bold ? 24 : 20);
		this.doc.setFont('helvetica', bold ? 'bold' : 'normal');
		this.doc.setTextColor(bold ? TEAL : TEXT);
		this.doc.setFontSize(bold ? 13 : 10.5);
		this.doc.text(label, this.left, this.y);
		this.doc.text(value, this.left + this.width, this.y, { align: 'right' });
		this.y += bold ? 22 : 18;
	};
	// A simple multi-column table: fixed column widths, wrapping text,
	// re-draws its header row if it spills onto a new page.
	Report.prototype.table = function (headers, colWidths, rows) {
		var self = this;
		function drawHeaderRow() {
			self.ensureSpace(26);
			self.doc.setFillColor(TEAL);
			self.doc.rect(self.left, self.y - 11, self.width, 20, 'F');
			self.doc.setFont('helvetica', 'bold');
			self.doc.setFontSize(9);
			self.doc.setTextColor('#ffffff');
			var x = self.left + 6;
			headers.forEach(function (h, i) {
				self.doc.text(h, x, self.y + 2);
				x += colWidths[i];
			});
			self.y += 18;
		}
		drawHeaderRow();
		rows.forEach(function (cells, rowIndex) {
			self.doc.setFont('helvetica', 'normal');
			self.doc.setFontSize(9);
			self.doc.setTextColor(TEXT);
			var wrapped = cells.map(function (c, i) { return self.doc.splitTextToSize(String(c), colWidths[i] - 8); });
			var rowLines = Math.max.apply(null, wrapped.map(function (w2) { return w2.length; }));
			var rowHeight = rowLines * 12 + 8;
			if (self.y + rowHeight > 780) {
				self.doc.addPage();
				self.page += 1;
				self.y = 56;
				drawHeaderRow();
			}
			if (rowIndex % 2 === 1) {
				self.doc.setFillColor('#f4f8f8');
				self.doc.rect(self.left, self.y - 9, self.width, rowHeight, 'F');
			}
			var x = self.left + 6;
			wrapped.forEach(function (lines, i) {
				self.doc.text(lines, x, self.y);
				x += colWidths[i];
			});
			self.y += rowHeight;
		});
		this.y += 8;
	};

	/* ── The report itself ─────────────────────────────────────────────── */
	function buildValuationReportPdf(state, reportData) {
		var J = w.jspdf && w.jspdf.jsPDF;
		if (!J) {
			w.alert('Sorry, the PDF generator didn\u2019t load. Please call or WhatsApp us and we\u2019ll send your valuation report directly.');
			return null;
		}
		var doc = new J({ unit: 'pt', format: 'a4' });
		var r = new Report(doc);
		var estimate = state.estimate;
		var offer = state.offer;
		var ref = referenceNumber(state.postcode);
		var comparables = (reportData && reportData.comparables) || [];
		var sdlt = reportData ? reportData.sdlt : null;
		var cost = buildCostBreakdown(estimate, sdlt);

		// ── Header ──
		doc.setFont('helvetica', 'bold'); doc.setFontSize(20); doc.setTextColor(TEAL);
		doc.text('Rapid House Buyer', r.left, r.y); r.y += 22;
		doc.setFontSize(15); doc.setTextColor(TEXT);
		doc.text('Valuation Report', r.left, r.y); r.y += 22;
		doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(MUTED);
		doc.text('Property: ' + (state.postcode || '') + ', ' + (state.type || '') + (state.bedrooms ? ', ' + state.bedrooms : ''), r.left, r.y); r.y += 14;
		doc.text('Date issued: ' + formatUkDate(new Date()) + '   \u00b7   Reference: ' + ref, r.left, r.y); r.y += 20;
		r.rule();
		r.y += 6;

		// ── Estimated market value + basis ──
		r.heading('Estimated market value');
		r.keyValueRow('Estimated market value', money(estimate), true);
		r.paragraph(
			'Based on comparable sold prices nearby, typical \u00a3/sq ft for this type of property, bedroom count and local price trends.' +
			(state.condition ? (' Property condition: ' + state.condition + '.') : ''),
			{ size: 10, color: MUTED, gap: 14 }
		);

		if (comparables.length) {
			r.paragraph('Comparable sales nearby', { bold: true, size: 11, gap: 8 });
			r.table(
				['Address', 'Price', 'Date', 'Beds', 'Type'],
				[210, 80, 75, 40, 94],
				comparables.map(function (c) {
					return [c.address, money(c.price), c.date || '\u2014', c.bedrooms != null ? String(c.bedrooms) : '\u2014', c.type ? c.type.replace(/_/g, ' ') : '\u2014'];
				})
			);
		} else {
			r.paragraph('We didn\u2019t find enough comparable sales data for this immediate area to show individual examples \u2014 your estimate above is still based on the same local pricing model.', { size: 9.5, color: MUTED, gap: 14 });
		}

		// ── Cash offer ──
		r.y += 4;
		r.heading('Our cash offer');
		r.keyValueRow('Our guaranteed cash offer', money(offer), true);
		r.paragraph('That\u2019s ' + Math.round((offer / estimate) * 100) + '% of the estimated market value above.', { size: 10, color: MUTED, gap: 16 });

		// ── Why below market value ──
		doc.addPage(); r.page += 1; r.y = 56;
		r.heading('Why our offer is below market value');
		r.paragraph('We believe in being transparent. Here is exactly why a guaranteed cash offer sits below the open-market price.', { size: 10.5, gap: 16 });

		r.table(
			['Cost', 'Amount', 'Note'],
			[190, 75, 234],
			cost.lines.map(function (l) {
				return [l.label, l.amount != null ? money(l.amount) : '\u2014', l.note || ''];
			})
		);
		r.rule();
		r.keyValueRow('Market value minus these costs and our return', money(estimate - cost.total), false);
		r.keyValueRow('Our cash offer', money(offer), true);
		r.paragraph('These costs are illustrative, based on typical figures for a transaction like this \u2014 real costs vary by property, and the figure above is an approximation of, not an exact derivation of, your cash offer.', { size: 8.5, color: MUTED, gap: 18 });

		// ── What you get in return ──
		r.heading('What you get in return', 13);
		[
			'Speed \u2014 completion in days, not months',
			'Certainty \u2014 no chain, no fall-throughs',
			'No estate agent fees',
			'We pay your legal fees when you accept our cash offer',
			'No viewings',
			'Sell as-is \u2014 no need to fix anything up first'
		].forEach(function (line) {
			// A plain bullet, not a check mark (\u2713) -- jsPDF's standard
			// "helvetica" font uses WinAnsi encoding, which has no check-mark
			// glyph at all (confirmed by testing: it silently rendered as a
			// stray apostrophe instead). \u2022 is a real WinAnsi character.
			r.paragraph('\u2022  ' + line, { size: 10, gap: 6 });
		});
		r.y += 10;

		// ── Compare your options ──
		doc.addPage(); r.page += 1; r.y = 56;
		r.heading('Compare your options');
		r.table(
			['', 'Cash sale with us', 'Open-market sale'],
			[150, 175, 174],
			[
				['Time to sell', 'Days', 'Weeks to months, plus chain risk'],
				['Fees', 'None \u2014 we pay legal fees', 'Agent fees + your own legal fees'],
				['Fall-through risk', 'None once accepted', 'Common \u2014 chains can collapse'],
				['Net in hand', 'Known figure, today', 'Market value minus fees \u2014 if it completes']
			]
		);
		r.paragraph('Prefer full open-market value and can wait? Our in-house agents also run our \u201cList your property with us\u201d estate-agency route \u2014 ask us about it.', { size: 9.5, color: MUTED, gap: 18 });

		// ── Next steps ──
		r.heading('Next steps', 13);
		doc.setFillColor(ORANGE);
		r.ensureSpace(34);
		doc.roundedRect(r.left, r.y - 16, 180, 26, 4, 4, 'F');
		doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor('#1d0b05');
		doc.text('Accept my offer', r.left + 20, r.y);
		r.y += 36;
		r.paragraph('Visit rapidhousebuyer.co.uk/get-started.html to accept your offer, or request a call back \u2014 we\u2019re also reachable directly:', { size: 10, gap: 10 });
		r.paragraph('Phone / WhatsApp: ' + CONTACT.phone + '   \u00b7   WeChat: ' + CONTACT.wechat + '   \u00b7   ' + CONTACT.email, { size: 10, bold: true, gap: 20 });

		// ── Footer / disclaimer ──
		r.rule();
		r.paragraph(
			'This report is an indicative estimate for information only and is not a RICS valuation or formal survey. Costs are illustrative and may vary. The offer is subject to survey and legal checks.',
			{ size: 8, color: MUTED, gap: 8 }
		);
		r.paragraph('Rapid House Buyer is a trading style of The LeadGenCo Ltd. Companies House 17274904.', { size: 8, color: MUTED, gap: 0 });

		return { doc: doc, ref: ref };
	}

	w.RHB_generateValuationReportPdf = function (state, reportData) {
		var built = buildValuationReportPdf(state, reportData);
		if (!built) return null;
		built.doc.save('Rapid-House-Buyer-valuation-report-' + (state.postcode || '').replace(/\s+/g, '') + '.pdf');
		return built.ref;
	};

	// Exposed for testing without triggering a real file download.
	w.RHB_buildValuationReportPdfForTest = buildValuationReportPdf;
})(window, document);
