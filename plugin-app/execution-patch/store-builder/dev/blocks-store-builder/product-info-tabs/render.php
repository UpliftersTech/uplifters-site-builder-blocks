<?php
/**
 * Server-side render callback for the Product Info Tabs block.
 *
 * The tabs are WooCommerce's own (Description, Additional information,
 * Reviews and any tab another plugin adds), then the Product FAQ and Shipping
 * & Returns when they have something for this product (ProductInfoTabs). The
 * block's Tabs setting hides, renames and reorders them.
 *
 * The markup is an accordion of native <details>/<summary>, so with no
 * script every panel opens with a click, Enter or Space. The block's
 * Interactivity module (view.js) turns it
 * into ARIA tabs (a tablist printed here, hidden until then): arrow keys move
 * between the tabs and one panel shows at a time. Layout decides when: Tabs
 * always, Accordion never, Tabs → Accordion from the breakpoint width up.
 *
 * The product is the one the block is placed with (ProductContext): the
 * single product template, or an item of a Product Collection / Query Loop.
 * Reviews only fill in on the product's own page, as in WooCommerce.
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

if ( ! function_exists( 'wc_get_product' ) ) {
	return;
}

$uplifters_site_builder_blocks_product_info_tabs_helper = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductInfoTabs::class;

// A product description that holds this block would render it again inside
// its own Description tab.
if ( $uplifters_site_builder_blocks_product_info_tabs_helper::is_collecting() ) {
	return;
}

$uplifters_site_builder_blocks_product_info_tabs_product = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductContext::product( $block );

if ( ! $uplifters_site_builder_blocks_product_info_tabs_product ) {
	return;
}

$uplifters_site_builder_blocks_product_info_tabs_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_product_info_tabs_prefix = 'uplifters-site-builder-blocks-product-info-tabs';

$uplifters_site_builder_blocks_product_info_tabs_panels = $uplifters_site_builder_blocks_product_info_tabs_helper::arrange(
	$uplifters_site_builder_blocks_product_info_tabs_helper::collect( $uplifters_site_builder_blocks_product_info_tabs_product ),
	$uplifters_site_builder_blocks_product_info_tabs_helper::settings( $attributes['tabs'] ?? array() ),
	$uplifters_site_builder_blocks_product_info_tabs_product
);

if ( ! $uplifters_site_builder_blocks_product_info_tabs_panels ) {
	return;
}

/*
 * Settings.
 */
$uplifters_site_builder_blocks_product_info_tabs_layout     = $uplifters_site_builder_blocks_product_info_tabs_util::choice( $attributes['layout'] ?? 'tabs-accordion', array( 'tabs', 'accordion', 'tabs-accordion' ), 'tabs-accordion' );
$uplifters_site_builder_blocks_product_info_tabs_breakpoint = $uplifters_site_builder_blocks_product_info_tabs_util::number( $attributes['breakpoint'] ?? 768, 768, 320, 2000 );
$uplifters_site_builder_blocks_product_info_tabs_first_open = ! isset( $attributes['firstOpen'] ) || (bool) $attributes['firstOpen'];
$uplifters_site_builder_blocks_product_info_tabs_style      = $uplifters_site_builder_blocks_product_info_tabs_util::choice( $attributes['tabStyle'] ?? 'underline', array( 'underline', 'pills', 'boxed' ), 'underline' );
$uplifters_site_builder_blocks_product_info_tabs_icon       = $uplifters_site_builder_blocks_product_info_tabs_util::choice( $attributes['accordionIcon'] ?? 'chevron', array( 'chevron', 'plus' ), 'chevron' );

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_product_info_tabs_values   = array();
$uplifters_site_builder_blocks_product_info_tabs_previous = array(
	'title_size'    => 16,
	'title_weight'  => '600',
	'content_size'  => 16,
	'title_color'   => '#6b7280',
	'active_color'  => '#111827',
	'accent'        => '#111827',
	'accent_text'   => '#ffffff',
	'tab_bg'        => '#f3f4f6',
	'panel_bg'      => '#ffffff',
	'content_color' => '#374151',
	'border'        => 1,
	'border_color'  => '#e5e7eb',
	'radius'        => 10,
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_product_info_tabs_device ) {
	$uplifters_site_builder_blocks_product_info_tabs_fallback = $uplifters_site_builder_blocks_product_info_tabs_previous;

	$uplifters_site_builder_blocks_product_info_tabs_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_product_info_tabs_util, $uplifters_site_builder_blocks_product_info_tabs_device, $uplifters_site_builder_blocks_product_info_tabs_fallback ) {
		return $uplifters_site_builder_blocks_product_info_tabs_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_product_info_tabs_device, $uplifters_site_builder_blocks_product_info_tabs_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_product_info_tabs_number = static function ( string $attribute_name, string $key, int $minimum, int $maximum ) use ( $uplifters_site_builder_blocks_product_info_tabs_get, $uplifters_site_builder_blocks_product_info_tabs_util, $uplifters_site_builder_blocks_product_info_tabs_fallback ): int {
		return $uplifters_site_builder_blocks_product_info_tabs_util::number( $uplifters_site_builder_blocks_product_info_tabs_get( $attribute_name, $key ), $uplifters_site_builder_blocks_product_info_tabs_fallback[ $key ], $minimum, $maximum );
	};

	$uplifters_site_builder_blocks_product_info_tabs_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_product_info_tabs_get, $uplifters_site_builder_blocks_product_info_tabs_util, $uplifters_site_builder_blocks_product_info_tabs_fallback ): string {
		return $uplifters_site_builder_blocks_product_info_tabs_util::color( $uplifters_site_builder_blocks_product_info_tabs_get( $attribute_name, $key ), $uplifters_site_builder_blocks_product_info_tabs_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_product_info_tabs_values[ $uplifters_site_builder_blocks_product_info_tabs_device ] = array(
		'title_font'    => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_product_info_tabs_util::responsive_value( $attributes, 'titleFontFamily', $uplifters_site_builder_blocks_product_info_tabs_device, 'inherit' )
		) ?: 'inherit',
		'title_size'    => $uplifters_site_builder_blocks_product_info_tabs_number( 'titleFontSize', 'title_size', 10, 32 ),
		'title_weight'  => $uplifters_site_builder_blocks_product_info_tabs_util::choice( (string) $uplifters_site_builder_blocks_product_info_tabs_get( 'titleFontWeight', 'title_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_product_info_tabs_fallback['title_weight'] ),
		'content_size'  => $uplifters_site_builder_blocks_product_info_tabs_number( 'contentFontSize', 'content_size', 10, 28 ),
		'title_color'   => $uplifters_site_builder_blocks_product_info_tabs_color( 'titleColor', 'title_color' ),
		'active_color'  => $uplifters_site_builder_blocks_product_info_tabs_color( 'activeTitleColor', 'active_color' ),
		'accent'        => $uplifters_site_builder_blocks_product_info_tabs_color( 'accentColor', 'accent' ),
		'accent_text'   => $uplifters_site_builder_blocks_product_info_tabs_color( 'accentTextColor', 'accent_text' ),
		'tab_bg'        => $uplifters_site_builder_blocks_product_info_tabs_color( 'tabBgColor', 'tab_bg' ),
		'panel_bg'      => $uplifters_site_builder_blocks_product_info_tabs_color( 'panelBgColor', 'panel_bg' ),
		'content_color' => $uplifters_site_builder_blocks_product_info_tabs_color( 'contentColor', 'content_color' ),
		'border'        => $uplifters_site_builder_blocks_product_info_tabs_number( 'borderWidth', 'border', 0, 6 ),
		'border_color'  => $uplifters_site_builder_blocks_product_info_tabs_color( 'borderColor', 'border_color' ),
		'radius'        => $uplifters_site_builder_blocks_product_info_tabs_number( 'radius', 'radius', 0, 40 ),
	);

	$uplifters_site_builder_blocks_product_info_tabs_previous = $uplifters_site_builder_blocks_product_info_tabs_values[ $uplifters_site_builder_blocks_product_info_tabs_device ];
}

/*
 * CSS. The accordion is the base; .is-tabs (set by view.js) lays the same
 * markup out as tabs.
 */
$uplifters_site_builder_blocks_product_info_tabs_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-product-info-tabs-' );
$uplifters_site_builder_blocks_product_info_tabs_s           = '#' . $uplifters_site_builder_blocks_product_info_tabs_instance_id;
$uplifters_site_builder_blocks_product_info_tabs_p           = $uplifters_site_builder_blocks_product_info_tabs_s . ' .' . $uplifters_site_builder_blocks_product_info_tabs_prefix . '__';
$uplifters_site_builder_blocks_product_info_tabs_t           = $uplifters_site_builder_blocks_product_info_tabs_s . '.is-tabs .' . $uplifters_site_builder_blocks_product_info_tabs_prefix . '__';
$uplifters_site_builder_blocks_product_info_tabs_a           = $uplifters_site_builder_blocks_product_info_tabs_s . ':not(.is-tabs) .' . $uplifters_site_builder_blocks_product_info_tabs_prefix . '__';
$uplifters_site_builder_blocks_product_info_tabs_selected    = $uplifters_site_builder_blocks_product_info_tabs_t . 'tab[aria-selected="true"]';
$uplifters_site_builder_blocks_product_info_tabs_table       = $uplifters_site_builder_blocks_product_info_tabs_p . 'panel table.woocommerce-product-attributes';
$uplifters_site_builder_blocks_product_info_tabs_cells       = $uplifters_site_builder_blocks_product_info_tabs_table . ' th,' . $uplifters_site_builder_blocks_product_info_tabs_table . ' td';

$uplifters_site_builder_blocks_product_info_tabs_css  = $uplifters_site_builder_blocks_product_info_tabs_s . ',' . $uplifters_site_builder_blocks_product_info_tabs_s . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_p . 'tabs[hidden]{display:none;}';
$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_p . 'item{margin:0;padding:0;}';
$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_p . 'title{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0;line-height:1.35;list-style:none;cursor:pointer;}';
$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_p . 'title::-webkit-details-marker{display:none;}';
$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_p . 'title::marker{content:"";}';
$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_p . 'title:focus-visible,' . $uplifters_site_builder_blocks_product_info_tabs_p . 'tab:focus-visible{outline:2px solid currentColor;outline-offset:2px;}';
$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_p . 'icon{position:relative;display:inline-flex;flex:0 0 auto;align-items:center;justify-content:center;width:16px;height:16px;transition:transform .25s ease;}';
$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_p . 'icon svg{display:block;width:14px;height:14px;fill:currentColor;}';

if ( 'plus' === $uplifters_site_builder_blocks_product_info_tabs_icon ) {
	// A plus whose upright bar turns flat when open, leaving a minus.
	$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_p . 'icon::before,' . $uplifters_site_builder_blocks_product_info_tabs_p . 'icon::after{content:"";position:absolute;top:50%;left:50%;width:14px;height:2px;margin:-1px 0 0 -7px;border-radius:1px;background:currentColor;transition:transform .25s ease;}';
	$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_p . 'icon::after{transform:rotate(90deg);}';
	$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_p . 'item[open]>.' . $uplifters_site_builder_blocks_product_info_tabs_prefix . '__title .' . $uplifters_site_builder_blocks_product_info_tabs_prefix . '__icon::after{transform:rotate(0deg);}';
} else {
	$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_p . 'item[open]>.' . $uplifters_site_builder_blocks_product_info_tabs_prefix . '__title .' . $uplifters_site_builder_blocks_product_info_tabs_prefix . '__icon{transform:rotate(180deg);}';
}

$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_p . 'panel{line-height:1.7;overflow-wrap:break-word;}';
$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_p . 'panel>:first-child{margin-top:0;}';
$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_p . 'panel>:last-child{margin-bottom:0;}';
$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_table . '{width:100%;margin:0;border:0;border-collapse:collapse;}';
$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_cells . '{padding:12px 16px 12px 0;border:0;border-bottom-width:1px;border-bottom-style:solid;background:none;text-align:left;vertical-align:top;}';
$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_table . ' th{width:30%;font-weight:600;}';
$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_table . ' td p{margin:0;}';
$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_p . 'panel ol.commentlist{margin:0 0 24px;padding:0;list-style:none;}';

// Accordion.
$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_a . 'group{display:flex;flex-direction:column;gap:12px;}';
$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_a . 'item{border-style:solid;overflow:hidden;}';
$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_a . 'title{padding:14px 20px;}';
$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_a . 'panel{padding:0 20px 20px;}';

// Tabs: the tablist above, only the selected tab's <details> showing, open.
$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_t . 'tabs{display:flex;flex-wrap:wrap;align-items:flex-end;gap:' . ( 'underline' === $uplifters_site_builder_blocks_product_info_tabs_style ? '0 28px' : '8px' ) . ';margin:0;}';
$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_t . 'tab{margin:0;border:0;background:none;box-shadow:none;font:inherit;line-height:1.35;white-space:nowrap;cursor:pointer;}';
$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_t . 'title{display:none;}';
$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_t . 'item:not([open]){display:none;}';

switch ( $uplifters_site_builder_blocks_product_info_tabs_style ) {
	case 'boxed':
		// Tabs sit on the panel's top edge; the selected one joins the panel.
		$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_t . 'tab{position:relative;padding:12px 20px;border-style:solid;border-bottom-width:0 !important;}';
		$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_selected . '{z-index:1;}';
		$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_t . 'item{border-style:solid;}';
		$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_t . 'panel{padding:24px;}';
		break;
	case 'pills':
		$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_t . 'tab{padding:10px 20px;border-radius:999px;}';
		$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_t . 'panel{padding:24px 0 0;}';
		break;
	default:
		// A line under the row of tabs; the selected tab's underline sits on it.
		$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_t . 'tabs{border-bottom-style:solid;}';
		$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_t . 'tab{position:relative;padding:14px 2px;border-bottom:2px solid transparent;}';
		$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_t . 'panel{padding:24px 0 0;}';
}


foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_product_info_tabs_device => $uplifters_site_builder_blocks_product_info_tabs_media ) {
	$uplifters_site_builder_blocks_product_info_tabs_v    = $uplifters_site_builder_blocks_product_info_tabs_values[ $uplifters_site_builder_blocks_product_info_tabs_device ];
	$uplifters_site_builder_blocks_product_info_tabs_line = $uplifters_site_builder_blocks_product_info_tabs_v['border'] . 'px solid ' . $uplifters_site_builder_blocks_product_info_tabs_v['border_color'];
	$uplifters_site_builder_blocks_product_info_tabs_font = 'color:' . $uplifters_site_builder_blocks_product_info_tabs_v['title_color'] . ';font-size:' . $uplifters_site_builder_blocks_product_info_tabs_v['title_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_product_info_tabs_v['title_weight'] . ';font-family:' . $uplifters_site_builder_blocks_product_info_tabs_v['title_font'] . ';';

	$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_media;
	$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_p . 'title,' . $uplifters_site_builder_blocks_product_info_tabs_p . 'tab{' . $uplifters_site_builder_blocks_product_info_tabs_font . '}';
	$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_p . 'title:hover,' . $uplifters_site_builder_blocks_product_info_tabs_p . 'item[open]>.' . $uplifters_site_builder_blocks_product_info_tabs_prefix . '__title,' . $uplifters_site_builder_blocks_product_info_tabs_p . 'tab:hover,' . $uplifters_site_builder_blocks_product_info_tabs_selected . '{color:' . $uplifters_site_builder_blocks_product_info_tabs_v['active_color'] . ';}';
	$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_p . 'panel{color:' . $uplifters_site_builder_blocks_product_info_tabs_v['content_color'] . ';font-size:' . $uplifters_site_builder_blocks_product_info_tabs_v['content_size'] . 'px;}';
	$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_cells . '{border-bottom-color:' . $uplifters_site_builder_blocks_product_info_tabs_v['border_color'] . ';}';

	// Accordion items.
	$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_a . 'item{border-width:' . $uplifters_site_builder_blocks_product_info_tabs_v['border'] . 'px;border-color:' . $uplifters_site_builder_blocks_product_info_tabs_v['border_color'] . ';border-radius:' . $uplifters_site_builder_blocks_product_info_tabs_v['radius'] . 'px;background-color:' . $uplifters_site_builder_blocks_product_info_tabs_v['panel_bg'] . ';}';

	switch ( $uplifters_site_builder_blocks_product_info_tabs_style ) {
		case 'boxed':
			$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_t . 'tab{margin-bottom:-' . $uplifters_site_builder_blocks_product_info_tabs_v['border'] . 'px;border-width:' . $uplifters_site_builder_blocks_product_info_tabs_v['border'] . 'px;border-color:' . $uplifters_site_builder_blocks_product_info_tabs_v['border_color'] . ';border-radius:' . $uplifters_site_builder_blocks_product_info_tabs_v['radius'] . 'px ' . $uplifters_site_builder_blocks_product_info_tabs_v['radius'] . 'px 0 0;background-color:' . $uplifters_site_builder_blocks_product_info_tabs_v['tab_bg'] . ';}';
			$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_selected . '{padding-bottom:' . ( 12 + $uplifters_site_builder_blocks_product_info_tabs_v['border'] ) . 'px;background-color:' . $uplifters_site_builder_blocks_product_info_tabs_v['panel_bg'] . ';}';
			$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_t . 'item{border:' . $uplifters_site_builder_blocks_product_info_tabs_line . ';border-radius:0 ' . $uplifters_site_builder_blocks_product_info_tabs_v['radius'] . 'px ' . $uplifters_site_builder_blocks_product_info_tabs_v['radius'] . 'px ' . $uplifters_site_builder_blocks_product_info_tabs_v['radius'] . 'px;background-color:' . $uplifters_site_builder_blocks_product_info_tabs_v['panel_bg'] . ';}';
			break;
		case 'pills':
			$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_t . 'tab{background-color:' . $uplifters_site_builder_blocks_product_info_tabs_v['tab_bg'] . ';}';
			$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_selected . ',' . $uplifters_site_builder_blocks_product_info_tabs_selected . ':hover{background-color:' . $uplifters_site_builder_blocks_product_info_tabs_v['accent'] . ';color:' . $uplifters_site_builder_blocks_product_info_tabs_v['accent_text'] . ';}';
			break;
		default:
			$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_t . 'tabs{border-bottom-width:' . $uplifters_site_builder_blocks_product_info_tabs_v['border'] . 'px;border-bottom-color:' . $uplifters_site_builder_blocks_product_info_tabs_v['border_color'] . ';}';
			$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_t . 'tab{margin-bottom:-' . $uplifters_site_builder_blocks_product_info_tabs_v['border'] . 'px;}';
			$uplifters_site_builder_blocks_product_info_tabs_css .= $uplifters_site_builder_blocks_product_info_tabs_selected . '{border-bottom-color:' . $uplifters_site_builder_blocks_product_info_tabs_v['accent'] . ';}';
	}

	$uplifters_site_builder_blocks_product_info_tabs_css .= '' !== $uplifters_site_builder_blocks_product_info_tabs_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_product_info_tabs_css );

$uplifters_site_builder_blocks_product_info_tabs_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'              => $uplifters_site_builder_blocks_product_info_tabs_instance_id,
		'class'           => $uplifters_site_builder_blocks_product_info_tabs_prefix . ' is-tab-style-' . $uplifters_site_builder_blocks_product_info_tabs_style . ' is-icon-' . $uplifters_site_builder_blocks_product_info_tabs_icon,
		'data-layout'     => $uplifters_site_builder_blocks_product_info_tabs_layout,
		'data-breakpoint' => (string) $uplifters_site_builder_blocks_product_info_tabs_breakpoint,
	) + ( 'accordion' !== $uplifters_site_builder_blocks_product_info_tabs_layout ? array(
		'data-wp-interactive' => 'uplifters-site-builder-blocks/product-info-tabs',
		'data-wp-init'        => 'callbacks.start',
	) : array() )
);
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_product_info_tabs_wrapper_attributes, array() );
	?>
>
	<?php if ( 'accordion' !== $uplifters_site_builder_blocks_product_info_tabs_layout ) : ?>
		<div class="uplifters-site-builder-blocks-product-info-tabs__tabs" role="tablist" aria-label="<?php esc_attr_e( 'Product information', 'uplifters-site-builder-blocks' ); ?>" data-wp-on--click="actions.select" data-wp-on--keydown="actions.key" hidden>
			<?php foreach ( $uplifters_site_builder_blocks_product_info_tabs_panels as $uplifters_site_builder_blocks_product_info_tabs_index => $uplifters_site_builder_blocks_product_info_tabs_panel_data ) : ?>
				<button
					type="button"
					role="tab"
					class="uplifters-site-builder-blocks-product-info-tabs__tab"
					id="<?php echo esc_attr( $uplifters_site_builder_blocks_product_info_tabs_instance_id . '-tab-' . $uplifters_site_builder_blocks_product_info_tabs_index ); ?>"
					aria-controls="<?php echo esc_attr( $uplifters_site_builder_blocks_product_info_tabs_instance_id . '-panel-' . $uplifters_site_builder_blocks_product_info_tabs_index ); ?>"
					aria-selected="false"
					tabindex="-1"
				><?php echo wp_kses_post( $uplifters_site_builder_blocks_product_info_tabs_panel_data['title'] ); ?></button>
			<?php endforeach; ?>
		</div>
	<?php endif; ?>

	<div class="uplifters-site-builder-blocks-product-info-tabs__group">
		<?php foreach ( $uplifters_site_builder_blocks_product_info_tabs_panels as $uplifters_site_builder_blocks_product_info_tabs_index => $uplifters_site_builder_blocks_product_info_tabs_panel_data ) : ?>
			<details
				class="uplifters-site-builder-blocks-product-info-tabs__item is-<?php echo esc_attr( sanitize_html_class( $uplifters_site_builder_blocks_product_info_tabs_panel_data['key'] ) ); ?>"
				<?php echo 0 === $uplifters_site_builder_blocks_product_info_tabs_index && $uplifters_site_builder_blocks_product_info_tabs_first_open ? 'open' : ''; ?>
			>
				<summary class="uplifters-site-builder-blocks-product-info-tabs__title">
					<span class="uplifters-site-builder-blocks-product-info-tabs__label"><?php echo wp_kses_post( $uplifters_site_builder_blocks_product_info_tabs_panel_data['title'] ); ?></span>
					<span class="uplifters-site-builder-blocks-product-info-tabs__icon" aria-hidden="true">
						<?php if ( 'chevron' === $uplifters_site_builder_blocks_product_info_tabs_icon ) : ?>
							<svg viewBox="0 0 16 16" focusable="false"><path fill-rule="evenodd" d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708"></path></svg>
						<?php endif; ?>
					</span>
				</summary>

				<div class="uplifters-site-builder-blocks-product-info-tabs__panel" id="<?php echo esc_attr( $uplifters_site_builder_blocks_product_info_tabs_instance_id . '-panel-' . $uplifters_site_builder_blocks_product_info_tabs_index ); ?>">
					<?php
					// WooCommerce's own tab output and the store module's blocks, escaped by
					// their templates, callbacks and render.php.
					echo $uplifters_site_builder_blocks_product_info_tabs_panel_data['html']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
					?>
				</div>
			</details>
		<?php endforeach; ?>
	</div>
</div>
