/*
 * The Column Layout's constants and pure helpers: every column's width, height
 * and look, kept per column by slot (its place in the document, the empty
 * columns after the filled ones), and how they follow the blocks. This block's
 * own copies: every block stands on its own.
 */
import { __ } from '@wordpress/i18n';
import {
	getNaturalOrder,
	getOrderAfterBlocksChanged,
	withSlotMoved,
} from '../../blocks-section-responsive-order/responsive-order';

export const MIN_COLUMNS = 1;
export const MAX_COLUMNS = 6;
export const DEVICES = [ 'desktop', 'tablet', 'mobile' ];
export const MIN_COLUMN_SHARE = 5; // The least a width slider leaves, in %.
export const MAX_COLUMN_HEIGHT = 1000; // The Height slider's end, unless taller.
export const FALLBACK_COLUMN_HEIGHT = 100; // Before a measurement.
export const MAX_COLUMN_RADIUS = 100; // The Border Radius slider's end.
export const COLUMN_STYLE_NONE = 'none';
export const DEFAULT_SHADOW_COLOR = 'rgba(0, 0, 0, 0.12)';
export const EMPTY_SHADOW = {
	x: 0,
	y: 0,
	blur: 0,
	spread: 0,
	color: DEFAULT_SHADOW_COLOR,
};

// Every column in the canvas carries its slot in this attribute.
export const SLOT_ATTRIBUTE = 'data-column-layout-column';

// Column Styles must stay on show this many frames in a row; the most tried.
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

export const perDevice = ( fn ) =>
	DEVICES.reduce( ( acc, key ) => ( { ...acc, [ key ]: fn( key ) } ), {} );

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

// A per-device attribute (gap, padding, margin) as numbers.
export const resolveNumbers = ( raw ) =>
	perDevice(
		( key ) => Number( isPlainObject( raw ) ? raw[ key ] : raw ) || 0
	);

export const resolveBackgroundColor = ( raw ) =>
	perDevice( ( key ) => ( isPlainObject( raw ) && raw[ key ] ) || '' );

// What a block drag carries: { type: 'inserter', blocks } from the inserter,
// { type: 'block', srcClientIds, srcRootClientId } from the canvas.
export const parseDropEvent = ( event ) => {
	try {
		return JSON.parse( event.dataTransfer.getData( 'wp-blocks' ) ) || {};
	} catch {
		return {};
	}
};

// ─── Widths ───────────────────────────────────────────────────────────────────

/*
 * Widths are per device, by display position, in percent of the row; 0 is a
 * column that fits its content. A width belongs to a grid track, so a column
 * moved on a device takes its width along (getWidthsFollowingOrder).
 */

const getEqualWidths = ( count ) =>
	Array.from( { length: count }, () => 100 / count );

export const normalizeWidths = ( widths, count ) => {
	if ( ! count ) {
		return [];
	}

	if ( ! Array.isArray( widths ) || widths.length !== count ) {
		return getEqualWidths( count );
	}

	const nums = widths.map( ( w ) => Math.max( 0, Number( w ) || 0 ) );
	const total = nums.reduce( ( sum, w ) => sum + w, 0 );

	return nums.map( ( w ) => ( total > 0 ? ( w / total ) * 100 : 0 ) );
};

export const getGridTemplateColumns = ( widths, count ) => {
	const norm = normalizeWidths( widths, count );

	return norm.length
		? norm
				.map( ( w ) => ( w > 0 ? `minmax(1ch, ${ w }fr)` : 'auto' ) )
				.join( ' ' )
		: `repeat( ${ count || 1 }, minmax(1ch, 1fr) )`;
};

export const resolveColumnWidths = ( raw, count ) =>
	perDevice( ( key ) =>
		isPlainObject( raw )
			? normalizeWidths(
					Array.isArray( raw[ key ] ) ? raw[ key ] : [],
					count
				)
			: getEqualWidths( count )
	);

// One more column on every device: the others give it an equal share (or it
// fits its content too, where they all do).
export const withColumnAdded = ( widthsObj, count ) => {
	const share = 100 / ( count + 1 );

	return perDevice( ( key ) => {
		const current = normalizeWidths( widthsObj[ key ], count );

		return normalizeWidths(
			current.every( ( w ) => w === 0 )
				? [ ...current, 0 ]
				: [ ...current.map( ( w ) => w * ( 1 - share / 100 ) ), share ],
			count + 1
		);
	} );
};

// One column less: `positions` is where each device shows it.
export const withColumnRemoved = ( widthsObj, count, positions ) =>
	perDevice( ( key ) =>
		normalizeWidths(
			normalizeWidths( widthsObj[ key ], count ).filter(
				( ignored, i ) => i !== positions[ key ]
			),
			count - 1
		)
	);

export const getWidthsFollowingOrder = ( widths, fromSequence, toSequence ) =>
	normalizeWidths(
		toSequence.map( ( slot ) => widths[ fromSequence.indexOf( slot ) ] ),
		toSequence.length
	);

// The order attributes with one device's sequence changed, the widths
// following their columns.
export const withDeviceOrder = (
	device,
	order,
	widths,
	sequence,
	nextSequence
) => ( {
	childOrder: { ...order, [ device ]: nextSequence },
	columnWidths: {
		...widths,
		[ device ]: getWidthsFollowingOrder(
			widths[ device ],
			sequence,
			nextSequence
		),
	},
} );

// The column that gives or takes the difference when one column's width
// changes: the nearest one with a share to its right, else to its left.
export const getWidthNeighbour = ( widths, position ) => {
	const right = widths.findIndex( ( w, i ) => i > position && w > 0 );

	return -1 !== right
		? right
		: widths.reduce(
				( found, w, i ) => ( i < position && w > 0 ? i : found ),
				-1
			);
};

// One column set to `value` %; only its neighbour changes, and neither goes
// under MIN_COLUMN_SHARE. Null if the column cannot change.
export const getWidthsWithShare = ( widths, position, value ) => {
	const current = widths[ position ];
	const neighbour = getWidthNeighbour( widths, position );
	const requested = Number( value );

	if (
		! ( current > 0 ) ||
		-1 === neighbour ||
		! Number.isFinite( requested )
	) {
		return null;
	}

	const pair = current + widths[ neighbour ];
	const share = Math.min(
		pair - MIN_COLUMN_SHARE,
		Math.max( MIN_COLUMN_SHARE, requested )
	);
	const next = [ ...widths ];

	next[ position ] = share;
	next[ neighbour ] = pair - share;

	return next;
};

// One column fitting its content, or taking a share again: its neighbour takes
// its share, or gives it half of its own. Null if nothing changes.
export const getWidthsWithFit = ( widths, position, fit ) => {
	const next = [ ...widths ];

	if ( fit === ! ( next[ position ] > 0 ) ) {
		return null;
	}

	const neighbour = getWidthNeighbour( next, position );

	if ( fit ) {
		if ( -1 !== neighbour ) {
			next[ neighbour ] += next[ position ];
		}

		next[ position ] = 0;
	} else if ( -1 === neighbour ) {
		next[ position ] = 100;
	} else {
		next[ position ] = next[ neighbour ] / 2;
		next[ neighbour ] -= next[ position ];
	}

	return next;
};

// "Fit": as wide as its block rather than a share of the row.
export const getWidthLabel = ( width ) =>
	width > 0
		? `${ width.toFixed( 1 ).replace( /\.0$/, '' ) }%`
		: __( 'Fit', 'uplifters-site-builder-blocks' );

// ─── Heights ──────────────────────────────────────────────────────────────────

/*
 * `columnHeights` keeps a px height per device per column in document order
 * (index = slot - 1); null or no entry is Auto (as tall as the row). Devices
 * do not inherit from each other.
 */

export const toColumnHeight = ( value ) =>
	hasValue( value ) &&
	Number.isFinite( Number( value ) ) &&
	Number( value ) >= 0
		? Math.round( Number( value ) )
		: null;

export const resolveColumnHeights = ( raw, count ) =>
	perDevice( ( key ) => {
		const list =
			isPlainObject( raw ) && Array.isArray( raw[ key ] )
				? raw[ key ]
				: [];

		return Array.from( { length: count }, ( ignored, index ) =>
			toColumnHeight( list[ index ] )
		);
	} );

// As saved: the Auto columns at the end are left out.
export const compactColumnHeights = ( heights ) =>
	perDevice( ( key ) =>
		trimNulls( ( heights[ key ] || [] ).map( toColumnHeight ) )
	);

export const withColumnHeightRemoved = ( heights, slot ) =>
	perDevice( ( key ) => withoutSlot( heights[ key ] || [], slot ) );

// Heights carried along when blocks move, go or come: from the natural order,
// getOrderAfterBlocksChanged's answer reads "column i + 1 is now order[ i ]".
export const getColumnHeightsAfterBlocksChanged = (
	heights,
	previousIds,
	currentIds,
	count,
	preferredSlot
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

	return perDevice( ( key ) => {
		const next = Array.from( { length: nextCount }, () => null );

		natural.forEach( ( slot, index ) => {
			const target = order.desktop[ index ];

			if ( target >= 1 && target <= nextCount ) {
				next[ target - 1 ] = toColumnHeight(
					( heights[ key ] || [] )[ slot - 1 ]
				);
			}
		} );

		return next;
	} );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

/*
 * `columnStyles`: one entry per column by slot, every value per device, only
 * the devices that have one:
 *   { backgroundColor: { desktop: '#fff' }, borderRadius: { desktop: 12 },
 *     shadow: { desktop: { x, y, blur, spread, color } }, clip: false }
 * A device without a value takes the next larger device's; `none` (a radius
 * of 0) takes a larger device's away. `clip` (on unless false) clips the
 * content to the corners. Renumbered with the blocks; render.php prints the
 * same.
 */

// A color render.php accepts too (hex, rgb(a), hsl(a)), or ''.
export const sanitizeColumnColor = ( value ) => {
	const color = typeof value === 'string' ? value.trim() : '';

	return /^#[a-fA-F0-9]{3,8}$|^rgba?\([0-9.,\s%]+\)$|^hsla?\([0-9.,\s%deg]+\)$/.test(
		color
	)
		? color
		: '';
};

export const resolveColumnStyles = ( raw ) =>
	Array.isArray( raw )
		? raw.map( ( entry ) => ( isPlainObject( entry ) ? entry : null ) )
		: [];

export const isEmptyColumnStyle = ( entry ) =>
	! isPlainObject( entry ) ||
	! Object.keys( entry ).some( ( key ) =>
		'clip' === key
			? entry.clip === false
			: isPlainObject( entry[ key ] ) &&
				Object.keys( entry[ key ] ).length > 0
	);

// As saved: empty entries null, the trailing ones left out.
export const compactColumnStyles = ( styles ) =>
	trimNulls(
		Array.from( { length: styles.length }, ( ignored, index ) =>
			isEmptyColumnStyle( styles[ index ] ) ? null : styles[ index ]
		)
	);

// One value for a device and the device it comes from ({} when none applies).
export const getColumnValue = ( entry, prop, device, skipOwn = false ) => {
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
		color: sanitizeColumnColor( raw.color ) || DEFAULT_SHADOW_COLOR,
	};
};

// A column's look on a device, every value resolved.
export const getColumnLook = ( entry, device ) => {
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

/*
 * Old slot → new slot when the blocks change, as getOrderAfterBlocksChanged
 * renumbers the order: a block keeps its style, a removed block leaves it on
 * the empty column, a new block takes the one of the empty column it fills.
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

export const remapColumnStyles = ( styles, renumbered ) => {
	const next = [];

	styles.forEach( ( entry, index ) => {
		const slot = renumbered.get( index + 1 );

		if ( entry && slot ) {
			next[ slot - 1 ] = entry;
		}
	} );

	return compactColumnStyles( next );
};

// ─── The canvas stylesheet ────────────────────────────────────────────────────

// The CSS of a filled column with a height of its own, as render.php prints
// it. Taller content scrolls (a Column Layout column by column, clipped 2px
// out, where its hover frame is), images shrink into it, the canvas's empty
// caption line is hidden; min-height: 0 undoes the canvas's 140px minimum.
const getColumnHeightCss = ( scope, blockId, height ) => {
	if ( height === null || height === undefined ) {
		return '';
	}

	const block = `[data-block="${ blockId }"]`;
	const columns = [
		`${ scope } > ${ block }`,
		`${ scope } > :has(> ${ block })`,
	];
	const figures = columns.flatMap( ( s ) => [
		`${ s }:is(figure)`,
		`${ s } > figure`,
	] );
	const rule = ( selectors, declarations ) =>
		`${ selectors.join( ', ' ) } { ${ declarations } }`;

	return (
		rule(
			columns,
			`height: ${ height }px; min-height: 0; grid-auto-rows: minmax(0, 1fr);`
		) +
		rule(
			[
				...columns.map( ( s ) => `${ s }:not(.column-layout)` ),
				...columns.map(
					( s ) =>
						`${ s }.column-layout > :is([data-block], :has(> [data-block]))`
				),
			],
			'overflow-x: hidden; overflow-y: auto; scrollbar-width: thin;'
		) +
		rule(
			columns.map( ( s ) => `${ s }.column-layout` ),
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

// !important: the column is the block, whose inline style would win.
const getColumnLookCss = ( { backgroundColor, borderRadius, shadow } ) =>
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
 * Every column's height and look on a device, as a stylesheet in the layout,
 * as on the front end: a block's own inline height stays (empty columns get
 * theirs inline). The clip is of no weight (:where), so a column with a
 * height keeps scrolling.
 */
export const getColumnSheet = (
	scope,
	blockIds,
	heights,
	styles,
	count,
	device
) =>
	blockIds
		.map( ( blockId, index ) =>
			getColumnHeightCss( scope, blockId, heights[ index ] )
		)
		.join( '' ) +
	Array.from( { length: count }, ( ignored, index ) => {
		const look = getColumnLook( styles[ index ] || null, device );
		const selector = `${ scope } > [${ SLOT_ATTRIBUTE }="${ index + 1 }"]`;
		const declarations = getColumnLookCss( look );

		return (
			( declarations ? `${ selector }{${ declarations }}` : '' ) +
			( look.borderRadius > 0 && look.clip
				? `:where(${ selector }){overflow:hidden;overflow:clip;}`
				: '' )
		);
	} ).join( '' );
