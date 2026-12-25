import { useEffect } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

import { WhileStoreOn } from '../store-switch';
import { HeadersFooters } from './headers-footers';
import { drawAhead, startLooks, whenQuiet } from './looks';
import { Menus } from './menus';
import { OtherTemplates, templateLook } from './other-templates';
import { drawSectionsAhead, SectionsGallery } from './sections-gallery';
import { Sidebars } from './sidebars';

/*
 * The Templates app: everything that decides how a page looks, in one
 * place, and the plain way into the Site Editor's templates, menus and
 * patterns. Its tabs go from big to small: whole pages, then what stands
 * around the content of every page, then the pieces to add in a page. What
 * is not the plugin's or the person's own to start with comes last.
 *
 *   Site templates     The site's page templates (SiteTemplates) as cards
 *                      with a live look (page-template-card.js), each
 *                      switched on alone, with Edit and Preview, and what
 *                      its pages show while it is off.
 *   Store templates    The store's (StoreTemplates), the same, while the
 *                      online store is on; its switch is in Site & Store
 *                      Builder.
 *   Headers & footers  Every header and footer the site can show, the
 *                      plugin's with an "On every page" switch.
 *   Menus              The site's menus, as lists of links, each with an
 *                      "In every header" switch (menus.js).
 *   Sidebars           Every sidebar part, the plugin's with an "On every
 *                      page" switch (sidebars.js).
 *   Sections           The plugin's designs and the person's own patterns
 *                      as a gallery (sections-gallery.js).
 *   Other templates    Every other template: the theme's, WooCommerce's,
 *                      other plugins' and the person's (other-templates.js).
 *
 * Tabs that list only the plugin's own things name them without
 * "Uplifters"; where others' are listed too, those are set apart.
 *
 * The two page tabs and the "On every page" switches of Headers & footers,
 * Menus and Sidebars are settings sections, saved by the settings form; they
 * stay the site and store modules' own and only show here. The rest comes
 * from TemplatesApp (templates-app.php) and is not saved by the form.
 * Styled by templates-app.css, headers-footers.css and menus.css.
 */

/** The settings sections Templates shows: Site templates, then Store templates. */
export const TEMPLATE_SECTIONS = ['site-templates', 'store-templates'];

/** How long the Apps screen is open before looks are drawn ahead. */
const AHEAD_AFTER = 1200;

/**
 * Starts the live looks (looks.js) and, on the Apps screen, draws those the
 * app will show ahead, so opening it finds them ready.
 *
 * @param {Object}  data   Dashboard data.
 * @param {boolean} onApps Whether the Apps screen is open.
 */
export function useTemplateLooks(data, onApps) {
	const { looks, parts, sidebars, others } = data.templates;
	const sections = data.settings.sections;

	startLooks(looks && { ...looks, site: data.urls.site });

	useEffect(() => {
		if (!onApps || !looks) {
			return undefined;
		}

		const timer = window.setTimeout(() => {
			drawAhead([...parts, ...sidebars].map((part) => ({ key: part.look })));
			drawAhead(pageTemplateLooks(sections));
			drawAhead(others.filter((template) => template.frameUrl).map((template) => ({ key: templateLook(template), src: template.frameUrl })));
			whenQuiet(drawSectionsAhead);
		}, AHEAD_AFTER);

		return () => window.clearTimeout(timer);
	}, [onApps, looks, parts, sidebars, others, sections]);
}

/**
 * The live looks of the Site templates and Store templates cards.
 *
 * @param {Array} sections Every settings section.
 * @return {Array} [{ key, src }].
 */
function pageTemplateLooks(sections) {
	return sections
		.filter((section) => TEMPLATE_SECTIONS.includes(section.id))
		.flatMap((section) => section.fields)
		.filter((field) => field.look?.src)
		.map((field) => ({ key: field.look.key, src: field.look.src }));
}

/**
 * A page tab's section with, on each switch, what its pages show while it
 * is off (TemplatesApp::fallbacks()), drawn on its card (PageTemplateCard).
 *
 * @param {Object} section   Settings section.
 * @param {Object} fallbacks By section, then by field: [{ title, owner, url }].
 * @return {Object} The section.
 */
function withFallbacks(section, fallbacks = {}) {
	const own = fallbacks[section.id] || {};

	return { ...section, fields: section.fields.map((field) => ({ ...field, offNote: own[field.id] || [] })) };
}

/**
 * The Templates app's parts.
 *
 * @param {Object} app      The Templates app.
 * @param {Object} data     Dashboard data.
 * @param {Array}  sections Every settings section.
 * @return {Array} Parts.
 */
export function templatesParts(app, data, sections) {
	const builder = data.apps.find((item) => 'site-builder' === item.id);
	const store = builder?.store;
	const storeLive = Boolean(store && store.available && store.enabled);
	const find = (id) => sections.find((section) => 'apps' === section.tab && section.id === id);
	const [siteTemplates, storeTemplates] = TEMPLATE_SECTIONS.map(find);
	const [headersFooters, menus, sidebars] = ['headers-footers', 'menus', 'sidebars'].map(find);
	const parts = [];

	if (siteTemplates) {
		parts.push({
			id: siteTemplates.id,
			label: siteTemplates.title,
			icon: 'admin-page',
			section: withFallbacks(siteTemplates, data.templates.fallbacks),
		});
	}

	if (storeTemplates) {
		parts.push({
			id: storeTemplates.id,
			label: storeTemplates.title,
			icon: 'store',
			section: withFallbacks(storeTemplates, data.templates.fallbacks),
			wrap: (content) => (
				<WhileStoreOn initial={storeLive} toSwitch note={__('The online store is off. Switch it on in Site & Store Builder to use the store templates.', 'uplifters-site-builder-blocks')}>
					{content}
				</WhileStoreOn>
			),
		});
	}

	parts.push(
		// With its switches when it is a section (block themes): HeadersFootersSection draws it then.
		headersFooters ? { id: 'headers-footers', label: __('Headers & footers', 'uplifters-site-builder-blocks'), icon: 'align-full-width', section: { ...headersFooters, hf: { data: data.templates, urls: data.urls, storeLive } } } : { id: 'headers-footers', label: __('Headers & footers', 'uplifters-site-builder-blocks'), icon: 'align-full-width', content: <HeadersFooters data={data.templates} urls={data.urls} storeLive={storeLive} /> },
		// The same for Menus (MenusSection) and Sidebars (SidebarsSection).
		menus ? { id: 'menus', label: __('Menus', 'uplifters-site-builder-blocks'), icon: 'menu-alt3', section: { ...menus, mn: { data: data.templates } } } : { id: 'menus', label: __('Menus', 'uplifters-site-builder-blocks'), icon: 'menu-alt3', content: <Menus data={data.templates} /> },
		sidebars ? { id: 'sidebars', label: __('Sidebars', 'uplifters-site-builder-blocks'), icon: 'align-pull-right', section: { ...sidebars, sb: { data: data.templates, storeLive } } } : { id: 'sidebars', label: __('Sidebars', 'uplifters-site-builder-blocks'), icon: 'align-pull-right', content: <Sidebars data={data.templates} storeLive={storeLive} /> },
		{ id: 'sections', label: __('Sections', 'uplifters-site-builder-blocks'), icon: 'screenoptions', content: <SectionsGallery storeLive={storeLive} /> }
	);

	if (data.templates.others?.length) {
		parts.push({ id: 'other-templates', label: __('Other templates', 'uplifters-site-builder-blocks'), icon: 'admin-appearance', content: <OtherTemplates data={data.templates} /> });
	}

	return parts;
}
