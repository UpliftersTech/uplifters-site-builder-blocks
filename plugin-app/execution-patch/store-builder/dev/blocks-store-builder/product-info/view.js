/**
 * Frontend module for the Product Info block (Interactivity API).
 *
 * - A variable product's price, saving and stock line follow the variation
 *   chosen in Buy Box (the product store, uplifters-site-builder-blocks/product):
 *   render.php puts every variation's text in data-states ('0' before a
 *   choice, then one per variation id) and prints the product's own.
 * - A clamped short description shows "Read more" only when its text is
 *   longer than the clamp; the button opens the rest.
 */

import { getContext, getElement, store } from '@wordpress/interactivity';
import { productChoice } from '@uplifters-site-builder-blocks/product-store';

const P = 'uplifters-site-builder-blocks-product-info__';

// Each block's data-states, read once; they never change.
const statesOf = new WeakMap();

const states = (root) => {
	if (!statesOf.has(root)) {
		let parsed = {};

		try {
			parsed = JSON.parse(root.dataset.states || '{}') || {};
		} catch {
			parsed = {};
		}

		statesOf.set(root, parsed);
	}

	return statesOf.get(root);
};

store('uplifters-site-builder-blocks/product-info', {
	actions: {
		more() {
			const button = getElement().ref;

			button.closest(`.${P}description`)?.classList.add('is-expanded');
			button.hidden = true;
		},
	},

	callbacks: {
		// Whether the clamped text has more than the clamp shows.
		measure() {
			const description = getElement().ref;
			const text = description.querySelector(`.${P}description-text`);
			const more = description.querySelector(`.${P}more`);

			if (text && more && !description.classList.contains('is-expanded')) {
				more.hidden = text.scrollHeight <= text.clientHeight + 1;
			}
		},

		// Runs again whenever the product's chosen variation changes.
		follow() {
			const root = getElement().ref;
			const { variationId } = productChoice(getContext().productId);
			const all = states(root);

			// The chosen variation's text, or null before a choice.
			const chosen = variationId ? all[String(variationId)] ?? null : null;
			const shown = chosen ?? all['0'] ?? {};
			const find = (name) => root.querySelector(`.${P}${name}`);

			const base = find('price-base');
			const variationPrice = find('price-variation');
			const regular = find('price-regular');
			const sr = find('price-sr');
			const srRegular = find('price-sr-regular');
			const current = find('price-current');
			const savings = find('savings');
			const stock = find('stock');

			if (base) {
				base.hidden = Boolean(chosen);
			}

			if (variationPrice) {
				variationPrice.hidden = !chosen;
			}

			if (chosen) {
				if (regular) {
					regular.textContent = chosen.regular || '';
					regular.hidden = !chosen.onSale;
				}

				if (sr) {
					sr.hidden = !chosen.onSale;
				}

				if (srRegular) {
					srRegular.textContent = chosen.regular || '';
				}

				if (current) {
					current.textContent = chosen.price || '';
					current.classList.toggle('is-sale', Boolean(chosen.onSale));
				}
			}

			if (savings) {
				savings.textContent = shown.savings || '';
				savings.hidden = !shown.savings;
			}

			if (stock) {
				stock.textContent = shown.stock || '';
				stock.hidden = !shown.stock;
				stock.classList.toggle('is-out-of-stock', Boolean(shown.outOfStock));
			}
		},
	},
});
