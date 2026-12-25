import { __ } from '@wordpress/i18n';

import { cn } from '../../dashboard-header';

/*
 * A miniature of the site Build my website and Build my service site make:
 * the header, the home page's sections in the chosen layout, the footer, in
 * the kind's own words, the chosen colors, type and corners. The same
 * sections, in the same order, as SiteSections (site-sections.php) writes
 * them, drawn with CSS only.
 *
 * Sized with container units (site-setup.css), so one drawing fits any box:
 * the brand step's preview, the four layouts side by side, the reveal.
 *
 * `reveal` shows only the first so many parts (the header counts as one,
 * the footer as the last), for the build and the reveal; leave it out for
 * all of them.
 *
 * The header and footer are drawn as the chosen SiteParts designs
 * (site-parts.php): the header with a search box, a button or a contact bar
 * over the button; the footer as one row, three columns with the opening
 * hours, or a call to action band over the row.
 */

/**
 * @param {Object}   props
 * @param {Object}   props.kind     Kind from the plan (words, and the picture heroes' picture).
 * @param {Object}   props.palette  { brand, hero }.
 * @param {Object}   props.feel     { font, radius }.
 * @param {string[]} props.sections The home page's sections; "highlight" is the kind's own.
 * @param {string[]} props.pages    The menu's pages after Home, by name.
 * @param {string}   props.siteName Site name.
 * @param {string}   props.logo     Logo URL, or ''.
 * @param {number}   props.reveal   How many parts to show; all when left out.
 * @param {string}   props.header   classic, button or topbar.
 * @param {string}   props.footer   classic, hours or cta.
 * @param {string}   props.button   The header button's words.
 * @param {string}   props.reach    The contact bar's words.
 */
export function MiniSite({ kind, palette, feel, sections, pages = [], siteName, logo, reveal, header = 'classic', footer = 'classic', button = '', reach = '' }) {
	const { brand, hero } = palette;
	const parts = ['header', ...sections.map((id) => ('highlight' === id ? kind.highlight : id)), 'footer'];
	const shown = 'number' === typeof reveal ? reveal : parts.length;
	const style = {
		'--mini-primary': brand.primary,
		'--mini-accent': brand.accent,
		'--mini-light': brand.light,
		'--mini-dark': brand.dark,
		'--mini-hero': `linear-gradient(135deg, ${hero[0]} 0%, ${hero[1]} 55%, ${hero[2]} 100%)`,
		'--mini-radius': `${Math.min(24, Number(feel?.radius) || 0) / 12}cqw`,
		fontFamily: feel?.font || undefined,
	};
	const name = siteName || __('Your site', 'uplifters-site-builder-blocks');

	const draw = (part) => {
		switch (part) {
			case 'header':
				return (
					<>
						{'topbar' === header ? (
							<div className="mini-topbar">
								<span>{reach || kind.intro}</span>
								<span className="mini-dots"><i /><i /></span>
							</div>
						) : null}
						<div className="mini-header">
							{logo ? <img src={logo} alt="" /> : <b>{name}</b>}
							<nav>{[__('Home', 'uplifters-site-builder-blocks'), ...pages].map((page) => <span key={page}>{page}</span>)}</nav>
							{'classic' === header ? <em className="mini-search" /> : <i className="mini-cta">{button || kind.cta}</i>}
						</div>
					</>
				);
			case 'hero-center':
				return (
					<div className="mini-band is-hero is-center">
						<small>{kind.kicker}</small>
						<h1>{kind.title}</h1>
						<p>{kind.intro}</p>
						<div className="mini-buttons"><i className="is-white">{kind.cta}</i><i className="is-ghost">{kind.offer}</i></div>
					</div>
				);
			case 'hero-split':
				return (
					<div className="mini-split">
						<div>
							<small>{kind.kicker}</small>
							<h1>{kind.title}</h1>
							<p>{kind.intro}</p>
							<div className="mini-buttons"><i className="is-primary">{kind.cta}</i></div>
						</div>
						<div className="mini-card is-light">
							<h3>{kind.offer}</h3>
							<ul>{kind.items.map((item) => <li key={item}>{item}</li>)}</ul>
						</div>
					</div>
				);
			case 'hero-dark':
				return (
					<div className="mini-band is-dark">
						<small>{name}</small>
						<h1>{kind.title}</h1>
						<p>{kind.intro}</p>
						<div className="mini-buttons"><i className="is-accent">{kind.cta}</i></div>
					</div>
				);
			case 'hero-picture':
				return (
					<div className="mini-split is-picture">
						<div>
							<small>{kind.kicker}</small>
							<h1>{kind.title}</h1>
							<p>{kind.intro}</p>
							<div className="mini-buttons"><i className="is-primary">{kind.cta}</i></div>
						</div>
						<img src={kind.picture} alt="" />
					</div>
				);
			case 'hero-cover':
				return (
					<div className="mini-band is-cover is-center" style={{ '--mini-picture': `url(${kind.picture})` }}>
						<small>{kind.kicker}</small>
						<h1>{kind.title}</h1>
						<p>{kind.intro}</p>
						<div className="mini-buttons"><i className="is-white">{kind.cta}</i><i className="is-ghost">{kind.offer}</i></div>
					</div>
				);
			case 'features':
				return (
					<div className="mini-features">
						<h2>{kind.offer}</h2>
						<div>
							{kind.items.map((item, index) => (
								<div key={item} className="mini-card">
									<em>{String(index + 1).padStart(2, '0')}</em>
									<h3>{item}</h3>
									<p><u /><u /></p>
								</div>
							))}
						</div>
					</div>
				);
			case 'about':
				return (
					<div className="mini-about">
						<div><small>{'me' === kind.voice ? __('About me', 'uplifters-site-builder-blocks') : __('About us', 'uplifters-site-builder-blocks')}</small><h2>{name}</h2></div>
						<p><u /><u /><u /><u /></p>
					</div>
				);
			case 'stats':
				return (
					<div className="mini-band is-hero is-stats">
						{kind.stats.map((stat, index) => <span key={index}><b>{stat}</b><u /></span>)}
					</div>
				);
			case 'testimonials':
				return (
					<div className="mini-quotes">
						<h2>{__('What people say', 'uplifters-site-builder-blocks')}</h2>
						<div><span><u /><u /><b /></span><span><u /><u /><b /></span><span><u /><u /><b /></span></div>
					</div>
				);
			case 'process':
				return (
					<div className="mini-process">
						<h2>{__('How it works', 'uplifters-site-builder-blocks')}</h2>
						<ol>{[1, 2, 3].map((number) => <li key={number}><b>{number}</b><u /></li>)}</ol>
					</div>
				);
			case 'menu':
				return (
					<div className="mini-features">
						<h2>{kind.offer}</h2>
						<div>
							{kind.menu.map(([course, dishes]) => (
								<div key={course} className="mini-card">
									<h3>{course}</h3>
									{dishes.slice(0, 2).map(([dish, price]) => <span key={dish} className="mini-dish"><span>{dish}</span><b>{price}</b></span>)}
								</div>
							))}
						</div>
					</div>
				);
			case 'work':
				return (
					<div className="mini-work">
						<h2>{__('Selected work', 'uplifters-site-builder-blocks')}</h2>
						<div>{kind.projects.slice(0, 6).map((project, index) => <span key={project} className={`is-tone-${index % 3}`}>{project}</span>)}</div>
					</div>
				);
			case 'events':
				return (
					<div className="mini-features">
						<h2>{__('What\'s on', 'uplifters-site-builder-blocks')}</h2>
						<div>
							{kind.events.map((event) => (
								<div key={event} className="mini-card">
									<em><u /></em>
									<h3>{event}</h3>
									<div className="mini-buttons"><i className="is-primary">{kind.cta}</i></div>
								</div>
							))}
						</div>
					</div>
				);
			case 'posts':
				return (
					<div className="mini-posts">
						<h2>{__('Latest posts', 'uplifters-site-builder-blocks')}</h2>
						<div>{[1, 2, 3].map((post) => <span key={post}><i /><u /><u /></span>)}</div>
					</div>
				);
			case 'pricing':
				return (
					<div className="mini-features">
						<h2>{__('Prices', 'uplifters-site-builder-blocks')}</h2>
						<div>
							{kind.plans.map(([plan, price], index) => (
								<div key={plan} className={cn('mini-card', 1 === index && 'is-main')}>
									<em>{plan}</em>
									<h2>{price}</h2>
									<p><u /><u /></p>
								</div>
							))}
						</div>
					</div>
				);
			case 'faq':
				return (
					<div className="mini-faq">
						<h2>{__('Questions, answered', 'uplifters-site-builder-blocks')}</h2>
						<ul>{kind.faq.slice(0, 3).map((question) => <li key={question}><span>{question}</span><b>+</b></li>)}</ul>
					</div>
				);
			case 'cta':
				return (
					<div className="mini-band is-primary is-center">
						<h2>{__('Ready when you are.', 'uplifters-site-builder-blocks')}</h2>
						<div className="mini-buttons"><i className="is-white">{kind.cta}</i></div>
					</div>
				);
			case 'contact-band':
				return (
					<div className="mini-band is-light">
						<h2>{__('Let\'s talk.', 'uplifters-site-builder-blocks')}</h2>
						<div className="mini-buttons"><i className="is-dark">{kind.cta}</i></div>
					</div>
				);
			case 'footer':
				if ('hours' === footer) {
					return (
						<div className="mini-footer is-hours">
							<div><b>{name}</b><u /><u /><em>{reach || '→ · · ·'}</em></div>
							<div>
								<strong>{__('Opening hours', 'uplifters-site-builder-blocks')}</strong>
								<span className="mini-open"><i />{__('Open now', 'uplifters-site-builder-blocks')}</span>
								<u /><u /><u />
							</div>
							<div><strong>{__('Pages', 'uplifters-site-builder-blocks')}</strong><u /><u /><u /></div>
						</div>
					);
				}

				return (
					<>
						{'cta' === footer ? (
							<div className="mini-footer-cta">
								<h3>{__('Ready when you are.', 'uplifters-site-builder-blocks')}</h3>
								<i className="mini-cta">{kind.cta}</i>
							</div>
						) : null}
						<div className="mini-footer">
							<b>{name}</b>
							<span><u /><u /><u /></span>
						</div>
					</>
				);
			default:
				return null;
		}
	};

	return (
		<div className="uplifters-site-builder-blocks-mini-site" style={style}>
			<div className="mini-chrome" aria-hidden="true"><i /><i /><i /></div>
			<div className="mini-page">
				{parts.map((part, index) => (
					<div key={part} className={cn('mini-part', `is-${part}`, index < shown ? 'is-shown' : 'is-waiting')}>
						{draw(part)}
					</div>
				))}
			</div>
		</div>
	);
}
