/*
 * A Column of a Group Layout's Row. It holds any blocks, one under another,
 * and has a look of its own — background color, corner radius, shadow — per
 * device, set in its sidebar's Styles → Column Styles. Its Settings hold
 * Mobile Stack (the Row's, straight in the tab, not in an accordion), Column
 * Count — how many Columns its Row holds (../row/columns.js) — its width,
 * which the Row keeps by display position (only its neighbour changes with
 * it), and its own height. Where it goes belongs to the Row.
 *
 * Every Column keeps its own look as attributes, not the Row by slot, so a
 * style goes wherever its Column goes — another place in the Row, another
 * device's order, another Row.
 *
 * In the canvas:
 * - The Row's three-dot button on a column (row/edit.js) selects the Column
 *   and brings the sidebar to its Column Styles.
 * - While a Column's Column Styles is on show, a click on any column of the
 *   same Row selects that Column — not the block inside — so the sidebar stays
 *   on Column Styles and only its values change. A double-click selects the
 *   block that was clicked, to edit it.
 * - An empty Column shows a plus that opens the inserter for it, and takes a
 *   block dropped on it (core's own drop zone: it is a block list).
 *
 * The helpers are this block's own copies: every block stands on its own.
 */
import { __, sprintf } from '@wordpress/i18n';
import { useMemo, useState } from '@wordpress/element';
import { useMergeRefs, useRefEffect } from '@wordpress/compose';
import { useDispatch, useRegistry, useSelect } from '@wordpress/data';
import {
	InspectorControls,
	Inserter,
	useBlockProps,
	useInnerBlocksProps,
} from '@wordpress/block-editor';
import {
	Button,
	PanelBody,
	RangeControl,
	ToggleControl,
	Tooltip,
} from '@wordpress/components';
import { copy, plus, trash, undo } from '@wordpress/icons';

import { ColorPalette } from '../../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';
import { resolveOrder } from '../../../blocks-section-responsive-order/responsive-order';
import { useGlobalResponsiveDevice } from '../../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/responsive-device-register';

import { COLUMN_BLOCK } from './block-name';
import { getColumnContentLabel } from './content-label';
import {
	COLUMN_PANEL_ATTRIBUTE,
	showColumnStyles,
	useColumnPanelOpen,
} from './sidebar';
import {
	MAX_COLUMNS,
	MIN_COLUMNS,
	MIN_COLUMN_SHARE,
	getRowColumnCount,
	getWidthNeighbour,
	getWidthsWithFit,
	getWidthsWithShare,
	normalizeWidths,
	resolveColumnWidths,
	setRowColumnCount,
} from '../row/columns';
import DeviceBadge from '../../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/device-badge';

// How far the Column Height slider goes, in px. A column that is already
// taller keeps its height: the slider's end moves out to it.
const MAX_COLUMN_HEIGHT = 1000;

// What the Column Height slider shows before the column has been measured.
const FALLBACK_COLUMN_HEIGHT = 100;

// ─── Column styles ────────────────────────────────────────────────────────────

/*
 * Every value of a Column's look is kept per device, and only for the devices
 * that have one:
 *
 *   backgroundColor: { desktop: '#fff' }, borderRadius: { desktop: 12,
 *   mobile: 0 }, shadow: { desktop: { x, y, blur, spread, color } },
 *   clip: false
 *
 * A device with no value takes the next larger device's: tablet takes
 * desktop's, mobile takes tablet's (and so desktop's). So a style set on
 * desktop shows everywhere until tablet or mobile is given one of its own.
 * `none` is "nothing on this device" where a larger device has something (a
 * background or a shadow; a radius of 0 does the same for the corners).
 *
 * `clip` (on unless turned off) rounds what is inside the column too — an
 * image, a nested layout's background — by clipping it to the corners.
 *
 * The Group Layout's render.php prints the same, per device, for the front
 * end.
 */

const COLUMN_STYLE_NONE = 'none';

// How far the Border Radius slider goes, in px; the number field takes more.
const MAX_COLUMN_RADIUS = 100;

const DEFAULT_SHADOW_COLOR = 'rgba(0, 0, 0, 0.12)';

// What the Shadow sliders show for a column with no shadow: all at 0. Moving
// one gives the column a shadow from there.
const EMPTY_SHADOW = {
	x: 0,
	y: 0,
	blur: 0,
	spread: 0,
	color: DEFAULT_SHADOW_COLOR,
};

const DEVICE_LABELS = {
	desktop: __( 'Desktop', 'uplifters-site-builder-blocks' ),
	tablet: __( 'Tablet', 'uplifters-site-builder-blocks' ),
	mobile: __( 'Mobile', 'uplifters-site-builder-blocks' ),
};

// The devices a device takes a value from, itself first.
const DEVICE_CHAIN = {
	desktop: [ 'desktop' ],
	tablet: [ 'tablet', 'desktop' ],
	mobile: [ 'mobile', 'tablet', 'desktop' ],
};

// The plus of an empty column keeps working while columns are picked.
const CANVAS_PICK_SKIP = '.group-layout-column__add';

const isPlainObject = ( value ) =>
	value !== null && typeof value === 'object' && ! Array.isArray( value );

const hasValue = ( value ) =>
	value !== undefined && value !== null && value !== '';

/**
 * A color the stylesheet can take — hex, rgb(a) or hsl(a), as the pickers give
 * them — or '' for anything else. render.php accepts the same.
 * @param {*} value A color.
 */
const sanitizeColumnColor = ( value ) => {
	const color = typeof value === 'string' ? value.trim() : '';

	return /^#[a-fA-F0-9]{3,8}$/.test( color ) ||
		/^rgba?\([0-9.,\s%]+\)$/.test( color ) ||
		/^hsla?\([0-9.,\s%deg]+\)$/.test( color )
		? color
		: '';
};

/**
 * A Column's look as saved, out of its attributes (which hold other things
 * too, such as the list view's name for it).
 * @param {Object} attributes The Column's attributes.
 * @return {Object} { backgroundColor, borderRadius, shadow, clip }.
 */
const getStyleEntry = ( attributes ) => ( {
	backgroundColor: isPlainObject( attributes.backgroundColor )
		? attributes.backgroundColor
		: {},
	borderRadius: isPlainObject( attributes.borderRadius )
		? attributes.borderRadius
		: {},
	shadow: isPlainObject( attributes.shadow ) ? attributes.shadow : {},
	clip: attributes.clip !== false,
} );

/**
 * Whether a Column's look holds anything at all.
 * @param {Object} entry getStyleEntry()'s result.
 */
const isEmptyColumnStyle = ( entry ) =>
	entry.clip !== false &&
	! [ 'backgroundColor', 'borderRadius', 'shadow' ].some(
		( key ) =>
			isPlainObject( entry[ key ] ) &&
			Object.keys( entry[ key ] ).length > 0
	);

/**
 * One value of a column for a device, with where it came from: the device's
 * own, or the next larger device's that has one.
 * @param {Object}  entry   getStyleEntry()'s result.
 * @param {string}  prop    backgroundColor | borderRadius | shadow.
 * @param {string}  device  desktop | tablet | mobile.
 * @param {boolean} skipOwn Look only at the larger devices.
 * @return {Object} { value, from } — both undefined when nothing applies.
 */
const getColumnValue = ( entry, prop, device, skipOwn = false ) => {
	const values = isPlainObject( entry ) ? entry[ prop ] : null;
	const chain = DEVICE_CHAIN[ device ] || DEVICE_CHAIN.desktop;

	if ( ! isPlainObject( values ) ) {
		return { value: undefined, from: undefined };
	}

	for ( const source of skipOwn ? chain.slice( 1 ) : chain ) {
		if ( hasValue( values[ source ] ) ) {
			return { value: values[ source ], from: source };
		}
	}

	return { value: undefined, from: undefined };
};

/**
 * A shadow with every part a number and a color, or null for none.
 * @param {*} raw A saved shadow.
 */
const toShadow = ( raw ) => {
	if ( ! isPlainObject( raw ) ) {
		return null;
	}

	const number = ( value, min, max ) =>
		Math.max( min, Math.min( max, Math.round( Number( value ) || 0 ) ) );

	return {
		x: number( raw.x, -200, 200 ),
		y: number( raw.y, -200, 200 ),
		blur: number( raw.blur, 0, 300 ),
		spread: number( raw.spread, -200, 200 ),
		color: sanitizeColumnColor( raw.color ) || DEFAULT_SHADOW_COLOR,
	};
};

const getShadowCss = ( shadow ) =>
	`${ shadow.x }px ${ shadow.y }px ${ shadow.blur }px ${ shadow.spread }px ${ shadow.color }`;

/**
 * What a column looks like on a device, every value resolved.
 * @param {Object} entry  getStyleEntry()'s result.
 * @param {string} device desktop | tablet | mobile.
 * @return {Object} { backgroundColor, borderRadius, shadow, clip }:
 *                  backgroundColor '' or a color, borderRadius px (0 for
 *                  none), shadow null or a shadow, clip a boolean.
 */
const getColumnLook = ( entry, device ) => {
	const background = getColumnValue( entry, 'backgroundColor', device ).value;
	const radius = Number(
		getColumnValue( entry, 'borderRadius', device ).value
	);
	const shadow = getColumnValue( entry, 'shadow', device ).value;

	return {
		backgroundColor:
			background === COLUMN_STYLE_NONE
				? ''
				: sanitizeColumnColor( background ),
		borderRadius: Number.isFinite( radius )
			? Math.min( 500, Math.max( 0, Math.round( radius ) ) )
			: 0,
		shadow: shadow === COLUMN_STYLE_NONE ? null : toShadow( shadow ),
		clip: ! isPlainObject( entry ) || entry.clip !== false,
	};
};

// ─── Column height ────────────────────────────────────────────────────────────

/*
 * A Column is as tall as its Row makes it ("Auto") until it is given a height
 * of its own, per device, in px (`height`, only the devices that have one; no
 * device takes another's). It then keeps that height at the top of its Row's
 * track; text taller than it scrolls inside it and an image shrinks into it
 * (editor.scss, render.php).
 */

/**
 * A saved height as a px number, or null for Auto.
 * @param {*} value One device's height.
 */
const toColumnHeight = ( value ) => {
	if ( value === null || value === undefined || value === '' ) {
		return null;
	}

	const height = Number( value );

	return Number.isFinite( height ) && height >= 0
		? Math.round( height )
		: null;
};

/**
 * Measures how tall the Column is in the canvas, for the Height slider of an
 * Auto column: the slider then starts from the height it has now, and moving it
 * does not make the column jump. Only while `isActive`.
 * @param {boolean}  isActive  Whether to measure.
 * @param {Function} onMeasure Called with the height in px.
 * @return {Function} Ref callback for the Column's element.
 */
function useColumnMeasurement( isActive, onMeasure ) {
	return useRefEffect(
		( element ) => {
			const view = element.ownerDocument.defaultView;

			if ( ! isActive || ! view || ! view.ResizeObserver ) {
				return undefined;
			}

			const observer = new view.ResizeObserver( () =>
				onMeasure( element.offsetHeight )
			);

			observer.observe( element );
			onMeasure( element.offsetHeight );

			return () => observer.disconnect();
		},
		[ isActive, onMeasure ]
	);
}

// ─── Sidebar and canvas ───────────────────────────────────────────────────────

/**
 * Tells whether an element of the sidebar can be seen: it is mounted and in
 * the tab that is open (a tab kept mounted while hidden gives it no boxes, and
 * going from hidden to shown resizes it).
 * @param {Function} onChange Called with true or false.
 * @return {Function} Ref callback for the element.
 */
function useShownInSidebar( onChange ) {
	return useRefEffect(
		( element ) => {
			const view = element.ownerDocument.defaultView;
			const update = () =>
				onChange( element.getClientRects().length > 0 );

			update();

			const observer =
				view && view.ResizeObserver
					? new view.ResizeObserver( update )
					: null;

			if ( observer ) {
				observer.observe( element );
			}

			return () => {
				if ( observer ) {
					observer.disconnect();
				}

				onChange( false );
			};
		},
		[ onChange ]
	);
}

// The Columns picking columns in each Row, so the last one to stop takes the
// Row's mark away (see useCanvasColumnPicking).
const pickingColumnsByRow = new WeakMap();

/**
 * While this Column's Column Styles is on show, a click on any column of its
 * Row picks that column — selects the Column, not the block inside it — so the
 * sidebar stays on Column Styles. A double-click selects the block that was
 * clicked, to edit it. The empty column's plus keeps working.
 *
 * The listeners are on the Row, in the capture phase: they come first, and
 * keep the press from focusing (and so selecting) the block under the
 * pointer. The Row is marked with data-group-layout-picking meanwhile, for the
 * pointer (editor.scss).
 * @param {boolean} isActive Column Styles is on show for this Column.
 * @param {string}  clientId The Column.
 * @param {Object}  registry The data registry.
 * @return {Function} Ref callback for the Column's wrapper.
 */
function useCanvasColumnPicking( isActive, clientId, registry ) {
	return useRefEffect(
		( element ) => {
			const container = element.parentElement;

			if ( ! isActive || ! container ) {
				return undefined;
			}

			// The Column (a direct child of the Row) the target is in.
			const getColumn = ( target ) => {
				let node =
					target && 1 === target.nodeType
						? target
						: target && target.parentElement;

				while (
					node &&
					node !== container &&
					node.parentElement !== container
				) {
					node = node.parentElement;
				}

				return node &&
					node !== container &&
					node.getAttribute( 'data-type' ) === COLUMN_BLOCK
					? node
					: null;
			};

			const isSkipped = ( target ) =>
				!! (
					target &&
					target.closest &&
					target.closest( CANVAS_PICK_SKIP )
				);

			const onMouseDown = ( event ) => {
				if ( 0 !== event.button ) {
					return;
				}

				const column = getColumn( event.target );

				if ( ! column || isSkipped( event.target ) ) {
					return;
				}

				// No focus and no caret: the block in the column stays
				// unselected.
				event.preventDefault();
				event.stopPropagation();

				const id = column.getAttribute( 'data-block' );

				if ( id && id !== clientId ) {
					showColumnStyles( registry, id, { openSidebar: false } );
				}
			};

			const onClick = ( event ) => {
				if (
					! getColumn( event.target ) ||
					isSkipped( event.target )
				) {
					return;
				}

				event.preventDefault();
				event.stopPropagation();
			};

			const onDoubleClick = ( event ) => {
				const column = getColumn( event.target );

				if ( ! column || isSkipped( event.target ) ) {
					return;
				}

				event.preventDefault();
				event.stopPropagation();

				const block = event.target.closest( '[data-block]' );

				if ( block && block !== column && column.contains( block ) ) {
					registry
						.dispatch( 'core/block-editor' )
						.selectBlock( block.getAttribute( 'data-block' ) );
				}
			};

			container.addEventListener( 'mousedown', onMouseDown, true );
			container.addEventListener( 'click', onClick, true );
			container.addEventListener( 'dblclick', onDoubleClick, true );

			let picking = pickingColumnsByRow.get( container );

			if ( ! picking ) {
				picking = new Set();
				pickingColumnsByRow.set( container, picking );
			}

			picking.add( clientId );
			container.setAttribute( 'data-group-layout-picking', '' );

			return () => {
				container.removeEventListener( 'mousedown', onMouseDown, true );
				container.removeEventListener( 'click', onClick, true );
				container.removeEventListener(
					'dblclick',
					onDoubleClick,
					true
				);

				picking.delete( clientId );

				if ( ! picking.size ) {
					container.removeAttribute( 'data-group-layout-picking' );
				}
			};
		},
		[ isActive, clientId, registry ]
	);
}

/**
 * Under a Column Styles control on tablet and mobile: where the value comes
 * from while the device has none of its own, or a button that gives the device
 * back the larger device's value once it has.
 * @param {Object}   props
 * @param {string}   props.device   The device being edited.
 * @param {boolean}  props.isOwn    The device has a value of its own.
 * @param {string}   props.from     Device the value is taken from, if any.
 * @param {string}   props.fallback Device a reset would take it from, if any.
 * @param {Function} props.onReset  Drops the device's own value.
 */
function InheritNote( { device, isOwn, from, fallback, onReset } ) {
	if ( 'desktop' === device ) {
		return null;
	}

	if ( isOwn ) {
		return (
			<Button
				className="group-layout-column-panel__inherit-reset"
				variant="link"
				icon={ undo }
				iconSize={ 16 }
				onClick={ onReset }
			>
				{ fallback
					? sprintf(
							/* translators: %s: a device — Desktop or Tablet. */
							__( 'Back to %s', 'uplifters-site-builder-blocks' ),
							DEVICE_LABELS[ fallback ]
						)
					: __( 'Remove', 'uplifters-site-builder-blocks' ) }
			</Button>
		);
	}

	if ( ! from ) {
		return null;
	}

	return (
		<p className="group-layout-column-panel__inherit-note">
			{ sprintf(
				/* translators: %s: a device — Desktop or Tablet. */
				__( 'Same as %s', 'uplifters-site-builder-blocks' ),
				DEVICE_LABELS[ from ]
			) }
		</p>
	);
}

/**
 * The plus of a Column with no block in it yet: it opens the inserter, and what
 * is chosen goes into this Column.
 * @param {Object} props
 * @param {string} props.clientId The Column.
 */
function EmptyColumnAdd( { clientId } ) {
	return (
		<Inserter
			rootClientId={ clientId }
			isAppender
			renderToggle={ ( { onToggle, disabled } ) => (
				<Button
					className="group-layout-column__add"
					icon={ plus }
					label={ __( 'Add block', 'uplifters-site-builder-blocks' ) }
					onClick={ onToggle }
					disabled={ disabled }
				/>
			) }
		/>
	);
}

// ─── Edit Component ───────────────────────────────────────────────────────────

/**
 * @param {Object}   props
 * @param {Object}   props.attributes
 * @param {Function} props.setAttributes
 * @param {string}   props.clientId
 * @param {boolean}  props.isSelected
 */
export default function ColumnEdit( {
	attributes,
	setAttributes,
	clientId,
	isSelected,
} ) {
	const device = useGlobalResponsiveDevice();
	const deviceLabel = DEVICE_LABELS[ device ] || DEVICE_LABELS.desktop;

	const registry = useRegistry();
	const { updateBlockAttributes } = useDispatch( 'core/block-editor' );

	const entry = getStyleEntry( attributes );
	const look = getColumnLook( entry, device );

	// Its place in the Row's document (its slot), whether it holds anything,
	// and its Row with how many columns that has, for Column Count.
	const { slot, isEmpty, parentRowId, rowColumns, rowSections } = useSelect(
		( select ) => {
			const blockEditor = select( 'core/block-editor' );
			const parentId = blockEditor.getBlockRootClientId( clientId );
			const parentAttributes = parentId
				? blockEditor.getBlockAttributes( parentId ) || {}
				: {};

			return {
				slot: blockEditor.getBlockIndex( clientId ) + 1,
				isEmpty: 0 === blockEditor.getBlockCount( clientId ),
				parentRowId: parentId,
				rowColumns: parentId
					? blockEditor.getBlockCount( parentId )
					: 0,
				rowSections: Number( parentAttributes.sections ) || 0,
			};
		},
		[ clientId ]
	);

	/*
	 * What the sidebar shows about the Row — its Columns with their looks and
	 * contents, its order and height — only while the Column is selected (the
	 * sidebar shows nothing of it otherwise). As one string, so it compares by
	 * value and only an actual change renders the Column again.
	 */
	const rowKey = useSelect(
		( select ) => {
			if ( ! isSelected ) {
				return '';
			}

			const blockEditor = select( 'core/block-editor' );
			const rowId = blockEditor.getBlockRootClientId( clientId );

			if ( ! rowId ) {
				return '';
			}

			const ids = blockEditor.getBlockOrder( rowId );
			const rowAttributes = blockEditor.getBlockAttributes( rowId ) || {};

			return JSON.stringify( {
				ids,
				entries: ids.map( ( id ) =>
					getStyleEntry( blockEditor.getBlockAttributes( id ) || {} )
				),
				labels: ids.map( ( id ) =>
					getColumnContentLabel( select, id )
				),
				childOrder: rowAttributes.childOrder || null,
				rowHeight: rowAttributes.rowHeight || null,
				columnWidths: rowAttributes.columnWidths || null,
				sections: Number( rowAttributes.sections ) || 0,
				mobileStack: !! rowAttributes.mobileStack,
			} );
		},
		[ isSelected, clientId ]
	);
	const row = useMemo(
		() => ( rowKey ? JSON.parse( rowKey ) : null ),
		[ rowKey ]
	);

	// The Row's columns in the order this device shows them, by slot.
	const sequence = row
		? resolveOrder( row.childOrder, row.ids.length )[ device ]
		: [ slot ];
	const position = Math.max( 0, sequence.indexOf( slot ) );

	const rowHeight =
		row && isPlainObject( row.rowHeight ) ? row.rowHeight[ device ] : null;
	const hasRowHeight =
		rowHeight !== null &&
		rowHeight !== undefined &&
		rowHeight !== '' &&
		Number.isFinite( Number( rowHeight ) );

	// ── Sidebar state ─────────────────────────────────────────────────────────

	// Column Count, Width, Height, Column Styles and its Shadow, open or closed
	// the same in every Column.
	const [ isCountOpen, setIsCountOpen ] = useColumnPanelOpen( 'columnCount' );
	const [ isWidthOpen, setIsWidthOpen ] = useColumnPanelOpen( 'columnWidth' );
	const [ isHeightOpen, setIsHeightOpen ] =
		useColumnPanelOpen( 'columnHeight' );
	const [ isPanelOpen, setIsPanelOpen ] =
		useColumnPanelOpen( 'columnStyles' );
	const [ isShadowOpen, setIsShadowOpen ] = useColumnPanelOpen( 'shadow' );

	// ── Column Count ──────────────────────────────────────────────────────────

	// How many columns the Row has, and how far the slider goes: a Row that
	// already holds more (made with Duplicate) keeps them, the slider's end
	// moves out to the count.
	const columnCount = getRowColumnCount( rowSections, rowColumns );
	const maxColumns = Math.max( MAX_COLUMNS, rowColumns );

	// The column count while its slider is being moved. The slider passes
	// through every number on its way, and a smaller count deletes Columns, so
	// the count is only applied when the slider is let go.
	const [ pendingCount, setPendingCount ] = useState( null );

	const commitColumnCount = () => {
		if ( pendingCount === null ) {
			return;
		}

		setPendingCount( null );

		if ( parentRowId ) {
			setRowColumnCount( registry, parentRowId, pendingCount );
		}
	};

	// ── Mobile Stack ──────────────────────────────────────────────────────────
	// The Row's own (`mobileStack`, its Settings → Stacking and Size has it
	// too): every
	// column of the Row one under another on mobile. Set from here as well.

	const setRowMobileStack = ( value ) => {
		if ( parentRowId ) {
			updateBlockAttributes( parentRowId, { mobileStack: !! value } );
		}
	};

	// ── Column Width ──────────────────────────────────────────────────────────
	// The widths are the Row's (columnWidths, per device, by display
	// position); this Column sets its own place's. Only its neighbour changes
	// with it (../row/columns.js, getWidthNeighbour), the other columns keep
	// their widths.

	const gridCount = row
		? getRowColumnCount( row.sections, row.ids.length )
		: 1;
	const widthsObj = row
		? resolveColumnWidths( row.columnWidths, gridCount )
		: null;
	const deviceWidths = widthsObj ? widthsObj[ device ] : [ 100 ];
	const width = deviceWidths[ position ] ?? 0;
	const neighbour = getWidthNeighbour( deviceWidths, position );
	const widthMax =
		width > 0 && -1 !== neighbour
			? Math.round( width + deviceWidths[ neighbour ] - MIN_COLUMN_SHARE )
			: 0;
	const canSlide = widthMax > MIN_COLUMN_SHARE;

	const setRowWidths = ( next ) => {
		if ( ! next || ! parentRowId || ! widthsObj ) {
			return;
		}

		updateBlockAttributes( parentRowId, {
			columnWidths: {
				...widthsObj,
				[ device ]: normalizeWidths( next, gridCount ),
			},
		} );
	};

	const formatPercent = ( value ) =>
		( Number( value ) || 0 ).toFixed( 1 ).replace( /\.0$/, '' );
	const fitLabel = __( 'Fit', 'uplifters-site-builder-blocks' );
	const getWidthLabel = ( value ) =>
		value > 0 ? `${ formatPercent( value ) }%` : fitLabel;

	// While the Width accordion can be seen, every column of the Row shows its
	// width in the canvas (the Row's badges, row/editor.scss).
	const [ isWidthShown, setIsWidthShown ] = useState( false );
	const widthShownRef = useShownInSidebar( setIsWidthShown );

	let widthNote = sprintf(
		/* translators: %d: the neighbouring column's place in the row. */
		__(
			'Only Column %d changes with it.',
			'uplifters-site-builder-blocks'
		),
		neighbour + 1
	);

	if ( 0 === width ) {
		widthNote = __( 'Fits its content.', 'uplifters-site-builder-blocks' );
	} else if ( ! canSlide ) {
		widthNote = __(
			'Takes the rest of the row.',
			'uplifters-site-builder-blocks'
		);
	}

	// ── Column Height ─────────────────────────────────────────────────────────

	const ownHeight = toColumnHeight(
		isPlainObject( attributes.height ) ? attributes.height[ device ] : null
	);
	const isHeightAuto = null === ownHeight;
	const [ measuredHeight, setMeasuredHeight ] = useState( null );
	const measureRef = useColumnMeasurement(
		isSelected && isHeightOpen,
		setMeasuredHeight
	);
	const sliderHeight = isHeightAuto
		? ( measuredHeight ?? FALLBACK_COLUMN_HEIGHT )
		: ownHeight;

	// The active device's height, in px, or null for Auto.
	const setColumnHeight = ( value ) => {
		const values = isPlainObject( attributes.height )
			? { ...attributes.height }
			: {};
		const height = null === value ? null : toColumnHeight( value );

		if ( null === height ) {
			delete values[ device ];
		} else {
			values[ device ] = height;
		}

		setAttributes( { height: values } );
	};

	// Column Styles can be seen in the sidebar: a click on a column in the
	// canvas then picks it (useCanvasColumnPicking), and the canvas marks this
	// column as the one being styled.
	const [ isPanelShown, setIsPanelShown ] = useState( false );
	const panelShownRef = useShownInSidebar( setIsPanelShown );
	const isStyling = isSelected && isPanelShown;

	const pickRef = useCanvasColumnPicking( isStyling, clientId, registry );

	// ── Setters ───────────────────────────────────────────────────────────────

	// Gives the active device's value of one property; undefined drops it, so
	// the device takes the larger device's again.
	const setStyleValue = ( prop, value ) => {
		const values = isPlainObject( attributes[ prop ] )
			? { ...attributes[ prop ] }
			: {};

		if ( value === undefined ) {
			delete values[ device ];
		} else {
			values[ device ] = value;
		}

		setAttributes( { [ prop ]: values } );
	};

	// Nothing of `prop` on the active device: no value at all where no larger
	// device has one, "none" where one does.
	const clearStyleValue = ( prop ) => {
		const inherited = getColumnValue( entry, prop, device, true ).value;

		setStyleValue(
			prop,
			hasValue( inherited ) && inherited !== COLUMN_STYLE_NONE
				? COLUMN_STYLE_NONE
				: undefined
		);
	};

	const setBackground = ( color ) => {
		const safe = sanitizeColumnColor( color );

		if ( safe ) {
			setStyleValue( 'backgroundColor', safe );
		} else {
			clearStyleValue( 'backgroundColor' );
		}
	};

	const setRadius = ( value ) => {
		const radius = Math.max( 0, Math.round( Number( value ) || 0 ) );
		const inherited = Number(
			getColumnValue( entry, 'borderRadius', device, true ).value
		);

		// 0 is kept only where it takes away a larger device's corners.
		setStyleValue(
			'borderRadius',
			radius > 0 || inherited > 0 ? radius : undefined
		);
	};

	const currentShadow = look.shadow;
	const shownShadow = currentShadow || EMPTY_SHADOW;

	/*
	 * The Shadow sliders. With all four back at 0 there is nothing to draw, so
	 * the device has no shadow (or "none", over a larger device's). A color
	 * alone is kept, for the shadow a slider gives next.
	 */
	const setShadowPart = ( part, value ) => {
		const next = toShadow( {
			...shownShadow,
			[ part ]:
				'color' === part
					? sanitizeColumnColor( value ) || DEFAULT_SHADOW_COLOR
					: Number( value ) || 0,
		} );

		if (
			'color' !== part &&
			! next.x &&
			! next.y &&
			! next.blur &&
			! next.spread
		) {
			clearStyleValue( 'shadow' );

			return;
		}

		setStyleValue( 'shadow', next );
	};

	// This Column's styles, every device, given to every other Column of the
	// Row.
	const copyStyleToAllColumns = () => {
		if ( ! row ) {
			return;
		}

		const others = row.ids.filter( ( id ) => id !== clientId );

		if ( others.length ) {
			updateBlockAttributes(
				others,
				JSON.parse( JSON.stringify( entry ) )
			);
		}
	};

	const removeStyles = () =>
		setAttributes( {
			backgroundColor: {},
			borderRadius: {},
			shadow: {},
			clip: true,
		} );

	const hasAnyRadius = Object.values( entry.borderRadius ).some(
		( value ) => Number( value ) > 0
	);

	// Where a value on the active device comes from, for InheritNote.
	const getInherit = ( prop ) => {
		const own = getColumnValue( entry, prop, device );

		return {
			isOwn: own.from === device,
			from: own.from,
			fallback: getColumnValue( entry, prop, device, true ).from,
			onReset: () => setStyleValue( prop, undefined ),
		};
	};

	// ── Block props ───────────────────────────────────────────────────────────

	/*
	 * The look on the device being shown, inline on the Column (live as the
	 * sidebar changes it). The clip is a class with no weight (editor.scss), so
	 * a Row with a height keeps its columns scrolling.
	 */
	const columnRef = useMergeRefs( [ pickRef, measureRef ] );

	const blockProps = useBlockProps( {
		ref: columnRef,
		className:
			'uplifters-site-builder-blocks-group-layout__column uplifters-site-builder-blocks-group-layout__column--editor' +
			( isEmpty ? ' is-empty' : '' ) +
			( isStyling ? ' is-styling-column' : '' ) +
			( isSelected && isWidthShown ? ' is-showing-widths' : '' ) +
			( isHeightAuto ? '' : ' has-column-height' ) +
			( look.borderRadius > 0 && look.clip ? ' has-clip' : '' ),
		// Its place in the Row, for the Row's three-dot buttons and badges.
		'data-group-layout-column': slot > 0 ? slot : undefined,
		style: {
			height: isHeightAuto ? undefined : `${ ownHeight }px`,
			backgroundColor: look.backgroundColor || undefined,
			borderRadius:
				look.borderRadius > 0 ? `${ look.borderRadius }px` : undefined,
			boxShadow: look.shadow ? getShadowCss( look.shadow ) : undefined,
		},
	} );

	const { children: innerBlocksChildren, ...innerBlocksWrapperProps } =
		useInnerBlocksProps( blockProps, { renderAppender: false } );

	// The label of the column on show: "Column 2", and what it holds.
	const columnName = sprintf(
		/* translators: %d: the column's place in the row. */
		__( 'Column %d', 'uplifters-site-builder-blocks' ),
		position + 1
	);
	const contentLabel = row ? row.labels[ slot - 1 ] || '' : '';

	return (
		<>
			{ /* Settings: how many Columns the Row holds — the Row's own Column
			     Count, moved here, so it is set from any of its Columns. With
			     this the sidebar has two tabs, and Column Styles is in Styles. */ }
			<InspectorControls group="settings">
				{ /* Mobile Stack, first and straight in the tab: a PanelBody
				     with no title has no head to open or close it, only the
				     padding and lines of the accordions under it. */ }
				<PanelBody className="group-layout-column-mobile-stack">
					<ToggleControl
						label={ __(
							'Mobile Stack',
							'uplifters-site-builder-blocks'
						) }
						checked={ !! ( row && row.mobileStack ) }
						disabled={ ! parentRowId }
						onChange={ setRowMobileStack }
						help={ __(
							"This Row's columns stack on mobile.",
							'uplifters-site-builder-blocks'
						) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>

				<PanelBody
					className="group-layout-column-count"
					title={ __(
						'Column Count',
						'uplifters-site-builder-blocks'
					) }
					opened={ isCountOpen }
					onToggle={ () => setIsCountOpen( ! isCountOpen ) }
				>
					{ /* Applied when the slider is let go: see pendingCount. */ }
					<div
						className="group-layout-column-panel__count"
						role="presentation"
						onPointerUp={ commitColumnCount }
						onKeyUp={ commitColumnCount }
						onBlur={ commitColumnCount }
					>
						<RangeControl
							label={ __(
								'Columns',
								'uplifters-site-builder-blocks'
							) }
							value={ pendingCount ?? columnCount }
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

								setPendingCount(
									Math.min(
										maxColumns,
										Math.max( MIN_COLUMNS, next )
									)
								);
							} }
							min={ MIN_COLUMNS }
							max={ maxColumns }
							step={ 1 }
							help={ __(
								'Columns in this Row. Lowering it removes empty columns first.',
								'uplifters-site-builder-blocks'
							) }
							__nextHasNoMarginBottom
						/>
					</div>
				</PanelBody>

				{ /* This column's width on the active device: only its
				     neighbour changes with it. */ }
				<PanelBody
					className="group-layout-column-width"
					title={ __( 'Column Width', 'uplifters-site-builder-blocks' ) }
					opened={ isWidthOpen }
					onToggle={ () => setIsWidthOpen( ! isWidthOpen ) }
				>
					<DeviceBadge label={ deviceLabel } />
					{ /* The row as it is now, this column marked. */ }
					<div
						ref={ widthShownRef }
						className="group-layout-column-panel__bar"
						aria-hidden="true"
					>
						{ deviceWidths.map( ( value, index ) => (
							<span
								key={ `bar-${ index }` }
								className={
									'group-layout-column-panel__bar-segment' +
									( index === position ? ' is-current' : '' )
								}
								style={ {
									flex:
										value > 0
											? `${ value } 1 0%`
											: '0 0 auto',
								} }
							>
								{ getWidthLabel( value ) }
							</span>
						) ) }
					</div>

					<div className="group-layout-column-panel__head">
						<span className="group-layout-column-panel__head-name">
							{ __(
								'Width (%)',
								'uplifters-site-builder-blocks'
							) }
						</span>

						<ToggleControl
							className="group-layout-column-panel__head-toggle"
							label={ fitLabel }
							checked={ 0 === width }
							onChange={ ( fit ) =>
								setRowWidths(
									getWidthsWithFit(
										deviceWidths,
										position,
										!! fit
									)
								)
							}
							__nextHasNoMarginBottom
						/>
					</div>

					{ width > 0 && canSlide && (
						<RangeControl
							label={ __(
								'Width (%)',
								'uplifters-site-builder-blocks'
							) }
							hideLabelFromVision
							value={ Math.round( width ) }
							onChange={ ( value ) =>
								setRowWidths(
									getWidthsWithShare(
										deviceWidths,
										position,
										value
									)
								)
							}
							min={ MIN_COLUMN_SHARE }
							max={ widthMax }
							step={ 1 }
							__nextHasNoMarginBottom
						/>
					) }

					<p className="group-layout-column-panel__note group-layout-column-panel__note--after">
						{ widthNote }
						{ row &&
							row.mobileStack &&
							'mobile' === device &&
							` ${ __(
								'Mobile Stack is on: columns are full width here.',
								'uplifters-site-builder-blocks'
							) }` }
					</p>
				</PanelBody>

				{ /* This column's own height on the active device, or Auto. */ }
				<PanelBody
					className="group-layout-column-height"
					title={ __( 'Column Height', 'uplifters-site-builder-blocks' ) }
					opened={ isHeightOpen }
					onToggle={ () => setIsHeightOpen( ! isHeightOpen ) }
				>
					<DeviceBadge label={ deviceLabel } />

					<div className="group-layout-column-panel__head">
						<span className="group-layout-column-panel__head-name">
							{ __(
								'Height (px)',
								'uplifters-site-builder-blocks'
							) }
						</span>

						{ /* An Auto column's slider shows the height it has
						     now, so turning Auto off keeps it there. */ }
						<ToggleControl
							className="group-layout-column-panel__head-toggle"
							label={ __(
								'Auto',
								'uplifters-site-builder-blocks'
							) }
							checked={ isHeightAuto }
							onChange={ ( auto ) =>
								setColumnHeight( auto ? null : sliderHeight )
							}
							__nextHasNoMarginBottom
						/>
					</div>

					<RangeControl
						className={
							'group-layout-column-panel__height' +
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

							setColumnHeight( value );
						} }
						min={ 0 }
						max={ Math.max(
							MAX_COLUMN_HEIGHT,
							Math.ceil( sliderHeight )
						) }
						step={ 1 }
						__nextHasNoMarginBottom
					/>

					<p className="group-layout-column-panel__note group-layout-column-panel__note--after">
						{ __(
							'Auto fits the Row. Taller text scrolls; images shrink to fit.',
							'uplifters-site-builder-blocks'
						) }
					</p>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					className="group-layout-column-styles"
					title={ __( 'Column Styles', 'uplifters-site-builder-blocks' ) }
					opened={ isPanelOpen }
					onToggle={ () => setIsPanelOpen( ! isPanelOpen ) }
				>
					<DeviceBadge label={ deviceLabel } />

					<p
						ref={ panelShownRef }
						{ ...{ [ COLUMN_PANEL_ATTRIBUTE ]: clientId } }
						className="group-layout-column-panel__note"
					>
						{ __(
							'Click a column to style it; double-click to edit its block.',
							'uplifters-site-builder-blocks'
						) }{ ' ' }
						{ 'desktop' !== device &&
							sprintf(
								/* translators: 1: the device being edited, 2: the next larger device. */
								__(
									'%1$s uses %2$s styles until changed.',
									'uplifters-site-builder-blocks'
								),
								deviceLabel,
								'mobile' === device
									? DEVICE_LABELS.tablet
									: DEVICE_LABELS.desktop
							) }
					</p>

					{ /* The Row's columns in the order this device shows them,
					     each drawn with its own look; a click styles that one. */ }
					{ row && row.ids.length > 1 && (
						<div
							className="group-layout-column-panel__picker"
							role="group"
							aria-label={ __(
								'Column to style',
								'uplifters-site-builder-blocks'
							) }
						>
							{ sequence.map( ( pickSlot, pickPosition ) => {
								const id = row.ids[ pickSlot - 1 ];
								const pickLook = getColumnLook(
									row.entries[ pickSlot - 1 ] || {},
									device
								);
								const isActive = id === clientId;

								return (
									<Button
										key={ `pick-${ id }` }
										className={
											'group-layout-column-panel__pick' +
											( isActive ? ' is-active' : '' )
										}
										aria-pressed={ isActive }
										label={ sprintf(
											/* translators: 1: the column's place in the row, 2: what it holds. */
											__(
												'Column %1$d (%2$s)',
												'uplifters-site-builder-blocks'
											),
											pickPosition + 1,
											row.labels[ pickSlot - 1 ] || ''
										) }
										showTooltip
										onClick={ () =>
											showColumnStyles( registry, id, {
												openSidebar: false,
											} )
										}
									>
										<span
											className={
												'group-layout-column-panel__pick-swatch' +
												( pickLook.backgroundColor
													? ''
													: ' is-empty' )
											}
											style={ {
												backgroundColor:
													pickLook.backgroundColor ||
													undefined,
												borderRadius:
													pickLook.borderRadius > 0
														? `${ Math.min(
																10,
																3 +
																	pickLook.borderRadius /
																		6
															) }px`
														: undefined,
												boxShadow: pickLook.shadow
													? '0 2px 5px rgba(0, 0, 0, 0.3)'
													: undefined,
											} }
											aria-hidden="true"
										/>
										<span
											className="group-layout-column-panel__pick-number"
											aria-hidden="true"
										>
											{ pickPosition + 1 }
										</span>
									</Button>
								);
							} ) }
						</div>
					) }

					<div className="group-layout-column-panel__picked">
						<span className="group-layout-column-panel__picked-name">
							{ columnName }
							<span className="group-layout-column-panel__picked-type">
								{ contentLabel }
							</span>
						</span>

						<Tooltip
							text={ __(
								'Give every column these styles',
								'uplifters-site-builder-blocks'
							) }
						>
							<Button
								className="group-layout-column-panel__picked-action"
								icon={ copy }
								label={ __(
									'Give every column these styles',
									'uplifters-site-builder-blocks'
								) }
								disabled={
									! row ||
									row.ids.length < 2 ||
									isEmptyColumnStyle( entry )
								}
								onClick={ copyStyleToAllColumns }
							/>
						</Tooltip>

						<Tooltip
							text={ __(
								"Remove this column's styles (every device)",
								'uplifters-site-builder-blocks'
							) }
						>
							<Button
								className="group-layout-column-panel__picked-action"
								icon={ trash }
								label={ __(
									"Remove this column's styles (every device)",
									'uplifters-site-builder-blocks'
								) }
								isDestructive
								disabled={ isEmptyColumnStyle( entry ) }
								onClick={ removeStyles }
							/>
						</Tooltip>
					</div>

					<div className="group-layout-column-panel__style-group group-layout-column-panel__style-group--background">
						<p className="group-layout-column-panel__style-label">
							{ __(
								'Background Color',
								'uplifters-site-builder-blocks'
							) }
						</p>

						<ColorPalette
							value={ look.backgroundColor }
							onChange={ setBackground }
							enableAlpha
						/>

						<InheritNote
							device={ device }
							{ ...getInherit( 'backgroundColor' ) }
						/>
					</div>

					<div className="group-layout-column-panel__style-group group-layout-column-panel__style-group--radius">
						<RangeControl
							label={ __(
								'Border Radius (px)',
								'uplifters-site-builder-blocks'
							) }
							value={ look.borderRadius }
							onChange={ setRadius }
							min={ 0 }
							max={ Math.max(
								MAX_COLUMN_RADIUS,
								look.borderRadius
							) }
							step={ 1 }
							withInputField
							__nextHasNoMarginBottom
						/>

						<InheritNote
							device={ device }
							{ ...getInherit( 'borderRadius' ) }
						/>

						{ hasAnyRadius && (
							<ToggleControl
								className="group-layout-column-panel__clip"
								label={ __(
									'Round the content too',
									'uplifters-site-builder-blocks'
								) }
								checked={ look.clip }
								onChange={ ( clip ) =>
									setAttributes( { clip: !! clip } )
								}
								help={ __(
									'Clips the content to the corners. Turn off if a dropdown gets cut.',
									'uplifters-site-builder-blocks'
								) }
								__nextHasNoMarginBottom
							/>
						) }
					</div>

					<div className="group-layout-column-panel__style-group group-layout-column-panel__style-group--shadow">
						{ /* An accordion of its own inside Column Styles, closed
						     to begin with. */ }
						<PanelBody
							className="group-layout-column-subpanel"
							title={ __( 'Shadow', 'uplifters-site-builder-blocks' ) }
							opened={ isShadowOpen }
							onToggle={ () => setIsShadowOpen( ! isShadowOpen ) }
						>
							{ /* Range bars only: a column with no shadow shows
							     them all at 0, and moving one gives it a
							     shadow. */ }
							<div className="group-layout-column-panel__shadow-custom">
								<p className="group-layout-column-panel__note">
									{ __(
										'Move a slider to add a shadow.',
										'uplifters-site-builder-blocks'
									) }
								</p>

								<RangeControl
									label={ __(
										'Horizontal (px)',
										'uplifters-site-builder-blocks'
									) }
									value={ shownShadow.x }
									onChange={ ( value ) =>
										setShadowPart( 'x', value )
									}
									min={ -50 }
									max={ 50 }
									step={ 1 }
									withInputField
									__nextHasNoMarginBottom
								/>

								<RangeControl
									label={ __(
										'Vertical (px)',
										'uplifters-site-builder-blocks'
									) }
									value={ shownShadow.y }
									onChange={ ( value ) =>
										setShadowPart( 'y', value )
									}
									min={ -50 }
									max={ 50 }
									step={ 1 }
									withInputField
									__nextHasNoMarginBottom
								/>

								<RangeControl
									label={ __(
										'Blur (px)',
										'uplifters-site-builder-blocks'
									) }
									value={ shownShadow.blur }
									onChange={ ( value ) =>
										setShadowPart( 'blur', value )
									}
									min={ 0 }
									max={ 100 }
									step={ 1 }
									withInputField
									__nextHasNoMarginBottom
								/>

								<RangeControl
									label={ __(
										'Spread (px)',
										'uplifters-site-builder-blocks'
									) }
									value={ shownShadow.spread }
									onChange={ ( value ) =>
										setShadowPart( 'spread', value )
									}
									min={ -50 }
									max={ 50 }
									step={ 1 }
									withInputField
									__nextHasNoMarginBottom
								/>

								<InheritNote
									device={ device }
									{ ...getInherit( 'shadow' ) }
								/>

								<p className="group-layout-column-panel__style-label">
									{ __(
										'Shadow Color',
										'uplifters-site-builder-blocks'
									) }
								</p>

								<ColorPalette
									value={ shownShadow.color }
									onChange={ ( color ) =>
										setShadowPart( 'color', color )
									}
									enableAlpha
									clearable={ false }
								/>

								{ currentShadow && hasRowHeight && (
									<p className="group-layout-column-panel__note group-layout-column-panel__note--after">
										{ __(
											'The Row has a height and may cut the shadow. Add Row padding for room.',
											'uplifters-site-builder-blocks'
										) }
									</p>
								) }
							</div>
						</PanelBody>
					</div>
				</PanelBody>
			</InspectorControls>

			<div { ...innerBlocksWrapperProps }>
				{ innerBlocksChildren }

				{ isEmpty && <EmptyColumnAdd clientId={ clientId } /> }
			</div>
		</>
	);
}
