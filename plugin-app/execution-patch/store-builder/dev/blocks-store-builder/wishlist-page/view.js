/**
 * Frontend module for the Wishlist Page block (Interactivity API).
 *
 * Keeps the page in step with the wishlist (wishlist-store.js): a guest's
 * list is in their browser, so their products are fetched from the Store
 * API and drawn here; a logged-in customer's were drawn by render.php, and
 * are drawn again the same way whenever the list changes. The table rows
 * match WishlistRows::row(), the cards the shared product card
 * (store-product-card.js). Products the Store API no longer returns
 * (deleted or unpublished) leave the list.
 */

import { getElement, store } from '@wordpress/interactivity';

import { wishlistStore } from '@uplifters-site-builder-blocks/wishlist-store';
import {
	addToCartButton,
	decodeText,
	productImage,
	renderStoreProductCard,
} from '../../api-requests/content-queries/store-product-card';

const PREFIX = 'uplifters-site-builder-blocks-wishlist-page';
const P = `${PREFIX}__`;

const CLOSE_ICON =
	'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"></path></svg>';

const format = (template, value) => String(template || '').replace(/%[sd]/, value);

function el(tag, className, text) {
	const element = document.createElement(tag);

	if (className) {
		element.className = className;
	}

	if (text !== undefined) {
		element.textContent = text;
	}

	return element;
}

// Same as WishlistRows::row().
function renderRow(item, columns, labels, options) {
	const name = decodeText(item.name);
	const permalink = item.permalink || '#';
	const row = el('tr', `${P}row`);

	row.dataset.productId = String(item.id);

	const productCell = el('td', `${P}col-product`);
	const product = el('div', `${P}product`);

	if (columns.image) {
		const imageLink = el('a', `${P}image`);
		const image = productImage(item, options.placeholder);

		imageLink.href = permalink;
		imageLink.tabIndex = -1;
		imageLink.setAttribute('aria-hidden', 'true');
		image.alt = '';
		imageLink.appendChild(image);
		product.appendChild(imageLink);
	}

	const nameLink = el('a', `${P}name`, name);
	nameLink.href = permalink;
	product.appendChild(nameLink);
	productCell.appendChild(product);
	row.appendChild(productCell);

	if (columns.price) {
		const cell = el('td', `${P}col-price`);
		const price = el('span', `${P}price`);

		// The store's own price markup, as the Store API gives it.
		price.innerHTML = item.price_html || '';
		cell.appendChild(price);
		row.appendChild(cell);
	}

	if (columns.stock) {
		const cell = el('td', `${P}col-stock`);
		const inStock = item.is_in_stock !== false;
		const text = decodeText(item.stock_availability?.text) || (inStock ? labels.inStock : labels.outOfStock);

		cell.appendChild(el('span', `${P}stock ${inStock ? 'is-in-stock' : 'is-out-of-stock'}`, text));
		row.appendChild(cell);
	}

	const actionsCell = el('td', `${P}col-actions`);
	const actions = el('div', `${P}actions`);

	if (columns.cart) {
		actions.appendChild(addToCartButton(item, PREFIX, options.ajax));
	}

	const remove = el('button', `${P}remove`);
	remove.type = 'button';
	remove.dataset.action = 'remove';
	remove.setAttribute('aria-label', format(labels.wishlistRemove, name));
	remove.innerHTML = CLOSE_ICON;
	actions.appendChild(remove);

	actionsCell.appendChild(actions);
	row.appendChild(actionsCell);

	return row;
}

function readJson(text, fallback) {
	try {
		const value = JSON.parse(text || '');

		return value && typeof value === 'object' ? value : fallback;
	} catch {
		return fallback;
	}
}

function createInstance(root) {
	const base = root.dataset.storeApi || '';

	const content = root.querySelector(`.${P}content`);
	const empty = root.querySelector(`.${P}empty`);
	const list = root.querySelector(`.${P}list`) || root.querySelector(`.${P}table tbody`);
	if (!content || !empty || !list || !base) {
		return;
	}

	const wishlist = wishlistStore();
	const labels = readJson(root.dataset.labels, {});
	const columns = readJson(root.dataset.columns, {});
	const loading = root.querySelector(`.${P}loading`);
	const live = root.querySelector(`:scope > .${P}sr`);
	const cards = root.classList.contains('is-cards');

	const options = {
		labels,
		wishlist: true,
		ajax: root.dataset.ajax === '1',
		ratings: root.dataset.ratings === '1',
		placeholder: root.dataset.placeholder || '',
	};

	const products = new Map();
	let rendered = root.dataset.rendered || '-';
	let request = null;

	function announce(message) {
		if (live && message) {
			live.textContent = '';
			window.requestAnimationFrame(() => {
				live.textContent = message;
			});
		}
	}

	// The products of the list not fetched yet. Those the Store API does not
	// return any more leave the list.
	function load(ids) {
		const missing = ids.filter((id) => !products.has(id));

		if (!missing.length) {
			return Promise.resolve();
		}

		if (!request) {
			const url = new URL(`${base}products`, window.location.href);

			url.searchParams.set('include', missing.join(','));
			url.searchParams.set('per_page', String(Math.min(100, missing.length)));

			request = fetch(url.toString(), { credentials: 'same-origin', headers: { Accept: 'application/json' } })
				.then((response) => {
					if (!response.ok) {
						throw new Error(`Store API ${response.status}`);
					}

					return response.json();
				})
				.then((items) => {
					(Array.isArray(items) ? items : []).forEach((item) => {
						if (Number(item?.id) > 0) {
							products.set(Number(item.id), item);
						}
					});

					const gone = missing.filter((id) => !products.has(id));

					if (gone.length) {
						wishlist.remove(gone).catch(() => {});
					}
				})
				.finally(() => {
					request = null;
				});
		}

		return request;
	}

	function show(ids) {
		const items = ids.map((id) => products.get(id)).filter(Boolean);

		if (loading) {
			loading.hidden = true;
		}

		content.hidden = items.length === 0;
		empty.hidden = items.length > 0;

		list.replaceChildren(
			...items.map((item) => (cards ? renderStoreProductCard(item, PREFIX, options) : renderRow(item, columns, labels, options)))
		);

		if (cards) {
			wishlist.sync();
		}

		rendered = ids.join(',');
	}

	async function render(ids) {
		// render.php already drew this list.
		if (ids.join(',') === rendered) {
			if (loading) {
				loading.hidden = true;
			}

			content.hidden = ids.length === 0;
			empty.hidden = ids.length > 0;
			return;
		}

		try {
			await load(ids);
		} catch {
			if (loading) {
				loading.textContent = labels.error || '';
			}

			return;
		}

		// The list moved on while the products were loading: draw that one.
		const now = wishlist.ids();

		if (now.join(',') !== ids.join(',')) {
			render(now);
			return;
		}

		show(ids);
	}

	root.addEventListener('click', (event) => {
		const button = event.target instanceof window.Element ? event.target.closest('[data-action="remove"]') : null;

		if (!button || !root.contains(button)) {
			return;
		}

		const row = button.closest(`.${P}row`);
		const id = Number(row?.dataset.productId) || 0;
		const name = row?.querySelector(`.${P}name`)?.textContent || '';
		const next = row?.nextElementSibling || row?.previousElementSibling || null;

		wishlist
			.remove(id)
			.then(() => {
				announce(format(labels.removed, name));

				const target = next ? list.querySelector(`[data-product-id="${next.dataset.productId}"] [data-action="remove"]`) : null;

				(target || empty.querySelector('a'))?.focus();
			})
			.catch(() => {});
	});

	// Hearts on the cards take products off the list too.
	wishlist.subscribe((ids) => {
		render(ids);
	});

	wishlist.start();
	render(wishlist.ids());
}

store('uplifters-site-builder-blocks/wishlist-page', {
	callbacks: {
		start() {
			createInstance(getElement().ref);
		},
	},
});
