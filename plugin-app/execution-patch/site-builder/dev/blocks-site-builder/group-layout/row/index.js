import { __ } from '@wordpress/i18n';
import { registerBlockType } from '@wordpress/blocks';

import { ROW_BLOCK } from './block-name';
import Edit from './edit';
import Save from './save';
import './editor.scss';

export { ROW_BLOCK };

/*
 * The Row of a Group Layout: one line of the layout, its columns the Column
 * blocks inside it (../column/), set up like a Column Layout (edit.js). It
 * exists only inside a Group Layout (`parent`), and the list view shows it as
 * "Row" with its Columns right under it.
 *
 * It is never offered by the inserter (`inserter: false`): Rows come from the
 * Row Count in any Row's sidebar (edit.js). Without that, selecting a Row made
 * the inserter show just the Row — the only block allowed next to it — in a
 * category of its own,
 * and selecting the Group Layout took it away again. The Group Layout now takes any
 * block next to a Row and moves it into that Row, so with a Row selected the
 * inserter shows the same blocks as anywhere else and what is chosen lands in
 * the Row.
 *
 * It is registered here, with the Group Layout, rather than as a block of its
 * own: it has no page of its own in the block catalog and nothing to render on
 * the server. Its markup is static (save.js) and the Group Layout's render.php
 * prints the CSS for its columns.
 */

const icon = (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		viewBox="0 0 16 16"
		width="20"
		height="20"
		fill="#D100D1"
		// Inline, as the Group Layout's own icon: core's block icon CSS sets
		// `fill: currentColor`, which beats the attribute.
		style={ { fill: '#D100D1' } }
		aria-hidden="true"
		focusable="false"
	>
		<path d="M2 4h12a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2m0 1a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1zm3 0h1v6H5zm5 0h1v6h-1z" />
	</svg>
);

registerBlockType( ROW_BLOCK, {
	apiVersion: 3,
	title: __( 'Row', 'uplifters-site-builder-blocks' ),
	description: __(
		'One row of a Group Layout, holding its Columns.',
		'uplifters-site-builder-blocks'
	),
	category: 'uplifters-site-builder-blocks-wrapper',
	parent: [ 'uplifters-site-builder-blocks/group-layout' ],
	icon,
	keywords: [ 'row', 'columns' ],
	textdomain: 'uplifters-site-builder-blocks',
	// The Column Layout's attributes and defaults, read the same way by the R-C
	// Layout's render.php (which fills these defaults in itself: the server does
	// not know this block).
	attributes: {
		sections: {
			type: 'number',
			default: 1,
		},
		gap: {
			type: 'object',
			default: { desktop: 5, tablet: 5, mobile: 5 },
		},
		columnWidths: {
			type: 'object',
			default: { desktop: [], tablet: [], mobile: [] },
		},
		padding: {
			type: 'object',
			default: { desktop: 5, tablet: 5, mobile: 5 },
		},
		margin: {
			type: 'object',
			default: { desktop: 0, tablet: 0, mobile: 0 },
		},
		backgroundColor: {
			type: 'object',
			default: { desktop: '', tablet: '', mobile: '' },
		},
		childOrder: {
			type: 'object',
			default: { desktop: [], tablet: [], mobile: [] },
		},
		mobileStack: {
			type: 'boolean',
			default: false,
		},
		// The row's height per device, in px, as on the C-R-G Layout's rows;
		// null is Auto (as tall as its content). Devices do not inherit.
		rowHeight: {
			type: 'object',
			default: { desktop: null, tablet: null, mobile: null },
		},
		// The row's width per device, in percent of the layout (10–100); null
		// is the full width. A narrower row is centred. Devices do not inherit,
		// as with the height.
		rowWidth: {
			type: 'object',
			default: { desktop: null, tablet: null, mobile: null },
		},
	},
	supports: {
		html: false,
		reusable: false,
		inserter: false,
	},
	edit: Edit,
	save: Save,
} );
