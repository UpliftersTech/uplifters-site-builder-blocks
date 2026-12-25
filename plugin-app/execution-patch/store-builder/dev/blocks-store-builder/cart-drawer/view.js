/**
 * Frontend module for the Cart Drawer block (Interactivity API).
 *
 * Every Cart Drawer block on the page and the one drawer they open read the
 * shared cart store (the Store API cart, one request however many cart blocks
 * the page has), so the count, the subtotal and the drawer follow anything
 * added or removed anywhere: our blocks, WooCommerce's classic buttons and
 * its blocks. The drawer opens through the shared overlay store (one
 * overlay at a time, focus kept inside, Escape and the overlay closing it,
 * focus back on the icon) and changes quantities and removes items there.
 *
 * A Cart Drawer block whose click target is another overlay (set through the
 * render-args filter) opens that one when it is on the page; set to go to
 * the cart page, the link is left alone.
 */

import { getElement, store } from '@wordpress/interactivity';

import { formatStorePrice } from '../../api-requests/content-queries/store-price';
import { cartStore } from '@uplifters-site-builder-blocks/cart-store';
import { overlayStore } from '@uplifters-site-builder-blocks/overlay-store';

const ROOT = '.uplifters-site-builder-blocks-cart-drawer';
const P = 'uplifters-site-builder-blocks-cart-drawer__';
const DRAWER_OVERLAY = 'cart-drawer';

const CLOSE_ICON =
	'<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z"></path></svg>';

const decodeText = (html) =>
	new window.DOMParser().parseFromString(String(html ?? ''), 'text/html').body.textContent || '';

function readLabels(root) {
	try {
		return JSON.parse(root.dataset.labels || '{}');
	} catch {
		return {};
	}
}

function subtotalOf(cart, taxIncluded) {
	const totals = cart?.totals;

	return totals
		? formatStorePrice({ ...totals, price: Number(totals.total_items) + (taxIncluded ? Number(totals.total_items_tax) : 0) })
		: '';
}

function lineTotal(item, taxIncluded) {
	const totals = item?.totals;

	return totals
		? formatStorePrice({ ...totals, price: Number(totals.line_subtotal) + (taxIncluded ? Number(totals.line_subtotal_tax) : 0) })
		: '';
}

/*
 * The drawer: one per page, opened by any Cart Drawer block.
 */

let drawer = null;

function createDrawer(layer, root) {
	const labels = readLabels(root);
	const label = (key, value) => String(labels[key] || '').replace(/%[sd]/, value);
	const taxIncluded = root.dataset.taxDisplay === 'incl';
	const cartApi = cartStore();

	const panel = layer.querySelector(`.${P}panel`);
	const body = layer.querySelector(`.${P}body`);
	const foot = layer.querySelector(`.${P}foot`);
	const subtotal = layer.querySelector(`.${P}drawer-subtotal-value`);

	let hideTimer = 0;
	let noticeTimer = 0;

	function showNotice(message) {
		body.querySelector(`.${P}notice`)?.remove();

		const notice = document.createElement('p');
		notice.className = `${P}notice`;
		notice.setAttribute('role', 'alert');
		notice.textContent = message || labels.error || '';
		body.prepend(notice);

		window.clearTimeout(noticeTimer);
		noticeTimer = window.setTimeout(() => notice.remove(), 5000);
	}

	async function change(line, action) {
		line.classList.add('is-busy');

		try {
			await action();
		} catch (error) {
			line.classList.remove('is-busy');
			showNotice(error.fromStore ? error.message : labels.error);
		}
	}

	function renderLine(item) {
		const name = decodeText(item.name);
		const limits = item.quantity_limits || {};
		const step = Math.max(1, Number(limits.multiple_of) || 1);
		const minimum = Math.max(1, Number(limits.minimum) || 1);
		const maximum = Number(limits.maximum) || Infinity;
		const quantity = Number(item.quantity) || 1;

		const line = document.createElement('li');
		line.className = `${P}line`;

		const imageLink = document.createElement('a');
		imageLink.className = `${P}line-image`;
		imageLink.href = item.permalink || '#';
		imageLink.tabIndex = -1;
		imageLink.setAttribute('aria-hidden', 'true');

		const image = item.images?.[0];

		if (image?.thumbnail || image?.src) {
			const img = document.createElement('img');
			img.src = image.thumbnail || image.src;
			img.alt = '';
			img.loading = 'lazy';
			imageLink.appendChild(img);
		}

		const info = document.createElement('div');
		const nameLink = document.createElement('a');
		nameLink.className = `${P}line-name`;
		nameLink.href = item.permalink || '#';
		nameLink.textContent = name;
		info.appendChild(nameLink);

		const variation = (item.variation || []).map((part) => `${decodeText(part.attribute)}: ${decodeText(part.value)}`).join(', ');

		if (variation) {
			const meta = document.createElement('span');
			meta.className = `${P}line-meta`;
			meta.textContent = variation;
			info.appendChild(meta);
		}

		const row = document.createElement('div');
		row.className = `${P}line-row`;

		if (limits.editable === false) {
			const fixed = document.createElement('span');
			fixed.className = `${P}qty-value`;
			fixed.textContent = `× ${quantity}`;
			row.appendChild(fixed);
		} else {
			const qty = document.createElement('div');
			qty.className = `${P}qty`;

			const decrease = document.createElement('button');
			decrease.type = 'button';
			decrease.textContent = '−';
			decrease.setAttribute('aria-label', label('decrease', name));
			decrease.disabled = quantity - step < minimum;
			decrease.addEventListener('click', () => change(line, () => cartApi.updateItem(item.key, quantity - step)));

			const value = document.createElement('span');
			value.className = `${P}qty-value`;
			value.textContent = String(quantity);

			const increase = document.createElement('button');
			increase.type = 'button';
			increase.textContent = '+';
			increase.setAttribute('aria-label', label('increase', name));
			increase.disabled = quantity + step > maximum;
			increase.addEventListener('click', () => change(line, () => cartApi.updateItem(item.key, quantity + step)));

			qty.append(decrease, value, increase);
			row.appendChild(qty);
		}

		const price = document.createElement('span');
		price.className = `${P}line-price`;
		price.textContent = lineTotal(item, taxIncluded);
		row.appendChild(price);
		info.appendChild(row);

		const remove = document.createElement('button');
		remove.type = 'button';
		remove.className = `${P}remove`;
		remove.setAttribute('aria-label', label('remove', name));
		remove.innerHTML = CLOSE_ICON;
		remove.addEventListener('click', () => change(line, () => cartApi.removeItem(item.key)));

		line.append(imageLink, info, remove);

		return line;
	}

	function status(message, withShopLink) {
		const element = document.createElement('div');
		element.className = `${P}status`;

		const text = document.createElement('p');
		text.textContent = message;
		element.appendChild(text);

		if (withShopLink && root.dataset.shopUrl) {
			const link = document.createElement('a');
			link.href = root.dataset.shopUrl;
			link.textContent = labels.shop || '';
			element.appendChild(link);
		}

		return element;
	}

	function render() {
		const cart = cartApi.cart();

		if (!cart) {
			body.replaceChildren(status(labels.loading || '', false));
			foot.hidden = true;
			return;
		}

		const items = Array.isArray(cart.items) ? cart.items : [];

		if (!items.length) {
			body.replaceChildren(status(labels.empty || '', true));
			foot.hidden = true;
			return;
		}

		const list = document.createElement('ul');
		list.className = `${P}items`;
		items.forEach((item) => list.appendChild(renderLine(item)));
		body.replaceChildren(list);
		subtotal.textContent = subtotalOf(cart, taxIncluded);
		foot.hidden = false;
	}

	const overlay = overlayStore().register(DRAWER_OVERLAY, {
		element: layer,
		panel,
		onOpen() {
			clearTimeout(hideTimer);
			render();
			layer.hidden = false;
			void layer.offsetWidth;
			layer.classList.add('is-open');

			if (!cartApi.cart()) {
				cartApi.refresh().catch(() => body.replaceChildren(status(labels.error || '', false)));
			}
		},
		onClose() {
			layer.classList.remove('is-open');
			hideTimer = setTimeout(() => {
				layer.hidden = true;
			}, 260);
		},
		focus: () => layer.querySelector(`.${P}close`) || panel,
	});

	layer.querySelectorAll('[data-close]').forEach((element) => element.addEventListener('click', () => overlay.close()));

	cartApi.subscribe(() => {
		if (!layer.hidden) {
			render();
		}
	});

	return overlay;
}

/*
 * One Cart Drawer block.
 */

function createInstance(root) {
	const link = root.querySelector(`.${P}link`);

	if (!link) {
		return;
	}

	const labels = readLabels(root);
	const badge = root.querySelector(`.${P}badge`);
	const subtotal = root.querySelector(`.${P}subtotal`);
	const taxIncluded = root.dataset.taxDisplay === 'incl';
	const target = root.dataset.target || 'cart-page';
	const cartApi = cartStore();

	if (root.dataset.drawer && !drawer) {
		const layer = document.getElementById(root.dataset.drawer);

		if (layer) {
			drawer = createDrawer(layer, root);
		}
	}

	function update(cart) {
		if (!cart) {
			return;
		}

		const count = Number(cart.items_count) || 0;

		if (badge) {
			badge.dataset.count = String(count);
			badge.textContent = badge.classList.contains('is-dot') ? '' : count.toLocaleString();
		}

		if (subtotal) {
			subtotal.textContent = subtotalOf(cart, taxIncluded);
		}

		link.setAttribute('aria-label', String(labels[count === 1 ? 'cartOne' : 'cartMany'] || '').replace('%d', count));
	}

	cartApi.subscribe(update);
	update(cartApi.cart());

	if (target !== 'cart-page') {
		link.addEventListener('click', (event) => {
			const overlays = overlayStore();

			if (!overlays.has(target)) {
				return;
			}

			event.preventDefault();
			overlays.open(target, link);
		});

		overlayStore().subscribe((openId) => link.setAttribute('aria-expanded', openId === target ? 'true' : 'false'));
	}

	cartApi.start();
}

// The drawer out of the header and into <body>, as this module loads and so
// before the Interactivity API hydrates the page: no ancestor can clip it,
// the rest of the page can be made inert around it, and it is never part of
// a Cart Drawer block's interactive region.
document.querySelectorAll(ROOT).forEach((root) => {
	const layer = root.dataset.drawer ? document.getElementById(root.dataset.drawer) : null;

	if (layer) {
		document.body.appendChild(layer);
	}
});

store('uplifters-site-builder-blocks/cart-drawer', {
	callbacks: {
		start() {
			createInstance(getElement().ref);
		},
	},
});
