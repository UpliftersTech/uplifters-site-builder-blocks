// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/store-api.js (WooCommerce Store API wc/store/v1, through apiFetch)

/**
 * Editor-side access to the WooCommerce Store API (wc/store/v1).
 *
 * The Store API is the right endpoint for blocks: it is public, needs no
 * consumer key, and exposes exactly the product/cart shape a storefront
 * renders. The admin REST API (wc/v3) is the other option, but it is built for
 * store management, requires authentication, and would hand the editor far
 * more data than a preview needs.
 *
 * For a block's edit.js, as a React hook, so the editor shows real products
 * instead of grey boxes. The front end stays server-rendered by each block's
 * render.php.
 */

import apiFetch from '@wordpress/api-fetch';
import { useEffect, useState } from '@wordpress/element';

/**
 * Fetch a Store API path, re-running whenever it changes.
 *
 * @param {string} path REST path, e.g. '/wc/store/v1/products?per_page=8'.
 * @return {{data: ?Array, loading: boolean, error: boolean}} Request state.
 */
export function useStoreApi( path ) {
	const [ state, setState ] = useState( {
		data: null,
		loading: true,
		error: false,
	} );

	useEffect( () => {
		let cancelled = false;

		setState( { data: null, loading: true, error: false } );

		apiFetch( { path } )
			.then( ( data ) => {
				if ( ! cancelled ) {
					setState( { data, loading: false, error: false } );
				}
			} )
			.catch( () => {
				// WooCommerce inactive, no products yet, or the request failed —
				// all three just mean "show the placeholder".
				if ( ! cancelled ) {
					setState( { data: null, loading: false, error: true } );
				}
			} );

		return () => {
			cancelled = true;
		};
	}, [ path ] );

	return state;
}

// Lives in its own dependency-free file so front-end scripts (the Cart Drawer block's
// view.js) can import it without pulling in React and api-fetch.
export { formatStorePrice } from './store-price';
