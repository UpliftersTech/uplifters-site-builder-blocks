/**
 * Frontend module for the Store Header Layout block (Interactivity API).
 *
 * Sticky: once the rows the setting keeps (the main row; the main and
 * bottom rows; or the whole header) reach the top of the screen, below the
 * admin bar, they are fixed there, one under the other, and a placeholder
 * of their height takes their place, so the page does not jump; the rows
 * that are not kept scroll away. The last kept row gets the shadow.
 *
 * Through the shared overlay store it publishes
 * --uplifters-site-builder-blocks-header-height (the kept rows' height, 0
 * without sticky) and the header's visible bottom edge, which the drawers
 * open below.
 */

import { getElement, store } from '@wordpress/interactivity';

import { overlayStore } from '@uplifters-site-builder-blocks/overlay-store';

// A row is a Group Layout with this class, and is-top, is-main or is-bottom.
const ROW = '.uplifters-site-builder-blocks-store-header-layout__row';
const P = 'uplifters-site-builder-blocks-store-header-layout__';

const KEPT = {
	off: [],
	main: ['main'],
	'main-bottom': ['main', 'bottom'],
	all: ['top', 'main', 'bottom'],
};

const visible = (element) => element.getClientRects().length > 0;

function adminBarHeight() {
	const bar = document.getElementById('wpadminbar');

	// The admin bar scrolls away on narrow screens, where it is not fixed.
	if (!bar || window.getComputedStyle(bar).position !== 'fixed') {
		return 0;
	}

	const value = window.getComputedStyle(document.documentElement).getPropertyValue('--wp-admin--admin-bar--height');

	return parseFloat(value) || bar.offsetHeight || 0;
}

function createInstance(root) {
	const rows = Array.from(root.querySelectorAll(`:scope > ${ROW}`));
	const overlays = overlayStore();
	const keptNames = KEPT[root.dataset.sticky] || [];
	const kept = rows.filter((row) => keptNames.some((name) => row.classList.contains(`is-${name}`)));

	// The kept rows that show on this screen.
	const shownKept = () => kept.filter(visible);

	function bottomEdge() {
		const fixed = shownKept().filter((row) => row.classList.contains('is-fixed'));
		const last = fixed[fixed.length - 1];

		return last ? last.getBoundingClientRect().bottom : root.getBoundingClientRect().bottom;
	}

	overlays.watchHeader(root, bottomEdge);

	if (!kept.length) {
		overlays.setHeaderHeight(0);
		return;
	}

	// A placeholder before each kept row holds its place while it is fixed.
	const placeholders = kept.map((row) => {
		const placeholder = document.createElement('div');
		placeholder.className = `${P}placeholder`;
		placeholder.hidden = true;
		placeholder.setAttribute('aria-hidden', 'true');
		row.parentNode.insertBefore(placeholder, row);

		return placeholder;
	});

	let stuck = false;
	let frame = 0;

	function keptHeight() {
		return shownKept().reduce((total, row) => total + row.offsetHeight, 0);
	}

	function stick(on) {
		const top = adminBarHeight();
		const shown = shownKept();
		let offset = top;

		kept.forEach((row, index) => {
			const placeholder = placeholders[index];
			const isShown = shown.includes(row);

			if (on && isShown) {
				placeholder.style.height = `${row.offsetHeight}px`;
				placeholder.hidden = false;
				row.classList.add('is-fixed');
				row.style.top = `${offset}px`;
				offset += row.offsetHeight;
			} else {
				placeholder.hidden = true;
				row.classList.remove('is-fixed');
				row.style.top = '';
			}

			row.classList.toggle('is-last-kept', on && isShown && row === shown[shown.length - 1]);
		});

		root.classList.toggle('is-stuck', on);
		stuck = on;
	}

	function update() {
		frame = 0;

		const shown = shownKept();

		if (!shown.length) {
			if (stuck) {
				stick(false);
			}

			overlays.setHeaderHeight(0);
			return;
		}

		// Where the first kept row starts in the page: its placeholder while
		// fixed, itself otherwise.
		const first = shown[0];
		const anchor = stuck ? placeholders[kept.indexOf(first)] : first;
		const shouldStick = anchor.getBoundingClientRect().top <= adminBarHeight();

		if (shouldStick !== stuck) {
			stick(shouldStick);
		}

		overlays.setHeaderHeight(keptHeight());
	}

	const schedule = () => {
		if (!frame) {
			frame = window.requestAnimationFrame(update);
		}
	};

	window.addEventListener('scroll', schedule, { passive: true });
	window.addEventListener('resize', () => {
		// Row heights can change with the width: measure afresh.
		if (stuck) {
			stick(false);
		}

		schedule();
	});

	if (typeof ResizeObserver === 'function') {
		const observer = new window.ResizeObserver(schedule);
		kept.forEach((row) => observer.observe(row));
	}

	update();
}

store('uplifters-site-builder-blocks/store-header-layout', {
	callbacks: {
		start() {
			createInstance(getElement().ref);
		},
	},
});
