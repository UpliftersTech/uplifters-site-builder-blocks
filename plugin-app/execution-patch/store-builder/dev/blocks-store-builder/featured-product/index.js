import { registerBlockType } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';
import metadata from './block.json';
import './editor.scss';
import './style.scss';
import Edit from './edit';
import Save from './save';
import { FeaturedProduct } from '../../../src';

registerBlockType(metadata.name, {
	...metadata,
	edit: Edit,
	save: Save,
	icon: <FeaturedProduct />,
	// The block's one entry in the inserter. Its attribute reaches only blocks
	// added from there, which is what opens the choice in choose-block.js.
	variations: [
		{
			name: 'choose-on-insert',
			title: __('Featured Product', 'uplifters-site-builder-blocks'),
			description: __('Feature one or more products with a large image, price and add-to-cart button.', 'uplifters-site-builder-blocks'),
			isDefault: true,
			scope: ['inserter'],
			attributes: { chooseOnInsert: true },
		},
	],
});
