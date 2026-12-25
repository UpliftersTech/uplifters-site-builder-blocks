/*
 * Keeps the Column Layout's order, widths, heights and styles in step with
 * its blocks, however they changed (an empty column's plus, the list view,
 * the toolbar's arrows, a paste, a transform, a removal). A layout effect, so
 * a new block never flashes up in the wrong column first.
 */
import { useLayoutEffect, useRef } from '@wordpress/element';
import {
	getDocumentMove,
	getOrderAfterBlocksChanged,
	resolveOrder,
} from '../../blocks-section-responsive-order/responsive-order';
import {
	MIN_COLUMNS,
	compactColumnHeights,
	compactColumnStyles,
	getColumnHeightsAfterBlocksChanged,
	getSlotRenumbering,
	getWidthsFollowingOrder,
	isSameList,
	remapColumnStyles,
	resolveColumnHeights,
	resolveColumnStyles,
	resolveColumnWidths,
	stepSlot,
	withColumnAdded,
	withDeviceOrder,
} from './helpers';

// Returns the block order the effect last saw (documentOrderRef) and the
// empty column claiming the next new block (pendingSlotRef).
export function useSlotSync( {
	clientId,
	device,
	blockIds,
	sections,
	childOrder,
	columnWidths,
	columnHeights,
	columnStyles,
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
		columnWidths,
		sections,
		columnHeights,
		columnStyles,
	] );
	const committedOrderAttributesKeyRef = useRef( orderAttributesKey );

	useLayoutEffect( () => {
		const previousIds = documentOrderRef.current;

		documentOrderRef.current = blockIds;

		// Unchanged, or changed together with the attributes (an undo, a redo,
		// this block's own controls): nothing to renumber.
		if (
			! previousIds ||
			isSameList( previousIds, blockIds ) ||
			committedOrderAttributesKeyRef.current !== orderAttributesKey
		) {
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
		const markNotPersistent = () => {
			if ( typeof markNextChangeAsNotPersistent === 'function' ) {
				markNextChangeAsNotPersistent();
			}
		};

		// On tablet and mobile the document keeps matching desktop: a document
		// move is undone and taken through the device's own order instead.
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
			setAttributes(
				withDeviceOrder(
					device,
					previousOrder,
					previousWidths,
					sequence,
					stepSlot( sequence, move.from + 1, move.to - move.from )
				)
			);

			return;
		}

		// A new block goes into the clicked empty column, unless it replaced
		// another (a transform keeps its column).
		const preferredSlot = previousIds.some(
			( id ) => ! blockIds.includes( id )
		)
			? null
			: pendingSlotRef.current;
		const { order, added } = getOrderAfterBlocksChanged(
			previousOrder,
			previousIds,
			blockIds,
			previousCount,
			preferredSlot
		);
		const previousHeights = resolveColumnHeights(
			columnHeights,
			previousCount
		);
		const heights = getColumnHeightsAfterBlocksChanged(
			previousHeights,
			previousIds,
			blockIds,
			previousCount,
			preferredSlot
		);
		const renumbered = getSlotRenumbering(
			previousIds,
			blockIds,
			previousCount,
			preferredSlot
		);
		const previousStyles = compactColumnStyles(
			resolveColumnStyles( columnStyles )
		);
		const nextStyles = remapColumnStyles( previousStyles, renumbered );

		if ( pickedSlot && renumbered.has( pickedSlot ) ) {
			setPickedSlot( renumbered.get( pickedSlot ) );
		}

		if ( blockIds.length > previousIds.length ) {
			pendingSlotRef.current = null;
		}

		let widths = previousWidths;

		for ( let i = 0; i < added; i++ ) {
			widths = withColumnAdded( widths, previousCount + i );
		}

		// A desktop move: the other devices were renumbered to keep what they
		// showed, and desktop shows the move.
		if ( move ) {
			const sequence = order[ device ];

			order[ device ] = stepSlot(
				sequence,
				move.to + 1,
				move.to - move.from
			);
			widths = {
				...widths,
				[ device ]: getWidthsFollowingOrder(
					widths[ device ],
					sequence,
					order[ device ]
				),
			};
		}

		const nextAttributes = {
			childOrder: order,
			columnHeights: compactColumnHeights( heights ),
		};

		if ( added ) {
			nextAttributes.sections = previousCount + added;
		}

		if ( added || move ) {
			nextAttributes.columnWidths = widths;
		}

		if ( previousStyles.length || nextStyles.length ) {
			nextAttributes.columnStyles = nextStyles;
		}

		const currentAttributes = {
			childOrder: previousOrder,
			columnWidths: previousWidths,
			sections: previousCount,
			columnHeights: compactColumnHeights( previousHeights ),
			columnStyles: previousStyles,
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
	}, [ blockIds ] );

	// After the effect above, so that one compares against the previous commit.
	useLayoutEffect( () => {
		committedOrderAttributesKeyRef.current = orderAttributesKey;
	} );

	return { documentOrderRef, pendingSlotRef };
}
