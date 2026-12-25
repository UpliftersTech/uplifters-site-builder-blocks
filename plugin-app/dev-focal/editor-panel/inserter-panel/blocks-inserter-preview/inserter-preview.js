/**
 * Stable, data-free representations used only by Gutenberg's inserter preview.
 *
 * Live editor canvases keep using each block's real edit component. The block
 * examples opt into this component with the private `preview` attribute so the
 * inserter never depends on REST responses, selected media, or editor state.
 *
 * Every block gets its own dedicated preview file, named after the block's
 * slug, so the inserter panel shows something specific to that block instead
 * of Gutenberg's generic (often blank) default preview. Each product keeps its
 * blocks' previews, and the list of them, in its own folder:
 *
 *   execution-patch/site-builder/dev/blocks-inserter-preview/
 *   execution-patch/store-builder/dev/blocks-inserter-preview/
 *
 * This file is the engine they share. The lists are imported statically, so
 * webpack still merges every preview into one scope, which keeps this bundle
 * small.
 */

import { useLayoutEffect, useRef } from '@wordpress/element';

import siteBuilderPreviews from '../../../../execution-patch/site-builder/dev/blocks-inserter-preview';
import storeBuilderPreviews from '../../../../execution-patch/store-builder/dev/blocks-inserter-preview';

/** Block slug => preview component, from every product's list. */
const PREVIEWS = {
	...siteBuilderPreviews,
	...storeBuilderPreviews,
};

/**
 * Lets a preview fill the whole area the inserter gives it. WordPress draws
 * block previews in an iframe and pads its body by 24px on every side, which
 * left each preview card that far short of the area's edges. Inside a block
 * preview iframe (never the editor canvas), the padding goes while the
 * preview shows; WordPress reuses the iframe for the next block, so it comes
 * back after.
 *
 * @param {Object} props
 * @param {*}      props.children The preview.
 * @return {*} The preview.
 */
function FillPreviewArea( { children } ) {
	const ref = useRef( null );

	useLayoutEffect( () => {
		const body = ref.current.ownerDocument.body;
		const iframe = body.ownerDocument.defaultView.frameElement;
		if ( ! iframe || ! iframe.closest( '.block-editor-block-preview__container' ) ) {
			return undefined;
		}
		const padding = body.style.padding;
		body.style.padding = '0';
		return () => {
			body.style.padding = padding;
		};
	}, [] );

	return (
		<div ref={ ref } style={ { display: 'contents' } }>
			{ children }
		</div>
	);
}

export default function InserterPreview( { type } ) {
	const Preview = PREVIEWS[ type ];
	return Preview ? (
		<FillPreviewArea>
			<Preview />
		</FillPreviewArea>
	) : null;
}
