/**
 * Frontend module for the Best Sellers block (Interactivity API).
 *
 * In the Carousel layout the cards slide in the Product Carousel's slider
 * (the product slider module, @uplifters-site-builder-blocks/product-slider).
 * When the cards have wishlist hearts, this also starts the wishlist, which
 * shows them (looping copies included) and saves what they are clicked for.
 */

import { getElement, store } from '@wordpress/interactivity';
import { initProductSlider } from '@uplifters-site-builder-blocks/product-slider';
import { wishlistStore } from '@uplifters-site-builder-blocks/wishlist-store';

const PREFIX = 'uplifters-site-builder-blocks-best-sellers';

store('uplifters-site-builder-blocks/best-sellers', {
	callbacks: {
		start() {
			const root = getElement().ref;

			if (root.classList.contains('is-layout-carousel')) {
				initProductSlider(root, PREFIX);
			}

			// After the looping copies exist, so their hearts show too.
			if (root.querySelector('[data-uplifters-wishlist-toggle]')) {
				wishlistStore().start();
				wishlistStore().sync();
			}
		},
	},
});
