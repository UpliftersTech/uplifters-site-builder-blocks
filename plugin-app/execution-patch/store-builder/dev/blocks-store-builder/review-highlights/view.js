/**
 * Frontend module for the Review Highlights block (Interactivity API).
 *
 * In the Carousel layout the reviews slide in the shared slider (the product
 * slider module, @uplifters-site-builder-blocks/product-slider): arrows,
 * dots, the arrow keys, looping and, when the block plays by itself,
 * autoplay with its pause button. The Grid layout needs no script.
 */

import { getElement, store } from '@wordpress/interactivity';
import { initProductSlider } from '@uplifters-site-builder-blocks/product-slider';

const PREFIX = 'uplifters-site-builder-blocks-review-highlights';

store('uplifters-site-builder-blocks/review-highlights', {
	callbacks: {
		start() {
			const root = getElement().ref;

			if (root.classList.contains('is-carousel')) {
				initProductSlider(root, PREFIX);
			}
		},
	},
});
