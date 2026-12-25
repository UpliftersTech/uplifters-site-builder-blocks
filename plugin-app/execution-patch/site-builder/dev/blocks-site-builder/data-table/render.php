<?php
/**
 * Server-side render for the Data Table block: a table of rows and
 * columns.
 *
 * Header cells are column headers (<th scope="col">), and with "First
 * column as row headers" the first cell of each body row is a row header.
 * Each body cell carries its column's header text in data-label, which the
 * stacked layout shows beside the value, card by card, on the devices set
 * to it. Sorting and search are added by view.js; without JavaScript the
 * table is complete and readable.
 *
 * Every style value is responsive ({desktop, tablet, mobile}). The CSS is
 * generated per instance and attached to the block's style handle.
 *
 * @param array    $attributes Block attributes.
 * @param string   $content    Block default content.
 * @param WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! function_exists( 'uplifters_site_builder_blocks_data_table_responsive_value' ) ) {
	function uplifters_site_builder_blocks_data_table_responsive_value( array $attributes, string $key, string $device, $fallback = '' ) {
		if ( ! isset( $attributes[ $key ] ) ) {
			return $fallback;
		}

		$value = $attributes[ $key ];

		if ( ! is_array( $value ) ) {
			return '' !== $value && null !== $value ? $value : $fallback;
		}

		foreach ( array( $device, 'desktop', 'tablet', 'mobile' ) as $candidate ) {
			if ( isset( $value[ $candidate ] ) && '' !== $value[ $candidate ] && null !== $value[ $candidate ] ) {
				return $value[ $candidate ];
			}
		}

		return $fallback;
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_data_table_clamp_number' ) ) {
	function uplifters_site_builder_blocks_data_table_clamp_number( $value, float $min, float $max, float $fallback ): float {
		$number = is_numeric( $value ) ? (float) $value : $fallback;

		return max( $min, min( $max, $number ) );
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_data_table_sanitize_color' ) ) {
	function uplifters_site_builder_blocks_data_table_sanitize_color( $value, string $fallback ): string {
		$value = is_string( $value ) ? trim( $value ) : '';

		if ( preg_match( '/^#[a-fA-F0-9]{3,8}$/', $value ) || preg_match( '/^rgba?\([0-9.,\s%]+\)$/', $value ) ) {
			return $value;
		}

		return $fallback;
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_data_table_sanitize_choice' ) ) {
	function uplifters_site_builder_blocks_data_table_sanitize_choice( $value, array $allowed, string $fallback ): string {
		$value = (string) $value;

		return in_array( $value, $allowed, true ) ? $value : $fallback;
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_data_table_row' ) ) {
	/**
	 * One row of cells as safe HTML, padded or cut to the column count.
	 *
	 * @param mixed $row     Stored row.
	 * @param int   $columns Column count.
	 * @return string[]
	 */
	function uplifters_site_builder_blocks_data_table_row( $row, int $columns ): array {
		$cells = array_values( is_array( $row ) ? $row : array() );
		$clean = array();

		for ( $index = 0; $index < $columns; $index++ ) {
			$clean[] = isset( $cells[ $index ] ) && is_scalar( $cells[ $index ] ) ? trim( wp_kses_post( (string) $cells[ $index ] ) ) : '';
		}

		return $clean;
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_data_table_text' ) ) {
	function uplifters_site_builder_blocks_data_table_text( string $html ): string {
		return trim( preg_replace( '/\s+/', ' ', html_entity_decode( wp_strip_all_tags( $html ), ENT_QUOTES | ENT_HTML5, 'UTF-8' ) ) );
	}
}

/*
 * The table's content.
 */
$uplifters_site_builder_blocks_data_table_has_header  = ! isset( $attributes['hasHeader'] ) || ! empty( $attributes['hasHeader'] );
$uplifters_site_builder_blocks_data_table_has_footer  = ! empty( $attributes['hasFooter'] );
$uplifters_site_builder_blocks_data_table_row_headers = ! empty( $attributes['firstColumnHeader'] );

$uplifters_site_builder_blocks_data_table_raw_head = isset( $attributes['head'] ) && is_array( $attributes['head'] ) ? $attributes['head'] : array();
$uplifters_site_builder_blocks_data_table_raw_body = isset( $attributes['body'] ) && is_array( $attributes['body'] ) ? array_slice( array_values( $attributes['body'] ), 0, 500 ) : array();
$uplifters_site_builder_blocks_data_table_raw_foot = isset( $attributes['foot'] ) && is_array( $attributes['foot'] ) ? $attributes['foot'] : array();

$uplifters_site_builder_blocks_data_table_columns = count( $uplifters_site_builder_blocks_data_table_raw_head );

foreach ( $uplifters_site_builder_blocks_data_table_raw_body as $uplifters_site_builder_blocks_data_table_raw_row ) {
	$uplifters_site_builder_blocks_data_table_columns = max( $uplifters_site_builder_blocks_data_table_columns, is_array( $uplifters_site_builder_blocks_data_table_raw_row ) ? count( $uplifters_site_builder_blocks_data_table_raw_row ) : 0 );
}

$uplifters_site_builder_blocks_data_table_columns = max( 1, min( 20, $uplifters_site_builder_blocks_data_table_columns ) );

$uplifters_site_builder_blocks_data_table_head = uplifters_site_builder_blocks_data_table_row( $uplifters_site_builder_blocks_data_table_raw_head, $uplifters_site_builder_blocks_data_table_columns );
$uplifters_site_builder_blocks_data_table_foot = uplifters_site_builder_blocks_data_table_row( $uplifters_site_builder_blocks_data_table_raw_foot, $uplifters_site_builder_blocks_data_table_columns );
$uplifters_site_builder_blocks_data_table_body = array();

foreach ( $uplifters_site_builder_blocks_data_table_raw_body as $uplifters_site_builder_blocks_data_table_raw_row ) {
	$uplifters_site_builder_blocks_data_table_body[] = uplifters_site_builder_blocks_data_table_row( $uplifters_site_builder_blocks_data_table_raw_row, $uplifters_site_builder_blocks_data_table_columns );
}

$uplifters_site_builder_blocks_data_table_labels = array_map( 'uplifters_site_builder_blocks_data_table_text', $uplifters_site_builder_blocks_data_table_head );

$uplifters_site_builder_blocks_data_table_has_body = false;

foreach ( $uplifters_site_builder_blocks_data_table_body as $uplifters_site_builder_blocks_data_table_row ) {
	if ( '' !== uplifters_site_builder_blocks_data_table_text( implode( ' ', $uplifters_site_builder_blocks_data_table_row ) ) ) {
		$uplifters_site_builder_blocks_data_table_has_body = true;
		break;
	}
}

// A table with no rows says nothing, whatever its header.
if ( ! $uplifters_site_builder_blocks_data_table_has_body ) {
	return;
}

$uplifters_site_builder_blocks_data_table_caption = isset( $attributes['caption'] ) ? trim( wp_kses_post( (string) $attributes['caption'] ) ) : '';
$uplifters_site_builder_blocks_data_table_caption = '' !== uplifters_site_builder_blocks_data_table_text( $uplifters_site_builder_blocks_data_table_caption ) ? $uplifters_site_builder_blocks_data_table_caption : '';

/*
 * Settings.
 */
$uplifters_site_builder_blocks_data_table_aligns = array();
$uplifters_site_builder_blocks_data_table_stored = isset( $attributes['columnAlign'] ) && is_array( $attributes['columnAlign'] ) ? array_values( $attributes['columnAlign'] ) : array();

for ( $uplifters_site_builder_blocks_data_table_index = 0; $uplifters_site_builder_blocks_data_table_index < $uplifters_site_builder_blocks_data_table_columns; $uplifters_site_builder_blocks_data_table_index++ ) {
	$uplifters_site_builder_blocks_data_table_aligns[] = uplifters_site_builder_blocks_data_table_sanitize_choice( $uplifters_site_builder_blocks_data_table_stored[ $uplifters_site_builder_blocks_data_table_index ] ?? 'left', array( 'left', 'center', 'right' ), 'left' );
}

$uplifters_site_builder_blocks_data_table_caption_bottom = 'top' !== ( $attributes['captionPosition'] ?? 'bottom' );
$uplifters_site_builder_blocks_data_table_sortable       = ! empty( $attributes['sortable'] ) && $uplifters_site_builder_blocks_data_table_has_header;
$uplifters_site_builder_blocks_data_table_searchable     = ! empty( $attributes['searchable'] );
$uplifters_site_builder_blocks_data_table_placeholder    = isset( $attributes['searchPlaceholder'] ) ? trim( sanitize_text_field( (string) $attributes['searchPlaceholder'] ) ) : '';
$uplifters_site_builder_blocks_data_table_placeholder    = '' !== $uplifters_site_builder_blocks_data_table_placeholder ? $uplifters_site_builder_blocks_data_table_placeholder : __( 'Search the table…', 'uplifters-site-builder-blocks' );
$uplifters_site_builder_blocks_data_table_striped        = ! isset( $attributes['striped'] ) || ! empty( $attributes['striped'] );
$uplifters_site_builder_blocks_data_table_hover          = ! isset( $attributes['hoverHighlight'] ) || ! empty( $attributes['hoverHighlight'] );
$uplifters_site_builder_blocks_data_table_borders        = uplifters_site_builder_blocks_data_table_sanitize_choice( $attributes['borders'] ?? 'rows', array( 'all', 'rows', 'outer', 'none' ), 'rows' );

/*
 * Responsive values. A device with no stored value falls back to desktop.
 */
$uplifters_site_builder_blocks_data_table_devices = array(
	'desktop' => array(
		'layout'    => 'table',
		'padding_v' => 12,
		'padding_h' => 16,
		'font_size' => 15,
	),
	'tablet'  => array(
		'layout'    => 'table',
		'padding_v' => 10,
		'padding_h' => 14,
		'font_size' => 15,
	),
	'mobile'  => array(
		'layout'    => 'stack',
		'padding_v' => 8,
		'padding_h' => 12,
		'font_size' => 14,
	),
);

$uplifters_site_builder_blocks_data_table_styles = array();

foreach ( $uplifters_site_builder_blocks_data_table_devices as $uplifters_site_builder_blocks_data_table_device => $uplifters_site_builder_blocks_data_table_fallbacks ) {
	$uplifters_site_builder_blocks_data_table_get = static function ( string $key, $fallback ) use ( $attributes, $uplifters_site_builder_blocks_data_table_device ) {
		return uplifters_site_builder_blocks_data_table_responsive_value( $attributes, $key, $uplifters_site_builder_blocks_data_table_device, $fallback );
	};

	$uplifters_site_builder_blocks_data_table_styles[ $uplifters_site_builder_blocks_data_table_device ] = array(
		'layout'        => uplifters_site_builder_blocks_data_table_sanitize_choice( $uplifters_site_builder_blocks_data_table_get( 'layout', $uplifters_site_builder_blocks_data_table_fallbacks['layout'] ), array( 'table', 'stack' ), $uplifters_site_builder_blocks_data_table_fallbacks['layout'] ),
		'min_width'     => uplifters_site_builder_blocks_data_table_clamp_number( $uplifters_site_builder_blocks_data_table_get( 'tableMinWidth', 0 ), 0, 3000, 0 ),
		'padding_v'     => uplifters_site_builder_blocks_data_table_clamp_number( $uplifters_site_builder_blocks_data_table_get( 'cellPaddingVertical', $uplifters_site_builder_blocks_data_table_fallbacks['padding_v'] ), 0, 48, $uplifters_site_builder_blocks_data_table_fallbacks['padding_v'] ),
		'padding_h'     => uplifters_site_builder_blocks_data_table_clamp_number( $uplifters_site_builder_blocks_data_table_get( 'cellPaddingHorizontal', $uplifters_site_builder_blocks_data_table_fallbacks['padding_h'] ), 0, 60, $uplifters_site_builder_blocks_data_table_fallbacks['padding_h'] ),
		'border_width'  => uplifters_site_builder_blocks_data_table_clamp_number( $uplifters_site_builder_blocks_data_table_get( 'borderWidth', 1 ), 0, 10, 1 ),
		'radius'        => uplifters_site_builder_blocks_data_table_clamp_number( $uplifters_site_builder_blocks_data_table_get( 'borderRadius', 8 ), 0, 60, 8 ),
		'font_family'   => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack( $uplifters_site_builder_blocks_data_table_get( 'fontFamily', 'inherit' ) ),
		'font_size'     => uplifters_site_builder_blocks_data_table_clamp_number( $uplifters_site_builder_blocks_data_table_get( 'fontSize', $uplifters_site_builder_blocks_data_table_fallbacks['font_size'] ), 10, 32, $uplifters_site_builder_blocks_data_table_fallbacks['font_size'] ),
		'head_size'     => uplifters_site_builder_blocks_data_table_clamp_number( $uplifters_site_builder_blocks_data_table_get( 'headerFontSize', $uplifters_site_builder_blocks_data_table_fallbacks['font_size'] ), 10, 32, $uplifters_site_builder_blocks_data_table_fallbacks['font_size'] ),
		'head_weight'   => uplifters_site_builder_blocks_data_table_sanitize_choice( $uplifters_site_builder_blocks_data_table_get( 'headerFontWeight', '600' ), array( '400', '500', '600', '700', '800' ), '600' ),
		'text'          => uplifters_site_builder_blocks_data_table_sanitize_color( $uplifters_site_builder_blocks_data_table_get( 'textColor', '#0f172a' ), '#0f172a' ),
		'head_bg'       => uplifters_site_builder_blocks_data_table_sanitize_color( $uplifters_site_builder_blocks_data_table_get( 'headerBgColor', '#0f172a' ), '#0f172a' ),
		'head_text'     => uplifters_site_builder_blocks_data_table_sanitize_color( $uplifters_site_builder_blocks_data_table_get( 'headerTextColor', '#ffffff' ), '#ffffff' ),
		'row_bg'        => uplifters_site_builder_blocks_data_table_sanitize_color( $uplifters_site_builder_blocks_data_table_get( 'rowBgColor', '#ffffff' ), '#ffffff' ),
		'stripe_bg'     => uplifters_site_builder_blocks_data_table_sanitize_color( $uplifters_site_builder_blocks_data_table_get( 'stripeBgColor', '#f8fafc' ), '#f8fafc' ),
		'hover_bg'      => uplifters_site_builder_blocks_data_table_sanitize_color( $uplifters_site_builder_blocks_data_table_get( 'hoverBgColor', '#eff6ff' ), '#eff6ff' ),
		'foot_bg'       => uplifters_site_builder_blocks_data_table_sanitize_color( $uplifters_site_builder_blocks_data_table_get( 'footerBgColor', '#f1f5f9' ), '#f1f5f9' ),
		'border_color'  => uplifters_site_builder_blocks_data_table_sanitize_color( $uplifters_site_builder_blocks_data_table_get( 'borderColor', '#e2e8f0' ), '#e2e8f0' ),
		'caption_color' => uplifters_site_builder_blocks_data_table_sanitize_color( $uplifters_site_builder_blocks_data_table_get( 'captionColor', '#64748b' ), '#64748b' ),
	);
}

/*
 * CSS, per instance.
 */
$uplifters_site_builder_blocks_data_table_unique = wp_unique_id( 'uplifters-site-builder-blocks-data-table-' );
$uplifters_site_builder_blocks_data_table_s      = '.' . $uplifters_site_builder_blocks_data_table_unique;
$uplifters_site_builder_blocks_data_table_p      = $uplifters_site_builder_blocks_data_table_s . ' .uplifters-site-builder-blocks-data-table__';
$uplifters_site_builder_blocks_data_table_t      = $uplifters_site_builder_blocks_data_table_p . 'table';
$uplifters_site_builder_blocks_data_table_framed = 'none' !== $uplifters_site_builder_blocks_data_table_borders;

$uplifters_site_builder_blocks_data_table_css  = $uplifters_site_builder_blocks_data_table_s . ',' . $uplifters_site_builder_blocks_data_table_s . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_s . '{margin-left:0;margin-right:0;}';
$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_p . 'scroll{width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;' . ( $uplifters_site_builder_blocks_data_table_framed ? 'border-style:solid;' : 'border:0;' ) . '}';
$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . '{width:100%;margin:0;border:0;border-collapse:separate;border-spacing:0;}';
$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' th,' . $uplifters_site_builder_blocks_data_table_t . ' td{margin:0;border:0;vertical-align:top;text-align:left;overflow-wrap:anywhere;}';
$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' tbody th{font-weight:600;}';
$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' tfoot td,' . $uplifters_site_builder_blocks_data_table_t . ' tfoot th{font-weight:600;}';
$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_p . 'caption{padding:8px 0;font-size:.9em;text-align:left;caption-side:' . ( $uplifters_site_builder_blocks_data_table_caption_bottom ? 'bottom' : 'top' ) . ';}';

foreach ( $uplifters_site_builder_blocks_data_table_aligns as $uplifters_site_builder_blocks_data_table_index => $uplifters_site_builder_blocks_data_table_align ) {
	if ( 'left' !== $uplifters_site_builder_blocks_data_table_align ) {
		$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' tr>:nth-child(' . ( $uplifters_site_builder_blocks_data_table_index + 1 ) . '){text-align:' . $uplifters_site_builder_blocks_data_table_align . ';}';
	}
}

// Rows and columns: lines between rows, and between columns for "all".
if ( in_array( $uplifters_site_builder_blocks_data_table_borders, array( 'all', 'rows' ), true ) ) {
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' th,' . $uplifters_site_builder_blocks_data_table_t . ' td{border-bottom-style:solid;}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . '>:last-child>tr:last-child>*{border-bottom-style:none;}';
}

if ( 'all' === $uplifters_site_builder_blocks_data_table_borders ) {
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' tr>:not(:last-child){border-right-style:solid;}';
}

if ( $uplifters_site_builder_blocks_data_table_sortable ) {
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_p . 'sort{display:inline-flex;align-items:center;gap:.4em;margin:0;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:inherit;cursor:pointer;}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_p . 'sort:focus-visible{outline:2px solid currentColor;outline-offset:2px;}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_p . 'sort::after{content:"↕";opacity:.5;font-size:.85em;}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' th[aria-sort="ascending"] .uplifters-site-builder-blocks-data-table__sort::after{content:"↑";opacity:1;}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' th[aria-sort="descending"] .uplifters-site-builder-blocks-data-table__sort::after{content:"↓";opacity:1;}';
}

if ( $uplifters_site_builder_blocks_data_table_searchable ) {
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_p . 'search{margin:0 0 12px;}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_p . 'sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_p . 'search[hidden]{display:none!important;}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_p . 'search-input{width:100%;max-width:320px;margin:0;padding:8px 12px;border:1px solid currentColor;border-radius:6px;background:transparent;color:inherit;font:inherit;}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_p . 'status{margin:8px 0 0;font-size:.9em;}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_p . 'status:empty{display:none;}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' tbody tr[hidden]{display:none;}';
}

foreach ( array(
	'desktop' => '',
	'tablet'  => '@media (max-width:1024px){',
	'mobile'  => '@media (max-width:767px){',
) as $uplifters_site_builder_blocks_data_table_device => $uplifters_site_builder_blocks_data_table_media ) {
	$uplifters_site_builder_blocks_data_table_v    = $uplifters_site_builder_blocks_data_table_styles[ $uplifters_site_builder_blocks_data_table_device ];
	$uplifters_site_builder_blocks_data_table_line = $uplifters_site_builder_blocks_data_table_v['border_width'] . 'px';

	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_media;

	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_s . '{color:' . $uplifters_site_builder_blocks_data_table_v['text'] . ';font-size:' . $uplifters_site_builder_blocks_data_table_v['font_size'] . 'px;line-height:1.5;' . ( '' !== $uplifters_site_builder_blocks_data_table_v['font_family'] ? 'font-family:' . $uplifters_site_builder_blocks_data_table_v['font_family'] . ';' : '' ) . '}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_p . 'scroll{border-width:' . $uplifters_site_builder_blocks_data_table_line . ';border-color:' . $uplifters_site_builder_blocks_data_table_v['border_color'] . ';border-radius:' . $uplifters_site_builder_blocks_data_table_v['radius'] . 'px;}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . '{min-width:' . ( $uplifters_site_builder_blocks_data_table_v['min_width'] > 0 ? $uplifters_site_builder_blocks_data_table_v['min_width'] . 'px' : '0' ) . ';}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' th,' . $uplifters_site_builder_blocks_data_table_t . ' td{padding:' . $uplifters_site_builder_blocks_data_table_v['padding_v'] . 'px ' . $uplifters_site_builder_blocks_data_table_v['padding_h'] . 'px;border-color:' . $uplifters_site_builder_blocks_data_table_v['border_color'] . ';border-bottom-width:' . $uplifters_site_builder_blocks_data_table_line . ';border-right-width:' . $uplifters_site_builder_blocks_data_table_line . ';}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' thead th{background-color:' . $uplifters_site_builder_blocks_data_table_v['head_bg'] . ';color:' . $uplifters_site_builder_blocks_data_table_v['head_text'] . ';font-size:' . $uplifters_site_builder_blocks_data_table_v['head_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_data_table_v['head_weight'] . ';vertical-align:bottom;}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' tbody tr{background-color:' . $uplifters_site_builder_blocks_data_table_v['row_bg'] . ';}';

	if ( $uplifters_site_builder_blocks_data_table_striped ) {
		// Plain nth-child first; where the "of" form is understood it takes
		// over, so rows hidden by the search do not break the stripes.
		$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' tbody tr:nth-child(even){background-color:' . $uplifters_site_builder_blocks_data_table_v['stripe_bg'] . ';}';
		$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' tbody tr:nth-child(odd of :not([hidden])){background-color:' . $uplifters_site_builder_blocks_data_table_v['row_bg'] . ';}';
		$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' tbody tr:nth-child(even of :not([hidden])){background-color:' . $uplifters_site_builder_blocks_data_table_v['stripe_bg'] . ';}';
	}

	if ( $uplifters_site_builder_blocks_data_table_hover ) {
		$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' tbody tr:hover{background-color:' . $uplifters_site_builder_blocks_data_table_v['hover_bg'] . ';}';
	}

	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' tfoot tr{background-color:' . $uplifters_site_builder_blocks_data_table_v['foot_bg'] . ';}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_p . 'caption{color:' . $uplifters_site_builder_blocks_data_table_v['caption_color'] . ';}';

	$uplifters_site_builder_blocks_data_table_css .= '' !== $uplifters_site_builder_blocks_data_table_media ? '}' : '';
}

/*
 * Stacked layout, only on the devices set to it. Each device's own range,
 * so a stacked device never leaks into a table one beside it.
 */
$uplifters_site_builder_blocks_data_table_ranges = array(
	'desktop' => '@media (min-width:1025px){',
	'tablet'  => '@media (min-width:768px) and (max-width:1024px){',
	'mobile'  => '@media (max-width:767px){',
);

foreach ( $uplifters_site_builder_blocks_data_table_ranges as $uplifters_site_builder_blocks_data_table_device => $uplifters_site_builder_blocks_data_table_media ) {
	$uplifters_site_builder_blocks_data_table_v = $uplifters_site_builder_blocks_data_table_styles[ $uplifters_site_builder_blocks_data_table_device ];

	if ( 'stack' !== $uplifters_site_builder_blocks_data_table_v['layout'] ) {
		continue;
	}

	$uplifters_site_builder_blocks_data_table_card = $uplifters_site_builder_blocks_data_table_v['border_width'] . 'px solid ' . $uplifters_site_builder_blocks_data_table_v['border_color'];

	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_media;
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_p . 'scroll{overflow:visible;border:0;border-radius:0;}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . '{display:flex;flex-direction:column;gap:12px;min-width:0;}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' tbody,' . $uplifters_site_builder_blocks_data_table_t . ' tfoot{display:flex;flex-direction:column;gap:12px;}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_p . 'caption{display:block;padding:0;order:' . ( $uplifters_site_builder_blocks_data_table_caption_bottom ? '9' : '-1' ) . ';}';
	// The header row stays for screen readers; each cell shows its label.
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' thead{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' tbody tr,' . $uplifters_site_builder_blocks_data_table_t . ' tfoot tr{display:block;border:' . ( $uplifters_site_builder_blocks_data_table_framed ? $uplifters_site_builder_blocks_data_table_card : '0' ) . ';border-radius:' . $uplifters_site_builder_blocks_data_table_v['radius'] . 'px;overflow:hidden;}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' tbody tr[hidden]{display:none;}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' tbody>tr>*,' . $uplifters_site_builder_blocks_data_table_t . ' tfoot>tr>*{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:12px;text-align:left!important;border-right-style:none;border-bottom-style:' . ( in_array( $uplifters_site_builder_blocks_data_table_borders, array( 'all', 'rows' ), true ) ? 'solid' : 'none' ) . ';}';
	// An empty footer cell has nothing to sum up in a card.
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' tfoot>tr>:empty{display:none;}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' tbody>tr>:last-child,' . $uplifters_site_builder_blocks_data_table_t . ' tfoot>tr>:last-child{border-bottom-style:none;}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' tbody>tr>*::before,' . $uplifters_site_builder_blocks_data_table_t . ' tfoot>tr>*::before{content:attr(data-label);font-weight:600;}';
	// No header text for a cell: the value takes the whole width.
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' tbody>tr>[data-label=""],' . $uplifters_site_builder_blocks_data_table_t . ' tfoot>tr>[data-label=""]{grid-template-columns:minmax(0,1fr);}';
	$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' tbody>tr>[data-label=""]::before,' . $uplifters_site_builder_blocks_data_table_t . ' tfoot>tr>[data-label=""]::before{display:none;}';

	// A row header becomes the card's title.
	if ( $uplifters_site_builder_blocks_data_table_row_headers ) {
		$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' tbody>tr>th{grid-template-columns:minmax(0,1fr);background-color:' . $uplifters_site_builder_blocks_data_table_v['head_bg'] . ';color:' . $uplifters_site_builder_blocks_data_table_v['head_text'] . ';}';
		$uplifters_site_builder_blocks_data_table_css .= $uplifters_site_builder_blocks_data_table_t . ' tbody>tr>th::before{display:none;}';
	}

	$uplifters_site_builder_blocks_data_table_css .= '}';
}

$uplifters_site_builder_blocks_data_table_css = wp_strip_all_tags( $uplifters_site_builder_blocks_data_table_css );
\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_data_table_css );

$uplifters_site_builder_blocks_data_table_extra = array(
	'class'               => 'uplifters-site-builder-blocks-data-table ' . $uplifters_site_builder_blocks_data_table_unique,
	'data-wp-interactive' => 'uplifters-site-builder-blocks/data-table',
	'data-wp-init'        => 'callbacks.start',
);

if ( $uplifters_site_builder_blocks_data_table_sortable ) {
	$uplifters_site_builder_blocks_data_table_extra['data-sortable'] = '1';
}

if ( $uplifters_site_builder_blocks_data_table_searchable ) {
	$uplifters_site_builder_blocks_data_table_extra['data-searchable'] = '1';
	$uplifters_site_builder_blocks_data_table_extra['data-status-none'] = __( 'No matching rows.', 'uplifters-site-builder-blocks' );
	/* translators: 1: rows that match the search, 2: all rows. */
	$uplifters_site_builder_blocks_data_table_extra['data-status-count'] = __( 'Matching rows: %1$s of %2$s', 'uplifters-site-builder-blocks' );
}

$uplifters_site_builder_blocks_data_table_wrapper_attributes = get_block_wrapper_attributes( $uplifters_site_builder_blocks_data_table_extra );
$uplifters_site_builder_blocks_data_table_search_id          = $uplifters_site_builder_blocks_data_table_unique . '-search';
?>
<figure <?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_data_table_wrapper_attributes, array() );
?>>
	<?php if ( $uplifters_site_builder_blocks_data_table_searchable ) : ?>
		<?php // Hidden until view.js runs, so there is never a search box that does nothing. ?>
		<div class="uplifters-site-builder-blocks-data-table__search" hidden>
			<label class="uplifters-site-builder-blocks-data-table__sr" for="<?php echo esc_attr( $uplifters_site_builder_blocks_data_table_search_id ); ?>"><?php esc_html_e( 'Search the table', 'uplifters-site-builder-blocks' ); ?></label>
			<input type="search" id="<?php echo esc_attr( $uplifters_site_builder_blocks_data_table_search_id ); ?>" class="uplifters-site-builder-blocks-data-table__search-input" placeholder="<?php echo esc_attr( $uplifters_site_builder_blocks_data_table_placeholder ); ?>" autocomplete="off">
		</div>
	<?php endif; ?>
	<div class="uplifters-site-builder-blocks-data-table__scroll">
		<table class="uplifters-site-builder-blocks-data-table__table">
			<?php if ( '' !== $uplifters_site_builder_blocks_data_table_caption ) : ?>
				<caption class="uplifters-site-builder-blocks-data-table__caption"><?php echo wp_kses_post( $uplifters_site_builder_blocks_data_table_caption ); ?></caption>
			<?php endif; ?>
			<?php if ( $uplifters_site_builder_blocks_data_table_has_header ) : ?>
				<thead>
					<tr>
						<?php foreach ( $uplifters_site_builder_blocks_data_table_head as $uplifters_site_builder_blocks_data_table_index => $uplifters_site_builder_blocks_data_table_cell ) : ?>
							<th scope="col">
								<?php if ( $uplifters_site_builder_blocks_data_table_sortable && '' !== $uplifters_site_builder_blocks_data_table_labels[ $uplifters_site_builder_blocks_data_table_index ] ) : ?>
									<button type="button" class="uplifters-site-builder-blocks-data-table__sort" data-column="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_data_table_index ); ?>"><?php echo wp_kses_post( $uplifters_site_builder_blocks_data_table_cell ); ?></button>
								<?php else : ?>
									<?php echo wp_kses_post( $uplifters_site_builder_blocks_data_table_cell ); ?>
								<?php endif; ?>
							</th>
						<?php endforeach; ?>
					</tr>
				</thead>
			<?php endif; ?>
			<tbody>
				<?php foreach ( $uplifters_site_builder_blocks_data_table_body as $uplifters_site_builder_blocks_data_table_row ) : ?>
					<tr>
						<?php foreach ( $uplifters_site_builder_blocks_data_table_row as $uplifters_site_builder_blocks_data_table_index => $uplifters_site_builder_blocks_data_table_cell ) : ?>
							<?php $uplifters_site_builder_blocks_data_table_label = $uplifters_site_builder_blocks_data_table_has_header ? $uplifters_site_builder_blocks_data_table_labels[ $uplifters_site_builder_blocks_data_table_index ] : ''; ?>
							<?php if ( $uplifters_site_builder_blocks_data_table_row_headers && 0 === $uplifters_site_builder_blocks_data_table_index ) : ?>
								<th scope="row" data-label="<?php echo esc_attr( $uplifters_site_builder_blocks_data_table_label ); ?>"><?php echo wp_kses_post( $uplifters_site_builder_blocks_data_table_cell ); ?></th>
							<?php else : ?>
								<td data-label="<?php echo esc_attr( $uplifters_site_builder_blocks_data_table_label ); ?>"><?php echo wp_kses_post( $uplifters_site_builder_blocks_data_table_cell ); ?></td>
							<?php endif; ?>
						<?php endforeach; ?>
					</tr>
				<?php endforeach; ?>
			</tbody>
			<?php if ( $uplifters_site_builder_blocks_data_table_has_footer ) : ?>
				<tfoot>
					<tr>
						<?php foreach ( $uplifters_site_builder_blocks_data_table_foot as $uplifters_site_builder_blocks_data_table_index => $uplifters_site_builder_blocks_data_table_cell ) : ?>
							<td data-label="<?php echo esc_attr( $uplifters_site_builder_blocks_data_table_has_header ? $uplifters_site_builder_blocks_data_table_labels[ $uplifters_site_builder_blocks_data_table_index ] : '' ); ?>"><?php echo wp_kses_post( $uplifters_site_builder_blocks_data_table_cell ); ?></td>
						<?php endforeach; ?>
					</tr>
				</tfoot>
			<?php endif; ?>
		</table>
	</div>
	<?php if ( $uplifters_site_builder_blocks_data_table_searchable ) : ?>
		<p class="uplifters-site-builder-blocks-data-table__status" role="status"></p>
	<?php endif; ?>
</figure>
