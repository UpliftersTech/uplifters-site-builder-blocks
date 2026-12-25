/**
 * Frontend module for the Shop Toolbar block (Interactivity API).
 *
 * The grid/list switch: it changes the first Product Catalog on the page
 * between grid and list cards with the grid's is-view-list class (CSS only,
 * so nothing is drawn again), and keeps the shopper's choice in their
 * browser for the next pages. With no Product Catalog on the page the switch
 * stays hidden.
 */

import { getElement, store } from '@wordpress/interactivity';

const P = 'uplifters-site-builder-blocks-shop-toolbar__';
const GRID = '.uplifters-site-builder-blocks-product-catalog';
const STORAGE_KEY = 'uplifters-site-builder-blocks-shop-view';

function readView() {
	try {
		const view = window.localStorage.getItem(STORAGE_KEY);

		return view === 'grid' || view === 'list' ? view : '';
	} catch {
		return '';
	}
}

function saveView(view) {
	try {
		window.localStorage.setItem(STORAGE_KEY, view);
	} catch {
		// Storage switched off: the choice lasts for this page.
	}
}

function createInstance(root) {
	const views = root.querySelector(`.${P}views`);
	const grid = document.querySelector(GRID);

	if (!views || !grid) {
		return;
	}

	const buttons = Array.from(views.querySelectorAll(`.${P}view`));

	function show(view) {
		grid.classList.toggle('is-view-list', view === 'list');
		buttons.forEach((button) => button.setAttribute('aria-pressed', button.dataset.view === view ? 'true' : 'false'));
	}

	buttons.forEach((button) =>
		button.addEventListener('click', () => {
			show(button.dataset.view);
			saveView(button.dataset.view);
		})
	);

	show(readView() || root.dataset.defaultView || 'grid');
	views.hidden = false;
}

store('uplifters-site-builder-blocks/shop-toolbar', {
	callbacks: {
		start() {
			createInstance(getElement().ref);
		},
	},
});
