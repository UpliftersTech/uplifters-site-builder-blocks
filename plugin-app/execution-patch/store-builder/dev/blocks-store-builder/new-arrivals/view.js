/**
 * Frontend module for the New Arrivals block (Interactivity API).
 *
 * When the cards have wishlist hearts, this starts the wishlist, which shows
 * them and saves what they are clicked for.
 */

import { getElement, store } from '@wordpress/interactivity';
import { wishlistStore } from '@uplifters-site-builder-blocks/wishlist-store';

store('uplifters-site-builder-blocks/new-arrivals', {
	callbacks: {
		start() {
			const root = getElement().ref;

			if (root.querySelector('[data-uplifters-wishlist-toggle]')) {
				wishlistStore().start();
				wishlistStore().sync();
			}
		},
	},
});
