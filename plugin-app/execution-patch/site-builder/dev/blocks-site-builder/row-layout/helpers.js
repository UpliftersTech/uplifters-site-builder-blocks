/*
 * The Row Layout's constants and pure helpers: every row's height, width and
 * look, kept per row by slot (its place in the document, the empty rows after
 * the filled ones), and how they follow the blocks. This block's own copies:
 * every block stands on its own.
 */
import { __ } from '@wordpress/i18n';
import {
	RESPONSIVE_ORDER_DEVICES,
	getNaturalOrder,
	getOrderAfterBlocksChanged,
	withSlotMoved,
} from '../../blocks-section-responsive-order/responsive-order';

export const MIN_ROWS = 1;
export const MAX_ROWS = 12; // The Row Count slider's end, unless more rows.
export const DEFAULT_PADDING = '5px'; // As in block.json and render.php.
export const DEFAULT_DIVIDER_GAP = '5px';
export const MAX_ROW_HEIGHT = 1000; // The Height slider's end, unless taller.
export const FALLBACK_ROW_HEIGHT = 100; // Before a measurement.
export const MIN_ROW_WIDTH = 10; // The Row Width slider's range, in %;
export const FULL_ROW_WIDTH = 100; // 100 is the full width, saved as null.
export const MAX_ROW_RADIUS = 100; // The Border Radius slider's end.
export const ROW_STYLE_NONE = 'none';
export const DEFAULT_SHADOW_COLOR = 'rgba(0, 0, 0, 0.12)';
export const EMPTY_SHADOW = {
	x: 0,
	y: 0,
	blur: 0,
	spread: 0,
	color: DEFAULT_SHADOW_COLOR,
};

// Every row in the canvas carries its slot in this attribute.
export const SLOT_ATTRIBUTE = 'data-row-layout-row';

// Row Styles must stay on show this many frames in a row; the most tried.
export const STYLES_TAB_SETTLE_FRAMES = 15;
export const TAB_MAX_FRAMES = 120;

export const DEVICE_LABELS = {
	desktop: __( 'Desktop', 'uplifters-site-builder-blocks' ),
	tablet: __( 'Tablet', 'uplifters-site-builder-blocks' ),
	mobile: __( 'Mobile', 'uplifters-site-builder-blocks' ),
};

// The devices a device takes a style value from, itself first.
const DEVICE_CHAIN = {
	desktop: [ 'desktop' ],
	tablet: [ 'tablet', 'desktop' ],
	mobile: [ 'mobile', 'tablet', 'desktop' ],
};

// ─── General ──────────────────────────────────────────────────────────────────

export const isPlainObject = ( value ) =>
	value !== null && typeof value === 'object' && ! Array.isArray( value );

export const hasValue = ( value ) =>
	value !== undefined && value !== null && value !== '';

const perDevice = ( fn ) =>
	RESPONSIVE_ORDER_DEVICES.reduce(
		( acc, device ) => ( { ...acc, [ device ]: fn( device ) } ),
		{}
	);

export const isSameList = ( a, b ) =>
	a.length === b.length &&
	a.every( ( value, index ) => value === b[ index ] );

const trimNulls = ( list ) => {
	const next = [ ...list ];

	while ( next.length && next[ next.length - 1 ] === null ) {
		next.pop();
	}

	return next;
};

export const withoutSlot = ( list, slot ) =>
	list.filter( ( ignored, index ) => index !== slot - 1 );

// Moves `slot` by `delta` places in `sequence`, kept inside it.
export const stepSlot = ( sequence, slot, delta ) => {
	const position = sequence.indexOf( slot );

	return withSlotMoved(
		sequence,
		position,
		Math.max( 0, Math.min( sequence.length - 1, position + delta ) )
	);
};

// A per-device string attribute on a device, else on the first that has one.
export const getResponsiveValue = ( attributes, key, device ) => {
	const value = attributes[ key ] || {};

	return (
		value[ device ] || value.desktop || value.tablet || value.mobile || ''
	);
};

export const getPxNumber = ( value, fallback ) => {
	const match = /(-?\d+(?:\.\d+)?)/.exec( value || '' );
	const parsed = match ? Number( match[ 1 ] ) : NaN;

	return Number.isNaN( parsed ) ? fallback : parsed;
};

// What a block drag carries: { type: 'inserter', blocks } from the inserter,
// { type: 'block', srcClientIds, srcRootClientId } from the canvas.
export const parseDropEvent = ( event ) => {
	try {
		return JSON.parse( event.dataTransfer.getData( 'wp-blocks' ) ) || {};
	} catch {
		return {};
	}
};

// ─── Heights and widths ───────────────────────────────────────────────────────

/*
 * `rowHeights` (px, null = Auto, as tall as the content) and `rowWidths` (%,
 * null = full width) keep one entry per device per row in document order
 * (index = slot - 1). Devices do not inherit from each other.
 */

export const toRowHeight = ( value ) =>
	hasValue( value ) &&
	Number.isFinite( Number( value ) ) &&
	Number( value ) >= 0
		? Math.round( Number( value ) )
		: null;

export const toRowWidth = ( value ) => {
	const width = hasValue( value ) ? Math.round( Number( value ) ) : NaN;

	return ! Number.isFinite( width ) || width >= FULL_ROW_WIDTH
		? null
		: Math.max( MIN_ROW_WIDTH, width );
};

// A per-row list attribute for `count` rows, every entry read with `toValue`.
export const resolveRowLists = ( raw, count, toValue ) =>
	perDevice( ( device ) => {
		const list =
			isPlainObject( raw ) && Array.isArray( raw[ device ] )
				? raw[ device ]
				: [];

		return Array.from( { length: count }, ( ignored, index ) =>
			toValue( list[ index ] )
		);
	} );

// As saved: the rows at the end with nothing set are left out.
export const compactRowLists = ( lists, toValue ) =>
	perDevice( ( device ) =>
		trimNulls( ( lists[ device ] || [] ).map( toValue ) )
	);

export const withRowEntryRemoved = ( lists, slot ) =>
	perDevice( ( device ) => withoutSlot( lists[ device ] || [], slot ) );

// Entries carried along when blocks move, go or come: from the natural order,
// getOrderAfterBlocksChanged's answer reads "row i + 1 is now order[ i ]".
export const getRowListsAfterBlocksChanged = (
	lists,
	previousIds,
	currentIds,
	count,
	preferredSlot,
	toValue
) => {
	const natural = getNaturalOrder( count );
	const { order, added } = getOrderAfterBlocksChanged(
		{ desktop: natural, tablet: natural, mobile: natural },
		previousIds,
		currentIds,
		count,
		preferredSlot
	);
	const nextCount = count + added;

	return perDevice( ( device ) => {
		const next = Array.from( { length: nextCount }, () => null );

		natural.forEach( ( slot, index ) => {
			const target = order.desktop[ index ];

			if ( target >= 1 && target <= nextCount ) {
				next[ target - 1 ] = toValue(
					( lists[ device ] || [] )[ slot - 1 ]
				);
			}
		} );

		return next;
	} );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

/*
 * `rowStyles`: one entry per row by slot, every value per device, only the
 * devices that have one:
 *   { backgroundColor: { desktop: '#fff' }, borderRadius: { desktop: 12 },
 *     shadow: { desktop: { x, y, blur, spread, color } }, clip: false }
 * A device without a value takes the next larger device's; `none` (a radius
 * of 0) takes a larger device's away. `clip` (on unless false) clips the
 * content to the corners. Renumbered with the blocks; render.php prints the
 * same.
 */

// A color render.php accepts too (hex, rgb(a), hsl(a)), or ''.
export const sanitizeRowColor = ( value ) => {
	const color = typeof value === 'string' ? value.trim() : '';

	return /^#[a-fA-F0-9]{3,8}$|^rgba?\([0-9.,\s%]+\)$|^hsla?\([0-9.,\s%deg]+\)$/.test(
		color
	)
		? color
		: '';
};

export const resolveRowStyles = ( raw ) =>
	Array.isArray( raw )
		? raw.map( ( entry ) => ( isPlainObject( entry ) ? entry : null ) )
		: [];

export const isEmptyRowStyle = ( entry ) =>
	! isPlainObject( entry ) ||
	! Object.keys( entry ).some( ( key ) =>
		'clip' === key
			? entry.clip === false
			: isPlainObject( entry[ key ] ) &&
				Object.keys( entry[ key ] ).length > 0
	);

// As saved: empty entries null, the trailing ones left out.
export const compactRowStyles = ( styles ) =>
	trimNulls(
		Array.from( { length: styles.length }, ( ignored, index ) =>
			isEmptyRowStyle( styles[ index ] ) ? null : styles[ index ]
		)
	);

// One value for a device and the device it comes from ({} when none applies).
export const getRowValue = ( entry, prop, device, skipOwn = false ) => {
	const values = isPlainObject( entry ) ? entry[ prop ] : null;
	const chain = DEVICE_CHAIN[ device ] || DEVICE_CHAIN.desktop;
	const sources = skipOwn ? chain.slice( 1 ) : chain;
	const from = isPlainObject( values )
		? sources.find( ( source ) => hasValue( values[ source ] ) )
		: undefined;

	return { value: from ? values[ from ] : undefined, from };
};

export const toShadow = ( raw ) => {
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
		color: sanitizeRowColor( raw.color ) || DEFAULT_SHADOW_COLOR,
	};
};

// A row's look on a device, every value resolved.
export const getRowLook = ( entry, device ) => {
	const background = getRowValue( entry, 'backgroundColor', device ).value;
	const radius = Number( getRowValue( entry, 'borderRadius', device ).value );
	const shadow = getRowValue( entry, 'shadow', device ).value;

	return {
		backgroundColor:
			background === ROW_STYLE_NONE ? '' : sanitizeRowColor( background ),
		borderRadius: Number.isFinite( radius )
			? Math.min( 500, Math.max( 0, Math.round( radius ) ) )
			: 0,
		shadow: shadow === ROW_STYLE_NONE ? null : toShadow( shadow ),
		clip: ! isPlainObject( entry ) || entry.clip !== false,
	};
};

/*
 * Old slot → new slot when the blocks change, as getOrderAfterBlocksChanged
 * renumbers the order: a block keeps its style, a removed block leaves it on
 * the empty row, a new block takes the one of the empty row it fills.
 */
export const getSlotRenumbering = (
	previousIds,
	currentIds,
	count,
	preferredSlot
) => {
	const slots = Array.from( { length: count }, ( ignored, i ) => i + 1 );
	const addedIds = currentIds.filter(
		( id ) => ! previousIds.includes( id )
	);
	const freeSlots = slots.filter(
		( slot ) =>
			slot > previousIds.length ||
			! currentIds.includes( previousIds[ slot - 1 ] )
	);

	if ( freeSlots.includes( preferredSlot ) ) {
		freeSlots.splice( freeSlots.indexOf( preferredSlot ), 1 );
		freeSlots.unshift( preferredSlot );
	}

	const newBlockInSlot = new Map(
		addedIds
			.slice( 0, freeSlots.length )
			.map( ( id, index ) => [ freeSlots[ index ], id ] )
	);
	let nextEmptySlot = currentIds.length + 1;

	return new Map(
		slots.map( ( slot ) => {
			const id = newBlockInSlot.has( slot )
				? newBlockInSlot.get( slot )
				: previousIds[ slot - 1 ];
			const index = id ? currentIds.indexOf( id ) : -1;

			return [ slot, -1 === index ? nextEmptySlot++ : index + 1 ];
		} )
	);
};

export const remapRowStyles = ( styles, renumbered ) => {
	const next = [];

	styles.forEach( ( entry, index ) => {
		const slot = renumbered.get( index + 1 );

		if ( entry && slot ) {
			next[ slot - 1 ] = entry;
		}
	} );

	return compactRowStyles( next );
};

// ─── The canvas stylesheet ────────────────────────────────────────────────────

// The CSS of a filled row with a height of its own, as render.php prints it.
// Taller content scrolls (a Column Layout column by column, clipped 2px out,
// where its hover frame is), images shrink into it, the canvas's empty
// caption line is hidden; min-height: 0 undoes the canvas's 140px minimum.
const getRowHeightCss = ( scope, blockId, height ) => {
	if ( height === null || height === undefined ) {
		return '';
	}

	const block = `[data-block="${ blockId }"]`;
	const rows = [
		`${ scope } > ${ block }`,
		`${ scope } > :has(> ${ block })`,
	];
	const figures = rows.flatMap( ( s ) => [
		`${ s }:is(figure)`,
		`${ s } > figure`,
	] );
	const rule = ( selectors, declarations ) =>
		`${ selectors.join( ', ' ) } { ${ declarations } }`;

	return (
		rule(
			rows,
			`height: ${ height }px; min-height: 0; grid-auto-rows: minmax(0, 1fr);`
		) +
		rule(
			[
				...rows.map( ( s ) => `${ s }:not(.column-layout)` ),
				...rows.map(
					( s ) =>
						`${ s }.column-layout > :is([data-block], :has(> [data-block]))`
				),
			],
			'overflow-x: hidden; overflow-y: auto; scrollbar-width: thin;'
		) +
		rule(
			rows.map( ( s ) => `${ s }.column-layout` ),
			'overflow: clip; overflow-clip-margin: 2px;'
		) +
		rule(
			figures.map(
				( s ) =>
					`${ s }:not(.is-selected):not(:focus-within) > figcaption:has(> [data-rich-text-placeholder])`
			),
			'display: none;'
		) +
		rule(
			figures,
			'display: flex; flex-direction: column; max-height: 100%; min-height: 0;'
		) +
		rule(
			figures.map( ( s ) => `${ s } > a` ),
			'display: flex; flex-direction: column; min-height: 0;'
		) +
		rule(
			figures.flatMap( ( s ) => [ `${ s } > img`, `${ s } > a > img` ] ),
			'flex: 0 1 auto; min-height: 0; object-fit: var(--uplifters-site-builder-blocks-image-single-object-fit, cover);'
		)
	);
};

// !important: the row is the block, whose inline style would win.
const getRowLookCss = ( { backgroundColor, borderRadius, shadow } ) =>
	( backgroundColor
		? `background-color:${ backgroundColor } !important;`
		: '' ) +
	( borderRadius > 0
		? `border-radius:${ borderRadius }px !important;`
		: '' ) +
	( shadow
		? `box-shadow:${ shadow.x }px ${ shadow.y }px ${ shadow.blur }px ${ shadow.spread }px ${ shadow.color } !important;`
		: '' );

/*
 * Every row's height, look and width on a device, as a stylesheet in the
 * layout, as on the front end: a block's own inline height stays (empty rows
 * get theirs inline). A narrower row is centred, its line, three-dot button
 * and badge with it. The clip is of no weight (:where), so a row with a
 * height keeps scrolling.
 */
export const getRowSheet = (
	scope,
	blockIds,
	heights,
	widths,
	styles,
	count,
	device
) =>
	blockIds
		.map( ( blockId, index ) =>
			getRowHeightCss( scope, blockId, heights[ index ] )
		)
		.join( '' ) +
	Array.from( { length: count }, ( ignored, index ) => {
		const look = getRowLook( styles[ index ] || null, device );
		const width = widths[ index ];
		const slot = index + 1;
		const selector = `${ scope } > [${ SLOT_ATTRIBUTE }="${ slot }"]`;
		const isNarrow = width !== null && width !== undefined;
		const declarations =
			getRowLookCss( look ) +
			( isNarrow
				? `width:${ width }% !important;justify-self:center;`
				: '' );
		const side = `${ ( 100 - width ) / 2 }%`;
		const inset = `calc(${ side } + var(--row-layout-frame-inset, 0px))`;

		return (
			( declarations ? `${ selector }{${ declarations }}` : '' ) +
			( isNarrow
				? `${ scope } > .row-layout__row-frame[data-slot="${ slot }"]{left:${ inset };right:${ inset };}` +
					`${ scope } > :is(.row-layout__row-menu, .row-layout__style-badge)[data-slot="${ slot }"]{left:${ side };right:${ side };}`
				: '' ) +
			( look.borderRadius > 0 && look.clip
				? `:where(${ selector }){overflow:hidden;overflow:clip;}`
				: '' )
		);
	} ).join( '' );
