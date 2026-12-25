import apiFetch from '@wordpress/api-fetch';
import { createPortal, useEffect, useMemo, useRef, useState } from '@wordpress/element';
import { __, _n, sprintf } from '@wordpress/i18n';
import { AnimatePresence, motion } from 'motion/react';

import { cn, confirmed, Dashicon, EASE, reloadDashboard, toldBeforeLoad } from '../../dashboard-header';
import {
	LaunchPanel,
	launchStore,
	LivePreview,
	withLook,
} from './store-setup-looks';
import {
	cleanChannel,
	EXAMPLE_NUMBER,
} from '../../../../execution-patch/site-builder/dev/api-requests/content-queries/contact-channels';

/*
 * "Set up my store": The store module's Store Setup (store-setup.php) as a
 * guided, full-screen flow over the dashboard.
 *
 * StoreSetupCard is the way in, on Home and at the top of Apps → Store
 * Builder: before setup a call to action; after it, when it ran, how many
 * demo products are left, and Change, Remove demo products and Undo. The
 * flow itself runs once, in StoreSetupHost, however many cards there are;
 * openStoreSetup() opens it from anywhere, and a link with ?store-setup=open
 * opens it at once (the setup checklist's step).
 *
 * The flow: what it does and doesn't touch → what you sell (the home page's
 * words and the demo products follow it) → the look (header, footer, chat
 * button, phone bar) → the pages, each with where it stands now → how
 * customers reach you → demo products → a summary → building, one request
 * per step with each ticked off as it finishes → done, with the store's
 * links and Undo. Nothing changes until "Build my store", and a page or
 * template the merchant edited stays theirs unless they tick it.
 *
 * Styled by store-setup.css, in the store module's colours.
 */

const ROUTE = '/uplifters-site-builder-blocks/v1/store-setup';

const CHANNEL_FIELDS = [
	{ key: 'whatsapp', label: __('WhatsApp number', 'uplifters-site-builder-blocks'), placeholder: EXAMPLE_NUMBER, icon: 'whatsapp' },
	{ key: 'messenger', label: __('Facebook Page username (Messenger)', 'uplifters-site-builder-blocks'), placeholder: 'yourpage', icon: 'facebook' },
	{ key: 'instagram', label: __('Instagram username', 'uplifters-site-builder-blocks'), placeholder: 'yourshop', icon: 'instagram' },
	{ key: 'phone', label: __('Phone number', 'uplifters-site-builder-blocks'), placeholder: EXAMPLE_NUMBER, icon: 'phone' },
	{ key: 'email', label: __('Email address', 'uplifters-site-builder-blocks'), placeholder: 'hello@example.com', icon: 'email' },
];

// Colors comes after Pages, so it shows the home layout chosen there.
const STEPS = ['welcome', 'kind', 'look', 'pages', 'colors', 'contact', 'products', 'review'];

/** What each item's status means, for its badge. */
const STATUS = {
	default: { label: __('Replaces the default', 'uplifters-site-builder-blocks'), tone: 'info' },
	custom: { label: __('You edited this', 'uplifters-site-builder-blocks'), tone: 'warn' },
	ours: { label: __('Set up before', 'uplifters-site-builder-blocks'), tone: 'ok' },
	new: { label: __('New page', 'uplifters-site-builder-blocks'), tone: 'info' },
	done: { label: __('Already there', 'uplifters-site-builder-blocks'), tone: 'ok' },
	unavailable: { label: __('Needs a block theme', 'uplifters-site-builder-blocks'), tone: 'off' },
};

/**
 * The way in: a call to action before setup, the state and actions after.
 *
 * @param {Object}  props
 * @param {Object}  props.setup       Store Setup's state from PHP: { available, applied, demo }.
 * @param {string}  props.className   Extra class.
 * @param {boolean} props.whenApplied Draw it only once the store is set up (Start here, under its paths).
 */
export function StoreSetupCard( { setup = {}, className = '', whenApplied = false } ) {
	const [ demo, setDemo ] = useState( Number( setup.demo ) || 0 );
	const [ busy, setBusy ] = useState( '' );
	const [ notice, setNotice ] = useState( () => toldBeforeLoad( 'store-setup' ) );

	if ( ! setup.available ) {
		return null;
	}

	const applied = Number( setup.applied ) > 0;

	// Just undone, the card stays to say so; it goes with the next visit.
	if ( whenApplied && ! applied && ! notice ) {
		return null;
	}

	const removeDemo = async () => {
		if (!confirmed(__('Remove the demo products? Products you changed are kept.', 'uplifters-site-builder-blocks'))) {
			return;
		}

		setBusy('demo');
		try {
			const result = await apiFetch({ path: `${ROUTE}/demo/remove`, method: 'POST' });
			setDemo(0);
			setNotice(resultNotice(result.removed, result.kept));
		} catch (error) {
			setNotice(error?.message || __('Something went wrong. Please try again.', 'uplifters-site-builder-blocks'));
		}
		setBusy('');
	};

	const launch = async () => {
		if (!confirmed(__('Open the store to everyone? Visitors can browse and buy from now on.', 'uplifters-site-builder-blocks'))) {
			return;
		}

		setBusy('launch');
		try {
			if (await launchStore()) {
				reloadDashboard({ say: { 'store-setup': __('Your store is open to everyone.', 'uplifters-site-builder-blocks') } });
				return;
			}
			setNotice(__('The store could not be opened. Please try again.', 'uplifters-site-builder-blocks'));
		} catch (error) {
			setNotice(error?.message || __('Something went wrong. Please try again.', 'uplifters-site-builder-blocks'));
		}
		setBusy('');
	};

	const undo = async () => {
		if (!confirmed(__('Undo the store setup? Your templates and pages go back to how they were, the pages it made go to the Trash and the demo products are removed. Anything you changed since is kept.', 'uplifters-site-builder-blocks'))) {
			return;
		}

		setBusy('undo');
		try {
			const result = await apiFetch({ path: `${ROUTE}/undo`, method: 'POST' });
			reloadDashboard({ say: { 'store-setup': undoNotice(result) } });
			return;
		} catch (error) {
			setNotice(error?.message || __('Something went wrong. Please try again.', 'uplifters-site-builder-blocks'));
		}
		setBusy('');
	};

	return (
		<section className={cn('uplifters-site-builder-blocks-store-setup-card', 'uplifters-site-builder-blocks-product-store-builder', applied && 'is-applied', className)} aria-labelledby="uplifters-site-builder-blocks-store-setup-card-title">
			<div className="uplifters-site-builder-blocks-store-setup-card-art" aria-hidden="true">
				<StoreArt />
			</div>
			<div className="uplifters-site-builder-blocks-store-setup-card-body">
				<p className="uplifters-site-builder-blocks-store-setup-eyebrow">{__('Store Setup', 'uplifters-site-builder-blocks')}</p>
				<h2 id="uplifters-site-builder-blocks-store-setup-card-title">
					{applied ? __('Your store is set up.', 'uplifters-site-builder-blocks') : __('Your whole store, ready in a few clicks.', 'uplifters-site-builder-blocks')}
				</h2>
				<p>
					{applied
						? sprintf(
								/* translators: %s: date. */
								__(
									'Set up on %s. Change its look or pages any time, or put everything back as it was.',
									'uplifters-site-builder-blocks'
								),
								new Date(
									setup.applied * 1000
								).toLocaleDateString()
							)
						: __(
								'Header, footer, home, shop, product, cart and account pages, built from store blocks, with demo products if you like. Nothing changes until you say so, and one click undoes it all.',
								'uplifters-site-builder-blocks'
							) }
				</p>
				<div className="uplifters-site-builder-blocks-store-setup-card-actions">
					<button
						type="button"
						className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-store-setup-primary"
						onClick={ openStoreSetup }
					>
						{ applied
							? __(
									'Change the setup',
									'uplifters-site-builder-blocks'
								)
							: __(
									'Set up my store',
									'uplifters-site-builder-blocks'
								) }
					</button>
					{applied && setup.comingSoon ? (
						<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" onClick={launch} disabled={'' !== busy}>
							<Dashicon icon="megaphone" />
							{__('Launch my store', 'uplifters-site-builder-blocks')}
						</button>
					) : null}
					{demo > 0 ? (
						<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" onClick={removeDemo} disabled={'' !== busy}>
							{sprintf(
								/* translators: %d: number of demo products. */
								_n('Remove %d demo product', 'Remove %d demo products', demo, 'uplifters-site-builder-blocks'),
								demo
							)}
						</button>
					) : null}
					{applied ? (
						<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-store-setup-link" onClick={undo} disabled={'' !== busy}>
							{__('Undo setup', 'uplifters-site-builder-blocks')}
						</button>
					) : null}
				</div>
				{notice ? <p className="uplifters-site-builder-blocks-store-setup-notice" role="status">{notice}</p> : null}
			</div>
		</section>
	);
}

/** Asks StoreSetupHost to open the flow. */
const OPEN_EVENT = 'uplifters-site-builder-blocks-store-setup-open';

/**
 * Opens the flow, from a card, Home's tasks or the search.
 */
export function openStoreSetup() {
	window.dispatchEvent( new window.CustomEvent( OPEN_EVENT ) );
}

/**
 * Where the flow runs: drawn once by the dashboard, so however many cards
 * there are (Home, the store module) the flow opens once. A link with
 * ?store-setup=open opens it at once (the setup checklist's step).
 *
 * @param {Object}  props
 * @param {boolean} props.available Whether this person may run it.
 */
export function StoreSetupHost( { available = false } ) {
	const [ open, setOpen ] = useState( () => {
		try {
			return (
				available &&
				'open' ===
					new URLSearchParams( window.location.search ).get(
						'store-setup'
					)
			);
		} catch {
			return false;
		}
	} );

	useEffect( () => {
		const onOpen = () => setOpen( true );

		window.addEventListener( OPEN_EVENT, onOpen );

		return () => window.removeEventListener( OPEN_EVENT, onOpen );
	}, [] );

	if ( ! available || ! open ) {
		return null;
	}

	return createPortal(
		<StoreSetupWizard
			onClose={ ( ran ) => ( ran ? reloadDashboard() : setOpen( false ) ) }
		/>,
		document.body
	);
}

function resultNotice(removed, kept = []) {
	const parts = [
		sprintf(
			/* translators: %d: number of demo products removed. */
			_n('%d demo product removed.', '%d demo products removed.', removed, 'uplifters-site-builder-blocks'),
			removed
		),
	];

	if (kept.length) {
		/* translators: %s: product names. */
		parts.push(sprintf(__('Kept, since you changed them: %s.', 'uplifters-site-builder-blocks'), kept.join(', ')));
	}

	return parts.join(' ');
}

function undoNotice(result = {}) {
	const parts = [__('The store setup is undone.', 'uplifters-site-builder-blocks')];

	if (Array.isArray(result.kept) && result.kept.length) {
		/* translators: %s: names of templates, pages or products. */
		parts.push(sprintf(__('Kept, since you changed them after setup: %s.', 'uplifters-site-builder-blocks'), result.kept.join(', ')));
	}

	return parts.join(' ');
}

/**
 * The flow, over the whole screen.
 *
 * @param {Object}   props
 * @param {Function} props.onClose Called on close, with whether any of it ran.
 */
function StoreSetupWizard( { onClose } ) {
	const dialogRef = useRef( null );
	const stageRef = useRef( null );
	const [ plan, setPlan ] = useState( null );
	const [ error, setError ] = useState( '' );
	const [ step, setStep ] = useState( 0 );
	const [ choices, setChoices ] = useState( null );
	const [ phase, setPhase ] = useState( 'choose' ); // choose | building | done
	const [ progress, setProgress ] = useState( [] );
	const [ runError, setRunError ] = useState( '' );

	// Load the plan, and the choices it starts with.
	useEffect(() => {
		let active = true;

		apiFetch({ path: ROUTE })
			.then((data) => {
				if (!active) { return; }
				const previous = data.choices || {};
				const items = {};

				Object.entries(data.items || {}).forEach(([id, item]) => {
					items[id] = Boolean(item.checked);
				});

				setPlan(data);
				setChoices({
					kind: (data.kinds || []).some((item) => item.id === previous.kind) ? previous.kind : 'home',
					header: previous.header || data.headers?.[0]?.id || '',
					footer: previous.footer || data.footers?.[0]?.id || '',
					layout: data.layouts?.[previous.layout] ? previous.layout : 'classic',
					palette: data.palettes?.[previous.palette] ? previous.palette : 'midnight',
					chat: undefined === previous.chat ? true : Boolean(previous.chat),
					bottomNav: undefined === previous.bottomNav ? true : Boolean(previous.bottomNav),
					home: true,
					front: Boolean(data.front?.checked),
					items,
					channels: { ...data.channels },
					demo: Boolean(data.demo?.available && data.demo?.checked && !data.demo?.present),
				});
			})
			.catch((caught) => active && setError(caught?.message || __('The setup could not load. Please try again.', 'uplifters-site-builder-blocks')));

		return () => {
			active = false;
		};
	}, []);

	// The rest of the page is out of reach while the flow is open; Escape closes it before building.
	useEffect(() => {
		const others = [...document.body.children].filter((element) => element !== dialogRef.current?.parentElement && element.tagName !== 'SCRIPT');
		others.forEach((element) => element.setAttribute('inert', ''));
		document.documentElement.classList.add('uplifters-site-builder-blocks-store-setup-open');

		const onKey = (event) => {
			if ('Escape' === event.key && 'building' !== phase) {
				close();
			}
		};

		document.addEventListener('keydown', onKey);
		dialogRef.current?.focus();

		return () => {
			others.forEach((element) => element.removeAttribute('inert'));
			document.documentElement.classList.remove('uplifters-site-builder-blocks-store-setup-open');
			document.removeEventListener('keydown', onKey);
		};
	}, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

	// Each step, and the build, starts at the top of the stage.
	useEffect(() => {
		if (stageRef.current) {
			stageRef.current.scrollTop = 0;
		}
	}, [step, phase]);

	const close = () => onClose('choose' !== phase);

	const set =(patch) => setChoices((now) => ({ ...now, ...patch }));
	const setItem = (id, on) => setChoices((now) => ({ ...now, items: { ...now.items, [id]: on } }));
	const setChannel = (key, value) => setChoices((now) => ({ ...now, channels: { ...now.channels, [key]: value } }));

	// The steps the build runs, from the choices.
	const runSteps = useMemo(() => {
		if (!plan || !choices) { return []; }

		const list = [];
		const channelsChanged = CHANNEL_FIELDS.some(({ key }) => (choices.channels[key] || '') !== (plan.channels[key] || ''));
		const itemOn = (id) => choices.items[id] && 'unavailable' !== plan.items[id]?.status && 'done' !== plan.items[id]?.status;

		if (channelsChanged) { list.push({ id: 'contact', label: __('Contact channels', 'uplifters-site-builder-blocks') }); }
		// Midnight is the store patterns' own colors, so it leaves the brand colors as they are.
		if ('midnight' !== choices.palette) { list.push({ id: 'colors', label: __('Brand colors', 'uplifters-site-builder-blocks') }); }
		['product', 'shop', 'cart', 'checkout', 'account', 'thanks', 'wishlist', 'tracking', 'about-page', 'contact-page', 'faq-page', 'shipping-page'].forEach((id) => {
			if (itemOn(id)) { list.push({ id, label: plan.items[id].label }); }
		});
		if (choices.home) { list.push({ id: 'home', label: __('Home page', 'uplifters-site-builder-blocks') }); }
		if (choices.demo) {
			for (let chunk = 0; chunk < (plan.demo.kinds?.[choices.kind]?.chunks || 0); chunk++) {
				list.push({ id: `demo-${chunk}`, label: __('Demo products', 'uplifters-site-builder-blocks') });
			}
		}
		// After the pages and products, so the menu and the footer's links find them.
		if (plan.blockTheme) {
			list.push({ id: 'header', label: __('Header and store menu', 'uplifters-site-builder-blocks') });
			list.push({ id: 'footer', label: __('Footer', 'uplifters-site-builder-blocks') });
		}
		list.push({ id: 'finish', label: __('Finishing up', 'uplifters-site-builder-blocks') });

		return list;
	}, [plan, choices]);

	const sendChoices = () => ({
		kind: choices.kind,
		header: choices.header,
		footer: choices.footer,
		layout: choices.layout,
		palette: choices.palette,
		chat: choices.chat,
		bottomNav: choices.bottomNav,
		front: choices.home && choices.front,
		replace: Object.keys(choices.items).filter((id) => choices.items[id] && 'custom' === plan.items[id]?.status),
		channels: choices.channels,
	});

	const build = async () => {
		setPhase('building');
		setRunError('');
		setProgress([]);

		const body = sendChoices();

		for (const item of runSteps) {
			setProgress((now) => [...now, { ...item, state: 'running', message: '' }]);

			try {
				const result = await apiFetch({ path: `${ROUTE}/run`, method: 'POST', data: { step: item.id, choices: body } });
				setProgress((now) => now.map((row) => (row.id === item.id ? { ...row, state: 'done', message: result.done || '' } : row)));
			} catch (caught) {
				setProgress((now) => now.map((row) => (row.id === item.id ? { ...row, state: 'failed' } : row)));
				setRunError(caught?.message || __('A step failed. What was built so far is kept and can be undone.', 'uplifters-site-builder-blocks'));
				return;
			}
		}

		setPhase('done');
	};

	const stepId = STEPS[step];
	const last = step === STEPS.length - 1;
	const channelIssues = choices
		? CHANNEL_FIELDS.filter(
				( { key } ) =>
					( choices.channels[ key ] || '' ).trim() &&
					! cleanChannel( key, choices.channels[ key ] )
			)
		: [];
	const motionProps = {
		initial: { opacity: 0, x: 24 },
		animate: { opacity: 1, x: 0 },
		exit: { opacity: 0, x: -24 },
		transition: { duration: 0.3, ease: EASE },
	};

	return (
		<div className="uplifters-site-builder-blocks-store-setup-backdrop uplifters-site-builder-blocks-product-store-builder">
			<div ref={dialogRef} className="uplifters-site-builder-blocks-store-setup" role="dialog" aria-modal="true" aria-labelledby="uplifters-site-builder-blocks-store-setup-title" tabIndex={-1}>
				<header className="uplifters-site-builder-blocks-store-setup-top">
					<div>
						<p className="uplifters-site-builder-blocks-store-setup-eyebrow">{__('Set up my store', 'uplifters-site-builder-blocks')}</p>
						{'choose' === phase && plan ? (
							<ol className="uplifters-site-builder-blocks-store-setup-dots" aria-label={__('Steps', 'uplifters-site-builder-blocks')}>
								{STEPS.map((id, index) => (
									<li key={id} className={cn(index === step && 'is-current', index < step && 'is-done')} aria-current={index === step ? 'step' : undefined}>
										<span className="screen-reader-text">{stepTitle(id)}</span>
									</li>
								))}
							</ol>
						) : null}
					</div>
					{'building' !== phase ? (
						<button type="button" className="uplifters-site-builder-blocks-store-setup-close" onClick={close} aria-label={__('Close', 'uplifters-site-builder-blocks')}>
							<Dashicon icon="no-alt" />
						</button>
					) : null}
				</header>

				<div ref={stageRef} className="uplifters-site-builder-blocks-store-setup-stage">
					{error ? <p className="uplifters-site-builder-blocks-store-setup-error" role="alert">{error}</p> : null}
					{!plan && !error ? <p className="uplifters-site-builder-blocks-store-setup-loading">{__('Looking at your site…', 'uplifters-site-builder-blocks')}</p> : null}

					{plan && choices && 'choose' === phase ? (
						<AnimatePresence mode="wait">
							<motion.div key={stepId} className="uplifters-site-builder-blocks-store-setup-step" {...motionProps}>
								{'welcome' === stepId ? <Welcome plan={plan} /> : null}
								{'kind' === stepId ? <Kind plan={plan} choices={choices} set={set} /> : null}
								{'look' === stepId ? <Look plan={plan} choices={choices} set={set} /> : null}
								{'colors' === stepId ? <Colors plan={plan} choices={choices} set={set} /> : null}
								{'pages' === stepId ? <Pages plan={plan} choices={choices} setItem={setItem} set={set} /> : null}
								{'contact' === stepId ? <Contact choices={choices} setChannel={setChannel} set={set} issues={channelIssues} /> : null}
								{'products' === stepId ? <Products plan={plan} choices={choices} set={set} /> : null}
								{'review' === stepId ? <Review plan={plan} choices={choices} steps={runSteps} /> : null}
							</motion.div>
						</AnimatePresence>
					) : null }

					{ 'building' === phase || 'done' === phase ? (
						<Building
							progress={ progress }
							total={ runSteps.length }
							error={ runError }
							done={ 'done' === phase }
							plan={ plan }
						/>
					) : null }
				</div>

				<footer className="uplifters-site-builder-blocks-store-setup-bottom">
					{plan && choices && 'choose' === phase ? (
						<>
							<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" onClick={() => (step ? setStep(step - 1) : close())}>
								{step ? __('Back', 'uplifters-site-builder-blocks') : __('Not now', 'uplifters-site-builder-blocks')}
							</button>
							{last ? (
								<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-store-setup-primary" onClick={build}>
									{__('Build my store', 'uplifters-site-builder-blocks')}
								</button>
							) : (
								<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-store-setup-primary" onClick={() => setStep(step + 1)} disabled={'contact' === stepId && channelIssues.length > 0}>
									{0 === step ? __('Let\'s start', 'uplifters-site-builder-blocks') : __('Next', 'uplifters-site-builder-blocks')}
								</button>
							)}
						</>
					) : null}
					{'done' === phase || runError ? (
						<>
							<span />
							<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-store-setup-primary" onClick={close}>
								{__('Back to the dashboard', 'uplifters-site-builder-blocks')}
							</button>
						</>
					) : null}
				</footer>
			</div>
		</div>
	);
}

function stepTitle(id) {
	return {
		welcome: __('Start', 'uplifters-site-builder-blocks'),
		kind: __('What you sell', 'uplifters-site-builder-blocks'),
		look: __('Look', 'uplifters-site-builder-blocks'),
		colors: __('Colors', 'uplifters-site-builder-blocks'),
		pages: __('Pages', 'uplifters-site-builder-blocks'),
		contact: __('Contact', 'uplifters-site-builder-blocks'),
		products: __('Products', 'uplifters-site-builder-blocks'),
		review: __('Review', 'uplifters-site-builder-blocks'),
	}[id];
}

function StepHead({ title, children }) {
	return (
		<div className="uplifters-site-builder-blocks-store-setup-head">
			<h2 id="uplifters-site-builder-blocks-store-setup-title">{title}</h2>
			{children ? <p>{children}</p> : null}
		</div>
	);
}

function Welcome({ plan }) {
	return (
		<>
			<StepHead title={__('Let\'s build your store.', 'uplifters-site-builder-blocks')}>
				{__('Tell us what you sell, pick a look, choose which pages to set up and add demo products if you like. It takes about two minutes, and you see everything before it changes.', 'uplifters-site-builder-blocks')}
			</StepHead>
			<div className="uplifters-site-builder-blocks-store-setup-promises">
				<PromiseCard icon="performance" title={__('Fast', 'uplifters-site-builder-blocks')}>
					{__('A complete store: header, footer, home, shop, product, cart, account and order pages.', 'uplifters-site-builder-blocks')}
				</PromiseCard>
				<PromiseCard icon="shield" title={__('Risk free', 'uplifters-site-builder-blocks')}>
					{__('Everything it replaces is kept. One click on Undo puts your site back as it was.', 'uplifters-site-builder-blocks')}
				</PromiseCard>
				<PromiseCard icon="admin-customizer" title={__('Yours to change', 'uplifters-site-builder-blocks')}>
					{__('Every part is a block you can edit, move or remove in the Site Editor.', 'uplifters-site-builder-blocks')}
				</PromiseCard>
			</div>
			<ul className="uplifters-site-builder-blocks-store-setup-facts">
				<li><Dashicon icon="yes-alt" />{__('Never touches your products, your payment methods or your theme\'s files.', 'uplifters-site-builder-blocks')}</li>
				<li><Dashicon icon="yes-alt" />{__('Pages and templates you edited stay as they are unless you tick them.', 'uplifters-site-builder-blocks')}</li>
				{plan.comingSoon ? <li><Dashicon icon="hidden" />{__('Your store is in "Coming soon" mode: only you see it until you launch.', 'uplifters-site-builder-blocks')}</li> : null}
				{!plan.blockTheme ? (
					<li className="is-warn">
						<Dashicon icon="warning" />
						<span>
							{sprintf(
								/* translators: %s: theme name. */
								__('%s is a classic theme, so the header, footer and store templates can\'t be set up. Pages and demo products still can.', 'uplifters-site-builder-blocks'),
								plan.theme
							)}{' '}
							<a href={plan.urls.blockThemes}>{__('Get a block theme', 'uplifters-site-builder-blocks')}</a>
						</span>
					</li>
				) : null}
			</ul>
		</>
	);
}

function PromiseCard({ icon, title, children }) {
	return (
		<div className="uplifters-site-builder-blocks-store-setup-promise">
			<span className="uplifters-site-builder-blocks-store-setup-promise-icon" aria-hidden="true"><Dashicon icon={icon} /></span>
			<strong>{title}</strong>
			<p>{children}</p>
		</div>
	);
}

/**
 * What the store sells: the home page opens in its words, and the demo
 * products are of its kind.
 *
 * @param {Object}   props
 * @param {Object}   props.plan    Plan from PHP.
 * @param {Object}   props.choices Choices.
 * @param {Function} props.set     Changes choices.
 */
function Kind({ plan, choices, set }) {
	const kinds = plan.kinds || [];
	const chosen = kinds.find((item) => item.id === choices.kind) || kinds[0];

	return (
		<>
			<StepHead title={__('What do you sell?', 'uplifters-site-builder-blocks')}>
				{__('Your home page opens with words for it, and the demo products are of the same kind. Every word is yours to change.', 'uplifters-site-builder-blocks')}
			</StepHead>
			<fieldset className="uplifters-site-builder-blocks-store-setup-kinds">
				<legend className="screen-reader-text">{__('What you sell', 'uplifters-site-builder-blocks')}</legend>
				{kinds.map((item) => (
					<label key={item.id} className={cn('uplifters-site-builder-blocks-store-setup-kind', choices.kind === item.id && 'is-chosen')}>
						<input type="radio" name="uplifters-site-builder-blocks-store-setup-kind" value={item.id} checked={choices.kind === item.id} onChange={() => set({ kind: item.id })} />
						<span className="uplifters-site-builder-blocks-store-setup-kind-icon" aria-hidden="true"><Dashicon icon={item.icon} /></span>
						<strong>{item.label}</strong>
						<span>{item.help}</span>
					</label>
				))}
			</fieldset>
			{chosen ? (
				<blockquote className="uplifters-site-builder-blocks-store-setup-sample">
					<strong>{chosen.hero}</strong>
					<span>{chosen.heroLine}</span>
					{chosen.extras?.length ? (
						<small>
							{sprintf(
								/* translators: %s: section names, e.g. "Size guide". */
								__('Also on your home page: %s', 'uplifters-site-builder-blocks'),
								chosen.extras.join(', ')
							)}
						</small>
					) : null}
				</blockquote>
			) : null}
		</>
	);
}

function Look({ plan, choices, set }) {
	return (
		<>
			<StepHead title={__('Choose a look.', 'uplifters-site-builder-blocks')}>
				{plan.blockTheme
					? __('Your header and footer, on every page. You can change any part of them later.', 'uplifters-site-builder-blocks')
					: __('Your theme keeps its own header and footer, so this step only sets the extras below.', 'uplifters-site-builder-blocks')}
			</StepHead>
			{plan.blockTheme ? (
				<>
					<Picker legend={__('Header', 'uplifters-site-builder-blocks')} name="header" options={plan.headers} value={choices.header} onChange={(value) => set({ header: value })} preview={(id) => withLook(plan.previews?.part?.[id], choices)} page={240} Art={HeaderArt} />
					<Picker legend={__('Footer', 'uplifters-site-builder-blocks')} name="footer" options={plan.footers} value={choices.footer} onChange={(value) => set({ footer: value })} preview={(id) => withLook(plan.previews?.part?.[id], choices)} page={480} Art={FooterArt} />
					<div className="uplifters-site-builder-blocks-store-setup-toggles">
						<Toggle checked={choices.bottomNav} onChange={(value) => set({ bottomNav: value })} title={__('App-style bar on phones', 'uplifters-site-builder-blocks')}>
							{__('Home, shop, search, cart and account at the thumb\'s reach (Mobile Bottom Navigation).', 'uplifters-site-builder-blocks')}
						</Toggle>
					</div>
				</>
			) : null}
		</>
	);
}

/**
 * A row of choices, each with a picture of it: the real thing drawn by the
 * site (LivePreview) when there is a preview, else a sketch (Art).
 *
 * @param {Object}   props
 * @param {string}   props.legend   The row's name.
 * @param {string}   props.name     Radio group name.
 * @param {Array}    props.options  [ { id, title, description } ].
 * @param {string}   props.value    Chosen id.
 * @param {Function} props.onChange Gets the chosen id.
 * @param {Function} props.preview  id => preview address, or none.
 * @param {number}   props.page     How much of a preview's page to show.
 * @param {Function} props.Art      Sketch component, given { id }.
 */
function Picker({ legend, name, options, value, onChange, preview = null, page = 600, Art = null }) {
	return (
		<fieldset className="uplifters-site-builder-blocks-store-setup-picker">
			<legend>{legend}</legend>
			<div className="uplifters-site-builder-blocks-store-setup-options">
				{options.map((option) => {
					const url = preview ? preview(option.id) : '';

					return (
						<label key={option.id} className={cn('uplifters-site-builder-blocks-store-setup-option', value === option.id && 'is-chosen')}>
							<input type="radio" name={`uplifters-site-builder-blocks-store-setup-${name}`} value={option.id} checked={value === option.id} onChange={() => onChange(option.id)} />
							<span className="uplifters-site-builder-blocks-store-setup-option-art" aria-hidden="true">
								{url ? <LivePreview url={url} title={option.title} page={page} /> : null}
								{!url && Art ? <Art id={option.id} /> : null}
							</span>
							<strong>{option.title}</strong>
							<span>{option.description}</span>
							{url ? (
								<a className="uplifters-site-builder-blocks-store-setup-open" href={url} target="_blank" rel="noopener noreferrer" onClick={(event) => event.stopPropagation()}>
									{__('Open the preview', 'uplifters-site-builder-blocks')}
									<Dashicon icon="external" />
								</a>
							) : null}
						</label>
					);
				})}
			</div>
		</fieldset>
	);
}

/**
 * The color style: the banners, the footer and the brand colors, with the
 * home page drawn in the chosen one.
 *
 * @param {Object}   props         Props.
 * @param {Object}   props.plan    The setup's plan, from PHP.
 * @param {Object}   props.choices The choices so far.
 * @param {Function} props.set     Changes some of the choices.
 */
function Colors({ plan, choices, set }) {
	const palettes = Object.entries(plan.palettes || {});
	const layout = plan.layouts?.[choices.layout];

	return (
		<>
			<StepHead title={__('Pick your colors.', 'uplifters-site-builder-blocks')}>
				{__('For the banners, the footer and the brand colors every block\'s color picker offers first. Midnight keeps the store\'s own colors and your brand colors as they are.', 'uplifters-site-builder-blocks')}
			</StepHead>
			<fieldset className="uplifters-site-builder-blocks-store-setup-palettes">
				<legend className="screen-reader-text">{__('Color style', 'uplifters-site-builder-blocks')}</legend>
				{palettes.map(([id, palette]) => (
					<label key={id} className={cn('uplifters-site-builder-blocks-store-setup-palette', choices.palette === id && 'is-chosen')}>
						<input type="radio" name="uplifters-site-builder-blocks-store-setup-palette" value={id} checked={choices.palette === id} onChange={() => set({ palette: id })} />
						<span className="uplifters-site-builder-blocks-store-setup-swatches" aria-hidden="true">
							{palette.colors.map((color, index) => <i key={`${id}-${index}`} style={{ background: color }} />)}
						</span>
						<strong>{palette.label}</strong>
					</label>
				))}
			</fieldset>
			{plan.previews?.layout?.[choices.layout] ? (
				<div className="uplifters-site-builder-blocks-store-setup-colors-preview">
					<p>
						{sprintf(
							/* translators: %s: home layout name, e.g. "Classic". */
							__('Your home page, %s layout:', 'uplifters-site-builder-blocks'),
							layout?.label || ''
						)}
					</p>
					<LivePreview url={withLook(plan.previews.layout[choices.layout], choices)} title={__('Home page preview', 'uplifters-site-builder-blocks')} page={1100} />
				</div>
			) : null}
		</>
	);
}

function Pages({ plan, choices, setItem, set }) {
	return (
		<>
			<StepHead
				title={ __(
					'Choose the pages.',
					'uplifters-site-builder-blocks'
				) }
			>
				{ __(
					'Each is built from store blocks. Untick any you want to keep as they are.',
					'uplifters-site-builder-blocks'
				) }
			</StepHead>
			<ul className="uplifters-site-builder-blocks-store-setup-items">
				<li className={cn('uplifters-site-builder-blocks-store-setup-item', choices.home && 'is-on')}>
					<Toggle checked={choices.home} onChange={(value) => set({ home: value })} title={__('Home page', 'uplifters-site-builder-blocks')} badge={{ label: STATUS.new.label, tone: 'info' }}>
						{plan.layouts?.[choices.layout]?.help || ''}
					</Toggle>
					{choices.home ? (
						<div className="uplifters-site-builder-blocks-store-setup-sub">
							<Picker
								legend={__('Layout', 'uplifters-site-builder-blocks')}
								name="layout"
								options={Object.entries(plan.layouts || {}).map(([id, layout]) => ({ id, title: layout.label, description: layout.help }))}
								value={choices.layout}
								onChange={(value) => set({ layout: value })}
								preview={(id) => withLook(plan.previews?.layout?.[id], choices)}
								page={1100}
							/>
							<Toggle checked={choices.front} onChange={(value) => set({ front: value })} title={__('Make it the front page', 'uplifters-site-builder-blocks')}>
								{plan.front.current
									? sprintf(
										/* translators: %s: page title. */
										__('Replaces "%s" as the page your site opens on. Undo puts it back.', 'uplifters-site-builder-blocks'),
										plan.front.current
									)
									: __('The page your site opens on.', 'uplifters-site-builder-blocks')}
							</Toggle>
						</div>
					) : null}
				</li>
				{Object.entries(plan.items).map(([id, item]) => {
					const status = STATUS[item.status] || STATUS.default;
					const disabled = 'unavailable' === item.status || 'done' === item.status;

					return (
						<li key={id} className={cn('uplifters-site-builder-blocks-store-setup-item', choices.items[id] && !disabled && 'is-on', disabled && 'is-disabled')}>
							<Toggle checked={choices.items[id] && !disabled} disabled={disabled} onChange={(value) => setItem(id, value)} title={item.label} badge={status}>
								{item.help}
								{'custom' === item.status ? (
									<em>{' '}{choices.items[id] ? __('It will be replaced; your version is kept for Undo.', 'uplifters-site-builder-blocks') : __('Kept as you made it. Tick to replace it (your version is kept for Undo).', 'uplifters-site-builder-blocks')}</em>
								) : null}
							</Toggle>
							{plan.previews?.page?.[id] && !disabled ? (
								<a className="uplifters-site-builder-blocks-store-setup-open" href={withLook(plan.previews.page[id], choices)} target="_blank" rel="noopener noreferrer">
									{__('Preview this page', 'uplifters-site-builder-blocks')}
									<Dashicon icon="external" />
								</a>
							) : null}
						</li>
					);
				})}
			</ul>
			<p className="uplifters-site-builder-blocks-store-setup-aside"><Dashicon icon="lock" />{__('The checkout form stays WooCommerce\'s own, so your payment methods keep working.', 'uplifters-site-builder-blocks')}</p>
		</>
	);
}

function Contact({ choices, setChannel, set, issues }) {
	return (
		<>
			<StepHead title={__('How do customers reach you?', 'uplifters-site-builder-blocks')}>
				{__('Fill in what you use; leave the rest empty. They go into your Contact channels, where you can add more later, and fill your footer\'s contact details and social icons.', 'uplifters-site-builder-blocks')}
			</StepHead>
			<div className="uplifters-site-builder-blocks-store-setup-fields">
				{CHANNEL_FIELDS.map((field) => {
					const value = choices.channels[field.key] || '';
					const bad = issues.some((issue) => issue.key === field.key);
					const id = `uplifters-site-builder-blocks-store-setup-${field.key}`;

					return (
						<div key={field.key} className={cn('uplifters-site-builder-blocks-store-setup-field', bad && 'is-invalid')}>
							<label htmlFor={id}><Dashicon icon={field.icon} />{field.label}</label>
							<input
								id={id}
								type={'email' === field.key ? 'email' : 'text'}
								value={value}
								placeholder={field.placeholder}
								aria-invalid={bad || undefined}
								aria-describedby={bad ? `${id}-error` : undefined}
								onChange={(event) => setChannel(field.key, event.target.value)}
							/>
							{bad ? (
								<p id={`${id}-error`} className="uplifters-site-builder-blocks-store-setup-field-error">
									{'whatsapp' === field.key || 'phone' === field.key
										? sprintf(
											/* translators: %s: an example phone number in international format. */
											__('Use international format: a + and the country code first, for example %s.', 'uplifters-site-builder-blocks'),
											EXAMPLE_NUMBER
										)
										: __('This doesn\'t look right yet.', 'uplifters-site-builder-blocks')}
								</p>
							) : null}
						</div>
					);
				})}
			</div>
			<div className="uplifters-site-builder-blocks-store-setup-toggles">
				<Toggle checked={choices.chat} onChange={(value) => set({ chat: value })} title={__('Floating chat button', 'uplifters-site-builder-blocks')}>
					{__('A button in the corner of every page that opens these channels (Chat Buttons).', 'uplifters-site-builder-blocks')}
				</Toggle>
			</div>
		</>
	);
}

function Products({ plan, choices, set }) {
	const demo = plan.demo.kinds?.[choices.kind] || { count: 0, items: [] };
	const items = Array.isArray(demo.items) ? demo.items : [];
	const kind = (plan.kinds || []).find((item) => item.id === choices.kind);

	return (
		<>
			<StepHead title={__('Start with demo products?', 'uplifters-site-builder-blocks')}>
				{__('See every block at work before you add your own: categories, prices, sales, sizes and stock. Remove them in one click when you are ready.', 'uplifters-site-builder-blocks')}
			</StepHead>
			{plan.demo.present ? (
				<p className="uplifters-site-builder-blocks-store-setup-aside"><Dashicon icon="yes-alt" />{sprintf(
					/* translators: %d: number of demo products. */
					_n('%d demo product is already in your store.', '%d demo products are already in your store.', plan.demo.present, 'uplifters-site-builder-blocks'),
					plan.demo.present
				)}</p>
			) : (
				<div className="uplifters-site-builder-blocks-store-setup-toggles">
					<Toggle checked={choices.demo} disabled={!plan.demo.available} onChange={(value) => set({ demo: value })} title={sprintf(
						/* translators: %d: number of demo products. */
						__('Add %d demo products', 'uplifters-site-builder-blocks'),
						demo.count
					)}>
						{plan.demo.available
							? sprintf(
								/* translators: %s: what the store sells, e.g. "Fashion". */
								__('A small shop of %s, with photos WooCommerce ships with, or its placeholder where none fits until you add your own. Nothing is downloaded, no reviews or sales are made up, and each is marked as a demo.', 'uplifters-site-builder-blocks'),
								(kind?.label || '').toLowerCase()
							)
							: __('WooCommerce\'s product photos aren\'t on this site, so demo products can\'t be made.', 'uplifters-site-builder-blocks')}
					</Toggle>
				</div>
			)}
			{items.length ? (
				<ul className={cn('uplifters-site-builder-blocks-store-setup-demo', !choices.demo && !plan.demo.present && 'is-off')} aria-label={__('The demo products', 'uplifters-site-builder-blocks')}>
					{items.map((item) => (
						<li key={item.name}>
							{item.image ? <img src={item.image} alt="" loading="lazy" /> : <span className="uplifters-site-builder-blocks-store-setup-demo-blank" />}
							<strong>{item.name}</strong>
							<span>{item.category} · {item.price}</span>
						</li>
					))}
				</ul>
			) : null}
		</>
	);
}

function Review({ plan, choices, steps }) {
	const header = plan.headers.find((option) => option.id === choices.header);
	const footer = plan.footers.find((option) => option.id === choices.footer);
	const pages = steps.filter((item) => !['contact', 'colors', 'header', 'footer', 'finish'].includes(item.id) && !item.id.startsWith('demo-'));
	const replaced = Object.keys(choices.items).filter((id) => choices.items[id] && 'custom' === plan.items[id]?.status);

	return (
		<>
			<StepHead title={__('Ready to build.', 'uplifters-site-builder-blocks')}>
				{__('This is what changes. Everything it replaces is kept, and Undo puts it back.', 'uplifters-site-builder-blocks')}
			</StepHead>
			<dl className="uplifters-site-builder-blocks-store-setup-summary">
				<dt>{__('What you sell', 'uplifters-site-builder-blocks')}</dt>
				<dd>{(plan.kinds || []).find((item) => item.id === choices.kind)?.label || ''}</dd>
				{plan.blockTheme ? (
					<>
						<dt>{__('Look', 'uplifters-site-builder-blocks')}</dt>
						<dd>{[header?.title, footer?.title, choices.chat && __('floating chat button', 'uplifters-site-builder-blocks'), choices.bottomNav && __('bar on phones', 'uplifters-site-builder-blocks')].filter(Boolean).join(' · ')}</dd>
					</>
				) : null}
				<dt>{__('Colors', 'uplifters-site-builder-blocks')}</dt>
				<dd>{plan.palettes?.[choices.palette]?.label}{'midnight' === choices.palette ? ` (${__('your brand colors stay as they are', 'uplifters-site-builder-blocks')})` : ` (${__('also your brand colors', 'uplifters-site-builder-blocks')})`}</dd>
				<dt>{__('Pages', 'uplifters-site-builder-blocks')}</dt>
				<dd>{pages.length ? pages.map((item) => ('home' === item.id && plan.layouts?.[choices.layout] ? `${item.label}, ${plan.layouts[choices.layout].label}` : item.label)).join(' · ') : __('None', 'uplifters-site-builder-blocks')}{choices.home && choices.front ? ` (${__('home page as the front page', 'uplifters-site-builder-blocks')})` : ''}</dd>
				{replaced.length ? (
					<>
						<dt>{__('Replaced, kept for Undo', 'uplifters-site-builder-blocks')}</dt>
						<dd>{replaced.map((id) => plan.items[id].label).join(' · ')}</dd>
					</>
				) : null}
				<dt>{__('Contact', 'uplifters-site-builder-blocks')}</dt>
				<dd>{CHANNEL_FIELDS.filter(({ key }) => (choices.channels[key] || '').trim()).map(({ key }) => choices.channels[key]).join(' · ') || __('Not set', 'uplifters-site-builder-blocks')}</dd>
				<dt>{__('Products', 'uplifters-site-builder-blocks')}</dt>
				<dd>{choices.demo ? sprintf(
					/* translators: %d: number of demo products. */
					__('%d demo products', 'uplifters-site-builder-blocks'),
					plan.demo.kinds?.[choices.kind]?.count || 0
				) : __('Your own', 'uplifters-site-builder-blocks')}</dd>
			</dl>
		</>
	);
}

function Building( { progress, total, error, done, plan } ) {
	const finished = progress.filter( ( row ) => 'done' === row.state ).length;
	const percent = total ? Math.round( ( finished / total ) * 100 ) : 0;
	// One row per step label, demo chunks together.
	const rows = [];

	progress.forEach((row) => {
		const existing = row.id.startsWith('demo-') ? rows.find((item) => item.id.startsWith('demo-')) : null;

		if (existing) {
			Object.assign(existing, { state: row.state, message: row.message || existing.message });
		} else {
			rows.push({ ...row });
		}
	});

	return (
		<div className="uplifters-site-builder-blocks-store-setup-build">
			<StepHead title={done ? __('Your store is ready.', 'uplifters-site-builder-blocks') : __('Building your store…', 'uplifters-site-builder-blocks')}>
				{done
					? __('Have a look around. Every part is a block you can change in the Site Editor.', 'uplifters-site-builder-blocks')
					: __('Keep this window open; it takes a minute or two.', 'uplifters-site-builder-blocks')}
			</StepHead>
			<div className="uplifters-site-builder-blocks-setup-bar uplifters-site-builder-blocks-store-setup-bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={finished} aria-label={__('Progress', 'uplifters-site-builder-blocks')}>
				<span style={{ width: `${percent}%` }} />
			</div>
			<ol className="uplifters-site-builder-blocks-store-setup-progress" aria-live="polite">
				{rows.map((row) => (
					<motion.li
						key={ row.id }
						className={ `is-${ row.state }` }
						initial={ { opacity: 0, y: 8 } }
						animate={ { opacity: 1, y: 0 } }
						transition={ { duration: 0.25, ease: EASE } }
					>
						<span className="uplifters-site-builder-blocks-store-setup-tick" aria-hidden="true">
							{'done' === row.state ? <Dashicon icon="yes" /> : null}
							{'failed' === row.state ? <Dashicon icon="no-alt" /> : null}
						</span>
						<span>{row.message || row.label}</span>
						<span className="screen-reader-text">
							{({ done: __('(done)', 'uplifters-site-builder-blocks'), failed: __('(failed)', 'uplifters-site-builder-blocks') })[row.state] ?? __('(working)', 'uplifters-site-builder-blocks')}
						</span>
					</motion.li>
				))}
			</ol>
			{error ? <p className="uplifters-site-builder-blocks-store-setup-error" role="alert">{error}</p> : null}
			{done ? (
				<div className="uplifters-site-builder-blocks-store-setup-links">
					<a className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-store-setup-primary" href={plan.urls.home} target="_blank" rel="noopener noreferrer">{__('View your store', 'uplifters-site-builder-blocks')}<Dashicon icon="external" /></a>
					<a className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" href={plan.urls.shop} target="_blank" rel="noopener noreferrer">{__('See the shop', 'uplifters-site-builder-blocks')}<Dashicon icon="external" /></a>
					{plan.blockTheme ? <a className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" href={plan.urls.siteEditor}>{__('Open the Site Editor', 'uplifters-site-builder-blocks')}</a> : null}
					<a className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" href={plan.urls.products}>{__('Add your products', 'uplifters-site-builder-blocks')}</a>
				</div>
			) : null}
			{done && plan.readiness?.comingSoon ? <LaunchPanel readiness={{ ...plan.readiness, demo: plan.readiness.demo || 0 }} urls={plan.urls} /> : null}
		</div>
	);
}

function Toggle({ checked, onChange, title, children, disabled = false, badge = null }) {
	const id = useMemo(() => `uplifters-site-builder-blocks-store-setup-toggle-${Math.random().toString(36).slice(2, 9)}`, []);

	return (
		<div className={cn('uplifters-site-builder-blocks-store-setup-toggle', disabled && 'is-disabled')}>
			<input id={id} type="checkbox" role="switch" checked={Boolean(checked)} disabled={disabled} onChange={(event) => onChange(event.target.checked)} aria-describedby={`${id}-help`} />
			<label htmlFor={id}>
				<span className="uplifters-site-builder-blocks-store-setup-toggle-title">
					{title}
					{badge ? <span className={`uplifters-site-builder-blocks-store-setup-badge is-${badge.tone}`}>{badge.label}</span> : null}
				</span>
				<span id={`${id}-help`} className="uplifters-site-builder-blocks-store-setup-toggle-help">{children}</span>
			</label>
		</div>
	);
}

/*
 * Small drawings of the store, the headers and the footers. Decorative: the
 * words beside them say what each is.
 */

function StoreArt() {
	return (
		<svg viewBox="0 0 160 110">
			<rect x="4" y="4" width="152" height="102" rx="10" className="is-paper" />
			<rect x="4" y="4" width="152" height="18" rx="10" className="is-ink" />
			<rect x="14" y="10" width="22" height="6" rx="3" className="is-paper" />
			<rect x="58" y="9" width="62" height="8" rx="4" className="is-paper" opacity=".5" />
			<circle cx="134" cy="13" r="3.5" className="is-accent" />
			<circle cx="145" cy="13" r="3.5" className="is-paper" />
			{[0, 1, 2, 3].map((index) => (
				<g key={index} transform={`translate(${14 + index * 35} 32)`}>
					<rect width="28" height="30" rx="5" className="is-tint" />
					<rect y="35" width="22" height="4" rx="2" className="is-ink" opacity=".7" />
					<rect y="43" width="14" height="4" rx="2" className="is-accent" />
				</g>
			))}
			<rect x="14" y="88" width="132" height="10" rx="5" className="is-tint" />
		</svg>
	);
}

function HeaderArt({ id }) {
	if ('store-header-announcement' === id) {
		return (
			<svg viewBox="0 0 120 54">
				<rect width="120" height="54" rx="6" className="is-paper" />
				<rect width="120" height="8" rx="3" className="is-accent" />
				<rect y="8" width="120" height="8" className="is-ink" />
				<rect x="8" y="22" width="20" height="8" rx="3" className="is-ink" />
				<rect x="36" y="24" width="40" height="4" rx="2" className="is-muted" />
				<circle cx="94" cy="26" r="3" className="is-ink" />
				<circle cx="104" cy="26" r="3" className="is-ink" />
				<rect x="8" y="38" width="30" height="7" rx="3" className="is-tint" />
			</svg>
		);
	}

	if ('store-header-centered' === id) {
		return (
			<svg viewBox="0 0 120 54">
				<rect width="120" height="54" rx="6" className="is-paper" />
				<rect x="8" y="22" width="28" height="4" rx="2" className="is-muted" />
				<rect x="48" y="19" width="24" height="10" rx="3" className="is-ink" />
				<circle cx="88" cy="24" r="3" className="is-ink" />
				<circle cx="98" cy="24" r="3" className="is-ink" />
				<circle cx="108" cy="24" r="3" className="is-accent" />
			</svg>
		);
	}

	return (
		<svg viewBox="0 0 120 54">
			<rect width="120" height="54" rx="6" className="is-paper" />
			<rect x="8" y="12" width="18" height="8" rx="3" className="is-ink" />
			<rect x="32" y="11" width="56" height="10" rx="5" className="is-tint" />
			<circle cx="96" cy="16" r="3" className="is-ink" />
			<circle cx="106" cy="16" r="3" className="is-accent" />
			<rect x="8" y="32" width="24" height="7" rx="3" className="is-ink" />
			<rect x="38" y="34" width="50" height="3" rx="1.5" className="is-muted" />
		</svg>
	);
}

function FooterArt({ id }) {
	return (
		<svg viewBox="0 0 120 54">
			<rect width="120" height="54" rx="6" className="is-ink" />
			{'store-footer-newsletter' === id ? (
				<>
					<rect x="8" y="10" width="36" height="5" rx="2" className="is-paper" />
					<rect x="8" y="19" width="30" height="8" rx="4" className="is-paper" opacity=".4" />
					<rect x="40" y="19" width="10" height="8" rx="4" className="is-accent" />
				</>
			) : null}
			{'store-footer-contact' === id ? (
				<>
					<rect x="8" y="10" width="30" height="4" rx="2" className="is-paper" />
					<rect x="8" y="18" width="34" height="3" rx="1.5" className="is-paper" opacity=".5" />
					<rect x="8" y="24" width="28" height="3" rx="1.5" className="is-paper" opacity=".5" />
				</>
			) : null}
			{[0, 1, 2, 3].slice('store-footer-columns' === id ? 0 : 1).map((index) => (
				<g key={index} transform={`translate(${('store-footer-columns' === id ? 8 : 34) + index * 22} 10)`}>
					<rect width="16" height="4" rx="2" className="is-paper" />
					<rect y="9" width="12" height="3" rx="1.5" className="is-paper" opacity=".45" />
					<rect y="15" width="14" height="3" rx="1.5" className="is-paper" opacity=".45" />
				</g>
			))}
			<rect x="8" y="40" width="104" height="1" className="is-paper" opacity=".25" />
			<rect x="8" y="45" width="30" height="3" rx="1.5" className="is-paper" opacity=".45" />
			<rect x="90" y="44" width="22" height="5" rx="2" className="is-accent" />
		</svg>
	);
}
