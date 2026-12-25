import apiFetch from '@wordpress/api-fetch';
import { useEffect, useRef, useState } from '@wordpress/element';
import { __, _n, sprintf } from '@wordpress/i18n';
import { motion } from 'motion/react';

import { cn, confirmed, Dashicon, EASE, reloadDashboard, tell, useInView } from '../dashboard-header';
import { useNav } from '../dashboard-nav';
import { runItem, tasks } from '../dashboard-search';
import { appStatus } from '../apps-item/apps-screen';
import { openStoreSetup } from '../apps-item/store-setup/store-setup';
import { openSiteSetup } from '../apps-item/site-setup/site-setup';
import { SiteAnatomy } from './site-anatomy';
import { AppSpotlight } from './app-demos/app-spotlight';
import { BlockPowers } from './block-powers/block-powers';

/*
 * Home, in two forms:
 *
 *   Showcase        The whole plugin in one picture with its four apps
 *                   (SiteAnatomy) and "Build my site", then each app at
 *                   work (AppSpotlight, which plays through them on its
 *                   own), then the features that make the difference at work
 *                   (BlockPowers). It stays until the person asks for the
 *                   dashboard; only their own click takes it away.
 *   Command center  Their dashboard, four parts: how the site is doing, a
 *                   live look at it beside the next steps, the everyday
 *                   tasks, and the apps (one that is off says "Turn on").
 *                   "Take the tour" shows the showcase for this visit.
 *
 * Every app shows once per screen, and an app's colour only on its icon.
 *
 * The choice is kept for each person (HomeState). Styled by home-screen.css.
 */

const ROUTE = '/uplifters-site-builder-blocks/v1/dashboard';

/**
 * @param {Object} props
 * @param {Object} props.data Dashboard data.
 */
export function HomeScreen( { data } ) {
	const [ view, setView ] = useState( data.home.view );

	const show = ( next ) => {
		setView( next );
		window.scrollTo( { top: 0, behavior: 'smooth' } );
	};

	// Asking for the dashboard is remembered; the tour is a look back, so it is not.
	const toDashboard = () => {
		show( 'command' );
		apiFetch( {
			path: `${ ROUTE }/home-view`,
			method: 'POST',
			data: { view: 'command' },
		} ).catch( () => {} );
	};

	return 'showcase' === view ? (
		<Showcase data={ data } onSkip={ toDashboard } />
	) : (
		<CommandCenter data={ data } onTour={ () => show( 'showcase' ) } />
	);
}

/* ---------------------------------------------------------------- */
/* Showcase                                                          */
/* ---------------------------------------------------------------- */

/**
 * @param {Object}   props
 * @param {Object}   props.data   Dashboard data.
 * @param {Function} props.onSkip Shows the command center.
 */
function Showcase( { data, onSkip } ) {
	const { navigate } = useNav();
	const quick = tasks( data )
		.filter( ( task ) =>
			[
				'setup-store',
				'hide-site',
				'brand-login',
				'change-header',
			].includes( task.id )
		)
		.slice( 0, 3 );
	const reveal = ( delay = 0 ) => ( {
		initial: { opacity: 0, y: 18 },
		whileInView: { opacity: 1, y: 0 },
		viewport: { once: true, amount: 0.2 },
		transition: { duration: 0.55, ease: EASE, delay },
	} );

	return (
		<div className="uplifters-site-builder-blocks-home is-showcase">
			<section
				className="uplifters-site-builder-blocks-home-hero"
				aria-labelledby="uplifters-site-builder-blocks-home-title"
			>
				<span
					className="uplifters-site-builder-blocks-home-hero-glow is-one"
					aria-hidden="true"
				/>
				<span
					className="uplifters-site-builder-blocks-home-hero-glow is-two"
					aria-hidden="true"
				/>

				{ /* The site is set up: the dashboard is a click away, and only that click leaves this page. */ }
				{ data.home.setUp ? (
					<button
						type="button"
						className="uplifters-site-builder-blocks-home-to-dashboard"
						onClick={ onSkip }
					>
						<Dashicon icon="yes-alt" />
						<span>
							{ __(
								'Your site is set up.',
								'uplifters-site-builder-blocks'
							) }
						</span>
						<strong>
							{ __(
								'Show my dashboard',
								'uplifters-site-builder-blocks'
							) }
						</strong>
						<Dashicon icon="arrow-right-alt2" />
					</button>
				) : null }

				<motion.div
					className="uplifters-site-builder-blocks-home-hero-copy"
					initial="hidden"
					animate="shown"
					variants={ {
						hidden: {},
						shown: {
							transition: {
								staggerChildren: 0.08,
								delayChildren: 0.05,
							},
						},
					} }
				>
					{ [
						<p
							key="kicker"
							className="uplifters-site-builder-blocks-home-kicker"
						>
							<i aria-hidden="true" />
							{ sprintf(
								/* translators: %d: number of apps. */
								_n(
									'%d app · one plugin',
									'%d apps · one plugin',
									data.apps.length,
									'uplifters-site-builder-blocks'
								),
								data.apps.length
							) }
						</p>,
						<h1
							key="title"
							id="uplifters-site-builder-blocks-home-title"
						>
							{ __(
								'Your whole website.',
								'uplifters-site-builder-blocks'
							) }
							<br />
							<em>
								{ __(
									'One plugin.',
									'uplifters-site-builder-blocks'
								) }
							</em>
						</h1>,
						<p
							key="lead"
							className="uplifters-site-builder-blocks-home-lead"
						>
							{ __(
								'Build your pages, design your store, put one header on every page, brand your login and choose who sees your site, all from here. Every part is a real WordPress block you can change.',
								'uplifters-site-builder-blocks'
							) }
						</p>,
						<div
							key="actions"
							className="uplifters-site-builder-blocks-home-hero-actions"
						>
							{ data.siteSetup?.available ? (
								<motion.button
									type="button"
									className="uplifters-site-builder-blocks-button uplifters-site-builder-blocks-button-primary is-large"
									onClick={ openSiteSetup }
									whileHover={ { y: -2 } }
									whileTap={ { scale: 0.97 } }
								>
									<Dashicon icon="superhero-alt" />
									{ __(
										'Build my site',
										'uplifters-site-builder-blocks'
									) }
								</motion.button>
							) : null }
							<motion.button
								type="button"
								className="uplifters-site-builder-blocks-button uplifters-site-builder-blocks-button-secondary is-large"
								onClick={ () => navigate( { screen: 'apps' } ) }
								whileHover={ { y: -2 } }
							>
								{ __(
									'Explore the apps',
									'uplifters-site-builder-blocks'
								) }
								<Dashicon icon="arrow-right-alt2" />
							</motion.button>
						</div>,
						quick.length ? (
							<div
								key="quick"
								className="uplifters-site-builder-blocks-home-quick"
							>
								<span>
									{ __(
										'Or jump straight to:',
										'uplifters-site-builder-blocks'
									) }
								</span>
								{ quick.map( ( task ) => (
									<button
										key={ task.id }
										type="button"
										onClick={ () =>
											runItem( task, navigate )
										}
									>
										<Dashicon icon={ task.icon } />
										{ task.label }
									</button>
								) ) }
							</div>
						) : null,
					]
						.filter( Boolean )
						.map( ( child ) => (
							<motion.div
								key={ child.key }
								variants={ {
									hidden: { opacity: 0, y: 16 },
									shown: {
										opacity: 1,
										y: 0,
										transition: {
											duration: 0.55,
											ease: EASE,
										},
									},
								} }
							>
								{ child }
							</motion.div>
						) ) }
				</motion.div>

				<motion.div
					className="uplifters-site-builder-blocks-home-hero-art"
					initial={ { opacity: 0, scale: 0.96, y: 20 } }
					animate={ { opacity: 1, scale: 1, y: 0 } }
					transition={ { duration: 0.7, ease: EASE, delay: 0.15 } }
				>
					<SiteAnatomy apps={ data.apps } />
				</motion.div>
			</section>

			<motion.section
				className="uplifters-site-builder-blocks-home-section"
				aria-labelledby="uplifters-site-builder-blocks-home-action"
				{ ...reveal() }
			>
				<SectionTitle
					id="uplifters-site-builder-blocks-home-action"
					kicker={ __( 'The apps', 'uplifters-site-builder-blocks' ) }
					title={ __(
						'Four apps, at work.',
						'uplifters-site-builder-blocks'
					) }
				>
					{ __(
						'They work together: the store uses your header, your brand colors reach every block, one Undo covers it all.',
						'uplifters-site-builder-blocks'
					) }
				</SectionTitle>
				<AppSpotlight data={ data } />
			</motion.section>

			<motion.section
				className="uplifters-site-builder-blocks-home-section"
				aria-labelledby="uplifters-site-builder-blocks-home-features"
				{ ...reveal() }
			>
				<SectionTitle
					id="uplifters-site-builder-blocks-home-features"
					kicker={ __(
						'The features',
						'uplifters-site-builder-blocks'
					) }
					title={ __(
						'What every block can do.',
						'uplifters-site-builder-blocks'
					) }
				>
					{ __(
						'Each screen its own layout, the order of things per device, ready-made designs, fonts and gradients: the features that make the difference, at work.',
						'uplifters-site-builder-blocks'
					) }
				</SectionTitle>
				<BlockPowers
					products={ data.apps }
					switchesUrl={ data.urls.apps }
					siteEditorUrl={ data.siteEditorUrl }
					fonts={ data.fonts }
					idBase="uplifters-site-builder-blocks-home-features-powers"
				/>
			</motion.section>

			<div className="uplifters-site-builder-blocks-home-skip">
				<button
					type="button"
					className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary"
					onClick={ onSkip }
				>
					<Dashicon icon="dashboard" />
					{ __(
						'I know my way around: show my dashboard',
						'uplifters-site-builder-blocks'
					) }
				</button>
			</div>
		</div>
	);
}

/**
 * A section's small label, title and line.
 *
 * @param {Object} props
 * @param {string} props.id       The title's id.
 * @param {string} props.kicker   Small label.
 * @param {string} props.title    Title.
 * @param {string} props.children Line.
 * @param {Object} props.action   A link on the right: { label, onClick }.
 */
function SectionTitle( { id, kicker, title, children, action } ) {
	return (
		<div className="uplifters-site-builder-blocks-home-title">
			<div>
				{ kicker ? <p>{ kicker }</p> : null }
				<h2 id={ id }>{ title }</h2>
				{ children ? <span>{ children }</span> : null }
			</div>
			{ action ? (
				<button
					type="button"
					className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-link"
					onClick={ action.onClick }
				>
					{ action.label }
					<Dashicon icon="arrow-right-alt2" />
				</button>
			) : null }
		</div>
	);
}

/**
 * The apps: the builder large, the tools small. Calm: an app's colour is on
 * its icon only, and a badge shows only when an app needs attention.
 *
 * @param {Object}  props
 * @param {Object}  props.data    Dashboard data.
 * @param {boolean} props.compact The command center's denser cards.
 */
function AppsGrid( { data, compact = false } ) {
	const { navigate, hrefFor } = useNav();

	return (
		<div
			className={ cn(
				'uplifters-site-builder-blocks-home-apps',
				compact && 'is-compact'
			) }
		>
			{ data.apps.map( ( app ) => {
				const status = appStatus( app );
				const open = ( event ) => {
					event.preventDefault();
					navigate( {
						screen: 'apps',
						app: app.id,
						module: app.toggleable && ! app.enabled ? app.id : '',
					} );
				};

				return (
					<a
						key={ app.id }
						href={ hrefFor( { screen: 'apps', app: app.id } ) }
						onClick={ open }
						className={ cn(
							'uplifters-site-builder-blocks-home-app',
							`is-${ app.size }`,
							`uplifters-site-builder-blocks-product-${ app.id }`,
							`is-${ status.tone }`
						) }
					>
						<span
							className="uplifters-site-builder-blocks-home-app-icon"
							aria-hidden="true"
						>
							<Dashicon icon={ app.icon } />
						</span>
						<span className="uplifters-site-builder-blocks-home-app-text">
							<strong>{ app.label }</strong>
							{ ! compact || 'builder' === app.size ? (
								<small>{ app.tagline }</small>
							) : null }
						</span>
						{ 'on' === status.tone ? null : (
							<span
								className={ cn(
									'uplifters-site-builder-blocks-app-badge',
									`is-${ status.tone }`
								) }
							>
								{ status.label }
							</span>
						) }
						<span
							className="uplifters-site-builder-blocks-home-app-go"
							aria-hidden="true"
						>
							{ 'off' === status.tone
								? __(
										'Turn on',
										'uplifters-site-builder-blocks'
									)
								: __(
										'Open',
										'uplifters-site-builder-blocks'
									) }
							<Dashicon icon="arrow-right-alt2" />
						</span>
					</a>
				);
			} ) }
		</div>
	);
}

/* ---------------------------------------------------------------- */
/* Command center                                                    */
/* ---------------------------------------------------------------- */

/**
 * @param {Object}   props
 * @param {Object}   props.data   Dashboard data.
 * @param {Function} props.onTour Shows the showcase again.
 */
function CommandCenter( { data, onTour } ) {
	const { navigate } = useNav();
	const { visibility } = data.home;
	const [ launching, setLaunching ] = useState( false );
	const all = tasks( data ).filter(
		( task ) =>
			! [ 'build-website', 'build-service-site', 'setup-store' ].includes(
				task.id
			)
	);

	const launch = async () => {
		if (
			! confirmed(
				__(
					'Launch your site? Everyone will be able to see it from now on. You can hide it again from Coming Soon & Maintenance.',
					'uplifters-site-builder-blocks'
				)
			)
		) {
			return;
		}

		setLaunching( true );

		try {
			await apiFetch( {
				path: `${ ROUTE }/launch`,
				method: 'POST',
			} );

			reloadDashboard();
		} catch ( error ) {
			tell(
				error?.message ||
					__(
						'Something went wrong. Please try again.',
						'uplifters-site-builder-blocks'
					)
			);
			setLaunching( false );
		}
	};

	const hour = new Date().getHours();
	let greeting = __( 'Good evening', 'uplifters-site-builder-blocks' );

	if ( hour < 12 ) {
		greeting = __( 'Good morning', 'uplifters-site-builder-blocks' );
	} else if ( hour < 18 ) {
		greeting = __( 'Good afternoon', 'uplifters-site-builder-blocks' );
	}

	return (
		<div className="uplifters-site-builder-blocks-home is-command">
			<header className="uplifters-site-builder-blocks-home-command-head">
				<div>
					<h1>
						{ data.home.firstName
							? `${ greeting }, ${ data.home.firstName }.`
							: `${ greeting }.` }
					</h1>
					<p>
						<span
							className={ cn(
								'uplifters-site-builder-blocks-site-status',
								visibility.public ? 'is-live' : 'is-hidden'
							) }
						>
							<i aria-hidden="true" />
							{ visibility.public
								? __(
										'Your site is live',
										'uplifters-site-builder-blocks'
									)
								: sprintf(
										/* translators: %s: what hides the site, e.g. "Coming Soon page". */
										__(
											'Hidden from visitors: %s',
											'uplifters-site-builder-blocks'
										),
										visibility.reasons.join( ', ' )
									) }
						</span>
						<span className="uplifters-site-builder-blocks-home-site-name">
							{ data.siteName }
						</span>
					</p>
				</div>
				<div className="uplifters-site-builder-blocks-home-command-actions">
					{ ! visibility.public && visibility.canLaunch ? (
						<button
							type="button"
							className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-primary is-launch"
							onClick={ launch }
							disabled={ launching }
						>
							<Dashicon icon="megaphone" />
							{ launching
								? __(
										'Launching…',
										'uplifters-site-builder-blocks'
									)
								: __(
										'Launch my site',
										'uplifters-site-builder-blocks'
									) }
						</button>
					) : null }
					<button
						type="button"
						className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary"
						onClick={ onTour }
					>
						<Dashicon icon="welcome-learn-more" />
						{ __(
							'Take the tour',
							'uplifters-site-builder-blocks'
						) }
					</button>
				</div>
			</header>

			<div className="uplifters-site-builder-blocks-home-command-grid">
				<SitePreview data={ data } />
				<Health steps={ data.setup } />
			</div>

			<section
				className="uplifters-site-builder-blocks-home-section"
				aria-labelledby="uplifters-site-builder-blocks-home-tasks"
			>
				<SectionTitle
					id="uplifters-site-builder-blocks-home-tasks"
					title={ __(
						'What do you want to do?',
						'uplifters-site-builder-blocks'
					) }
				/>
				<div className="uplifters-site-builder-blocks-home-tasks">
					{ all.slice( 0, 8 ).map( ( task ) => (
						<button
							key={ task.id }
							type="button"
							className="uplifters-site-builder-blocks-home-task"
							onClick={ () => runItem( task, navigate ) }
						>
							<span aria-hidden="true">
								<Dashicon icon={ task.icon } />
							</span>
							<strong>{ task.label }</strong>
							<small>{ task.help }</small>
						</button>
					) ) }
				</div>
			</section>

			<section
				className="uplifters-site-builder-blocks-home-section"
				aria-labelledby="uplifters-site-builder-blocks-home-your-apps"
			>
				<SectionTitle
					id="uplifters-site-builder-blocks-home-your-apps"
					title={ __( 'Your apps', 'uplifters-site-builder-blocks' ) }
					action={ {
						label: __(
							'All apps',
							'uplifters-site-builder-blocks'
						),
						onClick: () => navigate( { screen: 'apps' } ),
					} }
				/>
				<AppsGrid data={ data } compact />
			</section>
		</div>
	);
}

/**
 * A live look at the site's home page, scaled down, with the apps behind it.
 *
 * @param {Object} props
 * @param {Object} props.data Dashboard data.
 */
function SitePreview( { data } ) {
	const boxRef = useRef( null );
	const inView = useInView( boxRef );
	const [ load, setLoad ] = useState( false );
	const [ ready, setReady ] = useState( false );

	// The site loads only once the card is seen, so Home stays quick.
	useEffect( () => {
		if ( inView ) {
			setLoad( true );
		}
	}, [ inView ] );

	// The site is drawn 1440 pixels wide and scaled down to the card.
	useEffect( () => {
		const box = boxRef.current;

		if ( ! box || ! ( 'ResizeObserver' in window ) ) {
			return undefined;
		}

		const observer = new window.ResizeObserver( ( [ entry ] ) => {
			box.style.setProperty(
				'--uplifters-site-builder-blocks-site-scale',
				String( entry.contentRect.width / 1440 )
			);
		} );

		observer.observe( box );

		return () => observer.disconnect();
	}, [] );

	return (
		<section
			className="uplifters-site-builder-blocks-home-card uplifters-site-builder-blocks-home-site"
			aria-labelledby="uplifters-site-builder-blocks-home-site-title"
		>
			<div className="uplifters-site-builder-blocks-home-card-head">
				<h2 id="uplifters-site-builder-blocks-home-site-title">
					{ __( 'Your site', 'uplifters-site-builder-blocks' ) }
				</h2>
				<a
					href={ data.urls.site }
					target="_blank"
					rel="noopener noreferrer"
				>
					{ data.urls.site
						?.replace( /^https?:\/\//, '' )
						.replace( /\/$/, '' ) }
					<Dashicon icon="external" />
				</a>
			</div>
			<a
				ref={ boxRef }
				className={ cn(
					'uplifters-site-builder-blocks-home-site-frame',
					ready && 'is-ready'
				) }
				href={ data.urls.site }
				target="_blank"
				rel="noopener noreferrer"
				aria-label={ __(
					'Open your site in a new tab',
					'uplifters-site-builder-blocks'
				) }
			>
				{ load ? (
					<iframe
						src={ data.urls.preview || data.urls.site }
						title={ __(
							'Your site',
							'uplifters-site-builder-blocks'
						) }
						tabIndex={ -1 }
						onLoad={ () => setReady( true ) }
					/>
				) : null }
				<span
					className="uplifters-site-builder-blocks-home-site-loading"
					aria-hidden="true"
				>
					<i />
					<i />
					<i />
				</span>
			</a>
			<div className="uplifters-site-builder-blocks-home-site-actions">
				<a
					className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary"
					href={ data.siteEditorUrl }
				>
					<Dashicon icon="edit-page" />
					{ __( 'Site Editor', 'uplifters-site-builder-blocks' ) }
				</a>
				<a
					className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary"
					href={ data.urls.pages }
				>
					<Dashicon icon="admin-page" />
					{ __( 'Pages', 'uplifters-site-builder-blocks' ) }
				</a>
				<a
					className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary"
					href={ data.urls.newPage }
				>
					<Dashicon icon="plus-alt2" />
					{ __( 'New page', 'uplifters-site-builder-blocks' ) }
				</a>
			</div>
		</section>
	);
}


/**
 * Next steps: the setup checklist as a score, with a button on what is
 * left. Build my site (which asks what you're building) and Set up my store
 * open in place.
 *
 * @param {Object} props
 * @param {Array}  props.steps Steps from PHP (SetupChecklist).
 */
function Health( { steps } ) {
	const done = steps.filter( ( step ) => step.done ).length;
	const percent = steps.length
		? Math.round( ( done / steps.length ) * 100 )
		: 100;
	const todo = steps.filter( ( step ) => ! step.done );
	const finished = steps.filter(
		( step ) => step.done && 'installed' !== step.id
	);
	const radius = 34;
	const circle = 2 * Math.PI * radius;

	return (
		<section
			className="uplifters-site-builder-blocks-home-card uplifters-site-builder-blocks-home-health"
			aria-labelledby="uplifters-site-builder-blocks-home-health-title"
		>
			<div className="uplifters-site-builder-blocks-home-health-head">
				<svg
					viewBox="0 0 80 80"
					className="uplifters-site-builder-blocks-home-ring"
					aria-hidden="true"
				>
					<circle cx="40" cy="40" r={ radius } />
					<motion.circle
						cx="40"
						cy="40"
						r={ radius }
						strokeDasharray={ circle }
						initial={ { strokeDashoffset: circle } }
						animate={ {
							strokeDashoffset: circle * ( 1 - percent / 100 ),
						} }
						transition={ { duration: 1.1, ease: EASE, delay: 0.2 } }
					/>
				</svg>
				<strong className="uplifters-site-builder-blocks-home-ring-value">
					{ percent }%
				</strong>
				<div>
					<h2 id="uplifters-site-builder-blocks-home-health-title">
						{ todo.length
							? __(
									'Next steps',
									'uplifters-site-builder-blocks'
								)
							: __( 'All set', 'uplifters-site-builder-blocks' ) }
					</h2>
					<p>
						{ todo.length
							? sprintf(
									/* translators: %d: steps left. */
									_n(
										'%d thing left to make your site complete.',
										'%d things left to make your site complete.',
										todo.length,
										'uplifters-site-builder-blocks'
									),
									todo.length
								)
							: __(
									'Everything a complete site needs is in place.',
									'uplifters-site-builder-blocks'
								) }
					</p>
				</div>
			</div>
			<ul className="uplifters-site-builder-blocks-home-health-list">
				{ todo.map( ( step ) => (
					<li key={ step.id } className="is-todo">
						<span aria-hidden="true" />
						<div>
							<strong>
								{ step.label }
								<span className="screen-reader-text">
									{ ' ' }
									{ __(
										'(to do)',
										'uplifters-site-builder-blocks'
									) }
								</span>
							</strong>
							{ step.help ? <small>{ step.help }</small> : null }
						</div>
						{ step.url ? <StepButton step={ step } /> : null }
					</li>
				) ) }
				{ /* What is done is one line: the ring already shows the progress. */ }
				{ finished.length ? (
					<li className="is-done">
						<span aria-hidden="true">
							<Dashicon icon="yes" />
						</span>
						<div>
							<strong>
								{ sprintf(
									/* translators: %d: steps done. */
									_n(
										'%d done',
										'%d done',
										finished.length,
										'uplifters-site-builder-blocks'
									),
									finished.length
								) }
							</strong>
							<small>
								{ finished
									.map( ( step ) => step.label )
									.join( ' · ' ) }
							</small>
						</div>
					</li>
				) : null }
			</ul>
		</section>
	);
}

/**
 * A next step's button: the two setups open over the dashboard, the rest
 * go where the step is done.
 *
 * @param {Object} props
 * @param {Object} props.step Step from PHP (SetupChecklist).
 */
function StepButton( { step } ) {
	const run = { 'site-setup': openSiteSetup, 'store-setup': openStoreSetup }[
		step.id
	];
	// The steps that build or teach lead; the rest are small fixes.
	const primary = Boolean( run ) || 'learn-editor' === step.id;
	const className = cn(
		'uplifters-site-builder-blocks-btn',
		primary
			? 'uplifters-site-builder-blocks-btn-primary'
			: 'uplifters-site-builder-blocks-btn-secondary'
	);

	if ( run ) {
		return (
			<button type="button" className={ className } onClick={ run }>
				{ step.action }
			</button>
		);
	}

	return (
		<a className={ className } href={ step.url }>
			{ 'learn-editor' === step.id
				? step.action
				: __( 'Fix', 'uplifters-site-builder-blocks' ) }
		</a>
	);
}
