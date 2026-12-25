/*
 * The Row of a Group Layout. It works like a Column Layout and carries its
 * Settings and Styles: every block inside is one Column (../column/), how many
 * Rows the layout holds is in Settings → Row Count, its width, height and
 * Mobile Stack in Settings → Stacking and Size, padding, gap, margin and background in
 * Styles, all per device. How many columns the Row holds and how wide each is
 * are set from its Columns (their Settings → Column Count and Column Width,
 * ./columns.js); the Row keeps the widths. Every column shows its width as a
 * badge, as on the Column Layout.
 *
 * The Columns are blocks of their own, the way the Rows are inside the Group
 * Layout: each holds any blocks and keeps its own look — background color,
 * corner radius, shadow, per device — in its own sidebar (Column Styles,
 * column/edit.js). The Row keeps what is the grid's: how many columns, how
 * wide, in which order on each device, how tall. Each column's three-dot
 * button, in its grid track, selects the Column and opens its Column Styles.
 *
 * Any other block put straight into the Row (the inserter with the Row
 * selected, a paste, a drop between two columns) gets a Column of its own, or
 * goes into an empty Column next to it (see "Columns" below).
 *
 * Left out on purpose: the Column Layout's Order accordion. The per-device
 * order itself stays: the toolbar's arrows on tablet and mobile move a column
 * on that device only.
 *
 * The helpers are this block's own copies, not imports from the Column Layout:
 * every block stands on its own.
 */
import { __, sprintf } from '@wordpress/i18n';

import { useLayoutEffect, useMemo, useRef, useState } from '@wordpress/element';

import { useMergeRefs, useRefEffect } from '@wordpress/compose';

import { useSelect, useDispatch, useRegistry } from '@wordpress/data';
import { cloneBlock, createBlock } from '@wordpress/blocks';
import {
	InspectorControls,
	useBlockProps,
	useInnerBlocksProps,
} from '@wordpress/block-editor';
import {
	Button,
	PanelBody,
	Path,
	RangeControl,
	SVG,
	ToggleControl,
} from '@wordpress/components';

import { ColorPalette } from '../../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';
import {
	getDocumentMove,
	getOrderAfterBlocksChanged,
	resolveOrder,
	useChildOrder,
	useListViewOrder,
	withSlotMoved,
} from '../../../blocks-section-responsive-order/responsive-order';
import { useGlobalResponsiveDevice } from '../../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/responsive-device-register';

import { COLUMN_BLOCK } from '../column';
import { showColumnStyles } from '../column/sidebar';
import { ROW_BLOCK } from './block-name';
import {
	DEVICES,
	MIN_COLUMNS,
	getColumnsAfterChange,
	getEqualWidths,
	getRowColumnCount,
	normalizeWidths,
	resolveColumnWidths,
} from './columns';
import DeviceBadge from '../../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/device-badge';

// The Row Count slider's range. A layout that already holds more keeps them:
// the slider's end moves out to the count.
const MIN_ROWS = 1;
const MAX_ROWS = 12;

// The Row Width slider's range, in percent of the layout. 100 is the full
// width (saved as null).
const MIN_ROW_WIDTH = 10;
const FULL_ROW_WIDTH = 100;

// How far the Height slider goes, in px. A row that is already taller keeps
// its height: the slider's end moves out to it.
const MAX_ROW_HEIGHT = 1000;

// What the Height slider shows before the row has been measured.
const FALLBACK_ROW_HEIGHT = 100;

// The Group Layout around the Row and its drag/delete tab.
const LAYOUT_SELECTOR = '.uplifters-site-builder-blocks-group-layout--editor';
const LAYOUT_TAB_SELECTOR = ':scope > .group-layout__layout-controls';

// The Row's own drag tab (RowControls), on every Row.
const ROW_TAB_SELECTOR = ':scope > .group-layout-row__row-controls';

// The space the Row's tab keeps from the layout's tab when it moves beside
// it, in px.
const ROW_TAB_SPACING = 6;

// ─── Pure helpers ─────────────────────────────────────────────────────────────
// (The widths themselves — equal, normalised, per device — are in ./columns.js,
// with the Column Count.)

const getGridTemplateColumns = ( widths, count ) => {
	const norm = normalizeWidths( widths, count );
	if ( ! norm.length ) {
		return `repeat( ${ count || 1 }, minmax(1ch, 1fr) )`;
	}
	return norm
		.map( ( w ) => ( w > 0 ? `minmax(1ch, ${ w }fr)` : 'auto' ) )
		.join( ' ' );
};

/**
 * Widths re-aligned after one device's columns were reordered. A width belongs
 * to a grid track, so without this a moved column would take on the width of
 * whichever track it landed in; carrying each width along with its column keeps
 * the column the size it was.
 * @param {number[]} widths       Widths per track, in the old display order.
 * @param {number[]} fromSequence Sequence the widths were laid out for.
 * @param {number[]} toSequence   Sequence to lay them out for.
 */
const getWidthsFollowingOrder = ( widths, fromSequence, toSequence ) =>
	normalizeWidths(
		toSequence.map( ( slot ) => widths[ fromSequence.indexOf( slot ) ] ),
		toSequence.length
	);

const isSameList = ( a, b ) =>
	a.length === b.length &&
	a.every( ( value, index ) => value === b[ index ] );

/**
 * A per-device number attribute (gap, padding, margin) as numbers.
 * @param {number|Object} raw Raw attribute value.
 */
const resolveNumbers = ( raw ) => {
	if ( raw !== null && typeof raw === 'object' && ! Array.isArray( raw ) ) {
		return {
			desktop: Number( raw.desktop ) || 0,
			tablet: Number( raw.tablet ) || 0,
			mobile: Number( raw.mobile ) || 0,
		};
	}
	const n = Number( raw ) || 0;
	return { desktop: n, tablet: n, mobile: n };
};

/**
 * The per-device background colours.
 * @param {Object|undefined} raw Raw backgroundColor attribute value.
 */
const resolveBackgroundColor = ( raw ) => {
	if ( raw !== null && typeof raw === 'object' && ! Array.isArray( raw ) ) {
		return {
			desktop: raw.desktop || '',
			tablet: raw.tablet || '',
			mobile: raw.mobile || '',
		};
	}
	return { desktop: '', tablet: '', mobile: '' };
};

// ─── Row height ───────────────────────────────────────────────────────────────

/*
 * The Row is as tall as its content ("Auto") until it is given a height of its
 * own, as the C-R-G Layout's rows are. `rowHeight` keeps it per device, in px;
 * null is Auto. The devices do not inherit from each other: a Row given a
 * height on desktop is still Auto on tablet and mobile.
 *
 * The height is the grid's row track, so every column gets it — and with
 * Mobile Stack on, every column stacked on mobile gets it, as on the C-R-G
 * Layout. Nothing leaves it: a column whose text is taller scrolls inside
 * itself, an image shrinks into its column (editor.scss, render.php).
 */

/**
 * A saved height as a px number, or null for Auto.
 * @param {*} value One device's height.
 */
const toRowHeight = ( value ) => {
	if ( value === null || value === undefined || value === '' ) {
		return null;
	}

	const height = Number( value );

	return Number.isFinite( height ) && height >= 0
		? Math.round( height )
		: null;
};

/**
 * The height of every device.
 * @param {*} raw Raw rowHeight attribute.
 * @return {Object} { desktop, tablet, mobile }, each a px number or null.
 */
const resolveRowHeight = ( raw ) => {
	const source =
		raw && typeof raw === 'object' && ! Array.isArray( raw ) ? raw : {};

	return DEVICES.reduce( ( result, device ) => {
		result[ device ] = toRowHeight( source[ device ] );

		return result;
	}, {} );
};

// ─── Row width ────────────────────────────────────────────────────────────────

/*
 * The Row takes the layout's full width until it is given a narrower one, per
 * device, in percent (`rowWidth`; null is the full width). A narrower Row is
 * centred. The devices do not inherit from each other, as with the height.
 */

/**
 * A saved width as a percent, or null for the full width.
 * @param {*} value One device's width.
 */
const toRowWidth = ( value ) => {
	if ( value === null || value === undefined || value === '' ) {
		return null;
	}

	const width = Math.round( Number( value ) );

	if ( ! Number.isFinite( width ) || width >= FULL_ROW_WIDTH ) {
		return null;
	}

	return Math.max( MIN_ROW_WIDTH, width );
};

/**
 * Measures how tall the Row's track is in the canvas, for the Height slider of
 * an Auto row: the slider then starts from the height the row has now, and
 * moving it does not make the row jump. The track is as tall as the tallest
 * column.
 *
 * Only runs while `isActive`: the Row Height accordion is open on the selected
 * Row. Every other Row on the page measures nothing.
 * @param {boolean}  isActive  Whether to measure.
 * @param {Function} onMeasure Called with the height in px.
 * @return {Function} Ref callback for the Row's wrapper.
 */
function useRowMeasurement( isActive, onMeasure ) {
	const onMeasureRef = useRef( onMeasure );

	onMeasureRef.current = onMeasure;

	return useRefEffect(
		( container ) => {
			const view = container.ownerDocument.defaultView;

			if ( ! isActive || ! view || ! view.ResizeObserver ) {
				return undefined;
			}

			// The Columns (the Row's own drag tab, badges and buttons beside
			// them are not blocks).
			const getCells = () =>
				Array.from( container.children ).filter(
					( element ) =>
						element.hasAttribute( 'data-block' ) ||
						!! element.querySelector( ':scope > [data-block]' )
				);

			const measure = () => {
				onMeasureRef.current(
					getCells().reduce(
						( height, element ) =>
							Math.max( height, element.offsetHeight ),
						0
					)
				);
			};

			const resizeObserver = new view.ResizeObserver( measure );

			const observeCells = () => {
				resizeObserver.disconnect();
				getCells().forEach( ( element ) =>
					resizeObserver.observe( element )
				);
				measure();
			};

			// Columns come and go as the Row is edited.
			const mutationObserver = new view.MutationObserver( observeCells );

			mutationObserver.observe( container, { childList: true } );
			observeCells();

			return () => {
				mutationObserver.disconnect();
				resizeObserver.disconnect();
			};
		},
		[ isActive ]
	);
}

const isOverlapping = ( a, b ) =>
	a.left < b.right &&
	a.right > b.left &&
	a.top < b.bottom &&
	a.bottom > b.top;

/**
 * How far a box has to move along its line to clear every tab in its way, in
 * px (0 if none is).
 * @param {Object} rect      The box, as measured.
 * @param {Array}  tabRects  The tabs, as measured.
 * @param {number} direction 1 to move right, -1 to move left.
 * @return {number} The distance.
 */
const getSidewaysShift = ( rect, tabRects, direction ) => {
	let left = rect.left;

	for ( let pass = 0; pass < tabRects.length; pass++ ) {
		const box = {
			left,
			right: left + rect.width,
			top: rect.top,
			bottom: rect.bottom,
		};
		const inTheWay = tabRects.find( ( tabRect ) =>
			isOverlapping( box, tabRect )
		);

		if ( ! inTheWay ) {
			break;
		}

		left =
			direction < 0 ? inTheWay.left - 4 - rect.width : inTheWay.right + 4;
	}

	return Math.ceil( Math.abs( left - rect.left ) );
};

/**
 * Two tabs hang from the middle of a top border: the Group Layout's, over the
 * top of its first Row, and each Row's own (RowControls). The first Row's tab
 * would sit right on the layout's, so it moves beside it, to the right, as a
 * CSS variable; the other Rows' tabs stay in the middle.
 *
 * Then the things in the columns' top corners — the width badges (top-left),
 * the Column Styles badge and the column's three-dot button (top-right) — that
 * would sit under one of the tabs while the layout is hovered are given the
 * distance to clear it, as CSS variables; the others get none.
 *
 * Everything is measured where it is laid out, even while hidden, so this
 * works before anything shows. (The same as the Column Layout does under its
 * own tab.)
 * @param {Element} container The Row's own element.
 */
const markBadgesUnderTab = ( container ) => {
	if ( ! container ) {
		return;
	}

	const layout = container.closest( LAYOUT_SELECTOR );
	const layoutTab = layout
		? layout.querySelector( LAYOUT_TAB_SELECTOR )
		: null;
	const rowTab = container.querySelector( ROW_TAB_SELECTOR );

	if ( rowTab ) {
		rowTab.style.removeProperty( '--group-layout-row-tab-shift' );

		if ( layoutTab ) {
			const layoutTabRect = layoutTab.getBoundingClientRect();
			const rowTabRect = rowTab.getBoundingClientRect();

			if ( isOverlapping( rowTabRect, layoutTabRect ) ) {
				rowTab.style.setProperty(
					'--group-layout-row-tab-shift',
					`${
						Math.ceil( layoutTabRect.right - rowTabRect.left ) +
						ROW_TAB_SPACING
					}px`
				);
			}
		}
	}

	const widthBadges = container.querySelectorAll(
		':scope > .group-layout-row__width-badge'
	);
	const badges = container.querySelectorAll(
		':scope > .group-layout-row__style-badge'
	);
	const menus = container.querySelectorAll(
		':scope > .group-layout-row__column-menu'
	);

	widthBadges.forEach( ( badge ) =>
		badge.style.removeProperty( '--group-layout-row-badge-shift-x' )
	);
	badges.forEach( ( badge ) =>
		badge.style.removeProperty( '--group-layout-row-badge-shift' )
	);
	menus.forEach( ( menu ) => {
		menu.style.removeProperty( '--group-layout-row-menu-shift' );
		menu.style.removeProperty( '--group-layout-row-menu-nudge' );
		menu.removeAttribute( 'data-beside-tab' );
	} );

	// Measured after the Row's tab has moved.
	const tabRects = [ layoutTab, rowTab ]
		.filter( Boolean )
		.map( ( tab ) => tab.getBoundingClientRect() );

	/*
	 * A three-dot button moves left past the tabs in its way (below), and in
	 * any case onto whole device pixels: a column's track often starts or ends
	 * between pixels (a third of the row), and a button there is drawn with
	 * soft edges. It goes up and right, over the outer edge of the column's
	 * line, which it then covers whole instead of leaving a sliver of it.
	 */
	menus.forEach( ( menu ) => {
		const button = menu.firstElementChild;

		if ( ! button ) {
			return;
		}

		const rect = button.getBoundingClientRect();
		const shift = getSidewaysShift( rect, tabRects, -1 );
		const rest = getPixelRemainder( button, rect.right - shift, rect.top );
		const right = rest.x > 0 ? shift - ( 1 / rest.ratio - rest.x ) : shift;

		if ( shift > 0 ) {
			menu.setAttribute( 'data-beside-tab', '' );
		}

		if ( right !== 0 ) {
			menu.style.setProperty(
				'--group-layout-row-menu-shift',
				`${ right.toFixed( 3 ) }px`
			);
		}

		if ( rest.y > 0 ) {
			menu.style.setProperty(
				'--group-layout-row-menu-nudge',
				`${ ( -rest.y ).toFixed( 3 ) }px`
			);
		}
	} );

	if ( ! tabRects.length ) {
		return;
	}

	/*
	 * A width badge (top-left) under a tab moves right along the column's top,
	 * as a three-dot button (top-right) moves left (above), past every tab in
	 * the way (the first Row has two side by side), rather than down: in a low
	 * Row they would hang out of it.
	 */
	widthBadges.forEach( ( badge ) => {
		const label = badge.firstElementChild;
		const shift = label
			? getSidewaysShift( label.getBoundingClientRect(), tabRects, 1 )
			: 0;

		if ( shift ) {
			badge.style.setProperty(
				'--group-layout-row-badge-shift-x',
				`${ shift }px`
			);
		}
	} );

	// The Column Styles badge, which sits left of the three-dot button, moves
	// down instead.
	badges.forEach( ( badge ) => {
		const label = badge.firstElementChild;

		if ( ! label ) {
			return;
		}

		const rect = label.getBoundingClientRect();
		const bottom = tabRects.reduce(
			( lowest, tabRect ) =>
				isOverlapping( rect, tabRect )
					? Math.max( lowest, tabRect.bottom )
					: lowest,
			-Infinity
		);

		if ( bottom > -Infinity ) {
			badge.style.setProperty(
				'--group-layout-row-badge-shift',
				`${ Math.ceil( bottom - rect.top ) + 4 }px`
			);
		}
	} );
};

// ─── Columns ──────────────────────────────────────────────────────────────────

/*
 * Every block straight inside the Row is a Column (../column/), and a column of
 * the grid is a Column: its slot is its place in the document. The Row keeps
 * the grid's settings by slot — per-device order and widths — and moves them
 * along whenever the Columns change (the layout effect in RowEdit):
 *
 * - Column Count (on every Column, ./columns.js) and a column's delete button
 *   change the Columns and the settings together, in one step.
 * - Anything else — the toolbar's Duplicate or Delete on a Column, the list
 *   view, a drag, a paste, an undo's opposite — is followed by the layout
 *   effect, which works out the settings that go with the new Columns.
 * - A block that is not a Column lands straight in the Row: it goes into an
 *   empty Column next to it (or, at the end, the first empty one), or gets a
 *   Column of its own where it landed.
 */

// ─── Select the Row ───────────────────────────────────────────────────────────

// Three dots side by side (a horizontal "more") in the Row's notch: 3px
// squares 3px apart, as on the columns' three-dot buttons (standing up there),
// drawn for their own size (15 × 3) and shown 1:1 with crisp edges, so they
// land on whole pixels.
const rowTabDots = (
	<SVG
		xmlns="http://www.w3.org/2000/svg"
		width="15"
		height="3"
		viewBox="0 0 15 3"
		shapeRendering="crispEdges"
	>
		<Path d="M0 0h3v3H0zM6 0h3v3H6zM12 0h3v3h-3z" />
	</SVG>
);

/**
 * The Row's tab: a waterdrop notch hanging from the middle of the Row's top
 * border while the pointer is over the Row. Every Row has one, the only Row of
 * a layout too. It is only something to click: a click selects the Row (no
 * dragging, no delete — the toolbar moves and deletes the Row, the Settings
 * tab's Row Count adds and removes Rows). Out of the tab order, like the
 * layout's buttons.
 *
 * While the Row is selected the notch is the active one: it stays down, lit,
 * without the pointer (editor.scss, .is-active).
 *
 * The press is kept from focusing the button, as with the three-dot buttons:
 * a focused button keeps its tooltip up, over the layout's tab, until
 * something else takes the focus, and a click on the tab then landed on the
 * tooltip. Selected by the click, the Row takes the focus itself.
 * @param {Object}  props
 * @param {string}  props.clientId The Row.
 * @param {boolean} props.isActive The Row is selected.
 */
function RowControls( { clientId, isActive } ) {
	const { selectBlock } = useDispatch( 'core/block-editor' );

	return (
		<div
			className={
				'group-layout-row__row-controls' +
				( isActive ? ' is-active' : '' )
			}
		>
			<Button
				className="group-layout-row__select"
				icon={ rowTabDots }
				label={ __(
					'Select the Row',
					'uplifters-site-builder-blocks'
				) }
				tabIndex={ -1 }
				onMouseDown={ ( event ) => event.preventDefault() }
				onClick={ () => selectBlock( clientId ) }
			/>
		</div>
	);
}

// ─── Column Styles from the canvas ────────────────────────────────────────────

/*
 * The three dots of a column's three-dot button, one above another (a vertical
 * "more"; the Row's notch has them side by side), drawn for the button's
 * own size (21 × 23) and shown 1:1: three 3px squares, 3px apart, in the
 * middle, on whole pixels and drawn with crisp edges, so they stay sharp at
 * any screen scaling. (Core's round "more" icon, shrunk to fit, came out as
 * faint smudges.)
 */
const columnMenuDots = (
	<SVG
		xmlns="http://www.w3.org/2000/svg"
		width="21"
		height="23"
		viewBox="0 0 21 23"
		shapeRendering="crispEdges"
		aria-hidden="true"
		focusable="false"
	>
		<Path d="M9 4h3v3H9zM9 10h3v3H9zM9 16h3v3H9z" />
	</SVG>
);

/**
 * How far an element's corner lies past whole device pixels, in CSS px, on
 * the screen: the canvas is an iframe, which may itself sit between pixels,
 * so the offsets of the frames around it count too.
 * @param {Element} element The element.
 * @param {number}  x       Its right edge, in its own window.
 * @param {number}  y       Its top edge, in its own window.
 * @return {{x: number, y: number, ratio: number}} The fractions, and the ratio.
 */
const getPixelRemainder = ( element, x, y ) => {
	let left = x;
	let top = y;
	let view = element.ownerDocument.defaultView;

	try {
		while ( view && view.frameElement ) {
			const frame = view.frameElement;
			const frameRect = frame.getBoundingClientRect();

			left += frameRect.left + frame.clientLeft;
			top += frameRect.top + frame.clientTop;
			view = frame.ownerDocument.defaultView;
		}
	} catch {
		// A frame of another origin: its offset is unknown.
	}

	const ratio = ( view && view.devicePixelRatio ) || 1;
	const fraction = ( value ) => {
		const device = value * ratio;
		const rest = device - Math.floor( device );

		return rest < 0.01 || rest > 0.99 ? 0 : rest / ratio;
	};

	return { x: fraction( left ), y: fraction( top ), ratio };
};

// ─── Edit Component ───────────────────────────────────────────────────────────

/**
 * @param {Object}   props
 * @param {Object}   props.attributes
 * @param {Function} props.setAttributes
 * @param {string}   props.clientId
 * @param {boolean}  props.isSelected
 */
export default function RowEdit( {
	attributes,
	setAttributes,
	clientId,
	isSelected,
} ) {
	const {
		sections = 0,
		gap = { desktop: 5, tablet: 5, mobile: 5 },
		columnWidths = { desktop: [], tablet: [], mobile: [] },
		padding = { desktop: 5, tablet: 5, mobile: 5 },
		margin = { desktop: 0, tablet: 0, mobile: 0 },
		backgroundColor = { desktop: '', tablet: '', mobile: '' },
		childOrder = { desktop: [], tablet: [], mobile: [] },
		mobileStack = false,
		rowHeight = { desktop: null, tablet: null, mobile: null },
		rowWidth = { desktop: null, tablet: null, mobile: null },
	} = attributes;

	const device = useGlobalResponsiveDevice();

	// Mobile Stack puts the columns one under another, and only on mobile, so
	// the canvas previews it only while it shows mobile.
	const isMobileStacked = mobileStack && 'mobile' === device;

	// ── Inspector accordion state (Settings tab exclusive / Styles tab exclusive) ──
	// Row Count is open to begin with, so selecting a Row shows how many Rows
	// the layout holds straight away.
	const [ openSettingsPanel, setOpenSettingsPanel ] = useState( 'rowCount' );
	const [ openStylesPanel, setOpenStylesPanel ] = useState( null );
	const toggleSettingsPanel = ( key ) =>
		setOpenSettingsPanel( ( current ) => ( current === key ? null : key ) );
	const toggleStylesPanel = ( key ) =>
		setOpenStylesPanel( ( current ) => ( current === key ? null : key ) );

	// The accordions nested inside Stacking and Size (Row Width, Row Height), one
	// open at a time like their parents.
	const [ openSizePanel, setOpenSizePanel ] = useState( null );
	const toggleSizePanel = ( key ) =>
		setOpenSizePanel( ( current ) =>
			current === key ? null : key
		);

	// The Row's element, to keep the badges clear of the Group Layout's tab.
	const containerRef = useRef( null );

	// The row count while its slider is being moved. The slider passes through
	// every number on its way, and a smaller count deletes Rows, so the count is
	// only applied when the slider is let go.
	const [ pendingRowCount, setPendingRowCount ] = useState( null );

	// ── Columns ───────────────────────────────────────────────────────────────
	// Every inner block is one Column. `sections` is kept at their number; only
	// a Row that has not got its Columns yet (just added) has it run ahead,
	// until the layout effect adds them.

	// Only changes when a Column is added, removed or moved, not on every edit
	// inside one.
	const blockIds = useSelect(
		( select ) => select( 'core/block-editor' ).getBlockOrder( clientId ),
		[ clientId ]
	);

	const {
		insertBlocks,
		removeBlocks,
		replaceBlocks,
		moveBlocksToPosition,
		selectBlock,
		updateBlockListSettings,
		__unstableMarkNextChangeAsNotPersistent,
	} = useDispatch( 'core/block-editor' );

	const registry = useRegistry();

	const filledCount = blockIds.length;
	const columnCount = getRowColumnCount( sections, filledCount );

	// The Group Layout the Row is in, and how many Rows it holds, for Row Count.
	const { layoutId, rowCount } = useSelect(
		( select ) => {
			const blockEditor = select( 'core/block-editor' );
			const root = blockEditor.getBlockRootClientId( clientId );

			return {
				layoutId: root,
				rowCount: root ? blockEditor.getBlockCount( root ) : 0,
			};
		},
		[ clientId ]
	);

	// ── Resolve attributes into stable per-device objects ────────────────────
	// JSON-serialise as memo key so object identity changes only when
	// the underlying data actually changes — avoids stale closure / inf-loop.

	const gapKey = JSON.stringify( gap );
	const columnWidthsKey = JSON.stringify( columnWidths );
	const paddingKey = JSON.stringify( padding );
	const marginKey = JSON.stringify( margin );
	const backgroundColorKey = JSON.stringify( backgroundColor );

	// eslint-disable-next-line react-hooks/exhaustive-deps
	const gapObj = useMemo( () => resolveNumbers( gap ), [ gapKey ] );

	const paddingObj = useMemo(
		() => resolveNumbers( padding ),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[ paddingKey ]
	);

	// eslint-disable-next-line react-hooks/exhaustive-deps
	const marginObj = useMemo( () => resolveNumbers( margin ), [ marginKey ] );

	const backgroundColorObj = useMemo(
		() => resolveBackgroundColor( backgroundColor ),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[ backgroundColorKey ]
	);

	const rowHeightKey = JSON.stringify( rowHeight );
	const rowHeightObj = useMemo(
		() => resolveRowHeight( rowHeight ),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[ rowHeightKey ]
	);

	const rowWidthKey = JSON.stringify( rowWidth );
	const rowWidthObj = useMemo(
		() => {
			const source =
				rowWidth && typeof rowWidth === 'object' ? rowWidth : {};

			return DEVICES.reduce( ( result, key ) => {
				result[ key ] = toRowWidth( source[ key ] );

				return result;
			}, {} );
		},
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[ rowWidthKey ]
	);

	const columnWidthsObj = useMemo(
		() => resolveColumnWidths( columnWidths, columnCount ),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[ columnWidthsKey, columnCount ]
	);

	/*
	 * Column order for the active device: every Column is one slot, its place
	 * in the document.
	 */
	const orderObject = useMemo(
		() => resolveOrder( childOrder, columnCount ),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[ JSON.stringify( childOrder ), columnCount ]
	);

	const orderSequence = orderObject[ device ];

	/*
	 * Keeps the Columns and the grid in step, however the blocks changed: the
	 * list view, the toolbar's arrows, Duplicate or Delete on a Column, a
	 * drag, a paste, a block the Group Layout hands over (see "Columns").
	 *
	 * A layout effect, so the renumbered order is in place before the browser
	 * paints rather than a Column flashing up in the wrong place first.
	 */
	const documentOrderRef = useRef( null );

	// The blocks straight in the Row the effect has already tried to move into
	// a new Column of their own (see below).
	const strayAttemptsRef = useRef( new Set() );

	// The attributes the order lives in, as they stood at the last commit.
	const orderAttributesKey = JSON.stringify( [
		childOrder,
		columnWidths,
		sections,
	] );
	const committedOrderAttributesKeyRef = useRef( orderAttributesKey );

	useLayoutEffect( () => {
		const previousIds = documentOrderRef.current;
		const blockEditor = registry.select( 'core/block-editor' );
		const blocks = blockEditor.getBlocks( clientId );

		const markNotPersistent = () => {
			if (
				typeof __unstableMarkNextChangeAsNotPersistent === 'function'
			) {
				__unstableMarkNextChangeAsNotPersistent();
			}
		};

		/*
		 * Blocks straight in the Row, not in a Column. The Columns that follow
		 * from what is done here come back to this effect as a change of
		 * Columns, compared with the Columns from before (documentOrderRef is
		 * left as it was; on the Row's first run there are none).
		 */
		if ( blocks.some( ( block ) => block.name !== COLUMN_BLOCK ) ) {
			/*
			 * A block that just came in: into an empty Column beside it — or,
			 * at the end of the Row (where the inserter puts what is chosen with
			 * the Row selected), into the first empty Column the device shows —
			 * else into a new Column of its own, right where it landed. It keeps
			 * its selection either way.
			 */
			const previous = previousIds || [];
			const taken = new Set();
			const isEmptyColumn = ( block ) =>
				!! block &&
				block.name === COLUMN_BLOCK &&
				! block.innerBlocks.length &&
				! taken.has( block.clientId );
			const previousSequence = resolveOrder(
				childOrder,
				Math.max( previous.length, MIN_COLUMNS )
			)[ device ];

			registry.batch( () => {
				blocks.forEach( ( block, index ) => {
					if ( block.name === COLUMN_BLOCK ) {
						return;
					}

					/*
					 * Should a block still be here the next time round (it
					 * could not be moved), a copy of it goes into a Column in
					 * its place instead, so this never goes round in circles.
					 */
					if ( strayAttemptsRef.current.has( block.clientId ) ) {
						const copy = cloneBlock( block );
						const wasSelected =
							blockEditor.getSelectedBlockClientId() ===
							block.clientId;

						markNotPersistent();
						replaceBlocks(
							block.clientId,
							createBlock( COLUMN_BLOCK, {}, [ copy ] )
						);

						if ( wasSelected ) {
							selectBlock( copy.clientId );
						}

						return;
					}

					strayAttemptsRef.current.add( block.clientId );

					const before = blocks
						.slice( 0, index )
						.reverse()
						.find( ( other ) => other.name === COLUMN_BLOCK );
					const after = blocks
						.slice( index + 1 )
						.find( ( other ) => other.name === COLUMN_BLOCK );

					const target = after
						? [ before, after ].find( isEmptyColumn )
						: previousSequence
								.map( ( slot ) =>
									blocks.find(
										( other ) =>
											other.clientId ===
											previous[ slot - 1 ]
									)
								)
								.find( isEmptyColumn );

					if ( target ) {
						taken.add( target.clientId );

						markNotPersistent();
						moveBlocksToPosition(
							[ block.clientId ],
							clientId,
							target.clientId,
							0
						);

						return;
					}

					const column = createBlock( COLUMN_BLOCK );

					markNotPersistent();
					insertBlocks(
						[ column ],
						registry
							.select( 'core/block-editor' )
							.getBlockIndex( block.clientId ),
						clientId,
						false
					);

					/*
					 * Core takes no block into a block list it has not seen
					 * drawn yet, and the new Column is drawn only after this.
					 * It allows any block, so it is given the empty settings
					 * its own inner blocks give it once drawn, and the block
					 * moves in straight away, keeping its selection.
					 */
					updateBlockListSettings( column.clientId, {} );

					markNotPersistent();
					moveBlocksToPosition(
						[ block.clientId ],
						clientId,
						column.clientId,
						0
					);
				} );
			} );

			return;
		}

		strayAttemptsRef.current.clear();

		/*
		 * A Row with no Column: one just added gets its Column Count of them
		 * (one to begin with), one whose last Column was deleted gets one back,
		 * so it can be filled again.
		 */
		const wanted = previousIds
			? MIN_COLUMNS
			: Math.max( Number( sections ) || 0, MIN_COLUMNS );

		if ( blocks.length < wanted ) {
			markNotPersistent();
			insertBlocks(
				Array.from( { length: wanted - blocks.length }, () =>
					createBlock( COLUMN_BLOCK )
				),
				blocks.length,
				clientId,
				false
			);

			return;
		}

		documentOrderRef.current = blockIds;

		if ( ! previousIds || isSameList( previousIds, blockIds ) ) {
			return;
		}

		// The attributes changed together with the blocks — an undo, a redo, or
		// one of this block's own controls — so the order that goes with the
		// blocks is already there.
		if ( committedOrderAttributesKeyRef.current !== orderAttributesKey ) {
			return;
		}

		const previousCount = Math.max(
			Number( sections ) || 0,
			previousIds.length,
			MIN_COLUMNS
		);
		const previousOrder = resolveOrder( childOrder, previousCount );
		const previousWidths = resolveColumnWidths(
			columnWidths,
			previousCount
		);
		const move = getDocumentMove( previousIds, blockIds );

		/*
		 * The block toolbar's arrows and the list view only know the document
		 * order. On tablet and mobile the document stays put, so it keeps
		 * matching desktop: the move is undone and the same step is taken
		 * through this device's own order instead.
		 */
		if ( move && 'desktop' !== device ) {
			const sequence = previousOrder[ device ];
			const position = sequence.indexOf( move.from + 1 );
			const target = Math.max(
				0,
				Math.min(
					sequence.length - 1,
					position + ( move.to - move.from )
				)
			);
			const nextSequence = withSlotMoved( sequence, position, target );

			documentOrderRef.current = previousIds;

			markNotPersistent();
			moveBlocksToPosition(
				[ move.clientId ],
				clientId,
				clientId,
				move.from
			);

			markNotPersistent();
			setAttributes( {
				childOrder: { ...previousOrder, [ device ]: nextSequence },
				columnWidths: {
					...previousWidths,
					[ device ]: getWidthsFollowingOrder(
						previousWidths[ device ],
						sequence,
						nextSequence
					),
				},
			} );

			return;
		}

		let nextAttributes;

		if ( move ) {
			// A desktop move: every device is renumbered to keep showing what it
			// showed, and desktop now shows the move.
			const { order } = getOrderAfterBlocksChanged(
				previousOrder,
				previousIds,
				blockIds,
				previousCount,
				null
			);
			const sequence = order[ device ];
			const position = sequence.indexOf( move.to + 1 );
			const target = Math.max(
				0,
				Math.min(
					sequence.length - 1,
					position + ( move.to - move.from )
				)
			);
			const nextSequence = withSlotMoved( sequence, position, target );

			order[ device ] = nextSequence;
			nextAttributes = {
				childOrder: order,
				columnWidths: {
					...previousWidths,
					[ device ]: getWidthsFollowingOrder(
						previousWidths[ device ],
						sequence,
						nextSequence
					),
				},
			};
		} else {
			// Columns added or removed: their slots, order and widths with them.
			const next = getColumnsAfterChange(
				previousIds,
				blockIds,
				previousOrder,
				previousWidths
			);

			nextAttributes = {
				childOrder: next.order,
				columnWidths: next.widths,
				sections: next.sections,
			};
		}

		// Nothing actually renumbered: writing anyway would leave a stray change
		// on top of whatever the person just did, an undo included.
		const currentAttributes = {
			childOrder: previousOrder,
			columnWidths: previousWidths,
			sections: previousCount,
		};

		const unchanged = Object.keys( nextAttributes ).every(
			( key ) =>
				JSON.stringify( nextAttributes[ key ] ) ===
				JSON.stringify( currentAttributes[ key ] )
		);

		if ( unchanged ) {
			return;
		}

		markNotPersistent();
		setAttributes( nextAttributes );
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ blockIds ] );

	// After the effect above, so that one compares against the previous commit.
	useLayoutEffect( () => {
		committedOrderAttributesKeyRef.current = orderAttributesKey;
	} );

	// Active-device slices (primitive / stable references)
	const currentGap = gapObj[ device ] ?? 0;
	const currentPadding = paddingObj[ device ] ?? 0;
	const currentMargin = marginObj[ device ] ?? 0;
	const currentBackgroundColor = backgroundColorObj[ device ] ?? '';
	const activeWidths =
		columnWidthsObj[ device ] ?? getEqualWidths( columnCount );
	const normalizedWidths = useMemo(
		() => normalizeWidths( activeWidths, columnCount ),
		// activeWidths is already normalised by resolveColumnWidths, but
		// stringify keeps the memo key stable.
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[ JSON.stringify( activeWidths ), columnCount ]
	);

	/*
	 * `sections` — the count of grid tracks the front end prints — is set with
	 * every change of Columns, by the layout effect above, the delete controls
	 * below and a Column's Column Count (./columns.js), in the same step as the
	 * Columns. (Kept in step
	 * on its own, it was written between a block landing in the Row and its
	 * Column, a step of its own that the layout effect then took for an undo.)
	 */

	// ── Setters ───────────────────────────────────────────────────────────────

	const setNumberForDevice = ( key, values, value ) => {
		setAttributes( {
			[ key ]: { ...values, [ device ]: Number( value ) || 0 },
		} );
	};

	const setBackgroundColorForDevice = ( value ) => {
		setAttributes( {
			backgroundColor: { ...backgroundColorObj, [ device ]: value || '' },
		} );
	};

	// The active device's height, in px, or null for Auto.
	const setRowHeight = ( value ) => {
		setAttributes( {
			rowHeight: {
				...rowHeightObj,
				[ device ]: value === null ? null : toRowHeight( value ),
			},
		} );
	};

	// The active device's width, in percent; 100 (the full width) is saved as
	// null.
	const setRowWidth = ( value ) => {
		setAttributes( {
			rowWidth: { ...rowWidthObj, [ device ]: toRowWidth( value ) },
		} );
	};

	// (A column's width is set on its Column, Settings → Column Width, and
	// columns are added and removed by its Column Count: ./columns.js.)

	// ── Row Count ─────────────────────────────────────────────────────────────

	// A layout that already holds more Rows than the slider goes to keeps them:
	// the slider's end moves out to the count.
	const maxRows = Math.max( MAX_ROWS, rowCount );

	/*
	 * Grows or shrinks the Group Layout this Row is in to `value` Rows, as its
	 * own Row Count did before it moved here: a new Row joins at the end of the
	 * layout with one empty Column, as the first did, and this Row stays
	 * selected; shrinking removes the last Rows of the layout, with what is in
	 * them. Should this Row be one of them, the last Row left is selected, so the
	 * sidebar stays on Row Count. The layout's own layout effect renumbers its
	 * per-device order either way.
	 */
	const setLayoutRowCount = ( value ) => {
		if ( ! layoutId ) {
			return;
		}

		const rowIds = registry
			.select( 'core/block-editor' )
			.getBlockOrder( layoutId );
		const current = rowIds.length;
		const next = Math.min(
			Math.max( MAX_ROWS, current ),
			Math.max( MIN_ROWS, Math.round( Number( value ) ) || MIN_ROWS )
		);

		if ( next > current ) {
			insertBlocks(
				Array.from( { length: next - current }, () =>
					createBlock( ROW_BLOCK, {}, [
						createBlock( COLUMN_BLOCK ),
					] )
				),
				current,
				layoutId,
				false
			);
		} else if ( next < current ) {
			const removed = rowIds.slice( next );

			registry.batch( () => {
				removeBlocks( removed, false );

				if ( removed.includes( clientId ) ) {
					selectBlock( rowIds[ next - 1 ] );
				}
			} );
		}
	};

	// The count slider only moves a number until it is let go.
	const commitRowCount = () => {
		if ( pendingRowCount === null ) {
			return;
		}

		setPendingRowCount( null );
		setLayoutRowCount( pendingRowCount );
	};

	// ── Three-dot buttons ─────────────────────────────────────────────────────

	// A three-dot button's grid track: the column at that place in the row,
	// or the row at that place with Mobile Stack previewed.
	const getMenuPlacement = ( position ) => {
		const track = `${ position + 1 } / ${ position + 2 }`;

		return isMobileStacked
			? { gridColumn: '1 / 2', gridRow: track }
			: { gridColumn: track, gridRow: '1 / 2' };
	};

	/*
	 * A column's three-dot button: that Column's Column Styles, straight away —
	 * the Column selected (not the block inside it), the block sidebar open on
	 * its styles, the accordion open — whatever was selected or open before.
	 */
	const openColumnStyles = ( slot ) => {
		showColumnStyles( registry, blockIds[ slot - 1 ] );
	};

	// The selected Column of this Row, if one is: its three-dot button, its line
	// and its width badge are the active ones, kept up (editor.scss,
	// .is-active).
	const selectedColumnId = useSelect(
		( select ) => {
			const { getSelectedBlockClientId, getBlockRootClientId } =
				select( 'core/block-editor' );
			const selected = getSelectedBlockClientId();

			return selected && getBlockRootClientId( selected ) === clientId
				? selected
				: null;
		},
		[ clientId ]
	);
	const isColumnActive = ( slot ) =>
		!! selectedColumnId && blockIds[ slot - 1 ] === selectedColumnId;

	// ── Block props ───────────────────────────────────────────────────────────

	const deviceLabel = device.charAt( 0 ).toUpperCase() + device.slice( 1 );

	// Previews the active device's column order in the canvas.
	const orderRef = useChildOrder( orderSequence );

	// And in the list view, which on its own lists the blocks in document order.
	useListViewOrder( clientId, blockIds, orderSequence );

	// After every render the widths, the count or the labels may have moved a
	// badge under the Group Layout's tab; and the canvas may have been resized
	// since, which is why the pointer coming in measures again.
	useLayoutEffect( () => {
		markBadgesUnderTab( containerRef.current );
	} );

	// The active device's height, and how tall the row is now, for the Height
	// slider while the row is Auto.
	const currentRowHeight = rowHeightObj[ device ];
	const isHeightAuto = currentRowHeight === null;
	const [ measuredHeight, setMeasuredHeight ] = useState( null );
	const measureRef = useRowMeasurement(
		isSelected &&
			openSettingsPanel === 'stackingSize' &&
			openSizePanel === 'height',
		setMeasuredHeight
	);
	const sliderHeight = isHeightAuto
		? ( measuredHeight ?? FALLBACK_ROW_HEIGHT )
		: currentRowHeight;

	const rowRef = useMergeRefs( [ orderRef, containerRef, measureRef ] );

	// The active device's width, or null for the full width.
	const currentRowWidth = rowWidthObj[ device ];

	/*
	 * A Row with a height on the active device gets it as its grid's row track
	 * (every stacked column too, with Mobile Stack previewed), and the class
	 * that keeps everything inside it (editor.scss). A narrower Row is that
	 * share of the layout, less its margins, centred (render.php the same).
	 */
	const blockProps = useBlockProps( {
		ref: rowRef,
		className:
			'uplifters-site-builder-blocks-group-layout__row uplifters-site-builder-blocks-group-layout__row--editor' +
			( isHeightAuto ? '' : ' has-row-height' ),
		onMouseEnter: ( event ) => markBadgesUnderTab( event.currentTarget ),
		style: {
			width:
				null === currentRowWidth
					? undefined
					: `calc(${ currentRowWidth }% - ${ 2 * currentMargin }px)`,
			alignSelf: null === currentRowWidth ? undefined : 'center',
			gridAutoRows: isHeightAuto ? undefined : `${ currentRowHeight }px`,
			gridTemplateColumns: isMobileStacked
				? 'minmax(0, 1fr)'
				: getGridTemplateColumns( normalizedWidths, columnCount ),
			gap: `${ currentGap }px`,
			padding: `${ currentPadding }px`,
			margin: `${ currentMargin }px`,
			backgroundColor: currentBackgroundColor || undefined,
		},
	} );

	// The columns are side by side, so the toolbar's arrows and the drop line
	// go left and right.
	const innerBlocksProps = useInnerBlocksProps( blockProps, {
		orientation: 'horizontal',
		renderAppender: false,
	} );

	const { children: innerBlocksChildren, ...innerBlocksWrapperProps } =
		innerBlocksProps;

	// ── Labels for the width badges ───────────────────────────────────────────

	// A column that is as wide as its block rather than a share of the row.
	const fitLabel = __( 'Fit', 'uplifters-site-builder-blocks' );
	const formatPercent = ( value ) => {
		const n = Number( value ) || 0;
		return n.toFixed( 1 ).replace( /\.0$/, '' );
	};
	const getWidthLabel = ( width ) =>
		width > 0 ? `${ formatPercent( width ) }%` : fitLabel;

	return (
		<>
			<InspectorControls group="settings">
				{ /* How many Rows the Group Layout holds: the layout's own Row
				     Count, moved here, so it is set from any of its Rows. */ }
				<PanelBody
					title={ __( 'Row Count', 'uplifters-site-builder-blocks' ) }
					opened={ openSettingsPanel === 'rowCount' }
					onToggle={ () => toggleSettingsPanel( 'rowCount' ) }
				>
					{ /* Applied when the slider is let go: see pendingRowCount. */ }
					<div
						className="group-layout-row-panel__row-count"
						role="presentation"
						onPointerUp={ commitRowCount }
						onKeyUp={ commitRowCount }
						onBlur={ commitRowCount }
					>
						<RangeControl
							label={ __(
								'Rows',
								'uplifters-site-builder-blocks'
							) }
							value={
								pendingRowCount ??
								Math.max( rowCount, MIN_ROWS )
							}
							onChange={ ( value ) => {
								const next = Math.round( Number( value ) );

								if (
									value === undefined ||
									value === null ||
									value === '' ||
									! Number.isFinite( next )
								) {
									return;
								}

								setPendingRowCount(
									Math.min(
										maxRows,
										Math.max( MIN_ROWS, next )
									)
								);
							} }
							min={ MIN_ROWS }
							max={ maxRows }
							step={ 1 }
							help={ __(
								'Rows in the layout. Lowering it removes the last Rows.',
								'uplifters-site-builder-blocks'
							) }
							__nextHasNoMarginBottom
						/>
					</div>
				</PanelBody>

				<PanelBody
					title={ __( 'Stacking and Size', 'uplifters-site-builder-blocks' ) }
					opened={ openSettingsPanel === 'stackingSize' }
					onToggle={ () => toggleSettingsPanel( 'stackingSize' ) }
				>
					<ToggleControl
						label={ __(
							'Mobile Stack',
							'uplifters-site-builder-blocks'
						) }
						checked={ !! mobileStack }
						onChange={ ( value ) =>
							setAttributes( { mobileStack: value } )
						}
						help={ __(
							'Columns stack on mobile.',
							'uplifters-site-builder-blocks'
						) }
						__nextHasNoMarginBottom
					/>

					<PanelBody
						className="group-layout-row-subpanel"
						title={ __( 'Row Width', 'uplifters-site-builder-blocks' ) }
						initialOpen={ false }
						opened={ openSizePanel === 'width' }
						onToggle={ () => toggleSizePanel( 'width' ) }
					>
						<DeviceBadge label={ deviceLabel } />

						<RangeControl
							label={ __(
								'Width (%)',
								'uplifters-site-builder-blocks'
							) }
							value={ currentRowWidth ?? FULL_ROW_WIDTH }
							onChange={ ( value ) => {
								if (
									value === undefined ||
									value === null ||
									! Number.isFinite( Number( value ) )
								) {
									return;
								}

								setRowWidth( value );
							} }
							min={ MIN_ROW_WIDTH }
							max={ FULL_ROW_WIDTH }
							step={ 1 }
							help={ __(
								'100% is full width. A narrower Row is centred.',
								'uplifters-site-builder-blocks'
							) }
							__nextHasNoMarginBottom
						/>
					</PanelBody>

					<PanelBody
						className="group-layout-row-subpanel"
						title={ __( 'Row Height', 'uplifters-site-builder-blocks' ) }
						initialOpen={ false }
						opened={ openSizePanel === 'height' }
						onToggle={ () => toggleSizePanel( 'height' ) }
					>
						<DeviceBadge label={ deviceLabel } />

						<div className="group-layout-row-panel__height-row">
							<div className="group-layout-row-panel__row-head">
								<span className="group-layout-row-panel__row-name">
									{ __(
										'Height (px)',
										'uplifters-site-builder-blocks'
									) }
								</span>

								{ /* An Auto row's slider shows the height the row
								     has now, so turning Auto off keeps it there. */ }
								<ToggleControl
									className="group-layout-row-panel__auto"
									label={ __(
										'Auto',
										'uplifters-site-builder-blocks'
									) }
									checked={ isHeightAuto }
									onChange={ ( auto ) =>
										setRowHeight(
											auto ? null : sliderHeight
										)
									}
									__nextHasNoMarginBottom
								/>
							</div>

							<RangeControl
								className={
									'group-layout-row-panel__height' +
									( isHeightAuto ? ' is-auto' : '' )
								}
								label={ __(
									'Height (px)',
									'uplifters-site-builder-blocks'
								) }
								hideLabelFromVision
								value={ sliderHeight }
								onChange={ ( value ) => {
									if (
										value === undefined ||
										value === null ||
										! Number.isFinite( Number( value ) )
									) {
										return;
									}

									setRowHeight( value );
								} }
								min={ 0 }
								max={ Math.max(
									MAX_ROW_HEIGHT,
									Math.ceil( sliderHeight )
								) }
								step={ 1 }
								__nextHasNoMarginBottom
							/>
						</div>

						<p className="group-layout-row-panel__note group-layout-row-panel__note--after">
							{ mobileStack && 'mobile' === device
								? __(
										'Mobile Stack is on: each column gets this height.',
										'uplifters-site-builder-blocks'
									)
								: __(
										'Auto fits the content. Taller text scrolls; images shrink to fit.',
										'uplifters-site-builder-blocks'
									) }
						</p>
					</PanelBody>

					<p className="group-layout-row-panel__note group-layout-row-panel__note--after">
						{ __(
							'Column count, width, height and styles are on each Column.',
							'uplifters-site-builder-blocks'
						) }
					</p>
				</PanelBody>
			</InspectorControls>

			{ /* The Row's own styles. Every column's own look is in its
			     Column's sidebar (its three-dot button). */ }
			<InspectorControls group="styles">
				<PanelBody
					title={ __( 'Spacing', 'uplifters-site-builder-blocks' ) }
					initialOpen={ false }
					opened={ openStylesPanel === 'spacing' }
					onToggle={ () => toggleStylesPanel( 'spacing' ) }
				>
					<DeviceBadge label={ deviceLabel } />

					<RangeControl
						label={ __(
							'Padding',
							'uplifters-site-builder-blocks'
						) }
						value={ currentPadding }
						onChange={ ( value ) =>
							setNumberForDevice( 'padding', paddingObj, value )
						}
						min={ 0 }
						max={ 200 }
						help={ __(
							'Space inside the Row.',
							'uplifters-site-builder-blocks'
						) }
					/>

					<RangeControl
						label={ __( 'Gap', 'uplifters-site-builder-blocks' ) }
						value={ currentGap }
						onChange={ ( value ) =>
							setNumberForDevice( 'gap', gapObj, value )
						}
						min={ 0 }
						max={ 100 }
						help={ __(
							'Space between columns.',
							'uplifters-site-builder-blocks'
						) }
					/>

					<RangeControl
						label={ __(
							'Margin',
							'uplifters-site-builder-blocks'
						) }
						value={ currentMargin }
						onChange={ ( value ) =>
							setNumberForDevice( 'margin', marginObj, value )
						}
						min={ 0 }
						max={ 200 }
						help={ __(
							'Space around the Row.',
							'uplifters-site-builder-blocks'
						) }
					/>
				</PanelBody>

				<PanelBody
					title={ __( 'Colors', 'uplifters-site-builder-blocks' ) }
					initialOpen={ false }
					opened={ openStylesPanel === 'colors' }
					onToggle={ () => toggleStylesPanel( 'colors' ) }
				>
					<DeviceBadge label={ deviceLabel } />

					<p>
						{ __(
							'Background Color',
							'uplifters-site-builder-blocks'
						) }
					</p>

					<ColorPalette
						value={ currentBackgroundColor }
						onChange={ setBackgroundColorForDevice }
						enableAlpha
					/>
				</PanelBody>
			</InspectorControls>

			<div { ...innerBlocksWrapperProps }>
				{ innerBlocksChildren }

				{ /* The Row's own notch, on every Row, kept down while the Row
				     is selected. */ }
				<RowControls clientId={ clientId } isActive={ isSelected } />

				{ /* Every column's own line, drawn over the column in its
				     grid track — over whatever the Column holds, which would
				     hide a line drawn on the Column itself (an image filling
				     it) — and outside it, so a Column that scrolls or clips
				     its corners never moves or cuts it. Shown while the column
				     is hovered or selected, dashed while its Column Styles is
				     on show (editor.scss). */ }
				{ orderSequence.map( ( slot, position ) => (
					<div
						key={ `column-frame-${ slot }` }
						className={
							'group-layout-row__column-frame' +
							( isColumnActive( slot ) ? ' is-active' : '' )
						}
						data-slot={ slot }
						style={ getMenuPlacement( position ) }
						aria-hidden="true"
					/>
				) ) }

				{ /* Every column's three-dot button, in its top-right corner on
				     the column's line while the pointer is over it (editor.scss):
				     it selects that Column and opens its Column Styles. Placed in
				     the column's grid track like the badges — the row under the
				     other with Mobile Stack previewed — outside the Column, so a
				     Column that scrolls or clips its corners never moves or cuts
				     it. The mouse press is kept from moving the focus, so the
				     block in the column is not selected on the way. The
				     selected Column's button is the active one, kept up. */ }
				{ orderSequence.map( ( slot, position ) => (
					<div
						key={ `column-menu-${ slot }` }
						className={
							'group-layout-row__column-menu' +
							( isColumnActive( slot ) ? ' is-active' : '' )
						}
						data-slot={ slot }
						style={ getMenuPlacement( position ) }
					>
						<Button
							className="group-layout-row__column-menu-button"
							showTooltip
							label={ sprintf(
								/* translators: %d: the column's place in the row. */
								__(
									'Column %d styles',
									'uplifters-site-builder-blocks'
								),
								position + 1
							) }
							tabIndex={ -1 }
							onMouseDown={ ( event ) => event.preventDefault() }
							onClick={ ( event ) => {
								event.stopPropagation();
								openColumnStyles( slot );
							} }
						>
							{ columnMenuDots }
						</Button>
					</div>
				) ) }

				{ /* Every column's name in its top-right corner, the way the
				     width badges sit in the top-left one, shown only for the
				     Column whose Column Styles is on show (editor.scss, from its
				     .is-styling-column). Not while Mobile Stack is previewed: the
				     columns are then one under another, and the Column's dashed
				     line alone marks it. */ }
				{ ! isMobileStacked &&
					orderSequence.map( ( slot, position ) => (
						<div
							key={ `style-badge-${ slot }` }
							className="group-layout-row__style-badge"
							data-slot={ slot }
							style={ {
								gridColumn: `${ position + 1 } / ${
									position + 2
								}`,
								gridRow: '1 / 2',
							} }
							aria-hidden="true"
						>
							<span className="group-layout-row__style-badge-label">
								{ sprintf(
									/* translators: %d: the column's place in the row. */
									__(
										'Column %d',
										'uplifters-site-builder-blocks'
									),
									position + 1
								) }
							</span>
						</div>
					) ) }

				{ /* Every column's width in its top-left corner, hidden until the
				     Row is hovered or the sidebar's widths are in use (see
				     a Column's Width accordion is in use: row/editor.scss). Placed in the column's grid track, so it
				     follows the track live as a slider resizes it, with nothing to
				     measure. Both lines are given: for an absolutely positioned
				     item a missing end line means the grid's padding edge, not one
				     track. While Mobile Stack is previewed the widths do not
				     apply, so there are none. A badge knows the slot of the
				     column shown in its track: the selected Column's badge is
				     the active one, kept up (row/editor.scss). */ }
				{ ! isMobileStacked &&
					normalizedWidths.map( ( width, position ) => (
						<div
							key={ `width-badge-${ position }` }
							className={
								'group-layout-row__width-badge' +
								( isColumnActive( orderSequence[ position ] )
									? ' is-active'
									: '' )
							}
							data-slot={ orderSequence[ position ] }
							style={ {
								gridColumn: `${ position + 1 } / ${
									position + 2
								}`,
								gridRow: '1 / 2',
							} }
							aria-hidden="true"
						>
							<span className="group-layout-row__width-badge-label">
								{ getWidthLabel( width ) }
							</span>
						</div>
					) ) }
			</div>
		</>
	);
}
