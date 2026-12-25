import { __ } from '@wordpress/i18n';
import { registerBlockType } from '@wordpress/blocks';

import { COLUMN_BLOCK, COLUMN_PARENT_BLOCK } from './block-name';
import Edit from './edit';
import Save from './save';
import './editor.scss';

export { COLUMN_BLOCK };

/*
 * A Column of a Group Layout's Row: one column of the Row's grid, holding any
 * blocks, one under another. It exists only inside a Row (`parent`), and the
 * list view shows it as "Column" between its Row and its blocks.
 *
 * Its Settings hold how many Columns its Row holds (Column Count), its width
 * (kept on the Row, by display position) and its own height; its Styles hold
 * its look — background color, rounded corners, shadow, per device — in Column
 * Styles (edit.js).
 *
 * Like the Row, it is never offered by the inserter (`inserter: false`):
 * Columns come from Column Count, and a block put straight into a Row gets a
 * Column of its own (row/edit.js).
 *
 * Registered here, with the Group Layout, rather than as a block of its own:
 * its markup is static (save.js) and the Group Layout's render.php prints its
 * CSS, the server does not need to know it.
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
		<path d="M4 1h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2m0 1a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1zm1 2h6v3H5z" />
	</svg>
);

registerBlockType( COLUMN_BLOCK, {
	apiVersion: 3,
	title: __( 'Column', 'uplifters-site-builder-blocks' ),
	description: __(
		'One column of a Row, holding any blocks.',
		'uplifters-site-builder-blocks'
	),
	category: 'uplifters-site-builder-blocks-wrapper',
	parent: [ COLUMN_PARENT_BLOCK ],
	icon,
	keywords: [ 'column', 'cell' ],
	textdomain: 'uplifters-site-builder-blocks',
	/*
	 * The column's look, every value per device, only the devices that have
	 * one: { desktop?, tablet?, mobile? }. A device with none takes the next
	 * larger one's (tablet takes desktop's, mobile takes tablet's); 'none' —
	 * or a radius of 0 — is "nothing on this device" over a larger device's
	 * value. See edit.js, "Column styles"; render.php reads the same.
	 */
	attributes: {
		backgroundColor: {
			type: 'object',
			default: {},
		},
		borderRadius: {
			type: 'object',
			default: {},
		},
		shadow: {
			type: 'object',
			default: {},
		},
		// Rounds what is inside too (an image, a nested layout's background)
		// by clipping it to the corners. Off only when turned off.
		clip: {
			type: 'boolean',
			default: true,
		},
		// The column's own height per device, in px, only the devices that
		// have one; a device with none is Auto (as tall as the Row makes it).
		// Devices do not inherit, as with the Row's height.
		height: {
			type: 'object',
			default: {},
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
