import { __ } from '@wordpress/i18n';

import { demoBars as bars, demoPart as part } from '../../dashboard-header';

/*
 * Templates, as shown in Home's spotlight: ready-made sections build a page
 * in three clicks, then one header changed once shows on every page. Laid
 * out by AppSpotlight in app-spotlight.js; the demo is placed, drawn and
 * timed in templates-demo.css.
 */

/** The three designs in the Sections list, in the order they are used. */
const DESIGNS = [
	{ id: 'hero', label: __( 'Hero', 'uplifters-site-builder-blocks' ), art: 3 },
	{ id: 'cards', label: __( 'Features', 'uplifters-site-builder-blocks' ), art: 3 },
	{ id: 'cta', label: __( 'Call to action', 'uplifters-site-builder-blocks' ), art: 1 },
];

/**
 * A design's small picture, the same in the list, in flight and on the page.
 *
 * @param {Object} props
 * @param {string} props.id  Design id.
 * @param {number} props.art How many bars it draws.
 */
function Art( { id, art } ) {
	return (
		<b className={ `${ part( 'tp-art' ) } is-${ id }` }>
			{ bars( art ) }
			{ 'cards' === id ? null : <s /> }
		</b>
	);
}

/**
 * The Sections list on the left, a page with empty slots on the right and
 * two more pages of the site behind it. The cursor uses each design in
 * turn and it flies into its slot; then it clicks the header, and the
 * header (and the footer) take on the brand on all three pages at once.
 * Drawn inside the demo window AppSpotlight gives it, which adds the cursor.
 */
function TemplatesDemo() {
	return (
		<>
			<div className={ part( 'bar' ) }>{ bars( 3 ) }</div>

			<div className={ part( 'tp-side' ) }>
				<strong className={ part( 'tp-side-title' ) }>{ __( 'Sections', 'uplifters-site-builder-blocks' ) }</strong>
				{ DESIGNS.map( ( design ) => (
					<span key={ design.id } className={ part( 'tp-thumb' ) }>
						<Art { ...design } />
						<em>{ design.label }</em>
					</span>
				) ) }
			</div>

			<div className={ part( 'canvas' ) } />

			<div className={ part( 'tp-ghost' ) }><b className={ part( 'tp-head' ) } /><em className={ part( 'tp-foot' ) } /></div>
			<div className={ part( 'tp-ghost' ) }><b className={ part( 'tp-head' ) } /><em className={ part( 'tp-foot' ) } /></div>

			<div className={ part( 'tp-page' ) }>
				<b className={ part( 'tp-head' ) }><s />{ bars( 3 ) }<span className={ part( 'ripple' ) } /></b>
				{ DESIGNS.map( ( design ) => (
					<span key={ design.id } className={ part( 'tp-slot' ) }><Art { ...design } /></span>
				) ) }
				<em className={ part( 'tp-foot' ) }>{ bars( 3 ) }</em>
			</div>

			{ DESIGNS.map( ( design ) => (
				<span key={ design.id } className={ part( 'tp-fly' ) }><Art { ...design } /></span>
			) ) }

			<span className={ part( 'tp-tag' ) }>{ __( 'Changed once, on every page', 'uplifters-site-builder-blocks' ) }</span>
		</>
	);
}

/**
 * @param {Object} context     Dashboard data the spotlight draws on.
 * @param {Object} context.app The app, from PHP (DashboardApps).
 * @return {Object} The app's pitch for AppSpotlight.
 */
export function templatesPitch( { app } ) {
	return {
		kicker: __( 'Templates · All native blocks', 'uplifters-site-builder-blocks' ),
		title: __( 'Start from a finished design.', 'uplifters-site-builder-blocks' ),
		pitch: app.tagline,
		benefits: [
			__( 'Ready-made sections, one click to a page', 'uplifters-site-builder-blocks' ),
			__( 'Site and store templates, every block yours to change', 'uplifters-site-builder-blocks' ),
			__( 'Change a header once, every page follows', 'uplifters-site-builder-blocks' ),
		],
		steps: [
			__( 'Open Templates', 'uplifters-site-builder-blocks' ),
			__( 'Pick a page, a header or a section', 'uplifters-site-builder-blocks' ),
			__( 'Make it yours', 'uplifters-site-builder-blocks' ),
		],
		demoLabel: __( 'Three ready-made sections build a page, one click each; then the header is changed once and every page of the site follows.', 'uplifters-site-builder-blocks' ),
		Demo: TemplatesDemo,
	};
}
