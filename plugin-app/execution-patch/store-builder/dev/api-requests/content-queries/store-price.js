// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/store-price.js
//
// No imports on purpose: front-end scripts import this file directly, and
// anything it imported would ship with them.

/**
 * Render a Store API price using the currency metadata alongside it, so the
 * output matches the store's own currency settings.
 *
 * Works with any Store API money object that carries the currency_* fields
 * next to a `price` in minor units: a product's `prices`, or a cart total
 * passed as { ...cart.totals, price: value }.
 *
 * @param {Object} prices Store API money object.
 * @return {string} Display string, or '' when unavailable.
 */
export function formatStorePrice( prices ) {
	if ( ! prices || prices.price === undefined ) {
		return '';
	}

	const minorUnit = Number.isFinite( prices.currency_minor_unit )
		? prices.currency_minor_unit
		: 2;
	const value = Number( prices.price ) / Math.pow( 10, minorUnit );

	if ( ! Number.isFinite( value ) ) {
		return '';
	}

	const [ whole, fraction ] = value.toFixed( minorUnit ).split( '.' );
	const grouped = whole.replace(
		/\B(?=(\d{3})+(?!\d))/g,
		prices.currency_thousand_separator ?? ','
	);
	const decimals = fraction
		? ( prices.currency_decimal_separator ?? '.' ) + fraction
		: '';

	return (
		( prices.currency_prefix ?? '' ) +
		grouped +
		decimals +
		( prices.currency_suffix ?? '' )
	);
}
