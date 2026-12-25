import { registerBlockType } from '@wordpress/blocks';
import metadata from './block.json';
import './editor.scss';
import './style.scss';
import Edit from './edit';
import Save from './save';
import { GroupLayout } from '../../../src';

// The Row that goes inside, and the Columns that go inside a Row.
import './row';
import './column';

registerBlockType( metadata.name, {
	...metadata,
	edit: Edit,
	save: Save,
	icon: <GroupLayout />,
} );
