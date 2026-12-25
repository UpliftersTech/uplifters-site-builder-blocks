/**
 * uplifters-site-builder-blocks/wishlist: the wishlist on the front end,
 * shared by the Wishlist Counter, Wishlist Button and Wishlist Page blocks
 * and the wishlist hearts on the product cards (Product Catalog, Product List,
 * Product Carousel, Best Sellers, New Arrivals, Recently Viewed).
 *
 * state.ids is the saved product ids, newest first; the actions add,
 * remove and toggle them. The store module Pro (Save for Later, the Wishlist
 * Counter's preview) uses the same namespace.
 *
 * Where the list lives comes from the data-uplifters-wishlist attribute that
 * render.php prints (WishlistStore::config()): a guest's list stays in
 * localStorage; a logged-in customer's starts from the ids printed with it
 * and changes through the REST route. A list made as a guest joins the
 * account's list on the first page after logging in.
 *
 * Registered once as the script module @uplifters-site-builder-blocks/wishlist-store
 * (FrontModules); blocks import it by that id, so the page has one list and
 * one set of listeners.
 */

import { store } from '@wordpress/interactivity';

export const WISHLIST_STORE = 'uplifters-site-builder-blocks/wishlist';

const STORAGE_KEY = 'uplifters-site-builder-blocks-wishlist';
const CONFIG_SELECTOR = '[data-uplifters-wishlist]';
const TOGGLE_SELECTOR = '[data-uplifters-wishlist-toggle]';

// Same limit as WishlistStore::MAX_ITEMS.
const MAX_ITEMS = 100;

// Same as WishlistStore::clean(): unique positive ids, newest first.
const clean = (list) =>
	Array.from(
		new Set(
			(Array.isArray(list) ? list : [])
				.map((id) => Math.trunc(Number(id)))
				.filter((id) => id > 0)
		)
	).slice(0, MAX_ITEMS);

function readLocal() {
	try {
		return clean(JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]'));
	} catch {
		return [];
	}
}

function writeLocal(ids) {
	try {
		if (ids.length) {
			window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
		} else {
			window.localStorage.removeItem(STORAGE_KEY);
		}
	} catch {
		// Private browsing or storage switched off: the list lasts as long as
		// the page does.
	}
}

function readConfig() {
	const element = document.querySelector(CONFIG_SELECTOR);

	try {
		const config = JSON.parse(element?.dataset.upliftersWishlist || '{}');

		return config && typeof config === 'object' ? config : {};
	} catch {
		return {};
	}
}

function createStore() {
	const listeners = new Set();

	let config = {};
	let ids = [];
	let started = false;

	// Account writes go one after another, so their answers come back in the
	// order they were made.
	let queue = Promise.resolve();

	const onAccount = () => Boolean(config.user && config.rest && config.nonce);
	const has = (id) => ids.includes(Math.trunc(Number(id)));

	function syncToggles() {
		document.querySelectorAll(TOGGLE_SELECTOR).forEach((button) => {
			const saved = has(button.dataset.productId);
			const label = saved ? button.dataset.labelRemove : button.dataset.labelAdd;

			button.hidden = false;
			button.setAttribute('aria-pressed', saved ? 'true' : 'false');

			if (label) {
				button.setAttribute('aria-label', label);
			}
		});
	}

	function emit() {
		syncToggles();
		state.ids = ids.slice();
		listeners.forEach((listener) => listener(ids.slice()));
	}

	function send(action, changed) {
		const request = () =>
			fetch(config.rest, {
				method: 'POST',
				credentials: 'same-origin',
				headers: {
					Accept: 'application/json',
					'Content-Type': 'application/json',
					'X-WP-Nonce': config.nonce,
				},
				body: JSON.stringify({ action, ids: changed }),
			}).then((response) => {
				if (!response.ok) {
					throw new Error(`Wishlist ${response.status}`);
				}

				return response.json();
			});

		queue = queue.catch(() => {}).then(request);

		return queue;
	}

	// The change shows at once; on the account it is put back if the site
	// turns it down.
	function commit(next, action, changed) {
		const before = ids;

		ids = clean(next);
		emit();

		if (!onAccount()) {
			writeLocal(ids);

			return Promise.resolve(ids.slice());
		}

		return send(action, changed)
			.then((data) => {
				ids = clean(data?.ids);
				emit();

				return ids.slice();
			})
			.catch((error) => {
				ids = before;
				emit();

				throw error;
			});
	}

	function add(list) {
		const changed = clean([].concat(list)).filter((id) => !has(id));

		return changed.length ? commit([...changed, ...ids], 'add', changed) : Promise.resolve(ids.slice());
	}

	function remove(list) {
		const changed = clean([].concat(list)).filter(has);

		return changed.length
			? commit(ids.filter((id) => !changed.includes(id)), 'remove', changed)
			: Promise.resolve(ids.slice());
	}

	const toggle = (id) => (has(id) ? remove(id) : add(id));

	function onClick(event) {
		const button = event.target instanceof window.Element ? event.target.closest(TOGGLE_SELECTOR) : null;

		if (!button) {
			return;
		}

		event.preventDefault();

		const id = Number(button.dataset.productId);

		if (!has(id)) {
			// Restarts the little pop, even on a quick second click.
			button.classList.remove('is-bumping');
			void button.offsetWidth;
			button.classList.add('is-bumping');
		}

		toggle(id).catch(() => {});
	}

	function start() {
		if (started) {
			return;
		}

		started = true;
		config = readConfig();

		if (onAccount()) {
			ids = clean(config.ids);

			const guest = readLocal().filter((id) => !has(id));

			if (guest.length) {
				commit([...guest, ...ids], 'add', guest)
					.then(() => writeLocal([]))
					.catch(() => {});
			} else {
				writeLocal([]);
			}
		} else {
			ids = readLocal();

			// The list changed in another tab.
			window.addEventListener('storage', (event) => {
				if (event.key === STORAGE_KEY) {
					ids = readLocal();
					emit();
				}
			});
		}

		document.addEventListener('click', onClick);
		emit();
	}

	function subscribe(listener) {
		listeners.add(listener);

		return () => listeners.delete(listener);
	}

	return {
		start,
		// For hearts drawn after the page loaded (Recently Viewed, the
		// Wishlist Page): show them with the right state.
		sync: syncToggles,
		has,
		ids: () => ids.slice(),
		add,
		remove,
		toggle,
		subscribe,
	};
}

const wishlist = createStore();

/**
 * The page's one wishlist. Call start() once a block that shows it starts.
 */
export const wishlistStore = () => wishlist;

const { state } = store(WISHLIST_STORE, {
	state: {
		ids: [],
	},
	actions: {
		add: (list) => wishlist.add(list),
		remove: (list) => wishlist.remove(list),
		toggle: (id) => wishlist.toggle(id),
	},
});
