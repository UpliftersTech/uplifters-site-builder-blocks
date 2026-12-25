/**
 * Frontend module for the Product Carousel block (Interactivity API).
 *
 * The cards slide in the shared slider (the product slider module from
 * the shared product-slider script): arrows, dots, the arrow keys and
 * looping. When the cards have wishlist hearts, this also starts
 * the wishlist, which shows them (looping copies included) and saves what
 * they are clicked for.
 */

import { getElement, store } from '@wordpress/interactivity';
import { initProductSlider } from '@uplifters-site-builder-blocks/product-slider';
import { wishlistStore } from '@uplifters-site-builder-blocks/wishlist-store';

const PREFIX = 'uplifters-site-builder-blocks-product-carousel';

store('uplifters-site-builder-blocks/product-carousel', {
	callbacks: {
		start() {
			const root = getElement().ref;

			initProductSlider(root, PREFIX);

			// After the looping copies exist, so their hearts show too.
			if (root.querySelector('[data-uplifters-wishlist-toggle]')) {
				wishlistStore().start();
				wishlistStore().sync();
			}
		},
	},
});
