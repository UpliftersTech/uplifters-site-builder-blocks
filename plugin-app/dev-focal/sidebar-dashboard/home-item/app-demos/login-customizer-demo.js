import { __ } from '@wordpress/i18n';

import { demoBars as bars, demoPart as part } from '../../dashboard-header';

/*
 * Login Customizer, as shown in Home's spotlight. Laid out by AppSpotlight in
 * app-spotlight.js; the demo is placed, drawn and timed in
 * login-customizer-demo.css.
 */

/**
 * WordPress's plain grey login screen takes on a brand, one setting from
 * the list at a time: the background, the logo, the form (moved left, its
 * corners rounded, a shadow), the button. Then a password is typed and Log
 * In clicked. Drawn inside the demo window AppSpotlight gives it, which
 * adds the cursor and glow.
 */
function LoginCustomizerDemo() {
	const settings = [
		__('Background', 'uplifters-site-builder-blocks'),
		__('Logo', 'uplifters-site-builder-blocks'),
		__('Form', 'uplifters-site-builder-blocks'),
		__('Button', 'uplifters-site-builder-blocks'),
	];

	return (
		<>
			<div className={part('bar')}>{bars(3)}</div>

			<div className={part('inserter')}>
				{settings.map((label) => <span key={label} className={part('chip')}><i /><em>{label}</em></span>)}
				<span className={part('mark')}><span className={part('ripple')} /></span>
			</div>

			{/* WordPress's grey background, and the brand's over it. */}
			<div className={part('canvas')} />
			<div className={part('lc-bg')} />

			{/* The login column: logo, form and the links under it. */}
			<div className={part('lc-login')}>
				<span className={part('lc-wp')}>W</span>
				<span className={part('lc-logo')}><svg viewBox="0 0 24 24"><path d="M7 15.5 12 9l5 6.5" /></svg></span>
				<span className={part('lc-shadow')} />
				{/* Two labelled fields (the password one gets typed in), Remember Me, and the button, WordPress's then the brand's. */}
				<div className={part('lc-card')}>
					<i /><s /><i /><s><u /></s><em /><b /><b><span className={part('ripple')} /></b>
				</div>
				<small />
			</div>

			<div className={part('lc-wash')} />
		</>
	);
}

/**
 * @param {Object} context      Dashboard data the spotlight draws on.
 * @param {Object} context.app  The app, from PHP (DashboardApps).
 * @param {Object} context.urls Dashboard URLs.
 * @return {Object} The app's pitch for AppSpotlight: its copy,
 *                  benefits, steps, status line, the login page link and
 *                  demo.
 */
export function loginCustomizerPitch( { app: product, urls } ) {
	return {
		kicker: __('Login page · Your brand', 'uplifters-site-builder-blocks'),
		title: __('Make the login page yours.', 'uplifters-site-builder-blocks'),
		pitch: __('Your logo, colors, background and form layout on the WordPress login screen.', 'uplifters-site-builder-blocks'),
		benefits: [
			__('Preview on desktop and phone', 'uplifters-site-builder-blocks'),
			__('Ready-made looks in one click', 'uplifters-site-builder-blocks'),
			__('Covers every login screen', 'uplifters-site-builder-blocks'),
		],
		steps: [
			__('Add your logo', 'uplifters-site-builder-blocks'),
			__('Pick your colors', 'uplifters-site-builder-blocks'),
			__('Open the login page', 'uplifters-site-builder-blocks'),
		],
		demoLabel: __('A plain grey login screen takes on a brand’s background, logo, form and button.', 'uplifters-site-builder-blocks'),
		status: product.enabled
			? null
			: { tone: 'warning', label: __('Switched off, so the login page looks like WordPress’s default.', 'uplifters-site-builder-blocks') },
		// Opens in a new tab, so it keeps the ↗ icon.
		actions: [
			{ label: __('Open login page', 'uplifters-site-builder-blocks'), href: urls.login, newTab: true },
		],
		Demo: LoginCustomizerDemo,
	};
}
