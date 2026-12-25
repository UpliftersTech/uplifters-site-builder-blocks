import { createContext, useContext } from '@wordpress/element';

/*
 * What Settings → Site style draws (SiteLook::dashboard_data()), or null on a
 * classic theme. The settings form draws a section from its fields alone, so
 * the rest reaches it this way.
 */

const SiteStyleContext = createContext(null);

export const SiteStyleProvider = SiteStyleContext.Provider;

/**
 * @return {Object|null} { theme, now, looks, previewUrl, previewArg, editUrl }.
 */
export function useSiteStyle() {
	return useContext(SiteStyleContext);
}
