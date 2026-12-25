import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

import { cn, Dashicon } from '../dashboard-header';
import { BuilderBlocks } from './builder-blocks';
import { StoreSettingsIntro, storeSettingsItems } from './store-settings/store-settings';
import { StoreSwitch, turnOnStore, useStoreSwitch, WhileStoreOn } from './store-switch';
import { ModeManagerOff, ModeManagerSwitch } from './mode-manager/mode-manager-app';
import { LoginCustomizerOff, LoginCustomizerSwitch } from './login-customizer/login-customizer-app';
import { TEMPLATE_SECTIONS, templatesParts } from './templates/templates-app';
import { openStoreSetup, StoreSetupCard } from './store-setup/store-setup';
import { openSiteSetup, SiteSetupCard, startBlank } from './site-setup/site-setup';
import { FormMessagesPart, NewMessagesBadge } from './form-messages/form-messages';

/*
 * The Apps page: Site & Store Builder, then Templates and the two tools,
 * down the side; the open app's sections as pills (dashboard-form.js draws
 * both). This file says what each app holds; Templates' parts are in
 * templates/templates-app.js.
 *
 * Site & Store Builder is the site module and the store module as one app:
 *
 *   Start here          What are you building? A website (Build my
 *                       website), a service business (Build my service
 *                       site) or an online store (Set up my store).
 *   Blocks              Every block, the site's and the store's, in one
 *                       library.
 *   Contact channels    How customers reach you (ContactChannels), used by
 *                       the site's and the store's blocks and the setups.
 *   Messages            What visitors sent with the Contact Form block
 *                       (FormMessages; form-messages/form-messages.js), with
 *                       a badge counting new ones.
 *   Store settings      WooCommerce's most needed settings, and the store
 *                       blocks' own (store-settings/store-settings.js).
 *
 * The page templates (Site templates, Store templates) are settings of the site and
 * store modules, but they show in Templates, with everything else that
 * decides how a page looks.
 *
 * The online store has a switch of its own at the top of the app, in a
 * panel that says what it covers (store-switch.js); the store's parts
 * follow it at once, before Save. A tool's own section is the
 * one whose id is the tool's; a tool that can be switched off has its switch
 * at the top.
 */

/** Each tool's switch, from its own file. */
const SWITCHES = {
	'mode-manager': ModeManagerSwitch,
	'login-customizer': LoginCustomizerSwitch,
};

const BUILDER = 'site-builder';
const STORE = 'store-builder';
const EMPTY_CATALOG = { blocks: [], categories: [] };

/**
 * An app's state, for its dot, and its badge only when it needs attention.
 *
 * @param {Object} app App from PHP.
 * @return {{tone: string, label: string}} State.
 */
export function appStatus(app) {
	if (app.requires && !app.requires.active) {
		return { tone: 'warn', label: __('Needs WooCommerce', 'uplifters-site-builder-blocks') };
	}

	if (!app.toggleable || app.enabled) {
		return { tone: 'on', label: __('On', 'uplifters-site-builder-blocks') };
	}

	return { tone: 'off', label: __('Off · not loaded', 'uplifters-site-builder-blocks') };
}

/**
 * Start here: one card that asks what you are building, with a path for
 * each, and each path offers only its own kinds: a website (Build my
 * website: a restaurant, a portfolio, a club, events, a blog), a service
 * business (Build my service site: consulting, health, repairs, legal,
 * coaching, beauty) and an online store (Set up my store, which asks what
 * you sell). The store's path says what it is waiting for, when it is:
 * WooCommerce, the switch, or a Save. A fourth, Start blank, is the clean
 * start: empty pages with the header and footer, no questions (block themes
 * only, and not over a built site). Under the card, each setup that has
 * run, with its links, Change and Undo.
 *
 * @param {Object} props
 * @param {Object} props.data Dashboard data.
 * @param {Object} props.app  The builder app.
 */
function StartHere({ data, app }) {
	const store = app.store;
	const storeOn = useStoreSwitch(Boolean(store && store.available && store.enabled));
	const site = data.siteSetup?.available;
	const [blankError, setBlankError] = useState('');
	const [blankBusy, setBlankBusy] = useState(false);
	const paths = [];

	if (site) {
		paths.push(
			{
				id: 'website',
				icon: 'admin-site-alt3',
				title: __('A website', 'uplifters-site-builder-blocks'),
				text: __('For a restaurant, a portfolio, a club, events or a blog: Home, About, Contact and a page made for it, like a menu or your work.', 'uplifters-site-builder-blocks'),
				button: __('Build my website', 'uplifters-site-builder-blocks'),
				go: () => openSiteSetup('website'),
			},
			{
				id: 'services',
				icon: 'businessperson',
				title: __('A service business', 'uplifters-site-builder-blocks'),
				text: __('For work you do for clients: your services, how it works, your prices, your team and an easy way to book.', 'uplifters-site-builder-blocks'),
				button: __('Build my service site', 'uplifters-site-builder-blocks'),
				go: () => openSiteSetup('services'),
			}
		);
	}

	if (store) {
		const path = {
			id: 'store',
			icon: 'cart',
			title: __('An online store', 'uplifters-site-builder-blocks'),
			text: __('Tell us what you sell: shop, product, cart and account pages with WooCommerce, and demo products to match if you like.', 'uplifters-site-builder-blocks'),
		};

		if (!store.available) {
			path.waiting = __('Needs WooCommerce. Install or activate it at the top of this page first.', 'uplifters-site-builder-blocks');
		} else if (!storeOn) {
			path.waiting = __('The online store is switched off.', 'uplifters-site-builder-blocks');
			path.button = __('Switch it on', 'uplifters-site-builder-blocks');
			path.go = turnOnStore;
		} else if (!store.enabled) {
			path.waiting = __('Save changes to switch the online store on, then set it up here.', 'uplifters-site-builder-blocks');
		} else if (data.storeSetup?.available) {
			path.button = __('Set up my store', 'uplifters-site-builder-blocks');
			path.go = () => openStoreSetup();
		}

		if (path.go || path.waiting) {
			paths.push(path);
		}
	}

	if (site && data.siteSetup?.blank) {
		const path = {
			id: 'blank',
			icon: 'welcome-add-page',
			title: __('A clean start', 'uplifters-site-builder-blocks'),
			text: __('Empty Home, About and Contact pages with the header and footer on every page, to build with blocks your way. No questions.', 'uplifters-site-builder-blocks'),
		};

		if ('blank' === data.siteSetup.path && data.siteSetup.applied) {
			path.waiting = __('Done. Your empty pages are ready, below.', 'uplifters-site-builder-blocks');
		} else if (data.siteSetup.applied) {
			path.waiting = __('Your site is built. Undo it below first for a clean start.', 'uplifters-site-builder-blocks');
		} else {
			path.button = blankBusy ? __('Starting…', 'uplifters-site-builder-blocks') : __('Start blank', 'uplifters-site-builder-blocks');
			path.busy = blankBusy;
			path.waiting = blankError;
			path.go = async () => {
				setBlankBusy(true);

				const problem = await startBlank();

				if (null !== problem) {
					setBlankError(problem);
					setBlankBusy(false);
				}
			};
		}

		paths.push(path);
	}

	if (!paths.length) {
		return null;
	}

	return (
		<div className="uplifters-site-builder-blocks-builder-setup">
			<section className="uplifters-site-builder-blocks-start-here uplifters-site-builder-blocks-product-site-builder" aria-labelledby="uplifters-site-builder-blocks-start-here-title">
				<p className="uplifters-site-builder-blocks-start-here-eyebrow">{__('Build your website', 'uplifters-site-builder-blocks')}</p>
				<h2 id="uplifters-site-builder-blocks-start-here-title">{__('What are you building?', 'uplifters-site-builder-blocks')}</h2>
				<p>{__('Pick one. A few questions, a preview of the result, and nothing changes until you say so. One click undoes it all.', 'uplifters-site-builder-blocks')}</p>
				<ul className="uplifters-site-builder-blocks-start-here-paths">
					{paths.map((path) => (
						<li key={path.id} className={cn('uplifters-site-builder-blocks-start-here-path', `is-${path.id}`, path.waiting && 'is-waiting')}>
							<span className="uplifters-site-builder-blocks-start-here-icon" aria-hidden="true"><Dashicon icon={path.icon} /></span>
							<strong>{path.title}</strong>
							<span>{path.text}</span>
							{path.waiting ? <small>{path.waiting}</small> : null}
							{path.go ? (
								<button type="button" className={cn('uplifters-site-builder-blocks-btn', path.waiting || 'blank' === path.id ? 'uplifters-site-builder-blocks-btn-secondary' : 'uplifters-site-builder-blocks-btn-primary')} onClick={path.go} disabled={path.busy}>
									{path.button}
									{path.waiting ? null : <Dashicon icon="arrow-right-alt" />}
								</button>
							) : null}
						</li>
					))}
				</ul>
			</section>
			{site ? <SiteSetupCard setup={data.siteSetup} whenApplied /> : null}
			{data.storeSetup && storeOn && store?.enabled ? <StoreSetupCard setup={data.storeSetup} whenApplied /> : null}
		</div>
	);
}

/**
 * Site & Store Builder's sections.
 *
 * @param {Object} app      The builder app.
 * @param {Object} data     Dashboard data.
 * @param {Array}  sections Every settings section.
 * @return {Array} Parts.
 */
function builderParts(app, data, sections) {
	const own = (group) => sections.filter((section) => 'apps' === section.tab && section.group === group);
	// The page templates are Templates' (templates-app.js).
	const storeSettings = own(STORE).filter((section) => !TEMPLATE_SECTIONS.includes(section.id));
	const storeLive = Boolean(app.store && app.store.available && app.store.enabled);
	const contact = own(BUILDER).find((section) => 'contact-channels' === section.id);
	const parts = [
		{ id: BUILDER, label: __('Start here', 'uplifters-site-builder-blocks'), icon: 'superhero-alt', content: <StartHere data={data} app={app} /> },
		{
			id: 'blocks',
			label: __('Blocks', 'uplifters-site-builder-blocks'),
			icon: 'screenoptions',
			content: <BuilderBlocks site={data.catalogs[BUILDER] || EMPTY_CATALOG} store={data.catalogs[STORE] || EMPTY_CATALOG} app={app} />,
		},
	];

	if (contact) {
		parts.push({ id: 'contact', label: contact.title, icon: contact.icon, section: contact });
	}

	// The Contact Form block's messages, for people who may read them.
	if (data.formMessages) {
		parts.push({
			id: 'messages',
			label: __('Messages', 'uplifters-site-builder-blocks'),
			icon: 'email-alt',
			badge: <NewMessagesBadge initial={data.formMessages.counts?.new} />,
			content: <FormMessagesPart info={data.formMessages} />,
		});
	}

	const items = storeSettingsItems(storeSettings, data);

	if (items.length) {
		parts.push({
			id: 'store-settings',
			label: __('Store settings', 'uplifters-site-builder-blocks'),
			icon: 'store',
			intro: <StoreSettingsIntro />,
			items,
			wrap: (content) => <WhileStoreOn initial={storeLive} note={__('The online store is off. Switch it on at the top of this app to change its settings.', 'uplifters-site-builder-blocks')}>{content}</WhileStoreOn>,
		});
	}

	return parts;
}

/**
 * A tool's sections: its own settings.
 *
 * @param {Object} app      App from PHP.
 * @param {Object} data     Dashboard data.
 * @param {Array}  sections Every settings section.
 * @return {Array} Parts.
 */
function toolParts(app, data, sections) {
	if ('templates' === app.id) {
		return templatesParts(app, data, sections);
	}

	const section = sections.find((item) => 'apps' === item.tab && !item.group && item.id === app.id);

	if (section) {
		return [{ id: app.id, label: __('Settings', 'uplifters-site-builder-blocks'), icon: 'admin-generic', section }];
	}

	const Off = { 'mode-manager': ModeManagerOff, 'login-customizer': LoginCustomizerOff }[app.id];

	return [{ id: app.id, label: __('Settings', 'uplifters-site-builder-blocks'), icon: 'admin-generic', content: Off ? <Off /> : null }];
}

/**
 * Buttons beside an app's name.
 *
 * @param {Object} app  App from PHP.
 * @param {Object} data Dashboard data.
 * @return {Element|null} Buttons.
 */
function appActions(app, data) {
	const link = (href, icon, label, external = false) => (
		<a className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
			<Dashicon icon={icon} />
			{label}
		</a>
	);

	switch (app.id) {
		case BUILDER:
			return link(data.siteEditorUrl, 'edit-page', __('Site Editor', 'uplifters-site-builder-blocks'));
		case 'templates':
			return data.templates.blockTheme ? link(data.templates.templatesUrl, 'edit', __('Templates in the Site Editor', 'uplifters-site-builder-blocks')) : null;
		case 'login-customizer':
			return link(data.urls.login, 'visibility', __('View login page', 'uplifters-site-builder-blocks'), true);
	}

	return null;
}

/**
 * Every app as the Apps page draws it.
 *
 * @param {Object} data     Dashboard data.
 * @param {Array}  sections Every settings section.
 * @param {Object} location Where the dashboard is.
 * @return {Array} Groups for FormScreen.
 */
export function buildAppGroups(data, sections, location) {
	const onApps = 'apps' === location.screen;

	return data.apps.map((app) => {
		const builder = BUILDER === app.id;
		const Switch = !builder && app.toggleable ? SWITCHES[app.id] : null;
		let lead = null;

		if (builder && app.store) {
			lead = <StoreSwitch product={app.store} highlight={location.module === STORE} visible={onApps && (location.app === app.id || location.app === STORE)} />;
		} else if (Switch) {
			lead = <Switch product={app} highlight={location.module === app.id} visible={onApps && location.app === app.id} />;
		}

		return {
			id: app.id,
			// Old links to the store module's own app land here.
			aliases: builder ? [STORE] : [],
			app,
			label: app.label,
			icon: app.icon,
			tagline: app.tagline,
			size: app.size,
			className: `uplifters-site-builder-blocks-product-${app.id}`,
			status: appStatus(app),
			lead,
			ownSwitch: builder,
			actions: appActions(app, data),
			parts: builder ? builderParts(app, data, sections) : toolParts(app, data, sections),
		};
	});
}
