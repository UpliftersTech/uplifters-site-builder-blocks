import { ColorPalette as CoreColorPalette } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

/*
 * The color picker every Uplifters block uses: WordPress's ColorPalette with
 * the site's brand colors (Settings → Brand colors, PluginControls)
 * offered first, above the block's own colors. While brand colors are
 * switched off, or none are set, it is WordPress's picker as the block asked
 * for it.
 *
 * The brand colors arrive in window.upliftersSiteBuilderBlocksBrandColors,
 * as [ { name, slug, color } ].
 */

const brandColors = () => {
	const colors = typeof window !== 'undefined' ? window.upliftersSiteBuilderBlocksBrandColors : null;

	return Array.isArray(colors) ? colors.filter((item) => item && typeof item.color === 'string') : [];
};

/**
 * Whether a palette is in WordPress's grouped form, [ { name, colors } ].
 *
 * @param {Array} colors Palette.
 * @return {boolean} Grouped.
 */
const isGrouped = (colors) => Array.isArray(colors) && colors.length > 0 && Array.isArray(colors[0]?.colors);

export function ColorPalette({ colors, ...props }) {
	const brand = brandColors();

	if (!brand.length) {
		return <CoreColorPalette colors={colors} {...props} />;
	}

	const own = Array.isArray(colors) ? colors : [];
	const groups = [{ name: __('Brand colors', 'uplifters-site-builder-blocks'), colors: brand }];

	if (isGrouped(own)) {
		groups.push(...own);
	} else if (own.length) {
		groups.push({ name: __('Block colors', 'uplifters-site-builder-blocks'), colors: own });
	}

	return <CoreColorPalette colors={groups} {...props} />;
}

export default ColorPalette;
