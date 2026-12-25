/**
 * Frontend module for the Recently Viewed block (Interactivity API).
 *
 * Reads the shopper's list of recently viewed products from localStorage
 * (written on single product pages by ProductRecentlyViewed's tracker),
 * leaves out the product of this page, asks the WooCommerce Store API for
 * the rest in that order and draws them in the shared product card
 * (store-product-card.js). Products the Store API no longer returns
 * (deleted or unpublished) leave the list. With nothing to show the block
 * stays hidden.
 */

import { getElement, store } from '@wordpress/interactivity';

import { renderStoreProductCard } from '../../api-requests/content-queries/store-product-card';
import { wishlistStore } from '@uplifters-site-builder-blocks/wishlist-store';

const PREFIX = 'uplifters-site-builder-blocks-recently-viewed';

// ProductRecentlyViewed::STORAGE_KEY and ::MAX_ITEMS.
const STORAGE_KEY = 'uplifters-site-builder-blocks-recently-viewed';
const MAX_ITEMS = 20;

function readList() {
	try {
		const list = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');

		return Array.from(new Set((Array.isArray(list) ? list : []).map(Number).filter((id) => id > 0))).slice(0, MAX_ITEMS);
	} catch {
		return [];
	}
}

function forget(ids) {
	try {
		const kept = readList().filter((id) => !ids.includes(id));

		window.localStorage.setItem(STORAGE_KEY, JSON.stringify(kept));
	} catch {
		// Storage switched off: nothing to tidy up.
	}
}

// One request for every block on the page that wants the same products.
const requests = new Map();

function fetchProducts(base, ids) {
	const key = ids.join(',');

	if (!requests.has(key)) {
		const url = new URL(`${base}products`, window.location.href);

		url.searchParams.set('include', key);
		url.searchParams.set('orderby', 'include');
		url.searchParams.set('per_page', String(ids.length));

		requests.set(
			key,
			fetch(url.toString(), { credentials: 'same-origin', headers: { Accept: 'application/json' } }).then((response) => {
				if (!response.ok) {
					throw new Error(`Store API ${response.status}`);
				}

				return response.json();
			})
		);
	}

	return requests.get(key);
}

async function createInstance(root) {
	const list = root.querySelector(`.${PREFIX}__list`);
	const base = root.dataset.storeApi || '';
	const exclude = Number(root.dataset.exclude) || 0;

	if (!list || !base) {
		return;
	}

	const number = Math.max(1, Number(root.dataset.number) || 4);

	const ids = readList()
		.filter((id) => id !== exclude)
		.slice(0, number);

	if (!ids.length) {
		return;
	}

	let labels = {};

	try {
		labels = JSON.parse(root.dataset.labels || '{}');
	} catch {
		labels = {};
	}

	let items = [];

	try {
		items = await fetchProducts(base, ids);
	} catch {
		return;
	}

	// Newest first, the list's own order, whatever order the answer has.
	items = (Array.isArray(items) ? items : [])
		.filter((item) => ids.includes(Number(item?.id)))
		.sort((a, b) => ids.indexOf(Number(a.id)) - ids.indexOf(Number(b.id)));

	const found = new Set(items.map((item) => Number(item?.id) || 0));
	const gone = ids.filter((id) => !found.has(id));

	if (gone.length) {
		forget(gone);
	}

	if (!items.length) {
		return;
	}

	const options = {
		labels,
		wishlist: root.dataset.wishlist === '1',
		ajax: root.dataset.ajax === '1',
		ratings: root.dataset.ratings === '1',
		placeholder: root.dataset.placeholder || '',
	};

	list.replaceChildren(...items.map((item) => renderStoreProductCard(item, PREFIX, options)));
	root.hidden = false;

	if (options.wishlist) {
		const wishlist = wishlistStore();

		wishlist.start();
		wishlist.sync();
	}
}

store('uplifters-site-builder-blocks/recently-viewed', {
	callbacks: {
		start() {
			createInstance(getElement().ref);
		},
	},
});
