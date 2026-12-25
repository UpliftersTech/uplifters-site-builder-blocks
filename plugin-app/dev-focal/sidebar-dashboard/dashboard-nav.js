import { createContext, useContext } from '@wordpress/element';

/*
 * Where the dashboard is, for every part of it.
 *
 * The three pages of the admin menu (Home, Apps, Settings) are one
 * app: moving between them changes the address without a reload. A
 * location is { screen, app, section, module }:
 *
 *   screen   home, apps or settings: the page, as `page` in the URL.
 *   app      On Apps, the app open.
 *   section  On Apps, the app's section; on Settings, the section.
 *   module   On Apps, the app switch to point at.
 *
 * SidebarMenuRegister::page_url() writes the same addresses in PHP.
 */

export const LOCATION_KEYS = ['app', 'section', 'module'];

/** Arguments that only matter on the first load after saving. */
export const SAVE_KEYS = ['settings-updated', '_wpnonce'];

export const NavContext = createContext({
	location: { screen: 'home', app: '', section: '', module: '' },
	navigate: () => {},
	hrefFor: () => '#',
	screens: {},
});

/**
 * @return {{location: Object, navigate: Function, hrefFor: Function, screens: Object}} The dashboard's place and how to move.
 */
export function useNav() {
	return useContext(NavContext);
}

/**
 * The `page` argument of each screen, read from its URL.
 *
 * @param {Object} screens Screen id => { url }.
 * @return {Object} Page slug => screen id.
 */
export function screenSlugs(screens) {
	const slugs = {};

	Object.entries(screens || {}).forEach(([id, screen]) => {
		try {
			const page = new URL(screen.url, window.location.href).searchParams.get('page');

			if (page) { slugs[page] = id; }
		} catch {
			// A screen without a usable URL is left out.
		}
	});

	return slugs;
}

/**
 * The location the current address names.
 *
 * @param {Object} slugs  From screenSlugs().
 * @param {string} screen The screen PHP opened on, for an unknown page.
 * @return {Object} Location.
 */
export function readLocation(slugs, screen = 'home') {
	const params = new URLSearchParams(window.location.search);
	const location = { screen: slugs[params.get('page')] || screen };

	LOCATION_KEYS.forEach((key) => {
		location[key] = params.get(key) || '';
	});

	return location;
}

/**
 * The address of a location.
 *
 * @param {Object} screens  Screen id => { url }.
 * @param {Object} location { screen, app, section, module }.
 * @param {Object} extra    More query arguments.
 * @return {string} URL.
 */
export function urlFor(screens, location, extra = {}) {
	const base = screens[location.screen]?.url || window.location.href;
	const url = new URL(base, window.location.href);

	[...LOCATION_KEYS, ...SAVE_KEYS].forEach((key) => url.searchParams.delete(key));
	LOCATION_KEYS.forEach((key) => {
		if (location[key]) { url.searchParams.set(key, location[key]); }
	});
	Object.entries(extra).forEach(([key, value]) => {
		if (value) { url.searchParams.set(key, value); }
	});
	url.hash = '';

	return url.toString();
}
