/*
 * Bringing the block sidebar to a Column's Column Styles, the way the Row's
 * three-dot buttons (row/edit.js), the Column Styles picker and a click on a
 * column in the canvas (edit.js) all do: the Column selected, the sidebar
 * open, its Styles on show with the Column Styles accordion open.
 *
 * Kept here, next to the Column, and imported by the Row: both are parts of the
 * Group Layout.
 */
import { __ } from '@wordpress/i18n';
import { useEffect, useState } from '@wordpress/element';

// How many frames in a row a Column's Column Styles must stay on show before
// showStylesTab stops bringing the sidebar to it.
const STYLES_TAB_SETTLE_FRAMES = 15;

// The longest showStylesTab keeps at it, in frames.
const STYLES_TAB_MAX_FRAMES = 120;

/*
 * Every Column's Column Styles carries this on its first line, with the
 * Column's clientId, so the sidebar can be checked from anywhere for the one
 * that is on show.
 */
export const COLUMN_PANEL_ATTRIBUTE = 'data-group-layout-column-panel';

/*
 * Whether the Column's accordions — Column Count, Column Width and Column
 * Height (Settings), Column Styles and its Shadow (Styles) — are open. Shared
 * by every Column, so going from one column to the next keeps what was open:
 * the sidebar of the next column looks the same, only its values change.
 */
const panelState = {
	columnCount: true,
	columnWidth: false,
	columnHeight: false,
	columnStyles: true,
	shadow: false,
};
const panelListeners = new Set();

/**
 * Opens or closes one of the shared accordions, in every Column.
 * @param {string}  key    A key of panelState.
 * @param {boolean} isOpen Open or closed.
 */
export function setColumnPanelOpen( key, isOpen ) {
	if ( panelState[ key ] === isOpen ) {
		return;
	}

	panelState[ key ] = isOpen;
	panelListeners.forEach( ( listener ) => listener() );
}

/**
 * Whether one of the shared accordions is open, and a way to open or close it.
 * @param {string} key A key of panelState.
 * @return {Array} [ isOpen, setOpen ].
 */
export function useColumnPanelOpen( key ) {
	const [ isOpen, setIsOpen ] = useState( () => panelState[ key ] );

	useEffect( () => {
		const listener = () => setIsOpen( panelState[ key ] );

		panelListeners.add( listener );
		listener();

		return () => {
			panelListeners.delete( listener );
		};
	}, [ key ] );

	return [ isOpen, ( value ) => setColumnPanelOpen( key, !! value ) ];
}

/**
 * Whether a Column's Column Styles can be seen in the sidebar: mounted, in the
 * tab that is open, its accordion open.
 * @param {string} clientId The Column.
 */
export const isColumnStylesShown = ( clientId ) => {
	const element = window.document.querySelector(
		`[${ COLUMN_PANEL_ATTRIBUTE }="${ clientId }"]`
	);

	return !! element && element.getClientRects().length > 0;
};

/**
 * The block sidebar's Styles tab, if the sidebar shows tabs at all. Found by
 * its id (core's tabs end theirs with the tab's name) or, failing that, by
 * core's own label for it. A Column has Settings (Column Count) and Styles
 * (Column Styles), so core shows its sidebar with tabs, Settings first.
 * @param {Document} doc The editor page's document.
 * @return {?Element} The tab.
 */
const findStylesTab = ( doc ) => {
	const tabs = Array.from(
		doc.querySelectorAll( '.block-editor-block-inspector [role="tab"]' )
	);
	// Core's own string (no text domain), to match core's label.
	const label = __( 'Styles' );

	return (
		tabs.find( ( tab ) => /-styles$/.test( tab.id ) ) ||
		tabs.find(
			( tab ) =>
				tab.getAttribute( 'aria-label' ) === label ||
				tab.textContent.trim() === label
		) ||
		null
	);
};

/**
 * Opens the editor's block sidebar if another sidebar, or none, is open. The
 * post and site editors share it since WordPress 6.6; an editor without it is
 * left as it is.
 * @param {Object} registry The data registry.
 */
const openBlockSidebar = ( registry ) => {
	try {
		const area = registry.select( 'core/interface' );

		if (
			area &&
			typeof area.getActiveComplementaryArea === 'function' &&
			'edit-post/block' !== area.getActiveComplementaryArea( 'core' )
		) {
			registry
				.dispatch( 'core/interface' )
				.enableComplementaryArea( 'core', 'edit-post/block' );
		}
	} catch {
		// No such sidebar here.
	}
};

/**
 * Brings the sidebar to the Column's Styles once the Column is the selected
 * block, in case the sidebar shows tabs: the inspector goes back to its first
 * tab a few frames after another block is selected, so this keeps at it over
 * the next frames until the Column's Column Styles has stayed on show for a
 * while (STYLES_TAB_SETTLE_FRAMES frames).
 * @param {Object} registry The data registry.
 * @param {string} clientId The Column.
 */
const showStylesTab = ( registry, clientId ) => {
	let tries = 0;
	let shownFor = 0;

	const attempt = () => {
		tries++;

		if ( isColumnStylesShown( clientId ) ) {
			shownFor++;

			if (
				shownFor < STYLES_TAB_SETTLE_FRAMES &&
				tries < STYLES_TAB_MAX_FRAMES
			) {
				window.requestAnimationFrame( attempt );
			}

			return;
		}

		shownFor = 0;

		const blockEditor = registry.select( 'core/block-editor' );

		// Someone picked another block meanwhile: leave the sidebar to it.
		if ( blockEditor.getSelectedBlockClientId() !== clientId ) {
			return;
		}

		const tab = findStylesTab( window.document );

		if ( tab && 'true' !== tab.getAttribute( 'aria-selected' ) ) {
			tab.click();
		}

		if ( tries < STYLES_TAB_MAX_FRAMES ) {
			window.requestAnimationFrame( attempt );
		}
	};

	window.requestAnimationFrame( attempt );
};

/**
 * A Column's Column Styles, straight away: the Column selected, the block
 * sidebar open (unless `openSidebar` is false: a click in the canvas while the
 * sidebar already shows a Column), its Styles on show, Column Styles open.
 * @param {Object}  registry            The data registry.
 * @param {string}  clientId            The Column.
 * @param {Object}  options
 * @param {boolean} options.openSidebar Open the block sidebar too.
 */
export function showColumnStyles(
	registry,
	clientId,
	{ openSidebar = true } = {}
) {
	if ( ! clientId ) {
		return;
	}

	setColumnPanelOpen( 'columnStyles', true );

	if (
		registry.select( 'core/block-editor' ).getSelectedBlockClientId() !==
		clientId
	) {
		registry.dispatch( 'core/block-editor' ).selectBlock( clientId );
	}

	if ( openSidebar ) {
		openBlockSidebar( registry );
	}

	showStylesTab( registry, clientId );
}
