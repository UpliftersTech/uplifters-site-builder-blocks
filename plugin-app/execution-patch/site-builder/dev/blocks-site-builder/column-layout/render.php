<?php
/**
 * Server-side rendering for the Columns Layout block.
 *
 * @package UpliftersSiteBuilderBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// ── Helper functions (declared once per page) ─────────────────────────────────

if ( ! function_exists( 'uplifters_site_builder_blocks_p_column_layout_get_equal_widths' ) ) {
	function uplifters_site_builder_blocks_p_column_layout_get_equal_widths( $count ) {
		$count = absint( $count );
		if ( $count < 1 ) return array();
		return array_fill( 0, $count, 100 / $count );
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_p_column_layout_normalize_widths' ) ) {
	function uplifters_site_builder_blocks_p_column_layout_normalize_widths( $widths, $count ) {
		$count = absint( $count );
		if ( $count < 1 ) return array();

		if ( ! is_array( $widths ) || count( $widths ) !== $count ) {
			return uplifters_site_builder_blocks_p_column_layout_get_equal_widths( $count );
		}

		$nums  = array_map(
			static fn( $w ) => is_numeric( $w ) ? max( 0, (float) $w ) : 0,
			$widths
		);
		$total = array_sum( $nums );

		// A width of 0 is a column that fits its content, so a list of
		// them all is every column fitting its content.
		if ( $total <= 0 ) return array_fill( 0, $count, 0.0 );

		return array_map( static fn( $w ) => ( $w / $total ) * 100, $nums );
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_p_column_layout_make_grid_template' ) ) {
	function uplifters_site_builder_blocks_p_column_layout_make_grid_template( $widths, $count ) {
		$count = max( 1, absint( $count ) );
		$norm  = uplifters_site_builder_blocks_p_column_layout_normalize_widths( $widths, $count );

		if ( empty( $norm ) ) {
			return sprintf( 'repeat(%d,minmax(1ch,1fr))', $count );
		}

		return implode( ' ', array_map(
			static function ( $w ) {
				// 0: the column is as wide as its content.
				if ( $w <= 0 ) {
					return 'auto';
				}

				$f = rtrim( rtrim( number_format( (float) $w, 6, '.', '' ), '0' ), '.' );
				return "minmax(1ch,{$f}fr)";
			},
			$norm
		) );
	}
}

/**
 * Extract a device-specific widths array from the columnWidths attribute.
 *
 * Handles two shapes:
 *   - object { desktop:[], tablet:[], mobile:[] }   → current shape
 *   - anything else                                  → equal widths
 *
 * Cascade: tablet inherits desktop, mobile inherits tablet.
 *
 * @param mixed  $raw    Raw columnWidths attribute.
 * @param string $device 'desktop' | 'tablet' | 'mobile'
 * @param int    $count  Number of columns.
 * @return array Normalised widths array.
 */
if ( ! function_exists( 'uplifters_site_builder_blocks_p_column_layout_resolve_column_widths' ) ) {
	function uplifters_site_builder_blocks_p_column_layout_resolve_column_widths( $raw, $device, $count ) {
		// Current object shape
		if ( is_array( $raw ) && isset( $raw['desktop'] ) ) {
			$desktop = is_array( $raw['desktop'] ) ? $raw['desktop'] : array();
			$tablet  = is_array( $raw['tablet']  ) ? $raw['tablet']  : $desktop;
			$mobile  = is_array( $raw['mobile']  ) ? $raw['mobile']  : $tablet;

			$widths = match ( $device ) {
				'mobile' => ! empty( $mobile ) ? $mobile : $tablet,
				'tablet' => ! empty( $tablet ) ? $tablet : $desktop,
				default  => $desktop,
			};

			return uplifters_site_builder_blocks_p_column_layout_normalize_widths( $widths, $count );
		}

		return uplifters_site_builder_blocks_p_column_layout_get_equal_widths( $count );
	}
}

/**
 * Resolve a gap value (number or object) for a specific device.
 *
 * @param mixed  $raw     Raw gap attribute.
 * @param string $device  'desktop' | 'tablet' | 'mobile'
 * @return float
 */
if ( ! function_exists( 'uplifters_site_builder_blocks_p_column_layout_resolve_gap' ) ) {
	function uplifters_site_builder_blocks_p_column_layout_resolve_gap( $raw, $device ) {
		if ( is_array( $raw ) && ! isset( $raw[0] ) ) {
			// Object shape
			$desktop = is_numeric( $raw['desktop'] ?? null ) ? (float) $raw['desktop'] : 0;
			$tablet  = is_numeric( $raw['tablet']  ?? null ) ? (float) $raw['tablet']  : $desktop;
			$mobile  = is_numeric( $raw['mobile']  ?? null ) ? (float) $raw['mobile']  : $tablet;

			return match ( $device ) {
				'mobile' => max( 0, min( 100, $mobile ) ),
				'tablet' => max( 0, min( 100, $tablet ) ),
				default  => max( 0, min( 100, $desktop ) ),
			};
		}

		return 0;
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_p_column_layout_resolve_spacing' ) ) {
	function uplifters_site_builder_blocks_p_column_layout_resolve_spacing( $raw, $device ) {
		if ( is_array( $raw ) && ! isset( $raw[0] ) ) {
			$desktop = is_numeric( $raw['desktop'] ?? null ) ? (float) $raw['desktop'] : 0;
			$tablet  = is_numeric( $raw['tablet']  ?? null ) ? (float) $raw['tablet']  : $desktop;
			$mobile  = is_numeric( $raw['mobile']  ?? null ) ? (float) $raw['mobile']  : $tablet;

			return match ( $device ) {
				'mobile' => max( 0, $mobile ),
				'tablet' => max( 0, $tablet ),
				default  => max( 0, $desktop ),
			};
		}

		return 0;
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_p_column_layout_sanitize_color' ) ) {
	function uplifters_site_builder_blocks_p_column_layout_sanitize_color( $value ) {
		$color = is_string( $value ) ? trim( $value ) : '';

		$is_valid = preg_match( '/^#[a-fA-F0-9]{3,8}$/', $color )
			|| preg_match( '/^rgb[a]?\([0-9.,\s%]+\)$/', $color )
			|| preg_match( '/^hsla?\([0-9.,\s%deg]+\)$/', $color );

		return $is_valid ? $color : '';
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_p_column_layout_resolve_color' ) ) {
	function uplifters_site_builder_blocks_p_column_layout_resolve_color( $raw, $device ) {
		if ( ! is_array( $raw ) ) {
			return '';
		}

		$desktop = uplifters_site_builder_blocks_p_column_layout_sanitize_color( $raw['desktop'] ?? '' );
		$tablet  = uplifters_site_builder_blocks_p_column_layout_sanitize_color( $raw['tablet'] ?? '' ) ?: $desktop;
		$mobile  = uplifters_site_builder_blocks_p_column_layout_sanitize_color( $raw['mobile'] ?? '' ) ?: $tablet;

		return match ( $device ) {
			'mobile' => $mobile,
			'tablet' => $tablet,
			default  => $desktop,
		};
	}
}

/**
 * Pin every filled column to the grid track it is shown in on one device.
 *
 * The editor keeps an empty column as a placeholder, so a column moved past an
 * empty one sits further along. The frontend renders only the filled columns,
 * and `order` alone would let grid auto-placement pull them back into the
 * empty tracks.
 *
 * @param string $selector Container selector.
 * @param int[]  $sequence Normalised sequence for the device.
 * @param int    $filled   Number of columns that hold a block.
 * @return string
 */
if ( ! function_exists( 'uplifters_site_builder_blocks_p_column_layout_track_css' ) ) {
	function uplifters_site_builder_blocks_p_column_layout_track_css( $selector, $sequence, $filled ) {
		$css = '';

		foreach ( $sequence as $position => $slot ) {
			if ( (int) $slot > $filled ) {
				continue;
			}

			$css .= $selector . '>*:nth-child(' . (int) $slot . '){grid-column-start:' . ( (int) $position + 1 ) . ' !important;}';
		}

		return $css;
	}
}

/**
 * One device's custom column heights, in px, keyed by column (1-based, document
 * order). Columns without one are Auto and left out. The editor saves them as
 * one entry per column, null for Auto.
 *
 * @param mixed  $raw    Raw columnHeights attribute.
 * @param string $device 'desktop' | 'tablet' | 'mobile'
 * @param int    $count  Number of columns that hold a block.
 * @return array<int,float>
 */
if ( ! function_exists( 'uplifters_site_builder_blocks_p_column_layout_column_heights' ) ) {
	function uplifters_site_builder_blocks_p_column_layout_column_heights( $raw, $device, $count ) {
		if ( ! is_array( $raw ) || ! isset( $raw[ $device ] ) || ! is_array( $raw[ $device ] ) ) {
			return array();
		}

		$heights = array();

		foreach ( array_values( $raw[ $device ] ) as $index => $value ) {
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

/**
 * One value of a column's style for a device (edit.js, "Column styles"): the
 * device's own, else the next larger device's — tablet takes desktop's, mobile
 * takes tablet's and so desktop's. Null when no device has one.
 *
 * @param mixed  $entry  One column's entry in `columnStyles`.
 * @param string $prop   backgroundColor | borderRadius | shadow.
 * @param string $device 'desktop' | 'tablet' | 'mobile'
 * @return mixed
 */
if ( ! function_exists( 'uplifters_site_builder_blocks_p_column_layout_column_value' ) ) {
	function uplifters_site_builder_blocks_p_column_layout_column_value( $entry, $prop, $device ) {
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

/**
 * A column's look on one device, as CSS declarations, and whether its content
 * is clipped to its rounded corners. `none` is "nothing on this device" where a
 * larger device has something; a radius of 0 is no corners.
 *
 * `!important`, so a column — the block itself — does not keep its own
 * background or corners over it.
 *
 * `painted` says whether any of it can be seen on its own — a background or a
 * shadow; corners alone cannot.
 *
 * @param mixed  $entry  One column's entry in `columnStyles`.
 * @param string $device 'desktop' | 'tablet' | 'mobile'
 * @return array{declarations: string, clip: bool, painted: bool}
 */
if ( ! function_exists( 'uplifters_site_builder_blocks_p_column_layout_column_look' ) ) {
	function uplifters_site_builder_blocks_p_column_layout_column_look( $entry, $device ) {
		$declarations = '';
		$painted      = false;

		$background = uplifters_site_builder_blocks_p_column_layout_column_value( $entry, 'backgroundColor', $device );

		if ( is_string( $background ) && 'none' !== $background ) {
			$color = uplifters_site_builder_blocks_p_column_layout_sanitize_color( $background );

			if ( '' !== $color ) {
				$declarations .= 'background-color:' . $color . ' !important;';
				$painted       = true;
			}
		}

		$radius = uplifters_site_builder_blocks_p_column_layout_column_value( $entry, 'borderRadius', $device );
		$radius = is_numeric( $radius ) ? (int) min( 500, max( 0, round( (float) $radius ) ) ) : 0;

		if ( $radius > 0 ) {
			$declarations .= 'border-radius:' . $radius . 'px !important;';
		}

		$shadow = uplifters_site_builder_blocks_p_column_layout_column_value( $entry, 'shadow', $device );

		if ( is_array( $shadow ) ) {
			$number = static function ( $value, $min, $max ) {
				return (int) max( $min, min( $max, round( is_numeric( $value ) ? (float) $value : 0 ) ) );
			};

			$color = uplifters_site_builder_blocks_p_column_layout_sanitize_color( $shadow['color'] ?? '' );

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

// ── Resolve attributes ────────────────────────────────────────────────────────

$uplifters_site_builder_blocks_section_count = isset( $attributes['sections'] )
	? absint( $attributes['sections'] )
	: 0;

// Every inner block is one column, as in the editor. Layouts saved while the
// default was 2 columns carry no `sections`, so never give them fewer tracks
// than they have blocks.
$uplifters_site_builder_blocks_section_count = max(
	$uplifters_site_builder_blocks_section_count,
	\UpliftersSiteBuilderBlocks\CanvasPanel\ResponsiveOrderCss::count_inner_blocks( $block )
);

if ( $uplifters_site_builder_blocks_section_count < 1 ) {
	return;
}

$uplifters_site_builder_blocks_raw_gap           = $attributes['gap']          ?? 0;
$uplifters_site_builder_blocks_raw_column_widths = $attributes['columnWidths'] ?? array();

$uplifters_site_builder_blocks_gap_desktop = uplifters_site_builder_blocks_p_column_layout_resolve_gap( $uplifters_site_builder_blocks_raw_gap, 'desktop' );
$uplifters_site_builder_blocks_gap_tablet  = uplifters_site_builder_blocks_p_column_layout_resolve_gap( $uplifters_site_builder_blocks_raw_gap, 'tablet'  );
$uplifters_site_builder_blocks_gap_mobile  = uplifters_site_builder_blocks_p_column_layout_resolve_gap( $uplifters_site_builder_blocks_raw_gap, 'mobile'  );

$uplifters_site_builder_blocks_raw_padding          = $attributes['padding']         ?? 0;
$uplifters_site_builder_blocks_raw_margin           = $attributes['margin']          ?? 0;
$uplifters_site_builder_blocks_raw_background_color = $attributes['backgroundColor'] ?? array();

$uplifters_site_builder_blocks_padding_desktop = uplifters_site_builder_blocks_p_column_layout_resolve_spacing( $uplifters_site_builder_blocks_raw_padding, 'desktop' );
$uplifters_site_builder_blocks_padding_tablet  = uplifters_site_builder_blocks_p_column_layout_resolve_spacing( $uplifters_site_builder_blocks_raw_padding, 'tablet' );
$uplifters_site_builder_blocks_padding_mobile  = uplifters_site_builder_blocks_p_column_layout_resolve_spacing( $uplifters_site_builder_blocks_raw_padding, 'mobile' );

$uplifters_site_builder_blocks_margin_desktop = uplifters_site_builder_blocks_p_column_layout_resolve_spacing( $uplifters_site_builder_blocks_raw_margin, 'desktop' );
$uplifters_site_builder_blocks_margin_tablet  = uplifters_site_builder_blocks_p_column_layout_resolve_spacing( $uplifters_site_builder_blocks_raw_margin, 'tablet' );
$uplifters_site_builder_blocks_margin_mobile  = uplifters_site_builder_blocks_p_column_layout_resolve_spacing( $uplifters_site_builder_blocks_raw_margin, 'mobile' );

$uplifters_site_builder_blocks_bg_desktop = uplifters_site_builder_blocks_p_column_layout_resolve_color( $uplifters_site_builder_blocks_raw_background_color, 'desktop' );
$uplifters_site_builder_blocks_bg_tablet  = uplifters_site_builder_blocks_p_column_layout_resolve_color( $uplifters_site_builder_blocks_raw_background_color, 'tablet' );
$uplifters_site_builder_blocks_bg_mobile  = uplifters_site_builder_blocks_p_column_layout_resolve_color( $uplifters_site_builder_blocks_raw_background_color, 'mobile' );

// Desktop widths drive the static grid-template-columns.
// Tablet and mobile widths are written as CSS custom properties and applied
// via media queries so each breakpoint gets its own column layout.
$uplifters_site_builder_blocks_widths_desktop = uplifters_site_builder_blocks_p_column_layout_resolve_column_widths(
	$uplifters_site_builder_blocks_raw_column_widths, 'desktop', $uplifters_site_builder_blocks_section_count
);
$uplifters_site_builder_blocks_widths_tablet  = uplifters_site_builder_blocks_p_column_layout_resolve_column_widths(
	$uplifters_site_builder_blocks_raw_column_widths, 'tablet',  $uplifters_site_builder_blocks_section_count
);
$uplifters_site_builder_blocks_widths_mobile  = uplifters_site_builder_blocks_p_column_layout_resolve_column_widths(
	$uplifters_site_builder_blocks_raw_column_widths, 'mobile',  $uplifters_site_builder_blocks_section_count
);

$uplifters_site_builder_blocks_gtc_desktop = uplifters_site_builder_blocks_p_column_layout_make_grid_template( $uplifters_site_builder_blocks_widths_desktop, $uplifters_site_builder_blocks_section_count );
$uplifters_site_builder_blocks_gtc_tablet  = uplifters_site_builder_blocks_p_column_layout_make_grid_template( $uplifters_site_builder_blocks_widths_tablet,  $uplifters_site_builder_blocks_section_count );
$uplifters_site_builder_blocks_gtc_mobile  = uplifters_site_builder_blocks_p_column_layout_make_grid_template( $uplifters_site_builder_blocks_widths_mobile,  $uplifters_site_builder_blocks_section_count );

/*
 * Inline style: desktop values applied directly; others via CSS vars.
 *
 * get_block_wrapper_attributes() runs the style through safecss_filter_attr(),
 * which drops what is not on its list — box-sizing, overflow-wrap and
 * word-break among them — so those are in the shared stylesheet below
 * instead. Without border-box, `width:100%` plus the padding made the layout
 * wider than its container and the page scrolled sideways. The margin is on
 * all four sides, so the width leaves room for it too, on every device.
 */
$uplifters_site_builder_blocks_width_desktop = $uplifters_site_builder_blocks_margin_desktop > 0
	? 'calc(100% - ' . ( 2 * $uplifters_site_builder_blocks_margin_desktop ) . 'px)'
	: '100%';

$uplifters_site_builder_blocks_inline_style = implode( '', array(
	'--uplifters-site-builder-blocks-column-layout-gap-desktop:',     $uplifters_site_builder_blocks_gap_desktop,     'px;',
	'--uplifters-site-builder-blocks-column-layout-gap-tablet:',      $uplifters_site_builder_blocks_gap_tablet,      'px;',
	'--uplifters-site-builder-blocks-column-layout-gap-mobile:',      $uplifters_site_builder_blocks_gap_mobile,      'px;',
	'--uplifters-site-builder-blocks-column-layout-gtc-tablet:',      $uplifters_site_builder_blocks_gtc_tablet,      ';',
	'--uplifters-site-builder-blocks-column-layout-gtc-mobile:',      $uplifters_site_builder_blocks_gtc_mobile,      ';',
	'--uplifters-site-builder-blocks-column-layout-padding-tablet:',  $uplifters_site_builder_blocks_padding_tablet,  'px;',
	'--uplifters-site-builder-blocks-column-layout-padding-mobile:',  $uplifters_site_builder_blocks_padding_mobile,  'px;',
	'--uplifters-site-builder-blocks-column-layout-margin-tablet:',   $uplifters_site_builder_blocks_margin_tablet,   'px;',
	'--uplifters-site-builder-blocks-column-layout-margin-mobile:',   $uplifters_site_builder_blocks_margin_mobile,   'px;',
	'--uplifters-site-builder-blocks-column-layout-bg-tablet:',       ( $uplifters_site_builder_blocks_bg_tablet ?: 'transparent' ), ';',
	'--uplifters-site-builder-blocks-column-layout-bg-mobile:',       ( $uplifters_site_builder_blocks_bg_mobile ?: 'transparent' ), ';',
	'display:grid;',
	'grid-template-columns:',    $uplifters_site_builder_blocks_gtc_desktop,  ';',
	'gap:',                      $uplifters_site_builder_blocks_gap_desktop,  'px;',
	'padding:',                  $uplifters_site_builder_blocks_padding_desktop, 'px;',
	'margin:',                   $uplifters_site_builder_blocks_margin_desktop, 'px;',
	'background-color:',         ( $uplifters_site_builder_blocks_bg_desktop ?: 'transparent' ), ';',
	'width:',                    $uplifters_site_builder_blocks_width_desktop, ';',
	'max-width:100%;',
	'align-items:stretch;',
) );

// Per-device column order. The shared stylesheet below is printed once per
// page, so the order rules — which differ per block instance — get their own
// per-instance class instead of riding along on `.column-layout`.
$uplifters_site_builder_blocks_unique_class = wp_unique_id( 'uplifters-site-builder-blocks-column-layout-' );

$uplifters_site_builder_blocks_order_selector = '.column-layout.' . $uplifters_site_builder_blocks_unique_class;

$uplifters_site_builder_blocks_order_css = \UpliftersSiteBuilderBlocks\CanvasPanel\ResponsiveOrderCss::device_css(
	$uplifters_site_builder_blocks_order_selector,
	$attributes['childOrder'] ?? null,
	$uplifters_site_builder_blocks_section_count
);

// Wherever a device has order rules, its filled columns also get their tracks.
$uplifters_site_builder_blocks_order_sequences = \UpliftersSiteBuilderBlocks\CanvasPanel\ResponsiveOrderCss::resolve(
	$attributes['childOrder'] ?? null,
	$uplifters_site_builder_blocks_section_count
);

$uplifters_site_builder_blocks_filled_count = \UpliftersSiteBuilderBlocks\CanvasPanel\ResponsiveOrderCss::count_inner_blocks( $block );

/*
 * An empty column exists only in the editor — unless it has a look of its own
 * there (Column Styles: a background or a shadow), which would be lost on the
 * page. Those are printed too, as empty elements after the blocks (render
 * below): the slots past the blocks are the empty ones, in order, so one is
 * printed for every empty slot up to the last one with a look, and every
 * column keeps its nth-child place. `rendered_count` is how many columns the
 * page then has; it is the filled count when no empty column has a look, and
 * nothing changes.
 */
$uplifters_site_builder_blocks_column_styles  = is_array( $attributes['columnStyles'] ?? null ) ? array_values( $attributes['columnStyles'] ) : array();
$uplifters_site_builder_blocks_rendered_count = $uplifters_site_builder_blocks_filled_count;

for ( $uplifters_site_builder_blocks_index = $uplifters_site_builder_blocks_filled_count; $uplifters_site_builder_blocks_index < $uplifters_site_builder_blocks_section_count; $uplifters_site_builder_blocks_index++ ) {
	foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_device ) {
		if ( uplifters_site_builder_blocks_p_column_layout_column_look( $uplifters_site_builder_blocks_column_styles[ $uplifters_site_builder_blocks_index ] ?? null, $uplifters_site_builder_blocks_device )['painted'] ) {
			$uplifters_site_builder_blocks_rendered_count = $uplifters_site_builder_blocks_index + 1;
			break;
		}
	}
}

foreach ( $uplifters_site_builder_blocks_order_css as $uplifters_site_builder_blocks_device => $uplifters_site_builder_blocks_device_css ) {
	if ( '' === $uplifters_site_builder_blocks_device_css ) {
		continue;
	}

	$uplifters_site_builder_blocks_order_css[ $uplifters_site_builder_blocks_device ] .= uplifters_site_builder_blocks_p_column_layout_track_css(
		$uplifters_site_builder_blocks_order_selector,
		$uplifters_site_builder_blocks_order_sequences[ $uplifters_site_builder_blocks_device ],
		$uplifters_site_builder_blocks_rendered_count
	);
}

$uplifters_site_builder_blocks_instance_css = $uplifters_site_builder_blocks_order_css['desktop'];

if ( '' !== $uplifters_site_builder_blocks_order_css['tablet'] ) {
	$uplifters_site_builder_blocks_instance_css .= '@media (max-width:1024px){' . $uplifters_site_builder_blocks_order_css['tablet'] . '}';
}

if ( '' !== $uplifters_site_builder_blocks_order_css['mobile'] ) {
	$uplifters_site_builder_blocks_instance_css .= '@media (max-width:767px){' . $uplifters_site_builder_blocks_order_css['mobile'] . '}';
}

/*
 * Mobile Stack: on mobile the columns show one under another, full width. The
 * grid template outranks the shared mobile rule below by its extra class. The
 * track pins above carry the same weight as the reset here, so it comes last
 * and wins — in a one-track grid a pin to track 2 or later would open new
 * tracks beside the first. The column order still applies.
 */
if ( ! empty( $attributes['mobileStack'] ) ) {
	$uplifters_site_builder_blocks_instance_css .= '@media (max-width:767px){'
		. $uplifters_site_builder_blocks_order_selector . '{grid-template-columns:minmax(0,1fr) !important;}'
		. $uplifters_site_builder_blocks_order_selector . '>*:nth-child(n){grid-column-start:auto !important;}'
		. '}';
}

/*
 * Per-device column heights (Settings → Column Height). A column is as tall
 * as its row unless it was given a height of its own, and each device keeps its
 * own heights. The breakpoints cascade, though: a height set on desktop would
 * also hold on tablet and mobile, so a narrower device puts such a column back
 * to auto unless it has a height of its own. Columns are counted as nth-child,
 * as the order rules do; the `>` keeps the rules off the columns of a column
 * layout nested in this one.
 */
$uplifters_site_builder_blocks_height_css = array(
	'desktop' => '',
	'tablet'  => '',
	'mobile'  => '',
);
$uplifters_site_builder_blocks_wider_heights = array();

// The columns that have a height on at least one device, keyed by slot.
$uplifters_site_builder_blocks_fit_slots = array();

// Per device, what keeps a column's content inside its height (see below).
$uplifters_site_builder_blocks_overflow_css = array(
	'desktop' => '',
	'tablet'  => '',
	'mobile'  => '',
);

// Each device's own heights, keyed by slot (for the empty columns, below).
$uplifters_site_builder_blocks_device_heights = array();

foreach ( array_keys( $uplifters_site_builder_blocks_height_css ) as $uplifters_site_builder_blocks_device ) {
	$uplifters_site_builder_blocks_heights = uplifters_site_builder_blocks_p_column_layout_column_heights(
		$attributes['columnHeights'] ?? null,
		$uplifters_site_builder_blocks_device,
		$uplifters_site_builder_blocks_rendered_count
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

		/*
		 * A column with a height of its own that lays its blocks out in a grid
		 * (a Column Layout of its own) gives them that height and no more:
		 * without it the grid's rows grow to their content and spill out.
		 */
		$uplifters_site_builder_blocks_height_css[ $uplifters_site_builder_blocks_device ] .= $uplifters_site_builder_blocks_order_selector . '>*:nth-child(' . (int) $uplifters_site_builder_blocks_slot . '){'
			. 'height:' . ( $uplifters_site_builder_blocks_has_height ? $uplifters_site_builder_blocks_heights[ $uplifters_site_builder_blocks_slot ] . 'px' : 'auto' ) . ';'
			. 'grid-auto-rows:' . ( $uplifters_site_builder_blocks_has_height ? 'minmax(0,1fr)' : 'auto' ) . ';'
			. '}';
	}

	// What the next, narrower device would inherit through the cascade.
	$uplifters_site_builder_blocks_wider_heights = $uplifters_site_builder_blocks_heights;

	foreach ( array_keys( $uplifters_site_builder_blocks_heights ) as $uplifters_site_builder_blocks_slot ) {
		$uplifters_site_builder_blocks_fit_slots[ $uplifters_site_builder_blocks_slot ] = true;

		/*
		 * Nothing leaves a column with a height of its own: content taller than
		 * the column scrolls inside it. A column that is a Column Layout
		 * scrolls column by column and clips whatever else would still reach
		 * past it. Only across the overflow's own axis: a scrollbar never shows
		 * for something too wide.
		 */
		$uplifters_site_builder_blocks_column = $uplifters_site_builder_blocks_order_selector . '>*:nth-child(' . (int) $uplifters_site_builder_blocks_slot . ')';

		$uplifters_site_builder_blocks_overflow_css[ $uplifters_site_builder_blocks_device ] .= $uplifters_site_builder_blocks_column . ':not(.column-layout),' . $uplifters_site_builder_blocks_column . '.column-layout>*{overflow-x:hidden;overflow-y:auto;scrollbar-width:thin;}';
		$uplifters_site_builder_blocks_overflow_css[ $uplifters_site_builder_blocks_device ] .= $uplifters_site_builder_blocks_column . '.column-layout{overflow:clip;}';
	}
}

$uplifters_site_builder_blocks_instance_css .= $uplifters_site_builder_blocks_height_css['desktop'];

if ( '' !== $uplifters_site_builder_blocks_height_css['tablet'] ) {
	$uplifters_site_builder_blocks_instance_css .= '@media (max-width:1024px){' . $uplifters_site_builder_blocks_height_css['tablet'] . '}';
}

if ( '' !== $uplifters_site_builder_blocks_height_css['mobile'] ) {
	$uplifters_site_builder_blocks_instance_css .= '@media (max-width:767px){' . $uplifters_site_builder_blocks_height_css['mobile'] . '}';
}

/*
 * Each device's overflow rules hold for that device's widths only, rather than
 * cascading down to the narrower ones: a column that is Auto on a device keeps
 * whatever overflow its own block gives it there.
 */
$uplifters_site_builder_blocks_overflow_media = array(
	'desktop' => '@media (min-width:1025px)',
	'tablet'  => '@media (min-width:768px) and (max-width:1024px)',
	'mobile'  => '@media (max-width:767px)',
);

foreach ( $uplifters_site_builder_blocks_overflow_css as $uplifters_site_builder_blocks_device => $uplifters_site_builder_blocks_rules ) {
	if ( '' !== $uplifters_site_builder_blocks_rules ) {
		$uplifters_site_builder_blocks_instance_css .= $uplifters_site_builder_blocks_overflow_media[ $uplifters_site_builder_blocks_device ] . '{' . $uplifters_site_builder_blocks_rules . '}';
	}
}

/*
 * The images of a column with a height of its own fit inside it: an image
 * block that is the column, or a block of a column that is a layout of its
 * own, is held to the height it has there and its picture shrinks into that,
 * cropped by the image's own object-fit (cover unless the block says
 * otherwise), its caption kept below it. Printed once for every column with a
 * height on any device: on a device where the column is Auto the image's place
 * is as tall as its content, so nothing shrinks.
 */
foreach ( array_keys( $uplifters_site_builder_blocks_fit_slots ) as $uplifters_site_builder_blocks_slot ) {
	$uplifters_site_builder_blocks_column  = $uplifters_site_builder_blocks_order_selector . '>*:nth-child(' . (int) $uplifters_site_builder_blocks_slot . ')';
	$uplifters_site_builder_blocks_figures = array(
		$uplifters_site_builder_blocks_column . ':is(figure)',
		$uplifters_site_builder_blocks_column . '>figure',
	);
	$uplifters_site_builder_blocks_links  = array();
	$uplifters_site_builder_blocks_images = array();

	foreach ( $uplifters_site_builder_blocks_figures as $uplifters_site_builder_blocks_figure ) {
		$uplifters_site_builder_blocks_links[]  = $uplifters_site_builder_blocks_figure . '>a';
		$uplifters_site_builder_blocks_images[] = $uplifters_site_builder_blocks_figure . '>img';
		$uplifters_site_builder_blocks_images[] = $uplifters_site_builder_blocks_figure . '>a>img';
	}

	$uplifters_site_builder_blocks_instance_css .= implode( ',', $uplifters_site_builder_blocks_figures ) . '{display:flex;flex-direction:column;max-height:100%;min-height:0;}';
	$uplifters_site_builder_blocks_instance_css .= implode( ',', $uplifters_site_builder_blocks_links ) . '{display:flex;flex-direction:column;min-height:0;}';
	$uplifters_site_builder_blocks_instance_css .= implode( ',', $uplifters_site_builder_blocks_images ) . '{flex:0 1 auto;min-height:0;object-fit:var(--uplifters-site-builder-blocks-image-single-object-fit,cover);}';
}

/*
 * Every column's own look (Styles → Column Styles): one entry per column by
 * slot, the k-th column being nth-child(k) — a block, or one of the empty
 * columns printed for their look (above).
 *
 * Each device gets its resolved look in its own exact range, as the overflow
 * rules do, so a device left with nothing keeps the column's own background,
 * corners and shadow. The clip has no weight (:where): a column with a height
 * keeps scrolling.
 *
 * An empty column has no height of its own: where it has a look it keeps the
 * editor's empty-column height (96px, editor.scss), unless it was given a
 * height on that device. With Mobile Stack an empty column with nothing to
 * show on mobile is left out there, so it adds no gap between the rows; side
 * by side it just keeps its empty track.
 */
foreach ( $uplifters_site_builder_blocks_overflow_media as $uplifters_site_builder_blocks_device => $uplifters_site_builder_blocks_media ) {
	$uplifters_site_builder_blocks_rules = '';

	for ( $uplifters_site_builder_blocks_index = 0; $uplifters_site_builder_blocks_index < $uplifters_site_builder_blocks_rendered_count; $uplifters_site_builder_blocks_index++ ) {
		$uplifters_site_builder_blocks_entry  = $uplifters_site_builder_blocks_column_styles[ $uplifters_site_builder_blocks_index ] ?? null;
		$uplifters_site_builder_blocks_column = $uplifters_site_builder_blocks_order_selector . '>*:nth-child(' . ( (int) $uplifters_site_builder_blocks_index + 1 ) . ')';
		$uplifters_site_builder_blocks_empty  = $uplifters_site_builder_blocks_index >= $uplifters_site_builder_blocks_filled_count;

		if ( ! is_array( $uplifters_site_builder_blocks_entry ) ) {
			if ( $uplifters_site_builder_blocks_empty && 'mobile' === $uplifters_site_builder_blocks_device && ! empty( $attributes['mobileStack'] ) ) {
				$uplifters_site_builder_blocks_rules .= $uplifters_site_builder_blocks_column . '{display:none;}';
			}

			continue;
		}

		$uplifters_site_builder_blocks_look = uplifters_site_builder_blocks_p_column_layout_column_look( $uplifters_site_builder_blocks_entry, $uplifters_site_builder_blocks_device );

		if ( $uplifters_site_builder_blocks_empty && ! $uplifters_site_builder_blocks_look['painted'] && 'mobile' === $uplifters_site_builder_blocks_device && ! empty( $attributes['mobileStack'] ) ) {
			$uplifters_site_builder_blocks_rules .= $uplifters_site_builder_blocks_column . '{display:none;}';
		}

		if ( '' !== $uplifters_site_builder_blocks_look['declarations'] ) {
			$uplifters_site_builder_blocks_rules .= $uplifters_site_builder_blocks_column . '{' . $uplifters_site_builder_blocks_look['declarations']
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
			$uplifters_site_builder_blocks_rules .= ':where(' . $uplifters_site_builder_blocks_column . '){overflow:hidden;overflow:clip;}';
		}
	}

	if ( '' !== $uplifters_site_builder_blocks_rules ) {
		$uplifters_site_builder_blocks_instance_css .= $uplifters_site_builder_blocks_media . '{' . $uplifters_site_builder_blocks_rules . '}';
	}
}

if ( '' !== $uplifters_site_builder_blocks_instance_css ) {
	\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue(
		$block,
		\UpliftersSiteBuilderBlocks\CanvasPanel\ResponsiveOrderCss::skip_unseen( $uplifters_site_builder_blocks_instance_css, $content, $block )
	);
}

$uplifters_site_builder_blocks_wrapper_attributes = get_block_wrapper_attributes( array(
	'class' => 'column-layout ' . $uplifters_site_builder_blocks_unique_class,
	'style' => $uplifters_site_builder_blocks_inline_style,
) );
?>

<?php
// Print responsive <style> block only once per page.
static $uplifters_site_builder_blocks_column_layout_style_printed = false;

if ( ! $uplifters_site_builder_blocks_column_layout_style_printed ) :
	$uplifters_site_builder_blocks_column_layout_style_printed = true;
?>
<?php ob_start(); ?>

	/* The layout itself: its width includes its padding, so it never grows
	   past its container (these cannot be inline, see the inline style). */
	.column-layout {
		box-sizing: border-box;
		overflow-wrap: anywhere;
		word-break: break-word;
	}

	/* Every inner block is one column. Dropping its own leading/trailing
	   margins keeps the visible space between columns equal to the Gap. */
	.column-layout > * {
		width: 100%;
		min-width: 0 !important;
		min-inline-size: 0;
		max-width: 100%;
		box-sizing: border-box;
		margin-top: 0;
		margin-block-start: 0;
		margin-bottom: 0;
		margin-block-end: 0;
		overflow-wrap: anywhere;
		word-break: break-word;
	}

	.column-layout > figure {
		margin-left: 0;
		margin-right: 0;
	}

	.column-layout > figure > img {
		display: block;
	}

	@media (max-width: 1024px) {
		.column-layout {
			grid-template-columns: var( --uplifters-site-builder-blocks-column-layout-gtc-tablet ) !important;
			gap: var( --uplifters-site-builder-blocks-column-layout-gap-tablet ) !important;
			padding: var( --uplifters-site-builder-blocks-column-layout-padding-tablet ) !important;
			margin: var( --uplifters-site-builder-blocks-column-layout-margin-tablet ) !important;
			width: calc( 100% - 2 * var( --uplifters-site-builder-blocks-column-layout-margin-tablet ) ) !important;
			background-color: var( --uplifters-site-builder-blocks-column-layout-bg-tablet ) !important;
		}
	}

	@media (max-width: 767px) {
		.column-layout {
			grid-template-columns: var( --uplifters-site-builder-blocks-column-layout-gtc-mobile ) !important;
			gap: var( --uplifters-site-builder-blocks-column-layout-gap-mobile ) !important;
			padding: var( --uplifters-site-builder-blocks-column-layout-padding-mobile ) !important;
			margin: var( --uplifters-site-builder-blocks-column-layout-margin-mobile ) !important;
			width: calc( 100% - 2 * var( --uplifters-site-builder-blocks-column-layout-margin-mobile ) ) !important;
			background-color: var( --uplifters-site-builder-blocks-column-layout-bg-mobile ) !important;
		}
	}
<?php $uplifters_site_builder_blocks_css = ob_get_clean(); \UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_css ); ?>
<?php endif; ?>

	<div <?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_wrapper_attributes, array() );
?>>
	<?php
	echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Already-rendered inner block markup.
	// The empty columns printed for their look (see rendered_count above).
	for ( $uplifters_site_builder_blocks_empty_slot = $uplifters_site_builder_blocks_filled_count; $uplifters_site_builder_blocks_empty_slot < $uplifters_site_builder_blocks_rendered_count; $uplifters_site_builder_blocks_empty_slot++ ) {
		echo '<div class="column-layout__empty-slot" aria-hidden="true"></div>';
	}
	?>
</div>
