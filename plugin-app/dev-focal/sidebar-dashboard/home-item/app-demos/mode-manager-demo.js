import { __, sprintf } from '@wordpress/i18n';

import { demoBars as bars, demoPart as part } from '../../dashboard-header';

/*
 * Coming Soon & Maintenance, as shown in Home's spotlight. Laid out by AppSpotlight in
 * app-spotlight.js; the demo is placed, drawn and timed in
 * mode-manager-demo.css.
 */

/**
 * A grey website, and the four site modes picked from a list in turn: each
 * spreads its page over the site in full colour (Coming Soon, Under
 * Construction, Maintenance, then Private, which asks visitors to log
 * in), then Off opens the site again. Drawn inside the demo window
 * AppSpotlight gives it, which adds the cursor.
 */
function ModeManagerDemo() {
	const modes = [
		__('Off', 'uplifters-site-builder-blocks'),
		__('Coming Soon', 'uplifters-site-builder-blocks'),
		__('Under Construction', 'uplifters-site-builder-blocks'),
		__('Maintenance', 'uplifters-site-builder-blocks'),
		__('Private', 'uplifters-site-builder-blocks'),
	];

	return (
		<>
			<div className={part('bar')}>{bars(3)}</div>

			<div className={part('inserter')}>
				{modes.map((label) => <span key={label} className={part('chip')}><i /><em>{label}</em></span>)}
				<span className={part('mark')}><span className={part('ripple')} /></span>
			</div>

			<div className={part('canvas')} />

			<div className={part('page')}>
				{/* The website, grey: a header, a hero and three cards. */}
				{bars(5)}

				{/* Coming Soon: a title, a countdown and an email field. */}
				<span className={part('mm-soon')}><b /><i /><s>{bars(4)}</s><u /></span>

				{/* Under Construction: a cone, a title and a progress bar. */}
				<span className={part('mm-build')}>
					<u><svg viewBox="0 0 24 24"><path d="M12 3 6.5 19h11z" fill="#fff" /><path d="M8.7 12.5h6.6M7.6 15.8h8.8" stroke="#e07a0b" strokeWidth="1.8" /><path d="M4 20.5h16" stroke="#fff" strokeWidth="2" strokeLinecap="round" /></svg></u>
					<b /><i /><s />
				</span>

				{/* Maintenance: a turning gear and a title. */}
				<span className={part('mm-fix')}>
					<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.6" fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="3.2 2.77" /><circle cx="12" cy="12" r="6" fill="#fff" /><circle cx="12" cy="12" r="2.6" fill="#f0952a" /></svg>
					<b /><i />
				</span>

				{/* Private: a lock over a login card. */}
				<span className={part('mm-lock')}>
					<u><svg viewBox="0 0 24 24"><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#fff" strokeWidth="2.4" /><rect x="5.5" y="11" width="13" height="9.5" rx="2" fill="#fff" /></svg></u>
					<s><i /><i /><b /></s>
				</span>
			</div>
		</>
	);
}

/**
 * The status line while modes are on, naming them.
 *
 * @param {Array} labels Labels of the modes that are on.
 * @return {string} Status line.
 */
function modesOnLabel(labels) {
	if (1 === labels.length) {
		/* translators: %s: a mode, such as Maintenance. */
		return sprintf(__('%s is on for visitors.', 'uplifters-site-builder-blocks'), labels[0]);
	}

	return sprintf(
		/* translators: 1: modes, such as Maintenance; 2: one more mode, such as Holiday. */
		__('%1$s and %2$s are on for visitors.', 'uplifters-site-builder-blocks'),
		labels.slice(0, -1).join(', '),
		labels[labels.length - 1]
	);
}

/**
 * @param {Object} context         Dashboard data the spotlight draws on.
 * @param {Object} context.app     The app, from PHP (DashboardApps).
 * @param {Array}  context.modesOn Labels of the modes that are on.
 * @return {Object} The app's pitch for AppSpotlight: its copy,
 *                  benefits, steps, status line and demo.
 */
export function modeManagerPitch( { app: product, modesOn = [] } ) {
	let status = null;

	if (!product.enabled) {
		status = { tone: 'warning', label: __('Switched off, so your site is open to everyone.', 'uplifters-site-builder-blocks') };
	} else if (modesOn.length) {
		status = { tone: 'live', label: modesOnLabel(modesOn) };
	}

	return {
		kicker: __('Site modes · Shop pause', 'uplifters-site-builder-blocks'),
		title: __('Close your site while you work.', 'uplifters-site-builder-blocks'),
		pitch: __('Coming soon, under construction, maintenance or private, plus a holiday pause for your shop’s checkout.', 'uplifters-site-builder-blocks'),
		benefits: [
			__('Four site modes, one at a time', 'uplifters-site-builder-blocks'),
			__('Ready-made page designs', 'uplifters-site-builder-blocks'),
			__('A page of its own for each mode', 'uplifters-site-builder-blocks'),
		],
		steps: [
			__('Choose a page for the mode', 'uplifters-site-builder-blocks'),
			__('Preview it', 'uplifters-site-builder-blocks'),
			__('Tick Active, then save', 'uplifters-site-builder-blocks'),
		],
		demoLabel: __('A grey website turns into a Coming Soon page, then Under Construction, Maintenance and Private, then opens again.', 'uplifters-site-builder-blocks'),
		status,
		Demo: ModeManagerDemo,
	};
}
