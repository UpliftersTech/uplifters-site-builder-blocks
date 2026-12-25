<?php
/**
 * Server-side render callback for the Product Search block.
 *
 * A product search form (s and post_type=product), so Enter, and any search
 * without JavaScript, opens WooCommerce's product search results. view.js
 * adds the live results: from the minimum number of letters, a moment after
 * typing stops, the matching products with their thumbnail and price, up to
 * the maximum set, and a link to all results. Search In chooses what is read:
 * title (with the SKU), description, tags, general text (the short
 * description) and categories; ProductTextSearch does the matching for the
 * live results and for the results page. A slower, older answer never
 * replaces a newer one: each request cancels the one before it. The field is
 * a combobox over a listbox (arrow keys move through the results, Enter
 * opens one, Escape closes them), and the number of results is announced.
 *
 * Modes: Inline (the form on the page); Icon + overlay (an icon that opens
 * the form over the page, through the shared overlay store); Icon + expand
 * (an icon that opens the form beside it). Without JavaScript the icon
 * modes show the form itself.
 *
 * Settings go through the extension filter every split block offers.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Saved block content.
 * @var WP_Block $block      Block instance.
 *
 * @package UpliftersSiteBuilderBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! function_exists( 'wc_get_page_permalink' ) ) {
	return;
}

$uplifters_site_builder_blocks_product_search_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_product_search_prefix = 'uplifters-site-builder-blocks-product-search';
$uplifters_site_builder_blocks_product_search_search = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductTextSearch::class;

$uplifters_site_builder_blocks_product_search_on = static function ( string $attribute_name ) use ( $attributes ): bool {
	return ! isset( $attributes[ $attribute_name ] ) || (bool) $attributes[ $attribute_name ];
};

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_product_search_args = (array) apply_filters(
	'uplifters_site_builder_blocks_product_search_render_args',
	array(
		'mode'        => $uplifters_site_builder_blocks_product_search_util::choice( $attributes['mode'] ?? 'inline', array( 'inline', 'icon-overlay', 'icon-expand' ), 'inline' ),
		'placeholder' => '' !== trim( (string) ( $attributes['placeholder'] ?? '' ) ) ? trim( (string) $attributes['placeholder'] ) : __( 'Search products…', 'uplifters-site-builder-blocks' ),
		'min_chars'   => $uplifters_site_builder_blocks_product_search_util::number( $attributes['minChars'] ?? 2, 2, 1, 5 ),
		'max_results' => $uplifters_site_builder_blocks_product_search_util::number( $attributes['maxResults'] ?? 6, 6, 1, 12 ),
		'thumbnail'   => $uplifters_site_builder_blocks_product_search_on( 'showThumbnail' ),
		'price'       => $uplifters_site_builder_blocks_product_search_on( 'showPrice' ),
		'search_in'   => array_keys(
			array_filter(
				array(
					'title'       => $uplifters_site_builder_blocks_product_search_on( 'searchTitle' ),
					'description' => $uplifters_site_builder_blocks_product_search_on( 'searchDescription' ),
					'tag'         => $uplifters_site_builder_blocks_product_search_on( 'searchTag' ),
					'general'     => $uplifters_site_builder_blocks_product_search_on( 'searchGeneral' ),
					'category'    => $uplifters_site_builder_blocks_product_search_on( 'searchCategory' ),
				)
			)
		),
	),
	$attributes,
	$block
);

// With every part switched off, the search still reads the title.
$uplifters_site_builder_blocks_product_search_in = implode( ',', $uplifters_site_builder_blocks_product_search_search::parse_fields( implode( ',', (array) ( $uplifters_site_builder_blocks_product_search_args['search_in'] ?? array() ) ) ) );
$uplifters_site_builder_blocks_product_search_in = '' !== $uplifters_site_builder_blocks_product_search_in ? $uplifters_site_builder_blocks_product_search_in : 'title';

$uplifters_site_builder_blocks_product_search_mode   = (string) $uplifters_site_builder_blocks_product_search_args['mode'];
$uplifters_site_builder_blocks_product_search_button = $uplifters_site_builder_blocks_product_search_util::choice( $attributes['buttonStyle'] ?? 'icon', array( 'icon', 'text', 'none' ), 'icon' );
$uplifters_site_builder_blocks_product_search_shadow = $uplifters_site_builder_blocks_product_search_util::SHADOWS[ $uplifters_site_builder_blocks_product_search_util::choice( $attributes['resultsShadow'] ?? 'soft', array_keys( $uplifters_site_builder_blocks_product_search_util::SHADOWS ), 'soft' ) ];

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_product_search_spec = array(
	'field_width'   => array( 'fieldWidth', 'number', 360, 160, 1200 ),
	'field_height'  => array( 'fieldHeight', 'number', 44, 32, 72 ),
	'field_radius'  => array( 'fieldRadius', 'number', 999, 0, 999 ),
	'field_bg'      => array( 'fieldBgColor', 'color', '#ffffff' ),
	'field_border'  => array( 'fieldBorderColor', 'color', '#d1d5db' ),
	'field_text'    => array( 'fieldTextColor', 'color', '#111827' ),
	'button_bg'     => array( 'buttonBgColor', 'color', '#111827' ),
	'button_text'   => array( 'buttonTextColor', 'color', '#ffffff' ),
	'icon_size'     => array( 'iconSize', 'number', 22, 12, 48 ),
	'icon'          => array( 'iconColor', 'color', '#111827' ),
	'results_width' => array( 'resultsWidth', 'number', 420, 220, 900 ),
	'results_bg'    => array( 'resultsBgColor', 'color', '#ffffff' ),
	'results_text'  => array( 'resultsTextColor', 'color', '#111827' ),
	'results_price' => array( 'resultsPriceColor', 'color', '#4b5563' ),
	'results_hover' => array( 'resultsHoverColor', 'color', '#f3f4f6' ),
	'font'          => array( 'fontFamily', 'font', 'inherit' ),
	'font_size'     => array( 'fontSize', 'number', 15, 10, 30 ),
);

$uplifters_site_builder_blocks_product_search_values   = array();
$uplifters_site_builder_blocks_product_search_previous = array();

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_product_search_device ) {
	$uplifters_site_builder_blocks_product_search_v = array();

	foreach ( $uplifters_site_builder_blocks_product_search_spec as $uplifters_site_builder_blocks_product_search_key => $uplifters_site_builder_blocks_product_search_entry ) {
		$uplifters_site_builder_blocks_product_search_fallback = $uplifters_site_builder_blocks_product_search_previous[ $uplifters_site_builder_blocks_product_search_key ] ?? $uplifters_site_builder_blocks_product_search_entry[2];
		$uplifters_site_builder_blocks_product_search_raw      = $uplifters_site_builder_blocks_product_search_util::responsive_value( $attributes, $uplifters_site_builder_blocks_product_search_entry[0], $uplifters_site_builder_blocks_product_search_device, 'font' === $uplifters_site_builder_blocks_product_search_entry[1] ? 'inherit' : $uplifters_site_builder_blocks_product_search_fallback );

		switch ( $uplifters_site_builder_blocks_product_search_entry[1] ) {
			case 'color':
				$uplifters_site_builder_blocks_product_search_v[ $uplifters_site_builder_blocks_product_search_key ] = $uplifters_site_builder_blocks_product_search_util::color( $uplifters_site_builder_blocks_product_search_raw, (string) $uplifters_site_builder_blocks_product_search_fallback );
				break;
			case 'number':
				$uplifters_site_builder_blocks_product_search_v[ $uplifters_site_builder_blocks_product_search_key ] = $uplifters_site_builder_blocks_product_search_util::number( $uplifters_site_builder_blocks_product_search_raw, (int) $uplifters_site_builder_blocks_product_search_fallback, $uplifters_site_builder_blocks_product_search_entry[3], $uplifters_site_builder_blocks_product_search_entry[4] );
				break;
			default:
				$uplifters_site_builder_blocks_product_search_v[ $uplifters_site_builder_blocks_product_search_key ] = \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack( $uplifters_site_builder_blocks_product_search_raw ) ?: 'inherit';
		}
	}

	$uplifters_site_builder_blocks_product_search_values[ $uplifters_site_builder_blocks_product_search_device ] = $uplifters_site_builder_blocks_product_search_v;
	$uplifters_site_builder_blocks_product_search_previous                                                             = $uplifters_site_builder_blocks_product_search_v;
}

/*
 * CSS, scoped to this instance; the overlay's layer, which view.js moves to
 * <body>, by its own id.
 */
$uplifters_site_builder_blocks_product_search_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-product-search-' );
$uplifters_site_builder_blocks_product_search_layer_id    = $uplifters_site_builder_blocks_product_search_instance_id . '-layer';
$uplifters_site_builder_blocks_product_search_s           = '#' . $uplifters_site_builder_blocks_product_search_instance_id;
$uplifters_site_builder_blocks_product_search_l           = '#' . $uplifters_site_builder_blocks_product_search_layer_id;
$uplifters_site_builder_blocks_product_search_lp          = $uplifters_site_builder_blocks_product_search_l . ' .' . $uplifters_site_builder_blocks_product_search_prefix . '__';
$uplifters_site_builder_blocks_product_search_sp          = $uplifters_site_builder_blocks_product_search_s . ' .' . $uplifters_site_builder_blocks_product_search_prefix . '__';
$uplifters_site_builder_blocks_product_search_ready       = $uplifters_site_builder_blocks_product_search_s . '.is-ready';

$uplifters_site_builder_blocks_product_search_css  = $uplifters_site_builder_blocks_product_search_s . '{position:relative;display:inline-flex;align-items:center;max-width:100%;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_l . ',' . $uplifters_site_builder_blocks_product_search_l . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_sp . 'sr,' . $uplifters_site_builder_blocks_product_search_lp . 'sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_sp . 'toggle{display:none;align-items:center;justify-content:center;min-width:40px;min-height:40px;margin:0;padding:0;border:0;background:transparent;cursor:pointer;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_ready . ' .' . $uplifters_site_builder_blocks_product_search_prefix . '__toggle{display:inline-flex;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_sp . 'toggle svg{fill:currentColor;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_s . ' :is(button,a,input):focus-visible,' . $uplifters_site_builder_blocks_product_search_l . ' :is(button,a,input):focus-visible{outline:2px solid currentColor;outline-offset:2px;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'form{position:relative;display:flex;align-items:stretch;width:100%;margin:0;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'input{flex:1 1 auto;min-width:0;margin:0;padding:0 16px;border:1px solid;font:inherit;box-shadow:none;-webkit-appearance:none;appearance:none;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'input::-webkit-search-cancel-button{-webkit-appearance:none;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'submit{display:inline-flex;align-items:center;justify-content:center;flex:none;margin:0 0 0 -1px;padding:0 16px;border:0;font:inherit;font-weight:600;cursor:pointer;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'submit svg{width:18px;height:18px;fill:currentColor;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'close{display:none;align-items:center;justify-content:center;flex:none;width:44px;margin:0 0 0 8px;padding:0;border:0;background:transparent;color:inherit;cursor:pointer;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'close svg{width:20px;height:20px;fill:currentColor;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'results{position:absolute;top:calc(100% + 6px);left:0;z-index:1001;min-width:100%;max-height:70vh;overflow-y:auto;border-radius:10px;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'results[hidden]{display:none;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'list{margin:0;padding:6px;list-style:none;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'option{margin:0;border-radius:8px;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'option a{display:flex;align-items:center;gap:12px;padding:8px 10px;color:inherit;text-decoration:none;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'option img{flex:none;width:44px;height:44px;border-radius:6px;object-fit:cover;background:rgba(17,24,39,.05);}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'option-name{display:block;line-height:1.35;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'option-name mark{padding:0;background:none;color:inherit;font-weight:700;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'option-price{display:block;margin-top:2px;font-size:.9em;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'option-price del{margin-right:6px;opacity:.7;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'status{margin:0;padding:14px 16px;opacity:.8;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'status[hidden],' . $uplifters_site_builder_blocks_product_search_lp . 'all[hidden]{display:none;}';
$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'all{display:block;padding:12px 16px;border-top:1px solid rgba(17,24,39,.08);color:inherit;font-weight:600;text-decoration:none;}';

// Icon + expand: the form opens beside the icon.
if ( 'icon-expand' === $uplifters_site_builder_blocks_product_search_mode ) {
	$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_ready . ' .' . $uplifters_site_builder_blocks_product_search_prefix . '__layer{position:absolute;top:50%;right:100%;z-index:1001;margin-right:6px;transform:translateY(-50%);}';
	$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_ready . ':not(.is-open) .' . $uplifters_site_builder_blocks_product_search_prefix . '__layer{display:none;}';
}

// Icon + overlay: the form across the top of the screen, over a dimmed page.
if ( 'icon-overlay' === $uplifters_site_builder_blocks_product_search_mode ) {
	$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_l . '.is-overlay{position:fixed;inset:0;z-index:100000;}';
	$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_l . '.is-overlay[hidden]{display:none;}';
	$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'backdrop{position:absolute;inset:0;background:rgba(17,24,39,.45);}';
	$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_l . '.is-overlay .' . $uplifters_site_builder_blocks_product_search_prefix . '__sheet{position:relative;padding:20px clamp(16px,4vw,40px);box-shadow:0 10px 30px rgba(17,24,39,.18);}';
	$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_l . '.is-overlay .' . $uplifters_site_builder_blocks_product_search_prefix . '__form{max-width:960px;margin:0 auto;}';
	$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_l . '.is-overlay .' . $uplifters_site_builder_blocks_product_search_prefix . '__close{display:inline-flex;}';
	$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_l . '.is-overlay .' . $uplifters_site_builder_blocks_product_search_prefix . '__results{right:52px;}';
}

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_product_search_device => $uplifters_site_builder_blocks_product_search_media ) {
	$uplifters_site_builder_blocks_product_search_v      = $uplifters_site_builder_blocks_product_search_values[ $uplifters_site_builder_blocks_product_search_device ];
	$uplifters_site_builder_blocks_product_search_radius = min( $uplifters_site_builder_blocks_product_search_v['field_radius'], (int) floor( $uplifters_site_builder_blocks_product_search_v['field_height'] / 2 ) );
	$uplifters_site_builder_blocks_product_search_round  = 'none' === $uplifters_site_builder_blocks_product_search_button
		? 'border-radius:' . $uplifters_site_builder_blocks_product_search_radius . 'px;'
		: 'border-radius:' . $uplifters_site_builder_blocks_product_search_radius . 'px 0 0 ' . $uplifters_site_builder_blocks_product_search_radius . 'px;';

	$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_media;
	$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_sp . 'toggle{color:' . $uplifters_site_builder_blocks_product_search_v['icon'] . ';}';
	$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_sp . 'toggle svg{width:' . $uplifters_site_builder_blocks_product_search_v['icon_size'] . 'px;height:' . $uplifters_site_builder_blocks_product_search_v['icon_size'] . 'px;}';
	$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_l . '{font-family:' . $uplifters_site_builder_blocks_product_search_v['font'] . ';font-size:' . $uplifters_site_builder_blocks_product_search_v['font_size'] . 'px;}';
	$uplifters_site_builder_blocks_product_search_css .= ( 'icon-overlay' === $uplifters_site_builder_blocks_product_search_mode ? $uplifters_site_builder_blocks_product_search_l . ':not(.is-overlay)' : $uplifters_site_builder_blocks_product_search_l ) . '{width:' . $uplifters_site_builder_blocks_product_search_v['field_width'] . 'px;max-width:100%;}';
	$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'input{height:' . $uplifters_site_builder_blocks_product_search_v['field_height'] . 'px;background-color:' . $uplifters_site_builder_blocks_product_search_v['field_bg'] . ';border-color:' . $uplifters_site_builder_blocks_product_search_v['field_border'] . ';color:' . $uplifters_site_builder_blocks_product_search_v['field_text'] . ';' . $uplifters_site_builder_blocks_product_search_round . '}';
	$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'submit{height:' . $uplifters_site_builder_blocks_product_search_v['field_height'] . 'px;background-color:' . $uplifters_site_builder_blocks_product_search_v['button_bg'] . ';color:' . $uplifters_site_builder_blocks_product_search_v['button_text'] . ';border-radius:0 ' . $uplifters_site_builder_blocks_product_search_radius . 'px ' . $uplifters_site_builder_blocks_product_search_radius . 'px 0;}';
	$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'results{width:' . $uplifters_site_builder_blocks_product_search_v['results_width'] . 'px;max-width:calc(100vw - 32px);background-color:' . $uplifters_site_builder_blocks_product_search_v['results_bg'] . ';color:' . $uplifters_site_builder_blocks_product_search_v['results_text'] . ';box-shadow:' . ( 'none' === $uplifters_site_builder_blocks_product_search_shadow ? '0 0 0 1px rgba(17,24,39,.1)' : $uplifters_site_builder_blocks_product_search_shadow ) . ';}';
	$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'option-price{color:' . $uplifters_site_builder_blocks_product_search_v['results_price'] . ';}';
	$uplifters_site_builder_blocks_product_search_css .= $uplifters_site_builder_blocks_product_search_lp . 'option.is-active,' . $uplifters_site_builder_blocks_product_search_lp . 'option:hover{background-color:' . $uplifters_site_builder_blocks_product_search_v['results_hover'] . ';}';
	$uplifters_site_builder_blocks_product_search_css .= 'icon-overlay' === $uplifters_site_builder_blocks_product_search_mode ? $uplifters_site_builder_blocks_product_search_l . '.is-overlay .' . $uplifters_site_builder_blocks_product_search_prefix . '__sheet{background-color:' . $uplifters_site_builder_blocks_product_search_v['results_bg'] . ';color:' . $uplifters_site_builder_blocks_product_search_v['results_text'] . ';}' : '';
	$uplifters_site_builder_blocks_product_search_css .= '' !== $uplifters_site_builder_blocks_product_search_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_product_search_css );

/*
 * Text view.js needs, translated here. JavaScript only picks singular or
 * plural by count, so languages with more plural forms get the closest of
 * the two.
 */
$uplifters_site_builder_blocks_product_search_labels = array(
	'searching' => __( 'Searching…', 'uplifters-site-builder-blocks' ),
	'empty'     => __( 'No products found.', 'uplifters-site-builder-blocks' ),
	'error'     => __( 'The search did not work. Press Enter to see all results.', 'uplifters-site-builder-blocks' ),
	/* translators: %d: number of products shown. */
	'one'       => __( '%d product found', 'uplifters-site-builder-blocks' ),
	/* translators: %d: number of products shown. */
	'many'      => __( '%d products found', 'uplifters-site-builder-blocks' ),
);

$uplifters_site_builder_blocks_product_search_icon    = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0"></path></svg>';
$uplifters_site_builder_blocks_product_search_form_id = $uplifters_site_builder_blocks_product_search_instance_id . '-form';
$uplifters_site_builder_blocks_product_search_list_id = $uplifters_site_builder_blocks_product_search_instance_id . '-list';
$uplifters_site_builder_blocks_product_search_input   = $uplifters_site_builder_blocks_product_search_instance_id . '-input';
$uplifters_site_builder_blocks_product_search_overlay = 'icon-overlay' === $uplifters_site_builder_blocks_product_search_mode;

$uplifters_site_builder_blocks_product_search_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'                  => $uplifters_site_builder_blocks_product_search_instance_id,
		'class'               => $uplifters_site_builder_blocks_product_search_prefix . ' is-mode-' . $uplifters_site_builder_blocks_product_search_mode,
		'data-mode'           => $uplifters_site_builder_blocks_product_search_mode,
		'data-layer'          => $uplifters_site_builder_blocks_product_search_layer_id,
		'data-search-api'     => $uplifters_site_builder_blocks_product_search_search::route_url(),
		'data-search-in'      => $uplifters_site_builder_blocks_product_search_in,
		'data-min'            => (string) $uplifters_site_builder_blocks_product_search_args['min_chars'],
		'data-max'            => (string) $uplifters_site_builder_blocks_product_search_args['max_results'],
		'data-thumbnail'      => ! empty( $uplifters_site_builder_blocks_product_search_args['thumbnail'] ) ? '1' : '0',
		'data-price'          => ! empty( $uplifters_site_builder_blocks_product_search_args['price'] ) ? '1' : '0',
		'data-labels'         => (string) wp_json_encode( $uplifters_site_builder_blocks_product_search_labels ),
		'data-wp-interactive' => 'uplifters-site-builder-blocks/product-search',
		'data-wp-init'        => 'callbacks.start',
	)
);
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_product_search_wrapper_attributes, array() );
	?>
>
	<?php if ( 'inline' !== $uplifters_site_builder_blocks_product_search_mode ) : ?>
		<button type="button" class="uplifters-site-builder-blocks-product-search__toggle" aria-expanded="false" aria-controls="<?php echo esc_attr( $uplifters_site_builder_blocks_product_search_form_id ); ?>"<?php echo $uplifters_site_builder_blocks_product_search_overlay ? ' aria-haspopup="dialog"' : ''; ?>>
			<?php echo $uplifters_site_builder_blocks_product_search_icon; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed markup. ?>
			<span class="uplifters-site-builder-blocks-product-search__sr"><?php esc_html_e( 'Search products', 'uplifters-site-builder-blocks' ); ?></span>
		</button>
	<?php endif; ?>

	<div class="uplifters-site-builder-blocks-product-search__layer" id="<?php echo esc_attr( $uplifters_site_builder_blocks_product_search_layer_id ); ?>">
		<?php if ( $uplifters_site_builder_blocks_product_search_overlay ) : ?>
			<div class="uplifters-site-builder-blocks-product-search__backdrop" data-close hidden></div>
		<?php endif; ?>
		<div class="uplifters-site-builder-blocks-product-search__sheet">
			<form class="uplifters-site-builder-blocks-product-search__form" id="<?php echo esc_attr( $uplifters_site_builder_blocks_product_search_form_id ); ?>" role="search" method="get" action="<?php echo esc_url( home_url( '/' ) ); ?>">
				<label class="uplifters-site-builder-blocks-product-search__sr" for="<?php echo esc_attr( $uplifters_site_builder_blocks_product_search_input ); ?>"><?php esc_html_e( 'Search products', 'uplifters-site-builder-blocks' ); ?></label>
				<input
					class="uplifters-site-builder-blocks-product-search__input"
					id="<?php echo esc_attr( $uplifters_site_builder_blocks_product_search_input ); ?>"
					type="search"
					name="s"
					value="<?php echo esc_attr( is_search() ? get_search_query() : '' ); ?>"
					placeholder="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_product_search_args['placeholder'] ); ?>"
					autocomplete="off"
					role="combobox"
					aria-autocomplete="list"
					aria-expanded="false"
					aria-controls="<?php echo esc_attr( $uplifters_site_builder_blocks_product_search_list_id ); ?>"
				/>
				<input type="hidden" name="post_type" value="product" />
				<input type="hidden" name="<?php echo esc_attr( $uplifters_site_builder_blocks_product_search_search::PARAM ); ?>" value="<?php echo esc_attr( $uplifters_site_builder_blocks_product_search_in ); ?>" />
				<?php if ( 'none' !== $uplifters_site_builder_blocks_product_search_button ) : ?>
					<button type="submit" class="uplifters-site-builder-blocks-product-search__submit"<?php echo 'icon' === $uplifters_site_builder_blocks_product_search_button ? ' aria-label="' . esc_attr__( 'Search', 'uplifters-site-builder-blocks' ) . '"' : ''; ?>>
						<?php
						if ( 'icon' === $uplifters_site_builder_blocks_product_search_button ) {
							echo $uplifters_site_builder_blocks_product_search_icon; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed markup.
						} else {
							esc_html_e( 'Search', 'uplifters-site-builder-blocks' );
						}
						?>
					</button>
				<?php endif; ?>
				<?php if ( $uplifters_site_builder_blocks_product_search_overlay ) : ?>
					<button type="button" class="uplifters-site-builder-blocks-product-search__close" data-close aria-label="<?php esc_attr_e( 'Close search', 'uplifters-site-builder-blocks' ); ?>">
						<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z"></path></svg>
					</button>
				<?php endif; ?>
				<div class="uplifters-site-builder-blocks-product-search__results" hidden>
					<ul class="uplifters-site-builder-blocks-product-search__list" id="<?php echo esc_attr( $uplifters_site_builder_blocks_product_search_list_id ); ?>" role="listbox" aria-label="<?php esc_attr_e( 'Products', 'uplifters-site-builder-blocks' ); ?>"></ul>
					<p class="uplifters-site-builder-blocks-product-search__status" hidden></p>
					<a class="uplifters-site-builder-blocks-product-search__all" href="#" hidden><?php esc_html_e( 'View all results', 'uplifters-site-builder-blocks' ); ?></a>
				</div>
				<p class="uplifters-site-builder-blocks-product-search__sr uplifters-site-builder-blocks-product-search__live" aria-live="polite"></p>
			</form>
		</div>
	</div>
</div>
