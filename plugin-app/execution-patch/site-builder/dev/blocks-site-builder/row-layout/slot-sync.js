/*
 * Keeps the Row Layout's order, heights, widths and styles in step with its
 * blocks, however they changed (an empty row's plus, the list view, the
 * toolbar's arrows, drag and drop, a paste, a transform, a removal). A layout
 * effect, so a new block never flashes up in the wrong row first.
 */
import { useLayoutEffect, useRef } from '@wordpress/element';
import {
	getDocumentMove,
	getOrderAfterBlocksChanged,
	resolveOrder,
} from '../../blocks-section-responsive-order/responsive-order';
import {
	MIN_ROWS,
	compactRowLists,
	compactRowStyles,
	getRowListsAfterBlocksChanged,
	getSlotRenumbering,
	isSameList,
	remapRowStyles,
	resolveRowLists,
	resolveRowStyles,
	stepSlot,
	toRowHeight,
	toRowWidth,
} from './helpers';

// Returns the block order the effect last saw (documentOrderRef) and the
// empty row claiming the next new block (pendingSlotRef).
export function useSlotSync( {
	clientId,
	device,
	rowClientIds,
	childOrder,
	rows,
	rowHeights,
	rowWidths,
	rowStyles,
	rowTotal,
	savedRows,
	pickedSlot,
	setPickedSlot,
	setAttributes,
	moveBlocksToPosition,
	markNextChangeAsNotPersistent,
} ) {
	const documentOrderRef = useRef( null );
	const pendingSlotRef = useRef( null );
	const orderAttributesKey = JSON.stringify( [
		childOrder,
		rows,
		rowHeights,
		rowWidths,
		rowStyles,
	] );
	const committedOrderAttributesKeyRef = useRef( orderAttributesKey );

	useLayoutEffect( () => {
		const previousIds = documentOrderRef.current;

		documentOrderRef.current = rowClientIds;

		// Unchanged, or changed together with the attributes (an undo, a redo,
		// this block's own controls): nothing to renumber.
		if (
			! previousIds ||
			isSameList( previousIds, rowClientIds ) ||
			committedOrderAttributesKeyRef.current !== orderAttributesKey
		) {
			return;
		}

		const previousCount = Math.max(
			rowTotal,
			savedRows,
			previousIds.length,
			MIN_ROWS
		);
		const previousOrder = resolveOrder( childOrder, previousCount );
		const move = getDocumentMove( previousIds, rowClientIds );
		const markNotPersistent = () => {
			if ( typeof markNextChangeAsNotPersistent === 'function' ) {
				markNextChangeAsNotPersistent();
			}
		};

		// On tablet and mobile the document keeps matching desktop: a document
		// move is undone and taken through the device's own order instead; the
		// rows keep their numbers, heights, widths and styles.
		if ( move && 'desktop' !== device ) {
			const sequence = previousOrder[ device ];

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
				childOrder: {
					...previousOrder,
					[ device ]: stepSlot(
						sequence,
						move.from + 1,
						move.to - move.from
					),
				},
			} );

			return;
		}

		// A new block goes into the clicked empty row, unless it replaced
		// another (a transform keeps its row).
		const preferredSlot = previousIds.some(
			( id ) => ! rowClientIds.includes( id )
		)
			? null
			: pendingSlotRef.current;
		const { order, added } = getOrderAfterBlocksChanged(
			previousOrder,
			previousIds,
			rowClientIds,
			previousCount,
			preferredSlot
		);

		// A list before and after, both as saved.
		const carry = ( raw, toValue ) => {
			const previous = resolveRowLists( raw, previousCount, toValue );

			return [
				compactRowLists( previous, toValue ),
				compactRowLists(
					getRowListsAfterBlocksChanged(
						previous,
						previousIds,
						rowClientIds,
						previousCount,
						preferredSlot,
						toValue
					),
					toValue
				),
			];
		};
		const [ previousHeights, heights ] = carry( rowHeights, toRowHeight );
		const [ previousWidths, widths ] = carry( rowWidths, toRowWidth );
		const renumbered = getSlotRenumbering(
			previousIds,
			rowClientIds,
			previousCount,
			preferredSlot
		);
		const previousStyles = compactRowStyles(
			resolveRowStyles( rowStyles )
		);
		const nextStyles = remapRowStyles( previousStyles, renumbered );

		if ( pickedSlot && renumbered.has( pickedSlot ) ) {
			setPickedSlot( renumbered.get( pickedSlot ) );
		}

		if ( rowClientIds.length > previousIds.length ) {
			pendingSlotRef.current = null;
		}

		// A desktop move: the other devices were renumbered to keep what they
		// showed, and desktop shows the move.
		if ( move ) {
			order[ device ] = stepSlot(
				order[ device ],
				move.to + 1,
				move.to - move.from
			);
		}

		const nextAttributes = { childOrder: order, rowHeights: heights };

		if ( added ) {
			nextAttributes.rows = previousCount + added;
		}

		if ( JSON.stringify( widths ) !== JSON.stringify( previousWidths ) ) {
			nextAttributes.rowWidths = widths;
		}

		if ( previousStyles.length || nextStyles.length ) {
			nextAttributes.rowStyles = nextStyles;
		}

		const currentAttributes = {
			childOrder: previousOrder,
			rowHeights: previousHeights,
			rows: previousCount,
			rowWidths: previousWidths,
			rowStyles: previousStyles,
		};

		// Nothing renumbered: a write would leave a stray change on top of what
		// was just done, an undo included.
		if (
			Object.keys( nextAttributes ).every(
				( key ) =>
					JSON.stringify( nextAttributes[ key ] ) ===
					JSON.stringify( currentAttributes[ key ] )
			)
		) {
			return;
		}

		markNotPersistent();
		setAttributes( nextAttributes );
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ rowClientIds ] );

	// After the effect above, so that one compares against the previous commit.
	useLayoutEffect( () => {
		committedOrderAttributesKeyRef.current = orderAttributesKey;
	} );

	return { documentOrderRef, pendingSlotRef };
}
