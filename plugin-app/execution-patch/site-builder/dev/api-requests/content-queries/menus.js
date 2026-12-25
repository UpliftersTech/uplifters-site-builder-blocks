// plugin-app/execution-patch/site-builder/dev/api-requests/content-queries/menus.js (uplifters-site-builder-blocks/v1/menus)
//
// The Navigation Menu's and the store module's Off-canvas Menu's previews: the menus a block can
// use (block menus and classic menu locations) and the chosen menu's items,
// read the way MenuItems reads them for render.php.

import apiFetch from '@wordpress/api-fetch';
import { addQueryArgs } from '@wordpress/url';

// One request per menu for the whole editor session.
const cache = new Map();

const fetchRoute = ( params ) => {
	const path = addQueryArgs(
		'/uplifters-site-builder-blocks/v1/menus',
		params
	);

	if ( ! cache.has( path ) ) {
		const request = apiFetch( { path } );

		// A failed request is not kept, so the next render can retry it.
		request.catch( () => cache.delete( path ) );
		cache.set( path, request );
	}

	return cache.get( path );
};

/**
 * @param {Object} args
 * @param {string} args.source       "navigation" or "location"; '' for the list of menus only.
 * @param {number} args.navigationId wp_navigation post; 0 for the newest one.
 * @param {string} args.location     Classic menu location.
 * @param {number} args.depth        Levels to read.
 * @return {Promise<{sources: {navigation: Array<{id: number, title: string}>, locations: Array<{slug: string, title: string, menu: string}>}, items: Array}>} The menus and locations, and the items asked for.
 */
export const fetchMenus = async ( {
	source = '',
	navigationId = 0,
	location = '',
	depth = 3,
} = {} ) => {
	const data = await fetchRoute( {
		source,
		navigation: Number( navigationId ) || 0,
		location,
		depth,
	} );

  return {
    sources: {
      navigation: Array.isArray(data?.sources?.navigation) ? data.sources.navigation : [],
      locations: Array.isArray(data?.sources?.locations) ? data.sources.locations : [],
    },
    items: Array.isArray(data?.items) ? data.items : [],
  };
};
