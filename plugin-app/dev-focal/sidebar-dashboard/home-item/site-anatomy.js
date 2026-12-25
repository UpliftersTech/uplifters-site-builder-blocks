import { useEffect, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

import { cn, Dashicon } from '../dashboard-header';
import { useNav } from '../dashboard-nav';

/*
 * The site anatomy: the whole plugin in one picture. A website, each part
 * of it lit by the app that powers it: the header and footer (Templates),
 * the page, its sections and the shop (Site & Store Builder), the login
 * screen (Login Customizer) and the Coming Soon sign over it all (Coming
 * Soon & Maintenance). Under it, the four apps by name, so it is plain
 * that there are four.
 *
 * On its own it walks through the apps, one every few seconds: the app's
 * part of the picture lights up and plays a short animation, and its tile
 * fills as it goes. Pointing at a part or a tile holds it there; a tile
 * opens its app. Every part and tile is a button, so the keyboard walks it
 * too. Styled in
 * home-screen.css.
 */

/** The parts of the picture, in walking order, by app. */
const ZONES = ['site-builder', 'templates', 'mode-manager', 'login-customizer'];

/** Seconds each app is lit while walking. */
const STEP = 3.4;

/** Each app's part in the picture, in a few words. */
const ROLES = {
	'site-builder': __('Pages and your whole store', 'uplifters-site-builder-blocks'),
	templates: __('Page looks, headers, footers, sections', 'uplifters-site-builder-blocks'),
	'mode-manager': __('Hide the site while you build', 'uplifters-site-builder-blocks'),
	'login-customizer': __('Your brand on the login page', 'uplifters-site-builder-blocks'),
};

/**
 * @param {Object} props
 * @param {Array}  props.apps Apps from PHP.
 */
export function SiteAnatomy({ apps }) {
	const { navigate } = useNav();
	const byId = Object.fromEntries(apps.map((app) => [app.id, app]));
	const zones = ZONES.filter((id) => byId[id]);
	const [active, setActive] = useState(zones[0] || '');
	const [held, setHeld] = useState(false);
	const rootRef = useRef(null);

	// Walks through the apps while nobody is pointing, and the picture is on screen.
	useEffect(() => {
		if (held || zones.length < 2) { return undefined; }

		const timer = window.setTimeout(() => {
			setActive((current) => zones[(zones.indexOf(current) + 1) % zones.length]);
		}, STEP * 1000);

		return () => window.clearTimeout(timer);
	}, [active, held, zones]);

	const point = (id) => ({
		onMouseEnter: () => {
			setHeld(true);
			setActive(id);
		},
		onFocus: () => {
			setHeld(true);
			setActive(id);
		},
		onClick: () => navigate({ screen: 'apps', app: id }),
		'aria-label': byId[id]?.label,
		className: cn('uplifters-site-builder-blocks-anatomy-zone', `is-${id}`, `uplifters-site-builder-blocks-product-${id}`, active === id && 'is-active'),
		type: 'button',
	});

	return (
		<div
			ref={rootRef}
			className={cn('uplifters-site-builder-blocks-anatomy', held && 'is-held')}
			onMouseLeave={() => setHeld(false)}
		>
			<div className="uplifters-site-builder-blocks-anatomy-stage">
			<div className="uplifters-site-builder-blocks-anatomy-frame">
				<div className="uplifters-site-builder-blocks-anatomy-chrome" aria-hidden="true">
					<i /><i /><i />
					<span>{__('your-site.com', 'uplifters-site-builder-blocks')}</span>
				</div>

				<div className="uplifters-site-builder-blocks-anatomy-page">
					{byId.templates ? (
						<button {...point('templates')}>
							<span className="uplifters-site-builder-blocks-anatomy-header" aria-hidden="true">
								<b />
								<em><u /><u /><u /><u /></em>
								<s />
							</span>
						</button>
					) : null}

					{byId['site-builder'] ? (
						<button {...point('site-builder')}>
							<span className="uplifters-site-builder-blocks-anatomy-hero" aria-hidden="true">
								<i /><i /><i />
								<span><b /><b /></span>
							</span>
							<span className="uplifters-site-builder-blocks-anatomy-cards" aria-hidden="true"><i /><i /><i /></span>
							<span className="uplifters-site-builder-blocks-anatomy-shop" aria-hidden="true">
								<i><u /></i><i><u /></i><i><u /></i><i><u /></i>
							</span>
						</button>
					) : null}

					{byId.templates ? (
						<button {...point('templates')} aria-hidden="true" tabIndex={-1} className={cn('uplifters-site-builder-blocks-anatomy-zone', 'is-footer', 'uplifters-site-builder-blocks-product-templates', 'templates' === active && 'is-active')}>
							<span className="uplifters-site-builder-blocks-anatomy-footer"><i /><i /><i /></span>
						</button>
					) : null}
				</div>

				{byId['mode-manager'] ? (
					<button {...point('mode-manager')}>
						<span className="uplifters-site-builder-blocks-anatomy-sign" aria-hidden="true">
							<Dashicon icon="hammer" />
							{__('Coming soon', 'uplifters-site-builder-blocks')}
						</span>
					</button>
				) : null}
			</div>

			{byId['login-customizer'] ? (
				<button {...point('login-customizer')}>
					<span className="uplifters-site-builder-blocks-anatomy-login" aria-hidden="true">
						<b />
						<i /><i />
						<s />
					</span>
				</button>
			) : null}
			</div>

			{/* The four apps by name; the lit one fills while the picture walks. */}
			<ul className="uplifters-site-builder-blocks-anatomy-apps" aria-label={__('The apps', 'uplifters-site-builder-blocks')}>
				{zones.map((id) => (
					<li key={id}>
						<button
							type="button"
							className={cn('uplifters-site-builder-blocks-anatomy-app', `uplifters-site-builder-blocks-product-${id}`, active === id && 'is-active')}
							onMouseEnter={() => {
								setHeld(true);
								setActive(id);
							}}
							onFocus={() => {
								setHeld(true);
								setActive(id);
							}}
							onClick={() => navigate({ screen: 'apps', app: id })}
							aria-current={active === id ? 'true' : undefined}
						>
							<span className="uplifters-site-builder-blocks-anatomy-app-icon" aria-hidden="true"><Dashicon icon={byId[id].icon} /></span>
							<span className="uplifters-site-builder-blocks-anatomy-app-text">
								<strong>{byId[id].label}</strong>
								<small>{ROLES[id] || ''}</small>
							</span>
							{active === id && !held ? <i key={id} style={{ animationDuration: `${STEP}s` }} aria-hidden="true" /> : null}
						</button>
					</li>
				))}
			</ul>

		</div>
	);
}
