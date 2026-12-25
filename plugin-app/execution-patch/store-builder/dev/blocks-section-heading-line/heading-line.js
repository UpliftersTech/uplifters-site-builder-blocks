import { BaseControl, PanelBody, RangeControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { ColorPalette } from '../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

/*
 * The line under the heading of Best Sellers Layout, New Arrivals Layout and
 * Featured Product Layout. ProductHeadingLine (product-heading-line.php)
 * prints the same on the site.
 */

const COLOR = '#e5e7eb';

// The line in the canvas, as CSS variables: the blocks' editor.scss reads them.
export const headingLineStyle = ({ lineThickness, lineColor, lineSpace }) => ({
	'--uplifters-site-builder-blocks-heading-line': `${lineThickness}px solid ${lineColor || COLOR}`,
	'--uplifters-site-builder-blocks-heading-line-space': `${lineSpace}px`,
});

export function HeadingLinePanel({ attributes, setAttributes }) {
	return (
		<PanelBody title={__('Heading Line', 'uplifters-site-builder-blocks')} initialOpen={false}>
			<RangeControl
				label={__('Thickness (px)', 'uplifters-site-builder-blocks')}
				help={__('The line under the heading. 0 takes it away.', 'uplifters-site-builder-blocks')}
				value={attributes.lineThickness}
				onChange={(value) => setAttributes({ lineThickness: value ?? 1 })}
				min={0}
				max={10}
				allowReset
			/>
			<BaseControl>
				<BaseControl.VisualLabel>{__('Color', 'uplifters-site-builder-blocks')}</BaseControl.VisualLabel>
				<ColorPalette
					aria-label={__('Color', 'uplifters-site-builder-blocks')}
					value={attributes.lineColor}
					onChange={(value) => setAttributes({ lineColor: value || COLOR })}
					enableAlpha
				/>
			</BaseControl>
			<RangeControl
				label={__('Space Above the Line (px)', 'uplifters-site-builder-blocks')}
				value={attributes.lineSpace}
				onChange={(value) => setAttributes({ lineSpace: value ?? 16 })}
				min={0}
				max={80}
				allowReset
			/>
		</PanelBody>
	);
}
