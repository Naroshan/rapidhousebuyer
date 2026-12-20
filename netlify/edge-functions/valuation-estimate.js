// Server-side proxy to PropertyData's get-sale-valuation API (propertydata.co.uk),
// so the real credit-metered API key never reaches the browser. Called by
// assets/concept-a/js/flow.js from get-started.html's property-details step.
//
// Request shape the real REST endpoint expects/returns is inferred from the live
// PropertyData MCP connector's observed behaviour during development (tested
// directly against real PropertyData accounts/credits) rather than a first-hand
// read of their REST docs page, which this environment's network policy could
// not reach. Verify against a real deployed call and adjust parseEstimate()
// below if PropertyData's actual response shape differs.
const ENDPOINT = "https://api.propertydata.co.uk/valuation-sale";

const PROPERTY_TYPES = ["flat", "detached_house", "terraced_house", "semi-detached_house"];
const CONSTRUCTION_DATES = ["pre_1914", "1914_2000", "2000_onwards"];
const FINISH_QUALITIES = ["very_high", "high", "average", "below_average", "unmodernised"];
const OUTDOOR_SPACES = ["none", "balcony_terrace", "garden", "garden_very_large"];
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
	if (!PROPERTY_TYPES.includes(body.property_type)) return "Invalid property_type.";
	if (!Number.isInteger(body.bedrooms) || body.bedrooms < 0 || body.bedrooms > 5) return "bedrooms must be 0-5.";
	if (!Number.isInteger(body.bathrooms) || body.bathrooms < 0 || body.bathrooms > 5) return "bathrooms must be 0-5.";
	if (!CONSTRUCTION_DATES.includes(body.construction_date)) return "Invalid construction_date.";
	if (!FINISH_QUALITIES.includes(body.finish_quality)) return "Invalid finish_quality.";
	if (typeof body.internal_area !== "number" || body.internal_area < 300) return "internal_area must be a number >= 300.";
	if (!Number.isInteger(body.off_street_parking) || body.off_street_parking < 0 || body.off_street_parking > 3) return "off_street_parking must be 0-3.";
	if (!OUTDOOR_SPACES.includes(body.outdoor_space)) return "Invalid outdoor_space.";
	return null;
}

// Normalizes PropertyData's response into {estimate, margin, confidence}.
// Tries the shape observed via the MCP connector first (result.estimate/...),
// then falls back to a flatter top-level shape in case the raw REST API differs.
function parseEstimate(json) {
	const r = json && json.result ? json.result : json;
	if (!r || typeof r.estimate !== "number") return null;
	return {
		estimate: r.estimate,
		margin: typeof r.margin === "number" ? r.margin : null,
		confidence: typeof r.confidence === "string" ? r.confidence : null,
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
		return new Response(JSON.stringify({ error: "Valuation service is not configured." }), {
			status: 503,
			headers: { "content-type": "application/json" },
		});
	}

	const params = new URLSearchParams({
		key: apiKey,
		postcode: body.postcode,
		property_type: body.property_type,
		bedrooms: String(body.bedrooms),
		bathrooms: String(body.bathrooms),
		construction_date: body.construction_date,
		finish_quality: body.finish_quality,
		internal_area: String(body.internal_area),
		off_street_parking: String(body.off_street_parking),
		outdoor_space: body.outdoor_space,
	});

	let upstream;
	try {
		upstream = await fetch(ENDPOINT + "?" + params.toString());
	} catch (e) {
		return new Response(JSON.stringify({ error: "Could not reach the valuation service." }), {
			status: 502,
			headers: { "content-type": "application/json" },
		});
	}

	let json;
	try {
		json = await upstream.json();
	} catch (e) {
		return new Response(JSON.stringify({ error: "Valuation service returned an unexpected response." }), {
			status: 502,
			headers: { "content-type": "application/json" },
		});
	}

	if (!upstream.ok || json.status === "error") {
		return new Response(JSON.stringify({ error: json.message || json.error || "Valuation lookup failed." }), {
			status: upstream.status >= 400 ? upstream.status : 502,
			headers: { "content-type": "application/json" },
		});
	}

	const result = parseEstimate(json);
	if (!result) {
		return new Response(JSON.stringify({ error: "Valuation service returned no estimate." }), {
			status: 502,
			headers: { "content-type": "application/json" },
		});
	}

	return new Response(JSON.stringify(result), {
		status: 200,
		headers: { "content-type": "application/json" },
	});
};

export const config = {
	path: "/api/valuation-estimate",
};
