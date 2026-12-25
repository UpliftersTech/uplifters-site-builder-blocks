/**
 * Frontend module for the Wishlist Button block (Interactivity API).
 *
 * The button is a wishlist toggle like the hearts on the product cards: the
 * wishlist store (wishlist-store.js) shows it, saves or removes the product
 * when it is pressed and keeps aria-pressed and its name in step. This adds
 * the short confirmation under it, "Saved to your wishlist." with a link to
 * the wishlist page, announced to screen readers.
 */

import { getElement, store } from '@wordpress/interactivity';

import { wishlistStore } from '@uplifters-site-builder-blocks/wishlist-store';

const P = 'uplifters-site-builder-blocks-wishlist-button__';

const CONFIRM_FOR = 4000;

function createInstance(root) {
	const button = root.querySelector(`.${P}toggle`);
	if (!button) {
		return;
	}

	const wishlist = wishlistStore();
	const confirm = root.querySelector(`.${P}confirm`);

	let labels = {};

	try {
		labels = JSON.parse(root.dataset.labels || '{}');
	} catch {
		labels = {};
	}

	const id = Number(button.dataset.productId) || 0;
	let pending = null;
	let timer = 0;

	function show(saved) {
		if (!confirm) {
			return;
		}

		window.clearTimeout(timer);
		confirm.replaceChildren(document.createTextNode(saved ? labels.saved : labels.removed));

		if (saved && root.dataset.pageUrl) {
			const link = document.createElement('a');
			link.href = root.dataset.pageUrl;
			link.textContent = labels.view || '';
			confirm.appendChild(link);
		}

		timer = window.setTimeout(() => confirm.replaceChildren(), CONFIRM_FOR);
	}

	if (root.dataset.confirm === '1') {
		// This button's click runs before the store's own (on the document),
		// so the state it had is known when the store reports the change.
		button.addEventListener('click', () => {
			pending = wishlist.has(id);
		});

		wishlist.subscribe(() => {
			if (pending !== null && wishlist.has(id) !== pending) {
				show(wishlist.has(id));
			}

			pending = null;
		});
	}

	wishlist.start();
}

store('uplifters-site-builder-blocks/wishlist-button', {
	callbacks: {
		start() {
			createInstance(getElement().ref);
		},
	},
});
