import { InnerBlocks, useBlockProps } from '@wordpress/block-editor';

/*
 * The Row is a plain wrapper around its blocks, the same markup whatever its
 * settings: its columns, their order and widths, its spacing and background
 * are turned into CSS by the Group Layout around it (its render.php), so changing
 * them never makes the saved markup out of date.
 */
export default function Save() {
	return (
		<div
			{ ...useBlockProps.save( {
				className: 'uplifters-site-builder-blocks-group-layout__row',
			} ) }
		>
			<InnerBlocks.Content />
		</div>
	);
}
