import { BlockContextProvider } from '@wordpress/block-editor';
import PageFrame from '../../../../../dev-focal/editor-panel/editor-canvas/page-frame/page-frame';

// Tells the blocks inside that they show a product search.
const PRODUCT_SEARCH = { 'uplifters-site-builder-blocks/productSearch': true };

/*
 * Search Results Layout: the frame of the Uplifters Product Search Results
 * template, its first layer in the List View. See page-frame.js.
 */
export default function Edit( props ) {
	return (
		<BlockContextProvider value={ PRODUCT_SEARCH }>
			<PageFrame { ...props } />
		</BlockContextProvider>
	);
}
