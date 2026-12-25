/**
 * Frontend module for the Buy Box block (Interactivity API).
 *
 * render.php prints a real form (it adds to the cart with no script), the
 * block's context (the product, its type, labels, the choice and the texts
 * that follow from it) and, for a variable product, every variation in
 * data-variations. Directives bind the form to that context; here:
 * - choosing an option (dropdown or swatch) updates the choice; an option
 *   that makes no variation with the rest of the choice is disabled, and
 *   "Clear" empties the choice;
 * - the variation the full choice points to goes to the product store
 *   (uplifters-site-builder-blocks/product), with the quantity, so the
 *   gallery, Product Info and Sale Countdown follow it;
 * - − and + step the quantity within the product's minimum, maximum and
 *   step; typing works too and is tidied when the field is left;
 * - the form adds through the cart store (uplifters-site-builder-blocks/cart,
 *   the Store API's cart/add-item) instead of reloading: the button shows
 *   "Adding…", then "Added to cart", and an error shows under it. A grouped
 *   product adds each child with a quantity, one after another.
 *
 * The cart store tells WooCommerce's cart widgets and the Cart Drawer block about the
 * add (wc-blocks_added_to_cart), as WooCommerce's own blocks do.
 */

import { getContext, getElement, store, withSyncEvent } from '@wordpress/interactivity';
import { CART_STORE } from '@uplifters-site-builder-blocks/cart-store';
import { chooseVariation, setChosenQuantity } from '@uplifters-site-builder-blocks/product-store';

const P = 'uplifters-site-builder-blocks-buy-box__';
const ADDED_FOR = 2500;

// Each block's variations, read once from data-variations. Kept out of the
// reactive context: they never change, and the chosen one is copied into
// the product store as plain data.
const variationsOf = new WeakMap();

const rootOf = (element) => element.closest('.uplifters-site-builder-blocks-buy-box');

const variations = (root) => {
	if (!variationsOf.has(root)) {
		let list = [];

		try {
			list = JSON.parse(root.dataset.variations || '[]') || [];
		} catch {
			list = [];
		}

		variationsOf.set(root, Array.isArray(list) ? list : []);
	}

	return variationsOf.get(root);
};

/**
 * Whether a variation fits a choice: every chosen field matches, or the
 * variation takes any value for it.
 *
 * @param {Object} variation From data-variations.
 * @param {Object} choice    Field => value; empty values are skipped.
 * @return {boolean} It fits.
 */
const fits = (variation, choice) =>
	Object.entries(choice).every(([field, value]) => {
		const own = variation.attributes?.[field] ?? '';

		return !value || own === '' || own === value;
	});

/**
 * A quantity within a field's min, max and whole numbers.
 *
 * @param {*}                value Typed or stepped value.
 * @param {HTMLInputElement} input The quantity field.
 * @return {number} Quantity.
 */
const clampTo = (value, input) => {
	const min = Number(input.min) || 0;
	const max = Number(input.max) || 0;
	const number = Math.floor(Number(value));
	const safe = Number.isFinite(number) ? Math.max(min, number) : min;

	return max ? Math.min(max, safe) : safe;
};

// A field's value: its dropdown's, or its checked swatch's.
const valueOf = (form, field) => {
	const element = form.elements.namedItem(field);

	if (element instanceof window.RadioNodeList) {
		return element.value;
	}

	if (element?.type === 'radio') {
		return element.checked ? element.value : '';
	}

	return element?.value || '';
};

// The variation a full choice points to, or null.
const match = (context, root) =>
	context.type !== 'variable' || context.fields.some((field) => !context.chosen[field])
		? null
		: variations(root).find((variation) => fits(variation, context.chosen)) || null;

const isBlocked = (context, variation) =>
	context.isLoading ||
	(context.type === 'variable' && (!variation || !variation.inStock || !variation.purchasable));

function stockText(context, variation) {
	if (!context.showStock) {
		return '';
	}

	if (variation) {
		return variation.stockText || '';
	}

	// Every option chosen, and still no variation.
	return context.fields.length && context.fields.every((field) => context.chosen[field])
		? context.labels.unavailable || ''
		: '';
}

const shareQuantity = (context) => setChosenQuantity(context.productId, context.quantity);

/**
 * The choice as the form has it now, and everything that follows from it.
 *
 * @param {Object}      context The block's context.
 * @param {HTMLElement} root    The block.
 */
function sync(context, root) {
	if (context.type !== 'variable') {
		return;
	}

	const form = root.querySelector(`.${P}form`);
	const list = variations(root);

	context.chosen = Object.fromEntries(context.fields.map((field) => [field, String(valueOf(form, field) || '')]));

	// Options that make no variation with the rest of the choice.
	form.querySelectorAll(`.${P}field[data-field]`).forEach((fieldElement) => {
		const field = fieldElement.dataset.field;

		fieldElement.querySelectorAll('option:not([value=""]), input[type="radio"]').forEach((input) => {
			const unavailable = !list.some((variation) => fits(variation, { ...context.chosen, [field]: input.value }));

			input.disabled = unavailable;
			input.closest(`.${P}swatch`)?.classList.toggle('is-unavailable', unavailable);
		});
	});

	const variation = match(context, root);

	context.variationId = variation?.id || 0;
	context.hasChoice = Object.values(context.chosen).some(Boolean);
	context.hasVariation = Boolean(variation);
	context.stockText = stockText(context, variation);

	// The variation's own quantity limits, or the product's.
	if (context.hasStepper) {
		const min = Math.max(1, Number(variation ? variation.minQty : context.limits.min) || 1);
		const max = Number(variation ? variation.maxQty : context.limits.max) || 0;
		const input = form.querySelector(`.${P}actions .${P}qty`);

		context.min = min;
		context.max = max > 0 ? Math.max(min, max) : null;

		const quantity = Math.max(min, context.max ? Math.min(context.max, context.quantity) : context.quantity);

		context.quantity = quantity;

		if (input) {
			input.value = String(quantity);
		}
	}

	context.blocked = isBlocked(context, variation);

	// Plain data in the product store, not a piece of this block's state.
	chooseVariation(context.productId, variation ? JSON.parse(JSON.stringify(variation)) : null);
	shareQuantity(context);
}

function resetButton(context, root) {
	context.isLoading = false;
	context.isAdded = false;
	context.buttonLabel = context.ownText;
	context.blocked = isBlocked(context, match(context, root));
}

const { actions } = store('uplifters-site-builder-blocks/buy-box', {
	actions: {
		choose() {
			const context = getContext();

			context.error = '';
			sync(context, rootOf(getElement().ref));
		},

		clear() {
			const context = getContext();
			const root = rootOf(getElement().ref);

			root.querySelectorAll(`.${P}select`).forEach((select) => {
				select.value = '';
			});

			root.querySelectorAll(`.${P}radio`).forEach((radio) => {
				radio.checked = false;
			});

			context.error = '';
			sync(context, root);
		},

		// − and +, for the main quantity and each child of a grouped product.
		step() {
			const button = getElement().ref;
			const input = button.closest(`.${P}quantity`)?.querySelector(`.${P}qty`);

			if (!input) {
				return;
			}

			const step = Math.max(1, Number(input.step) || 1);

			actions.setQuantity(input, (Number(input.value) || 0) + Number(button.dataset.step) * step);
		},

		// Leaving a quantity field: back within the limits.
		tidy() {
			const input = getElement().ref;

			actions.setQuantity(input, input.value);
		},

		setQuantity(input, value) {
			const context = getContext();
			const quantity = clampTo(value, input);

			input.value = String(quantity);

			if (!input.dataset.childId) {
				context.quantity = quantity;
				shareQuantity(context);
			}
		},

		submit: withSyncEvent(function* (event) {
			event.preventDefault();

			const context = getContext();
			const form = getElement().ref;
			const { labels } = context;

			if (context.isLoading) {
				return;
			}

			const root = rootOf(form);

			context.notice = '';
			context.error = '';

			const variation = match(context, root);

			if (isBlocked(context, variation)) {
				// Without a full choice the hint under the button says what is missing.
				if (variation || context.type !== 'variable') {
					context.error = stockText(context, variation) || labels.unavailable || '';
				}

				return;
			}

			const items = [];

			if (context.type === 'grouped') {
				form.querySelectorAll(`.${P}qty[data-child-id]`).forEach((input) => {
					const value = clampTo(input.value, input);

					if (value > 0) {
						items.push({ id: Number(input.dataset.childId), quantity: value, variation: [] });
					}
				});

				if (!items.length) {
					context.error = labels.noQuantity || '';

					return;
				}
			} else {
				const amount = Math.max(1, Number(context.quantity) || 1);

				items.push(
					context.type === 'variable'
						? {
								id: variation.id,
								quantity: amount,
								variation: context.fields.map((field) => ({ attribute: field, value: context.chosen[field] })),
							}
						: { id: context.productId, quantity: amount, variation: [] }
				);
			}

			window.clearTimeout(context.addedTimer);
			context.isLoading = true;
			context.isAdded = false;
			context.blocked = true;
			context.buttonLabel = labels.adding;

			const cart = store(CART_STORE).actions;
			const errors = [];

			for (const item of items) {
				// One after another: each write needs the nonce the one before
				// it returned. The cart store queues them; a failed add answers
				// with its error instead of throwing, so the others still go.
				const failure = yield cart.addItem(item.id, item.quantity, item.variation).then(
					() => null,
					(error) => error || new Error('')
				);

				if (failure) {
					errors.push(failure.fromStore ? failure.message : labels.failed || failure.message || '');
				}
			}

			if (errors.length === items.length) {
				resetButton(context, root);
				context.error = errors.join(' ');

				return;
			}

			context.isLoading = false;
			context.isAdded = true;
			context.buttonLabel = labels.added;
			context.blocked = isBlocked(context, variation);
			context.notice = String(labels.addedNotice || '').replace('%s', context.name);
			context.error = errors.join(' ');

			if (context.type === 'grouped') {
				form.querySelectorAll(`.${P}qty[data-child-id]`).forEach((input) => {
					input.value = '0';
				});
			}

			// A moment of "Added to cart", then the button's own text again.
			context.addedTimer = window.setTimeout(() => {
				if (context.isAdded) {
					resetButton(context, root);
				}
			}, ADDED_FOR);
		}),
	},

	callbacks: {
		// The page's starting choice (the product's default options) and quantity.
		start() {
			const context = getContext();

			sync(context, getElement().ref);
			shareQuantity(context);
		},
	},
});
