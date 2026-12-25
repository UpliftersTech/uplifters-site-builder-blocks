import { registerBlockType } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';
import metadata from './block.json';
import './editor.scss';
import './style.scss';
import Edit from './edit';
import Save from './save';
import { NewArrivals } from '../../../src';

registerBlockType(metadata.name, {
	...metadata,
	edit: Edit,
	save: Save,
	icon: <NewArrivals />,
	// The block's one entry in the inserter. Its attribute reaches only blocks
	// added from there, which is what opens the choice in choose-block.js.
	variations: [
		{
			name: 'choose-on-insert',
			title: __('New Arrivals', 'uplifters-site-builder-blocks'),
			description: __('Show the newest products, with how recently each one arrived.', 'uplifters-site-builder-blocks'),
			isDefault: true,
			scope: ['inserter'],
			attributes: { chooseOnInsert: true },
		},
	],
});
