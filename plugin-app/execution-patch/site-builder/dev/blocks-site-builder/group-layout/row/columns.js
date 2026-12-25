/*
 * The Row's grid by Column: how many columns, how wide, in which order on each
 * device. Used by the Row (edit.js) and by the Column (../column/edit.js),
 * whose Settings → Column Count sets how many Columns its Row holds.
 *
 * Kept apart from edit.js so the Column can use it without importing the Row's
 * edit.js, which imports the Column.
 *
 * Every block straight inside the Row is a Column, and a column of the grid is
 * a Column: its slot is its place in the document. The Row keeps the grid's
 * settings by slot — per-device order (childOrder) and widths (columnWidths) —
 * and `sections`, the count of grid tracks the front end prints.
 */
import { createBlock } from '@wordpress/blocks';

import {
	isNaturalOrder,
	resolveOrder,
} from '../../../blocks-section-responsive-order/responsive-order';

import { COLUMN_BLOCK } from '../column/block-name';

export const MIN_COLUMNS = 1;
export const MAX_COLUMNS = 6;
export const DEVICES = [ 'desktop', 'tablet', 'mobile' ];

export const getEqualWidths = ( count ) => {
	if ( ! count ) {
		return [];
	}
	const w = 100 / count;
	return Array.from( { length: count }, () => w );
};

export const normalizeWidths = ( widths, count ) => {
	if ( ! count ) {
		return [];
	}
	if ( ! Array.isArray( widths ) || widths.length !== count ) {
		return getEqualWidths( count );
	}
	const nums = widths.map( ( w ) => Math.max( 0, Number( w ) || 0 ) );
	const total = nums.reduce( ( s, w ) => s + w, 0 );
	// A width of 0 is a column that fits its content, so a list of them all is
	// every column fitting its content.
	if ( total <= 0 ) {
		return nums.map( () => 0 );
	}
	return nums.map( ( w ) => ( w / total ) * 100 );
};

/**
 * Given the raw columnWidths attribute, return a stable { desktop, tablet,
 * mobile } object where every device's widths array is normalised to exactly
 * `count` entries summing to 100.
 * @param {Object|undefined} raw   Raw columnWidths attribute value.
 * @param {number}           count Number of columns.
 */
export const resolveColumnWidths = ( raw, count ) => {
	if ( raw !== null && typeof raw === 'object' && ! Array.isArray( raw ) ) {
		return DEVICES.reduce( ( acc, key ) => {
			acc[ key ] = normalizeWidths(
				Array.isArray( raw[ key ] ) ? raw[ key ] : [],
				count
			);
			return acc;
		}, {} );
	}
	const eq = getEqualWidths( count );
	return { desktop: eq, tablet: [ ...eq ], mobile: [ ...eq ] };
};

// The least a width slider leaves a column, in percent: it can never be
// squeezed to 0, which would turn it into a "fit" column.
export const MIN_COLUMN_SHARE = 5;

/**
 * The column that gives or takes the difference when one column's width
 * changes: the nearest column to its right with a share of the row, else the
 * nearest one to its left. Every other column keeps its width.
 * @param {number[]} widths   One device's widths, in display order.
 * @param {number}   position The column's place in that order.
 * @return {number} Its neighbour's place, or -1 if it has none.
 */
export const getWidthNeighbour = ( widths, position ) => {
	for ( let index = position + 1; index < widths.length; index++ ) {
		if ( widths[ index ] > 0 ) {
			return index;
		}
	}

	for ( let index = position - 1; index >= 0; index-- ) {
		if ( widths[ index ] > 0 ) {
			return index;
		}
	}

	return -1;
};

/**
 * One device's widths with one column set to `value` percent. Only its
 * neighbour (getWidthNeighbour) gives up or takes back the difference, and
 * neither goes under MIN_COLUMN_SHARE.
 * @param {number[]} widths   One device's widths, in display order.
 * @param {number}   position The column's place in that order.
 * @param {number}   value    The width wanted, in percent.
 * @return {?number[]} The new widths, or null if the column cannot change.
 */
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

/**
 * One device's widths with one column fitting its content (a width of 0) or
 * taking a share of the row again. As with the slider, only its neighbour
 * changes: it takes the column's share, or gives it half of its own.
 * @param {number[]} widths   One device's widths, in display order.
 * @param {number}   position The column's place in that order.
 * @param {boolean}  fit      Fit its content, or not.
 * @return {?number[]} The new widths, or null if nothing changes.
 */
export const getWidthsWithFit = ( widths, position, fit ) => {
	const next = [ ...widths ];
	const isFit = ! ( next[ position ] > 0 );

	if ( fit === isFit ) {
		return null;
	}

	const neighbour = getWidthNeighbour( next, position );

	if ( fit ) {
		if ( -1 !== neighbour ) {
			next[ neighbour ] += next[ position ];
		}

		next[ position ] = 0;

		return next;
	}

	if ( -1 === neighbour ) {
		next[ position ] = 100;

		return next;
	}

	const half = next[ neighbour ] / 2;

	next[ neighbour ] -= half;
	next[ position ] = half;

	return next;
};

/**
 * Every device's order and widths after Columns were added or removed — any
 * change but a single move, which the Row's layout effect handles on its own.
 *
 * A device still showing the document order keeps showing it, so a new Column
 * appears where it was put (a duplicate right after its original). A device
 * with an order of its own keeps it, without the Columns that went, and shows
 * the new ones at the end.
 *
 * Widths go with their Columns. A new Column gets an equal share of the row
 * (none, if every column fits its content), the others give it up in
 * proportion to what they have, and the space a removed one leaves goes back
 * to the others the same way.
 * @param {string[]} previousIds    Column client ids before the change.
 * @param {string[]} nextIds        Column client ids after it.
 * @param {Object}   previousOrder  Per-device sequences, for previousIds.
 * @param {Object}   previousWidths Per-device widths, for previousIds.
 * @return {Object} { order, widths, sections } for nextIds.
 */
export const getColumnsAfterChange = (
	previousIds,
	nextIds,
	previousOrder,
	previousWidths
) => {
	const added = nextIds.filter( ( id ) => ! previousIds.includes( id ) );
	const order = {};
	const widths = {};

	DEVICES.forEach( ( device ) => {
		const sequence = previousOrder[ device ] || [];
		const shown = [];
		const widthOf = new Map();

		// The Columns in the order this device showed them, with their widths.
		sequence.forEach( ( slot, position ) => {
			const id = previousIds[ slot - 1 ];

			if ( id ) {
				shown.push( id );
				widthOf.set(
					id,
					Number( ( previousWidths[ device ] || [] )[ position ] ) ||
						0
				);
			}
		} );

		const nextShown = isNaturalOrder( sequence )
			? [ ...nextIds ]
			: [ ...shown.filter( ( id ) => nextIds.includes( id ) ), ...added ];

		const kept = nextShown.filter( ( id ) => widthOf.has( id ) );
		const keptTotal = kept.reduce(
			( sum, id ) => sum + widthOf.get( id ),
			0
		);
		const allFit = kept.length > 0 && keptTotal <= 0;
		const share = 100 / Math.max( nextShown.length, 1 );
		const room = 100 - share * ( nextShown.length - kept.length );

		widths[ device ] = normalizeWidths(
			nextShown.map( ( id ) => {
				if ( ! widthOf.has( id ) ) {
					return allFit ? 0 : share;
				}

				return keptTotal > 0
					? ( widthOf.get( id ) / keptTotal ) * room
					: 0;
			} ),
			nextShown.length
		);
		order[ device ] = nextShown.map( ( id ) => nextIds.indexOf( id ) + 1 );
	} );

	return {
		order,
		widths,
		sections: Math.max( nextIds.length, MIN_COLUMNS ),
	};
};

/**
 * How many columns a Row has: its Columns, or `sections` while a Row that has
 * not got its Columns yet has it run ahead.
 * @param {*}      sections The Row's `sections` attribute.
 * @param {number} filled   How many Columns it holds.
 */
export const getRowColumnCount = ( sections, filled ) =>
	Math.max( Number( sections ) || 0, filled, MIN_COLUMNS );

/**
 * Grows or shrinks a Row to `value` columns without resetting it: a new
 * Column joins at the end of the document (and of every device's own order)
 * and takes a share of the row, and a removed one hands its share back to the
 * others. Shrinking removes the empty Columns first, the last ones of the
 * document first, then the last ones with blocks in them.
 *
 * The Columns and the Row's order, widths and `sections` change in one step,
 * so one undo takes back both and the Row's layout effect has nothing left to
 * follow (it sees the attributes changed with the blocks).
 *
 * A selected Column that is removed hands the selection to the nearest Column
 * before it (or the first one), so the sidebar stays on a Column of the Row.
 * @param {Object} registry The data registry.
 * @param {string} rowId    The Row.
 * @param {number} value    The column count wanted.
 */
export function setRowColumnCount( registry, rowId, value ) {
	const blockEditor = registry.select( 'core/block-editor' );
	const columns = blockEditor.getBlocks( rowId );
	const ids = columns.map( ( column ) => column.clientId );
	const filled = ids.length;
	const next = Math.min(
		Math.max( MAX_COLUMNS, filled ),
		Math.max( MIN_COLUMNS, Math.round( Number( value ) ) || MIN_COLUMNS )
	);

	if ( next === filled ) {
		return;
	}

	const { insertBlocks, removeBlocks, selectBlock, updateBlockAttributes } =
		registry.dispatch( 'core/block-editor' );
	const attributes = blockEditor.getBlockAttributes( rowId ) || {};
	const count = getRowColumnCount( attributes.sections, filled );
	const previousOrder = resolveOrder( attributes.childOrder, count );
	const previousWidths = resolveColumnWidths(
		attributes.columnWidths,
		count
	);

	let nextIds;
	let change;

	if ( next > filled ) {
		const added = Array.from( { length: next - filled }, () =>
			createBlock( COLUMN_BLOCK )
		);

		nextIds = [ ...ids, ...added.map( ( column ) => column.clientId ) ];
		change = () => insertBlocks( added, filled, rowId, false );
	} else {
		const lastFirst = columns.slice().reverse();
		const removed = [
			...lastFirst.filter( ( column ) => ! column.innerBlocks.length ),
			...lastFirst.filter( ( column ) => column.innerBlocks.length ),
		]
			.slice( 0, filled - next )
			.map( ( column ) => column.clientId );

		nextIds = ids.filter( ( id ) => ! removed.includes( id ) );

		// The Column the selection is in (or that is selected), if it goes,
		// and the Column that takes the selection over.
		const selected = blockEditor.getSelectedBlockClientId();
		const selectedColumn = [
			selected,
			...( selected ? blockEditor.getBlockParents( selected ) : [] ),
		].find( ( id ) => id && removed.includes( id ) );
		let successor;

		if ( selectedColumn ) {
			successor =
				ids
					.slice( 0, ids.indexOf( selectedColumn ) )
					.reverse()
					.find( ( id ) => nextIds.includes( id ) ) || nextIds[ 0 ];
		}

		change = () => {
			removeBlocks( removed, false );

			if ( successor ) {
				selectBlock( successor );
			}
		};
	}

	const grid = getColumnsAfterChange(
		ids,
		nextIds,
		previousOrder,
		previousWidths
	);

	registry.batch( () => {
		change();
		updateBlockAttributes( rowId, {
			sections: grid.sections,
			columnWidths: grid.widths,
			childOrder: grid.order,
		} );
	} );
}
