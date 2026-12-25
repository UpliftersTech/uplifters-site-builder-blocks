/**
 * Frontend module for the Full Cart block (Interactivity API).
 *
 * render.php drew the cart from the WooCommerce Store API cart; from here on
 * every change goes through the same API (the cart store,
 * uplifters-site-builder-blocks/cart) and the answer is drawn again with the same markup (Cart::item_html(),
 * summary_html() and grand_html() in
 * store-builder/backend/blocks-helper/cart-enhance/cart.php), so
 * quantities, removals, coupons and the shipping estimate update the totals
 * without reloading the page. Removing the last line shows the empty state.
 *
 * Changes are announced to screen readers, errors show next to the line or
 * field they belong to, and keyboard focus stays where the shopper was.
 */

import { getElement, store } from '@wordpress/interactivity';

import { formatStorePrice } from '../../api-requests/content-queries/store-price';
import { cartStore, cartExtension } from '@uplifters-site-builder-blocks/cart-store';

const P = 'uplifters-site-builder-blocks-full-cart__';

const CLOSE_ICON =
	'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"></path></svg>';

// Quantity steps typed or clicked in quick succession go as one change.
const QUANTITY_DELAY = 450;

const decodeText = (html) =>
	(new window.DOMParser().parseFromString(String(html ?? ''), 'text/html').body.textContent || '').trim();

// Same as Cart::money().
const money = (minor, currency) => formatStorePrice({ ...(currency || {}), price: Number(minor) || 0 });

// sprintf for the labels: %s and %d in order, %1$s and %2$d by position.
const format = (template, ...values) => {
	let next = 0;

	return String(template || '').replace(/%(\d+\$)?[sd]/g, (match, position) => {
		const value = position ? values[parseInt(position, 10) - 1] : values[next++];

		return value === undefined ? '' : String(value);
	});
};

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

/*
 * The markup, as the Cart class draws it.
 */

// Same as Cart::item_meta().
function itemMeta(item) {
	const meta = [];

	(item.variation || []).forEach((part) => {
		const name = decodeText(part.attribute);
		const value = decodeText(part.value);

		if (value) {
			meta.push(name ? `${name}: ${value}` : value);
		}
	});

	(item.item_data || []).forEach((part) => {
		if (part.hidden) {
			return;
		}

		const name = decodeText(part.name ?? part.key);
		const value = decodeText(String(part.display ?? '') !== '' ? part.display : part.value);

		if (value) {
			meta.push(name ? `${name}: ${value}` : value);
		}
	});

	return meta;
}

// Same as Cart::line_total().
const lineTotal = (item, withTax) =>
	(Number(item.totals?.line_subtotal) || 0) + (withTax ? Number(item.totals?.line_subtotal_tax) || 0 : 0);

// Same as Cart::signature().
const signature = (cart) =>
	`${(cart?.items || []).map((item) => `${item.key}:${Number(item.quantity) || 0}`).join(',')}|${cart?.totals?.total_price ?? '0'}`;

function quantityLimits(item) {
	const limits = item.quantity_limits || {};

	return {
		step: Math.max(1, Number(limits.multiple_of) || 1),
		minimum: Math.max(1, Number(limits.minimum) || 1),
		maximum: Number(limits.maximum) > 0 ? Number(limits.maximum) : 0,
		editable: limits.editable !== false,
	};
}

// Same as Cart::item_html().
function renderItem(item, labels, withTax) {
	const name = decodeText(item.name);
	const permalink = item.permalink || '#';
	const image = item.images?.[0];
	const prices = item.prices || {};
	const quantity = Math.max(1, Number(item.quantity) || 1);
	const { step, minimum, maximum, editable } = quantityLimits(item);

	const li = el('li', `${P}item`);
	li.dataset.key = item.key;

	const imageLink = el('a', `${P}item-image`);
	imageLink.href = permalink;
	imageLink.tabIndex = -1;
	imageLink.setAttribute('aria-hidden', 'true');

	if (image?.thumbnail || image?.src) {
		const img = el('img');
		img.src = image.thumbnail || image.src;
		img.alt = '';
		img.loading = 'lazy';
		imageLink.appendChild(img);
	}

	const info = el('div', `${P}item-info`);
	const nameLink = el('a', `${P}item-name`, name);
	nameLink.href = permalink;
	info.appendChild(nameLink);

	const meta = itemMeta(item);

	if (meta.length) {
		const list = el('ul', `${P}item-meta`);
		meta.forEach((line) => list.appendChild(el('li', '', line)));
		info.appendChild(list);
	}

	const price = el('span', `${P}item-price`);

	if (Number(prices.regular_price) > Number(prices.price)) {
		price.appendChild(el('del', '', money(prices.regular_price, prices)));
		price.appendChild(document.createTextNode(' '));
	}

	price.appendChild(document.createTextNode(money(prices.price, prices)));
	info.appendChild(price);

	const lowStock = Number(item.low_stock_remaining) || 0;

	if (item.show_backorder_badge) {
		info.appendChild(el('span', `${P}item-note`, labels.backorder));
	} else if (lowStock > 0) {
		info.appendChild(el('span', `${P}item-note`, format(labels.lowStock, lowStock)));
	}

	const error = el('p', `${P}item-error`);
	error.setAttribute('role', 'alert');
	error.hidden = true;
	info.appendChild(error);

	const qtyCell = el('div', `${P}item-qty`);

	if (editable) {
		const qty = el('div', `${P}qty`);

		const decrease = el('button', `${P}qty-button`, '−');
		decrease.type = 'button';
		decrease.dataset.action = 'decrease';
		decrease.setAttribute('aria-label', format(labels.decrease, name));
		decrease.disabled = quantity - step < minimum;

		const input = el('input', `${P}qty-input`);
		input.type = 'number';
		input.value = String(quantity);
		input.min = String(minimum);

		if (maximum) {
			input.max = String(maximum);
		}

		input.step = String(step);
		input.inputMode = 'numeric';
		input.setAttribute('aria-label', format(labels.quantity, name));

		const increase = el('button', `${P}qty-button`, '+');
		increase.type = 'button';
		increase.dataset.action = 'increase';
		increase.setAttribute('aria-label', format(labels.increase, name));
		increase.disabled = Boolean(maximum) && quantity + step > maximum;

		qty.append(decrease, input, increase);
		qtyCell.appendChild(qty);
	} else {
		qtyCell.appendChild(el('span', `${P}qty-fixed`, `× ${quantity.toLocaleString()}`));
	}

	const total = el('span', `${P}item-total`, money(lineTotal(item, withTax), item.totals));

	const remove = el('button', `${P}item-remove`);
	remove.type = 'button';
	remove.dataset.action = 'remove';
	remove.setAttribute('aria-label', format(labels.remove, name));
	remove.innerHTML = CLOSE_ICON;

	li.append(imageLink, info, qtyCell, total, remove);

	return li;
}

function row(term, value, modifier = '') {
	const wrapper = el('div', `${P}row${modifier ? ` ${modifier}` : ''}`);
	const dt = el('dt', '', term);
	const dd = el('dd');

	if (value instanceof window.Node) {
		dd.appendChild(value);
	} else {
		dd.textContent = value;
	}

	wrapper.append(dt, dd);

	return wrapper;
}

// Same as Cart::destination().
function destination(address, countries) {
	const country = address?.country || '';

	if (!country) {
		return '';
	}

	const states = countries[country]?.states;
	const stateName = (states && !Array.isArray(states) && states[address.state]) || address.state || '';
	const place = [decodeText(address.city), decodeText(address.postcode)].filter(Boolean).join(' ');

	return [place, decodeText(stateName), countries[country]?.name || country].filter(Boolean).join(', ');
}

function renderShipping(cart, labels, options) {
	const { withTax, estimate, countries, formId, estimateOpen } = options;
	const totals = cart.totals || {};
	const packages = Array.isArray(cart.shipping_rates) ? cart.shipping_rates : [];
	const calculated = Boolean(cart.has_calculated_shipping);

	const shipping = el('div', `${P}shipping`);
	shipping.appendChild(el('p', `${P}shipping-title`, labels.shipping));

	if (!estimate) {
		shipping.appendChild(
			el(
				'p',
				`${P}shipping-text`,
				calculated
					? money((Number(totals.total_shipping) || 0) + (withTax ? Number(totals.total_shipping_tax) || 0 : 0), totals)
					: labels.atCheckout
			)
		);

		return shipping;
	}

	packages.forEach((pack, index) => {
		const rates = Array.isArray(pack.shipping_rates) ? pack.shipping_rates : [];
		const where = destination(pack.destination, countries);
		const packageId = String(pack.package_id ?? index);
		const box = el('div', `${P}package`);

		if (packages.length > 1 && pack.name) {
			box.appendChild(el('p', `${P}package-name`, decodeText(pack.name)));
		}

		if (rates.length) {
			const list = el('ul', `${P}rates`);

			rates.forEach((rate) => {
				const price = (Number(rate.price) || 0) + (withTax ? Number(rate.taxes) || 0 : 0);
				const item = el('li');
				const label = el('label', `${P}rate`);
				const input = el('input');

				input.type = 'radio';
				input.name = `${formId}-rate-${packageId}`;
				input.value = rate.rate_id;
				input.dataset.package = packageId;
				input.checked = Boolean(rate.selected);

				label.append(
					input,
					el('span', `${P}rate-name`, decodeText(rate.name)),
					el('span', `${P}rate-price`, price > 0 ? money(price, rate) : labels.free)
				);
				item.appendChild(label);
				list.appendChild(item);
			});

			box.appendChild(list);
		}

		let text = '';

		if (rates.length && where) {
			text = format(labels.shippingTo, where);
		} else if (!rates.length && calculated && where) {
			text = format(labels.noRates, where);
		} else if (!rates.length) {
			text = labels.enterAddress;
		}

		box.appendChild(el('p', `${P}shipping-text`, text));
		shipping.appendChild(box);
	});

	const toggle = el('button', `${P}link`, calculated ? labels.changeAddress : labels.calculate);
	toggle.type = 'button';
	toggle.dataset.action = 'estimate';
	toggle.setAttribute('aria-controls', formId);
	toggle.setAttribute('aria-expanded', estimateOpen ? 'true' : 'false');
	shipping.appendChild(toggle);

	return shipping;
}

// Same as Cart::summary_html().
function renderSummary(cart, labels, options) {
	const fragment = document.createDocumentFragment();
	const totals = cart.totals || {};
	const { withTax } = options;
	const coupons = Array.isArray(cart.coupons) ? cart.coupons : [];

	if (coupons.length) {
		const list = el('ul', `${P}coupons`);

		coupons.forEach((coupon) => {
			const code = String(coupon.code || '');
			const chip = el('li', `${P}coupon-chip`);
			const button = el('button');

			button.type = 'button';
			button.dataset.action = 'remove-coupon';
			button.dataset.code = code;
			button.setAttribute('aria-label', format(labels.removeCoupon, code.toUpperCase()));
			button.innerHTML = CLOSE_ICON;

			chip.append(el('span', '', code.toUpperCase()), button);
			list.appendChild(chip);
		});

		fragment.appendChild(list);
	}

	const rows = el('dl', `${P}rows`);

	rows.appendChild(
		row(labels.subtotal, money((Number(totals.total_items) || 0) + (withTax ? Number(totals.total_items_tax) || 0 : 0), totals))
	);

	coupons.forEach((coupon) => {
		const amount = (Number(coupon.totals?.total_discount) || 0) + (withTax ? Number(coupon.totals?.total_discount_tax) || 0 : 0);
		rows.appendChild(row(format(labels.discount, String(coupon.code || '').toUpperCase()), `−${money(amount, totals)}`, 'is-discount'));
	});

	(cart.fees || []).forEach((fee) => {
		const amount = (Number(fee.totals?.total) || 0) + (withTax ? Number(fee.totals?.total_tax) || 0 : 0);
		rows.appendChild(row(decodeText(fee.name), money(amount, totals)));
	});

	fragment.appendChild(rows);

	if (cart.needs_shipping) {
		fragment.appendChild(renderShipping(cart, labels, options));
	}

	return fragment;
}

// Same as Cart::grand_html().
function renderGrand(cart, labels, options) {
	const totals = cart.totals || {};
	const { withTax, savings } = options;
	const totalTax = Number(totals.total_tax) || 0;
	const saved = cartExtension(cart).savings;
	const rows = el('dl', `${P}rows`);

	if (!withTax) {
		(totals.tax_lines || []).forEach((tax) => rows.appendChild(row(decodeText(tax.name), money(tax.price, totals))));
	}

	const total = document.createDocumentFragment();
	total.appendChild(document.createTextNode(money(totals.total_price, totals)));

	if (withTax && totalTax > 0) {
		total.appendChild(document.createTextNode(' '));
		total.appendChild(el('small', `${P}tax-note`, format(labels.includesTax, money(totalTax, totals))));
	}

	const totalRow = row(labels.total, el('span'), 'is-total');
	totalRow.querySelector('dd').replaceChildren(total);
	rows.appendChild(totalRow);

	if (savings && saved > 0) {
		rows.appendChild(row(labels.savings, money(saved, totals), 'is-savings'));
	}

	return rows;
}

/*
 * One Full Cart block.
 */

function readJson(text, fallback) {
	try {
		const value = JSON.parse(text || '');

		return value && typeof value === 'object' ? value : fallback;
	} catch {
		return fallback;
	}
}

function createInstance(root) {
	const cartBox = root.querySelector(`.${P}cart`);
	const items = root.querySelector(`.${P}items`);
	const summary = root.querySelector(`.${P}summary`);
	const grand = root.querySelector(`.${P}grand`);
	if (!cartBox || !items || !summary || !grand) {
		return;
	}

	const cartApi = cartStore();
	const labels = readJson(root.dataset.labels, {});
	const countries = readJson(root.querySelector(`.${P}countries`)?.textContent, {});
	const emptyBox = root.querySelector(`.${P}empty`);
	const errors = root.querySelector(`.${P}errors`);
	const couponForm = root.querySelector(`.${P}coupon`);
	const estimateForm = root.querySelector(`.${P}estimate`);
	const undoBar = root.querySelector(`.${P}undo`);
	const live = root.querySelector(`.${P}sr`);

	const options = {
		withTax: root.dataset.tax === 'incl',
		estimate: root.dataset.estimate === '1',
		savings: root.dataset.savings === '1',
		countries,
		formId: estimateForm?.id || '',
		estimateOpen: false,
	};

	const undoOn = root.dataset.undo === '1';
	const timers = new Map();

	let rendered = root.dataset.signature || '';
	let removed = null;
	let busy = 0;

	function announce(message) {
		if (!live || !message) {
			return;
		}

		// Cleared first, so the same words twice are read twice.
		live.textContent = '';
		window.requestAnimationFrame(() => {
			live.textContent = message;
		});
	}

	function setBusy(on) {
		busy = Math.max(0, busy + (on ? 1 : -1));
		root.classList.toggle('is-busy', busy > 0);
	}

	const lineOf = (key) => Array.from(items.children).find((line) => line.dataset.key === key) || null;
	const itemOf = (key) => (cartApi.cart()?.items || []).find((item) => item.key === key) || null;

	// What had focus, so it can have it again once the cart is redrawn.
	function focusMark() {
		const active = root.ownerDocument.activeElement;

		if (!active || !root.contains(active)) {
			return null;
		}

		const line = active.closest(`.${P}item`);

		return {
			key: line?.dataset.key || '',
			action: active.dataset.action || '',
			className: active.classList[0] || '',
			code: active.dataset.code || '',
			value: active.type === 'radio' ? active.value : '',
		};
	}

	function restoreFocus(mark) {
		if (!mark) {
			return;
		}

		let target = null;

		if (mark.key) {
			const line = lineOf(mark.key);

			target = line?.querySelector(mark.action ? `[data-action="${mark.action}"]` : `.${mark.className}`) || null;
		} else if (mark.value) {
			target = Array.from(summary.querySelectorAll('input[type="radio"]')).find((input) => input.value === mark.value) || null;
		} else if (mark.action) {
			target = summary.querySelector(`[data-action="${mark.action}"]${mark.code ? `[data-code="${window.CSS.escape(mark.code)}"]` : ''}`);
		}

		if (target && !target.disabled) {
			target.focus();
		}
	}

	function renderErrors(cart) {
		errors.replaceChildren(...(cart.errors || []).map((error) => el('p', '', decodeText(error.message))));
	}

	function render(cart, force = false) {
		if (!cart) {
			return;
		}

		const list = Array.isArray(cart.items) ? cart.items : [];
		const empty = list.length === 0;

		cartBox.hidden = empty;

		if (emptyBox) {
			emptyBox.hidden = !empty;
		}

		const current = signature(cart);

		// The page already shows this cart: render.php drew it.
		if (!force && current === rendered) {
			return;
		}

		rendered = current;

		const mark = focusMark();

		renderErrors(cart);
		items.replaceChildren(...list.map((item) => renderItem(item, labels, options.withTax)));
		summary.replaceChildren(renderSummary(cart, labels, options));
		grand.replaceChildren(renderGrand(cart, labels, options));

		restoreFocus(mark);
	}

	function lineError(key, message) {
		const error = lineOf(key)?.querySelector(`.${P}item-error`);

		if (error) {
			error.textContent = message;
			error.hidden = false;
		}
	}

	function showError(message) {
		errors.appendChild(el('p', '', message || labels.error));
	}

	const failure = (error) => (error?.fromStore ? error.message : labels.error);

	/*
	 * Quantities.
	 */

	function sendQuantity(key) {
		window.clearTimeout(timers.get(key));
		timers.delete(key);

		const line = lineOf(key);
		const item = itemOf(key);
		const input = line?.querySelector(`.${P}qty-input`);

		if (!line || !item || !input) {
			return;
		}

		const { step, minimum, maximum } = quantityLimits(item);
		let quantity = Math.round((Number(input.value) || minimum) / step) * step;

		quantity = Math.max(minimum, maximum ? Math.min(maximum, quantity) : quantity);
		input.value = String(quantity);

		if (quantity === Number(item.quantity)) {
			return;
		}

		const name = decodeText(item.name);

		line.classList.add('is-busy');
		setBusy(true);

		cartApi
			.updateItem(key, quantity)
			.then(() => announce(format(labels.updated, name, quantity)))
			.catch((error) => {
				render(cartApi.cart(), true);
				lineError(key, failure(error));
				announce(failure(error));
			})
			.finally(() => setBusy(false));
	}

	function stepQuantity(key, direction) {
		const line = lineOf(key);
		const item = itemOf(key);
		const input = line?.querySelector(`.${P}qty-input`);

		if (!item || !input) {
			return;
		}

		const { step, minimum, maximum } = quantityLimits(item);
		let quantity = (Number(input.value) || Number(item.quantity) || minimum) + direction * step;

		quantity = Math.max(minimum, maximum ? Math.min(maximum, quantity) : quantity);
		input.value = String(quantity);

		line.querySelector('[data-action="decrease"]').disabled = quantity - step < minimum;
		line.querySelector('[data-action="increase"]').disabled = Boolean(maximum) && quantity + step > maximum;

		window.clearTimeout(timers.get(key));
		timers.set(key, window.setTimeout(() => sendQuantity(key), QUANTITY_DELAY));
	}

	/*
	 * Removing, and putting back.
	 */

	function removeItem(key) {
		const item = itemOf(key);
		if (!item) {
			return;
		}

		const line = lineOf(key);

		const name = decodeText(item.name);
		const next = line?.nextElementSibling || line?.previousElementSibling || null;

		window.clearTimeout(timers.get(key));
		timers.delete(key);
		line?.classList.add('is-busy');
		setBusy(true);

		cartApi
			.removeItem(key)
			.then((cart) => {
				removed = { key, name };

				if (undoOn && undoBar) {
					undoBar.querySelector(`.${P}undo-text`).textContent = format(labels.undoText, name);
					undoBar.hidden = false;
				}

				announce(format(labels.removed, name));

				// Focus goes on to the next line, or to Undo when none is left.
				const target = next ? lineOf(next.dataset.key)?.querySelector('[data-action="remove"]') : null;

				if (target) {
					target.focus();
				} else if (undoOn && undoBar && !undoBar.hidden) {
					undoBar.querySelector('[data-action="undo"]').focus();
				} else if (!(cart?.items || []).length) {
					emptyBox?.querySelector('a, button')?.focus();
				}
			})
			.catch((error) => {
				line?.classList.remove('is-busy');
				lineError(key, failure(error));
				announce(failure(error));
			})
			.finally(() => setBusy(false));
	}

	function undo() {
		if (!removed) {
			return;
		}

		const { key, name } = removed;
		const button = undoBar.querySelector('[data-action="undo"]');

		button.disabled = true;
		setBusy(true);

		cartApi
			.restoreItem(key)
			.then(() => {
				removed = null;
				undoBar.hidden = true;
				announce(format(labels.restored, name));
				lineOf(key)?.querySelector(`.${P}qty-input, [data-action="remove"]`)?.focus();
			})
			.catch((error) => {
				undoBar.querySelector(`.${P}undo-text`).textContent = failure(error);
				announce(failure(error));
			})
			.finally(() => {
				button.disabled = false;
				setBusy(false);
			});
	}

	/*
	 * Coupons.
	 */

	function couponMessage(message, kind) {
		const element = couponForm?.querySelector(`.${P}message`);

		if (element) {
			element.textContent = message;
			element.classList.toggle('is-error', kind === 'error');
			element.classList.toggle('is-success', kind === 'success');
		}
	}

	function applyCoupon(event) {
		event.preventDefault();

		const input = couponForm.querySelector('input[name="coupon_code"]');
		const code = input.value.trim();

		if (!code) {
			couponMessage(labels.couponEmpty, 'error');
			input.setAttribute('aria-invalid', 'true');
			input.focus();
			return;
		}

		const button = couponForm.querySelector('button[type="submit"]');

		button.disabled = true;
		setBusy(true);

		cartApi
			.applyCoupon(code)
			.then(() => {
				input.value = '';
				input.removeAttribute('aria-invalid');
				couponMessage(format(labels.couponApplied, code.toUpperCase()), 'success');
			})
			.catch((error) => {
				input.setAttribute('aria-invalid', 'true');
				couponMessage(failure(error), 'error');
				input.focus();
			})
			.finally(() => {
				button.disabled = false;
				setBusy(false);
			});
	}

	function removeCoupon(code) {
		setBusy(true);

		cartApi
			.removeCoupon(code)
			.then(() => {
				couponMessage(format(labels.couponRemoved, code.toUpperCase()), 'success');
				couponForm?.querySelector('input[name="coupon_code"]')?.focus();
			})
			.catch((error) => couponMessage(failure(error), 'error'))
			.finally(() => setBusy(false));
	}

	/*
	 * Shipping.
	 */

	// A list for countries with states, a text field for those without a
	// list, nothing for those with no state at all.
	function syncStateField() {
		const wrapper = estimateForm?.querySelector(`.${P}state`);

		if (!wrapper) {
			return;
		}

		const country = estimateForm.querySelector('[name="country"]').value;
		const field = wrapper.querySelector('[name="state"]');
		const states = countries[country]?.states;
		const value = field.value;
		const list = states && !Array.isArray(states) ? Object.entries(states) : null;

		wrapper.hidden = Array.isArray(states) && states.length === 0;

		let next;

		if (list && list.length) {
			next = el('select', `${P}select`);
			next.appendChild(el('option', '', '—')).value = '';
			list.forEach(([code, name]) => {
				const option = el('option', '', name);
				option.value = code;
				next.appendChild(option);
			});
			next.value = list.some(([code]) => code === value) ? value : '';
		} else {
			next = el('input', `${P}input`);
			next.type = 'text';
			next.value = field.tagName === 'INPUT' ? value : '';
		}

		next.id = field.id;
		next.name = 'state';
		next.autocomplete = 'address-level1';
		field.replaceWith(next);
	}

	function toggleEstimate(open = !options.estimateOpen) {
		if (!estimateForm) {
			return;
		}

		options.estimateOpen = open;
		estimateForm.hidden = !open;
		summary.querySelector('[data-action="estimate"]')?.setAttribute('aria-expanded', open ? 'true' : 'false');

		if (open) {
			estimateForm.querySelector('select, input')?.focus();
		}
	}

	function estimate(event) {
		event.preventDefault();

		const data = new FormData(estimateForm);
		const message = estimateForm.querySelector(`.${P}message`);
		const button = estimateForm.querySelector('button[type="submit"]');
		const address = { country: String(data.get('country') || '') };

		['state', 'city', 'postcode'].forEach((name) => {
			if (data.has(name)) {
				address[name] = String(data.get(name) || '').trim();
			}
		});

		button.disabled = true;
		message.textContent = '';
		message.classList.remove('is-error');
		setBusy(true);

		cartApi
			.updateShippingAddress(address)
			.then(() => {
				toggleEstimate(false);
				announce(labels.shippingUpdated);
				summary.querySelector('[data-action="estimate"]')?.focus();
			})
			.catch((error) => {
				message.textContent = failure(error);
				message.classList.add('is-error');
			})
			.finally(() => {
				button.disabled = false;
				setBusy(false);
			});
	}

	function selectRate(input) {
		setBusy(true);

		cartApi
			.selectShippingRate(input.dataset.package, input.value)
			.then(() => announce(labels.shippingUpdated))
			.catch((error) => {
				render(cartApi.cart(), true);
				showError(failure(error));
			})
			.finally(() => setBusy(false));
	}

	/*
	 * Wiring.
	 */

	root.addEventListener('click', (event) => {
		const target = event.target instanceof window.Element ? event.target.closest('[data-action]') : null;

		if (!target || !root.contains(target)) {
			return;
		}

		const key = target.closest(`.${P}item`)?.dataset.key || '';

		switch (target.dataset.action) {
			case 'decrease':
				stepQuantity(key, -1);
				break;
			case 'increase':
				stepQuantity(key, 1);
				break;
			case 'remove':
				removeItem(key);
				break;
			case 'undo':
				undo();
				break;
			case 'remove-coupon':
				removeCoupon(target.dataset.code || '');
				break;
			case 'estimate':
				toggleEstimate();
				break;
		}
	});

	root.addEventListener('change', (event) => {
		const target = event.target;

		if (target.classList?.contains(`${P}qty-input`)) {
			sendQuantity(target.closest(`.${P}item`)?.dataset.key || '');
		} else if (target.type === 'radio' && target.dataset.package !== undefined) {
			selectRate(target);
		} else if (target.name === 'country' && estimateForm?.contains(target)) {
			syncStateField();
		}
	});

	root.addEventListener('keydown', (event) => {
		if (event.key === 'Enter' && event.target.classList?.contains(`${P}qty-input`)) {
			event.preventDefault();
			sendQuantity(event.target.closest(`.${P}item`)?.dataset.key || '');
		}
	});

	couponForm?.addEventListener('submit', applyCoupon);
	estimateForm?.addEventListener('submit', estimate);

	syncStateField();

	cartApi.subscribe((cart) => render(cart));
	cartApi.start(true);
}

store('uplifters-site-builder-blocks/full-cart', {
	callbacks: {
		start() {
			createInstance(getElement().ref);
		},
	},
});
