/**
 * uplifters-site-builder-blocks/overlay: the drawers and the fixed parts of
 * the page, shared by every block that has one or opens one (Navigation
 * Menu, and the store module's Off-canvas Menu, Cart Drawer, Product
 * Search, Store Header and Mobile Bottom Navigation).
 *
 * - Overlays: one open at a time. Opening one closes the one already open.
 *   While one is open the rest of the page is inert (the inert attribute on
 *   everything else in <body>), keyboard focus stays inside it, the page
 *   does not scroll, and Escape closes it; focus then goes back to what
 *   opened it. Each overlay's element must sit directly in <body>, outside
 *   any Interactivity region: the block that owns it moves it there.
 *   state.openId is the open overlay's id ('' for none), for directives and
 *   for the store module Pro (Cart Drawer, Quick View), which open and close
 *   overlays through the same namespace's actions.
 * - the site module's dialogs count as open only by their live state, never by
 *   aria-modal in the HTML: a Scroll Popup Modal with aria-hidden="false",
 *   an Image Gallery lightbox that is the :target, and any <dialog open>.
 *   othersOpen() tells automatic popups to wait.
 * - Header: --uplifters-site-builder-blocks-header-height is the height of
 *   the Store Header rows that stay on screen (0 when the header does not
 *   stick), set by the Store Header; --uplifters-site-builder-blocks-header-bottom
 *   is the header's visible bottom edge, measured on the Store Header (or
 *   the header template part) when it resizes and whenever an overlay
 *   opens.
 * - Bottom offset: fixed bars at the bottom of the screen register here, in
 *   a stacking order; each gets --uplifters-site-builder-blocks-bottom-below
 *   (the height of the bars under it) and the page gets
 *   --uplifters-site-builder-blocks-bottom-offset (all of them).
 *
 * Registered once as the script module @uplifters-site-builder-blocks/overlay-store
 * (SiteFrontModules); blocks import it by that id, so the page has one.
 */

import { store } from '@wordpress/interactivity';

export const OVERLAY_STORE = 'uplifters-site-builder-blocks/overlay';

const FOCUSABLE =
	'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

function createStore() {
	const root = document.documentElement;
	const overlays = new Map();
	const listeners = new Set();
	const bars = new Map();

	let openId = '';
	let trigger = null;
	let inerted = [];
	let scroll = null;
	let header = null;
	let headerBottom = null;
	let frame = 0;

	const observer = typeof ResizeObserver === 'function' ? new window.ResizeObserver(() => schedule()) : null;

	function emit() {
		listeners.forEach((listener) => listener(openId));
	}

	/*
	 * Header and bottom bars.
	 */

	function headerElement() {
		return header || document.querySelector('header.wp-block-template-part') || null;
	}

	function measureHeader() {
		const element = headerElement();
		let edge = 0;
		if (element) { edge = headerBottom ? headerBottom() : element.getBoundingClientRect().bottom; }
		const bottom = Math.max(0, Math.round(edge));
		root.style.setProperty('--uplifters-site-builder-blocks-header-bottom', `${bottom}px`);

		return bottom;
	}

	function measureBars() {
		let below = 0;

		Array.from(bars.values())
			.sort((a, b) => a.order - b.order)
			.forEach((bar) => {
				bar.element.style.setProperty('--uplifters-site-builder-blocks-bottom-below', `${below}px`);

				const visible = bar.element.getClientRects().length > 0 && window.getComputedStyle(bar.element).position === 'fixed';
				below += visible ? bar.element.offsetHeight : 0;
			});

		root.style.setProperty('--uplifters-site-builder-blocks-bottom-offset', `${below}px`);
	}

	function schedule() {
		if (!frame) {
			frame = window.requestAnimationFrame(() => {
				frame = 0;
				measureBars();

				if (!openId) {
					measureHeader();
				}
			});
		}
	}

	/*
	 * Overlays.
	 */

	function lockScroll() {
		const gap = window.innerWidth - root.clientWidth;
		scroll = { overflow: root.style.overflow, padding: document.body.style.paddingRight };
		root.style.overflow = 'hidden';

		if (gap > 0) {
			document.body.style.paddingRight = `${gap}px`;
		}
	}

	function unlockScroll() {
		if (scroll) {
			root.style.overflow = scroll.overflow;
			document.body.style.paddingRight = scroll.padding;
			scroll = null;
		}
	}

	function setInert(layer) {
		inerted = Array.from(document.body.children).filter((element) => element !== layer && !element.inert && element.tagName !== 'SCRIPT');
		inerted.forEach((element) => {
			element.inert = true;
		});
	}

	function clearInert() {
		inerted.forEach((element) => {
			element.inert = false;
		});
		inerted = [];
	}

	function focusables(element) {
		return Array.from(element.querySelectorAll(FOCUSABLE)).filter((item) => item.getClientRects().length > 0);
	}

	function onKeydown(event) {
		const overlay = overlays.get(openId);

		if (!overlay) {
			return;
		}

		if (event.key === 'Escape') {
			event.preventDefault();
			close(openId);

			return;
		}

		if (event.key !== 'Tab') {
			return;
		}

		const items = focusables(overlay.panel);

		if (items.length === 0) {
			event.preventDefault();
			overlay.panel.focus();

			return;
		}

		const first = items[0];
		const last = items[items.length - 1];

		const active = overlay.panel.ownerDocument.activeElement;

		if (event.shiftKey && (active === first || !overlay.panel.contains(active))) {
			event.preventDefault();
			last.focus();
		} else if (!event.shiftKey && (active === last || !overlay.panel.contains(active))) {
			event.preventDefault();
			first.focus();
		}
	}

	/**
	 * @param {string}      id                Unique overlay id.
	 * @param {Object}      options
	 * @param {HTMLElement} options.element   The layer, directly in <body>.
	 * @param {HTMLElement} options.panel     The part that holds focus (the drawer).
	 * @param {Function}    [options.onOpen]  Shows the layer.
	 * @param {Function}    [options.onClose] Hides the layer.
	 * @param {Function}    [options.focus]   The element to focus once open.
	 */
	function register(id, options) {
		overlays.set(id, options);

		return {
			open: (from) => open(id, from),
			close: (settings) => close(id, settings),
			toggle: (from) => (openId === id ? close(id) : open(id, from)),
			isOpen: () => openId === id,
		};
	}

	function open(id, from) {
		const overlay = overlays.get(id);

		if (!overlay || openId === id) {
			return;
		}

		if (openId) {
			close(openId, { restoreFocus: false });
		}

		// What had focus (or the element it was opened from) has it again once closed.
		const opener = undefined === from ? overlay.element.ownerDocument.activeElement : from;

		trigger = opener instanceof window.HTMLElement ? opener : null;
		measureHeader();
		openId = id;
		lockScroll();
		setInert(overlay.element);
		overlay.onOpen?.();
		document.addEventListener('keydown', onKeydown);

		const target = overlay.focus?.() || focusables(overlay.panel)[0] || overlay.panel;
		target?.focus?.({ preventScroll: true });
		emit();
	}

	function close(id = openId, { restoreFocus = true } = {}) {
		const overlay = overlays.get(id);

		if (!overlay || openId !== id) {
			return;
		}

		openId = '';
		document.removeEventListener('keydown', onKeydown);
		clearInert();
		unlockScroll();
		overlay.onClose?.();

		if (restoreFocus && trigger && document.contains(trigger)) {
			trigger.focus({ preventScroll: true });
		}

		trigger = null;
		emit();
	}

	/**
	 * Whether any dialog is open, the site module's included, by its live state.
	 */
	function othersOpen() {
		return Boolean(
			openId ||
				document.querySelector('.uplifters-site-builder-blocks-popup-scroll-modal[aria-hidden="false"]') ||
				document.querySelector('dialog[open]') ||
				(window.location.hash && document.querySelector('.wp-block-uplifters-site-builder-blocks-image-gallery__lightbox:target'))
		);
	}

	window.addEventListener('resize', schedule);

	return {
		register,
		open,
		close,
		openId: () => openId,
		has: (id) => overlays.has(id),
		othersOpen,
		subscribe(listener) {
			listeners.add(listener);

			return () => listeners.delete(listener);
		},

		/**
		 * The Store Header, measured for the header's bottom edge.
		 *
		 * @param {HTMLElement} element  The header.
		 * @param {Function}    [bottom] Its visible bottom edge in px, when that is
		 *                               not the element's own (rows fixed to the top).
		 */
		watchHeader(element, bottom) {
			header = element;
			headerBottom = typeof bottom === 'function' ? bottom : null;
			observer?.observe(element);
			schedule();
		},

		/**
		 * @param {number} height Height of the rows that stay on screen; 0 when the header does not stick.
		 */
		setHeaderHeight(height) {
			root.style.setProperty('--uplifters-site-builder-blocks-header-height', `${Math.max(0, Math.round(height))}px`);
		},

		measureHeader,

		/**
		 * A fixed bar at the bottom of the screen.
		 *
		 * @param {string}      id      Unique id.
		 * @param {HTMLElement} element The bar.
		 * @param {number}      order   Stacking order: lower sits lower (the bottom navigation is 0).
		 */
		registerBottom(id, element, order = 0) {
			bars.set(id, { element, order });
			observer?.observe(element);
			schedule();

			return () => {
				bars.delete(id);
				observer?.unobserve(element);
				schedule();
			};
		},
	};
}

const page = createStore();

/**
 * The page's one overlay store: register(), open(), close(), subscribe(),
 * the header and the bottom bars, for a block's own code.
 */
export const overlayStore = () => page;

const { state } = store(OVERLAY_STORE, {
	state: {
		openId: '',
	},
	actions: {
		open: (id, from) => page.open(id, from),
		close: (id) => page.close(id),
		toggle: (id, from) => (page.openId() === id ? page.close(id) : page.open(id, from)),
	},
});

page.subscribe((openId) => {
	state.openId = openId;
});
