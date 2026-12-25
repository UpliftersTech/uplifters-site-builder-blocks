<?php
/**
 * Server render for Uplifters Site & Store Builder Row Layout block.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Block default content (rendered inner blocks).
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! function_exists( 'uplifters_site_builder_blocks_row_layout_responsive_value' ) ) {
	function uplifters_site_builder_blocks_row_layout_responsive_value(
		array $attributes,
		string $key,
		string $device,
		string $fallback = ''
	): string {
		if (
			empty( $attributes[ $key ] ) ||
			! is_array( $attributes[ $key ] )
		) {
			return $fallback;
		}

		$value = $attributes[ $key ];

		if (
			isset( $value[ $device ] ) &&
			'' !== $value[ $device ]
		) {
			return (string) $value[ $device ];
		}

		if (
			isset( $value['desktop'] ) &&
			'' !== $value['desktop']
		) {
			return (string) $value['desktop'];
		}

		if (
			isset( $value['tablet'] ) &&
			'' !== $value['tablet']
		) {
			return (string) $value['tablet'];
		}

		if (
			isset( $value['mobile'] ) &&
			'' !== $value['mobile']
		) {
			return (string) $value['mobile'];
		}

		return $fallback;
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_row_layout_sanitize_css_value' ) ) {
	function uplifters_site_builder_blocks_row_layout_sanitize_css_value(
		string $value
	): string {
		$value = wp_strip_all_tags( $value );

		$value = str_replace(
			array( '<', '>', '{', '}', ';' ),
			'',
			$value
		);

		return trim( $value );
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_row_layout_sanitize_color' ) ) {
	function uplifters_site_builder_blocks_row_layout_sanitize_color(
		string $value
	): string {
		$value = trim( $value );

		if ( '' === $value ) {
			return '';
		}

		if (
			preg_match(
				'/^#[a-fA-F0-9]{3,8}$/',
				$value
			)
		) {
			return $value;
		}

		if (
			preg_match(
				'/^rgb[a]?\([0-9.,\s%]+\)$/',
				$value
			)
		) {
			return $value;
		}

		return '';
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_row_layout_row_heights' ) ) {
	/**
	 * One device's custom row heights, in px, keyed by row (1-based, document
	 * order). Rows without one are Auto and left out. The editor saves them as
	 * one entry per row, null for Auto.
	 *
	 * @param array  $attributes Block attributes.
	 * @param string $device     desktop, tablet or mobile.
	 * @param int    $count      Number of rows the block renders.
	 * @return array<int,float>
	 */
	function uplifters_site_builder_blocks_row_layout_row_heights(
		array $attributes,
		string $device,
		int $count
	): array {
		$raw = $attributes['rowHeights'][ $device ] ?? null;

		if ( ! is_array( $raw ) ) {
			return array();
		}

		$heights = array();

		foreach ( array_values( $raw ) as $index => $value ) {
			if ( $index >= $count ) {
				break;
			}

			if ( ! is_numeric( $value ) || (float) $value < 0 ) {
				continue;
			}

			$heights[ $index + 1 ] = round( (float) $value, 2 );
		}

		return $heights;
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_row_layout_row_value' ) ) {
	/**
	 * One value of a row's style for a device (edit.js, "Row styles"): the
	 * device's own, else the next larger device's — tablet takes desktop's,
	 * mobile takes tablet's and so desktop's. Null when no device has one.
	 *
	 * @param mixed  $entry  One row's entry in `rowStyles`.
	 * @param string $prop   backgroundColor | borderRadius | shadow.
	 * @param string $device desktop, tablet or mobile.
	 * @return mixed
	 */
	function uplifters_site_builder_blocks_row_layout_row_value( $entry, string $prop, string $device ) {
		$values = is_array( $entry ) && is_array( $entry[ $prop ] ?? null ) ? $entry[ $prop ] : array();

		$chain = match ( $device ) {
			'mobile' => array( 'mobile', 'tablet', 'desktop' ),
			'tablet' => array( 'tablet', 'desktop' ),
			default  => array( 'desktop' ),
		};

		foreach ( $chain as $source ) {
			$value = $values[ $source ] ?? null;

			if ( null !== $value && '' !== $value ) {
				return $value;
			}
		}

		return null;
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_row_layout_style_color' ) ) {
	/**
	 * A row style's color — hex, rgb(a) or hsl(a), as the editor's pickers give
	 * them — or '' for anything else, the same as edit.js accepts.
	 *
	 * @param mixed $value A color.
	 * @return string
	 */
	function uplifters_site_builder_blocks_row_layout_style_color( $value ): string {
		$color = is_string( $value ) ? trim( $value ) : '';

		$is_valid = preg_match( '/^#[a-fA-F0-9]{3,8}$/', $color )
			|| preg_match( '/^rgba?\([0-9.,\s%]+\)$/', $color )
			|| preg_match( '/^hsla?\([0-9.,\s%deg]+\)$/', $color );

		return $is_valid ? $color : '';
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_row_layout_row_look' ) ) {
	/**
	 * A row's look on one device, as CSS declarations, and whether its content
	 * is clipped to its rounded corners. `none` is "nothing on this device"
	 * where a larger device has something; a radius of 0 is no corners.
	 *
	 * `!important`, so a row — the block itself — does not keep its own
	 * background or corners over it.
	 *
	 * `painted` says whether any of it can be seen on its own — a background or
	 * a shadow; corners alone cannot.
	 *
	 * @param mixed  $entry  One row's entry in `rowStyles`.
	 * @param string $device desktop, tablet or mobile.
	 * @return array{declarations: string, clip: bool, painted: bool}
	 */
	function uplifters_site_builder_blocks_row_layout_row_look( $entry, string $device ): array {
		$declarations = '';
		$painted      = false;

		$background = uplifters_site_builder_blocks_row_layout_row_value( $entry, 'backgroundColor', $device );

		if ( is_string( $background ) && 'none' !== $background ) {
			$color = uplifters_site_builder_blocks_row_layout_style_color( $background );

			if ( '' !== $color ) {
				$declarations .= 'background-color:' . $color . ' !important;';
				$painted       = true;
			}
		}

		$radius = uplifters_site_builder_blocks_row_layout_row_value( $entry, 'borderRadius', $device );
		$radius = is_numeric( $radius ) ? (int) min( 500, max( 0, round( (float) $radius ) ) ) : 0;

		if ( $radius > 0 ) {
			$declarations .= 'border-radius:' . $radius . 'px !important;';
		}

		$shadow = uplifters_site_builder_blocks_row_layout_row_value( $entry, 'shadow', $device );

		if ( is_array( $shadow ) ) {
			$number = static function ( $value, $min, $max ) {
				return (int) max( $min, min( $max, round( is_numeric( $value ) ? (float) $value : 0 ) ) );
			};

			$color = uplifters_site_builder_blocks_row_layout_style_color( $shadow['color'] ?? '' );

			$declarations .= 'box-shadow:'
				. $number( $shadow['x'] ?? 0, -200, 200 ) . 'px '
				. $number( $shadow['y'] ?? 0, -200, 200 ) . 'px '
				. $number( $shadow['blur'] ?? 0, 0, 300 ) . 'px '
				. $number( $shadow['spread'] ?? 0, -200, 200 ) . 'px '
				. ( '' !== $color ? $color : 'rgba(0, 0, 0, 0.12)' )
				. ' !important;';
			$painted       = true;
		}

		return array(
			'declarations' => $declarations,
			'clip'         => $radius > 0 && false !== ( is_array( $entry ) ? ( $entry['clip'] ?? true ) : true ),
			'painted'      => $painted,
		);
	}
}

$uplifters_site_builder_blocks_unique_id = wp_unique_id( 'uplifters-site-builder-blocks-row-layout-' );

$uplifters_site_builder_blocks_desktop_padding = uplifters_site_builder_blocks_row_layout_sanitize_css_value(
	uplifters_site_builder_blocks_row_layout_responsive_value(
		$attributes,
		'padding',
		'desktop',
		'5px'
	)
);

$uplifters_site_builder_blocks_tablet_padding = uplifters_site_builder_blocks_row_layout_sanitize_css_value(
	uplifters_site_builder_blocks_row_layout_responsive_value(
		$attributes,
		'padding',
		'tablet',
		$uplifters_site_builder_blocks_desktop_padding
	)
);

$uplifters_site_builder_blocks_mobile_padding = uplifters_site_builder_blocks_row_layout_sanitize_css_value(
	uplifters_site_builder_blocks_row_layout_responsive_value(
		$attributes,
		'padding',
		'mobile',
		$uplifters_site_builder_blocks_desktop_padding
	)
);

$uplifters_site_builder_blocks_desktop_margin = uplifters_site_builder_blocks_row_layout_sanitize_css_value(
	uplifters_site_builder_blocks_row_layout_responsive_value(
		$attributes,
		'margin',
		'desktop',
		'0px'
	)
);

$uplifters_site_builder_blocks_tablet_margin = uplifters_site_builder_blocks_row_layout_sanitize_css_value(
	uplifters_site_builder_blocks_row_layout_responsive_value(
		$attributes,
		'margin',
		'tablet',
		$uplifters_site_builder_blocks_desktop_margin
	)
);

$uplifters_site_builder_blocks_mobile_margin = uplifters_site_builder_blocks_row_layout_sanitize_css_value(
	uplifters_site_builder_blocks_row_layout_responsive_value(
		$attributes,
		'margin',
		'mobile',
		$uplifters_site_builder_blocks_desktop_margin
	)
);

$uplifters_site_builder_blocks_desktop_radius = uplifters_site_builder_blocks_row_layout_sanitize_css_value(
	uplifters_site_builder_blocks_row_layout_responsive_value(
		$attributes,
		'borderRadius',
		'desktop',
		'0px'
	)
);

$uplifters_site_builder_blocks_tablet_radius = uplifters_site_builder_blocks_row_layout_sanitize_css_value(
	uplifters_site_builder_blocks_row_layout_responsive_value(
		$attributes,
		'borderRadius',
		'tablet',
		$uplifters_site_builder_blocks_desktop_radius
	)
);

$uplifters_site_builder_blocks_mobile_radius = uplifters_site_builder_blocks_row_layout_sanitize_css_value(
	uplifters_site_builder_blocks_row_layout_responsive_value(
		$attributes,
		'borderRadius',
		'mobile',
		$uplifters_site_builder_blocks_desktop_radius
	)
);

$uplifters_site_builder_blocks_desktop_bg = uplifters_site_builder_blocks_row_layout_sanitize_color(
	uplifters_site_builder_blocks_row_layout_responsive_value(
		$attributes,
		'backgroundColor',
		'desktop',
		''
	)
);

$uplifters_site_builder_blocks_tablet_bg = uplifters_site_builder_blocks_row_layout_sanitize_color(
	uplifters_site_builder_blocks_row_layout_responsive_value(
		$attributes,
		'backgroundColor',
		'tablet',
		$uplifters_site_builder_blocks_desktop_bg
	)
);

$uplifters_site_builder_blocks_mobile_bg = uplifters_site_builder_blocks_row_layout_sanitize_color(
	uplifters_site_builder_blocks_row_layout_responsive_value(
		$attributes,
		'backgroundColor',
		'mobile',
		$uplifters_site_builder_blocks_desktop_bg
	)
);

$uplifters_site_builder_blocks_desktop_gap = uplifters_site_builder_blocks_row_layout_sanitize_css_value(
	uplifters_site_builder_blocks_row_layout_responsive_value(
		$attributes,
		'dividerGap',
		'desktop',
		'5px'
	)
);

$uplifters_site_builder_blocks_tablet_gap = uplifters_site_builder_blocks_row_layout_sanitize_css_value(
	uplifters_site_builder_blocks_row_layout_responsive_value(
		$attributes,
		'dividerGap',
		'tablet',
		$uplifters_site_builder_blocks_desktop_gap
	)
);

$uplifters_site_builder_blocks_mobile_gap = uplifters_site_builder_blocks_row_layout_sanitize_css_value(
	uplifters_site_builder_blocks_row_layout_responsive_value(
		$attributes,
		'dividerGap',
		'mobile',
		$uplifters_site_builder_blocks_desktop_gap
	)
);

$uplifters_site_builder_blocks_static_css  = '';

$uplifters_site_builder_blocks_static_css .= '.uplifters-site-builder-blocks-row-layout-wrapper{';
$uplifters_site_builder_blocks_static_css .= 'box-sizing:border-box;';
$uplifters_site_builder_blocks_static_css .= '}';

$uplifters_site_builder_blocks_static_css .= '.uplifters-site-builder-blocks-row-layout{';
$uplifters_site_builder_blocks_static_css .= 'display:flex;';
$uplifters_site_builder_blocks_static_css .= 'flex-direction:column;';
$uplifters_site_builder_blocks_static_css .= '}';

/* Each inner block is a row. Dropping its own leading/trailing margins keeps
   the visible space between rows equal to the Divider Gap only. */
$uplifters_site_builder_blocks_static_css .= '.uplifters-site-builder-blocks-row-layout>*{';
$uplifters_site_builder_blocks_static_css .= 'width:100%;';
$uplifters_site_builder_blocks_static_css .= 'min-width:0;';
$uplifters_site_builder_blocks_static_css .= 'box-sizing:border-box;';
$uplifters_site_builder_blocks_static_css .= 'margin-top:0;';
$uplifters_site_builder_blocks_static_css .= 'margin-block-start:0;';
$uplifters_site_builder_blocks_static_css .= 'margin-bottom:0;';
$uplifters_site_builder_blocks_static_css .= 'margin-block-end:0;';
$uplifters_site_builder_blocks_static_css .= '}';

/* An image block used as a row should not keep the figure's default side gap. */
$uplifters_site_builder_blocks_static_css .= '.uplifters-site-builder-blocks-row-layout>figure{';
$uplifters_site_builder_blocks_static_css .= 'margin-left:0;';
$uplifters_site_builder_blocks_static_css .= 'margin-right:0;';
$uplifters_site_builder_blocks_static_css .= '}';

$uplifters_site_builder_blocks_static_css .= '.uplifters-site-builder-blocks-row-layout>figure>img{';
$uplifters_site_builder_blocks_static_css .= 'display:block;';
$uplifters_site_builder_blocks_static_css .= '}';

$uplifters_site_builder_blocks_dynamic_css  = '';

$uplifters_site_builder_blocks_dynamic_css .= '#' . $uplifters_site_builder_blocks_unique_id . '{';
$uplifters_site_builder_blocks_dynamic_css .= 'padding:' . $uplifters_site_builder_blocks_desktop_padding . ';';
$uplifters_site_builder_blocks_dynamic_css .= 'margin:' . $uplifters_site_builder_blocks_desktop_margin . ';';
$uplifters_site_builder_blocks_dynamic_css .= 'border-radius:' . $uplifters_site_builder_blocks_desktop_radius . ';';

if ( $uplifters_site_builder_blocks_desktop_bg ) {
	$uplifters_site_builder_blocks_dynamic_css .= 'background-color:' . $uplifters_site_builder_blocks_desktop_bg . ';';
}

$uplifters_site_builder_blocks_dynamic_css .= '}';

$uplifters_site_builder_blocks_dynamic_css .= '#' . $uplifters_site_builder_blocks_unique_id . ' .uplifters-site-builder-blocks-row-layout{';
$uplifters_site_builder_blocks_dynamic_css .= 'gap:' . $uplifters_site_builder_blocks_desktop_gap . ';';
$uplifters_site_builder_blocks_dynamic_css .= '}';

/*
 * An empty row exists only in the editor — unless it has a look of its own
 * there (Row Styles: a background or a shadow), which would be lost on the
 * page. Those are printed too, as empty elements after the blocks (render
 * below): the slots past the blocks are the empty rows, in order (the editor
 * shows `rows` of them in all), so one is printed for every empty slot up to
 * the last one with a look, and every row keeps its nth-child place.
 * `rendered_count` is how many rows the page then has; it is the number of
 * blocks when no empty row has a look, and nothing changes.
 */
$uplifters_site_builder_blocks_filled_count   = \UpliftersSiteBuilderBlocks\CanvasPanel\ResponsiveOrderCss::count_inner_blocks( $block );
$uplifters_site_builder_blocks_row_total      = max( 1, $uplifters_site_builder_blocks_filled_count, is_numeric( $attributes['rows'] ?? null ) ? (int) $attributes['rows'] : 0 );
$uplifters_site_builder_blocks_row_styles     = is_array( $attributes['rowStyles'] ?? null ) ? array_values( $attributes['rowStyles'] ) : array();
$uplifters_site_builder_blocks_rendered_count = $uplifters_site_builder_blocks_filled_count;

for ( $uplifters_site_builder_blocks_index = $uplifters_site_builder_blocks_filled_count; $uplifters_site_builder_blocks_index < $uplifters_site_builder_blocks_row_total; $uplifters_site_builder_blocks_index++ ) {
	foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_device ) {
		if ( uplifters_site_builder_blocks_row_layout_row_look( $uplifters_site_builder_blocks_row_styles[ $uplifters_site_builder_blocks_index ] ?? null, $uplifters_site_builder_blocks_device )['painted'] ) {
			$uplifters_site_builder_blocks_rendered_count = $uplifters_site_builder_blocks_index + 1;
			break;
		}
	}
}

/* Per-device row order. save.js wraps the rows in their own flex container, so
   that container — not the outer wrapper — is what the order rules target. */
$uplifters_site_builder_blocks_order_css = \UpliftersSiteBuilderBlocks\CanvasPanel\ResponsiveOrderCss::device_css(
	'#' . $uplifters_site_builder_blocks_unique_id . ' .uplifters-site-builder-blocks-row-layout',
	$attributes['childOrder'] ?? null,
	$uplifters_site_builder_blocks_rendered_count
);

/*
 * Per-device row heights. A row is as tall as its content unless it was given
 * a height of its own, and each device keeps its own heights. The breakpoints
 * cascade, though: a height set on desktop would also hold on tablet and
 * mobile, so a narrower device puts such a row back to auto unless it has a
 * height of its own. Rows are counted as nth-child, as the order rules do;
 * the `>` keeps the rules off the rows of a row layout nested in this one.
 */
$uplifters_site_builder_blocks_row_count  = $uplifters_site_builder_blocks_rendered_count;
$uplifters_site_builder_blocks_height_css = array(
	'desktop' => '',
	'tablet'  => '',
	'mobile'  => '',
);
$uplifters_site_builder_blocks_wider_heights = array();

// The rows that have a height on at least one device, keyed by slot.
$uplifters_site_builder_blocks_fit_slots = array();

// Per device, what keeps a row's content inside its height (see below).
$uplifters_site_builder_blocks_overflow_css = array(
	'desktop' => '',
	'tablet'  => '',
	'mobile'  => '',
);

// Each device's own heights, keyed by slot (for the empty rows, below).
$uplifters_site_builder_blocks_device_heights = array();

foreach ( array_keys( $uplifters_site_builder_blocks_height_css ) as $uplifters_site_builder_blocks_device ) {
	$uplifters_site_builder_blocks_heights = uplifters_site_builder_blocks_row_layout_row_heights(
		$attributes,
		$uplifters_site_builder_blocks_device,
		$uplifters_site_builder_blocks_row_count
	);

	$uplifters_site_builder_blocks_device_heights[ $uplifters_site_builder_blocks_device ] = $uplifters_site_builder_blocks_heights;

	$uplifters_site_builder_blocks_height_slots = array_unique(
		array_merge(
			array_keys( $uplifters_site_builder_blocks_heights ),
			array_keys( $uplifters_site_builder_blocks_wider_heights )
		)
	);
	sort( $uplifters_site_builder_blocks_height_slots );

	foreach ( $uplifters_site_builder_blocks_height_slots as $uplifters_site_builder_blocks_slot ) {
		$uplifters_site_builder_blocks_has_height = isset( $uplifters_site_builder_blocks_heights[ $uplifters_site_builder_blocks_slot ] );

		$uplifters_site_builder_blocks_height_css[ $uplifters_site_builder_blocks_device ] .= '#' . $uplifters_site_builder_blocks_unique_id . '>.uplifters-site-builder-blocks-row-layout>*:nth-child(' . (int) $uplifters_site_builder_blocks_slot . '){';
		$uplifters_site_builder_blocks_height_css[ $uplifters_site_builder_blocks_device ] .= 'height:' . (
			$uplifters_site_builder_blocks_has_height
				? $uplifters_site_builder_blocks_heights[ $uplifters_site_builder_blocks_slot ] . 'px'
				: 'auto'
		) . ';';
		/*
		 * A row with a height of its own that lays its blocks out in a grid
		 * (a Column Layout) gives them that height and no more: without it the
		 * grid's rows grow to their content, a tall image included, and spill
		 * out over the next row.
		 */
		$uplifters_site_builder_blocks_height_css[ $uplifters_site_builder_blocks_device ] .= 'grid-auto-rows:' . ( $uplifters_site_builder_blocks_has_height ? 'minmax(0,1fr)' : 'auto' ) . ';';
		$uplifters_site_builder_blocks_height_css[ $uplifters_site_builder_blocks_device ] .= '}';
	}

	// What the next, narrower device would inherit through the cascade.
	$uplifters_site_builder_blocks_wider_heights = $uplifters_site_builder_blocks_heights;

	foreach ( array_keys( $uplifters_site_builder_blocks_heights ) as $uplifters_site_builder_blocks_slot ) {
		$uplifters_site_builder_blocks_fit_slots[ $uplifters_site_builder_blocks_slot ] = true;

		/*
		 * Nothing leaves a row with a height of its own: content taller than
		 * the row scrolls inside it. A Column Layout row scrolls column by
		 * column, so a long text scrolls while the image beside it stays, and
		 * clips whatever else would still reach past it; any other row scrolls
		 * as a whole. Only across the overflow's own axis: a scrollbar never
		 * shows for something too wide.
		 */
		$uplifters_site_builder_blocks_row = '#' . $uplifters_site_builder_blocks_unique_id . '>.uplifters-site-builder-blocks-row-layout>*:nth-child(' . (int) $uplifters_site_builder_blocks_slot . ')';

		$uplifters_site_builder_blocks_overflow_css[ $uplifters_site_builder_blocks_device ] .= $uplifters_site_builder_blocks_row . ':not(.column-layout),' . $uplifters_site_builder_blocks_row . '.column-layout>*{overflow-x:hidden;overflow-y:auto;scrollbar-width:thin;}';
		$uplifters_site_builder_blocks_overflow_css[ $uplifters_site_builder_blocks_device ] .= $uplifters_site_builder_blocks_row . '.column-layout{overflow:clip;}';
	}
}

/*
 * Each device's overflow rules hold for that device's widths only, rather than
 * cascading down to the narrower ones: a row that is Auto on a device keeps
 * whatever overflow its own block gives it there.
 */
$uplifters_site_builder_blocks_overflow_media = array(
	'desktop' => '@media (min-width:1025px)',
	'tablet'  => '@media (min-width:768px) and (max-width:1024px)',
	'mobile'  => '@media (max-width:767px)',
);

foreach ( $uplifters_site_builder_blocks_overflow_css as $uplifters_site_builder_blocks_device => $uplifters_site_builder_blocks_rules ) {
	if ( '' !== $uplifters_site_builder_blocks_rules ) {
		$uplifters_site_builder_blocks_dynamic_css .= $uplifters_site_builder_blocks_overflow_media[ $uplifters_site_builder_blocks_device ] . '{' . $uplifters_site_builder_blocks_rules . '}';
	}
}

/*
 * Every row's own width (Settings → Row Width) and look (Styles → Row Styles),
 * one entry per row by slot, the k-th row being nth-child(k) — a block, or one
 * of the empty rows printed for their look (above).
 *
 * An empty row has no height of its own: where it has a look it keeps the
 * editor's empty-row height (96px, editor.scss), unless it was given a height
 * on that device; on a device where it has nothing to show it is left out, so
 * it adds no gap between the rows.
 *
 * A width is a percent of the layout, centred; devices do not inherit it, as
 * with the heights. A look takes the next larger device's where a device has
 * none of its own. Each device gets its rules in its own exact range, so a
 * device left with nothing keeps the row's own width, background, corners and
 * shadow. The clip has no weight (:where): a row with a height keeps
 * scrolling. `!important` on the width: a Column Layout row sets its own
 * width inline.
 */
$uplifters_site_builder_blocks_row_widths = is_array( $attributes['rowWidths'] ?? null ) ? $attributes['rowWidths'] : array();

foreach ( $uplifters_site_builder_blocks_overflow_media as $uplifters_site_builder_blocks_device => $uplifters_site_builder_blocks_media ) {
	$uplifters_site_builder_blocks_rules = '';

	$uplifters_site_builder_blocks_device_widths = is_array( $uplifters_site_builder_blocks_row_widths[ $uplifters_site_builder_blocks_device ] ?? null )
		? array_values( $uplifters_site_builder_blocks_row_widths[ $uplifters_site_builder_blocks_device ] )
		: array();

	for ( $uplifters_site_builder_blocks_index = 0; $uplifters_site_builder_blocks_index < $uplifters_site_builder_blocks_row_count; $uplifters_site_builder_blocks_index++ ) {
		$uplifters_site_builder_blocks_row = '#' . $uplifters_site_builder_blocks_unique_id . '>.uplifters-site-builder-blocks-row-layout>*:nth-child(' . ( $uplifters_site_builder_blocks_index + 1 ) . ')';

		$uplifters_site_builder_blocks_width = $uplifters_site_builder_blocks_device_widths[ $uplifters_site_builder_blocks_index ] ?? null;

		if ( is_numeric( $uplifters_site_builder_blocks_width ) ) {
			$uplifters_site_builder_blocks_width = (int) max( 10, min( 100, round( (float) $uplifters_site_builder_blocks_width ) ) );

			if ( $uplifters_site_builder_blocks_width < 100 ) {
				$uplifters_site_builder_blocks_rules .= $uplifters_site_builder_blocks_row . '{width:' . $uplifters_site_builder_blocks_width . '% !important;align-self:center;}';
			}
		}

		$uplifters_site_builder_blocks_entry = $uplifters_site_builder_blocks_row_styles[ $uplifters_site_builder_blocks_index ] ?? null;
		$uplifters_site_builder_blocks_empty = $uplifters_site_builder_blocks_index >= $uplifters_site_builder_blocks_filled_count;

		if ( ! is_array( $uplifters_site_builder_blocks_entry ) ) {
			if ( $uplifters_site_builder_blocks_empty ) {
				$uplifters_site_builder_blocks_rules .= $uplifters_site_builder_blocks_row . '{display:none;}';
			}

			continue;
		}

		$uplifters_site_builder_blocks_look = uplifters_site_builder_blocks_row_layout_row_look( $uplifters_site_builder_blocks_entry, $uplifters_site_builder_blocks_device );

		if ( $uplifters_site_builder_blocks_empty && ! $uplifters_site_builder_blocks_look['painted'] ) {
			$uplifters_site_builder_blocks_rules .= $uplifters_site_builder_blocks_row . '{display:none;}';
		}

		if ( '' !== $uplifters_site_builder_blocks_look['declarations'] ) {
			$uplifters_site_builder_blocks_rules .= $uplifters_site_builder_blocks_row . '{' . $uplifters_site_builder_blocks_look['declarations']
				. (
					$uplifters_site_builder_blocks_empty
					&& $uplifters_site_builder_blocks_look['painted']
					&& ! isset( $uplifters_site_builder_blocks_device_heights[ $uplifters_site_builder_blocks_device ][ $uplifters_site_builder_blocks_index + 1 ] )
						? 'min-height:96px;'
						: ''
				)
				. '}';
		}

		if ( $uplifters_site_builder_blocks_look['clip'] ) {
			$uplifters_site_builder_blocks_rules .= ':where(' . $uplifters_site_builder_blocks_row . '){overflow:hidden;overflow:clip;}';
		}
	}

	if ( '' !== $uplifters_site_builder_blocks_rules ) {
		$uplifters_site_builder_blocks_dynamic_css .= $uplifters_site_builder_blocks_media . '{' . $uplifters_site_builder_blocks_rules . '}';
	}
}

/*
 * The images of a row with a height of its own fit inside it: an image block
 * that is the row, or one of its blocks (a Column Layout's column), is held to
 * the height it has there and its picture shrinks into that, cropped by the
 * image's own object-fit (cover unless the block says otherwise), its caption
 * kept below it. Printed once for every row with a height on any device: on a
 * device where the row is Auto the image's place is as tall as its content,
 * so nothing shrinks.
 */
foreach ( array_keys( $uplifters_site_builder_blocks_fit_slots ) as $uplifters_site_builder_blocks_slot ) {
	$uplifters_site_builder_blocks_row = '#' . $uplifters_site_builder_blocks_unique_id . '>.uplifters-site-builder-blocks-row-layout>*:nth-child(' . (int) $uplifters_site_builder_blocks_slot . ')';
	$uplifters_site_builder_blocks_figures = array(
		$uplifters_site_builder_blocks_row . ':is(figure)',
		$uplifters_site_builder_blocks_row . '>figure',
	);
	$uplifters_site_builder_blocks_links = array();
	$uplifters_site_builder_blocks_images = array();

	foreach ( $uplifters_site_builder_blocks_figures as $uplifters_site_builder_blocks_figure ) {
		$uplifters_site_builder_blocks_links[]  = $uplifters_site_builder_blocks_figure . '>a';
		$uplifters_site_builder_blocks_images[] = $uplifters_site_builder_blocks_figure . '>img';
		$uplifters_site_builder_blocks_images[] = $uplifters_site_builder_blocks_figure . '>a>img';
	}

	$uplifters_site_builder_blocks_dynamic_css .= implode( ',', $uplifters_site_builder_blocks_figures ) . '{display:flex;flex-direction:column;max-height:100%;min-height:0;}';
	$uplifters_site_builder_blocks_dynamic_css .= implode( ',', $uplifters_site_builder_blocks_links ) . '{display:flex;flex-direction:column;min-height:0;}';
	$uplifters_site_builder_blocks_dynamic_css .= implode( ',', $uplifters_site_builder_blocks_images ) . '{flex:0 1 auto;min-height:0;object-fit:var(--uplifters-site-builder-blocks-image-single-object-fit,cover);}';
}

$uplifters_site_builder_blocks_dynamic_css .= $uplifters_site_builder_blocks_order_css['desktop'];
$uplifters_site_builder_blocks_dynamic_css .= $uplifters_site_builder_blocks_height_css['desktop'];

$uplifters_site_builder_blocks_dynamic_css .= '@media (max-width:1024px){';

$uplifters_site_builder_blocks_dynamic_css .= '#' . $uplifters_site_builder_blocks_unique_id . '{';
$uplifters_site_builder_blocks_dynamic_css .= 'padding:' . $uplifters_site_builder_blocks_tablet_padding . ';';
$uplifters_site_builder_blocks_dynamic_css .= 'margin:' . $uplifters_site_builder_blocks_tablet_margin . ';';
$uplifters_site_builder_blocks_dynamic_css .= 'border-radius:' . $uplifters_site_builder_blocks_tablet_radius . ';';

if ( $uplifters_site_builder_blocks_tablet_bg ) {
	$uplifters_site_builder_blocks_dynamic_css .= 'background-color:' . $uplifters_site_builder_blocks_tablet_bg . ';';
}

$uplifters_site_builder_blocks_dynamic_css .= '}';

$uplifters_site_builder_blocks_dynamic_css .= '#' . $uplifters_site_builder_blocks_unique_id . ' .uplifters-site-builder-blocks-row-layout{';
$uplifters_site_builder_blocks_dynamic_css .= 'gap:' . $uplifters_site_builder_blocks_tablet_gap . ';';
$uplifters_site_builder_blocks_dynamic_css .= '}';

$uplifters_site_builder_blocks_dynamic_css .= $uplifters_site_builder_blocks_order_css['tablet'];
$uplifters_site_builder_blocks_dynamic_css .= $uplifters_site_builder_blocks_height_css['tablet'];

$uplifters_site_builder_blocks_dynamic_css .= '}';

$uplifters_site_builder_blocks_dynamic_css .= '@media (max-width:767px){';

$uplifters_site_builder_blocks_dynamic_css .= '#' . $uplifters_site_builder_blocks_unique_id . '{';
$uplifters_site_builder_blocks_dynamic_css .= 'padding:' . $uplifters_site_builder_blocks_mobile_padding . ';';
$uplifters_site_builder_blocks_dynamic_css .= 'margin:' . $uplifters_site_builder_blocks_mobile_margin . ';';
$uplifters_site_builder_blocks_dynamic_css .= 'border-radius:' . $uplifters_site_builder_blocks_mobile_radius . ';';

if ( $uplifters_site_builder_blocks_mobile_bg ) {
	$uplifters_site_builder_blocks_dynamic_css .= 'background-color:' . $uplifters_site_builder_blocks_mobile_bg . ';';
}

$uplifters_site_builder_blocks_dynamic_css .= '}';

$uplifters_site_builder_blocks_dynamic_css .= '#' . $uplifters_site_builder_blocks_unique_id . ' .uplifters-site-builder-blocks-row-layout{';
$uplifters_site_builder_blocks_dynamic_css .= 'gap:' . $uplifters_site_builder_blocks_mobile_gap . ';';
$uplifters_site_builder_blocks_dynamic_css .= '}';

$uplifters_site_builder_blocks_dynamic_css .= $uplifters_site_builder_blocks_order_css['mobile'];
$uplifters_site_builder_blocks_dynamic_css .= $uplifters_site_builder_blocks_height_css['mobile'];

$uplifters_site_builder_blocks_dynamic_css .= '}';

$uplifters_site_builder_blocks_css = $uplifters_site_builder_blocks_static_css . $uplifters_site_builder_blocks_dynamic_css;
$uplifters_site_builder_blocks_css = wp_strip_all_tags( $uplifters_site_builder_blocks_css );

// The rules count the rows, so they skip what a row may leave beside it without
// showing, such as an embed code's script.
\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue(
	$block,
	\UpliftersSiteBuilderBlocks\CanvasPanel\ResponsiveOrderCss::skip_unseen( $uplifters_site_builder_blocks_css, $content, $block )
);

/*
 * The empty rows printed for their look (see rendered_count above), after the
 * blocks inside the rows' own container — save.js's element, whose closing
 * tag ends the content.
 */
if ( $uplifters_site_builder_blocks_rendered_count > $uplifters_site_builder_blocks_filled_count ) {
	$uplifters_site_builder_blocks_close = strrpos( $content, '</div>' );

	if ( false !== $uplifters_site_builder_blocks_close ) {
		$content = substr_replace(
			$content,
			str_repeat( '<div class="uplifters-site-builder-blocks-row-layout__empty-slot" aria-hidden="true"></div>', $uplifters_site_builder_blocks_rendered_count - $uplifters_site_builder_blocks_filled_count ),
			$uplifters_site_builder_blocks_close,
			0
		);
	}
}
?>

<div
	id="<?php echo esc_attr( $uplifters_site_builder_blocks_unique_id ); ?>"
	class="uplifters-site-builder-blocks-row-layout-wrapper"
>
	<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Already-rendered inner block markup. ?>
</div>
