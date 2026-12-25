/**
 * Frontend module for the Product Catalog block (Interactivity API).
 *
 * The cards' add-to-cart buttons are WooCommerce's own (its add-to-cart
 * script adds simple products without a reload). When the cards have
 * wishlist hearts, this starts the wishlist (the wishlist store,
 * uplifters-site-builder-blocks/wishlist), which shows them and saves what
 * they are clicked for.
 */

import { getElement, store } from '@wordpress/interactivity';
import { wishlistStore } from '@uplifters-site-builder-blocks/wishlist-store';

store('uplifters-site-builder-blocks/product-catalog', {
	callbacks: {
		start() {
			if (getElement().ref.querySelector('[data-uplifters-wishlist-toggle]')) {
				wishlistStore().start();
			}
		},
	},
});
