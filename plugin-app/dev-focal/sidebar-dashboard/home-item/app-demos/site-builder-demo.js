import { __, _n, sprintf } from '@wordpress/i18n';

import { demoBars as bars, demoPart as part } from '../../dashboard-header';

/*
 * The site module, as shown in Home's spotlight. Laid out by AppSpotlight in
 * app-spotlight.js; the demo is placed, drawn and timed in
 * site-builder-demo.css.
 */

/**
 * Seven blocks dragged from the inserter build a page from top to bottom,
 * turning each grey slot to colour: the header layout, then a block from
 * five of the inserter's groups, then the footer layout. The cursor
 * then clicks the phone button and the page re-stacks as a phone layout.
 * Drawn inside the demo window AppSpotlight gives it, which adds the
 * cursor and glow.
 */
function SiteBuilderDemo() {
	const chips = [
		__('Header', 'uplifters-site-builder-blocks'),
		__('Layout', 'uplifters-site-builder-blocks'),
		__('Text', 'uplifters-site-builder-blocks'),
		__('Buttons', 'uplifters-site-builder-blocks'),
		__('Media', 'uplifters-site-builder-blocks'),
		__('Blog', 'uplifters-site-builder-blocks'),
		__('Footer', 'uplifters-site-builder-blocks'),
	];
	const slot = part('slot');

	return (
		<>
			<div className={part('bar')}>
				{bars(3)}
				<span className={part('devices')}>
					<span className={part('switch')} />
					<span className={part('device')}>
						<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></svg>
					</span>
					<span className={part('device')}>
						<svg viewBox="0 0 24 24"><rect x="7" y="3" width="10" height="18" rx="2" /><path d="M11 17.5h2" /></svg>
						<span className={part('ripple')} />
					</span>
				</span>
			</div>

			<div className={part('inserter')}>
				{chips.map((label) => <span key={label} className={part('chip')}><i /><em>{label}</em></span>)}
			</div>

			<div className={part('canvas')} />

			<div className={part('page')}>
				{/* Header: logo and three links. */}
				<span className={slot}><b>{bars(4)}</b></span>
				{/* Layout: a section with a background. */}
				<span className={slot}><b><i /></b></span>
				{/* Text: a heading and two lines. */}
				<span className={slot}><b>{bars(3)}</b></span>
				{/* Buttons: two buttons and an icon list. */}
				<span className={slot}><b><i /><i /><s /><s /></b></span>
				{/* Media: a video frame and three images. */}
				<span className={slot}><b>{bars(4)}</b></span>
				{/* Blog: three post cards. */}
				<span className={slot}><b>{bars(3)}</b></span>
				{/* Footer: three columns of links. */}
				<span className={slot}><b>{bars(3)}</b></span>
			</div>

			{/* The same page stacked: header, layout, text, button, media, two posts, footer. */}
			<div className={part('phone')}><b /><u />{bars(2)}<em /><s /><small /><small /><strong /></div>
		</>
	);
}

/**
 * @param {Object} context            Dashboard data the spotlight draws on.
 * @param {number} context.blockCount How many site blocks there are.
 * @return {Object} The app's pitch for AppSpotlight: its copy,
 *                  benefits, steps and demo.
 */
export function siteBuilderPitch( { blockCount } ) {
	return {
		kicker: __('Native blocks · Full-site design', 'uplifters-site-builder-blocks'),
		title: __('Build every page from native blocks.', 'uplifters-site-builder-blocks'),
		pitch: __('Headers, footers, posts and media, tuned for desktop, tablet and mobile.', 'uplifters-site-builder-blocks'),
		benefits: [
			blockCount ? sprintf(
				/* translators: %d: number of blocks. */
				_n('%d block, seven categories', '%d blocks, seven categories', blockCount, 'uplifters-site-builder-blocks'),
				blockCount
			) : '',
			__('Own settings for every screen', 'uplifters-site-builder-blocks'),
			__('Made for the Site Editor', 'uplifters-site-builder-blocks'),
		],
		steps: [
			__('Open the Site Editor', 'uplifters-site-builder-blocks'),
			__('Add Uplifters blocks', 'uplifters-site-builder-blocks'),
			__('Tune each screen', 'uplifters-site-builder-blocks'),
		],
		demoLabel: __(
			'Blocks from the inserter build a page from header to footer, then it re-stacks on a phone.',
			'uplifters-site-builder-blocks'
		),
		// Its app page is the block list: the main button starts building.
		blockList: true,
		Demo: SiteBuilderDemo,
	};
}
