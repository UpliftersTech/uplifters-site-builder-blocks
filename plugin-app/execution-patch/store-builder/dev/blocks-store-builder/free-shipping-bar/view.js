/**
 * Frontend module for the Free Shipping Bar block (Interactivity API).
 *
 * Every bar on the page reads the same cart (the cart store,
 * uplifters-site-builder-blocks/cart) and redraws its message and bar whenever the cart changes: a quantity, a coupon, the
 * address in the Full Cart block's estimate, or a product added anywhere on
 * the page. With WooCommerce's minimum the numbers come with each Store API
 * cart answer (CartExtension), worked out on the server for the cart's own
 * zone; with a minimum typed into the block they are worked out here, as
 * FreeShippingThreshold::cart_amount() does.
 */

import { getElement, store } from '@wordpress/interactivity';

import { cartStore, cartExtension, hasItemsCookie } from '@uplifters-site-builder-blocks/cart-store';
import { cartAmount, freeShippingProgress, formatMinor } from '../../api-requests/content-queries/free-shipping-progress';

const P = 'uplifters-site-builder-blocks-free-shipping-bar__';

/**
 * The message, its {remaining} and {threshold} as bold amounts, built from
 * text nodes so a typed message can never add markup. Same as the message
 * render.php prints.
 *
 * @param {Element} element  Where the message goes.
 * @param {string}  template The message, with {remaining} and {threshold}.
 * @param {Object}  amounts  The two amounts, formatted.
 */
function fillTemplate(element, template, amounts) {
	element.replaceChildren(
		...String(template || '')
			.split(/(\{remaining\}|\{threshold\})/)
			.filter((part) => part !== '')
			.map((part) => {
				if (amounts[part] === undefined) {
					return document.createTextNode(part);
				}

				const strong = document.createElement('strong');
				strong.textContent = amounts[part];

				return strong;
			})
	);
}

function createInstance(root) {
	const text = root.querySelector(`.${P}text`);
	const fill = root.querySelector(`.${P}fill`);
	const manual = root.dataset.source === 'manual';
	const threshold = Number(root.dataset.threshold) || 0;
	const taxIncluded = root.dataset.tax === 'incl';

	if (!text || !fill) {
		return;
	}

	const cartApi = cartStore();

	function progressOf(cart) {
		if (!cart || !(Number(cart.items_count) > 0) || !cart.needs_shipping) {
			return null;
		}

		if (!manual) {
			return cartExtension(cart).free_shipping;
		}

		return { ...freeShippingProgress(cartAmount(cart.totals, taxIncluded, true), threshold), threshold };
	}

	function render(cart) {
		const progress = progressOf(cart);

		if (!progress) {
			root.hidden = true;
			return;
		}

		const currency = cart.totals || {};

		fillTemplate(text, progress.qualified ? root.dataset.success : root.dataset.message, {
			'{remaining}': formatMinor(progress.remaining, currency),
			'{threshold}': formatMinor(progress.threshold, currency),
		});

		fill.style.width = `${Math.max(0, Math.min(100, Number(progress.percent) || 0))}%`;
		root.classList.toggle('is-qualified', Boolean(progress.qualified));
		root.hidden = false;
	}

	// A page from a cache may show a bar for a cart this visitor does not have.
	if (!hasItemsCookie()) {
		root.hidden = true;
	}

	cartApi.subscribe(render);
	cartApi.start();

	// Another block may have fetched the cart already.
	if (cartApi.cart()) {
		render(cartApi.cart());
	}
}

store('uplifters-site-builder-blocks/free-shipping-bar', {
	callbacks: {
		start() {
			createInstance(getElement().ref);
		},
	},
});
