import { useEffect, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { AnimatePresence, motion } from 'motion/react';

import {
	cn,
	Dashicon,
	demoBars as bars,
	demoPart as dp,
	EASE,
	SubTabs,
	useInView,
} from '../../dashboard-header';

/*
 * Home's block powers: what every block can do, across the whole site, in
 * four groups shown as folder tabs over one framed pane, like the apps
 * spotlight.
 * Each group is a hero with its title, one line and button over a demo
 * window per feature, side by side, all playing at once, each captioned
 * with its name and icon.
 *
 * The pane, hero and demo window are the spotlight's (app-spotlight.css);
 * the demos are drawn in their shared parts. Everything plays for every
 * visitor, and pauses only while off screen. A group's colours are the
 * product colour properties, set by uplifters-site-builder-blocks-control-{id}.
 * Colours, layout and demos are in block-powers.css.
 */

const ID_PREFIX = 'uplifters-site-builder-blocks-home-powers';

/**
 * Class name of a part of this tab (block-powers.css).
 *
 * @param {string} name Part name, such as 'rs-screen'.
 * @return {string} Class name.
 */
const part = (name) => `${ID_PREFIX}-${name}`;

/** How the responsive and order demos move their pages between screens. */
const LAYOUT = { duration: 0.55, ease: EASE };

/** Device buttons for a demo's toolbar. */
const DEVICE_ICONS = {
	desktop: <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></svg>,
	tablet: <svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M11 17.5h2" /></svg>,
	mobile: <svg viewBox="0 0 24 24"><rect x="7" y="3" width="10" height="18" rx="2" /><path d="M11 17.5h2" /></svg>,
};

/*
 * The three screens of the responsive demo, with the CSS it shows for each
 * at the frontend's breakpoints (responsive-frontend.css).
 */
const SCREENS = [
	{ id: 'desktop', query: 'min-width: 1025px', fontSize: 48, columns: 3, padding: 80 },
	{ id: 'tablet', query: 'max-width: 1024px', fontSize: 36, columns: 2, padding: 56 },
	{ id: 'mobile', query: 'max-width: 767px', fontSize: 28, columns: 1, padding: 24 },
];

/** Gradient presets for the gradient demo. */
const GRADIENTS = [
	{ id: 'violet', label: __('Violet', 'uplifters-site-builder-blocks'), css: 'linear-gradient(135deg, #6d4aff, #c56bff)' },
	{ id: 'sunset', label: __('Sunset', 'uplifters-site-builder-blocks'), css: 'linear-gradient(135deg, #ff5f6d, #ffb36b, #ffd86e)' },
	{ id: 'ocean', label: __('Ocean', 'uplifters-site-builder-blocks'), css: 'linear-gradient(135deg, #2563eb, #22c1ee, #5eead4)' },
	{ id: 'forest', label: __('Forest', 'uplifters-site-builder-blocks'), css: 'linear-gradient(135deg, #0f766e, #22a35a, #a3e635)' },
	{ id: 'night', label: __('Night', 'uplifters-site-builder-blocks'), css: 'linear-gradient(135deg, #171426, #433184, #6d4aff)' },
];

/*
 * A layout's items in each screen's order for the order demo, by the slot
 * each has on desktop: the image, slot 2, comes first on a phone.
 */
const ORDER = {
	desktop: [{ id: 'text', slot: 1 }, { id: 'image', slot: 2 }, { id: 'button', slot: 3 }],
	mobile: [{ id: 'image', slot: 2 }, { id: 'text', slot: 1 }, { id: 'button', slot: 3 }],
};

/** Blocks the previews demo hovers, each with its own preview. */
const PREVIEW_BLOCKS = [
	{ id: 'countup', label: __('Counter', 'uplifters-site-builder-blocks') },
	{ id: 'ticker', label: __('Ticker', 'uplifters-site-builder-blocks') },
	{ id: 'accordion', label: __('Accordion', 'uplifters-site-builder-blocks') },
];

/** The ready-made page designs (Coming Soon & Maintenance's patterns) the designs demo shows. */
const DESIGNS = [
	{ id: 'soon', label: __('Coming soon', 'uplifters-site-builder-blocks') },
	{ id: 'split', label: __('Split layout', 'uplifters-site-builder-blocks') },
	{ id: 'build', label: __('Construction', 'uplifters-site-builder-blocks') },
	{ id: 'fix', label: __('Maintenance', 'uplifters-site-builder-blocks') },
];

/*
 * Pages of a site for the loading demo, each with what its blocks load:
 * a font only where a block uses it, a block's styles only where it is.
 */
const PAGES = [
	{ id: 'home', label: __('Home', 'uplifters-site-builder-blocks'), assets: ['font', 'countup', 'accordion'] },
	{ id: 'about', label: __('About', 'uplifters-site-builder-blocks'), assets: ['accordion'] },
	{ id: 'contact', label: __('Contact', 'uplifters-site-builder-blocks'), assets: [] },
];

/** What the loading demo's assets are called and badged with. */
const ASSETS = {
	font: { label: 'Oswald', badge: 'Aa' },
	countup: { label: __('Counter', 'uplifters-site-builder-blocks'), badge: '{ }' },
	accordion: { label: __('Accordion', 'uplifters-site-builder-blocks'), badge: '{ }' },
};

/**
 * Whether a product is on: always-on, or switched on with what it needs.
 *
 * @param {Object} product App from PHP (DashboardApps).
 * @return {boolean} Whether it is on.
 */
function isOn(product) {
	if (!product.toggleable) { return true; }
	if (product.requires && !product.requires.active) { return false; }

	return !!product.enabled;
}

/**
 * A demo's step: the next one every `delay` ms while the demo plays.
 *
 * @param {number}  count   How many steps.
 * @param {number}  delay   Milliseconds per step.
 * @param {boolean} playing Whether the demo is on screen.
 * @return {number} Current step.
 */
function useStep(count, delay, playing) {
	const [step, setStep] = useState(0);

	useEffect(() => {
		if (!playing || count < 2) { return undefined; }

		const timer = window.setTimeout(() => setStep((current) => (current + 1) % count), delay);

		return () => window.clearTimeout(timer);
	}, [playing, step, count, delay]);

	return count ? step % count : 0;
}

/**
 * The four groups, in tab order: each with its copy, button and features.
 *
 * @param {Object} context               Dashboard data the groups draw on.
 * @param {Array}  context.products      Apps from PHP.
 * @param {string} context.switchesUrl   Where the app switches are.
 * @param {string} context.siteEditorUrl Site Editor URL.
 * @param {Array}  context.fonts         The font library.
 * @return {Array} Groups.
 */
function controlGroups({ products, switchesUrl, siteEditorUrl, fonts }) {
	const editor = { label: __('Open Site Editor →', 'uplifters-site-builder-blocks'), href: siteEditorUrl };

	const groups = [
		{
			id: 'screens',
			label: __('Every Screen', 'uplifters-site-builder-blocks'),
			icon: 'smartphone',
			title: __('Built for every screen.', 'uplifters-site-builder-blocks'),
			pitch: __('Own settings, CSS and order for desktop, tablet and mobile.', 'uplifters-site-builder-blocks'),
			action: editor,
			features: [
				{ id: 'responsive', label: __('Device switch', 'uplifters-site-builder-blocks'), icon: 'desktop', Demo: ResponsiveDemo },
				{ id: 'order', label: __('Per-screen order', 'uplifters-site-builder-blocks'), icon: 'randomize', Demo: OrderDemo },
			],
		},
		{
			id: 'build',
			label: __('Build Faster', 'uplifters-site-builder-blocks'),
			icon: 'layout',
			title: __('Start from more than a blank page.', 'uplifters-site-builder-blocks'),
			pitch: __('Site-wide headers and footers, ready-made designs and live block previews.', 'uplifters-site-builder-blocks'),
			action: editor,
			features: [
				{ id: 'headers', label: __('Header & footer', 'uplifters-site-builder-blocks'), icon: 'table-row-before', Demo: HeaderFooterDemo },
				{ id: 'designs', label: __('Ready-made designs', 'uplifters-site-builder-blocks'), icon: 'layout', Demo: DesignsDemo },
				{ id: 'previews', label: __('Block previews', 'uplifters-site-builder-blocks'), icon: 'visibility', Demo: PreviewsDemo },
			],
		},
		{
			id: 'style',
			label: __('Style', 'uplifters-site-builder-blocks'),
			icon: 'art',
			title: __('Fonts and gradients, ready to use.', 'uplifters-site-builder-blocks'),
			pitch: __('A shared font library and gradient colors for any background.', 'uplifters-site-builder-blocks'),
			action: editor,
			features: [
				{ id: 'fonts', label: __('Custom fonts', 'uplifters-site-builder-blocks'), icon: 'editor-textcolor', Demo: FontsDemo, props: { fonts } },
				{ id: 'gradients', label: __('Gradients', 'uplifters-site-builder-blocks'), icon: 'admin-appearance', Demo: GradientsDemo },
			],
		},
		{
			id: 'light',
			label: __('Lightweight', 'uplifters-site-builder-blocks'),
			icon: 'performance',
			title: __(
				'Only what you use loads.',
				'uplifters-site-builder-blocks'
			),
			pitch: __(
				'Switched-off apps and unused fonts never reach your visitors.',
				'uplifters-site-builder-blocks'
			),
			action: {
				label: __(
					'See the app switches →',
					'uplifters-site-builder-blocks'
				),
				href: switchesUrl,
			},
			features: [
				{
					id: 'switches',
					label: __(
						'App switches',
						'uplifters-site-builder-blocks'
					),
					icon: 'admin-plugins',
					Demo: SwitchesDemo,
					props: { products },
				},
				{
					id: 'loading',
					label: __(
						'Loads per page',
						'uplifters-site-builder-blocks'
					),
					icon: 'performance',
					Demo: LoadingDemo,
				},
			],
		},
	];

	return groups.map((group) => ({ ...group, className: `uplifters-site-builder-blocks-control-${group.id}` }));
}

/**
 * @param {Object} props
 * @param {Array}  props.products      Apps from PHP, in order.
 * @param {string} props.switchesUrl   Where the app switches are: the Apps page.
 * @param {string} props.siteEditorUrl Site Editor URL.
 * @param {Array}  props.fonts         The font library, as { label, value, css }.
 * @param {string} props.idBase        Prefix of its ids, for the page it is on
 *                                     (Home and Apps both show it).
 */
export function BlockPowers( {
	products = [],
	switchesUrl = '',
	siteEditorUrl = '',
	fonts = [],
	idBase = ID_PREFIX,
} ) {
	const groups = controlGroups( {
		products,
		switchesUrl,
		siteEditorUrl,
		fonts,
	} );
	const [ section, setSection ] = useState( groups[ 0 ]?.id || '' );
	const active =
		groups.find( ( group ) => group.id === section ) || groups[ 0 ];

	return (
		<div id={ idBase }>
			<SubTabs
				idPrefix={ idBase }
				label={ __( 'Block powers', 'uplifters-site-builder-blocks' ) }
				tabs={ groups }
				activeTab={ active.id }
				onChange={ setSection }
				mountedPanels={ false }
				accentLayoutId={ `${ idBase }-accent` }
			/>

			{ /* The spotlight's pane, so its size queries lay the hero out. */ }
			<div className="uplifters-site-builder-blocks-home-products-stage">
				<AnimatePresence mode="wait" initial={ false }>
					<GroupSpotlight
						key={ active.id }
						group={ active }
						idBase={ idBase }
					/>
				</AnimatePresence>
			</div>
		</div>
	);
}

/**
 * One group's hero: its copy and button over a demo window per feature,
 * side by side, all playing at once while they are on screen. The copy is
 * one short row, so the demos still sit in the first view.
 *
 * @param {Object} props
 * @param {Object} props.group  Group from controlGroups().
 * @param {string} props.idBase Prefix of its ids.
 */
function GroupSpotlight( { group, idBase } ) {
	const demosRef = useRef( null );
	const playing = useInView( demosRef );

	return (
		<motion.div
			id={ `${ idBase }-${ group.id }` }
			className={ cn(
				'uplifters-site-builder-blocks-product-showcase',
				'uplifters-site-builder-blocks-product-spotlight',
				group.className
			) }
			role="tabpanel"
			aria-labelledby={ `${ idBase }-tab-${ group.id }` }
			initial={ { opacity: 0, y: 14 } }
			animate={ { opacity: 1, y: 0 } }
			exit={ { opacity: 0, y: -8 } }
			transition={ { duration: 0.36, ease: EASE } }
		>
			<div className={cn('uplifters-site-builder-blocks-product-hero', part('hero'))}>
				<span className="uplifters-site-builder-blocks-product-hero-glow" aria-hidden="true" />

				<div className={part('head')}>
					<div>
						<h3 className="uplifters-site-builder-blocks-product-title">{group.title}</h3>
						<p className="uplifters-site-builder-blocks-product-pitch">{group.pitch}</p>
					</div>

					{group.action.href ? (
						<motion.a
							className="uplifters-site-builder-blocks-button uplifters-site-builder-blocks-button-primary"
							href={group.action.href}
							whileHover={{ y: -2 }}
							whileTap={{ scale: 0.965 }}
						>
							{group.action.label}
						</motion.a>
					) : null}
				</div>

				<div ref={demosRef} className={part('demos')}>
					{group.features.map((feature, index) => {
						const { Demo } = feature;

						return (
							<motion.figure
								key={feature.id}
								className={part('feature')}
								initial={{ opacity: 0, y: 16 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ duration: 0.45, delay: 0.1 + index * 0.08, ease: EASE }}
							>
								<figcaption><span aria-hidden="true"><Dashicon icon={feature.icon} /></span>{feature.label}</figcaption>
								<div className={cn('uplifters-site-builder-blocks-demo', playing && 'is-playing')} aria-hidden="true">
									<div className={cn(part('scene'), `is-${feature.id}`)}>
										<Demo playing={playing} {...feature.props} />
									</div>
								</div>
							</motion.figure>
						);
					})}
				</div>
			</div>
		</motion.div>
	);
}

/**
 * A demo's toolbar: the window dots, and device buttons with a highlight
 * on the one the demo is on.
 *
 * @param {Object} props
 * @param {Array}  props.devices Device ids from DEVICE_ICONS, if any.
 * @param {number} props.active  Index of the device in use.
 */
function DemoBar({ devices = [], active = 0 }) {
	return (
		<div className={dp('bar')}>
			{bars(3)}
			{devices.length ? (
				<span className={cn(dp('devices'), part('devices'))}>
					<span className={dp('switch')} style={{ transform: `translateX(${active * 5.6}cqw)` }} />
					{devices.map((id) => <span key={id} className={dp('device')}>{DEVICE_ICONS[id]}</span>)}
				</span>
			) : null}
		</div>
	);
}

/**
 * A demo's list on the left, as chips, with the ring on the one in use.
 *
 * @param {Object} props
 * @param {Array}  props.items  Chips as { key, label, swatch?, face? }: a
 *                              style for the chip's square and its label.
 * @param {number} props.active Index of the chip in use.
 */
function DemoList({ items, active }) {
	return (
		<div className={cn(dp('inserter'), part('list'))}>
			{items.map((item, index) => (
				<span key={item.key} className={cn(dp('chip'), index === active && 'is-active')} style={{ top: `${3 + index * 7.2}cqw` }}>
					<i style={item.swatch} />
					<em style={item.face}>{item.label}</em>
				</span>
			))}
			<span className={dp('mark')} style={{ top: `${3 + active * 7.2}cqw` }} />
		</div>
	);
}

/**
 * Switches: each product with its switch in its real state, beside a page
 * that only the products that are on load anything into.
 *
 * @param {Object} props
 * @param {Array}  props.products Apps from PHP.
 */
function SwitchesDemo({ products = [] }) {
	return (
		<>
			<DemoBar />
			<div className={dp('canvas')} />

			<div className={part('sw-list')}>
				{products.map((product) => (
					<span key={product.id} className={cn(`uplifters-site-builder-blocks-product-${product.id}`, isOn(product) && 'is-on')}>
						<i><Dashicon icon={product.icon} /></i>
						<em>{product.label}</em>
						<s><b /></s>
					</span>
				))}
			</div>

			<div className={part('sw-page')}>
				<i />
				{products.map((product) => <span key={product.id} className={cn(`uplifters-site-builder-blocks-product-${product.id}`, isOn(product) && 'is-on')} />)}
			</div>
		</>
	);
}

/**
 * Responsive: the device switch steps through the screens, the page
 * re-flows for each, and its CSS for that screen shows beside it.
 *
 * @param {Object}  props
 * @param {boolean} props.playing Whether the demo is on screen.
 */
function ResponsiveDemo({ playing }) {
	const step = useStep(SCREENS.length, 2800, playing);
	const screen = SCREENS[step];

	return (
		<>
			<DemoBar devices={['desktop', 'tablet', 'mobile']} active={step} />
			<div className={dp('canvas')} />

			<div className={part('rs-stage')}>
				<motion.div layout className={cn(part('rs-screen'), `is-${screen.id}`)} style={{ borderRadius: 8 }} transition={LAYOUT}>
					<motion.span layout className={part('rs-nav')} transition={LAYOUT}><b /><i /><i /><i /></motion.span>
					<motion.span layout className={part('rs-hero')} transition={LAYOUT}><b /><b /><i /></motion.span>
					<motion.span layout className={part('rs-grid')} transition={LAYOUT}>
						{[0, 1, 2].map((index) => <motion.i key={index} layout style={{ borderRadius: 6 }} transition={LAYOUT} />)}
					</motion.span>
				</motion.div>
			</div>

			<div className={part('rs-code')}>
				<pre>
					<u>@media</u> ({screen.query}) {'{\n'}
					{'  '}font-size: <CodeValue id={screen.id}>{screen.fontSize}px</CodeValue>;{'\n'}
					{'  '}columns: <CodeValue id={screen.id}>{screen.columns}</CodeValue>;{'\n'}
					{'  '}padding: <CodeValue id={screen.id}>{screen.padding}px</CodeValue>;{'\n'}
					{'}'}
				</pre>
			</div>
		</>
	);
}

/**
 * A value in the responsive demo's CSS, which drops in when the screen
 * changes it.
 *
 * @param {Object} props
 * @param {string} props.id       Screen it belongs to.
 * @param {string} props.children Value.
 */
function CodeValue({ id, children }) {
	return (
		<motion.b key={id} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }}>
			{children}
		</motion.b>
	);
}

/**
 * Fonts: the font library as a list, each named in its own face, and the
 * one in use shown large on the page.
 *
 * @param {Object}  props
 * @param {boolean} props.playing Whether the demo is on screen.
 * @param {Array}   props.fonts   The font library.
 */
function FontsDemo({ playing, fonts = [] }) {
	const list = fonts.slice(0, 7);
	const step = useStep(list.length, 1600, playing);
	const font = list[step] || { label: '', value: 'inherit', css: 'inherit' };

	return (
		<>
			<DemoBar />
			<DemoList items={list.map((item) => ({ key: item.value, label: item.label, face: { fontFamily: item.css } }))} active={step} />
			<div className={dp('canvas')} />

			<div className={dp('page')}>
				<AnimatePresence mode="wait" initial={false}>
					<motion.span
						key={font.value}
						className={part('ft-face')}
						initial={{ opacity: 0, y: 12 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: -12 }}
						transition={{ duration: 0.32, ease: EASE }}
					>
						<b style={{ fontFamily: font.css }}>Aa</b>
						<em style={{ fontFamily: font.css }}>{__('Headlines with character.', 'uplifters-site-builder-blocks')}</em>
						{font.label ? <small>{font.label}</small> : null}
					</motion.span>
				</AnimatePresence>
			</div>
		</>
	);
}

/**
 * Gradients: presets picked from a list in turn, each cross-fading into
 * the page's top section.
 *
 * @param {Object}  props
 * @param {boolean} props.playing Whether the demo is on screen.
 */
function GradientsDemo({ playing }) {
	const step = useStep(GRADIENTS.length, 1600, playing);
	const gradient = GRADIENTS[step];

	return (
		<>
			<DemoBar />
			<DemoList items={GRADIENTS.map((item) => ({ key: item.id, label: item.label, swatch: { backgroundImage: item.css } }))} active={step} />
			<div className={dp('canvas')} />

			<div className={dp('page')}>
				<i />
				<span className={part('gr-hero')}>
					<AnimatePresence initial={false}>
						<motion.span
							key={gradient.id}
							className={part('gr-fill')}
							style={{ backgroundImage: gradient.css }}
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							exit={{ opacity: 0 }}
							transition={{ duration: 0.6, ease: EASE }}
						/>
					</AnimatePresence>
					<b /><i /><s />
				</span>
				<u /><u /><u />
			</div>
		</>
	);
}

/**
 * Order: a row of text, image and button on desktop that re-stacks on a
 * phone with the image first, each badged with its desktop slot.
 *
 * @param {Object}  props
 * @param {boolean} props.playing Whether the demo is on screen.
 */
function OrderDemo({ playing }) {
	const step = useStep(2, 2600, playing);
	const screen = step ? 'mobile' : 'desktop';

	return (
		<>
			<DemoBar devices={['desktop', 'mobile']} active={step} />
			<div className={dp('canvas')} />

			<div className={part('or-stage')}>
				<motion.div layout className={cn(part('or-frame'), `is-${screen}`)} style={{ borderRadius: 10 }} transition={LAYOUT}>
					{ORDER[screen].map((item) => (
						<motion.span key={item.id} layout className={cn(part('or-item'), `is-${item.id}`)} style={{ borderRadius: 8 }} transition={LAYOUT}>
							<em>{item.slot}</em>
							<i />
						</motion.span>
					))}
				</motion.div>
			</div>
		</>
	);
}

/**
 * Previews: a cursor moves down the block list, and the preview beside it
 * plays the block it is on.
 *
 * @param {Object}  props
 * @param {boolean} props.playing Whether the demo is on screen.
 */
function PreviewsDemo({ playing }) {
	const step = useStep(PREVIEW_BLOCKS.length, 2600, playing);
	const block = PREVIEW_BLOCKS[step];

	return (
		<>
			<DemoBar />
			<DemoList items={PREVIEW_BLOCKS.map((item) => ({ key: item.id, label: item.label }))} active={step} />
			<div className={dp('canvas')} />

			<div className={part('pv-pop')}>
				<AnimatePresence mode="wait" initial={false}>
					<motion.span
						key={block.id}
						className={cn(part('pv'), `is-${block.id}`)}
						initial={{ opacity: 0, scale: 0.94 }}
						animate={{ opacity: 1, scale: 1 }}
						exit={{ opacity: 0, scale: 0.98 }}
						transition={{ duration: 0.3, ease: EASE }}
					>
						<BlockPreview id={block.id} />
					</motion.span>
				</AnimatePresence>
			</div>

			<span className={cn(dp('cursor'), part('pv-cursor'))} style={{ top: `${12.5 + step * 7.2}cqw` }}>
				<svg viewBox="0 0 20 20"><path d="M3 2v15l4-4 3 6 2.5-1.1-3-5.9H15z" /></svg>
			</span>
		</>
	);
}

/**
 * The preview the previews demo plays for one block.
 *
 * @param {Object} props
 * @param {string} props.id Block id from PREVIEW_BLOCKS.
 */
function BlockPreview({ id }) {
	if ('countup' === id) {
		return <><CountUp to={98} /><small /></>;
	}

	if ('ticker' === id) {
		return <span className={part('ticker')}>{Array.from({ length: 8 }, (_, index) => <i key={index} />)}</span>;
	}

	return <span className={part('accordion')}><b /><u /><b /><b /></span>;
}

/**
 * A number that counts up to its value once it is shown.
 *
 * @param {Object} props
 * @param {number} props.to Value to count to.
 */
function CountUp({ to }) {
	const [value, setValue] = useState(0);

	useEffect(() => {
		let frame = 0;
		const start = window.performance.now();
		const tick = (now) => {
			const progress = Math.min((now - start) / 1200, 1);

			// Eases out, fast then settling, like the bar under it.
			setValue(Math.round(to * (1 - Math.pow(1 - progress, 3))));

			if (progress < 1) { frame = window.requestAnimationFrame(tick); }
		};

		frame = window.requestAnimationFrame(tick);

		return () => window.cancelAnimationFrame(frame);
	}, [to]);

	return <b>{value}%</b>;
}

/**
 * Header & footer: a page scrolls under a header that stays put, down to
 * the footer, and back up.
 */
function HeaderFooterDemo() {
	return (
		<>
			<DemoBar />
			<div className={dp('canvas')} />

			<div className={part('hf-page')}>
				<span className={part('hf-scroll')}>
					<u />
					<span>{bars(3)}</span>
					<span>{bars(3)}</span>
					<span className={part('hf-footer')}>{bars(3)}</span>
				</span>
				<span className={part('hf-header')}><b /><i /><i /><i /><s /></span>
			</div>
		</>
	);
}

/**
 * Ready-made designs: the page designs picked from a list in turn, each
 * filling the page.
 *
 * @param {Object}  props
 * @param {boolean} props.playing Whether the demo is on screen.
 */
function DesignsDemo({ playing }) {
	const step = useStep(DESIGNS.length, 1800, playing);
	const design = DESIGNS[step];

	return (
		<>
			<DemoBar />
			<DemoList items={DESIGNS.map((item) => ({ key: item.id, label: item.label }))} active={step} />
			<div className={dp('canvas')} />

			<div className={cn(dp('page'), part('ds-page'))}>
				<AnimatePresence initial={false}>
					<motion.span
						key={design.id}
						className={cn(part('ds'), `is-${design.id}`)}
						initial={{ opacity: 0, scale: 1.04 }}
						animate={{ opacity: 1, scale: 1 }}
						exit={{ opacity: 0 }}
						transition={{ duration: 0.45, ease: EASE }}
					>
						<b /><i />
						{'soon' === design.id ? <s>{bars(4)}</s> : null}
						{'build' === design.id ? <s /> : null}
						<u />
					</motion.span>
				</AnimatePresence>
			</div>
		</>
	);
}

/**
 * Loads per page: pages picked in turn, each with only the fonts and block
 * styles its blocks use dropping in beside it, or nothing extra at all.
 *
 * @param {Object}  props
 * @param {boolean} props.playing Whether the demo is on screen.
 */
function LoadingDemo({ playing }) {
	const step = useStep(PAGES.length, 2200, playing);
	const page = PAGES[step];

	return (
		<>
			<DemoBar />
			<DemoList items={PAGES.map((item) => ({ key: item.id, label: item.label }))} active={step} />
			<div className={dp('canvas')} />

			<div className={part('ld-page')}>{bars(4)}</div>

			<div className={part('ld-assets')}>
				<AnimatePresence mode="wait" initial={false}>
					<motion.span key={page.id} className={part('ld-stack')} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
						{page.assets.length ? page.assets.map((id, index) => (
							<motion.span
								key={id}
								initial={{ opacity: 0, y: -14 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ duration: 0.4, delay: 0.15 + index * 0.18, ease: EASE }}
							>
								<b>{ASSETS[id].badge}</b>{ASSETS[id].label}
							</motion.span>
						)) : (
							<motion.em initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, ease: EASE }}>0</motion.em>
						)}
					</motion.span>
				</AnimatePresence>
			</div>
		</>
	);
}
