// Silent postcode capture for visitors who see a valuation but never submit
// the contact-details form (step 4 of get-started.html's flow) — built at the
// business's explicit request to identify properties for direct-mail
// follow-up, even without the visitor's name/email/phone.
//
// Called via navigator.sendBeacon() from assets/concept-a/js/flow.js as soon
// as a valuation is shown (step 3), so it's best-effort-delivered even if the
// visitor closes the tab immediately afterwards. Does everything server-side
// in one call — resolves the postcode to real residential addresses via
// PropertyData's get-uprns, then forwards the result to the business's
// existing Formspree inbox — rather than relying on the browser to still be
// present for a second round-trip.
//
// ⚠️ This resolves addresses and emails them to the business; it does NOT
// dispatch any physical mail. No mail-fulfilment service (e.g. Lob, PostGrid,
// a UK mailhouse API) is connected anywhere in this codebase — "auto issue a
// letter" still needs a real account/API key with one of those, the same way
// the Valuation Report's "email the PDF to the customer" need was flagged as
// needing a transactional-email provider this project doesn't have yet.
//
// ⚠️ Compliance note (not something this code can decide for you): the
// business has said it will establish its own lawful basis and privacy-notice
// disclosure for this use before it goes live — this function doesn't
// enforce or verify that. See the conversation this was built in for the
// concerns raised before building it.
//
// REST shape for get-uprns is inferred the same way as every other
// PropertyData integration here (observed via the MCP connector, not
// PropertyData's REST docs, which this environment's network policy can't
// reach) — verify against a real deployed call.
const UPRNS_ENDPOINT = "https://api.propertydata.co.uk/uprns";
const FORM_ENDPOINT = "https://formspree.io/f/mwvjqywq";

// Only the residential categories relevant to a cash-house-buyer business —
// deliberately excludes offices/retail/industrial/etc. Two calls (not one),
// since get-uprns' category filter only accepts a single value per call.
const RESIDENTIAL_CATEGORIES = ["houses", "flats"];

const POSTCODE_RE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;
const MAX_ADDRESSES = 50; // sanity cap — a "strict" postcode match is normally well under this

function badRequest(message) {
	return new Response(JSON.stringify({ error: message }), {
		status: 400,
		headers: { "content-type": "application/json" },
	});
}

async function fetchResidentialAddresses(apiKey, postcode) {
	const calls = RESIDENTIAL_CATEGORIES.map((category) => {
		const params = new URLSearchParams({
			key: apiKey, postcode, strict: "true", results: "200", category,
		});
		return fetch(UPRNS_ENDPOINT + "?" + params.toString()).then((r) => r.json()).catch(() => null);
	});
	const results = await Promise.all(calls);
	const seen = new Set();
	const addresses = [];
	for (const json of results) {
		const rows = json && Array.isArray(json.data) ? json.data : [];
		for (const row of rows) {
			if (!row.uprn || seen.has(row.uprn)) continue;
			seen.add(row.uprn);
			addresses.push({ uprn: row.uprn, address: row.address });
			if (addresses.length >= MAX_ADDRESSES) return addresses;
		}
	}
	return addresses;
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

	const postcode = String((body && body.postcode) || "").trim();
	if (!POSTCODE_RE.test(postcode)) return badRequest("Invalid postcode.");

	const apiKey = Deno.env.get("PROPERTYDATA_API_KEY");
	if (!apiKey) {
		return new Response(JSON.stringify({ error: "Postcode capture is not configured." }), {
			status: 503,
			headers: { "content-type": "application/json" },
		});
	}

	let addresses = [];
	try {
		addresses = await fetchResidentialAddresses(apiKey, postcode);
	} catch (e) {
		// Still forward the raw signal to Formspree even if address resolution
		// fails — a postcode with no resolved addresses is still useful to the
		// business as a record, and sendBeacon gives the browser no way to
		// retry, so this is the only chance to capture anything at all.
		addresses = [];
	}

	const addressList = addresses.length
		? addresses.map((a) => a.address).join("\n")
		: "(no residential addresses resolved for this postcode)";

	const fd = new FormData();
	fd.append("_subject", "Postcode capture, no consent given \u2014 " + postcode + " (" + addresses.length + " address" + (addresses.length === 1 ? "" : "es") + ")");
	fd.append("source", "Concept A \u2014 get-started.html (silent capture, valuation step)");
	fd.append("event", "postcode-capture-no-consent");
	fd.append("postcode", postcode);
	fd.append("property_type", String((body && body.type) || ""));
	fd.append("bedrooms", String((body && body.bedrooms) || ""));
	fd.append("condition", String((body && body.condition) || ""));
	fd.append("situation", String((body && body.situation) || ""));
	fd.append("estimate", String((body && body.estimate) || ""));
	fd.append("resolved_address_count", String(addresses.length));
	fd.append("resolved_addresses", addressList);

	try {
		await fetch(FORM_ENDPOINT, { method: "POST", body: fd, headers: { Accept: "application/json" } });
	} catch (e) {
		// Nothing more to do -- sendBeacon's caller never reads this response.
	}

	// sendBeacon ignores the response, but Deno edge functions must still return one.
	return new Response(null, { status: 204 });
};

export const config = {
	path: "/api/postcode-capture",
};
