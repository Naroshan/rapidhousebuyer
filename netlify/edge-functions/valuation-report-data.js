// Server-side proxy to two more PropertyData endpoints (propertydata.co.uk),
// so the real credit-metered API key never reaches the browser. Called by
// assets/concept-a/js/flow.js when a visitor downloads their Valuation Report
// PDF on get-started.html's offer step (lazily, not on every valuation, to
// avoid spending PropertyData credits on visitors who never download it).
//
// Request/response shapes for both endpoints are INFERRED from the live
// PropertyData MCP connector's observed behaviour during development, the
// same way valuation-estimate.js's own endpoint was — this environment's
// network policy cannot reach PropertyData's REST docs or test a live call
// directly against api.propertydata.co.uk. Unlike valuation-estimate.js,
// these two paths/shapes have NOT been confirmed to work for this feature at
// all (valuation-estimate.js's shape was at least cross-checked against a
// real deployed valuation earlier in this project) — verify both calls
// against a real deployed request before relying on this in production, and
// adjust parseComparables()/parseSdlt() below if the real shapes differ.
const SOLD_PRICES_ENDPOINT = "https://api.propertydata.co.uk/sold-prices";
const STAMP_DUTY_ENDPOINT = "https://api.propertydata.co.uk/stamp-duty";

const POSTCODE_RE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;

function badRequest(message) {
	return new Response(JSON.stringify({ error: message }), {
		status: 400,
		headers: { "content-type": "application/json" },
	});
}

function validate(body) {
	if (!body || typeof body !== "object") return "Missing request body.";
	if (!POSTCODE_RE.test(String(body.postcode || "").trim())) return "Invalid postcode.";
	if (typeof body.estimate !== "number" || body.estimate < 1 || body.estimate > 10000000) {
		return "estimate must be a number between 1 and 10,000,000.";
	}
	return null;
}

// Picks the best 3-5 comparables from PropertyData's raw sold-price records:
// prefers ones closest in price to the subject's own estimate (a rough proxy
// for "similar enough to be a fair comparable" when bedroom/type data is
// patchy, which get-sold-prices' real-world responses often are), then caps
// at 5. Returns [] rather than throwing if raw_data is missing/empty, so the
// PDF can render an honest "not enough comparable sales data" note instead
// of failing outright.
function pickComparables(json, estimate) {
	const raw = json && json.data && Array.isArray(json.data.raw_data) ? json.data.raw_data : [];
	const withDelta = raw
		.filter((r) => typeof r.price === "number" && r.price > 0 && r.address)
		.map((r) => ({ ...r, delta: Math.abs(r.price - estimate) }))
		.sort((a, b) => a.delta - b.delta);
	return withDelta.slice(0, 5).map((r) => ({
		address: r.address,
		price: r.price,
		date: r.date || null,
		bedrooms: typeof r.bedrooms === "number" ? r.bedrooms : null,
		type: r.type || null,
	}));
}

// Normalizes PropertyData's stamp-duty response. Tries the shape observed via
// the MCP connector (transaction_tax_payable/effective_rate at the top level);
// falls back to a nested result.* shape in case the raw REST API differs, same
// defensive pattern as valuation-estimate.js's parseEstimate().
function parseSdlt(json) {
	const r = json && json.result ? json.result : json;
	if (!r || typeof r.transaction_tax_payable !== "number") return null;
	return {
		amount: r.transaction_tax_payable,
		effectiveRate: typeof r.effective_rate === "string" || typeof r.effective_rate === "number"
			? String(r.effective_rate)
			: null,
	};
}

export default async (request, context) => {
	if (request.method !== "POST") {
		return new Response(JSON.stringify({ error: "Method not allowed" }), {
			status: 405,
			headers: { "content-type": "application/json" },
		});
	}

	let body;
	try {
		body = await request.json();
	} catch (e) {
		return badRequest("Malformed JSON body.");
	}

	const problem = validate(body);
	if (problem) return badRequest(problem);

	const apiKey = Deno.env.get("PROPERTYDATA_API_KEY");
	if (!apiKey) {
		return new Response(JSON.stringify({ error: "Report data service is not configured." }), {
			status: 503,
			headers: { "content-type": "application/json" },
		});
	}

	const postcode = String(body.postcode).trim();
	const estimate = body.estimate;

	const soldPricesParams = new URLSearchParams({ key: apiKey, postcode });
	const stampDutyParams = new URLSearchParams({
		key: apiKey,
		value: String(Math.round(estimate)),
		mode: "investment",
		country: "england",
	});

	const [soldPricesResult, stampDutyResult] = await Promise.allSettled([
		fetch(SOLD_PRICES_ENDPOINT + "?" + soldPricesParams.toString()).then((r) => r.json()),
		fetch(STAMP_DUTY_ENDPOINT + "?" + stampDutyParams.toString()).then((r) => r.json()),
	]);

	// Each data source degrades independently rather than failing the whole
	// report — a visitor with no comparable-sales coverage for their postcode
	// should still get their SDLT figure and vice versa.
	const comparables = soldPricesResult.status === "fulfilled"
		? pickComparables(soldPricesResult.value, estimate)
		: [];
	const sdlt = stampDutyResult.status === "fulfilled" ? parseSdlt(stampDutyResult.value) : null;

	return new Response(JSON.stringify({ comparables, sdlt }), {
		status: 200,
		headers: { "content-type": "application/json" },
	});
};

export const config = {
	path: "/api/valuation-report-data",
};
