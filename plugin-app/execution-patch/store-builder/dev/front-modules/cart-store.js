/**
 * uplifters-site-builder-blocks/cart: the shopper's cart on the front end,
 * shared by Buy Box, Cart Drawer, the Full Cart block, Free Shipping Bar, Mobile
 * Bottom Navigation and Store Messages.
 *
 * The cart is the WooCommerce Store API's (wc/store/v1/cart); state.cart
 * holds it once a block has asked for it, else null. Writes go one after
 * another with the Nonce the last answer carried, and each answers with the
 * whole cart. Afterwards WooCommerce's own cart widgets are told, through the
 * same events WooCommerce sends; the store refreshes in turn when they report
 * a change (the classic AJAX add-to-cart buttons through jQuery, WooCommerce's
 * blocks through wc-blocks_* events).
 *
 * A write the Store API turns down (not enough stock, a coupon that does not
 * apply) is also said as a message, for the Store Messages block; blocks can
 * say messages of their own through say().
 *
 * Registered once as the script module @uplifters-site-builder-blocks/cart-store
 * (FrontModules); blocks import it by that id, so there is one cart, one
 * request queue and one set of listeners on the page. The Store API's
 * address comes from FrontModules::seed_cart(). The store module Pro (Side
 * Cart, Cart Cross-sells) extends it through the same Interactivity
 * namespace: its state, and its actions for writing.
 */

import { getConfig, store } from '@wordpress/interactivity';

export const CART_STORE = 'uplifters-site-builder-blocks/cart';

// CartExtension::NAMESPACE.
export const CART_EXTENSION = 'uplifters-site-builder-blocks';

const decodeText = (html) =>
	new window.DOMParser().parseFromString(String(html ?? ''), 'text/html').body.textContent || '';

/**
 * Whether the cart may have something in it: WooCommerce sets this cookie
 * while it does. A page served from a cache without it shows an empty cart.
 *
 * @return {boolean} Whether the cookie is set.
 */
export const hasItemsCookie = () =>
	document.cookie.split(';').some((part) => part.trim().startsWith('woocommerce_items_in_cart='));

function createCart() {
	const listeners = new Set();
	const messageListeners = new Set();

	let base = '';
	let nonce = '';
	let cart = null;
	let loading = null;
	let started = false;

	// Set while this store sends WooCommerce's events itself, so its own
	// listeners do not fetch the cart it already has.
	let notifying = false;

	// Writes go one after another.
	let queue = Promise.resolve();

	const url = (path) => new URL(base + path, window.location.href).toString();

	async function request(path, options = {}) {
		const response = await fetch(url(path), {
			credentials: 'same-origin',
			...options,
			headers: { Accept: 'application/json', ...(options.headers || {}) },
		});

		// Every cart answer carries a fresh nonce for the next write.
		const fresh = response.headers.get('Nonce');

		if (fresh) {
			nonce = fresh;
		}

		const data = await response.json().catch(() => null);

		if (!response.ok) {
			const error = new Error(data?.message ? decodeText(data.message) : `Store API ${response.status}`);
			error.code = data?.code || '';
			error.fromStore = Boolean(data?.message);
			throw error;
		}

		return data;
	}

	function set(next) {
		cart = next && typeof next === 'object' ? next : null;
		listeners.forEach((listener) => listener(cart));

		return cart;
	}

	function refresh() {
		if (!loading) {
			loading = request('cart')
				.then(set)
				.finally(() => {
					loading = null;
				});
		}

		return loading;
	}

	/**
	 * Tell WooCommerce's own cart widgets (classic fragments, its Mini-Cart
	 * block) that the cart changed here.
	 *
	 * @param {boolean} added Whether a product was added (else one was removed).
	 */
	function notify(added) {
		notifying = true;

		try {
			window.jQuery?.(document.body).trigger('wc_fragment_refresh');
			document.body.dispatchEvent(
				new CustomEvent(added ? 'wc-blocks_added_to_cart' : 'wc-blocks_removed_from_cart', {
					bubbles: true,
					detail: { preserveCartData: true },
				})
			);
		} finally {
			notifying = false;
		}
	}

	/**
	 * Say a message to the page's Store Messages blocks.
	 *
	 * @param {'success'|'error'|'info'} type
	 * @param {string}                   text Plain text.
	 */
	function say(type, text) {
		const message = { type: ['success', 'error', 'info'].includes(type) ? type : 'info', text: String(text || '') };

		if (message.text) {
			messageListeners.forEach((listener) => listener(message));
		}
	}

	function onMessage(listener) {
		messageListeners.add(listener);

		return () => messageListeners.delete(listener);
	}

	function write(path, body, added = false) {
		const run = async () => {
			if (!nonce) {
				await refresh();
			}

			let next;

			try {
				next = await request(path, {
					method: 'POST',
					headers: { 'Content-Type': 'application/json', Nonce: nonce },
					body: JSON.stringify(body),
				});
			} catch (error) {
				say('error', error.message);

				throw error;
			}

			set(next);
			notify(added);

			return next;
		};

		queue = queue.catch(() => {}).then(run);

		return queue;
	}

	function onChanged() {
		if (!notifying) {
			refresh().catch(() => {});
		}
	}

	/**
	 * Start once. The cart is fetched at once when force is set (the cart
	 * page) or when there may be something in it.
	 *
	 * @param {boolean} [force] Fetch even without WooCommerce's cart cookie.
	 */
	function start(force = false) {
		if (!base) {
			base = getConfig(CART_STORE).storeApi || '';
		}

		if (!started && base) {
			started = true;

			if (window.jQuery) {
				window.jQuery(document.body).on(
					'added_to_cart removed_from_cart wc_fragments_refreshed wc_cart_emptied updated_cart_totals',
					onChanged
				);
			}

			document.body.addEventListener('wc-blocks_added_to_cart', onChanged);
			document.body.addEventListener('wc-blocks_removed_from_cart', onChanged);

			// Back/forward navigation can restore a page with an old cart.
			window.addEventListener('pageshow', (event) => {
				if (event.persisted) {
					onChanged();
				}
			});
		}

		if (base && !cart && (force || hasItemsCookie())) {
			refresh().catch(() => {});
		}
	}

	function subscribe(listener) {
		listeners.add(listener);

		return () => listeners.delete(listener);
	}

	// Each write starts the store first, so a block that only writes (Buy
	// Box) needs no start() of its own.
	const writing = (path, body, added) => {
		start();

		return write(path, body, added);
	};

	return {
		start,
		subscribe,
		refresh: () => {
			start();

			return refresh();
		},
		say,
		onMessage,
		cart: () => cart,
		updateItem: (key, quantity) => writing('cart/update-item', { key, quantity }),
		removeItem: (key) => writing('cart/remove-item', { key }),
		// variation: a variable product's choice, [{attribute, value}].
		addItem: (id, quantity = 1, variation = []) =>
			writing('cart/add-item', variation.length ? { id, quantity, variation } : { id, quantity }, true),
		// Reported as a plain change: an "added" event would open the Mini
		// Cart's drawer.
		restoreItem: (key) =>
			writing('cart/extensions', { namespace: CART_EXTENSION, data: { action: 'restore-item', key } }),
		applyCoupon: (code) => writing('cart/apply-coupon', { code }),
		removeCoupon: (code) => writing('cart/remove-coupon', { code }),
		updateShippingAddress: (address) => writing('cart/update-customer', { shipping_address: address }),
		selectShippingRate: (packageId, rateId) =>
			writing('cart/select-shipping-rate', { package_id: packageId, rate_id: rateId }),
	};
}

const cart = createCart();

/**
 * The page's one cart: start(), subscribe(), cart(), refresh() and the
 * writes, for a block's own code.
 */
export const cartStore = () => cart;

/**
 * The store module's own part of a Store API cart (CartExtension::data()).
 *
 * @param {?Object} data Store API cart.
 * @return {{free_shipping: ?Object, savings: number}} The free shipping data and the savings.
 */
export function cartExtension(data) {
	const own = data?.extensions?.[CART_EXTENSION];

	return {
		free_shipping: own?.free_shipping || null,
		savings: Number(own?.savings) || 0,
	};
}

const { state } = store(CART_STORE, {
	state: {
		cart: null,
	},
	actions: {
		refresh: () => cart.refresh(),
		addItem: (id, quantity = 1, variation = []) => cart.addItem(Number(id), Number(quantity), variation),
		updateItem: (key, quantity) => cart.updateItem(key, quantity),
		removeItem: (key) => cart.removeItem(key),
		restoreItem: (key) => cart.restoreItem(key),
		applyCoupon: (code) => cart.applyCoupon(code),
		removeCoupon: (code) => cart.removeCoupon(code),
		updateShippingAddress: (address) => cart.updateShippingAddress(address),
		selectShippingRate: (packageId, rateId) => cart.selectShippingRate(packageId, rateId),
		say: (type, text) => cart.say(type, text),
	},
});

cart.subscribe((next) => {
	state.cart = next;
});
