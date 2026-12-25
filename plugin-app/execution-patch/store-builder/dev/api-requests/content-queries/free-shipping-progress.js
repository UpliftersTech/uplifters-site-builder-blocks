// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/free-shipping-progress.js
//
// Free shipping progress from Store API cart totals. No imports beyond the
// dependency-free price formatter: the Free Shipping Bar's front-end script imports
// this file directly.
//
// cartAmount() mirrors FreeShippingThreshold::cart_amount() in
// store-builder/backend/blocks-helper/cart-enhance/free-shipping-threshold.php,
// which in turn mirrors WC_Shipping_Free_Shipping::is_available().

import { formatStorePrice } from './store-price';

/**
 * The cart amount WooCommerce compares with the free shipping minimum, in
 * minor units.
 *
 * @param {Object}  totals            Store API cart totals.
 * @param {boolean} taxIncluded       Cart prices are shown with tax.
 * @param {boolean} subtractDiscounts Coupons count against the minimum.
 * @return {number} The amount.
 */
export function cartAmount( totals, taxIncluded, subtractDiscounts ) {
	if ( ! totals ) {
		return 0;
	}

	let amount = Number( totals.total_items ) + ( taxIncluded ? Number( totals.total_items_tax ) : 0 );

	if ( subtractDiscounts ) {
		amount -= Number( totals.total_discount ) || 0;

		if ( taxIncluded ) {
			amount -= Number( totals.total_discount_tax ) || 0;
		}
	}

	return Math.round( amount );
}

/**
 * Progress towards the minimum.
 *
 * @param {number} amountMinor    Cart amount, minor units.
 * @param {number} thresholdMinor Free shipping minimum, minor units.
 * @return {{remaining: number, percent: number, qualified: boolean}} What is left, how far along, and whether it is met.
 */
export function freeShippingProgress( amountMinor, thresholdMinor ) {
	const threshold = Math.max( 0, Number( thresholdMinor ) || 0 );
	if ( threshold === 0 ) {
		return { remaining: 0, percent: 0, qualified: false };
	}

	const amount = Math.max( 0, Number( amountMinor ) || 0 );

	return {
		remaining: Math.max( 0, threshold - amount ),
		percent: Math.min( 100, Math.round( ( amount / threshold ) * 1000 ) / 10 ),
		qualified: amount >= threshold,
	};
}

/**
 * Fill a message element: the text with its %s replaced by the remaining
 * amount in <strong>, built from text nodes so a custom message can never
 * inject markup.
 *
 * @param {Element} element     Where the message goes.
 * @param {string}  message     Message, %s marking the amount.
 * @param {string}  amount      Formatted amount.
 * @param {string}  amountClass Class for the <strong>.
 */
export function fillMessage( element, message, amount, amountClass ) {
	const [ before, ...rest ] = String( message || '' ).split( '%s' );

	element.replaceChildren( document.createTextNode( before ) );

	if ( rest.length ) {
		const strong = document.createElement( 'strong' );
		strong.className = amountClass;
		strong.textContent = amount;
		element.append( strong, document.createTextNode( rest.join( '%s' ) ) );
	}
}

/**
 * A minor-unit amount in the currency of a Store API money object.
 *
 * @param {number} minor    Amount in minor units.
 * @param {Object} currency Object carrying the currency_* fields.
 * @return {string} The amount with its currency.
 */
export function formatMinor( minor, currency ) {
	return formatStorePrice( { ...( currency || {} ), price: minor } );
}
