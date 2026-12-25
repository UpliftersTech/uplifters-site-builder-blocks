import { InnerBlocks } from '@wordpress/block-editor';

// What logged-out visitors see: a Login / Register Form to begin with.
export default function Save() {
	return <InnerBlocks.Content />;
}
