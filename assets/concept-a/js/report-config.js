/* Rapid House Buyer — Valuation Report PDF cost-breakdown assumptions.
   Edit the numbers below to change what the report shows — nothing else in
   the report-generation code needs to change.

   ⚠️ EVERY NUMBER BELOW EXCEPT stampDutyLiveCalculated AND targetReturnPercent
   IS A ROUND, ILLUSTRATIVE PLACEHOLDER, not a researched or approved business
   figure. They were chosen only so a sample report can be generated and
   reviewed — they must be replaced with the business's own real assumptions
   (or confirmed as acceptable) before this report is shown to a real
   customer. Do not treat a placeholder value as safe to ship just because a
   sample PDF using it looks reasonable.

   How the numbers are used: every "Percent" field is a percentage of the
   property's estimated market value, applied once (not per year) unless
   described otherwise. "Flat" fields are a fixed £ amount, applied once.
   The two cost lines that depend on how long the property is held
   (holding costs, finance cost, and the target return itself) use
   assumedHoldPeriodMonths to scale from a monthly/annual rate. */
window.RHB_REPORT_CONFIG = {
	// Stamp Duty Land Tax: NOT a placeholder — calculated live for each report
	// from the real UK SDLT bands at investor/additional-property rates via
	// PropertyData's calculate-stamp-duty API (netlify/edge-functions/
	// valuation-report-data.js). Nothing to edit here.
	stampDutyLiveCalculated: true,

	// Solicitor/conveyancer fees, charged once for buying the property and
	// again for reselling it later — a flat fee each way (legal fees don't
	// scale much with property value in practice).
	legalFeesPerTransactionFlat: 1500,

	// Surveys, local authority/land registry searches, and similar due-
	// diligence costs incurred when buying.
	surveysAndSearchesFlat: 500,

	// Refurbishment/repairs to bring the property to a resaleable standard.
	// Explicitly the most variable line in the whole breakdown (brief new
	// vs. a full-gut renovation) — shown in the PDF with a "varies by
	// property condition" caveat regardless of this percentage.
	refurbishmentPercent: 5,

	// Council tax, buildings insurance, utilities and routine maintenance
	// while the property is held before resale, as a flat £ amount per month.
	holdingCostsPerMonthFlat: 300,

	// Annual cost of the capital tied up in the purchase (financing/
	// opportunity cost), as an annual percentage — scaled down to the actual
	// assumed hold period below, not charged in full regardless of hold time.
	financeCostAnnualPercent: 6,

	// Estate agent commission + marketing costs incurred when the property
	// is resold on the open market.
	agentAndMarketingFeesPercent: 1.5,

	// A buffer for market movement and unforeseen issues during the hold
	// period, as a percentage of value.
	riskBufferPercent: 3,

	// How many months the property is assumed to be held before resale —
	// drives holding costs, the finance cost, and the target return below.
	assumedHoldPeriodMonths: 6,

	// NOT a placeholder — given directly in the brief. The net annual return
	// the business targets on the capital it invests, expressed as a
	// percentage of the property's market value per year (scaled to
	// assumedHoldPeriodMonths the same way financeCostAnnualPercent is).
	targetReturnPercent: 8
};
