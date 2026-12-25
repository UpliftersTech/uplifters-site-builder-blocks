/**
 * Frontend module for the Store Messages block (Interactivity API).
 *
 * Shows the messages the store module's blocks say while the page is open
 * (cartStore().say(): a Store API answer such as "Only 2 left in stock"),
 * as copies of the block's own templates, so they look like the messages
 * WooCommerce queued. With several Store Messages blocks on a page, the
 * first one shows them. A message said again while it is still on screen
 * is not added twice.
 *
 * Success messages close with their dismiss button and, when set, hide by
 * themselves after a few seconds.
 */

import { getElement, store } from '@wordpress/interactivity';
import { cartStore } from '@uplifters-site-builder-blocks/cart-store';

const P = 'uplifters-site-builder-blocks-store-messages__';

function createInstance(root) {
	const list = root.querySelector(`.${P}list`);

	if (!list) {
		return;
	}

	const autoHide = Math.max(0, Number(root.dataset.autoHide) || 0);

	function remove(message) {
		if (!message.isConnected || message.classList.contains('is-leaving')) {
			return;
		}

		const hadFocus = message.contains(message.ownerDocument.activeElement);

		message.classList.add('is-leaving');

		window.setTimeout( () => {
			message.remove();

			if ( hadFocus ) {
				list.focus();
			}
		}, 200 );
	}

	function wire(message) {
		message.querySelector(`.${P}dismiss`)?.addEventListener('click', () => remove(message));

		if (autoHide && message.classList.contains('is-success')) {
			window.setTimeout(() => remove(message), autoHide * 1000);
		}
	}

	list.querySelectorAll(`.${P}message`).forEach(wire);

	return function show({ type, text }) {
		const template = root.querySelector(`.${P}template[data-type="${type}"]`);
		const message = template?.content.firstElementChild?.cloneNode(true);

		if (!message) {
			return;
		}

		const same = Array.from(list.querySelectorAll(`.${P}message.is-${type}:not(.is-leaving)`)).find(
			(item) => item.querySelector(`.${P}text`)?.textContent === text
		);

		if (same) {
			return;
		}

		message.querySelector(`.${P}text`).textContent = text;
		list.appendChild(message);
		wire(message);
	};
}

// Each block's show(); the first one shows the messages said on the page.
const shows = [];

store('uplifters-site-builder-blocks/store-messages', {
	callbacks: {
		start() {
			const show = createInstance(getElement().ref);

			if (!show) {
				return;
			}

			shows.push(show);

			if (shows.length === 1) {
				cartStore().onMessage((message) => shows[0](message));
			}
		},
	},
});
