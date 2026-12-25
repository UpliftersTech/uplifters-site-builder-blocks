import { useEffect, useRef, useState } from '@wordpress/element';
import { motion } from 'motion/react';

export const EASE = [0.22, 1, 0.36, 1];
export const SOFT_EASE = [0.16, 1, 0.3, 1];
export const DEVICE_ORDER = ['desktop', 'tablet', 'mobile'];
export const THEME_ORDER = ['violet', 'sunset', 'forest'];


export function cn(...parts) {
	return parts.filter(Boolean).join(' ');
}

/*
 * The dashboard asks before anything that changes the whole site or can't be
 * taken back (an undo, a delete, an import), and says when a request failed,
 * with the browser's own dialogs: plain, always on top, and the same in every
 * screen. These two are the only places that call them.
 */

/**
 * Asks before going on.
 *
 * @param {string} question What happens, as a question.
 * @return {boolean} Whether the person said yes.
 */
export function confirmed(question) {
	// eslint-disable-next-line no-alert -- The dashboard's confirms are the browser's own on purpose (see above).
	return window.confirm(question);
}

/**
 * Says something the person must see now, such as why a request failed.
 *
 * @param {string} message The words.
 */
export function tell(message) {
	// eslint-disable-next-line no-alert -- The dashboard's messages are the browser's own on purpose (see above).
	window.alert(message);
}

const TOLD = 'uplifters-site-builder-blocks-told';

/** What reloadDashboard() left for the cards to say, read once. */
const told = (() => {
	try {
		const words = JSON.parse(window.sessionStorage.getItem(TOLD)) || {};

		window.sessionStorage.removeItem(TOLD);

		return words;
	} catch {
		return {};
	}
})();

/**
 * What a card has to say about something done just before this page load.
 *
 * @param {string} card The card's name.
 * @return {string} The words, or ''.
 */
export const toldBeforeLoad = (card) => told[card] || '';

/**
 * Loads the dashboard again where it is, once a setup, its undo or a launch
 * has changed the site: every switch, card and count is then as it is now.
 *
 * @param {Object} options
 * @param {Object} options.say  What a card says after it: { card: words }.
 * @param {string} options.open A setup to open after it ('store-setup'), or ''.
 */
export function reloadDashboard({ say = {}, open = '' } = {}) {
	const url = new URL(window.location.href);

	// A link that opened a setup would open it again.
	['site-setup', 'store-setup'].forEach((setup) => url.searchParams.delete(setup));

	if (open) { url.searchParams.set(open, 'open'); }

	try {
		window.sessionStorage.setItem(TOLD, JSON.stringify(say));
	} catch {
		// Storage is blocked in this browser: only the words are missing.
	}

	window.history.replaceState(window.history.state, '', url.toString());
	window.location.reload();
}

export function Dashicon({ icon }) {
	return <span className={`dashicons dashicons-${icon}`} aria-hidden="true" />;
}


export function revealProps(delay = 0) {
	return {
		initial: { opacity: 0, y: 22, filter: 'blur(8px)' },
		whileInView: { opacity: 1, y: 0, filter: 'blur(0px)' },
		viewport: { once: true, amount: 0.18 },
		transition: { duration: 0.55, delay, ease: EASE },
	};
}

/**
 * Class name of a part of a Home's spotlight demo (settings-form.css and
 * each product's own sheet).
 *
 * @param {string} name Part name, such as 'bar' or 'slot'.
 * @return {string} Class name.
 */
export const demoPart = (name) => `uplifters-site-builder-blocks-demo-${name}`;

/**
 * Bare <i> elements, the bars and blocks a demo's pictures are made of.
 *
 * @param {number} count How many.
 * @return {Array} Elements.
 */
export const demoBars = (count) => Array.from({ length: count }, (_, index) => <i key={index} />);

/**
 * Whether an element has been on screen, for what is only asked of the site
 * once someone sees it. A panel that is not open never is.
 *
 * @param {Object} ref  Ref to the element.
 * @param {string} near How far from the screen counts, as an observer's margin.
 * @return {boolean} Whether it has been.
 */
export function useSeen( ref, near = '0px' ) {
	const [ seen, setSeen ] = useState( false );

	useEffect( () => {
		const node = ref.current;

		if ( ! node || ! ( 'IntersectionObserver' in window ) ) {
			setSeen( true );
			return undefined;
		}

		const observer = new window.IntersectionObserver(
			( [ entry ] ) => {
				if ( ! entry.isIntersecting ) {
					return;
				}

				setSeen( true );
				observer.disconnect();
			},
			{ rootMargin: near }
		);

		observer.observe( node );

		return () => observer.disconnect();
	}, [ ref, near ] );

	return seen;
}

/**
 * Whether an element is on screen while the browser tab is visible, so a
 * demo plays only while someone can see it.
 *
 * @param {Object} ref Ref to the element.
 * @return {boolean} Whether it is in view.
 */
export function useInView(ref) {
	const [inView, setInView] = useState(false);

	useEffect(() => {
		const node = ref.current;

		if (!node || !('IntersectionObserver' in window)) {
			setInView(true);
			return undefined;
		}

		let onScreen = false;
		const update = () => setInView(onScreen && 'visible' === document.visibilityState);
		const observer = new window.IntersectionObserver(([entry]) => {
			onScreen = entry.isIntersecting;
			update();
		}, { threshold: 0.3 });

		observer.observe(node);
		document.addEventListener('visibilitychange', update);

		return () => {
			observer.disconnect();
			document.removeEventListener('visibilitychange', update);
		};
	}, [ref]);

	return inView;
}

export function panelEnterProps() {
	return {
		initial: { opacity: 0, y: 16 },
		animate: { opacity: 1, y: 0 },
		exit: { opacity: 0, y: -8 },
		transition: { duration: 0.38, ease: EASE },
	};
}


export function SectionHeading({ eyebrow, title, children }) {
	return (
		<div className="uplifters-site-builder-blocks-section-heading">
			<div>{eyebrow ? <span>{eyebrow}</span> : null}<h2>{title}</h2></div>
			{children ? <p>{children}</p> : null}
		</div>
	);
}

/**
 * A dashboard page's URL opened on one of its tabs, from the page's plain
 * URL. The same query arguments SidebarMenuRegister::page_url() writes:
 * tab, section (an internal tab) and module (a switch to point at).
 *
 * @param {string} base             Plain URL of the page (data.urls.home or .manage).
 * @param {Object} location         Where to open it; empty parts are left out.
 * @param {string} location.tab     Tab.
 * @param {string} location.section Internal tab.
 * @param {string} location.module  Switch to point at.
 * @return {string} URL, or '' without a base.
 */
export function pageUrl(base, { tab = '', section = '', module = '' } = {}) {
	if (!base) { return ''; }

	const url = new URL(base, window.location.href);

	Object.entries({ tab, section, module }).forEach(([key, value]) => {
		if (value) {
			url.searchParams.set(key, value);
		} else {
			url.searchParams.delete(key);
		}
	});

	return url.toString();
}

/**
 * A tab's label, bold when its tab is chosen. A hidden bold copy holds the
 * label at its bold width, so choosing a tab never shifts the row.
 *
 * @param {Object} props
 * @param {string} props.children Label.
 */
export function TabLabel({ children }) {
	return <span className="uplifters-site-builder-blocks-tab-label" data-label={children}>{children}</span>;
}

/**
 * For a row of tabs that scrolls sideways when it runs out of room: marks
 * the row has-more-start / has-more-end while tabs are hidden past that edge
 * (the CSS fades the edge as a cue), and scrolls the chosen tab into view.
 * Edges are logical, so it reads the same in right-to-left admin.
 *
 * @param {Object} rowRef    Ref to the row.
 * @param {string} activeKey Id of the chosen tab.
 */
export function useScrollCue(rowRef, activeKey) {
	useEffect(() => {
		const row = rowRef.current;
		if (!row) { return undefined; }

		const update = () => {
			const max = row.scrollWidth - row.clientWidth;
			const scrolled = Math.abs(row.scrollLeft);

			row.classList.toggle('has-more-start', max > 1 && scrolled > 1);
			row.classList.toggle('has-more-end', max > 1 && scrolled < max - 1);
		};

		update();
		row.addEventListener('scroll', update, { passive: true });
		window.addEventListener('resize', update);

		const observer =
			'ResizeObserver' in window
				? new window.ResizeObserver( update )
				: null;
		if ( observer ) {
			observer.observe( row );
		}

		return () => {
			row.removeEventListener('scroll', update);
			window.removeEventListener('resize', update);
			if (observer) { observer.disconnect(); }
		};
	}, [rowRef]);

	// Only the row scrolls, never the page.
	useEffect(() => {
		const row = rowRef.current;
		const tab = row ? row.querySelector('[aria-selected="true"]') : null;
		if (!row || !tab || row.scrollWidth <= row.clientWidth) { return; }

		const room = 24;
		const rowBox = row.getBoundingClientRect();
		const tabBox = tab.getBoundingClientRect();

		if (tabBox.left < rowBox.left + room) {
			row.scrollLeft -= rowBox.left + room - tabBox.left;
		} else if (tabBox.right > rowBox.right - room) {
			row.scrollLeft += tabBox.right - (rowBox.right - room);
		}
	}, [rowRef, activeKey]);
}

/**
 * A row of folder tabs inside a panel, for a part of a page that has parts
 * of its own: the products on Home's spotlight and Apps. Each
 * tab is an icon and a label
 * tinted with its own colours: a tab whose className carries a product
 * class (uplifters-site-builder-blocks-product-{id}, dashboard-apps.css)
 * takes that product's colours, any other the dashboard violet. The chosen
 * one turns white, its label bold, and opens into the framed pane the caller
 * renders under it, with an accent bar along its top. Styled in
 * dashboard-shell.css with the rest of the shared chrome.
 *
 * Ids follow the header tabs: a button is `${idPrefix}-tab-${id}` and
 * controls `${idPrefix}-${id}`, the panel the caller renders.
 *
 * @param {Object}   props
 * @param {string}   props.idPrefix       Prefix for the tab and panel ids.
 * @param {string}   props.label          Accessible name of the tab list.
 * @param {Array}    props.tabs           Tabs as { id, label, icon, className? }.
 * @param {string}   props.activeTab      Id of the selected tab.
 * @param {Function} props.onChange       Called with the id of the tab chosen.
 * @param {boolean}  props.mountedPanels  Whether every tab's panel is in the
 *                                        page. When only the chosen one is,
 *                                        only its tab names it in aria-controls.
 * @param {string}   props.accentLayoutId Set to slide the accent bar from tab
 *                                        to tab with Motion (Home); unset, it
 *                                        stays still.
 * @param {string}   props.className      Extra class for the row.
 */
export function SubTabs({ idPrefix, label, tabs, activeTab, onChange, mountedPanels = true, accentLayoutId = '', className = '' }) {
	const rowRef = useRef(null);
	const tabRefs = useRef({});

	useScrollCue(rowRef, activeTab);

	// The row scrolls sideways on phones; both arrow pairs move between tabs.
	function onKeyDown(event, index) {
		const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
		let next = null;

		if (step) { next = (index + step + tabs.length) % tabs.length; }
		if (event.key === 'Home') { next = 0; }
		if (event.key === 'End') { next = tabs.length - 1; }
		if (next === null) { return; }

		event.preventDefault();
		onChange(tabs[next].id);
		window.requestAnimationFrame(() => tabRefs.current[tabs[next].id]?.focus());
	}

	return (
		<div ref={rowRef} className={cn('uplifters-site-builder-blocks-subtabs', className)} role="tablist" aria-label={label}>
			{tabs.map((tab, index) => {
				const isActive = tab.id === activeTab;

				return (
					<button
						key={tab.id}
						id={`${idPrefix}-tab-${tab.id}`}
						ref={(node) => { tabRefs.current[tab.id] = node; }}
						className={cn('uplifters-site-builder-blocks-subtab', tab.className, isActive && 'is-active')}
						type="button"
						role="tab"
						aria-selected={isActive}
						aria-controls={mountedPanels || isActive ? `${idPrefix}-${tab.id}` : undefined}
						tabIndex={isActive ? 0 : -1}
						onClick={() => onChange(tab.id)}
						onKeyDown={(event) => onKeyDown(event, index)}
					>
						{isActive && accentLayoutId ? (
							<motion.span
								layoutId={accentLayoutId}
								className="uplifters-site-builder-blocks-subtab-accent"
								aria-hidden="true"
								transition={{ duration: 0.36, ease: SOFT_EASE }}
							/>
						) : null}
						{isActive && !accentLayoutId ? (
							<span className="uplifters-site-builder-blocks-subtab-accent" aria-hidden="true" />
						) : null}
						<span className="uplifters-site-builder-blocks-subtab-icon" aria-hidden="true"><Dashicon icon={tab.icon} /></span>
						<TabLabel>{tab.label}</TabLabel>
					</button>
				);
			})}
		</div>
	);
}
