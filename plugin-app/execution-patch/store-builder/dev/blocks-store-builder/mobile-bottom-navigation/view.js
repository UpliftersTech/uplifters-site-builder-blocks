/**
 * Frontend module for the Mobile Bottom Navigation block (Interactivity API).
 *
 * - Registers the bar with the shared overlay store's bottom offset, so the
 *   page's bottom padding (--uplifters-site-builder-blocks-bottom-offset)
 *   follows its real height, safe area included, and other fixed bottom
 *   bars stack above it instead of covering it.
 * - Keeps the Cart item's count in step with the shared cart store.
 * - The Search item opens the page's Product Search overlay ("Icon +
 *   overlay" mode) when there is one; otherwise it goes to the product
 *   search page.
 * - The Cart item goes to the cart page, or opens the overlay its target
 *   names (set through the render-args filter) when one is on the page.
 */

import { getElement, store } from '@wordpress/interactivity';

import { cartStore } from '@uplifters-site-builder-blocks/cart-store';
import { overlayStore } from '@uplifters-site-builder-blocks/overlay-store';

const P = 'uplifters-site-builder-blocks-mobile-bottom-navigation__';
const SEARCH_OVERLAY = '.uplifters-site-builder-blocks-product-search[data-overlay]';

function createInstance(root) {
	const overlays = overlayStore();

	// The bar sits lowest of the fixed bottom bars.
	overlays.registerBottom(root.id || 'mobile-bottom-navigation', root, 0);

	let labels = {};

	try {
		labels = JSON.parse(root.dataset.labels || '{}');
	} catch {
		labels = {};
	}

	const cartLink = root.querySelector(`.${P}link.is-cart`);
	const badge = cartLink?.querySelector(`.${P}badge`);

	if (cartLink && badge) {
		const cartApi = cartStore();

		const update = (cart) => {
			if (!cart) {
				return;
			}

			const count = Number(cart.items_count) || 0;
			badge.dataset.count = String(count);
			badge.textContent = count.toLocaleString();
			cartLink.setAttribute('aria-label', String(labels[count === 1 ? 'cartOne' : 'cartMany'] || '').replace('%d', count));
		};

		cartApi.subscribe(update);
		update(cartApi.cart());
		cartApi.start();

		const target = cartLink.dataset.target || 'cart-page';

		if (target !== 'cart-page') {
			cartLink.addEventListener('click', (event) => {
				if (overlays.has(target)) {
					event.preventDefault();
					overlays.open(target, cartLink);
				}
			});
		}
	}

	root.querySelector(`.${P}link.is-search`)?.addEventListener('click', (event) => {
		const search = document.querySelector(SEARCH_OVERLAY);

		if (search && overlays.has(search.dataset.overlay)) {
			event.preventDefault();
			overlays.open(search.dataset.overlay, event.currentTarget);
		}
	});
}

store('uplifters-site-builder-blocks/mobile-bottom-navigation', {
	callbacks: {
		start() {
			createInstance(getElement().ref);
		},
	},
});
