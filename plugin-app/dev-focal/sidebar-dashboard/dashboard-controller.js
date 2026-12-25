import apiFetch from '@wordpress/api-fetch';
import domReady from '@wordpress/dom-ready';
import {
	Component,
	createRoot,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { AnimatePresence, motion } from 'motion/react';

import { HomeScreen } from './home-item/home-screen';
import { buildAppGroups } from './apps-item/apps-screen';
import { useTemplateLooks } from './apps-item/templates/templates-app';
import { HeadersFootersSection } from './apps-item/templates/headers-footers';
import { MenusSection } from './apps-item/templates/menus';
import { SidebarsSection } from './apps-item/templates/sidebars';
import { buildSettingsGroups } from './settings-item/settings-screen';
import { SiteStyleSection } from './settings-item/site-style';
import { SiteStyleProvider } from './settings-item/site-style-data';
import { FormScreen, SettingsFormShell } from './dashboard-form';
import { useSettingsState } from './apps-item/settings-form';
import { ModeManagerSection } from './apps-item/mode-manager/mode-manager-app';
import { LoginCustomizerSection } from './apps-item/login-customizer/login-customizer-app';
import { StoreSetupHost } from './apps-item/store-setup/store-setup';
import { SiteSetupHost } from './apps-item/site-setup/site-setup';
import { SearchPalette, useSearchShortcut } from './dashboard-search';
import { cn, Dashicon, EASE } from './dashboard-header';
import {
	NavContext,
	readLocation,
	SAVE_KEYS,
	screenSlugs,
	urlFor,
	useNav,
} from './dashboard-nav';
import { createIcon as createBrandIcon } from './dashboard-header-icon';

/*
 * The plugin's admin: Home, Apps and Settings, one React app.
 *
 * PHP sends the same data on every page of the menu (SidebarMenuRegister::
 * dashboard_data()) and says which page this is. Moving between the pages
 * changes the address without a reload: the admin sidebar's links to them
 * are caught too, and the sidebar's "current" marks follow. Back and forward
 * step through the places visited.
 *
 * Apps and Settings share one settings form (dashboard-form.js),
 * kept mounted while Home is in view, so nothing typed is lost and one Save
 * sends everything. Home is drawn only while it is in view.
 */

/** Sections that draw themselves, by id. Any other is drawn from its fields. */
const SECTION_TABS = {
	'headers-footers': HeadersFootersSection,
	'login-customizer': LoginCustomizerSection,
	menus: MenusSection,
	'mode-manager': ModeManagerSection,
	'site-style': SiteStyleSection,
	sidebars: SidebarsSection,
};

const SCREEN_ORDER = [ 'home', 'apps', 'settings' ];

/* ---------------------------------------------------------------- */
/* Data                                                              */
/* ---------------------------------------------------------------- */

const array = ( value ) => ( Array.isArray( value ) ? value : [] );
const object = ( value ) =>
	value && 'object' === typeof value && ! Array.isArray( value ) ? value : {};

/**
 * Keep only sections the renderer can use: an id, and a list of fields
 * that each carry an id, a type and an input name.
 *
 * @param {*} sections Sections as sent by PHP.
 * @return {Array} Usable sections.
 */
function normalizeSections( sections ) {
	return array( sections )
		.filter(
			( section ) =>
				section &&
				'string' === typeof section.id &&
				Array.isArray( section.fields )
		)
		.map( ( section ) => ( {
			title: section.id,
			description: '',
			preview: '',
			icon: '',
			links: [],
			group: '',
			tab: 'apps',
			presentName: 'uplifters_site_builder_blocks_sections_present[]',
			...section,
			fields: section.fields.filter((field) => field && field.id && field.type && field.name),
		}));
}

/**
 * Keep only usable apps: an id and the URLs every app carries.
 *
 * @param {*} apps Apps as sent by PHP (DashboardApps).
 * @return {Array} Usable apps, in order.
 */
function normalizeApps( apps ) {
	return array( apps )
		.filter( ( app ) => app && 'string' === typeof app.id && app.urls )
		.map( ( app ) => ( {
			label: app.id,
			tagline: '',
			size: 'tool',
			icon: 'admin-plugins',
			notice: '',
			requires: null,
			toggleable: false,
			enabled: true,
			available: true,
			replaces: 0,
			...app,
			// The app switches and spotlights were written for this name.
			description: app.tagline || '',
			urls: { app: '', enable: '', ...app.urls },
		} ) );
}

function normalizeCatalogs( catalogs, activeModules ) {
	return Object.fromEntries(
		Object.entries( object( catalogs ) ).map( ( [ module, catalog ] ) => [
			module,
			{
				blocks: array( catalog?.blocks ).filter(
					( block ) =>
						! block.module || activeModules.includes( block.module )
				),
				categories: array( catalog?.categories ),
			},
		] )
	);
}

function normalizeData( raw ) {
	const data = object( raw );
	const activeModules = array( data.activeModules );
	const settings = object( data.settings );

	return {
		version: '',
		screen: 'home',
		productName: 'Uplifters Site & Store Builder',
		siteName: '',
		siteEditorUrl: '#',
		formAction: '',
		settingsUpdated: false,
		...data,
		screens: object( data.screens ),
		urls: object( data.urls ),
		home: {
			view: 'showcase',
			setUp: false,
			firstName: '',
			visibility: { public: true, reasons: [], canLaunch: false },
			...object( data.home ),
		},
		activeModules,
		apps: normalizeApps( data.apps ),
		catalogs: normalizeCatalogs( data.catalogs, activeModules ),
		blockCount: Number.isInteger( data.blockCount ) ? data.blockCount : 0,
		storeBlockCount: Number.isInteger( data.storeBlockCount )
			? data.storeBlockCount
			: 0,
		setup: array( data.setup ).filter(
			( step ) =>
				step &&
				'string' === typeof step.id &&
				'string' === typeof step.label
		),
		modesOn: array( data.modesOn ).filter(
			( label ) => 'string' === typeof label
		),
		fonts: array( data.fonts ).filter(
			( font ) =>
				font &&
				'string' === typeof font.label &&
				'string' === typeof font.value &&
				'string' === typeof font.css
		),
		history: array( data.history ),
		savedSetups: array( data.savedSetups ),
		templates: {
			blockTheme: false,
			parts: [],
			sidebars: [],
			others: [],
			...object( data.templates ),
			menus: {
				list: [],
				pages: [],
				...object( object( data.templates ).menus ),
			},
		},
		siteStyle: data.siteStyle
			? {
					theme: '',
					now: null,
					looks: {},
					previewUrl: '',
					previewArg: '',
					editUrl: '',
					...object( data.siteStyle ),
				}
			: null,
		siteSetup: data.siteSetup ? object( data.siteSetup ) : null,
		storeShipping: data.storeShipping ? object( data.storeShipping ) : null,
		storeSetup: data.storeSetup ? object( data.storeSetup ) : null,
		settings: {
			nonceName: 'uplifters_site_builder_blocks_settings_nonce',
			nonce: '',
			...settings,
			sections: normalizeSections(settings.sections),
		},
	};
}

/* ---------------------------------------------------------------- */
/* Where the dashboard is                                            */
/* ---------------------------------------------------------------- */

/**
 * The dashboard's place, kept in step with the address and the admin
 * sidebar.
 *
 * @param {Object} data Normalized data.
 * @return {Object} { location, navigate, hrefFor }.
 */
function useDashboardLocation( data ) {
	const slugs = useMemo(
		() => screenSlugs( data.screens ),
		[ data.screens ]
	);
	const clamp = useCallback(
		( location ) =>
			SCREEN_ORDER.includes( location.screen )
				? location
				: { ...location, screen: 'home' },
		[]
	);
	const [ location, setLocation ] = useState( () =>
		clamp( readLocation( slugs, data.screen ) )
	);

	useEffect( () => {
		const onPopState = () =>
			setLocation( clamp( readLocation( slugs, data.screen ) ) );

		window.addEventListener('popstate', onPopState);

		return () => window.removeEventListener( 'popstate', onPopState );
	}, [ slugs, data.screen, clamp ] );

	const navigate = useCallback(
		( next ) => {
			const target = clamp( {
				screen: next.screen || 'home',
				app: next.app || '',
				section: next.section || '',
				module: next.module || '',
			} );
			const url = urlFor( data.screens, target );

			// quiet: a row folded or unfolded where it is, not a move to another place.
			if ( url !== window.location.href && window.history?.pushState ) {
				window.history[ next.quiet ? 'replaceState' : 'pushState' ](
					null,
					'',
					url
				);
			}

			setLocation( target );

			if ( ! next.quiet ) {
				window.scrollTo( { top: 0, behavior: 'auto' } );
			}
		},
		[ data.screens, clamp ]
	);

	const hrefFor = useCallback(
		( target, extra ) =>
			urlFor(
				data.screens,
				{ screen: 'home', app: '', section: '', module: '', ...target },
				extra
			),
		[ data.screens ]
	);

	// The admin sidebar's links to the four pages move in place too, and its
	// "current" marks follow the page in view.
	useEffect( () => {
		const menu = document.getElementById(
			'toplevel_page_uplifters-site-builder-blocks'
		);

		if ( ! menu ) {
			return undefined;
		}

		const onClick = ( event ) => {
			const link = event.target.closest( 'a' );

			if (
				! link ||
				event.metaKey ||
				event.ctrlKey ||
				event.shiftKey ||
				0 !== ( event.button ?? 0 )
			) {
				return;
			}

			const page = new URL(
				link.href,
				window.location.href
			).searchParams.get( 'page' );

			if ( slugs[ page ] && SCREEN_ORDER.includes( slugs[ page ] ) ) {
				event.preventDefault();
				navigate( { screen: slugs[ page ] } );
			}
		};

		menu.addEventListener( 'click', onClick );

		return () => menu.removeEventListener( 'click', onClick );
	}, [ slugs, navigate ] );

	useEffect( () => {
		const menu = document.getElementById(
			'toplevel_page_uplifters-site-builder-blocks'
		);

		menu?.querySelectorAll( '.wp-submenu li' ).forEach( ( item ) => {
			const link = item.querySelector( 'a' );
			const page = link
				? new URL( link.href, window.location.href ).searchParams.get(
						'page'
					)
				: '';
			const current = slugs[ page ] === location.screen;

			item.classList.toggle( 'current', current );
			link?.classList.toggle( 'current', current );
			link?.toggleAttribute( 'aria-current', current );
		} );

		const title = data.screens[ location.screen ]?.title;

		if ( title ) {
			document.title = document.title.replace(
				/^[^‹]*‹/,
				`${ title } ‹`
			);
		}
	}, [ location.screen, slugs, data.screens ] );

	return { location, navigate, hrefFor };
}

/**
 * Keeps the admin sidebar pinned while the dashboard scrolls.
 *
 * When the menu is taller than the window, wp-admin/js/common.js pins it from
 * page heights it measures once at load, when this page is only the loading
 * outline. It re-measures on a "wp-pin-menu" event, so this hook sends that
 * event whenever the dashboard's height changes.
 *
 * @param {HTMLElement} root The dashboard's root.
 */
function useAdminMenuPin(root) {
	useEffect(() => {
		if (!root || !('ResizeObserver' in window)) { return undefined; }

		let lastHeight = -1;

		const observer = new window.ResizeObserver( ( [ entry ] ) => {
			const height = Math.round( entry.contentRect.height );

			if ( height === lastHeight ) {
				return;
			}

			lastHeight = height;
			document.dispatchEvent(new Event('wp-pin-menu'));
		});

		observer.observe(root);

		return () => observer.disconnect();
	}, [root]);
}

/* ---------------------------------------------------------------- */
/* The frame                                                         */
/* ---------------------------------------------------------------- */

const BRAND_ICON_SHELL_GRADIENT =
	'linear-gradient(135deg, #FFFFFF 0%, #D9F5FC 32%, #A9E3F4 66%, #5EC4E6 100%)';

/** The brand's mark: the plugin's animated mark. */
function BrandMark() {
	const iconRef = useRef( null );

	useEffect( () => {
		const container = iconRef.current;

		if ( ! container ) {
			return undefined;
		}

		const icon = createBrandIcon( { size: 30 } );

		if ( ! icon ) {
			return undefined;
		}

		container.replaceChildren(icon);

		return () => container.replaceChildren();
	}, [] );

	return (
		<span
			className="uplifters-site-builder-blocks-brand-icon-shell"
			style={ { background: BRAND_ICON_SHELL_GRADIENT } }
			aria-hidden="true"
		>
			<span
				ref={ iconRef }
				className="uplifters-site-builder-blocks-brand-icon-mark"
			/>
		</span>
	);
}

/**
 * The bar over Home: the brand, search and the site. Apps and Settings have
 * neither it nor the footer: they start at their own heading, and Ctrl+K
 * opens the search there too. Moving between Home, Apps and Settings is the
 * admin sidebar's job, so there is one navigation, not two.
 *
 * @param {Object}   props
 * @param {Object}   props.data     Normalized data.
 * @param {Function} props.onSearch Opens the search.
 */
function Header( { data, onSearch } ) {
	const { navigate, hrefFor } = useNav();
	const [ scrolled, setScrolled ] = useState( false );

	useEffect( () => {
		const update = () =>
			setScrolled(
				( window.pageYOffset ||
					document.documentElement.scrollTop ||
					0 ) > 8
			);

		update();
		window.addEventListener( 'scroll', update, { passive: true } );

		return () => window.removeEventListener( 'scroll', update );
	}, [] );

	return (
		<header
			className={ cn(
				'uplifters-site-builder-blocks-topbar',
				scrolled && 'is-scrolled'
			) }
		>
			<a
				className="uplifters-site-builder-blocks-brand"
				href={ hrefFor( { screen: 'home' } ) }
				onClick={ ( event ) => {
					event.preventDefault();
					navigate( { screen: 'home' } );
				} }
			>
				<BrandMark />
				<span className="uplifters-site-builder-blocks-brand-name">
					{ data.productName }
				</span>
			</a>

			<div className="uplifters-site-builder-blocks-topbar-actions">
				<button
					type="button"
					className="uplifters-site-builder-blocks-search-button"
					onClick={ onSearch }
				>
					<Dashicon icon="search" />
					<span>
						{ __(
							'Search settings, apps, actions…',
							'uplifters-site-builder-blocks'
						) }
					</span>
					<kbd>
						{ /Mac|iPhone|iPad/.test(
							window.navigator.platform || ''
						)
							? '⌘K'
							: 'Ctrl K' }
					</kbd>
				</button>
				<a
					className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-ghost"
					href={ data.urls.site }
					target="_blank"
					rel="noopener noreferrer"
				>
					<Dashicon icon="external" />
					{ __( 'View site', 'uplifters-site-builder-blocks' ) }
				</a>
			</div>
		</header>
	);
}

/**
 * "Saved", after the settings form comes back, with one click to take the
 * save back (the change history's newest entry).
 *
 * @param {Object}   props
 * @param {Object}   props.entry   The history's newest entry, if it is this save.
 * @param {Function} props.onClose Hides it.
 */
function SavedToast( { entry, onClose } ) {
	const [ state, setState ] = useState( 'saved' );

	useEffect( () => {
		if ( 'saved' !== state ) {
			return undefined;
		}

		const timer = window.setTimeout( onClose, 7000 );

		return () => window.clearTimeout( timer );
	}, [ state, onClose ] );

	const undo = async () => {
		setState( 'undoing' );

		try {
			await apiFetch( {
				path: '/uplifters-site-builder-blocks/v1/history/restore',
				method: 'POST',
				data: { id: entry.id },
			} );
			window.location.reload();
		} catch {
			setState( 'failed' );
		}
	};

	return (
		<motion.div
			className="uplifters-site-builder-blocks-toast"
			role="status"
			initial={ { y: 24, opacity: 0 } }
			animate={ { y: 0, opacity: 1 } }
			exit={ { y: 24, opacity: 0 } }
			transition={ { duration: 0.3, ease: EASE } }
		>
			<span
				className="uplifters-site-builder-blocks-toast-icon"
				aria-hidden="true"
			>
				<Dashicon icon="yes" />
			</span>
			<span>
				{ 'failed' === state
					? __(
							"That couldn't be undone. Try again from Settings → History.",
							'uplifters-site-builder-blocks'
						)
					: __(
							'Your changes are saved.',
							'uplifters-site-builder-blocks'
						) }
			</span>
			{ entry && 'saved' === state ? (
				<button
					type="button"
					className="uplifters-site-builder-blocks-toast-action"
					onClick={ undo }
				>
					{ __( 'Undo', 'uplifters-site-builder-blocks' ) }
				</button>
			) : null }
			{ 'undoing' === state ? (
				<span className="uplifters-site-builder-blocks-toast-action">
					{ __( 'Undoing…', 'uplifters-site-builder-blocks' ) }
				</span>
			) : null }
			<button
				type="button"
				className="uplifters-site-builder-blocks-toast-close"
				onClick={ onClose }
				aria-label={ __( 'Close', 'uplifters-site-builder-blocks' ) }
			>
				<Dashicon icon="no-alt" />
			</button>
		</motion.div>
	);
}



class DashboardErrorBoundary extends Component {
	constructor(props) {
		super(props);
		this.state = { error: null };
	}

	static getDerivedStateFromError(error) {
		return { error };
	}

	componentDidCatch( error, info ) {
		if ( window.console && 'function' === typeof window.console.error ) {
			window.console.error(
				'Uplifters dashboard render error:',
				error,
				info
			);
		}
	}

	render() {
		if (!this.state.error) {
			return this.props.children;
		}

		return (
			<div className="notice notice-error uplifters-site-builder-blocks-render-error">
				<p>
					<strong>
						{ __(
							'The dashboard could not be drawn.',
							'uplifters-site-builder-blocks'
						) }
					</strong>
				</p>
				<p>
					{ this.state.error?.message ||
						__(
							'An unexpected JavaScript error occurred.',
							'uplifters-site-builder-blocks'
						) }
				</p>
			</div>
		);
	}
}

/**
 * Drops the save arguments from the address once the toast has used them.
 */
function removeSaveParams() {
	const url = new URL( window.location.href );

	SAVE_KEYS.forEach( ( key ) => url.searchParams.delete( key ) );
	window.history?.replaceState?.( window.history.state, '', url.toString() );
}

function App( { root, data: raw } ) {
	const data = useMemo( () => normalizeData( raw ), [ raw ] );
	const nav = useDashboardLocation( data );
	const form = useSettingsState( data.settings.sections );
	const [ searchOpen, setSearchOpen ] = useState( false );
	const [ toast, setToast ] = useState( () =>
		Boolean( data.settingsUpdated )
	);
	const { location } = nav;

	useAdminMenuPin( root );
	useSearchShortcut( () => setSearchOpen( true ), true );

	useEffect( () => {
		root?.classList.add( 'is-react-ready' );
	}, [ root ] );

	useEffect( () => {
		if ( root ) {
			root.dataset.screen = location.screen;
		}
	}, [ root, location.screen ] );

	const closeToast = useCallback( () => {
		setToast( false );
		removeSaveParams();
	}, [] );

	const sections = data.settings.sections;
	useTemplateLooks( data, 'apps' === location.screen );

	const appGroups = useMemo(
		() => buildAppGroups( data, sections, location ),
		[ data, sections, location ]
	);
	const settingsGroups = useMemo(
		() => buildSettingsGroups( data, sections ),
		[ data, sections ]
	);

	// The newest history entry is this save's when it is a minute old or less.
	const savedEntry =
		data.history[ 0 ] &&
		'settings' === data.history[ 0 ].kind &&
		Date.now() / 1000 - data.history[ 0 ].time < 60
			? data.history[ 0 ]
			: null;

	return (
		<NavContext.Provider value={ { ...nav, screens: data.screens } }>
			{ 'home' === location.screen ? (
				<Header
					data={ data }
					onSearch={ () => setSearchOpen( true ) }
				/>
			) : null }

			<main className="uplifters-site-builder-blocks-app">
				<AnimatePresence mode="wait" initial={ false }>
					{ 'home' === location.screen ? (
						<motion.div
							key="home"
							className="uplifters-site-builder-blocks-home-frame"
							initial={ { opacity: 0, y: 10 } }
							animate={ { opacity: 1, y: 0 } }
							exit={ { opacity: 0, y: -6 } }
							transition={ { duration: 0.26, ease: EASE } }
						>
							<HomeScreen data={ data } />
						</motion.div>
					) : null }
				</AnimatePresence>

				<SiteStyleProvider value={ data.siteStyle }>
					<SettingsFormShell
						settings={ data.settings }
						formAction={ data.formAction }
						active={ 'home' !== location.screen }
					>
						<FormScreen
							screen="apps"
							layout="apps"
							title={ __(
								'Apps',
								'uplifters-site-builder-blocks'
							) }
							groups={ appGroups }
							hidden={ 'apps' !== location.screen }
							form={ form }
							sectionTabs={ SECTION_TABS }
						/>
						<FormScreen
							screen="settings"
							layout="list"
							title={ __(
								'Settings',
								'uplifters-site-builder-blocks'
							) }
							intro={ __(
								'How your whole site looks, what applies to every app and block, and every change you made, ready to restore.',
								'uplifters-site-builder-blocks'
							) }
							groups={ settingsGroups }
							hidden={ 'settings' !== location.screen }
							form={ form }
							sectionTabs={ SECTION_TABS }
						/>
					</SettingsFormShell>
				</SiteStyleProvider>
			</main>

			{ 'home' === location.screen ? (
				<footer className="uplifters-site-builder-blocks-footer">
					<span>
						{ data.productName }
						{ data.version ? ` ${ data.version }` : '' }
					</span>
					<span>
						{ __(
							'Lightweight · Responsive · Native blocks',
							'uplifters-site-builder-blocks'
						) }
					</span>
				</footer>
			) : null }

			<AnimatePresence>
				{ toast ? (
					<SavedToast entry={ savedEntry } onClose={ closeToast } />
				) : null }
			</AnimatePresence>

			{ searchOpen ? (
				<SearchPalette
					data={ data }
					onClose={ () => setSearchOpen( false ) }
				/>
			) : null }

			<StoreSetupHost
				available={ Boolean( data.storeSetup?.available ) }
			/>
			<SiteSetupHost available={ Boolean( data.siteSetup?.available ) } />
		</NavContext.Provider>
	);
}

domReady( () => {
	const root = document.getElementById(
		'uplifters-site-builder-blocks-dashboard'
	);

	if ( ! root ) {
		return;
	}

	const data = window.upliftersSiteBuilderBlocksDashboardData || {};

	try {
		createRoot( root ).render(
			<DashboardErrorBoundary>
				<App root={ root } data={ data } />
			</DashboardErrorBoundary>
		);
	} catch ( error ) {
		if ( window.console && 'function' === typeof window.console.error ) {
			window.console.error( 'Uplifters dashboard mount error:', error );
		}

		root.innerHTML = '';
		const notice = document.createElement( 'div' );

		notice.className = 'notice notice-error';
		notice.textContent = `The dashboard could not start: ${ error && error.message ? error.message : 'An unexpected JavaScript error occurred.' }`;
		root.appendChild( notice );
	}
});
