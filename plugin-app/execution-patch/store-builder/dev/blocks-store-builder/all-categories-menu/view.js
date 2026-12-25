/**
 * Frontend module for the All Categories Menu block (Interactivity API).
 *
 * The button opens the list on click or, set so, on hover with a mouse
 * (touch always taps). Each category with subcategories has a button
 * (aria-expanded) that opens them: a flyout beside it on wider screens,
 * folding open under it on phones; a flyout that would run off the right
 * edge opens to the left. Keyboard, as in the Navigation Menu: Enter or
 * Space opens, ArrowDown from the button moves into the list, ArrowUp and
 * ArrowDown move between items, Escape closes the innermost open part and
 * puts focus back on its button; a click elsewhere or moving focus out
 * closes it all.
 */

import { getElement, store } from '@wordpress/interactivity';

const P = 'uplifters-site-builder-blocks-all-categories-menu__';

function createInstance(root) {
	const button = root.querySelector(`.${P}button`);
	const panel = root.querySelector(`.${P}panel`);

	if (!button || !panel) {
		return;
	}

	const hover = root.dataset.openOn === 'hover';
	const phone = window.matchMedia('(max-width: 767px)');
	let leaveTimer = 0;

	const isOpen = () => root.classList.contains('is-open');
	const subOf = (toggle) => document.getElementById(toggle.getAttribute('aria-controls'));
	const linksIn = (list) => Array.from(list.querySelectorAll(`:scope > .${P}item > .${P}row > .${P}link`));

	function setSub(toggle, open) {
		const sub = subOf(toggle);

		if (!sub) {
			return;
		}

		toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
		sub.classList.toggle('is-open', open);

		if (!open) {
			sub.querySelectorAll(`.${P}sub-toggle[aria-expanded="true"]`).forEach((inner) => setSub(inner, false));
			sub.classList.remove('is-flipped');

			return;
		}

		const item = toggle.closest(`.${P}item`);
		Array.from(item.parentElement.children).forEach((sibling) => {
			const other = sibling !== item ? sibling.querySelector(`:scope > .${P}row > .${P}sub-toggle[aria-expanded="true"]`) : null;

			if (other) {
				setSub(other, false);
			}
		});

		if (!phone.matches) {
			sub.classList.remove('is-flipped');

			if (sub.getBoundingClientRect().right > document.documentElement.clientWidth) {
				sub.classList.add('is-flipped');
			}
		}
	}

	function setOpen(open) {
		root.classList.toggle('is-open', open);
		button.setAttribute('aria-expanded', open ? 'true' : 'false');

		if (!open) {
			root.querySelectorAll(`.${P}sub-toggle[aria-expanded="true"]`).forEach((toggle) => setSub(toggle, false));

			return;
		}

		// A button near the right edge opens its list to the left.
		panel.classList.remove('is-flipped');

		if (panel.getBoundingClientRect().right > document.documentElement.clientWidth) {
			panel.classList.add('is-flipped');
		}
	}

	button.addEventListener('click', () => setOpen(!isOpen()));

	button.addEventListener('keydown', (event) => {
		if (event.key === 'ArrowDown') {
			event.preventDefault();
			setOpen(true);
			linksIn(panel.querySelector(`.${P}list`))[0]?.focus();
		}
	});

	root.querySelectorAll(`.${P}sub-toggle`).forEach((toggle) => {
		toggle.addEventListener('click', () => setSub(toggle, toggle.getAttribute('aria-expanded') !== 'true'));

		if (hover) {
			const item = toggle.closest(`.${P}item`);

			item.addEventListener('pointerenter', (event) => event.pointerType === 'mouse' && !phone.matches && setSub(toggle, true));
			item.addEventListener('pointerleave', (event) => event.pointerType === 'mouse' && !phone.matches && setSub(toggle, false));
		}
	});

	if (hover) {
		root.addEventListener('pointerenter', (event) => {
			if (event.pointerType === 'mouse' && !phone.matches) {
				clearTimeout(leaveTimer);
				setOpen(true);
			}
		});

		root.addEventListener('pointerleave', (event) => {
			if (event.pointerType === 'mouse' && !phone.matches) {
				leaveTimer = setTimeout(() => setOpen(false), 200);
			}
		});
	}

	root.addEventListener('keydown', (event) => {
		if (event.key === 'Escape' && isOpen()) {
			const sub = event.target.closest(`.${P}sub.is-open`);
			const toggle = sub ? root.querySelector(`.${P}sub-toggle[aria-controls="${sub.id}"]`) : null;

			event.preventDefault();

			if (toggle) {
				setSub(toggle, false);
				toggle.focus();
			} else {
				setOpen(false);
				button.focus();
			}

			return;
		}

		const list = event.target.closest(`.${P}list, .${P}sub`);

		if (!list || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key) || !event.target.classList.contains(`${P}link`)) {
			return;
		}

		const links = linksIn(list);
		const index = links.indexOf(event.target);
		const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: links.length - 1 }[event.key];

		event.preventDefault();
		links[(next + links.length) % links.length]?.focus();
	});

	root.addEventListener('focusout', (event) => {
		if (event.relatedTarget && !root.contains(event.relatedTarget)) {
			setOpen(false);
		}
	});

	document.addEventListener('click', (event) => {
		if (isOpen() && !root.contains(event.target)) {
			setOpen(false);
		}
	});

	root.classList.add('is-ready');
}

store('uplifters-site-builder-blocks/all-categories-menu', {
	callbacks: {
		start() {
			createInstance(getElement().ref);
		},
	},
});
