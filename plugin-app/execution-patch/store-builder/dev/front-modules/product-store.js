/**
 * uplifters-site-builder-blocks/product: what the shopper is choosing for a
 * product on this page.
 *
 * One entry per product id, under state.products: the variation chosen in its
 * Buy Box (the data Buy Box's render.php printed for it, see
 * ProductBuyBox::variations()) and the quantity there. Keyed by product id,
 * so the page's product and a product shown elsewhere on it never mix. Buy
 * Box writes; Single Product Gallery, Product Info and
 * Sale Countdown follow it, and so can the store module Pro (Sticky Add to Cart,
 * Quantity Discount Table) through the same namespace.
 *
 * Registered once as the script module @uplifters-site-builder-blocks/product-store
 * (FrontModules); blocks import it by that id. Each block's render.php
 * seeds its product's entry (FrontModules::seed_product()), so the entry
 * exists before anything reads it.
 */

import { store } from '@wordpress/interactivity';

export const PRODUCT_STORE = 'uplifters-site-builder-blocks/product';

const EMPTY = Object.freeze({ variationId: 0, variation: null, quantity: 1 });

const key = (productId) => String(Math.trunc(Number(productId)) || 0);

const { state, actions } = store(PRODUCT_STORE, {
	state: {
		products: {},
	},
	actions: {
		/**
		 * Remember the variation chosen for a product, or forget it (null).
		 *
		 * @param {number}  productId Parent product id.
		 * @param {?Object} variation Buy Box's data for the variation.
		 */
		choose(productId, variation) {
			const id = Number(variation?.id) || 0;
			const entry = actions.entry(productId);

			if (entry.variationId !== id) {
				entry.variation = id ? variation : null;
				entry.variationId = id;
			}
		},

		/**
		 * @param {number} productId Product id.
		 * @param {number} quantity  Quantity in Buy Box.
		 */
		setQuantity(productId, quantity) {
			const value = Number(quantity);
			const entry = actions.entry(productId);
			const next = Number.isFinite(value) && value > 0 ? value : 1;

			if (entry.quantity !== next) {
				entry.quantity = next;
			}
		},

		/**
		 * A product's entry, created on first use when no block seeded it.
		 *
		 * @param {number} productId Product id.
		 * @return {Object} The entry (reactive).
		 */
		entry(productId) {
			const id = key(productId);

			if (!state.products[id]) {
				state.products[id] = { ...EMPTY };
			}

			return state.products[id];
		},
	},
});

/**
 * A product's choice as it is now, for reading inside a callback: reading it
 * there makes the callback run again when the choice changes.
 *
 * @param {number} productId Product id.
 * @return {{variationId: number, variation: ?Object, quantity: number}} Choice.
 */
export const productChoice = (productId) => state.products[key(productId)] || EMPTY;

export const chooseVariation = (productId, variation) => actions.choose(productId, variation);

export const setChosenQuantity = (productId, quantity) => actions.setQuantity(productId, quantity);
