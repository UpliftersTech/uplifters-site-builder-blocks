/**
 * Frontend module for the Navigation Menu block (Interactivity API).
 *
 * - Submenus: their button (aria-expanded) opens them; with "Open on
 *   hover" a mouse pointer opens them too, while touch always taps. Opening
 *   one closes its open siblings; a click elsewhere closes them all. A
 *   submenu that would run off the right edge opens to the left.
 * - Keyboard: Enter or Space on a submenu button opens it, ArrowDown opens
 *   it and moves into it, ArrowUp and ArrowDown move between its items,
 *   Escape closes it and puts focus back on its button.
 * - Below the mobile breakpoint the list hides behind the menu button,
 *   which opens the page's Off-canvas Menu (through the shared overlay
 *   store) or, with none on the page or "Collapse" chosen, folds the list
 *   open under it.
 */

import { getElement, store } from '@wordpress/interactivity';

import { overlayStore } from '@uplifters-site-builder-blocks/overlay-store';

const P = 'uplifters-site-builder-blocks-navigation-menu__';
const OFFCANVAS = '.uplifters-site-builder-blocks-off-canvas-menu[data-overlay]';

function createInstance(root) {
	const list = root.querySelector(`.${P}list`);
	const toggle = root.querySelector(`.${P}toggle`);

	if (!list || !toggle) {
		return;
	}

	const hover = root.dataset.openOn === 'hover';
	const breakpoint = Number(root.dataset.breakpoint) || 0;
	const narrow = window.matchMedia(`(max-width: ${breakpoint}px)`);
	const timers = new WeakMap();

	const subOf = (button) => document.getElementById(button.getAttribute('aria-controls'));
	const itemOf = (element) => element.closest(`.${P}item`);
	const buttonOf = (sub) => root.querySelector(`.${P}sub-toggle[aria-controls="${sub.id}"]`);

	function setOpen(button, open) {
		const sub = subOf(button);

		if (!sub) {
			return;
		}

		button.setAttribute('aria-expanded', open ? 'true' : 'false');
		sub.classList.toggle('is-open', open);

		if (!open) {
			// Its own open submenus close with it.
			sub.querySelectorAll(`.${P}sub-toggle[aria-expanded="true"]`).forEach((inner) => setOpen(inner, false));
			sub.classList.remove('is-flipped');

			return;
		}

		// Its open siblings close.
		const item = itemOf(button);
		Array.from(item.parentElement.children).forEach((sibling) => {
			const other = sibling !== item ? sibling.querySelector(`:scope > .${P}row > .${P}sub-toggle[aria-expanded="true"]`) : null;

			if (other) {
				setOpen(other, false);
			}
		});

		if (!narrow.matches) {
			sub.classList.remove('is-flipped');

			if (sub.getBoundingClientRect().right > document.documentElement.clientWidth) {
				sub.classList.add('is-flipped');
			}
		}
	}

	function closeAll() {
		root.querySelectorAll(`.${P}sub-toggle[aria-expanded="true"]`).forEach((button) => setOpen(button, false));
	}

	function linksIn(sub) {
		return Array.from(sub.querySelectorAll(`:scope > .${P}item > .${P}row > .${P}link`));
	}

	root.querySelectorAll(`.${P}sub-toggle`).forEach((button) => {
		const item = itemOf(button);

		button.addEventListener('click', () => setOpen(button, button.getAttribute('aria-expanded') !== 'true'));

		button.addEventListener('keydown', (event) => {
			if (event.key === 'ArrowDown') {
				event.preventDefault();
				setOpen(button, true);
				linksIn(subOf(button))[0]?.focus();
			}
		});

		if (hover) {
			item.addEventListener('pointerenter', (event) => {
				if (event.pointerType === 'mouse' && !narrow.matches) {
					clearTimeout(timers.get(item));
					setOpen(button, true);
				}
			});

			item.addEventListener('pointerleave', (event) => {
				if (event.pointerType === 'mouse' && !narrow.matches) {
					timers.set(item, setTimeout(() => setOpen(button, false), 200));
				}
			});
		}
	});

	// Inside an open submenu: arrow keys between its items, Escape out.
	root.addEventListener('keydown', (event) => {
		const sub = event.target.closest(`.${P}sub`);

		if (event.key === 'Escape') {
			const open = sub || root.querySelector(`.${P}sub.is-open`);
			const button = open ? buttonOf(open) : null;

			if (button && open.classList.contains('is-open')) {
				event.preventDefault();
				setOpen(button, false);
				button.focus();
			} else if (root.classList.contains('is-expanded')) {
				event.preventDefault();
				collapse();
				toggle.focus();
			}

			return;
		}

		if (!sub || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key) || !event.target.classList.contains(`${P}link`)) {
			return;
		}

		const links = linksIn(sub);
		const index = links.indexOf(event.target);
		const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: links.length - 1 }[event.key];

		event.preventDefault();
		links[(next + links.length) % links.length]?.focus();
	});

	document.addEventListener('click', (event) => {
		if (!root.contains(event.target)) {
			closeAll();

			if (root.classList.contains('is-expanded')) {
				collapse();
			}
		}
	});

	// Leaving the menu with Tab closes what is open.
	root.addEventListener('focusout', (event) => {
		if (event.relatedTarget && !root.contains(event.relatedTarget)) {
			closeAll();
		}
	});

	/*
	 * The menu button below the breakpoint.
	 */

	function collapse() {
		root.classList.remove('is-expanded');
		toggle.setAttribute('aria-expanded', 'false');
		closeAll();
	}

	toggle.addEventListener('click', () => {
		const offcanvas = root.dataset.mobile === 'offcanvas' ? document.querySelector(OFFCANVAS) : null;

		if (offcanvas) {
			overlayStore().open(offcanvas.dataset.overlay, toggle);

			return;
		}

		const expanded = !root.classList.contains('is-expanded');
		root.classList.toggle('is-expanded', expanded);
		toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
	});

	// The Off-canvas Menu reports whether it is open, for the button's state.
	overlayStore().subscribe((openId) => {
		const offcanvas = root.dataset.mobile === 'offcanvas' ? document.querySelector(OFFCANVAS) : null;

		if (offcanvas) {
			toggle.setAttribute('aria-expanded', openId === offcanvas.dataset.overlay ? 'true' : 'false');
		}
	});

	narrow.addEventListener?.('change', () => {
		collapse();
	});

	root.classList.add('is-ready');
}

store('uplifters-site-builder-blocks/navigation-menu', {
	callbacks: {
		start() {
			createInstance(getElement().ref);
		},
	},
});
