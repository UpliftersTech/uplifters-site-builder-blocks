/**
 * Frontend module for the Off-canvas Menu block (Interactivity API).
 *
 * Moves the drawer's layer to <body> and opens it through the shared
 * overlay store (one drawer open at a time, the page behind inert and not
 * scrolling, focus kept inside, Escape closing it and focus going back to
 * the button that opened it), from the block's own menu button or from a
 * Navigation Menu's mobile button. The overlay, the close button or a link
 * being followed close it; the overlay also covers the header, see-through
 * there, so tapping the menu button again closes it too. Submenus are
 * accordions: their button (aria-expanded) shows or hides the nested list.
 *
 * The layer moves as this module loads, before the Interactivity API
 * hydrates the page, so it is never part of the block's interactive region
 * and the header around the block keeps its own children in order.
 */

import { getElement, store } from '@wordpress/interactivity';
import { overlayStore } from '@uplifters-site-builder-blocks/overlay-store';

const ROOT = '.uplifters-site-builder-blocks-off-canvas-menu';
const P = 'uplifters-site-builder-blocks-off-canvas-menu__';

function createInstance(root) {
	const layer = document.getElementById(root.dataset.layer);
	const drawer = layer?.querySelector(`.${P}drawer`);
	if (!layer || !drawer || !root.dataset.overlay) {
		return;
	}

	const toggle = root.querySelector(`.${P}toggle`);

	let hideTimer = 0;

	const overlay = overlayStore().register(root.dataset.overlay, {
		element: layer,
		panel: drawer,
		onOpen() {
			clearTimeout(hideTimer);
			layer.hidden = false;
			// Let the closed position paint before sliding in.
			void layer.offsetWidth;
			layer.classList.add('is-open');
		},
		onClose() {
			layer.classList.remove('is-open');
			hideTimer = setTimeout(() => {
				layer.hidden = true;
			}, 260);
		},
		focus: () => drawer.querySelector(`.${P}close`) || drawer.querySelector(`.${P}link`) || drawer,
	});

	toggle?.addEventListener('click', () => overlay.toggle(toggle));

	overlayStore().subscribe((openId) => {
		toggle?.setAttribute('aria-expanded', openId === root.dataset.overlay ? 'true' : 'false');
	});

	layer.querySelectorAll('[data-close]').forEach((element) => element.addEventListener('click', () => overlay.close()));

	// Accordions.
	layer.querySelectorAll(`.${P}expand`).forEach((button) => {
		button.addEventListener('click', () => {
			const sub = document.getElementById(button.getAttribute('aria-controls'));
			const open = button.getAttribute('aria-expanded') !== 'true';

			button.setAttribute('aria-expanded', open ? 'true' : 'false');

			if (sub) {
				sub.hidden = !open;
			}
		});
	});

	// Following a link (an anchor on this page included) closes the drawer.
	layer.querySelectorAll(`.${P}link`).forEach((link) =>
		link.addEventListener('click', () => overlay.close({ restoreFocus: false }))
	);

	root.classList.add('is-ready');
}

// Out of the header and into <body>, so no ancestor with a transform,
// filter or overflow can clip the fixed layer, and the rest of the page can
// be made inert around it.
document.querySelectorAll(`${ROOT}[data-layer]`).forEach((root) => {
	const layer = document.getElementById(root.dataset.layer);

	if (layer) {
		document.body.appendChild(layer);
	}
});

store('uplifters-site-builder-blocks/off-canvas-menu', {
	callbacks: {
		start() {
			createInstance(getElement().ref);
		},
	},
});
