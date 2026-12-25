import { useEffect, useRef, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { AnimatePresence, motion } from 'motion/react';

import { cn, Dashicon, EASE, SubTabs, useInView } from '../../dashboard-header';
import { useNav } from '../../dashboard-nav';
import { siteBuilderPitch } from './site-builder-demo';
import { storeBuilderPitch } from './store-builder-demo';
import { templatesPitch } from './templates-demo';
import { modeManagerPitch } from './mode-manager-demo';
import { loginCustomizerPitch } from './login-customizer-demo';

/*
 * Home's spotlight: each app at work. A row of tabs, one per app, over one
 * framed pane showing the chosen app's hero: its pitch, three benefits,
 * buttons for its state and a demo playing on a loop.
 *
 * Which apps there are, their order, names, icons and state come from PHP
 * (DashboardApps). Each app's file (*-demo.js) adds its own pitch: the copy,
 * up to three benefits, three steps, a status line while it needs
 * attention, and its demo, placed, drawn and timed in the sheet of the same
 * name. AppSpotlight lays every hero out the same way.
 *
 * An app's colours are custom properties on the class
 * uplifters-site-builder-blocks-product-{id} (dashboard-apps.css), which
 * both its tab and its hero carry.
 *
 * It plays through every app on its own while it is on screen: each demo
 * runs once (DURATIONS), a bar on the demo window filling as it goes, then
 * the next app opens. Site & Store Builder plays its two views, the site's
 * and the store's, one after the other. Choosing a tab or a view stops the
 * walk there.
 */

/** How long each demo's loop runs, in seconds, by demo (its sheet's timing). */
const DURATIONS = {
	'site-builder': 16,
	'store-builder': 14,
	templates: 12,
	'mode-manager': 14,
	'login-customizer': 13,
};

/**
 * Site & Store Builder's two views, each with its own pitch and demo: the
 * site blocks building a page, and the store blocks building a shop. The
 * hero switches between them; the store's comes first wherever the store
 * blocks run, since the builder is presented store-first there.
 *
 * @param {Object} context Dashboard data the spotlight draws on.
 * @return {Array} Views as { view, viewLabel, app, ...pitch }.
 */
function builderViews( context ) {
	const store = context.app.store;
	const site = {
		...siteBuilderPitch( context ),
		view: 'site',
		viewLabel: __( 'Site blocks', 'uplifters-site-builder-blocks' ),
		app: context.app,
		kicker: __(
			'Site & Store Builder · Site blocks',
			'uplifters-site-builder-blocks'
		),
		demoId: 'site-builder',
	};

	if ( ! store ) {
		return [ site ];
	}

	const shop = {
		...storeBuilderPitch( { ...context, app: store } ),
		view: 'store',
		viewLabel: __( 'Store blocks', 'uplifters-site-builder-blocks' ),
		app: store,
		kicker: __(
			'Site & Store Builder · Store blocks',
			'uplifters-site-builder-blocks'
		),
		blockList: true,
		demoId: 'store-builder',
	};

	return store.available && store.enabled ? [ shop, site ] : [ site, shop ];
}

const PITCHES = {
	'site-builder': ( context ) => builderViews( context )[ 0 ],
	templates: templatesPitch,
	'mode-manager': modeManagerPitch,
	'login-customizer': loginCustomizerPitch,
};

const ID_PREFIX = 'uplifters-site-builder-blocks-home-spotlight';

/**
 * An app's buttons: the main one for its state, then at most one more.
 * The first state that applies wins:
 *
 *   1. The plugin it needs is missing or inactive: install or activate it,
 *      with WordPress's own one-click link (no button for a user who may
 *      not do that).
 *   2. Switched off: Turn on, to its switch on the Apps page.
 *   3. On, and its app page is a block list (pitch.blockList): Start
 *      building, to the Site Editor, then See all blocks.
 *   4. On: Open, to its app page.
 *
 * @param {Object} app           App from PHP.
 * @param {Object} pitch         The app's pitch.
 * @param {string} siteEditorUrl Site Editor URL.
 * @return {Array} Actions as { label, href, to, icon, newTab }.
 */
function heroActions( app, pitch, siteEditorUrl ) {
	const { requires } = app;

	if ( requires && ! requires.active ) {
		if ( ! requires.actionUrl ) {
			return [];
		}

		return [
			{
				label: requires.installed
					? sprintf(
							/* translators: %s: plugin name, such as WooCommerce. */
							__(
								'Activate %s →',
								'uplifters-site-builder-blocks'
							),
							requires.name
						)
					: sprintf(
							/* translators: %s: plugin name, such as WooCommerce. */
							__(
								'Install %s →',
								'uplifters-site-builder-blocks'
							),
							requires.name
						),
				href: requires.actionUrl,
			},
		];
	}

	if ( app.toggleable && ! app.enabled ) {
		return [
			{
				label: __( 'Turn on →', 'uplifters-site-builder-blocks' ),
				to: { screen: 'apps', app: app.id, module: app.id },
			},
		];
	}

	if ( pitch.blockList ) {
		return [
			{
				label: __(
					'Start building →',
					'uplifters-site-builder-blocks'
				),
				href: siteEditorUrl,
			},
			{
				label: __(
					'See all blocks →',
					'uplifters-site-builder-blocks'
				),
				to: { screen: 'apps', app: app.id },
			},
		];
	}

	return [
		{
			label: sprintf(
				/* translators: %s: app name. */
				__( 'Open %s →', 'uplifters-site-builder-blocks' ),
				app.label
			),
			to: { screen: 'apps', app: app.id },
		},
	];
}

/**
 * The apps with their pitches, in order.
 *
 * @param {Object} data Dashboard data.
 * @return {Array} Apps, each with its pitch, class and actions.
 */
export function appShowcases( data ) {
	return data.apps
		.filter( ( app ) => PITCHES[ app.id ] )
		.map( ( app ) => {
			const context = {
				app,
				urls: data.urls,
				siteEditorUrl: data.siteEditorUrl,
				blockCount: data.blockCount,
				storeBlockCount: data.storeBlockCount,
				modesOn: data.modesOn,
			};
			const pitch = PITCHES[ app.id ]( context );
			// The builder's hero has a view per kind of block, each with its own buttons.
			const views =
				'site-builder' === app.id
					? builderViews( context ).map( ( view ) => ( {
							...view,
							app: undefined,
							actions: heroActions(
								view.app,
								view,
								data.siteEditorUrl
							),
							duration: DURATIONS[ view.demoId ] || 12,
						} ) )
					: null;

			return {
				...app,
				...pitch,
				views,
				duration: DURATIONS[ pitch.demoId || app.id ] || 12,
				className: `uplifters-site-builder-blocks-product-${ app.id }`,
				actions: heroActions( app, pitch, data.siteEditorUrl ),
			};
		} );
}

/**
 * @param {Object} props
 * @param {Object} props.data    Dashboard data.
 * @param {string} props.initial The app open first.
 */
export function AppSpotlight( { data, initial = '' } ) {
	const showcases = appShowcases( data );
	const [ section, setSection ] = useState( initial );
	const [ auto, setAuto ] = useState( ! initial );

	useEffect( () => {
		if ( initial ) {
			setSection( initial );
			setAuto( false );
		}
	}, [ initial ] );

	if (!showcases.length) {
		return null;
	}

	const active =
		showcases.find( ( app ) => app.id === section ) || showcases[ 0 ];
	const choose = ( id ) => {
		setAuto( false );
		setSection( id );
	};
	const next = () =>
		setSection(
			showcases[ ( showcases.indexOf( active ) + 1 ) % showcases.length ]
				.id
		);

	return (
		<div
			className="uplifters-site-builder-blocks-home-spotlight"
			id={ ID_PREFIX }
		>
			<SubTabs
				idPrefix={ ID_PREFIX }
				label={ __( 'Apps', 'uplifters-site-builder-blocks' ) }
				tabs={ showcases }
				activeTab={ active.id }
				onChange={ choose }
				mountedPanels={ false }
				accentLayoutId="uplifters-site-builder-blocks-home-spotlight-accent"
			/>

			<div className="uplifters-site-builder-blocks-home-products-stage">
				<AnimatePresence mode="wait" initial={ false }>
					<AppHero
						key={ active.id }
						product={ active }
						auto={ auto }
						onDone={ next }
						onChoose={ () => setAuto( false ) }
					/>
				</AnimatePresence>
			</div>
		</div>
	);
}

/**
 * One app's hero as a spotlight: the pitch, its benefits and buttons
 * beside a demo of the app at work, and three steps to get started under
 * it. The demo plays only while it is on screen in a visible browser tab,
 * and is told so (playing) along with any demoProps of the pitch. Its parts
 * are styled in app-spotlight.css and its own sheet (*-demo.css).
 *
 * @param {Object}   props
 * @param {Object}   props.product  App with its pitch.
 * @param {string}   props.idPrefix Prefix of the tab row's ids (SubTabs).
 * @param {boolean}  props.auto     Whether the spotlight is walking through the apps.
 * @param {Function} props.onDone   Called once this app's demos have played.
 * @param {Function} props.onChoose Called when a view is chosen by hand.
 */
export function AppHero( {
	product: app,
	idPrefix = ID_PREFIX,
	auto = false,
	onDone,
	onChoose,
} ) {
	const [ view, setView ] = useState( 0 );
	const views = app.views && app.views.length > 1 ? app.views : null;
	const product = views
		? { ...app, ...( views[ view ] || views[ 0 ] ) }
		: app;
	const { Demo } = product;
	const demoRef = useRef(null);
	const stepsRef = useRef(null);
	const playing = useInView(demoRef);
	const stepsInView = useInView(stepsRef);
	const [drawn, setDrawn] = useState(false);

	// While walking: each view plays once, then the next view, then the next
	// app. The latest onDone is read from a ref, so a re-render never restarts the wait.
	const doneRef = useRef( onDone );
	const viewCount = views ? views.length : 1;

	doneRef.current = onDone;

	useEffect( () => {
		if ( ! auto || ! playing ) {
			return undefined;
		}

		const timer = window.setTimeout(
			() => {
				if ( view < viewCount - 1 ) {
					setView( view + 1 );
				} else if ( doneRef.current ) {
					doneRef.current();
				}
			},
			( product.duration || 12 ) * 1000
		);

		return () => window.clearTimeout( timer );
	}, [ auto, playing, view, viewCount, product.duration ] );

	const chooseView = ( index ) => {
		setView( index );

		if ( onChoose ) {
			onChoose();
		}
	};

	// The arrows between the steps draw once, the first time they are seen.
	useEffect(() => {
		if (stepsInView) {
			setDrawn(true);
		}
	}, [stepsInView]);

	// A pitch sets a status only while the product needs attention: tone
	// 'warning' while it cannot run as it is, 'live' while it is changing
	// what visitors see.
	const { status } = product;

	return (
		<motion.div
			id={`${idPrefix}-${product.id}`}
			className={cn('uplifters-site-builder-blocks-product-showcase', 'uplifters-site-builder-blocks-product-spotlight', product.className)}
			role="tabpanel"
			aria-labelledby={`${idPrefix}-tab-${product.id}`}
			initial={{ opacity: 0, y: 14 }}
			animate={{ opacity: 1, y: 0 }}
			exit={{ opacity: 0, y: -8 }}
			transition={{ duration: 0.36, ease: EASE }}
		>
			<div className="uplifters-site-builder-blocks-product-hero">
				<span className="uplifters-site-builder-blocks-product-hero-glow" aria-hidden="true" />

				<div className="uplifters-site-builder-blocks-product-hero-copy">
					<span className="uplifters-site-builder-blocks-product-kicker"><i aria-hidden="true" />{product.kicker}</span>
					<h3 className="uplifters-site-builder-blocks-product-title">{product.title}</h3>
					<p className="uplifters-site-builder-blocks-product-pitch">{product.pitch}</p>

					<ul className="uplifters-site-builder-blocks-product-benefits">
						{product.benefits.filter(Boolean).slice(0, 3).map((benefit) => <li key={benefit}>{benefit}</li>)}
					</ul>

					<HeroActions actions={product.actions} />

					{status ? (
						<p className={cn('uplifters-site-builder-blocks-product-status', `is-${status.tone}`)}>
							<i aria-hidden="true" />
							{status.label}
						</p>
					) : null}
				</div>

				<div className="uplifters-site-builder-blocks-product-hero-demo">
					{ /* One app, two demos: numbered, the one playing filled as it goes. */ }
					{ views ? (
						<div
							className="uplifters-site-builder-blocks-product-views"
							role="group"
							aria-label={ __(
								'Show',
								'uplifters-site-builder-blocks'
							) }
						>
							{ views.map( ( item, index ) => (
								<button
									key={ item.view }
									type="button"
									className={ cn(
										index === view && 'is-active',
										auto && 'is-auto'
									) }
									aria-pressed={ index === view }
									onClick={ () => chooseView( index ) }
								>
									<b aria-hidden="true">{ index + 1 }</b>
									{ item.viewLabel }
									{ index === view && auto ? (
										<i
											key={ `${ item.view }-${ playing }` }
											style={ {
												animationDuration: `${ item.duration }s`,
												animationPlayState: playing
													? 'running'
													: 'paused',
											} }
											aria-hidden="true"
										/>
									) : null }
								</button>
							) ) }
						</div>
					) : null }
					<div
						ref={ demoRef }
						className={ cn(
							'uplifters-site-builder-blocks-demo',
							`is-${ product.demoId || product.id }`,
							playing && 'is-playing'
						) }
						aria-hidden="true"
					>
						<Demo
							key={ product.view || product.id }
							playing={ playing }
							{ ...product.demoProps }
						/>
						{ auto ? (
							<span
								key={ `${ product.view || product.id }-progress` }
								className="uplifters-site-builder-blocks-demo-progress"
								style={ {
									animationDuration: `${ product.duration || 12 }s`,
								} }
							/>
						) : null }
						<span className="uplifters-site-builder-blocks-demo-glow" />
						<span className="uplifters-site-builder-blocks-demo-cursor">
							<span className="uplifters-site-builder-blocks-demo-carry" />
							<svg viewBox="0 0 20 20"><path d="M3 2v15l4-4 3 6 2.5-1.1-3-5.9H15z" /></svg>
						</span>
					</div>
					<p className="screen-reader-text">{product.demoLabel}</p>
				</div>
			</div>

			<ol ref={stepsRef} className={cn('uplifters-site-builder-blocks-product-steps', drawn && 'is-drawn')}>
				{product.steps.map((step, index) => (
					<li key={step}>
						<b aria-hidden="true">{index + 1}</b>
						<span>{step}</span>
						{index < product.steps.length - 1 ? <i aria-hidden="true" /> : null}
					</li>
				))}
			</ol>
		</motion.div>
	);
}

/**
 * A hero's buttons: the first is the primary one, any other secondary. One
 * with `to` moves within the dashboard; one with `href` leaves it.
 *
 * @param {Object} props
 * @param {Array}  props.actions Actions as { label, href, to, icon, newTab }.
 */
function HeroActions( { actions } ) {
	const { navigate, hrefFor } = useNav();

	if ( ! actions.length ) {
		return null;
	}

	return (
		<div className="uplifters-site-builder-blocks-product-actions">
			{actions.map((action, index) => (
				<motion.a
					key={ action.label }
					className={ cn(
						'uplifters-site-builder-blocks-button',
						index === 0
							? 'uplifters-site-builder-blocks-button-primary'
							: 'uplifters-site-builder-blocks-button-secondary'
					) }
					href={ action.to ? hrefFor( action.to ) : action.href }
					onClick={
						action.to
							? ( event ) => {
									event.preventDefault();
									navigate( action.to );
								}
							: undefined
					}
					target={ action.newTab ? '_blank' : undefined }
					rel={ action.newTab ? 'noopener noreferrer' : undefined }
					whileHover={ { y: -2 } }
					whileTap={ { scale: 0.965 } }
				>
					{action.icon && !action.newTab ? <Dashicon icon={action.icon} /> : null}
					{action.label}
					{action.newTab ? <Dashicon icon="external" /> : null}
				</motion.a>
			))}
		</div>
	);
}
