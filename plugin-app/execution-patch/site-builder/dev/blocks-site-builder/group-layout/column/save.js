import { InnerBlocks, useBlockProps } from '@wordpress/block-editor';

/*
 * The Column is a plain wrapper around its blocks, the same markup whatever
 * its look: its background, corners and shadow are turned into CSS by the
 * Group Layout around it (its render.php), so changing them never makes the
 * saved markup out of date.
 */
export default function Save() {
	return (
		<div
			{ ...useBlockProps.save( {
				className: 'uplifters-site-builder-blocks-group-layout__column',
			} ) }
		>
			<InnerBlocks.Content />
		</div>
	);
}
