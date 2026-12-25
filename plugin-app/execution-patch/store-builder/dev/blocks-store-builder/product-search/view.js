/**
 * Frontend module for the Product Search block (Interactivity API).
 *
 * render.php prints a plain product search form, so Enter always opens
 * WooCommerce's product search results. This adds:
 * - live results: from the block's minimum number of letters, ~300 ms after
 *   typing stops, the products that match in the parts Search In chooses
 *   (the block's own route, products shown in search only). Each request
 *   cancels the one before it (AbortController), and an answer for an older
 *   query is dropped. The field is a combobox over a listbox: ArrowUp and
 *   ArrowDown move through the results, Enter opens the highlighted one
 *   (or, with none highlighted, all results), Escape closes them; the number
 *   of products found is announced;
 * - the icon modes: "Icon + overlay" opens the form across the top of the
 *   screen through the shared overlay store (moved to <body>, page inert,
 *   Escape closes it, focus back on the icon); "Icon + expand" opens the
 *   form beside the icon, and Escape or a click elsewhere folds it again.
 */

import { getElement, store } from '@wordpress/interactivity';

import { formatStorePrice } from '../../api-requests/content-queries/store-price';
import { overlayStore } from '@uplifters-site-builder-blocks/overlay-store';

const ROOT = '.uplifters-site-builder-blocks-product-search';
const P = 'uplifters-site-builder-blocks-product-search__';
const DELAY = 300;

const decodeText = (html) =>
	new window.DOMParser().parseFromString(String(html ?? ''), 'text/html').body.textContent || '';

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// The name, with the words searched for in bold.
function fillHighlighted(element, text, query) {
	const words = query.split(/\s+/).filter(Boolean).slice(0, 10).map(escapeRegExp);

	if (!words.length) {
		element.textContent = text;
		return;
	}

	text.split(new RegExp(`(${words.join('|')})`, 'gi')).forEach((part, index) => {
		if (!part) {
			return;
		}

		if (index % 2 === 1) {
			const mark = document.createElement('mark');
			mark.textContent = part;
			element.appendChild(mark);
		} else {
			element.appendChild(document.createTextNode(part));
		}
	});
}

// The price as the shop shows it: the regular price struck through while on sale.
function renderPrice(item) {
	const prices = item?.prices;

	if (!prices || prices.price === undefined) {
		return null;
	}

	const price = document.createElement('span');
	price.className = `${P}option-price`;

	if (item.on_sale && Number(prices.regular_price) > Number(prices.price)) {
		const del = document.createElement('del');
		del.textContent = formatStorePrice({ ...prices, price: prices.regular_price });
		price.appendChild(del);
	}

	price.appendChild(document.createTextNode(formatStorePrice(prices)));

	return price;
}

function createInstance(root) {
	const layer = document.getElementById(root.dataset.layer);
	const form = layer?.querySelector(`.${P}form`);
	const input = layer?.querySelector(`.${P}input`);

	if (!layer || !form || !input) {
		return;
	}

	const toggle = root.querySelector(`.${P}toggle`);
	const results = layer.querySelector(`.${P}results`);
	const list = layer.querySelector(`.${P}list`);
	const status = layer.querySelector(`.${P}status`);
	const viewAll = layer.querySelector(`.${P}all`);
	const live = layer.querySelector(`.${P}live`);
	const mode = root.dataset.mode || 'inline';

	let labels = {};

	try {
		labels = JSON.parse(root.dataset.labels || '{}');
	} catch {
		labels = {};
	}

	const minChars = Math.max(1, Number(root.dataset.min) || 2);
	const maxResults = Math.min(12, Math.max(1, Number(root.dataset.max) || 6));
	const withImage = root.dataset.thumbnail === '1';
	const withPrice = root.dataset.price === '1';
	const searchApi = root.dataset.searchApi || '';
	const searchIn = root.dataset.searchIn || '';

	let controller = null;
	let timer = 0;
	let options = [];
	let active = -1;

	/*
	 * Live results.
	 */

	const searchUrl = (query) => {
		const url = new URL(form.action, window.location.href);
		url.searchParams.set('s', query);
		url.searchParams.set('post_type', 'product');
		url.searchParams.set('search_in', searchIn);

		return url.toString();
	};

	function setActive(index) {
		active = index;

		options.forEach((option, position) => {
			option.classList.toggle('is-active', position === index);
			option.setAttribute('aria-selected', position === index ? 'true' : 'false');
		});

		if (index >= 0 && options[index]) {
			input.setAttribute('aria-activedescendant', options[index].id);
			options[index].scrollIntoView({ block: 'nearest' });
		} else {
			input.removeAttribute('aria-activedescendant');
		}
	}

	function showResults() {
		results.hidden = false;
		input.setAttribute('aria-expanded', 'true');
	}

	function hideResults() {
		results.hidden = true;
		input.setAttribute('aria-expanded', 'false');
		setActive(-1);
	}

	function showStatus(message) {
		list.replaceChildren();
		options = [];
		status.textContent = message;
		status.hidden = false;
		viewAll.hidden = true;
		setActive(-1);
		showResults();
	}

	function announce(count) {
		live.textContent = String(labels[count === 1 ? 'one' : 'many'] || '').replace('%d', count);
	}

	function renderOption(item, index, query) {
		const option = document.createElement('li');
		option.className = `${P}option`;
		option.id = `${list.id}-${index}`;
		option.setAttribute('role', 'option');
		option.setAttribute('aria-selected', 'false');

		const link = document.createElement('a');
		link.href = item.permalink || '#';
		link.tabIndex = -1;

		if (withImage) {
			const image = item.images?.[0];
			const img = document.createElement('img');
			img.alt = '';
			img.loading = 'lazy';

			if (image?.thumbnail || image?.src) {
				img.src = image.thumbnail || image.src;
			}

			link.appendChild(img);
		}

		const info = document.createElement('span');
		const name = document.createElement('span');
		name.className = `${P}option-name`;
		fillHighlighted(name, decodeText(item.name), query);
		info.appendChild(name);

		const price = withPrice ? renderPrice(item) : null;

		if (price) {
			info.appendChild(price);
		}

		link.appendChild(info);
		option.appendChild(link);
		option.addEventListener('mousemove', () => active !== index && setActive(index));

		return option;
	}

	function render(items, query) {
		if (!items.length) {
			showStatus(labels.empty || '');
			announce(0);
			return;
		}

		options = items.map((item, index) => renderOption(item, index, query));
		list.replaceChildren(...options);
		status.hidden = true;
		viewAll.href = searchUrl(query);
		viewAll.hidden = false;
		setActive(-1);
		showResults();
		announce(items.length);
	}

	async function search(query) {
		controller?.abort();
		controller = new AbortController();

		if (results.hidden || !options.length) {
			showStatus(labels.searching || '');
		}

		// Through searchParams: with plain permalinks the base already has a
		// query string (index.php?rest_route=/…).
		const url = new URL(searchApi, window.location.href);
		url.searchParams.set('search', query);
		url.searchParams.set('per_page', String(maxResults));
		url.searchParams.set('in', searchIn);

		try {
			const response = await fetch(url.toString(), {
				credentials: 'same-origin',
				headers: { Accept: 'application/json' },
				signal: controller.signal,
			});

			if (!response.ok) {
				throw new Error(`Store API ${response.status}`);
			}

			const items = await response.json();

			// Typing went on while this was on its way.
			if (input.value.trim() !== query) {
				return;
			}

			render(Array.isArray(items) ? items : [], query);
		} catch (error) {
			if (error?.name !== 'AbortError') {
				showStatus(labels.error || '');
			}
		}
	}

	input.addEventListener('input', () => {
		window.clearTimeout(timer);

		const query = input.value.trim();

		if (query.length < minChars) {
			controller?.abort();
			hideResults();
			return;
		}

		timer = window.setTimeout(() => search(query), DELAY);
	});

	input.addEventListener('keydown', (event) => {
		if (event.key === 'Escape') {
			if (!results.hidden) {
				event.preventDefault();
				event.stopPropagation();
				hideResults();
			} else if (mode === 'icon-expand' && root.classList.contains('is-open')) {
				event.preventDefault();
				collapse(true);
			}

			return;
		}

		if (!options.length || results.hidden) {
			return;
		}

		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();

			// Past either end goes round to the other.
			let next = active + (event.key === 'ArrowDown' ? 1 : -1);
			if (next < 0) { next = options.length - 1; } else if (next >= options.length) { next = 0; }
			setActive(next);
		} else if (event.key === 'Enter' && active >= 0) {
			// The highlighted product, instead of the results page.
			event.preventDefault();
			window.location.href = options[active].querySelector('a').href;
		}
	});

	input.addEventListener('focus', () => {
		if (options.length && input.value.trim().length >= minChars) {
			showResults();
		}
	});

	document.addEventListener('pointerdown', (event) => {
		if (!form.contains(event.target)) {
			hideResults();
		}
	});

	/*
	 * The icon modes.
	 */

	function collapse(restoreFocus) {
		root.classList.remove('is-open');
		toggle?.setAttribute('aria-expanded', 'false');
		hideResults();

		if (restoreFocus) {
			toggle?.focus();
		}
	}

	if (mode === 'icon-overlay' && toggle) {
		const backdrop = layer.querySelector(`.${P}backdrop`);
		const sheet = layer.querySelector(`.${P}sheet`);

		layer.classList.add('is-overlay');
		layer.hidden = true;
		backdrop?.removeAttribute('hidden');
		sheet.setAttribute('role', 'dialog');
		sheet.setAttribute('aria-modal', 'true');
		sheet.setAttribute('aria-label', input.labels?.[0]?.textContent || '');

		const overlay = overlayStore().register(`${root.id}-search`, {
			element: layer,
			panel: sheet,
			onOpen() {
				layer.hidden = false;
			},
			onClose() {
				hideResults();
				layer.hidden = true;
			},
			focus: () => input,
		});

		toggle.addEventListener('click', () => overlay.open(toggle));
		layer.querySelectorAll('[data-close]').forEach((element) => element.addEventListener('click', () => overlay.close()));
		overlayStore().subscribe((openId) => toggle.setAttribute('aria-expanded', openId === `${root.id}-search` ? 'true' : 'false'));

		// Other blocks (the Mobile Bottom Navigation's Search item) open it by id.
		root.dataset.overlay = `${root.id}-search`;
	}

	if (mode === 'icon-expand' && toggle) {
		toggle.addEventListener('click', () => {
			if (root.classList.contains('is-open')) {
				collapse(false);
				return;
			}

			root.classList.add('is-open');
			toggle.setAttribute('aria-expanded', 'true');
			input.focus();
		});

		document.addEventListener('pointerdown', (event) => {
			if (root.classList.contains('is-open') && !root.contains(event.target)) {
				collapse(false);
			}
		});
	}

	root.classList.add('is-ready');
}

// "Icon + overlay": the search moves out of the header and into <body> as
// this module loads, before the Interactivity API hydrates the page, so no
// ancestor can clip the overlay and it is never part of the block's
// interactive region. Without scripts it stays where it was printed.
document.querySelectorAll(`${ROOT}[data-mode="icon-overlay"]`).forEach((root) => {
	const layer = document.getElementById(root.dataset.layer);

	if (layer && root.querySelector(`.${P}toggle`)) {
		document.body.appendChild(layer);
	}
});

store('uplifters-site-builder-blocks/product-search', {
	callbacks: {
		start() {
			createInstance(getElement().ref);
		},
	},
});
