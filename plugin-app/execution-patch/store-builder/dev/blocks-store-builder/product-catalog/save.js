import { InnerBlocks } from '@wordpress/block-editor';

// The empty state: inner blocks shown when the query finds nothing.
export default function Save() {
	return <InnerBlocks.Content />;
}
