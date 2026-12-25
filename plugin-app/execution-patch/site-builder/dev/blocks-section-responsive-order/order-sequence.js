/**
 * Per-device child order: the pure sequence maths.
 *
 * Kept free of React and of any @wordpress import so it can be reasoned about
 * — and tested — on its own. The editor wiring lives in responsive-order.js
 * and the frontend counterpart in
 * plugin-app/backend-kit/editor-panel/editor-canvas/responsive-order-css.php.
 *
 * A sequence is a permutation of the 1-based slot numbers, read left to right
 * as the display order: [ 2, 1, 3 ] shows slot 2 first, then slot 1, then 3.
 * A slot number is a position in the block's document order.
 */

export const RESPONSIVE_ORDER_DEVICES = [ 'desktop', 'tablet', 'mobile' ];

/**
 * The order a layout has before anyone reorders it.
 *
 * @param {number} count Number of slots.
 * @return {number[]} Slot numbers 1..count.
 */
export function getNaturalOrder( count ) {
	return Array.from(
		{ length: Math.max( 0, count ) },
		( ignored, index ) => index + 1
	);
}

/**
 * Normalise one device's saved value into a permutation of 1..count.
 *
 * Anything unusable is dropped, and slots the saved value never mentioned keep
 * their natural order at the end — so a layout that just gained a column shows
 * the new column last instead of jumping it to the front.
 *
 * @param {*}      raw   One device's saved sequence.
 * @param {number} count Number of slots.
 * @return {number[]} Normalised sequence.
 */
export function normalizeOrderSequence( raw, count ) {
	const slotCount = Math.max( 0, Number( count ) || 0 );
	const sequence = [];
	const seen = new Set();

	if ( Array.isArray( raw ) ) {
		raw.forEach( ( value ) => {
			const slot = Number( value );

			if (
				! Number.isInteger( slot ) ||
				slot < 1 ||
				slot > slotCount ||
				seen.has( slot )
			) {
				return;
			}

			seen.add( slot );
			sequence.push( slot );
		} );
	}

	for ( let slot = 1; slot <= slotCount; slot++ ) {
		if ( ! seen.has( slot ) ) {
			sequence.push( slot );
		}
	}

	return sequence;
}

/**
 * Normalise every device's sequence at once.
 *
 * @param {*}      raw   Raw childOrder attribute.
 * @param {number} count Number of slots.
 * @return {Object} Per-device normalised sequences.
 */
export function resolveOrder( raw, count ) {
	const source =
		raw && typeof raw === 'object' && ! Array.isArray( raw ) ? raw : {};

	return RESPONSIVE_ORDER_DEVICES.reduce( ( result, device ) => {
		result[ device ] = normalizeOrderSequence( source[ device ], count );

		return result;
	}, {} );
}

/**
 * Whether a sequence leaves every slot where it already was.
 *
 * @param {number[]} sequence Normalised sequence.
 */
export function isNaturalOrder( sequence ) {
	return sequence.every( ( slot, position ) => slot === position + 1 );
}

/**
 * Move whatever sits at one display position to another, closing the gap.
 *
 * @param {number[]} sequence     Normalised sequence.
 * @param {number}   fromPosition 0-based display position to move.
 * @param {number}   toPosition   0-based display position to move it to.
 * @return {number[]} Reordered sequence.
 */
export function withSlotMoved( sequence, fromPosition, toPosition ) {
	if (
		fromPosition === toPosition ||
		fromPosition < 0 ||
		toPosition < 0 ||
		fromPosition >= sequence.length ||
		toPosition >= sequence.length
	) {
		return sequence;
	}

	const next = [ ...sequence ];
	const [ moved ] = next.splice( fromPosition, 1 );

	next.splice( toPosition, 0, moved );

	return next;
}

/**
 * Drop one slot from every device's sequence.
 *
 * Slots are identified by position, so removing one renumbers the slots after
 * it. Without that shift the saved sequences would keep pointing at whatever
 * moved into the vacated number.
 *
 * @param {Object} orderObject Per-device normalised sequences.
 * @param {number} slot        1-based slot number being removed.
 * @return {Object} Per-device sequences for the shorter layout.
 */
export function withSlotRemoved( orderObject, slot ) {
	return RESPONSIVE_ORDER_DEVICES.reduce( ( result, device ) => {
		result[ device ] = ( orderObject[ device ] || [] )
			.filter( ( candidate ) => candidate !== slot )
			.map( ( candidate ) =>
				candidate > slot ? candidate - 1 : candidate
			);

		return result;
	}, {} );
}

/**
 * Work out which single block moved between two document orders.
 *
 * Gutenberg's move arrows and drag-and-drop both land as "the block list is
 * now in this order", with no record of what the editor did. Replaying every
 * possible single move is exact, and a layout has at most a handful of
 * children, so the cost does not matter.
 *
 * @param {string[]} previousIds Client ids before the change.
 * @param {string[]} currentIds  Client ids after it.
 * @return {?Object} { clientId, from, to }, or null when it was not one move.
 */
export function getDocumentMove( previousIds, currentIds ) {
	if ( previousIds.length !== currentIds.length ) {
		return null;
	}

	for ( let from = 0; from < previousIds.length; from++ ) {
		const rest = previousIds.filter( ( ignored, index ) => index !== from );

		for ( let to = 0; to < currentIds.length; to++ ) {
			if ( to === from ) {
				continue;
			}

			const candidate = [ ...rest ];

			candidate.splice( to, 0, previousIds[ from ] );

			if (
				candidate.every( ( id, index ) => id === currentIds[ index ] )
			) {
				return { clientId: previousIds[ from ], from, to };
			}
		}
	}

	return null;
}

/**
 * Renumber every device's sequence after the blocks inside a layout changed:
 * a block added from an empty slot's plus, the list view, a paste, a
 * transform, a removal, a move.
 *
 * A slot is a position in the document, with the empty slots numbered after
 * the filled ones, so any change to the blocks renumbers the slots. Each slot
 * is followed by what it holds instead: a block keeps the place it was shown
 * in, a removed block leaves an empty slot where it was, and a new block fills
 * an empty slot — `preferredSlot` first, the one whose plus was clicked — or,
 * once none is left, gets a new slot at the end.
 *
 * @param {Object}   orderObject   Per-device sequences for `count` slots.
 * @param {string[]} previousIds   Block client ids before the change.
 * @param {string[]} currentIds    Block client ids after it.
 * @param {number}   count         Number of slots before the change.
 * @param {?number}  preferredSlot Empty slot the first new block goes into.
 * @return {Object} { order, added }: per-device sequences in the new
 *                  numbering, and how many slots had to be added.
 */
export function getOrderAfterBlocksChanged(
	orderObject,
	previousIds,
	currentIds,
	count,
	preferredSlot
) {
	const slots = getNaturalOrder( count );
	const addedIds = currentIds.filter(
		( id ) => ! previousIds.includes( id )
	);

	// Slots with nothing in them after the change: the ones that were already
	// empty, and the ones whose block is gone.
	const freeSlots = slots.filter(
		( slot ) =>
			slot > previousIds.length ||
			! currentIds.includes( previousIds[ slot - 1 ] )
	);

	if ( freeSlots.includes( preferredSlot ) ) {
		freeSlots.splice( freeSlots.indexOf( preferredSlot ), 1 );
		freeSlots.unshift( preferredSlot );
	}

	const newBlockInSlot = new Map();

	addedIds.slice( 0, freeSlots.length ).forEach( ( id, index ) => {
		newBlockInSlot.set( freeSlots[ index ], id );
	} );

	// Filled slots are numbered by their block's place in the document and the
	// empty ones after them, in the order they already had.
	let nextEmptySlot = currentIds.length + 1;
	const renumbered = new Map();

	slots.forEach( ( slot ) => {
		const id = newBlockInSlot.has( slot )
			? newBlockInSlot.get( slot )
			: previousIds[ slot - 1 ];
		const index = id ? currentIds.indexOf( id ) : -1;

		renumbered.set( slot, -1 === index ? nextEmptySlot++ : index + 1 );
	} );

	const appended = addedIds
		.slice( freeSlots.length )
		.map( ( id ) => currentIds.indexOf( id ) + 1 );

	const order = RESPONSIVE_ORDER_DEVICES.reduce( ( result, device ) => {
		result[ device ] = [
			...( orderObject[ device ] || [] ).map( ( slot ) =>
				renumbered.get( slot )
			),
			...appended,
		];

		return result;
	}, {} );

	return { order, added: appended.length };
}

/**
 * The CSS `order` a slot has under a sequence.
 *
 * `order` starts at 1 so that anything the editor adds alongside the slots —
 * which keeps the initial value of 0 — cannot sort ahead of them by accident.
 *
 * @param {number[]} sequence Normalised sequence.
 * @param {number}   slot     1-based slot number.
 * @return {number} CSS order value.
 */
export function getSlotOrder( sequence, slot ) {
	const position = sequence.indexOf( slot );

	return position === -1 ? slot : position + 1;
}
