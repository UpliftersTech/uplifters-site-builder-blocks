/**
 * Frontend module for the Data Table block (a table of rows and
 * columns), on the Interactivity API: each table starts as the API starts it.
 *
 * Sorting: a table with data-sortable has a button in each header cell.
 * Clicking it sorts the body rows by that column, ascending, then
 * descending; the header cell's aria-sort says which. Numbers sort as
 * numbers ("9" before "10", "$1,200" after "$950"), everything else in the
 * visitor's language order, and empty cells always go last. The footer row
 * stays where it is.
 *
 * Search: a table with data-searchable shows its search box (hidden in the
 * markup, so without JavaScript there is no box that does nothing) and
 * hides the body rows that do not contain what is typed. The status line
 * says how many rows match.
 */

import { getElement, store } from '@wordpress/interactivity';

const PREFIX = 'uplifters-site-builder-blocks-data-table__';

const collator =
	window.Intl && window.Intl.Collator
		? new window.Intl.Collator( undefined, { numeric: true, sensitivity: 'base' } )
		: null;

function cellText( row, column ) {
	const cell = row.children[ column ];

	return cell ? ( cell.textContent || '' ).replace( /\s+/g, ' ' ).trim() : '';
}

// "1,200", "$950", "15%" and "-3.5" read as numbers; anything else is text.
function toNumber( text ) {
	const cleaned = text
		.replace( /[\s,]/g, '' )
		.replace( /^[^\d.+-]+/, '' )
		.replace( /[^\d.]+$/, '' );

	if ( '' === cleaned || ! /^[+-]?(\d+\.?\d*|\.\d+)$/.test( cleaned ) ) {
		return null;
	}

	return parseFloat( cleaned );
}

function compare( a, b ) {
	const numberA = toNumber( a );
	const numberB = toNumber( b );

	if ( null !== numberA && null !== numberB ) {
		return numberA - numberB;
	}

	return collator ? collator.compare( a, b ) : a.localeCompare( b );
}

function setupSorting( table ) {
	const body = table.tBodies[ 0 ];
	const buttons = table.querySelectorAll( 'thead .' + PREFIX + 'sort' );

	if ( ! body || ! buttons.length ) {
		return;
	}

	Array.prototype.forEach.call( buttons, function ( button ) {
		button.addEventListener( 'click', function () {
			const header = button.closest( 'th' );
			const column = parseInt( button.getAttribute( 'data-column' ), 10 ) || 0;
			const ascending = 'ascending' !== header.getAttribute( 'aria-sort' );

			// Ties keep their current order, so sorting by a second
			// column refines the first.
			Array.prototype.slice
				.call( body.rows )
				.map( function ( row, index ) {
					return { row, index, text: cellText( row, column ) };
				} )
				.sort( function ( a, b ) {
					const emptyA = '' === a.text;
					const emptyB = '' === b.text;

					// Empty cells go last, whichever way the column is sorted.
					if ( emptyA !== emptyB ) {
						return emptyA ? 1 : -1;
					}

					const result = compare( a.text, b.text );

					return ( ascending ? result : -result ) || a.index - b.index;
				} )
				.forEach( function ( item ) {
					body.appendChild( item.row );
				} );

			Array.prototype.forEach.call( table.querySelectorAll( 'thead th' ), function ( cell ) {
				cell.removeAttribute( 'aria-sort' );
			} );

			header.setAttribute( 'aria-sort', ascending ? 'ascending' : 'descending' );
		} );
	} );
}

function setupSearch( root, table ) {
	const box = root.querySelector( '.' + PREFIX + 'search' );
	const input = root.querySelector( '.' + PREFIX + 'search-input' );

	if ( ! box || ! input || ! table.tBodies[ 0 ] ) {
		return;
	}

	const body = table.tBodies[ 0 ];
	const status = root.querySelector( '.' + PREFIX + 'status' );
	const none = root.getAttribute( 'data-status-none' ) || '';
	const count = root.getAttribute( 'data-status-count' ) || '';

	box.hidden = false;

	input.addEventListener( 'input', function () {
		const query = input.value.replace( /\s+/g, ' ' ).trim().toLowerCase();
		const rows = body.rows;
		let shown = 0;

		Array.prototype.forEach.call( rows, function ( row ) {
			const text = ( row.textContent || '' ).replace( /\s+/g, ' ' ).toLowerCase();
			const match = '' === query || text.indexOf( query ) !== -1;

			row.hidden = ! match;
			shown += match ? 1 : 0;
		} );

		if ( ! status ) {
			return;
		}

		if ( '' === query ) {
			status.textContent = '';
		} else if ( 0 === shown ) {
			status.textContent = none;
		} else {
			status.textContent = count
				.replace( '%1$s', String( shown ) )
				.replace( '%2$s', String( rows.length ) );
		}
	} );
}

function mount( root ) {
	const table = root.querySelector( '.' + PREFIX + 'table' );

	if ( ! table ) {
		return;
	}

	if ( '1' === root.getAttribute( 'data-sortable' ) ) {
		setupSorting( table );
	}

	if ( '1' === root.getAttribute( 'data-searchable' ) ) {
		setupSearch( root, table );
	}
}

store( 'uplifters-site-builder-blocks/data-table', {
	callbacks: {
		start() {
			mount( getElement().ref );
		},
	},
} );
