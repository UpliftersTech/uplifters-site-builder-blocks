/**
 * Frontend module for the Wishlist Counter block (Interactivity API).
 *
 * The count comes from the shared wishlist store (the shopper's browser for
 * guests, their account for customers), so it changes the moment a product
 * is added or taken off anywhere on the page, or in another tab. The link's
 * accessible name follows it.
 */

import { getElement, store } from '@wordpress/interactivity';

import { wishlistStore } from '@uplifters-site-builder-blocks/wishlist-store';

const P = 'uplifters-site-builder-blocks-wishlist-counter__';

function createInstance(root) {
	const link = root.querySelector(`.${P}link`);
	const badge = root.querySelector(`.${P}badge`);

	if (!link || !badge) {
		return;
	}

	let labels = {};

	try {
		labels = JSON.parse(root.dataset.labels || '{}');
	} catch {
		labels = {};
	}

	const wishlist = wishlistStore();

	function update() {
		const count = wishlist.ids().length;

		badge.dataset.count = String(count);
		badge.textContent = badge.classList.contains('is-dot') ? '' : count.toLocaleString();
		link.setAttribute('aria-label', String(labels[count === 1 ? 'one' : 'many'] || '').replace('%d', count));
	}

	wishlist.subscribe(update);
	wishlist.start();
	update();
}

store('uplifters-site-builder-blocks/wishlist-counter', {
	callbacks: {
		start() {
			createInstance(getElement().ref);
		},
	},
});
