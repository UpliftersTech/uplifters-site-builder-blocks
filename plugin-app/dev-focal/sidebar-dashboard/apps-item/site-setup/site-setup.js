import apiFetch from '@wordpress/api-fetch';
import { createPortal, useEffect, useRef, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { AnimatePresence, motion } from 'motion/react';

import { cn, confirmed, Dashicon, EASE, reloadDashboard, toldBeforeLoad } from '../../dashboard-header';
import { openStoreSetup } from '../store-setup/store-setup';
import { MiniSite } from './mini-site';
import { colorsFromImage } from './logo-colors';

/*
 * "Build my website" and "Build my service site": the site module's Site
 * Setup (site-setup.php) as a guided, full-screen flow over the dashboard.
 * One flow, two ways in (the plan's paths), each with kinds of its own.
 *
 * Start here's paths open it on one of the two (openSiteSetup('website') or
 * openSiteSetup('services')); opened without one (Home's hero, the next
 * steps, a link with ?site-setup=open), it asks first what you're building,
 * the store included. The flow itself runs once, in SiteSetupHost; once the
 * site is built, SiteSetupCard shows its links, Try another look and Undo.
 *
 * Start blank (startBlank()) skips the flow: empty pages with the header
 * and footer, no questions, and the same card and Undo after.
 *
 * The flow: what you're building (when not given) → your kind → your brand
 * (name, logo, colors, feel) → your home page, four layouts side by side,
 * each a live miniature of the site in the chosen words, colors and type →
 * your header and footer (block themes only): three of each, a button to
 * book, call or message you, and the phone and email they show → pages and
 * options → a summary → building, one request per step, each
 * ticked off → the reveal: the site draws itself section by section, with
 * its links, "Also sell online?" and Undo. Nothing changes before the last
 * button.
 *
 * Styled by site-setup.css.
 */

const ROUTE = '/uplifters-site-builder-blocks/v1/site-setup';

const OPEN_EVENT = 'uplifters-site-builder-blocks-site-setup-open';

/** The steps; "path" only when the flow opens without one, "parts" only on a block theme. */
const STEPS = ['path', 'kind', 'brand', 'layout', 'parts', 'pages', 'review'];

/** Each step's name in the step list. */
const STEP_NAMES = {
	path: __('Start', 'uplifters-site-builder-blocks'),
	kind: __('Kind', 'uplifters-site-builder-blocks'),
	brand: __('Brand', 'uplifters-site-builder-blocks'),
	layout: __('Look', 'uplifters-site-builder-blocks'),
	parts: __('Header & footer', 'uplifters-site-builder-blocks'),
	pages: __('Pages', 'uplifters-site-builder-blocks'),
	review: __('Review', 'uplifters-site-builder-blocks'),
};

/** What each building step says while it runs. */
const STEP_LABELS = {
	identity: __('Saving your name and logo', 'uplifters-site-builder-blocks'),
	brand: __('Setting your colors and type', 'uplifters-site-builder-blocks'),
	pages: __('Making your pages', 'uplifters-site-builder-blocks'),
	content: __('Writing your pages', 'uplifters-site-builder-blocks'),
	front: __('Making Home your front page', 'uplifters-site-builder-blocks'),
	header: __('Making your header and menu', 'uplifters-site-builder-blocks'),
	footer: __('Making your footer', 'uplifters-site-builder-blocks'),
	templates: __('Switching on your header and footer', 'uplifters-site-builder-blocks'),
	visibility: __('Hiding your site until you launch', 'uplifters-site-builder-blocks'),
	finish: __('Finishing up', 'uplifters-site-builder-blocks'),
};

/**
 * Start blank: empty Home, About and Contact pages with the header and
 * footer, after one confirm. The card under Start here shows the result.
 *
 * @return {Promise<?string>} An error's words, '' when not confirmed, or null once done: the dashboard is loading again.
 */
export async function startBlank() {
	if (!confirmed(__('Start blank? This makes empty Home, About and Contact pages, sets Home as your front page and switches on the site templates, so every page shows your header and footer. One click undoes it.', 'uplifters-site-builder-blocks'))) {
		return '';
	}

	try {
		await apiFetch({ path: `${ROUTE}/blank`, method: 'POST' });
		reloadDashboard();

		return null;
	} catch (error) {
		return error?.message || __('Something went wrong. Please try again.', 'uplifters-site-builder-blocks');
	}
}

/**
 * Opens the flow, from Start here, a card, Home's hero, the next steps or
 * the search.
 *
 * Given a path ('website' or 'services'), the flow starts at its kinds.
 * Anything else, such as the click event of a button that calls this
 * directly, opens it at "What are you building?".
 *
 * @param {string} path A path id from the plan, or nothing.
 */
export function openSiteSetup(path = '') {
	window.dispatchEvent(new window.CustomEvent(OPEN_EVENT, { detail: { path: 'string' === typeof path ? path : '' } }));
}

/**
 * Where the flow runs, drawn once by the dashboard.
 *
 * @param {Object}  props
 * @param {boolean} props.available Whether this person may run it.
 */
export function SiteSetupHost({ available = false }) {
	const [open, setOpen] = useState(() => {
		try {
			return available && 'open' === new URLSearchParams(window.location.search).get('site-setup');
		} catch {
			return false;
		}
	});
	const [path, setPath] = useState('');

	useEffect(() => {
		const onOpen = (event) => {
			setPath(event.detail?.path || '');
			setOpen(true);
		};

		window.addEventListener(OPEN_EVENT, onOpen);

		return () => window.removeEventListener(OPEN_EVENT, onOpen);
	}, []);

	if (!available || !open) {
		return null;
	}

	return createPortal(
		<SiteSetupWizard
			path={path}
			onClose={(ran, next = '') => (ran ? reloadDashboard({ open: next }) : setOpen(false))}
		/>,
		document.body
	);
}

/**
 * The way in: a call to action before setup, the state and actions after.
 *
 * @param {Object}  props
 * @param {Object}  props.setup       Site Setup's state from PHP: { available, applied, home, edit, path, title }.
 * @param {string}  props.className   Extra class.
 * @param {boolean} props.whenApplied Draw it only once the site is built (Start here, under its paths).
 */
export function SiteSetupCard({ setup = {}, className = '', whenApplied = false }) {
	const [busy, setBusy] = useState(false);
	const [notice, setNotice] = useState(() => toldBeforeLoad('site-setup'));

	if (!setup.available) {
		return null;
	}

	const applied = Number(setup.applied) > 0;
	const blank = applied && 'blank' === setup.path;
	let heading = __('Your whole website, in a few choices.', 'uplifters-site-builder-blocks');
	let text = __('Tell us what you\'re building and pick a look. Your pages are written for you, in your colors, with a header and footer on every page. Nothing changes until you say so, and one click undoes it all.', 'uplifters-site-builder-blocks');

	if (blank) {
		heading = __('Your clean start is ready.', 'uplifters-site-builder-blocks');
		text = sprintf(
			/* translators: %s: date. */
			__('Started on %s. Home, About and Contact are empty pages with your header and footer, ready for your blocks. Fill them in the editor, or put everything back.', 'uplifters-site-builder-blocks'),
			new Date(setup.applied * 1000).toLocaleDateString()
		);
	} else if (applied) {
		heading = __('Your site is built.', 'uplifters-site-builder-blocks');
		text = sprintf(
			/* translators: %s: date. */
			__('Built on %s. Every page is made of blocks you can change. Run it again to try another look, or put everything back.', 'uplifters-site-builder-blocks'),
			new Date(setup.applied * 1000).toLocaleDateString()
		);
	}

	// Just undone, the card stays to say so; it goes with the next visit.
	if (whenApplied && !applied && !notice) {
		return null;
	}

	const undo = async () => {
		if (!confirmed(__('Undo your site? The pages it made go to the Trash, and your name, logo, colors, header and front page go back to how they were. Anything you changed since is kept.', 'uplifters-site-builder-blocks'))) {
			return;
		}

		setBusy(true);

		try {
			const result = await apiFetch({ path: `${ROUTE}/undo`, method: 'POST' });

			reloadDashboard({
				say: {
					'site-setup': result.kept?.length
						? sprintf(
							/* translators: %s: page names. */
							__('Undone. Kept, since you changed them after setup: %s.', 'uplifters-site-builder-blocks'),
							result.kept.join(', ')
						)
						: __('Undone. Your site is back to how it was.', 'uplifters-site-builder-blocks'),
				},
			});
		} catch (error) {
			setNotice(error?.message || __('Something went wrong. Please try again.', 'uplifters-site-builder-blocks'));
			setBusy(false);
		}
	};

	return (
		<section className={cn('uplifters-site-builder-blocks-site-setup-card', 'uplifters-site-builder-blocks-product-site-builder', applied && 'is-applied', className)} aria-labelledby="uplifters-site-builder-blocks-site-setup-card-title">
			<div className="uplifters-site-builder-blocks-site-setup-card-art" aria-hidden="true">
				<i /><i /><i /><i />
			</div>
			<div className="uplifters-site-builder-blocks-site-setup-card-body">
				<p className="uplifters-site-builder-blocks-site-setup-eyebrow">{setup.title || __('Build my site', 'uplifters-site-builder-blocks')}</p>
				<h2 id="uplifters-site-builder-blocks-site-setup-card-title">{heading}</h2>
				<p>{text}</p>
				<div className="uplifters-site-builder-blocks-site-setup-card-actions">
					{blank && setup.edit ? (
						<a className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-primary" href={setup.edit} target="_blank" rel="noopener noreferrer">
							<Dashicon icon="edit" />
							{__('Edit Home', 'uplifters-site-builder-blocks')}
						</a>
					) : null}
					{blank ? null : (
						<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-primary" onClick={() => openSiteSetup(applied ? setup.path : '')}>
							<Dashicon icon="superhero-alt" />
							{applied ? __('Try another look', 'uplifters-site-builder-blocks') : __('Build my site', 'uplifters-site-builder-blocks')}
						</button>
					)}
					{applied && setup.home ? (
						<a className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" href={setup.home} target="_blank" rel="noopener noreferrer">
							<Dashicon icon="external" />
							{__('View your site', 'uplifters-site-builder-blocks')}
						</a>
					) : null}
					{applied ? (
						<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-link" onClick={undo} disabled={busy}>
							{__('Undo', 'uplifters-site-builder-blocks')}
						</button>
					) : null}
				</div>
				{notice ? <p className="uplifters-site-builder-blocks-inline-notice is-ok" role="status">{notice}</p> : null}
			</div>
		</section>
	);
}

/**
 * The starting choices, from the plan and any earlier run.
 *
 * @param {Object} plan   Plan from PHP.
 * @param {string} preset A path chosen before the flow opened, or nothing.
 * @return {Object} Choices.
 */
function startingChoices(plan, preset = '') {
	const before = plan.choices || {};
	const known = (id) => plan.paths.some((item) => item.id === id);
	// After Start blank, the earlier "path" is blank: no path of the flow's.
	let path = plan.paths[0].id;

	if (known(preset)) {
		path = preset;
	} else if (known(before.path)) {
		path = before.path;
	}

	return {
		...forPath(plan, path, before),
		siteName: plan.siteName || '',
		tagline: plan.tagline || '',
		logo: plan.logo?.id ? { id: plan.logo.id, url: plan.logo.url } : { id: 0, url: '' },
		palette: before.palette || 'ocean',
		custom: before.custom || { primary: '', accent: '' },
		feel: before.feel || 'calm',
		front: true,
		header: Boolean(plan.blockTheme),
		// Each kind's own header and footer until one is picked.
		headerStyle: before.headerStyle || '',
		footerStyle: before.footerStyle || '',
		button: before.button || 'book',
		booking: before.booking || '',
		phone: before.phone || plan.reach?.phone || '',
		email: before.email || plan.reach?.email || '',
		hide: Boolean(plan.canHide) && !plan.applied,
	};
}

/** What the header's button can do. */
const BUTTON_MODES = [
	{ id: 'book', icon: 'calendar-alt', label: __('Book', 'uplifters-site-builder-blocks'), help: __('Your booking page, or your Contact page', 'uplifters-site-builder-blocks') },
	{ id: 'call', icon: 'phone', label: __('Call', 'uplifters-site-builder-blocks'), help: __('Rings your phone', 'uplifters-site-builder-blocks') },
	{ id: 'message', icon: 'email-alt', label: __('Message', 'uplifters-site-builder-blocks'), help: __('Your Contact page and its form', 'uplifters-site-builder-blocks') },
];

/**
 * Whether a phone number can be called, as ContactChannels::number() checks
 * it: 8 to 15 digits in international format.
 *
 * @param {string} phone As typed.
 * @return {boolean} Usable.
 */
function callable(phone) {
	const digits = String(phone || '').replace('(0)', '').replace(/\D+/g, '').replace(/^00/, '');

	return digits.length >= 8 && digits.length <= 15 && '0' !== digits[0];
}

/**
 * The header and footer the choices make, as SiteParts draws them: the
 * kind's own until one is picked, and the button's words as
 * SiteParts::button() writes them.
 *
 * @param {Object} plan    Plan from PHP.
 * @param {Object} choices Choices.
 * @return {Object} { header, footer, button, reach }.
 */
function chosenParts(plan, choices) {
	const kind = chosenKind(plan, choices);
	const header = choices.headerStyle || kind.parts?.header || 'classic';
	const footer = choices.footerStyle || kind.parts?.footer || 'classic';
	const message = __('Get in touch', 'uplifters-site-builder-blocks');
	let button = message;

	if ('book' === choices.button) {
		button = kind.cta;
	} else if ('call' === choices.button && callable(choices.phone)) {
		button = 'me' === kind.voice ? __('Call me', 'uplifters-site-builder-blocks') : __('Call us', 'uplifters-site-builder-blocks');
	}

	return {
		header,
		footer,
		button,
		reach: [callable(choices.phone) ? choices.phone : '', choices.email].filter(Boolean).join('  ·  '),
	};
}

/**
 * What a path starts with: its first kind, a layout and all its pages, or
 * the earlier run's when that took the same path.
 *
 * @param {Object} plan   Plan from PHP.
 * @param {string} path   Path id.
 * @param {Object} before The earlier run's choices.
 * @return {Object} { path, kind, layout, pages }.
 */
function forPath(plan, path, before = {}) {
	const same = before.path === path;
	const kinds = plan.kinds.filter((item) => item.path === path);
	const pages = plan.paths.find((item) => item.id === path)?.pages || [];

	return {
		path,
		kind: (same && kinds.some((item) => item.id === before.kind) && before.kind) || kinds[0]?.id || '',
		layout: (same && before.layout) || 'spotlight',
		pages: same && Array.isArray(before.pages) ? before.pages.filter((id) => pages.includes(id)) : pages,
	};
}

/**
 * The kind the choices name.
 *
 * @param {Object} plan    Plan from PHP.
 * @param {Object} choices Choices.
 * @return {Object} Kind from the plan.
 */
function chosenKind(plan, choices) {
	return plan.kinds.find((item) => item.id === choices.kind) || plan.kinds.find((item) => item.path === choices.path) || plan.kinds[0];
}

/**
 * A home layout's sections, as SiteSections::layouts() lists them.
 *
 * @param {Object} plan    Plan from PHP.
 * @param {Object} choices Choices.
 * @param {string} layout  Layout id; the chosen one when left out.
 * @return {string[]} Section ids; "highlight" stands for the kind's own.
 */
function homeSections(plan, choices, layout = choices.layout) {
	const layouts = plan.layouts[choices.path] || [];

	return (layouts.find((item) => item.id === layout) || layouts[0] || { sections: [] }).sections;
}

/**
 * A page's name, as SiteSetup::page_title() gives it.
 *
 * @param {string} id   home, about, offer, pricing or contact.
 * @param {Object} kind Kind from the plan.
 * @return {string} Name.
 */
function pageName(id, kind) {
	return {
		home: __('Home', 'uplifters-site-builder-blocks'),
		about: __('About', 'uplifters-site-builder-blocks'),
		offer: kind.page,
		pricing: __('Pricing', 'uplifters-site-builder-blocks'),
		contact: __('Contact', 'uplifters-site-builder-blocks'),
	}[id] || '';
}

/**
 * The palette the choices name, with the logo's when chosen.
 *
 * @param {Object} plan    Plan from PHP.
 * @param {Object} choices Choices.
 * @return {Object} { id, label, brand, hero }.
 */
export function chosenPalette(plan, choices) {
	if ('logo' === choices.palette && choices.custom.primary) {
		return logoPalette(choices.custom);
	}

	return plan.palettes.find((palette) => palette.id === choices.palette) || plan.palettes[0];
}

/**
 * A palette made from the logo's two colors, as PHP makes it
 * (SiteSections::palette_from()).
 *
 * @param {Object} custom { primary, accent }.
 * @return {Object} Palette.
 */
function logoPalette(custom) {
	const mix = (color, withColor, amount) => {
		const from = color.slice(1).match(/../g).map((hex) => parseInt(hex, 16));
		const to = withColor.slice(1).match(/../g).map((hex) => parseInt(hex, 16));

		return `#${from.map((value, index) => Math.round(value + (to[index] - value) * amount).toString(16).padStart(2, '0')).join('')}`;
	};
	const accent = custom.accent || custom.primary;

	return {
		id: 'logo',
		label: __('From your logo', 'uplifters-site-builder-blocks'),
		brand: {
			primary: custom.primary,
			secondary: mix(custom.primary, '#000000', 0.78),
			accent,
			success: '#16a34a',
			light: mix(custom.primary, '#ffffff', 0.92),
			dark: mix(custom.primary, '#000000', 0.86),
		},
		hero: [mix(custom.primary, '#000000', 0.45), custom.primary, accent],
	};
}

/**
 * The flow, over the whole screen.
 *
 * @param {Object}   props
 * @param {string}   props.path    A path already chosen, or nothing.
 * @param {Function} props.onClose Called on close, with whether any of it ran, and a setup to open next.
 */
function SiteSetupWizard({ path: preset = '', onClose }) {
	const dialogRef = useRef(null);
	const [plan, setPlan] = useState(null);
	const [error, setError] = useState('');
	// A path given up front is that step answered, and left out; a classic
	// theme keeps its own header and footer.
	const [allSteps] = useState(() => (preset ? STEPS.slice(1) : STEPS));
	const steps = allSteps.filter((id) => 'parts' !== id || !plan || plan.blockTheme);
	const [step, setStep] = useState(0);
	const [choices, setChoices] = useState(null);
	const [phase, setPhase] = useState('choose'); // choose | building | done
	const [progress, setProgress] = useState([]);
	const [runError, setRunError] = useState('');
	// Until it is done or stops at a step that failed, the window stays open.
	const building = 'building' === phase && !runError;
	const [home, setHome] = useState('');

	useEffect(() => {
		let active = true;

		apiFetch({ path: ROUTE })
			.then((data) => {
				if (!active) { return; }
				setPlan(data);
				setChoices(startingChoices(data, preset));
			})
			.catch((failure) => active && setError(failure?.message || __('The setup could not load. Please try again.', 'uplifters-site-builder-blocks')));

		return () => {
			active = false;
		};
	}, [preset]);

	// The page under the flow stays still, and Escape closes it while choosing.
	useEffect(() => {
		const previous = document.body.style.overflow;

		document.body.style.overflow = 'hidden';
		dialogRef.current?.focus();

		const onKey = (event) => {
			if ('Escape' === event.key && !building) {
				onClose('choose' !== phase);
			}
		};

		document.addEventListener('keydown', onKey);

		return () => {
			document.body.style.overflow = previous;
			document.removeEventListener('keydown', onKey);
		};
	}, [phase, building, onClose]);

	const set = (patch) => setChoices((now) => ({ ...now, ...patch }));
	const path = plan && choices ? plan.paths.find((item) => item.id === choices.path) : null;
	// "Build my website" or "Build my service site", once the path is known.
	const title = path && (preset || step > 0) ? path.title : __('Build my site', 'uplifters-site-builder-blocks');

	// The store is a flow of its own: this one closes and that one opens, with
	// the dashboard once a site was built here.
	const openStore = () => {
		onClose('choose' !== phase, 'store-setup');

		if ('choose' === phase) { window.setTimeout(openStoreSetup, 150); }
	};

	const build = async () => {
		const parts = chosenParts(plan, choices);
		const sent = {
			...choices,
			headerStyle: parts.header,
			footerStyle: parts.footer,
			logo: choices.logo.id,
		};
		const toRun = Object.keys(STEP_LABELS).filter((id) => {
			if ('front' === id) { return choices.front; }
			if ('header' === id || 'footer' === id || 'templates' === id) { return choices.header && plan.blockTheme; }
			if ('visibility' === id) { return choices.hide && plan.canHide; }
			return true;
		});

		setPhase('building');
		setRunError('');
		setProgress(toRun.map((id) => ({ id, label: STEP_LABELS[id], state: 'waiting', done: '' })));

		for (const id of toRun) {
			setProgress((now) => now.map((item) => (item.id === id ? { ...item, state: 'running' } : item)));

			try {
				const response = await apiFetch({ path: `${ROUTE}/run`, method: 'POST', data: { step: id, choices: sent } });

				setProgress((now) => now.map((item) => (item.id === id ? { ...item, state: 'done', done: response.done || '' } : item)));
			} catch (failure) {
				setProgress((now) => now.map((item) => (item.id === id ? { ...item, state: 'failed' } : item)));
				setRunError(failure?.message || __('The server did not answer.', 'uplifters-site-builder-blocks'));
				return;
			}
		}

		const fresh = await apiFetch({ path: ROUTE }).catch(() => null);

		setHome(fresh?.urls?.home || plan.urls.home);
		setPhase('done');
	};

	let body;

	if (error) {
		body = <div className="uplifters-site-builder-blocks-site-setup-message"><Dashicon icon="warning" /><p>{error}</p></div>;
	} else if (!plan || !choices) {
		body = <div className="uplifters-site-builder-blocks-site-setup-message"><span className="spinner is-active" /><p>{__('Getting everything ready…', 'uplifters-site-builder-blocks')}</p></div>;
	} else if ('choose' === phase) {
		body = (
			<ChooseStep
				plan={plan}
				choices={choices}
				set={set}
				step={steps[step]}
				onStore={openStore}
			/>
		);
	} else if ('building' === phase) {
		body = <Building plan={plan} choices={choices} progress={progress} error={runError} onClose={() => onClose(true)} />;
	} else {
		body = <Reveal plan={plan} choices={choices} home={home} onClose={() => onClose(true)} onStore={openStore} />;
	}

	const last = step === steps.length - 1;

	return (
		<div className="uplifters-site-builder-blocks-site-setup-overlay">
			<motion.div
				ref={dialogRef}
				tabIndex={-1}
				className="uplifters-site-builder-blocks-site-setup-dialog"
				role="dialog"
				aria-modal="true"
				aria-labelledby="uplifters-site-builder-blocks-site-setup-title"
				initial={{ opacity: 0, y: 24 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.4, ease: EASE }}
			>
				<header className="uplifters-site-builder-blocks-site-setup-top">
					<h2 id="uplifters-site-builder-blocks-site-setup-title">
						<Dashicon icon="superhero-alt" />
						{title}
					</h2>
					{'choose' === phase && plan ? (
						<ol className="uplifters-site-builder-blocks-site-setup-steps" aria-label={__('Steps', 'uplifters-site-builder-blocks')}>
							{steps.map((id) => STEP_NAMES[id]).map((label, index) => (
								<li key={label} className={cn(index === step && 'is-current', index < step && 'is-done')} aria-current={index === step ? 'step' : undefined}>
									<button type="button" onClick={() => index < step && setStep(index)} disabled={index > step}>
										<b>{index < step ? <Dashicon icon="yes" /> : index + 1}</b>
										<span>{label}</span>
									</button>
								</li>
							))}
						</ol>
					) : <span />}
					{!building ? (
						<button type="button" className="uplifters-site-builder-blocks-site-setup-close" onClick={() => onClose('choose' !== phase)} aria-label={__('Close', 'uplifters-site-builder-blocks')}>
							<Dashicon icon="no-alt" />
						</button>
					) : null}
				</header>

				<div className="uplifters-site-builder-blocks-site-setup-body">
					<AnimatePresence mode="wait" initial={false}>
						<motion.div
							key={`${phase}-${step}`}
							initial={{ opacity: 0, x: 24 }}
							animate={{ opacity: 1, x: 0 }}
							exit={{ opacity: 0, x: -24 }}
							transition={{ duration: 0.28, ease: EASE }}
						>
							{body}
						</motion.div>
					</AnimatePresence>
				</div>

				{'choose' === phase && plan && choices ? (
					<footer className="uplifters-site-builder-blocks-site-setup-foot">
						<p>
							<Dashicon icon="shield" />
							{sprintf(
								/* translators: %s: the last button, e.g. "Build my website". */
								__('Nothing changes until you press %s. One click undoes it.', 'uplifters-site-builder-blocks'),
								path ? path.title : title
							)}
						</p>
						{step > 0 ? (
							<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" onClick={() => setStep(step - 1)}>
								{__('Back', 'uplifters-site-builder-blocks')}
							</button>
						) : null}
						<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-primary" onClick={() => (last ? build() : setStep(step + 1))}>
							{last ? (
								<>
									<Dashicon icon="superhero-alt" />
									{path.title}
								</>
							) : __('Continue', 'uplifters-site-builder-blocks')}
						</button>
					</footer>
				) : null}
			</motion.div>
		</div>
	);
}

/**
 * What the kind's own page holds, by its home highlight.
 *
 * @param {Object} kind Kind from the plan.
 * @return {string} A line.
 */
function offerHelp(kind) {
	if ('services' === kind.path) {
		return __('Your services and how it works', 'uplifters-site-builder-blocks');
	}

	return {
		menu: __('Your menu, with prices', 'uplifters-site-builder-blocks'),
		work: __('Your projects and what you make', 'uplifters-site-builder-blocks'),
		events: __('What\'s on, with dates', 'uplifters-site-builder-blocks'),
		posts: __('Your latest posts, as you write them', 'uplifters-site-builder-blocks'),
	}[kind.highlight] || __('What you do and how it works', 'uplifters-site-builder-blocks');
}

/**
 * One choosing step.
 *
 * @param {Object}   props
 * @param {Object}   props.plan    Plan from PHP.
 * @param {Object}   props.choices Choices.
 * @param {Function} props.set     Changes choices.
 * @param {string}   props.step    Step id.
 * @param {Function} props.onStore Opens Set up my store instead.
 */
function ChooseStep({ plan, choices, set, step, onStore }) {
	const kind = chosenKind(plan, choices);
	const path = plan.paths.find((item) => item.id === choices.path) || plan.paths[0];
	const palette = chosenPalette(plan, choices);
	const feel = plan.feels.find((item) => item.id === choices.feel) || plan.feels[0];
	const parts = chosenParts(plan, choices);
	const site = { kind, palette, feel, pages: choices.pages.map((id) => pageName(id, kind)), siteName: choices.siteName, logo: choices.logo.url, ...(choices.header ? parts : {}) };

	switch (step) {
		case 'path':
			return (
				<div className="uplifters-site-builder-blocks-site-setup-step">
					<StepHead title={__('What are you building?', 'uplifters-site-builder-blocks')} intro={__('Pick one. The kinds, pages and words that follow are made for it.', 'uplifters-site-builder-blocks')} />
					<div className="uplifters-site-builder-blocks-site-setup-tiles is-paths">
						{plan.paths.map((item) => (
							<button
								key={item.id}
								type="button"
								className={cn('uplifters-site-builder-blocks-site-setup-tile', item.id === choices.path && 'is-chosen')}
								aria-pressed={item.id === choices.path}
								onClick={() => set(forPath(plan, item.id, plan.choices || {}))}
							>
								<span className="uplifters-site-builder-blocks-site-setup-tile-icon" aria-hidden="true"><Dashicon icon={item.icon} /></span>
								<strong>{item.label}</strong>
								<small>{item.help}</small>
							</button>
						))}
						{plan.hasStore && plan.storeApp ? (
							<button type="button" className="uplifters-site-builder-blocks-site-setup-tile" onClick={onStore}>
								<span className="uplifters-site-builder-blocks-site-setup-tile-icon" aria-hidden="true"><Dashicon icon="store" /></span>
								<strong>{__('An online store', 'uplifters-site-builder-blocks')}</strong>
								<small>{__('Opens Set up my store: shop, product, cart and account pages.', 'uplifters-site-builder-blocks')}</small>
							</button>
						) : null}
					</div>
				</div>
			);

		case 'kind':
			return (
				<div className="uplifters-site-builder-blocks-site-setup-step">
					<StepHead title={path.question} intro={__('Your pages start with words and sections made for it. Every word is yours to change.', 'uplifters-site-builder-blocks')} />
					<div className="uplifters-site-builder-blocks-site-setup-tiles">
						{plan.kinds.filter((item) => item.path === choices.path).map((item) => (
							<button
								key={item.id}
								type="button"
								className={cn('uplifters-site-builder-blocks-site-setup-tile', item.id === kind.id && 'is-chosen')}
								aria-pressed={item.id === kind.id}
								onClick={() => set({ kind: item.id })}
							>
								<span className="uplifters-site-builder-blocks-site-setup-tile-icon" aria-hidden="true"><Dashicon icon={item.icon} /></span>
								<strong>{item.label}</strong>
								<small>{item.help}</small>
							</button>
						))}
					</div>
					<blockquote className="uplifters-site-builder-blocks-site-setup-sample">
						<small>{kind.kicker}</small>
						<strong>{kind.title}</strong>
						<span>{kind.intro}</span>
					</blockquote>
				</div>
			);

		case 'brand':
			return (
				<div className="uplifters-site-builder-blocks-site-setup-step is-split">
					<div>
						<StepHead title={__('Make it yours', 'uplifters-site-builder-blocks')} intro={__('Your name and logo show in the header. Colors and type go on every block.', 'uplifters-site-builder-blocks')} />
						<div className="uplifters-site-builder-blocks-site-setup-fields">
							<label>
								<span>{__('Site name', 'uplifters-site-builder-blocks')}</span>
								<input type="text" className="uplifters-site-builder-blocks-text-control" value={choices.siteName} maxLength={80} onChange={(event) => set({ siteName: event.target.value })} />
							</label>
							<label>
								<span>{__('Tagline', 'uplifters-site-builder-blocks')}</span>
								<input type="text" className="uplifters-site-builder-blocks-text-control" value={choices.tagline} maxLength={140} placeholder={__('One line about what you do', 'uplifters-site-builder-blocks')} onChange={(event) => set({ tagline: event.target.value })} />
							</label>
							<LogoPicker logo={choices.logo} onChange={(logo, colors) => set({ logo, ...(colors ? { custom: colors, palette: 'logo' } : {}) })} />
						</div>

						<h4 className="uplifters-site-builder-blocks-site-setup-subhead">{__('Colors', 'uplifters-site-builder-blocks')}</h4>
						<div className="uplifters-site-builder-blocks-site-setup-palettes">
							{[...(choices.custom.primary ? [logoPalette(choices.custom)] : []), ...plan.palettes].map((item) => (
								<button
									key={item.id}
									type="button"
									className={cn('uplifters-site-builder-blocks-site-setup-palette', item.id === choices.palette && 'is-chosen')}
									aria-pressed={item.id === choices.palette}
									onClick={() => set({ palette: item.id })}
								>
									<span className="uplifters-site-builder-blocks-site-setup-swatches" aria-hidden="true">
										<i style={{ background: `linear-gradient(135deg, ${item.hero.join(', ')})` }} />
										<i style={{ background: item.brand.accent }} />
										<i style={{ background: item.brand.light }} />
									</span>
									<span>{item.label}</span>
								</button>
							))}
						</div>

						<h4 className="uplifters-site-builder-blocks-site-setup-subhead">{__('Feel', 'uplifters-site-builder-blocks')}</h4>
						<div className="uplifters-site-builder-blocks-site-setup-feels">
							{plan.feels.map((item) => (
								<button
									key={item.id}
									type="button"
									className={cn('uplifters-site-builder-blocks-site-setup-feel', item.id === choices.feel && 'is-chosen')}
									aria-pressed={item.id === choices.feel}
									onClick={() => set({ feel: item.id })}
								>
									<strong style={{ fontFamily: item.font || undefined }}>Aa</strong>
									<span>{item.label}</span>
									<small>{item.help}</small>
								</button>
							))}
						</div>
					</div>
					<div className="uplifters-site-builder-blocks-site-setup-preview">
						<MiniSite {...site} sections={homeSections(plan, choices)} />
					</div>
				</div>
			);

		case 'layout':
			return (
				<div className="uplifters-site-builder-blocks-site-setup-step">
					<StepHead title={__('Pick your home page', 'uplifters-site-builder-blocks')} intro={__('Four layouts, already in your words and colors. Every section stays editable.', 'uplifters-site-builder-blocks')} />
					<div className="uplifters-site-builder-blocks-site-setup-layouts">
						{(plan.layouts[choices.path] || []).map((item) => (
							<button
								key={item.id}
								type="button"
								className={cn('uplifters-site-builder-blocks-site-setup-layout', item.id === choices.layout && 'is-chosen')}
								aria-pressed={item.id === choices.layout}
								onClick={() => set({ layout: item.id })}
							>
								<span className="uplifters-site-builder-blocks-site-setup-layout-frame" aria-hidden="true">
									<MiniSite {...site} sections={homeSections(plan, choices, item.id)} />
								</span>
								<strong>{item.label}</strong>
								<small>{item.help}</small>
								{item.id === choices.layout ? <em className="uplifters-site-builder-blocks-site-setup-chosen"><Dashicon icon="yes" />{__('Chosen', 'uplifters-site-builder-blocks')}</em> : null}
							</button>
						))}
					</div>
				</div>
			);

		case 'parts': {
			const hasButton = 'classic' !== parts.header;
			const asksReach = 'topbar' === parts.header || 'hours' === parts.footer || (hasButton && 'call' === choices.button);
			const tile = (item, chosen, onPick, icon) => (
				<button
					key={item.id}
					type="button"
					className={cn('uplifters-site-builder-blocks-site-setup-part', chosen && 'is-chosen')}
					aria-pressed={chosen}
					onClick={onPick}
				>
					<Dashicon icon={icon} />
					<strong>{item.label}</strong>
					<small>{item.help}</small>
				</button>
			);

			return (
				<div className="uplifters-site-builder-blocks-site-setup-step is-split">
					<div>
						<StepHead title={__('Your header and footer', 'uplifters-site-builder-blocks')} intro={__('They go on every page. Change them any time in Templates → Headers & footers.', 'uplifters-site-builder-blocks')} />
						<label className="uplifters-site-builder-blocks-site-setup-check">
							<input type="checkbox" checked={choices.header} onChange={(event) => set({ header: event.target.checked })} />
							<span>
								<strong>{__('Put my header and footer on every page', 'uplifters-site-builder-blocks')}</strong>
								<small>{__('Your logo and a menu of your pages on top, your footer below. Off keeps your theme\'s own.', 'uplifters-site-builder-blocks')}</small>
							</span>
						</label>
						{choices.header ? (
							<>
								<h4 className="uplifters-site-builder-blocks-site-setup-subhead">{__('Header', 'uplifters-site-builder-blocks')}</h4>
								<div className="uplifters-site-builder-blocks-site-setup-parts">
									{plan.headers.map((item) => tile(item, item.id === parts.header, () => set({ headerStyle: item.id }), { classic: 'search', button: 'button', topbar: 'phone' }[item.id] || 'align-full-width'))}
								</div>
								{hasButton ? (
									<>
										<h4 className="uplifters-site-builder-blocks-site-setup-subhead">{__('The button', 'uplifters-site-builder-blocks')}</h4>
										<div className="uplifters-site-builder-blocks-site-setup-parts">
											{BUTTON_MODES.map((item) => tile(item, item.id === choices.button, () => set({ button: item.id }), item.icon))}
										</div>
									</>
								) : null}
								<h4 className="uplifters-site-builder-blocks-site-setup-subhead">{__('Footer', 'uplifters-site-builder-blocks')}</h4>
								<div className="uplifters-site-builder-blocks-site-setup-parts">
									{plan.footers.map((item) => tile(item, item.id === parts.footer, () => set({ footerStyle: item.id }), { classic: 'minus', hours: 'clock', cta: 'megaphone' }[item.id] || 'align-full-width'))}
								</div>
								{(hasButton && 'book' === choices.button) || asksReach ? (
									<div className="uplifters-site-builder-blocks-site-setup-fields">
										{hasButton && 'book' === choices.button ? (
											<label className="is-wide">
												<span>{__('Your booking page (optional)', 'uplifters-site-builder-blocks')}</span>
												<input type="url" className="uplifters-site-builder-blocks-text-control" value={choices.booking} maxLength={500} placeholder="https://" onChange={(event) => set({ booking: event.target.value })} />
												<small>{__('Where people book you now, such as your booking app\'s page. Without one, the button opens your Contact page.', 'uplifters-site-builder-blocks')}</small>
											</label>
										) : null}
										{asksReach ? (
											<>
												<label>
													<span>{__('Phone', 'uplifters-site-builder-blocks')}</span>
													<input type="tel" className="uplifters-site-builder-blocks-text-control" value={choices.phone} maxLength={40} placeholder="+1 202 555 0143" onChange={(event) => set({ phone: event.target.value })} />
												</label>
												<label>
													<span>{__('Email', 'uplifters-site-builder-blocks')}</span>
													<input type="email" className="uplifters-site-builder-blocks-text-control" value={choices.email} maxLength={100} placeholder="hello@example.com" onChange={(event) => set({ email: event.target.value })} />
												</label>
												<small className="is-wide">
													{choices.phone && !callable(choices.phone)
														? __('Type the phone with a + and the country code first, for example +1 202 555 0143.', 'uplifters-site-builder-blocks')
														: __('Shown in your header, footer and Contact page. Leave one empty and it is left out.', 'uplifters-site-builder-blocks')}
												</small>
											</>
										) : null}
									</div>
								) : null}
							</>
						) : null}
					</div>
					<div className="uplifters-site-builder-blocks-site-setup-preview">
						<MiniSite {...site} sections={homeSections(plan, choices).slice(0, 1)} />
					</div>
				</div>
			);
		}

		case 'pages':
			return (
				<div className="uplifters-site-builder-blocks-site-setup-step">
					<StepHead title={__('Pages and finishing touches', 'uplifters-site-builder-blocks')} intro={__('Home is always made. Pick the others, and how your site starts.', 'uplifters-site-builder-blocks')} />
					<div className="uplifters-site-builder-blocks-site-setup-options">
						{path.pages.map((id) => [
							id,
							pageName(id, kind),
							{
								about: 'services' === choices.path ? __('Your story, your team, what clients say', 'uplifters-site-builder-blocks') : __('Your story, your numbers, what people say', 'uplifters-site-builder-blocks'),
								offer: offerHelp(kind),
								pricing: __('Your prices, and answers to common questions', 'uplifters-site-builder-blocks'),
								contact: kind.visit ? __('How to reach you, your opening hours and a map', 'uplifters-site-builder-blocks') : __('How to reach you and where you are', 'uplifters-site-builder-blocks'),
							}[id],
						]).map(([id, label, help]) => (
							<label key={id} className="uplifters-site-builder-blocks-site-setup-check">
								<input
									type="checkbox"
									checked={choices.pages.includes(id)}
									onChange={(event) => set({ pages: event.target.checked ? [...choices.pages, id] : choices.pages.filter((page) => page !== id) })}
								/>
								<span>
									<strong>{label}{'ours' === plan.pages[id]?.status ? <em>{__('Made before: kept and refreshed', 'uplifters-site-builder-blocks')}</em> : null}</strong>
									<small>{help}</small>
								</span>
							</label>
						))}
						<hr />
						<label className="uplifters-site-builder-blocks-site-setup-check">
							<input type="checkbox" checked={choices.front} onChange={(event) => set({ front: event.target.checked })} />
							<span>
								<strong>{__('Make Home my front page', 'uplifters-site-builder-blocks')}</strong>
								<small>
									{plan.front.current
										? sprintf(
											/* translators: %s: page title. */
											__('Instead of "%s", which stays as a page.', 'uplifters-site-builder-blocks'),
											plan.front.current
										)
										: __('What visitors see first at your address.', 'uplifters-site-builder-blocks')}
								</small>
							</span>
						</label>
						{plan.canHide ? (
							<label className="uplifters-site-builder-blocks-site-setup-check">
								<input type="checkbox" checked={choices.hide} onChange={(event) => set({ hide: event.target.checked })} />
								<span>
									<strong>{__('Keep my site hidden until I launch', 'uplifters-site-builder-blocks')}</strong>
									<small>{__('Visitors see a Coming Soon page; you see everything. Launch it from Home when you\'re ready.', 'uplifters-site-builder-blocks')}</small>
								</span>
							</label>
						) : null}
					</div>
				</div>
			);

		default: {
			const pageNames = ['home', ...choices.pages].map((id) => pageName(id, kind));

			return (
				<div className="uplifters-site-builder-blocks-site-setup-step is-split">
					<div>
						<StepHead title={__('Ready to build', 'uplifters-site-builder-blocks')} intro={__('Here is everything that will happen. You can undo all of it in one click.', 'uplifters-site-builder-blocks')} />
						<ul className="uplifters-site-builder-blocks-site-setup-review">
							<li><Dashicon icon={kind.icon} /><span>{sprintf(
								/* translators: 1: site name, 2: kind of site, e.g. "Restaurant & café". */
								__('%1$s (%2$s)', 'uplifters-site-builder-blocks'),
								choices.siteName || plan.siteName,
								kind.label
							)}</span></li>
							<li><Dashicon icon="art" /><span>{sprintf(
								/* translators: 1: color style, 2: feel. */
								__('%1$s colors, %2$s', 'uplifters-site-builder-blocks'),
								palette.label,
								feel.label.toLowerCase()
							)}</span></li>
							<li><Dashicon icon="admin-page" /><span>{sprintf(
								/* translators: %s: page names. */
								__('New pages: %s', 'uplifters-site-builder-blocks'),
								pageNames.join(', ')
							)}</span></li>
							{choices.front ? <li><Dashicon icon="admin-home" /><span>{choices.header && plan.blockTheme ? __('Home becomes your front page, built in the Front page template (Templates → Site templates)', 'uplifters-site-builder-blocks') : __('Home becomes your front page', 'uplifters-site-builder-blocks')}</span></li> : null}
							{choices.front && 'posts' === kind.highlight && choices.pages.includes('offer') ? <li><Dashicon icon="admin-post" /><span>{sprintf(
								/* translators: %s: the blog page's title, e.g. "Blog". */
								__('%s becomes your posts page: every post, newest first, with page links', 'uplifters-site-builder-blocks'),
								kind.page
							)}</span></li> : null}
							{choices.header && plan.blockTheme ? (
								<>
									<li><Dashicon icon="align-full-width" /><span>{{
										classic: __('Header with your logo, a menu of your pages and search', 'uplifters-site-builder-blocks'),
										/* translators: %s: the header button's words, e.g. "Book a table". */
										button: sprintf(__('Header with a menu of your pages and a "%s" button', 'uplifters-site-builder-blocks'), parts.button),
										/* translators: %s: the header button's words, e.g. "Book a table". */
										topbar: sprintf(__('Header with a contact bar, a menu of your pages and a "%s" button', 'uplifters-site-builder-blocks'), parts.button),
									}[parts.header]}</span></li>
									<li><Dashicon icon="align-wide" /><span>{{
										classic: __('Footer with your logo, pages and copyright', 'uplifters-site-builder-blocks'),
										hours: __('Footer with your opening hours, "Open now" and contact details', 'uplifters-site-builder-blocks'),
										/* translators: %s: the call to action's words, e.g. "Start a project". */
										cta: sprintf(__('Footer with a "%s" call to action', 'uplifters-site-builder-blocks'), kind.cta),
									}[parts.footer]}</span></li>
								</>
							) : null}
							{choices.hide && plan.canHide ? <li><Dashicon icon="hidden" /><span>{__('Hidden behind Coming Soon until you launch', 'uplifters-site-builder-blocks')}</span></li> : null}
						</ul>
						<p className="uplifters-site-builder-blocks-site-setup-promise">
							<Dashicon icon="shield" />
							{__('Your existing pages, posts and products are never touched.', 'uplifters-site-builder-blocks')}
						</p>
					</div>
					<div className="uplifters-site-builder-blocks-site-setup-preview">
						<MiniSite {...site} sections={homeSections(plan, choices)} />
					</div>
				</div>
			);
		}
	}
}

/**
 * A step's title and line.
 *
 * @param {Object} props
 * @param {string} props.title Title.
 * @param {string} props.intro Line.
 */
function StepHead({ title, intro }) {
	return (
		<div className="uplifters-site-builder-blocks-site-setup-head">
			<h3>{title}</h3>
			<p>{intro}</p>
		</div>
	);
}

/**
 * The logo: chosen from the Media Library, its colors picked out.
 *
 * @param {Object}   props
 * @param {Object}   props.logo     { id, url }.
 * @param {Function} props.onChange Called with the logo and, when found, its colors.
 */
function LogoPicker({ logo, onChange }) {
	const [reading, setReading] = useState(false);

	const choose = () => {
		if (!window.wp?.media) { return; }

		const frame = window.wp.media({
			title: __('Your logo', 'uplifters-site-builder-blocks'),
			button: { text: __('Use this logo', 'uplifters-site-builder-blocks') },
			multiple: false,
			library: { type: 'image' },
		});

		frame.on('select', async () => {
			const attachment = frame.state().get('selection').first().toJSON();
			const chosen = { id: Number(attachment.id) || 0, url: attachment.sizes?.medium?.url || attachment.url || '' };

			setReading(true);
			const colors = await colorsFromImage(chosen.url).catch(() => null);

			setReading(false);
			onChange(chosen, colors);
		});

		frame.open();
	};

	return (
		<div className="uplifters-site-builder-blocks-site-setup-logo">
			<span>{__('Logo', 'uplifters-site-builder-blocks')}</span>
			<div>
				<span className="uplifters-site-builder-blocks-site-setup-logo-box">
					{logo.url ? <img src={logo.url} alt="" /> : <Dashicon icon="format-image" />}
				</span>
				<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" onClick={choose}>
					{logo.url ? __('Change logo', 'uplifters-site-builder-blocks') : __('Choose logo', 'uplifters-site-builder-blocks')}
				</button>
				{logo.url ? (
					<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-link" onClick={() => onChange({ id: 0, url: '' }, null)}>
						{__('Remove', 'uplifters-site-builder-blocks')}
					</button>
				) : null}
				{reading ? <small>{__('Reading your colors…', 'uplifters-site-builder-blocks')}</small> : <small>{__('We pick your colors from it.', 'uplifters-site-builder-blocks')}</small>}
			</div>
		</div>
	);
}

/**
 * While it builds: the steps ticking off beside the site taking shape.
 *
 * @param {Object}   props
 * @param {Object}   props.plan     Plan.
 * @param {Object}   props.choices  Choices.
 * @param {Array}    props.progress Steps as { id, label, state, done }.
 * @param {string}   props.error    What went wrong, if anything did.
 * @param {Function} props.onClose  Closes the flow, once a step has failed.
 */
function Building({ plan, choices, progress, error, onClose }) {
	const kind = chosenKind(plan, choices);
	const feel = plan.feels.find((item) => item.id === choices.feel) || plan.feels[0];
	const sections = homeSections(plan, choices);
	const finished = progress.filter((item) => 'done' === item.state).length;
	// The header, the sections and the footer.
	const parts = sections.length + 2;

	return (
		<div className="uplifters-site-builder-blocks-site-setup-step is-split">
			<div>
				{error ? (
					<>
						<StepHead title={__('Your site is not finished.', 'uplifters-site-builder-blocks')} intro={__('A step could not finish. Everything done so far is kept: build it again, or undo it, from its card in the dashboard.', 'uplifters-site-builder-blocks')} />
						<p className="uplifters-site-builder-blocks-inline-notice is-error" role="alert">{error}</p>
						<div>
							<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-primary" onClick={onClose}>
								{__('Back to the dashboard', 'uplifters-site-builder-blocks')}
							</button>
						</div>
					</>
				) : <StepHead title={__('Building your site…', 'uplifters-site-builder-blocks')} intro={__('This takes a few seconds. Please keep this window open.', 'uplifters-site-builder-blocks')} />}
				<ol className="uplifters-site-builder-blocks-site-setup-progress">
					{progress.map((item) => (
						<li key={item.id} className={`is-${item.state}`}>
							<span aria-hidden="true">
								{'done' === item.state ? <Dashicon icon="yes" /> : null}
								{'failed' === item.state ? <Dashicon icon="no-alt" /> : null}
							</span>
							<div>
								<strong>{item.label}</strong>
								{item.done ? <small>{item.done}</small> : null}
							</div>
						</li>
					))}
				</ol>
			</div>
			<div className="uplifters-site-builder-blocks-site-setup-preview is-building">
				<MiniSite kind={kind} palette={chosenPalette(plan, choices)} feel={feel} sections={sections} pages={choices.pages.map((id) => pageName(id, kind))} siteName={choices.siteName} logo={choices.logo.url} {...(choices.header ? chosenParts(plan, choices) : {})} reveal={Math.round((finished / Math.max(1, progress.length)) * parts)} />
			</div>
		</div>
	);
}

/**
 * The reveal: the finished site, drawn section by section, with what's next:
 * a store too, when this site may have one.
 *
 * @param {Object}   props
 * @param {Object}   props.plan    Plan.
 * @param {Object}   props.choices Choices.
 * @param {string}   props.home    The site's address.
 * @param {Function} props.onClose Closes the flow.
 * @param {Function} props.onStore Closes it and opens Set up my store.
 */
function Reveal({ plan, choices, home, onClose, onStore }) {
	const kind = chosenKind(plan, choices);
	const feel = plan.feels.find((item) => item.id === choices.feel) || plan.feels[0];
	const sections = homeSections(plan, choices);
	const parts = sections.length + 2;
	const [shown, setShown] = useState(0);

	useEffect(() => {
		if (shown >= parts) { return undefined; }

		const timer = window.setTimeout(() => setShown(shown + 1), 0 === shown ? 300 : 260);

		return () => window.clearTimeout(timer);
	}, [shown, parts]);

	return (
		<div className="uplifters-site-builder-blocks-site-setup-reveal">
			<div className="uplifters-site-builder-blocks-site-setup-reveal-text">
				<motion.span className="uplifters-site-builder-blocks-site-setup-reveal-badge" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, ease: EASE, delay: 0.1 }}>
					<Dashicon icon="yes" />
				</motion.span>
				<h3>{__('Your site is ready.', 'uplifters-site-builder-blocks')}</h3>
				<p>
					{choices.hide && plan.canHide
						? __('Visitors see your Coming Soon page until you press Launch on Home. You see everything.', 'uplifters-site-builder-blocks')
						: __('It\'s live at your address. Every page is made of blocks: click any word to change it.', 'uplifters-site-builder-blocks')}
				</p>
				<div className="uplifters-site-builder-blocks-site-setup-reveal-actions">
					<a className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-primary" href={home} target="_blank" rel="noopener noreferrer">
						<Dashicon icon="external" />
						{__('View your site', 'uplifters-site-builder-blocks')}
					</a>
					<a className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" href={plan.urls.pages}>
						<Dashicon icon="admin-page" />
						{__('Edit your pages', 'uplifters-site-builder-blocks')}
					</a>
					<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" onClick={onClose}>
						{__('Back to the dashboard', 'uplifters-site-builder-blocks')}
					</button>
				</div>
				{plan.hasStore && plan.storeApp ? (
					<div className="uplifters-site-builder-blocks-site-setup-reveal-store">
						<Dashicon icon="store" />
						<span>
							<strong>{__('Also sell online?', 'uplifters-site-builder-blocks')}</strong>
							<small>{__('Add a store to this site: shop, product, cart and account pages, in your colors.', 'uplifters-site-builder-blocks')}</small>
						</span>
						<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-primary is-store" onClick={onStore}>
							{__('Set up my store', 'uplifters-site-builder-blocks')}
						</button>
					</div>
				) : null}
			</div>
			<div className="uplifters-site-builder-blocks-site-setup-preview is-reveal">
				<MiniSite kind={kind} palette={chosenPalette(plan, choices)} feel={feel} sections={sections} pages={choices.pages.map((id) => pageName(id, kind))} siteName={choices.siteName} logo={choices.logo.url} {...(choices.header ? chosenParts(plan, choices) : {})} reveal={shown} />
			</div>
		</div>
	);
}
