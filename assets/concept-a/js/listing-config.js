/* Rapid House Buyer — "List your property" config.
   Every value here is null until the business supplies a real figure — nothing
   on list-your-property.html hard-codes a buyer count, fee or registration
   number. Fill in whichever of these you have and the page will show the real
   value in place of the honest fallback copy; leave any as null and the page
   keeps the neutral, true-either-way wording instead of guessing.

   redressScheme / redressMembershipNumber / amlRegistrationNumber are shown
   as an obvious "[to be confirmed]"-style placeholder until filled in,
   deliberately NOT softened into vaguer-but-still-asserted copy, since these
   are real regulatory facts this file can't respectably guess at. Do not
   treat this page as ready to go live publicly until those three are real. */
window.RHB_LISTING_CONFIG = {
	// e.g. 4500 -> "4,500+ registered buyers". Leave null for neutral copy.
	buyerCount: null,

	// Pick ONE: either a flat override string (shown verbatim), or leave both
	// null for the page's own honest fallback ("fees confirmed clearly before
	// you commit, no hidden charges").
	agencyFeeText: null, // e.g. "1.2% + VAT, no sale no fee"

	// Same pattern for auction fees, shown in the comparison table.
	auctionFeeText: null, // e.g. "Buyer's premium only, no upfront cost to you"

	// Regulatory — see the note above. Leave null until these are genuinely true.
	redressScheme: null, // "The Property Ombudsman" or "Property Redress Scheme"
	redressMembershipNumber: null,
	amlRegistrationNumber: null
};
