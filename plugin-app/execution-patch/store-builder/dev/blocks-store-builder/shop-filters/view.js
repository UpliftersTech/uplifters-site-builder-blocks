/**
 * Frontend module for the Shop Filters block (Interactivity API).
 *
 * The block is a GET form that works on its own; this makes it nicer:
 *
 * - It goes to WooCommerce's clean address: an attribute's ticked values
 *   joined with commas (filter_color=red,blue), and empty fields, a price at
 *   the very ends of the range and a lone query type left out.
 * - With "apply as soon as a filter changes" a change reloads the products
 *   at once on wide screens, so the Apply button is hidden there. Moving
 *   through a dropdown with the keyboard waits for Enter or for focus to
 *   leave, as browsers fire change on every arrow key.
 * - The price slider: two handles kept in step with the price fields.
 * - On phones the filters open in a drawer from the Filters button, with an
 *   Apply button; focus stays inside while it is open and goes back to the
 *   button after.
 */

import { getElement, store } from '@wordpress/interactivity';

const P = 'uplifters-site-builder-blocks-shop-filters__';
const OPEN_BODY_CLASS = 'uplifters-site-builder-blocks-shop-filters-is-open';
const PHONE = '(max-width: 767px)';

const KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown'];

// Commas stay readable, as WooCommerce writes them.
const encode = (value) => encodeURIComponent(value).replace(/%2C/gi, ',');

function createInstance(root) {
	const form = root.querySelector(`.${P}form`);
	const panel = root.querySelector(`.${P}panel`);
	const drawer = root.querySelector(`.${P}drawer`);
	if (!form || !panel || !drawer) {
		return;
	}

	const openButton = root.querySelector(`.${P}open`);

	const phone = window.matchMedia(PHONE);
	const applyOnChange = root.dataset.apply === 'change';
	const inDrawer = () => phone.matches;

	/*
	 * The address.
	 */

	function priceBounds() {
		const group = form.querySelector(`.${P}group.is-price`);

		return group ? { min: Number(group.dataset.min), max: Number(group.dataset.max) } : null;
	}

	function buildUrl() {
		const values = new Map();
		const bounds = priceBounds();

		Array.from(form.elements).forEach((field) => {
			if (!field.name || field.disabled || field.type === 'submit' || field.type === 'range') {
				return;
			}

			if ((field.type === 'checkbox' || field.type === 'radio') && !field.checked) {
				return;
			}

			const value = String(field.value || '').trim();

			if (value === '') {
				return;
			}

			const name = field.name.endsWith('[]') ? field.name.slice(0, -2) : field.name;

			if (field.name.endsWith('[]')) {
				values.set(name, [...(values.get(name) || []), value]);
			} else {
				values.set(name, [value]);
			}
		});

		// A price at the end of the range filters nothing.
		if (bounds && values.has('min_price') && Number(values.get('min_price')[0]) <= bounds.min) {
			values.delete('min_price');
		}

		if (bounds && values.has('max_price') && Number(values.get('max_price')[0]) >= bounds.max) {
			values.delete('max_price');
		}

		// A query type means nothing without its attribute's values.
		Array.from(values.keys()).forEach((name) => {
			if (name.startsWith('query_type_') && !values.has(`filter_${name.slice(11)}`)) {
				values.delete(name);
			}
		});

		const query = Array.from(values.entries())
			.map(([name, list]) => `${encode(name)}=${encode(list.join(','))}`)
			.join('&');

		return query ? `${form.action}${form.action.includes('?') ? '&' : '?'}${query}` : form.action;
	}

	function apply() {
		window.location.assign(buildUrl());
	}

	form.addEventListener('submit', (event) => {
		event.preventDefault();
		apply();
	});

	/*
	 * Applying a change at once.
	 */

	function changed(field) {
		if (field.hasAttribute('data-navigate')) {
			const option = field.options[field.selectedIndex];

			if (option?.dataset.url) {
				window.location.assign(option.dataset.url);
			}

			return;
		}

		if (applyOnChange && !inDrawer()) {
			apply();
		}
	}

	form.querySelectorAll('select').forEach((select) => {
		const initial = select.value;
		let keyboard = false;

		select.addEventListener('keydown', (event) => {
			if (KEYS.includes(event.key) || event.key.length === 1) {
				keyboard = true;
			}

			if (event.key === 'Enter' && select.value !== initial) {
				event.preventDefault();
				changed(select);
			}
		});

		select.addEventListener('pointerdown', () => {
			keyboard = false;
		});

		select.addEventListener('change', () => {
			if (!keyboard) {
				changed(select);
			}
		});

		select.addEventListener('blur', () => {
			if (keyboard && select.value !== initial) {
				keyboard = false;
				changed(select);
			}
		});
	});

	form.addEventListener('change', (event) => {
		const field = event.target;

		if (field.matches('input[type="checkbox"], input[type="radio"], input[type="number"]')) {
			changed(field);
		}
	});

	/*
	 * The price slider.
	 */

	const priceGroup = form.querySelector(`.${P}group.is-price`);

	if (priceGroup) {
		const slider = priceGroup.querySelector(`.${P}slider`);
		const low = priceGroup.querySelector('[data-edge="min"]');
		const high = priceGroup.querySelector('[data-edge="max"]');
		const minField = priceGroup.querySelector('input[name="min_price"]');
		const maxField = priceGroup.querySelector('input[name="max_price"]');
		const bounds = priceBounds();

		if (slider && low && high && minField && maxField && bounds) {
			low.value = String(minField.value !== '' ? minField.value : bounds.min);
			high.value = String(maxField.value !== '' ? maxField.value : bounds.max);

			const fromSlider = (moved) => {
				if (Number(low.value) > Number(high.value)) {
					(moved === low ? low : high).value = moved === low ? high.value : low.value;
				}

				minField.value = Number(low.value) <= bounds.min ? '' : low.value;
				maxField.value = Number(high.value) >= bounds.max ? '' : high.value;
			};

			[low, high].forEach((range) => {
				range.addEventListener('input', () => fromSlider(range));
				range.addEventListener('change', () => {
					fromSlider(range);
					changed(range);
				});
			});

			[minField, maxField].forEach((field) =>
				field.addEventListener('input', () => {
					low.value = String(minField.value !== '' ? minField.value : bounds.min);
					high.value = String(maxField.value !== '' ? maxField.value : bounds.max);
				})
			);

			slider.hidden = false;
		}
	}

	/*
	 * The phone drawer.
	 */

	let lastFocus = null;

	const focusables = () =>
		Array.from(drawer.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(
			(element) => element.getClientRects().length > 0
		);

	function onKeydown(event) {
		if (event.key === 'Escape') {
			event.preventDefault();
			close();
			return;
		}

		if (event.key !== 'Tab') {
			return;
		}

		const items = focusables();

		if (!items.length) {
			return;
		}

		const first = items[0];
		const last = items[items.length - 1];

		if (event.shiftKey && first.ownerDocument.activeElement === first) {
			event.preventDefault();
			last.focus();
		} else if (!event.shiftKey && last.ownerDocument.activeElement === last) {
			event.preventDefault();
			first.focus();
		}
	}

	function open() {
		lastFocus = root.ownerDocument.activeElement;
		root.classList.add('is-open');
		document.body.classList.add(OPEN_BODY_CLASS);
		drawer.setAttribute('role', 'dialog');
		drawer.setAttribute('aria-modal', 'true');
		openButton?.setAttribute('aria-expanded', 'true');
		panel.addEventListener('keydown', onKeydown);
		drawer.querySelector(`.${P}close`)?.focus();
	}

	function close() {
		if (!root.classList.contains('is-open')) {
			return;
		}

		root.classList.remove('is-open');
		document.body.classList.remove(OPEN_BODY_CLASS);
		drawer.removeAttribute('role');
		drawer.removeAttribute('aria-modal');
		openButton?.setAttribute('aria-expanded', 'false');
		panel.removeEventListener('keydown', onKeydown);

		if (lastFocus && typeof lastFocus.focus === 'function') {
			lastFocus.focus();
		}
	}

	openButton?.addEventListener('click', open);
	panel.querySelectorAll('[data-close]').forEach((element) => element.addEventListener('click', close));

	// Wider than a phone again: the filters are back in the page.
	phone.addEventListener?.('change', (event) => {
		if (!event.matches) {
			close();
		}
	});

	root.classList.add('is-ready');
}

store('uplifters-site-builder-blocks/shop-filters', {
	callbacks: {
		start() {
			createInstance(getElement().ref);
		},
	},
});
