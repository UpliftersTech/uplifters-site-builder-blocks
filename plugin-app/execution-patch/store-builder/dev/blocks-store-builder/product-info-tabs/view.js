/**
 * Frontend module for the Product Info Tabs block (Interactivity API): turns
 * its accordion into ARIA tabs where the block's Layout asks for tabs.
 *
 * render.php prints an accordion of native <details>, which works with no
 * script, and a tablist (hidden) with one button per tab. Here, while tabs
 * apply (Layout Tabs, or Tabs → Accordion from the breakpoint width up):
 * - the tablist shows and the <summary> titles hide (CSS, .is-tabs);
 * - each panel becomes a tabpanel labelled by its tab;
 * - one tab is selected at a time, and only its <details> is open;
 * - Left/Right arrows move between tabs (and select them), Home/End jump to
 *   the first/last.
 * Below the breakpoint the block goes back to the accordion as printed.
 */

import { getElement, store, withSyncEvent } from '@wordpress/interactivity';

const PREFIX = 'uplifters-site-builder-blocks-product-info-tabs';

// One set of tabs per block element.
const blocks = new WeakMap();

const tabsOf = (element) => blocks.get(element.closest(`.${PREFIX}`));

function createTabs(root) {
	const tablist = root.querySelector(`.${PREFIX}__tabs`);
	const tabs = tablist ? Array.from(tablist.querySelectorAll(`.${PREFIX}__tab`)) : [];
	const items = Array.from(root.querySelectorAll(`.${PREFIX}__group > .${PREFIX}__item`));

	if (!tablist || tabs.length === 0 || tabs.length !== items.length) {
		return null;
	}

	const panels = items.map((item) => item.querySelector(`.${PREFIX}__panel`));
	const layout = root.dataset.layout;
	const breakpoint = Number(root.dataset.breakpoint) || 768;
	const query = layout === 'tabs-accordion' ? window.matchMedia(`(min-width: ${breakpoint}px)`) : null;

	let active = false;

	const select = (index, focus = false) => {
		tabs.forEach((tab, i) => {
			const selected = i === index;

			tab.setAttribute('aria-selected', selected ? 'true' : 'false');
			tab.tabIndex = selected ? 0 : -1;
			items[i].open = selected;
		});

		if (focus) {
			tabs[index].focus();
		}
	};

	const enable = () => {
		active = true;
		root.classList.add('is-tabs');
		tablist.hidden = false;

		panels.forEach((panel, i) => {
			panel?.setAttribute('role', 'tabpanel');
			panel?.setAttribute('aria-labelledby', tabs[i].id);
			panel?.setAttribute('tabindex', '0');
		});

		// The tab whose panel is open, else the first: a row of tabs always
		// shows one panel.
		const open = items.findIndex((item) => item.open);

		select(open === -1 ? 0 : open);
	};

	const disable = () => {
		active = false;
		root.classList.remove('is-tabs');
		tablist.hidden = true;

		panels.forEach((panel) => {
			panel?.removeAttribute('role');
			panel?.removeAttribute('aria-labelledby');
			panel?.removeAttribute('tabindex');
		});
	};

	const apply = () => {
		const wantTabs = layout === 'tabs' || Boolean(query?.matches);

		if (wantTabs && !active) {
			enable();
		} else if (!wantTabs && active) {
			disable();
		}
	};

	query?.addEventListener('change', apply);
	apply();

	return { tabs, select };
}

store('uplifters-site-builder-blocks/product-info-tabs', {
	actions: {
		select(event) {
			const tabs = tabsOf(getElement().ref);
			const index = tabs ? tabs.tabs.indexOf(event.target.closest(`.${PREFIX}__tab`)) : -1;

			if (index !== -1) {
				tabs.select(index);
			}
		},

		key: withSyncEvent((event) => {
			const tablist = getElement().ref;
			const tabs = tabsOf(tablist);
			const current = tabs ? tabs.tabs.indexOf(tablist.ownerDocument.activeElement) : -1;

			if (current === -1) {
				return;
			}

			const count = tabs.tabs.length;
			const rtl = window.getComputedStyle(tablist).direction === 'rtl';
			const next = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[event.key];
			let index = -1;

			if (next) {
				index = (current + next + count) % count;
			} else if (event.key === 'Home') {
				index = 0;
			} else if (event.key === 'End') {
				index = count - 1;
			}

			if (index !== -1) {
				event.preventDefault();
				tabs.select(index, true);
			}
		}),
	},

	callbacks: {
		start() {
			const root = getElement().ref;
			const tabs = createTabs(root);

			if (tabs) {
				blocks.set(root, tabs);
			}
		},
	},
});
