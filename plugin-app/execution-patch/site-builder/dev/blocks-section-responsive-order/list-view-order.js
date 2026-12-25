/**
 * Per-device child order: the list view half.
 *
 * The list view lists blocks in document order, and on tablet and mobile — and
 * on desktop too once a slot has been moved to or from an empty one — that is
 * not the order the canvas shows. Moving the blocks themselves would change
 * the post, so each row is only drawn where its block shows on the active
 * device instead, with `translate`. That adds to the `transform` the list view
 * animates moves and drags with rather than replacing it, and leaves the
 * table's layout as it was.
 *
 * Clicking and hovering go by what is drawn, so they follow the rows; keyboard
 * navigation and screen readers still go by document order.
 */

import { useEffect } from '@wordpress/element';

/*
 * One shared instance, published on a global: every block bundle that imports
 * this file gets its own copy of it, and only one of them may position the
 * rows, or a layout nested in another layout would lose its parent's offset.
 */
const LIST_VIEW_ORDER_KEY = 'upliftersSiteBuilderBlocksListViewOrder';

const LIST_VIEW_TREE_SELECTOR = '.block-editor-list-view-tree';

/**
 * The rows that show one layout's children, grouped per child: the child's own
 * row and the rows of everything expanded inside it.
 *
 * Every block's row, at any depth, sits in the same table body. A row the list
 * view has windowed out is a bare placeholder with no level and no block, so
 * where one leaves it unclear where the last child ends, null is returned.
 *
 * @param {HTMLElement[]} rows     Rows of one list view, in their current order.
 * @param {string}        clientId The layout's client id.
 * @return {?Object} { start, groups }: index of the first child row, and one
 *                   { clientId, rows } per child; null when there is none.
 */
function getChildRowGroups( rows, clientId ) {
	const parentIndex = rows.findIndex(
		( row ) => row.getAttribute( 'data-block' ) === clientId
	);

	if ( -1 === parentIndex ) {
		return null;
	}

	const parentLevel = Number(
		rows[ parentIndex ].getAttribute( 'aria-level' )
	);

	if ( ! parentLevel ) {
		return null;
	}

	const groups = [];
	let trailingPlaceholders = 0;

	for ( let index = parentIndex + 1; index < rows.length; index++ ) {
		const row = rows[ index ];
		const level = Number( row.getAttribute( 'aria-level' ) );

		if ( level && level <= parentLevel ) {
			break;
		}

		if ( level === parentLevel + 1 ) {
			groups.push( {
				clientId: row.getAttribute( 'data-block' ),
				rows: [ row ],
			} );
		} else if ( groups.length ) {
			groups[ groups.length - 1 ].rows.push( row );
		} else {
			return null;
		}

		trailingPlaceholders = level ? 0 : trailingPlaceholders + 1;
	}

	// A collapsed layout shows no children, and placeholders at the end could
	// as well be the rows after the layout.
	if ( ! groups.length || trailingPlaceholders ) {
		return null;
	}

	return { start: parentIndex + 1, groups };
}

/**
 * Rows with one layout's children put in the given order, each child keeping
 * the rows expanded inside it.
 *
 * @param {HTMLElement[]} rows     Rows of one list view, in their current order.
 * @param {string}        clientId The layout's client id.
 * @param {string[]}      childIds Its children's client ids, in display order.
 * @return {HTMLElement[]} The rows reordered, or as they were when they are
 *                         not the rows the order was worked out for.
 */
function withChildRowsOrdered( rows, clientId, childIds ) {
	const found = getChildRowGroups( rows, clientId );

	if ( ! found ) {
		return rows;
	}

	const { start, groups } = found;
	const groupById = new Map(
		groups.map( ( group ) => [ group.clientId, group ] )
	);

	// A child windowed out, or one the list view hides, would leave a group
	// short or absorbed into its neighbour.
	if (
		groups.length !== childIds.length ||
		childIds.some( ( id ) => ! groupById.has( id ) )
	) {
		return rows;
	}

	const end =
		start +
		groups.reduce( ( total, group ) => total + group.rows.length, 0 );

	return [
		...rows.slice( 0, start ),
		...childIds.flatMap( ( id ) => groupById.get( id ).rows ),
		...rows.slice( end ),
	];
}

/**
 * Draws one list view's rows in display order.
 *
 * Each layout only reorders whole child groups, so a layout nested in another
 * one moves with its parent's group and then reorders its own, whichever of
 * the two is applied first.
 *
 * @param {HTMLElement} tree    The list view's table.
 * @param {Map}         orders  Client ids in display order, per layout.
 * @param {WeakMap}     applied The offset last set on each row.
 */
function applyToTree( tree, orders, applied ) {
	const rows = Array.from( tree.tBodies[ 0 ]?.rows || [] );
	let shownRows = rows;

	orders.forEach( ( childIds, clientId ) => {
		shownRows = withChildRowsOrdered( shownRows, clientId, childIds );
	} );

	// offsetHeight leaves out the translate set here, so every row is measured
	// where the table itself put it.
	const offsets = new Map();
	let top = 0;

	rows.forEach( ( row ) => {
		offsets.set( row, -top );
		top += row.offsetHeight;
	} );

	top = 0;

	shownRows.forEach( ( row ) => {
		offsets.set( row, offsets.get( row ) + top );
		top += row.offsetHeight;
	} );

	rows.forEach( ( row ) => {
		const offset = offsets.get( row );

		if ( ( applied.get( row ) || 0 ) === offset ) {
			return;
		}

		applied.set( row, offset );
		row.style.translate = offset ? `0 ${ offset }px` : '';
	} );
}

/**
 * @param {Document} ownerDocument The document the list view renders in.
 * @return {Object} { set, delete } for each layout's display order.
 */
function createListViewOrder( ownerDocument ) {
	const view = ownerDocument.defaultView;
	const orders = new Map();
	const applied = new WeakMap();
	let frame = null;
	let observer = null;

	const apply = () => {
		frame = null;

		ownerDocument
			.querySelectorAll( LIST_VIEW_TREE_SELECTOR )
			.forEach( ( tree ) => applyToTree( tree, orders, applied ) );

		// Every row is back in document order, so there is nothing left to
		// keep up with.
		if ( ! orders.size && observer ) {
			observer.disconnect();
			observer = null;
		}
	};

	// Coalesced into one animation frame, as the layouts change in the same
	// render and the editor's DOM in bursts.
	const schedule = () => {
		if ( null === frame ) {
			frame = view.requestAnimationFrame( apply );
		}
	};

	return {
		set( clientId, childIds ) {
			orders.set( clientId, childIds );

			// The list view opens, closes, expands and windows its rows as the
			// editor is used, and a row it renders afresh comes back without
			// the offset set on it.
			if ( ! observer && view.MutationObserver ) {
				observer = new view.MutationObserver( schedule );
				observer.observe( ownerDocument.body, {
					childList: true,
					subtree: true,
				} );
			}

			schedule();
		},

		delete( clientId ) {
			orders.delete( clientId );
			schedule();
		},
	};
}

function getListViewOrder() {
	if ( ! window[ LIST_VIEW_ORDER_KEY ] ) {
		window[ LIST_VIEW_ORDER_KEY ] = createListViewOrder( window.document );
	}

	return window[ LIST_VIEW_ORDER_KEY ];
}

/**
 * Shows the active device's order in the list view, the way useChildOrder
 * shows it in the canvas.
 *
 * @param {string}   clientId The layout block's client id.
 * @param {string[]} blockIds Its inner blocks' client ids, in document order.
 * @param {number[]} sequence Normalised sequence for the active device.
 */
export function useListViewOrder( clientId, blockIds, sequence ) {
	// Filled slots only: an empty one has no row in the list view.
	const shownKey = sequence
		.map( ( slot ) => blockIds[ slot - 1 ] )
		.filter( Boolean )
		.join( ',' );

	const isDocumentOrder = shownKey === blockIds.join( ',' );

	useEffect( () => {
		if ( isDocumentOrder ) {
			return undefined;
		}

		const listViewOrder = getListViewOrder();

		// Rebuilt from the key so the effect never closes over a stale order
		// from an earlier render.
		listViewOrder.set( clientId, shownKey.split( ',' ) );

		return () => {
			listViewOrder.delete( clientId );
		};
	}, [ clientId, shownKey, isDocumentOrder ] );
}
