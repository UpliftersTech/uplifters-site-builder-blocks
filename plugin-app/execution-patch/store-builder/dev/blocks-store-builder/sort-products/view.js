/**
 * Frontend module for the Sort Products block (Interactivity API).
 *
 * The dropdown sorts as soon as an order is picked, so its Sort button is
 * hidden. Picked with the keyboard it waits for Enter or for focus to leave:
 * browsers fire change on every arrow key in a closed dropdown, and moving
 * through the orders should not reload the page at each one. The button
 * layout is plain links and needs nothing here.
 */

import { getElement, store } from '@wordpress/interactivity';

const P = 'uplifters-site-builder-blocks-sort-products__';

const KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown'];

function createInstance(root) {
	const form = root.querySelector(`.${P}form`);
	const select = form?.querySelector(`.${P}select`);

	if (!form || !select) {
		return;
	}

	const initial = select.value;
	let keyboard = false;

	const submit = () => {
		if (select.value !== initial) {
			form.submit();
		}
	};

	select.addEventListener('keydown', (event) => {
		if (KEYS.includes(event.key) || event.key.length === 1) {
			keyboard = true;
		}

		if (event.key === 'Enter') {
			event.preventDefault();
			submit();
		}
	});

	select.addEventListener('change', () => {
		if (!keyboard) {
			submit();
		}
	});

	select.addEventListener('blur', () => {
		if (keyboard) {
			keyboard = false;
			submit();
		}
	});

	select.addEventListener('pointerdown', () => {
		keyboard = false;
	});

	root.classList.add('is-ready');
}

store('uplifters-site-builder-blocks/sort-products', {
	callbacks: {
		start() {
			createInstance(getElement().ref);
		},
	},
});
