<?php
/**
 * Server-side rendering for the Group Layout block.
 *
 * The block stacks its inner blocks one under another — Rows, one when it is
 * added — and every device can show them in an order of its own (`childOrder`,
 * see edit.js). Desktop's order is the document order itself, so on desktop
 * the markup matches what is shown.
 *
 * A Row (row/ in the block's source) has the Column Layout's settings, and its
 * columns are the Column blocks inside it (column/), each holding any blocks.
 * Both are plain wrappers, the same markup whatever their settings, and their
 * CSS is printed here: the Row's — columns, widths, order, Mobile Stack, gap,
 * padding, margin, background, its own width and height, per device — from
 * the Row's saved attributes, and every Column's own look — background color,
 * corner radius, shadow — and height, per device, from the Column's.
 *
 * @package UpliftersSiteBuilderBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Rendered inner blocks.
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// ── Helper functions (declared once per page) ─────────────────────────────────

/**
 * Resolve a per-device number attribute (gap, padding, margin, radius) for one
 * device.
 *
 * Cascade: tablet inherits desktop, mobile inherits tablet.
 *
 * @param mixed  $raw    Raw attribute, { desktop, tablet, mobile }.
 * @param string $device 'desktop' | 'tablet' | 'mobile'
 * @param float  $max    Largest value allowed.
 * @return float
 */
if ( ! function_exists( 'uplifters_site_builder_blocks_group_layout_resolve_number' ) ) {
	function uplifters_site_builder_blocks_group_layout_resolve_number( $raw, $device, $max ) {
		if ( ! is_array( $raw ) || isset( $raw[0] ) ) {
			return 0;
		}

		$desktop = is_numeric( $raw['desktop'] ?? null ) ? (float) $raw['desktop'] : 0;
		$tablet  = is_numeric( $raw['tablet'] ?? null ) ? (float) $raw['tablet'] : $desktop;
		$mobile  = is_numeric( $raw['mobile'] ?? null ) ? (float) $raw['mobile'] : $tablet;

		$value = match ( $device ) {
			'mobile' => $mobile,
			'tablet' => $tablet,
			default  => $desktop,
		};

		return max( 0, min( $max, $value ) );
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_group_layout_sanitize_color' ) ) {
	function uplifters_site_builder_blocks_group_layout_sanitize_color( $value ) {
		$color = is_string( $value ) ? trim( $value ) : '';

		$is_valid = preg_match( '/^#[a-fA-F0-9]{3,8}$/', $color )
			|| preg_match( '/^rgb[a]?\([0-9.,\s%]+\)$/', $color )
			|| preg_match( '/^hsla?\([0-9.,\s%deg]+\)$/', $color );

		return $is_valid ? $color : '';
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_group_layout_resolve_color' ) ) {
	function uplifters_site_builder_blocks_group_layout_resolve_color( $raw, $device ) {
		if ( ! is_array( $raw ) ) {
			return '';
		}

		$desktop = uplifters_site_builder_blocks_group_layout_sanitize_color( $raw['desktop'] ?? '' );
		$tablet  = uplifters_site_builder_blocks_group_layout_sanitize_color( $raw['tablet'] ?? '' ) ?: $desktop;
		$mobile  = uplifters_site_builder_blocks_group_layout_sanitize_color( $raw['mobile'] ?? '' ) ?: $tablet;

		return match ( $device ) {
			'mobile' => $mobile,
			'tablet' => $tablet,
			default  => $desktop,
		};
	}
}

/**
 * The rules every Group Layout shares, printed with the first one on the page.
 *
 * @return string
 */
if ( ! function_exists( 'uplifters_site_builder_blocks_group_layout_shared_css' ) ) {
	function uplifters_site_builder_blocks_group_layout_shared_css() {
		static $printed = false;

		if ( $printed ) {
			return '';
		}

		$printed = true;

		return '.uplifters-site-builder-blocks-group-layout{'
			. 'display:flex;'
			. 'flex-direction:column;'
			. 'box-sizing:border-box;'
			. '}'
			/* Every inner block is one row of the layout. Dropping its own
			   leading/trailing margins keeps the visible space between them
			   equal to the Gap; a row's own margin setting is more specific and
			   still wins. */
			. '.uplifters-site-builder-blocks-group-layout>*{'
			. 'min-width:0;'
			. 'max-width:100%;'
			. 'box-sizing:border-box;'
			. 'margin-top:0;'
			. 'margin-block-start:0;'
			. 'margin-bottom:0;'
			. 'margin-block-end:0;'
			. '}'
			/* A Row: a grid like the Column Layout's, one column until the Row
			   says otherwise; its own rules below set the rest. */
			. '.uplifters-site-builder-blocks-group-layout>.uplifters-site-builder-blocks-group-layout__row{'
			. 'display:grid;'
			. 'grid-template-columns:minmax(0,1fr);'
			. 'align-items:stretch;'
			. 'box-sizing:border-box;'
			. 'overflow-wrap:anywhere;'
			. 'word-break:break-word;'
			. '}'
			/* Every block in a Row — a Column — is one column. Dropping its own
			   leading/trailing margins keeps the visible space between columns
			   equal to the Row's Gap. */
			. '.uplifters-site-builder-blocks-group-layout>.uplifters-site-builder-blocks-group-layout__row>*{'
			. 'width:100%;'
			. 'min-width:0 !important;'
			. 'min-inline-size:0;'
			. 'max-width:100%;'
			. 'box-sizing:border-box;'
			. 'margin-top:0;'
			. 'margin-block-start:0;'
			. 'margin-bottom:0;'
			. 'margin-block-end:0;'
			. 'overflow-wrap:anywhere;'
			. 'word-break:break-word;'
			. '}'
			. '.uplifters-site-builder-blocks-group-layout>.uplifters-site-builder-blocks-group-layout__row>figure{'
			. 'margin-left:0;'
			. 'margin-right:0;'
			. '}'
			. '.uplifters-site-builder-blocks-group-layout>.uplifters-site-builder-blocks-group-layout__row>figure>img{'
			. 'display:block;'
			. '}'
			/* The blocks in a Column start and end flush with it, as in the
			   editor (column/editor.scss): only the space between them is
			   theirs. */
			. '.uplifters-site-builder-blocks-group-layout__column>:first-child{'
			. 'margin-top:0;'
			. 'margin-block-start:0;'
			. '}'
			. '.uplifters-site-builder-blocks-group-layout__column>:last-child{'
			. 'margin-bottom:0;'
			. 'margin-block-end:0;'
			. '}'
			. '.uplifters-site-builder-blocks-group-layout__column>figure{'
			. 'margin-left:0;'
			. 'margin-right:0;'
			. '}'
			. '.uplifters-site-builder-blocks-group-layout__column>figure>img{'
			. 'display:block;'
			. '}';
	}
}

/**
 * One value of a column's style for a device (column/edit.js, "Column
 * styles"): the device's own, else the next larger device's — tablet takes
 * desktop's, mobile takes tablet's and so desktop's. Null when no device has
 * one.
 *
 * @param mixed  $entry  The Column's attributes.
 * @param string $prop   backgroundColor | borderRadius | shadow.
 * @param string $device 'desktop' | 'tablet' | 'mobile'
 * @return mixed
 */
if ( ! function_exists( 'uplifters_site_builder_blocks_group_layout_column_value' ) ) {
	function uplifters_site_builder_blocks_group_layout_column_value( $entry, $prop, $device ) {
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
 * `!important`, so no other rule on the Column's element, a theme's included,
 * paints over the look the Column was given.
 *
 * `painted` says whether any of it can be seen on its own — a background or a
 * shadow; corners alone cannot.
 *
 * @param mixed  $entry  The Column's attributes.
 * @param string $device 'desktop' | 'tablet' | 'mobile'
 * @return array{declarations: string, clip: bool, painted: bool}
 */
if ( ! function_exists( 'uplifters_site_builder_blocks_group_layout_column_look' ) ) {
	function uplifters_site_builder_blocks_group_layout_column_look( $entry, $device ) {
		$declarations = '';
		$painted      = false;

		$background = uplifters_site_builder_blocks_group_layout_column_value( $entry, 'backgroundColor', $device );

		if ( is_string( $background ) && 'none' !== $background ) {
			$color = uplifters_site_builder_blocks_group_layout_sanitize_color( $background );

			if ( '' !== $color ) {
				$declarations .= 'background-color:' . $color . ' !important;';
				$painted       = true;
			}
		}

		$radius = uplifters_site_builder_blocks_group_layout_column_value( $entry, 'borderRadius', $device );
		$radius = is_numeric( $radius ) ? (int) min( 500, max( 0, round( (float) $radius ) ) ) : 0;

		if ( $radius > 0 ) {
			$declarations .= 'border-radius:' . $radius . 'px !important;';
		}

		$shadow = uplifters_site_builder_blocks_group_layout_column_value( $entry, 'shadow', $device );

		if ( is_array( $shadow ) ) {
			$number = static function ( $value, $min, $max ) {
				return (int) max( $min, min( $max, round( is_numeric( $value ) ? (float) $value : 0 ) ) );
			};

			$color = uplifters_site_builder_blocks_group_layout_sanitize_color( $shadow['color'] ?? '' );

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

/**
 * One device's column widths of a Row, in percent per grid track; 0 is a
 * column as wide as its content. A list that does not have one width per
 * column gives equal columns.
 *
 * @param mixed $widths Saved widths for the device.
 * @param int   $count  Number of columns.
 * @return float[]
 */
if ( ! function_exists( 'uplifters_site_builder_blocks_group_layout_row_widths' ) ) {
	function uplifters_site_builder_blocks_group_layout_row_widths( $widths, $count ) {
		if ( ! is_array( $widths ) || count( $widths ) !== $count ) {
			return array_fill( 0, $count, 100 / $count );
		}

		$nums  = array_map(
			static fn( $w ) => is_numeric( $w ) ? max( 0, (float) $w ) : 0,
			array_values( $widths )
		);
		$total = array_sum( $nums );

		// Every column fits its content.
		if ( $total <= 0 ) {
			return array_fill( 0, $count, 0.0 );
		}

		return array_map( static fn( $w ) => ( $w / $total ) * 100, $nums );
	}
}

/**
 * The CSS of one Row, per device, the way the Column Layout prints its own
 * (its render.php): grid tracks from the column widths, gap, padding, margin
 * and background, the per-device column order with every filled column pinned
 * to its track, and Mobile Stack.
 *
 * The server does not know the Row block, so its attribute defaults are not
 * filled in for it: they are filled in here, the same as in row/index.js.
 * Tablet inherits desktop and mobile inherits tablet, as on the Column Layout.
 *
 * @param string $selector Selector of this Row.
 * @param array  $row      The Row's parsed block.
 * @return array<string,string> CSS keyed by device.
 */
if ( ! function_exists( 'uplifters_site_builder_blocks_group_layout_row_css' ) ) {
	function uplifters_site_builder_blocks_group_layout_row_css( $selector, $row ) {
		$attrs  = is_array( $row['attrs'] ?? null ) ? $row['attrs'] : array();
		$filled = is_array( $row['innerBlocks'] ?? null ) ? count( $row['innerBlocks'] ) : 0;

		// Never fewer tracks than blocks; more than the editor's 6 only from a
		// hand edit, capped so a stray number cannot print thousands of rules.
		$sections = is_numeric( $attrs['sections'] ?? null ) ? (int) $attrs['sections'] : 1;
		$count    = max( 1, min( 48, max( $sections, $filled ) ) );

		$numbers = array(
			'gap'     => $attrs['gap'] ?? array( 'desktop' => 5, 'tablet' => 5, 'mobile' => 5 ),
			'padding' => $attrs['padding'] ?? array( 'desktop' => 5, 'tablet' => 5, 'mobile' => 5 ),
			'margin'  => $attrs['margin'] ?? array( 'desktop' => 0, 'tablet' => 0, 'mobile' => 0 ),
		);

		$raw_widths = is_array( $attrs['columnWidths'] ?? null ) ? $attrs['columnWidths'] : array();
		$desktop    = is_array( $raw_widths['desktop'] ?? null ) ? $raw_widths['desktop'] : array();
		$tablet     = is_array( $raw_widths['tablet'] ?? null ) && ! empty( $raw_widths['tablet'] ) ? $raw_widths['tablet'] : $desktop;
		$mobile     = is_array( $raw_widths['mobile'] ?? null ) && ! empty( $raw_widths['mobile'] ) ? $raw_widths['mobile'] : $tablet;
		$widths     = array(
			'desktop' => $desktop,
			'tablet'  => $tablet,
			'mobile'  => $mobile,
		);

		$order_css = \UpliftersSiteBuilderBlocks\CanvasPanel\ResponsiveOrderCss::device_css( $selector, $attrs['childOrder'] ?? null, $count );
		$sequences = \UpliftersSiteBuilderBlocks\CanvasPanel\ResponsiveOrderCss::resolve( $attrs['childOrder'] ?? null, $count );

		$css = array();

		foreach ( array( 'desktop', 'tablet', 'mobile' ) as $device ) {
			$template = implode(
				' ',
				array_map(
					static function ( $w ) {
						if ( $w <= 0 ) {
							return 'auto';
						}

						return 'minmax(1ch,' . rtrim( rtrim( number_format( (float) $w, 6, '.', '' ), '0' ), '.' ) . 'fr)';
					},
					uplifters_site_builder_blocks_group_layout_row_widths( $widths[ $device ], $count )
				)
			);

			$background = uplifters_site_builder_blocks_group_layout_resolve_color( $attrs['backgroundColor'] ?? array(), $device );

			$device_css = $selector . '{'
				. 'grid-template-columns:' . $template . ';'
				. 'gap:' . uplifters_site_builder_blocks_group_layout_resolve_number( $numbers['gap'], $device, 100 ) . 'px;'
				. 'padding:' . uplifters_site_builder_blocks_group_layout_resolve_number( $numbers['padding'], $device, 1000 ) . 'px;'
				. 'margin:' . uplifters_site_builder_blocks_group_layout_resolve_number( $numbers['margin'], $device, 1000 ) . 'px;'
				. ( '' !== $background ? 'background-color:' . $background . ';' : '' )
				. '}';

			// Wherever a device has order rules, its filled columns also get
			// their tracks: an empty column exists only in the editor, and
			// `order` alone would let the grid pull a column back into it.
			if ( '' !== $order_css[ $device ] ) {
				$device_css .= $order_css[ $device ];

				foreach ( $sequences[ $device ] as $position => $slot ) {
					if ( (int) $slot <= $filled ) {
						$device_css .= $selector . '>*:nth-child(' . (int) $slot . '){grid-column-start:' . ( (int) $position + 1 ) . ' !important;}';
					}
				}
			}

			// Mobile Stack: one column under another, full width, the order
			// still applied. Last, so it wins over the track pins.
			if ( 'mobile' === $device && ! empty( $attrs['mobileStack'] ) ) {
				$device_css .= $selector . '{grid-template-columns:minmax(0,1fr) !important;}'
					. $selector . '>*:nth-child(n){grid-column-start:auto !important;}';
			}

			$css[ $device ] = $device_css;
		}

		/*
		 * Row height, per device, as the C-R-G Layout's row heights: the height
		 * of the grid's row track (every stacked column gets it with Mobile
		 * Stack), null being Auto. Devices do not inherit, so each one with a
		 * height gets its rules in its own exact range, and a device left on
		 * Auto keeps the blocks' own overflow.
		 *
		 * Nothing leaves a Row with a height: every column scrolls inside
		 * itself when its text is taller, an image — the column itself or a
		 * figure in it — shrinks into the column (the block's object-fit, cover
		 * by default) with its caption below, and the Row clips the rest.
		 */
		$ranges = array(
			'desktop' => '(min-width:1025px)',
			'tablet'  => '(min-width:768px) and (max-width:1024px)',
			'mobile'  => '(max-width:767px)',
		);

		$raw_heights = is_array( $attrs['rowHeight'] ?? null ) ? $attrs['rowHeight'] : array();
		$column      = $selector . '>*';
		$figures     = $selector . '>figure,' . $column . '>figure';

		$css['heights'] = '';

		foreach ( $ranges as $device => $range ) {
			$height = $raw_heights[ $device ] ?? null;

			if ( ! is_numeric( $height ) || (float) $height < 0 ) {
				continue;
			}

			$height = (int) min( 10000, round( (float) $height ) );

			$css['heights'] .= '@media ' . $range . '{'
				. $selector . '{grid-auto-rows:' . $height . 'px;overflow:clip;}'
				. $column . '{min-height:0;overflow-x:hidden;overflow-y:auto;scrollbar-width:thin;}'
				. $figures . '{display:flex;flex-direction:column;max-height:100%;min-height:0;}'
				. $selector . '>figure>a,' . $column . '>figure>a{display:flex;flex-direction:column;min-height:0;}'
				. $selector . '>figure>img,' . $selector . '>figure>a>img,' . $column . '>figure>img,' . $column . '>figure>a>img'
				. '{flex:0 1 auto;min-height:0;object-fit:var(--uplifters-site-builder-blocks-image-single-object-fit,cover);}'
				. '}';
		}

		/*
		 * Row width, per device, in percent of the layout (null or 100 is the
		 * full width): that share less the Row's margins, so 100% would match
		 * the full width, and centred. Devices do not inherit, as with the
		 * height.
		 */
		$raw_row_widths = is_array( $attrs['rowWidth'] ?? null ) ? $attrs['rowWidth'] : array();

		$css['widths'] = '';

		foreach ( $ranges as $device => $range ) {
			$row_width = $raw_row_widths[ $device ] ?? null;

			if ( ! is_numeric( $row_width ) ) {
				continue;
			}

			$row_width = (int) max( 10, min( 100, round( (float) $row_width ) ) );

			if ( $row_width >= 100 ) {
				continue;
			}

			$margin = uplifters_site_builder_blocks_group_layout_resolve_number( $numbers['margin'], $device, 1000 );

			$css['widths'] .= '@media ' . $range . '{'
				. $selector . '{width:calc(' . $row_width . '% - ' . ( 2 * $margin ) . 'px);align-self:center;}'
				. '}';
		}

		/*
		 * Every column's own look (a Column's Column Styles). On the front end
		 * the Row's children are exactly its blocks, in document order, so
		 * the k-th Column is the Row's nth-child(k). A Column's look is in its
		 * own attributes.
		 *
		 * Each device gets its resolved look in its own exact range, as the
		 * heights do, so a device left with nothing keeps the column's own
		 * background, corners and shadow. The clip has no weight (:where): a
		 * Row with a height keeps its columns scrolling.
		 *
		 * A Column with no block in it has no height of its own, so its
		 * background or shadow would not be seen at all. Where one of them is
		 * set it keeps the editor's empty-Column height (96px, its
		 * column/editor.scss) — except on a device where the Row or the Column
		 * has a height, which then sizes it, as in the editor.
		 */
		$column_styles = array();
		$empty_columns = array();

		foreach ( array_values( is_array( $row['innerBlocks'] ?? null ) ? $row['innerBlocks'] : array() ) as $index => $child ) {
			$is_column = 'uplifters-site-builder-blocks/group-layout-column' === ( $child['blockName'] ?? '' );

			$column_styles[ $index ] = $is_column
				? ( is_array( $child['attrs'] ?? null ) ? $child['attrs'] : array() )
				: null;

			$empty_columns[ $index ] = $is_column && empty( $child['innerBlocks'] );
		}

		$css['columns'] = '';

		foreach ( $ranges as $device => $range ) {
			$rules          = '';
			$row_has_height = is_numeric( $raw_heights[ $device ] ?? null ) && (float) $raw_heights[ $device ] >= 0;

			foreach ( $column_styles as $index => $entry ) {
				if ( ! is_array( $entry ) ) {
					continue;
				}

				$look  = uplifters_site_builder_blocks_group_layout_column_look( $entry, $device );
				$child = $selector . '>*:nth-child(' . ( (int) $index + 1 ) . ')';

				/*
				 * A Column's own height on this device (Settings → Column
				 * Height; devices do not inherit): it keeps that height at the
				 * top of the Row's track, text taller than it scrolls inside it
				 * and an image shrinks into it, as in the editor.
				 */
				$height     = is_array( $entry['height'] ?? null ) ? ( $entry['height'][ $device ] ?? null ) : null;
				$has_height = is_numeric( $height ) && (float) $height >= 0;

				if ( '' !== $look['declarations'] ) {
					$rules .= $child . '{' . $look['declarations']
						. ( $look['painted'] && ! empty( $empty_columns[ $index ] ) && ! $row_has_height && ! $has_height ? 'min-height:96px;' : '' )
						. '}';
				}

				if ( $look['clip'] ) {
					$rules .= ':where(' . $child . '){overflow:hidden;overflow:clip;}';
				}

				if ( $has_height ) {
					$height = (int) min( 10000, round( (float) $height ) );

					$rules .= $child . '{height:' . $height . 'px;align-self:start;min-height:0;overflow-x:hidden;overflow-y:auto;scrollbar-width:thin;}'
						. $child . '>figure{display:flex;flex-direction:column;max-height:100%;min-height:0;}'
						. $child . '>figure>a{display:flex;flex-direction:column;min-height:0;}'
						. $child . '>figure>img,' . $child . '>figure>a>img'
						. '{flex:0 1 auto;min-height:0;object-fit:var(--uplifters-site-builder-blocks-image-single-object-fit,cover);}';
				}
			}

			if ( '' !== $rules ) {
				$css['columns'] .= '@media ' . $range . '{' . $rules . '}';
			}
		}

		return $css;
	}
}

// ── Resolve attributes ────────────────────────────────────────────────────────

$uplifters_site_builder_blocks_row_count = \UpliftersSiteBuilderBlocks\CanvasPanel\ResponsiveOrderCss::count_inner_blocks( $block );

// A layout with no blocks would be an empty padded box on the page.
if ( $uplifters_site_builder_blocks_row_count < 1 ) {
	return;
}

// Per-instance rules hang off their own class, so layouts never share values.
$uplifters_site_builder_blocks_unique_class = wp_unique_id( 'uplifters-site-builder-blocks-group-layout-' );

$uplifters_site_builder_blocks_selector = '.uplifters-site-builder-blocks-group-layout.' . $uplifters_site_builder_blocks_unique_class;

/*
 * Per-device order. On the front end the layout's children are exactly its
 * blocks, in document order, so a block's place in the document is an
 * nth-child position. Nothing is printed while no device has been reordered.
 */
$uplifters_site_builder_blocks_order_css = \UpliftersSiteBuilderBlocks\CanvasPanel\ResponsiveOrderCss::device_css(
	$uplifters_site_builder_blocks_selector,
	$attributes['childOrder'] ?? null,
	$uplifters_site_builder_blocks_row_count
);

$uplifters_site_builder_blocks_css = uplifters_site_builder_blocks_group_layout_shared_css();

/*
 * Every Row's CSS, per device. On the front end the layout's children are
 * exactly its blocks, in document order, so a Row's place in the document is
 * an nth-child position.
 */
$uplifters_site_builder_blocks_rows = $block instanceof WP_Block && is_array( $block->parsed_block['innerBlocks'] ?? null )
	? array_values( $block->parsed_block['innerBlocks'] )
	: array();

$uplifters_site_builder_blocks_rows_css = array(
	'desktop' => '',
	'tablet'  => '',
	'mobile'  => '',
	// Row heights, already inside their own exact device ranges.
	'heights' => '',
	// Row widths, the same way.
	'widths'  => '',
	// Every column's own look, the same way.
	'columns' => '',
);

foreach ( $uplifters_site_builder_blocks_rows as $uplifters_site_builder_blocks_index => $uplifters_site_builder_blocks_row ) {
	if ( 'uplifters-site-builder-blocks/group-layout-row' !== ( $uplifters_site_builder_blocks_row['blockName'] ?? '' ) ) {
		continue;
	}

	$uplifters_site_builder_blocks_row_css = uplifters_site_builder_blocks_group_layout_row_css(
		$uplifters_site_builder_blocks_selector . '>.uplifters-site-builder-blocks-group-layout__row:nth-child(' . ( $uplifters_site_builder_blocks_index + 1 ) . ')',
		$uplifters_site_builder_blocks_row
	);

	foreach ( $uplifters_site_builder_blocks_row_css as $uplifters_site_builder_blocks_device => $uplifters_site_builder_blocks_device_css ) {
		$uplifters_site_builder_blocks_rows_css[ $uplifters_site_builder_blocks_device ] .= $uplifters_site_builder_blocks_device_css;
	}
}

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_device ) {
	$uplifters_site_builder_blocks_gap     = uplifters_site_builder_blocks_group_layout_resolve_number( $attributes['gap'] ?? array(), $uplifters_site_builder_blocks_device, 200 );
	$uplifters_site_builder_blocks_padding = uplifters_site_builder_blocks_group_layout_resolve_number( $attributes['padding'] ?? array(), $uplifters_site_builder_blocks_device, 400 );
	$uplifters_site_builder_blocks_margin  = uplifters_site_builder_blocks_group_layout_resolve_number( $attributes['margin'] ?? array(), $uplifters_site_builder_blocks_device, 400 );
	$uplifters_site_builder_blocks_radius  = uplifters_site_builder_blocks_group_layout_resolve_number( $attributes['borderRadius'] ?? array(), $uplifters_site_builder_blocks_device, 200 );
	$uplifters_site_builder_blocks_bg      = uplifters_site_builder_blocks_group_layout_resolve_color( $attributes['backgroundColor'] ?? array(), $uplifters_site_builder_blocks_device );

	// Margin is top and bottom only, so a wide or full aligned layout keeps the
	// side margins its alignment centres it with.
	$uplifters_site_builder_blocks_device_css = $uplifters_site_builder_blocks_selector . '{'
		. 'gap:' . $uplifters_site_builder_blocks_gap . 'px;'
		. 'padding:' . $uplifters_site_builder_blocks_padding . 'px;'
		. 'margin-top:' . $uplifters_site_builder_blocks_margin . 'px;'
		. 'margin-bottom:' . $uplifters_site_builder_blocks_margin . 'px;'
		. 'border-radius:' . $uplifters_site_builder_blocks_radius . 'px;'
		. ( '' !== $uplifters_site_builder_blocks_bg ? 'background-color:' . $uplifters_site_builder_blocks_bg . ';' : '' )
		. '}'
		. $uplifters_site_builder_blocks_order_css[ $uplifters_site_builder_blocks_device ]
		. $uplifters_site_builder_blocks_rows_css[ $uplifters_site_builder_blocks_device ];

	$uplifters_site_builder_blocks_css .= match ( $uplifters_site_builder_blocks_device ) {
		'mobile' => '@media (max-width:767px){' . $uplifters_site_builder_blocks_device_css . '}',
		'tablet' => '@media (max-width:1024px){' . $uplifters_site_builder_blocks_device_css . '}',
		default  => $uplifters_site_builder_blocks_device_css,
	};
}

$uplifters_site_builder_blocks_css .= $uplifters_site_builder_blocks_rows_css['heights'] . $uplifters_site_builder_blocks_rows_css['widths'] . $uplifters_site_builder_blocks_rows_css['columns'];

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_css );

$uplifters_site_builder_blocks_wrapper_attributes = get_block_wrapper_attributes( array(
	'class' => 'uplifters-site-builder-blocks-group-layout ' . $uplifters_site_builder_blocks_unique_class,
) );
?>

<div <?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_wrapper_attributes, array() );
?>>
	<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Already-rendered inner block markup. ?>
</div>
