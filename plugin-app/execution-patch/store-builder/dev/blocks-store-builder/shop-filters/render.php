<?php
/**
 * Server-side render callback for the Shop Filters block.
 *
 * Filters for the shop, a product archive or product search, in the order
 * the block lists them: categories, price, product attributes, rating, in
 * stock and on sale. They apply through the URL parameters WooCommerce's
 * own shop query understands (ShopFilters), so every filtered page is a link
 * that can be shared and reloaded, and the Product Catalog that shows the
 * archive's products, Sort Products, Results Summary and Selected Filters all
 * follow it.
 *
 * It is a GET form that works without JavaScript (its Apply button reloads
 * the page). view.js builds WooCommerce's clean addresses, applies a change
 * at once when the block says so, and on phones turns the filters into a
 * drawer behind a Filters button, with an Apply button, keeping focus inside
 * while it is open and returning it after. Only on the shop, product archives
 * and product search; elsewhere the block renders nothing.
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

if ( ! function_exists( 'wc_get_product' ) || ! \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductArchiveQuery::is_archive() ) {
	return;
}

$uplifters_site_builder_blocks_shop_filters_util    = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_shop_filters_filters = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\FilterEnhance\ShopFilters::class;
$uplifters_site_builder_blocks_shop_filters_prefix  = 'uplifters-site-builder-blocks-shop-filters';

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_shop_filters_args = (array) apply_filters(
	'uplifters_site_builder_blocks_shop_filters_render_args',
	array(
		'filters'     => isset( $attributes['filters'] ) && is_array( $attributes['filters'] ) ? $attributes['filters'] : array(),
		'apply'       => $uplifters_site_builder_blocks_shop_filters_util::choice( $attributes['applyMode'] ?? 'change', array( 'change', 'button' ), 'change' ),
		'drawer_text' => '' !== trim( (string) ( $attributes['drawerText'] ?? '' ) ) ? trim( (string) $attributes['drawerText'] ) : __( 'Filters', 'uplifters-site-builder-blocks' ),
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_shop_filters_params     = $uplifters_site_builder_blocks_shop_filters_filters::params();
$uplifters_site_builder_blocks_shop_filters_attributes = $uplifters_site_builder_blocks_shop_filters_filters::attributes();
$uplifters_site_builder_blocks_shop_filters_displays   = array( 'list', 'chips', 'dropdown' );

/*
 * The groups to draw, in order. "attributes" stands for every product
 * attribute not listed on its own.
 */
$uplifters_site_builder_blocks_shop_filters_listed = array();

foreach ( $uplifters_site_builder_blocks_shop_filters_args['filters'] as $uplifters_site_builder_blocks_shop_filters_filter ) {
	if ( is_array( $uplifters_site_builder_blocks_shop_filters_filter ) && 'attribute' === ( $uplifters_site_builder_blocks_shop_filters_filter['type'] ?? '' ) ) {
		$uplifters_site_builder_blocks_shop_filters_listed[] = (string) ( $uplifters_site_builder_blocks_shop_filters_filter['attribute'] ?? '' );
	}
}

$uplifters_site_builder_blocks_shop_filters_groups = array();
$uplifters_site_builder_blocks_shop_filters_seen   = array();

foreach ( $uplifters_site_builder_blocks_shop_filters_args['filters'] as $uplifters_site_builder_blocks_shop_filters_filter ) {
	if ( ! is_array( $uplifters_site_builder_blocks_shop_filters_filter ) ) {
		continue;
	}

	$uplifters_site_builder_blocks_shop_filters_type    = (string) ( $uplifters_site_builder_blocks_shop_filters_filter['type'] ?? '' );
	$uplifters_site_builder_blocks_shop_filters_label   = trim( (string) ( $uplifters_site_builder_blocks_shop_filters_filter['label'] ?? '' ) );
	$uplifters_site_builder_blocks_shop_filters_display = $uplifters_site_builder_blocks_shop_filters_util::choice( $uplifters_site_builder_blocks_shop_filters_filter['display'] ?? 'list', $uplifters_site_builder_blocks_shop_filters_displays, 'list' );

	if ( in_array( $uplifters_site_builder_blocks_shop_filters_type, array( 'attributes', 'attribute' ), true ) ) {
		$uplifters_site_builder_blocks_shop_filters_slugs = 'attribute' === $uplifters_site_builder_blocks_shop_filters_type
			? array( (string) ( $uplifters_site_builder_blocks_shop_filters_filter['attribute'] ?? '' ) )
			: array_diff( array_keys( $uplifters_site_builder_blocks_shop_filters_attributes ), $uplifters_site_builder_blocks_shop_filters_listed );

		foreach ( $uplifters_site_builder_blocks_shop_filters_slugs as $uplifters_site_builder_blocks_shop_filters_slug ) {
			if ( ! isset( $uplifters_site_builder_blocks_shop_filters_attributes[ $uplifters_site_builder_blocks_shop_filters_slug ] ) || isset( $uplifters_site_builder_blocks_shop_filters_seen[ 'attribute:' . $uplifters_site_builder_blocks_shop_filters_slug ] ) ) {
				continue;
			}

			$uplifters_site_builder_blocks_shop_filters_terms = $uplifters_site_builder_blocks_shop_filters_filters::attribute_terms( $uplifters_site_builder_blocks_shop_filters_slug );

			if ( ! $uplifters_site_builder_blocks_shop_filters_terms ) {
				continue;
			}

			$uplifters_site_builder_blocks_shop_filters_seen[ 'attribute:' . $uplifters_site_builder_blocks_shop_filters_slug ] = true;
			$uplifters_site_builder_blocks_shop_filters_groups[] = array(
				'type'      => 'attribute',
				'attribute' => $uplifters_site_builder_blocks_shop_filters_slug,
				'label'     => 'attribute' === $uplifters_site_builder_blocks_shop_filters_type && '' !== $uplifters_site_builder_blocks_shop_filters_label ? $uplifters_site_builder_blocks_shop_filters_label : $uplifters_site_builder_blocks_shop_filters_attributes[ $uplifters_site_builder_blocks_shop_filters_slug ],
				'display'   => $uplifters_site_builder_blocks_shop_filters_display,
				'terms'     => $uplifters_site_builder_blocks_shop_filters_terms,
				'chosen'    => array_filter( explode( ',', $uplifters_site_builder_blocks_shop_filters_params[ 'filter_' . $uplifters_site_builder_blocks_shop_filters_slug ] ?? '' ) ),
			);
		}

		continue;
	}

	if ( ! in_array( $uplifters_site_builder_blocks_shop_filters_type, array( 'category', 'price', 'rating', 'stock', 'sale' ), true ) || isset( $uplifters_site_builder_blocks_shop_filters_seen[ $uplifters_site_builder_blocks_shop_filters_type ] ) ) {
		continue;
	}

	$uplifters_site_builder_blocks_shop_filters_seen[ $uplifters_site_builder_blocks_shop_filters_type ] = true;

	$uplifters_site_builder_blocks_shop_filters_group = array(
		'type'    => $uplifters_site_builder_blocks_shop_filters_type,
		'label'   => $uplifters_site_builder_blocks_shop_filters_label,
		'display' => $uplifters_site_builder_blocks_shop_filters_display,
	);

	if ( 'category' === $uplifters_site_builder_blocks_shop_filters_type ) {
		$uplifters_site_builder_blocks_shop_filters_group['categories'] = $uplifters_site_builder_blocks_shop_filters_filters::categories();

		if ( ! $uplifters_site_builder_blocks_shop_filters_group['categories']['items'] && ! $uplifters_site_builder_blocks_shop_filters_group['categories']['parent'] ) {
			continue;
		}
	} elseif ( 'price' === $uplifters_site_builder_blocks_shop_filters_type ) {
		$uplifters_site_builder_blocks_shop_filters_group['bounds'] = $uplifters_site_builder_blocks_shop_filters_filters::price_bounds();

		if ( ! $uplifters_site_builder_blocks_shop_filters_group['bounds'] || $uplifters_site_builder_blocks_shop_filters_group['bounds']['max'] <= $uplifters_site_builder_blocks_shop_filters_group['bounds']['min'] ) {
			continue;
		}
	} elseif ( 'rating' === $uplifters_site_builder_blocks_shop_filters_type && ! wc_review_ratings_enabled() ) {
		continue;
	}

	$uplifters_site_builder_blocks_shop_filters_groups[] = $uplifters_site_builder_blocks_shop_filters_group;
}

if ( ! $uplifters_site_builder_blocks_shop_filters_groups ) {
	return;
}

$uplifters_site_builder_blocks_shop_filters_default_labels = array(
	'category' => __( 'Categories', 'uplifters-site-builder-blocks' ),
	'price'    => __( 'Price', 'uplifters-site-builder-blocks' ),
	'rating'   => __( 'Rating', 'uplifters-site-builder-blocks' ),
	'stock'    => __( 'Availability', 'uplifters-site-builder-blocks' ),
	'sale'     => __( 'Offers', 'uplifters-site-builder-blocks' ),
);

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_shop_filters_values   = array();
$uplifters_site_builder_blocks_shop_filters_previous = array(
	'text'           => '#111827',
	'muted'          => '#6b7280',
	'accent'         => '#111827',
	'divider'        => '#e5e7eb',
	'chip_bg'        => '#ffffff',
	'chip_border'    => '#d1d5db',
	'chip_active'    => '#111827',
	'chip_text'      => '#ffffff',
	'button_bg'      => '#111827',
	'button_text'    => '#ffffff',
	'button_radius'  => 8,
	'drawer_bg'      => '#ffffff',
	'group_gap'      => 24,
	'heading_size'   => 15,
	'heading_weight' => '700',
	'font_size'      => 14,
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_shop_filters_device ) {
	$uplifters_site_builder_blocks_shop_filters_fallback = $uplifters_site_builder_blocks_shop_filters_previous;

	$uplifters_site_builder_blocks_shop_filters_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_shop_filters_util, $uplifters_site_builder_blocks_shop_filters_device, $uplifters_site_builder_blocks_shop_filters_fallback ) {
		return $uplifters_site_builder_blocks_shop_filters_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_shop_filters_device, $uplifters_site_builder_blocks_shop_filters_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_shop_filters_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_shop_filters_util, $uplifters_site_builder_blocks_shop_filters_get, $uplifters_site_builder_blocks_shop_filters_fallback ): string {
		return $uplifters_site_builder_blocks_shop_filters_util::color( $uplifters_site_builder_blocks_shop_filters_get( $attribute_name, $key ), $uplifters_site_builder_blocks_shop_filters_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_shop_filters_values[ $uplifters_site_builder_blocks_shop_filters_device ] = array(
		'text'           => $uplifters_site_builder_blocks_shop_filters_color( 'textColor', 'text' ),
		'muted'          => $uplifters_site_builder_blocks_shop_filters_color( 'mutedColor', 'muted' ),
		'accent'         => $uplifters_site_builder_blocks_shop_filters_color( 'accentColor', 'accent' ),
		'divider'        => $uplifters_site_builder_blocks_shop_filters_color( 'dividerColor', 'divider' ),
		'chip_bg'        => $uplifters_site_builder_blocks_shop_filters_color( 'chipBgColor', 'chip_bg' ),
		'chip_border'    => $uplifters_site_builder_blocks_shop_filters_color( 'chipBorderColor', 'chip_border' ),
		'chip_active'    => $uplifters_site_builder_blocks_shop_filters_color( 'chipActiveBgColor', 'chip_active' ),
		'chip_text'      => $uplifters_site_builder_blocks_shop_filters_color( 'chipActiveTextColor', 'chip_text' ),
		'button_bg'      => $uplifters_site_builder_blocks_shop_filters_color( 'buttonBgColor', 'button_bg' ),
		'button_text'    => $uplifters_site_builder_blocks_shop_filters_color( 'buttonTextColor', 'button_text' ),
		'button_radius'  => $uplifters_site_builder_blocks_shop_filters_util::number( $uplifters_site_builder_blocks_shop_filters_get( 'buttonRadius', 'button_radius' ), $uplifters_site_builder_blocks_shop_filters_fallback['button_radius'], 0, 999 ),
		'drawer_bg'      => $uplifters_site_builder_blocks_shop_filters_color( 'drawerBgColor', 'drawer_bg' ),
		'group_gap'      => $uplifters_site_builder_blocks_shop_filters_util::number( $uplifters_site_builder_blocks_shop_filters_get( 'groupGap', 'group_gap' ), $uplifters_site_builder_blocks_shop_filters_fallback['group_gap'], 0, 80 ),
		'heading_font'   => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_shop_filters_util::responsive_value( $attributes, 'headingFontFamily', $uplifters_site_builder_blocks_shop_filters_device, 'inherit' )
		) ?: 'inherit',
		'heading_size'   => $uplifters_site_builder_blocks_shop_filters_util::number( $uplifters_site_builder_blocks_shop_filters_get( 'headingFontSize', 'heading_size' ), $uplifters_site_builder_blocks_shop_filters_fallback['heading_size'], 10, 32 ),
		'heading_weight' => $uplifters_site_builder_blocks_shop_filters_util::choice( (string) $uplifters_site_builder_blocks_shop_filters_get( 'headingFontWeight', 'heading_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_shop_filters_fallback['heading_weight'] ),
		'font_size'      => $uplifters_site_builder_blocks_shop_filters_util::number( $uplifters_site_builder_blocks_shop_filters_get( 'fontSize', 'font_size' ), $uplifters_site_builder_blocks_shop_filters_fallback['font_size'], 10, 30 ),
	);

	$uplifters_site_builder_blocks_shop_filters_previous = $uplifters_site_builder_blocks_shop_filters_values[ $uplifters_site_builder_blocks_shop_filters_device ];
}

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_shop_filters_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-shop-filters-' );
$uplifters_site_builder_blocks_shop_filters_s           = '#' . $uplifters_site_builder_blocks_shop_filters_instance_id;
$uplifters_site_builder_blocks_shop_filters_p           = $uplifters_site_builder_blocks_shop_filters_s . ' .' . $uplifters_site_builder_blocks_shop_filters_prefix . '__';
$uplifters_site_builder_blocks_shop_filters_r           = $uplifters_site_builder_blocks_shop_filters_s . '.is-ready .' . $uplifters_site_builder_blocks_shop_filters_prefix . '__';

$uplifters_site_builder_blocks_shop_filters_css  = $uplifters_site_builder_blocks_shop_filters_s . ',' . $uplifters_site_builder_blocks_shop_filters_s . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_s . ' [hidden]{display:none !important;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'open{display:none;align-items:center;gap:8px;min-height:44px;margin:0;padding:0 18px;border:1px solid;font:inherit;font-weight:600;cursor:pointer;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'open svg{width:16px;height:16px;fill:currentColor;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'head{display:none;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;border-bottom:1px solid;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'title{margin:0;font-size:18px;font-weight:700;line-height:1.3;color:inherit;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'close{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;margin:0;padding:0;border:0;border-radius:50%;background:transparent;color:inherit;cursor:pointer;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'close svg{width:20px;height:20px;fill:currentColor;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'form{display:flex;flex-direction:column;margin:0;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'group{margin:0;padding:0 0 0;border:0;min-width:0;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'group+.' . $uplifters_site_builder_blocks_shop_filters_prefix . '__group{border-top:1px solid;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'heading{display:block;float:none;width:100%;margin:0 0 10px;padding:0;line-height:1.3;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'options{display:flex;flex-direction:column;gap:8px;margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'options li{margin:0;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'options.is-chips{flex-direction:row;flex-wrap:wrap;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'option{display:flex;align-items:center;gap:8px;line-height:1.35;cursor:pointer;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'option input{flex:none;width:18px;height:18px;margin:0;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'options.is-chips .' . $uplifters_site_builder_blocks_shop_filters_prefix . '__option{position:relative;padding:6px 12px;border:1px solid;border-radius:999px;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'options.is-chips input{position:absolute;opacity:0;pointer-events:none;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'options.is-chips .' . $uplifters_site_builder_blocks_shop_filters_prefix . '__option:focus-within{outline:2px solid currentColor;outline-offset:2px;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'link{color:inherit;text-decoration:none;line-height:1.35;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'link:hover,' . $uplifters_site_builder_blocks_shop_filters_p . 'link[aria-current="page"]{text-decoration:underline;text-underline-offset:3px;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'options.is-chips .' . $uplifters_site_builder_blocks_shop_filters_prefix . '__link{display:inline-flex;padding:6px 12px;border:1px solid;border-radius:999px;text-decoration:none;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'up{font-weight:600;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'select,' . $uplifters_site_builder_blocks_shop_filters_p . 'number{width:100%;min-height:40px;margin:0;padding:6px 10px;border:1px solid;border-radius:8px;background:#ffffff;color:#111827;font:inherit;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'prices{display:grid;grid-template-columns:1fr auto 1fr;align-items:end;gap:8px;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'prices label{display:block;margin:0 0 4px;font-size:12px;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'dash{padding-bottom:10px;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'slider{position:relative;height:24px;margin:4px 0 12px;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'slider::before{content:"";position:absolute;top:50%;left:0;right:0;height:4px;border-radius:999px;background:currentColor;opacity:.18;transform:translateY(-50%);}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'range{position:absolute;inset:0;width:100%;margin:0;background:transparent;pointer-events:none;-webkit-appearance:none;appearance:none;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'range::-webkit-slider-thumb{width:18px;height:18px;border:2px solid #ffffff;border-radius:50%;background:currentColor;box-shadow:0 1px 4px rgba(0,0,0,.3);pointer-events:auto;cursor:pointer;-webkit-appearance:none;appearance:none;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'range::-moz-range-thumb{width:18px;height:18px;border:2px solid #ffffff;border-radius:50%;background:currentColor;box-shadow:0 1px 4px rgba(0,0,0,.3);pointer-events:auto;cursor:pointer;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'range:focus-visible{outline:none;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'range:focus-visible::-webkit-slider-thumb{outline:2px solid currentColor;outline-offset:2px;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'stars{color:#f59e0b;letter-spacing:1px;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'actions{display:flex;flex-wrap:wrap;align-items:center;gap:12px;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'apply{display:inline-flex;align-items:center;justify-content:center;min-height:44px;margin:0;padding:0 20px;border:0;font:inherit;font-weight:700;cursor:pointer;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'clear{color:inherit;font-weight:600;text-decoration:underline;text-underline-offset:2px;}';

// Applied as soon as something changes: no Apply button on wide screens.
if ( 'change' === $uplifters_site_builder_blocks_shop_filters_args['apply'] ) {
	$uplifters_site_builder_blocks_shop_filters_css .= '@media(min-width:768px){' . $uplifters_site_builder_blocks_shop_filters_r . 'apply{display:none;}}';
}

// Phones: a Filters button opens the filters in a drawer.
$uplifters_site_builder_blocks_shop_filters_css .= '@media(max-width:767px){';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_r . 'open{display:inline-flex;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_r . 'panel{position:fixed;inset:0;z-index:99990;display:none;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_s . '.is-open .' . $uplifters_site_builder_blocks_shop_filters_prefix . '__panel{display:block;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_r . 'overlay{position:absolute;inset:0;background:rgba(17,24,39,.45);}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_r . 'drawer{position:absolute;top:0;bottom:0;left:0;display:flex;flex-direction:column;width:min(400px,92vw);box-shadow:12px 0 32px rgba(17,24,39,.18);}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_r . 'head{display:flex;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_r . 'form{flex:1 1 auto;overflow-y:auto;padding:16px 20px;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_r . 'actions{position:sticky;bottom:-16px;margin:0 -20px -16px;padding:12px 20px;border-top:1px solid;background:inherit;}';
$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_r . 'apply{flex:1 1 auto;}';
$uplifters_site_builder_blocks_shop_filters_css .= '}';
$uplifters_site_builder_blocks_shop_filters_css .= 'body.uplifters-site-builder-blocks-shop-filters-is-open{overflow:hidden;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_shop_filters_device => $uplifters_site_builder_blocks_shop_filters_media ) {
	$uplifters_site_builder_blocks_shop_filters_v = $uplifters_site_builder_blocks_shop_filters_values[ $uplifters_site_builder_blocks_shop_filters_device ];

	$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_media;
	$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_s . '{color:' . $uplifters_site_builder_blocks_shop_filters_v['text'] . ';font-size:' . $uplifters_site_builder_blocks_shop_filters_v['font_size'] . 'px;}';
	$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'form{gap:' . $uplifters_site_builder_blocks_shop_filters_v['group_gap'] . 'px;}';
	$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'group+.' . $uplifters_site_builder_blocks_shop_filters_prefix . '__group{padding-top:' . $uplifters_site_builder_blocks_shop_filters_v['group_gap'] . 'px;}';
	$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'group+.' . $uplifters_site_builder_blocks_shop_filters_prefix . '__group,' . $uplifters_site_builder_blocks_shop_filters_p . 'head,' . $uplifters_site_builder_blocks_shop_filters_p . 'actions{border-color:' . $uplifters_site_builder_blocks_shop_filters_v['divider'] . ';}';
	$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'heading{font-family:' . $uplifters_site_builder_blocks_shop_filters_v['heading_font'] . ';font-size:' . $uplifters_site_builder_blocks_shop_filters_v['heading_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_shop_filters_v['heading_weight'] . ';color:' . $uplifters_site_builder_blocks_shop_filters_v['text'] . ';}';
	$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'option input{accent-color:' . $uplifters_site_builder_blocks_shop_filters_v['accent'] . ';}';
	$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'slider,' . $uplifters_site_builder_blocks_shop_filters_p . 'range{color:' . $uplifters_site_builder_blocks_shop_filters_v['accent'] . ';}';
	$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'prices label,' . $uplifters_site_builder_blocks_shop_filters_p . 'dash{color:' . $uplifters_site_builder_blocks_shop_filters_v['muted'] . ';}';
	$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'select,' . $uplifters_site_builder_blocks_shop_filters_p . 'number{border-color:' . $uplifters_site_builder_blocks_shop_filters_v['chip_border'] . ';}';
	$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'options.is-chips .' . $uplifters_site_builder_blocks_shop_filters_prefix . '__option,' . $uplifters_site_builder_blocks_shop_filters_p . 'options.is-chips .' . $uplifters_site_builder_blocks_shop_filters_prefix . '__link{background-color:' . $uplifters_site_builder_blocks_shop_filters_v['chip_bg'] . ';border-color:' . $uplifters_site_builder_blocks_shop_filters_v['chip_border'] . ';}';
	$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'options.is-chips .' . $uplifters_site_builder_blocks_shop_filters_prefix . '__option:has(input:checked),' . $uplifters_site_builder_blocks_shop_filters_p . 'options.is-chips .' . $uplifters_site_builder_blocks_shop_filters_prefix . '__link[aria-current="page"]{background-color:' . $uplifters_site_builder_blocks_shop_filters_v['chip_active'] . ';border-color:' . $uplifters_site_builder_blocks_shop_filters_v['chip_active'] . ';color:' . $uplifters_site_builder_blocks_shop_filters_v['chip_text'] . ';}';
	$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'apply{background-color:' . $uplifters_site_builder_blocks_shop_filters_v['button_bg'] . ';color:' . $uplifters_site_builder_blocks_shop_filters_v['button_text'] . ';border-radius:' . $uplifters_site_builder_blocks_shop_filters_v['button_radius'] . 'px;}';
	$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_p . 'open{background-color:transparent;border-color:' . $uplifters_site_builder_blocks_shop_filters_v['chip_border'] . ';color:' . $uplifters_site_builder_blocks_shop_filters_v['text'] . ';border-radius:' . $uplifters_site_builder_blocks_shop_filters_v['button_radius'] . 'px;}';
	$uplifters_site_builder_blocks_shop_filters_css .= $uplifters_site_builder_blocks_shop_filters_r . 'drawer{background-color:' . $uplifters_site_builder_blocks_shop_filters_v['drawer_bg'] . ';}';
	$uplifters_site_builder_blocks_shop_filters_css .= '' !== $uplifters_site_builder_blocks_shop_filters_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_shop_filters_css );

/*
 * The form: the parameters it sets itself, and everything else the page has.
 */
$uplifters_site_builder_blocks_shop_filters_own = array( 'min_price', 'max_price', 'rating_filter', $uplifters_site_builder_blocks_shop_filters_filters::STOCK_PARAM, $uplifters_site_builder_blocks_shop_filters_filters::SALE_PARAM );

foreach ( $uplifters_site_builder_blocks_shop_filters_groups as $uplifters_site_builder_blocks_shop_filters_group ) {
	if ( 'attribute' === $uplifters_site_builder_blocks_shop_filters_group['type'] ) {
		$uplifters_site_builder_blocks_shop_filters_own[] = 'filter_' . $uplifters_site_builder_blocks_shop_filters_group['attribute'];
	} elseif ( 'category' === $uplifters_site_builder_blocks_shop_filters_group['type'] && 'dropdown' === $uplifters_site_builder_blocks_shop_filters_group['display'] ) {
		$uplifters_site_builder_blocks_shop_filters_own[] = $uplifters_site_builder_blocks_shop_filters_filters::CATEGORY_PARAM;
	}
}

$uplifters_site_builder_blocks_shop_filters_form   = $uplifters_site_builder_blocks_shop_filters_filters::form( $uplifters_site_builder_blocks_shop_filters_own );
$uplifters_site_builder_blocks_shop_filters_active = $uplifters_site_builder_blocks_shop_filters_filters::active();
$uplifters_site_builder_blocks_shop_filters_id     = $uplifters_site_builder_blocks_shop_filters_instance_id;
$uplifters_site_builder_blocks_shop_filters_title  = $uplifters_site_builder_blocks_shop_filters_args['drawer_text'];

$uplifters_site_builder_blocks_shop_filters_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'                  => $uplifters_site_builder_blocks_shop_filters_instance_id,
		'class'               => $uplifters_site_builder_blocks_shop_filters_prefix,
		'data-apply'          => $uplifters_site_builder_blocks_shop_filters_args['apply'],
		'data-wp-interactive' => 'uplifters-site-builder-blocks/shop-filters',
		'data-wp-init'        => 'callbacks.start',
	)
);

// A radio's name for each rating: "4,5" is four stars and up.
$uplifters_site_builder_blocks_shop_filters_ratings = array( 5, 4, 3, 2, 1 );
$uplifters_site_builder_blocks_shop_filters_x       = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"></path></svg>';
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_shop_filters_wrapper_attributes, array() );
	?>
>
	<button type="button" class="uplifters-site-builder-blocks-shop-filters__open" aria-expanded="false" aria-controls="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_id . '-panel' ); ?>">
		<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M1.5 1.5A.5.5 0 0 1 2 1h12a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.128.334L10 8.692V13.5a.5.5 0 0 1-.342.474l-3 1A.5.5 0 0 1 6 14.5V8.692L1.628 3.834A.5.5 0 0 1 1.5 3.5zm1 .5v1.308l4.372 4.858A.5.5 0 0 1 7 8.5v5.306l2-.666V8.5a.5.5 0 0 1 .128-.334L13.5 3.308V2z"></path></svg>
		<?php echo esc_html( $uplifters_site_builder_blocks_shop_filters_title ); ?>
		<?php if ( $uplifters_site_builder_blocks_shop_filters_active ) : ?>
			<span>(<?php echo esc_html( number_format_i18n( count( $uplifters_site_builder_blocks_shop_filters_active ) ) ); ?>)</span>
		<?php endif; ?>
	</button>

	<div id="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_id . '-panel' ); ?>" class="uplifters-site-builder-blocks-shop-filters__panel">
		<div class="uplifters-site-builder-blocks-shop-filters__overlay" data-close></div>
		<div class="uplifters-site-builder-blocks-shop-filters__drawer" aria-labelledby="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_id . '-title' ); ?>">
			<div class="uplifters-site-builder-blocks-shop-filters__head">
				<h2 id="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_id . '-title' ); ?>" class="uplifters-site-builder-blocks-shop-filters__title"><?php echo esc_html( $uplifters_site_builder_blocks_shop_filters_title ); ?></h2>
				<button type="button" class="uplifters-site-builder-blocks-shop-filters__close" data-close aria-label="<?php esc_attr_e( 'Close the filters', 'uplifters-site-builder-blocks' ); ?>">
					<?php echo $uplifters_site_builder_blocks_shop_filters_x; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed markup above. ?>
				</button>
			</div>

			<form class="uplifters-site-builder-blocks-shop-filters__form" method="get" action="<?php echo esc_url( $uplifters_site_builder_blocks_shop_filters_form['action'] ); ?>" aria-label="<?php esc_attr_e( 'Filter products', 'uplifters-site-builder-blocks' ); ?>">
				<?php foreach ( $uplifters_site_builder_blocks_shop_filters_form['hidden'] as $uplifters_site_builder_blocks_shop_filters_key => $uplifters_site_builder_blocks_shop_filters_value ) : ?>
					<input type="hidden" name="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_shop_filters_key ); ?>" value="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_value ); ?>">
				<?php endforeach; ?>

				<?php if ( 'change' === $uplifters_site_builder_blocks_shop_filters_args['apply'] ) : ?>
					<p class="uplifters-site-builder-blocks-shop-filters__sr"><?php esc_html_e( 'The products update as soon as a filter changes.', 'uplifters-site-builder-blocks' ); ?></p>
				<?php endif; ?>

				<?php foreach ( $uplifters_site_builder_blocks_shop_filters_groups as $uplifters_site_builder_blocks_shop_filters_index => $uplifters_site_builder_blocks_shop_filters_group ) : ?>
					<?php
					$uplifters_site_builder_blocks_shop_filters_heading = '' !== $uplifters_site_builder_blocks_shop_filters_group['label'] ? $uplifters_site_builder_blocks_shop_filters_group['label'] : ( $uplifters_site_builder_blocks_shop_filters_default_labels[ $uplifters_site_builder_blocks_shop_filters_group['type'] ] ?? '' );
					$uplifters_site_builder_blocks_shop_filters_gid     = $uplifters_site_builder_blocks_shop_filters_id . '-' . $uplifters_site_builder_blocks_shop_filters_index;
					?>

					<?php if ( 'category' === $uplifters_site_builder_blocks_shop_filters_group['type'] ) : ?>
						<?php $uplifters_site_builder_blocks_shop_filters_categories = $uplifters_site_builder_blocks_shop_filters_group['categories']; ?>
						<div class="uplifters-site-builder-blocks-shop-filters__group is-category" role="group" aria-labelledby="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_gid ); ?>">
							<?php if ( 'dropdown' === $uplifters_site_builder_blocks_shop_filters_group['display'] ) : ?>
								<label id="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_gid ); ?>" class="uplifters-site-builder-blocks-shop-filters__heading" for="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_gid . '-select' ); ?>"><?php echo esc_html( $uplifters_site_builder_blocks_shop_filters_heading ); ?></label>
								<select id="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_gid . '-select' ); ?>" class="uplifters-site-builder-blocks-shop-filters__select" name="product_cat" data-navigate>
									<option value="" data-url="<?php echo esc_url( $uplifters_site_builder_blocks_shop_filters_categories['current']['url'] ?? $uplifters_site_builder_blocks_shop_filters_filters::url_with( array( 'product_cat' => null ) ) ); ?>">
										<?php
										echo esc_html(
											$uplifters_site_builder_blocks_shop_filters_categories['current']
												/* translators: %s: the category being viewed. */
												? sprintf( __( 'All in %s', 'uplifters-site-builder-blocks' ), $uplifters_site_builder_blocks_shop_filters_categories['current']['name'] )
												: __( 'All categories', 'uplifters-site-builder-blocks' )
										);
										?>
									</option>
									<?php foreach ( $uplifters_site_builder_blocks_shop_filters_categories['items'] as $uplifters_site_builder_blocks_shop_filters_item ) : ?>
										<option value="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_item['slug'] ); ?>" data-url="<?php echo esc_url( $uplifters_site_builder_blocks_shop_filters_item['url'] ); ?>"<?php selected( $uplifters_site_builder_blocks_shop_filters_params['product_cat'] ?? '', $uplifters_site_builder_blocks_shop_filters_item['slug'] ); ?>><?php echo esc_html( $uplifters_site_builder_blocks_shop_filters_item['name'] ); ?></option>
									<?php endforeach; ?>
								</select>
							<?php else : ?>
								<p id="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_gid ); ?>" class="uplifters-site-builder-blocks-shop-filters__heading"><?php echo esc_html( $uplifters_site_builder_blocks_shop_filters_heading ); ?></p>
								<ul class="uplifters-site-builder-blocks-shop-filters__options<?php echo 'chips' === $uplifters_site_builder_blocks_shop_filters_group['display'] ? ' is-chips' : ''; ?>">
									<?php if ( $uplifters_site_builder_blocks_shop_filters_categories['parent'] ) : ?>
										<li><a class="uplifters-site-builder-blocks-shop-filters__link uplifters-site-builder-blocks-shop-filters__up" href="<?php echo esc_url( $uplifters_site_builder_blocks_shop_filters_categories['parent']['url'] ); ?>"><?php echo esc_html( $uplifters_site_builder_blocks_shop_filters_categories['parent']['name'] ); ?></a></li>
									<?php endif; ?>
									<?php foreach ( $uplifters_site_builder_blocks_shop_filters_categories['items'] as $uplifters_site_builder_blocks_shop_filters_item ) : ?>
										<li><a class="uplifters-site-builder-blocks-shop-filters__link" href="<?php echo esc_url( $uplifters_site_builder_blocks_shop_filters_item['url'] ); ?>"><?php echo esc_html( $uplifters_site_builder_blocks_shop_filters_item['name'] ); ?></a></li>
									<?php endforeach; ?>
								</ul>
							<?php endif; ?>
						</div>

					<?php elseif ( 'price' === $uplifters_site_builder_blocks_shop_filters_group['type'] ) : ?>
						<?php
						$uplifters_site_builder_blocks_shop_filters_bounds = $uplifters_site_builder_blocks_shop_filters_group['bounds'];
						$uplifters_site_builder_blocks_shop_filters_symbol = html_entity_decode( get_woocommerce_currency_symbol(), ENT_QUOTES, 'UTF-8' );
						?>
						<fieldset class="uplifters-site-builder-blocks-shop-filters__group is-price" data-min="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_shop_filters_bounds['min'] ); ?>" data-max="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_shop_filters_bounds['max'] ); ?>" data-step="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_shop_filters_bounds['step'] ); ?>">
							<legend class="uplifters-site-builder-blocks-shop-filters__heading"><?php echo esc_html( $uplifters_site_builder_blocks_shop_filters_heading ); ?></legend>

							<?php // Drawn by view.js, which keeps it in step with the fields. ?>
							<div class="uplifters-site-builder-blocks-shop-filters__slider" hidden>
								<input type="range" class="uplifters-site-builder-blocks-shop-filters__range" data-edge="min" min="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_shop_filters_bounds['min'] ); ?>" max="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_shop_filters_bounds['max'] ); ?>" step="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_shop_filters_bounds['step'] ); ?>" aria-label="<?php esc_attr_e( 'Lowest price', 'uplifters-site-builder-blocks' ); ?>">
								<input type="range" class="uplifters-site-builder-blocks-shop-filters__range" data-edge="max" min="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_shop_filters_bounds['min'] ); ?>" max="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_shop_filters_bounds['max'] ); ?>" step="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_shop_filters_bounds['step'] ); ?>" aria-label="<?php esc_attr_e( 'Highest price', 'uplifters-site-builder-blocks' ); ?>">
							</div>

							<div class="uplifters-site-builder-blocks-shop-filters__prices">
								<div>
									<label for="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_gid . '-min' ); ?>">
										<?php
										/* translators: %s: currency symbol. */
										echo esc_html( sprintf( __( 'Min (%s)', 'uplifters-site-builder-blocks' ), trim( $uplifters_site_builder_blocks_shop_filters_symbol ) ) );
										?>
									</label>
									<input id="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_gid . '-min' ); ?>" class="uplifters-site-builder-blocks-shop-filters__number" type="number" name="min_price" inputmode="decimal" min="0" step="any" placeholder="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_shop_filters_bounds['min'] ); ?>" value="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_params['min_price'] ?? '' ); ?>">
								</div>
								<span class="uplifters-site-builder-blocks-shop-filters__dash" aria-hidden="true">–</span>
								<div>
									<label for="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_gid . '-max' ); ?>">
										<?php
										/* translators: %s: currency symbol. */
										echo esc_html( sprintf( __( 'Max (%s)', 'uplifters-site-builder-blocks' ), trim( $uplifters_site_builder_blocks_shop_filters_symbol ) ) );
										?>
									</label>
									<input id="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_gid . '-max' ); ?>" class="uplifters-site-builder-blocks-shop-filters__number" type="number" name="max_price" inputmode="decimal" min="0" step="any" placeholder="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_shop_filters_bounds['max'] ); ?>" value="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_params['max_price'] ?? '' ); ?>">
								</div>
							</div>
						</fieldset>

					<?php elseif ( 'attribute' === $uplifters_site_builder_blocks_shop_filters_group['type'] ) : ?>
						<?php $uplifters_site_builder_blocks_shop_filters_name = 'filter_' . $uplifters_site_builder_blocks_shop_filters_group['attribute']; ?>
						<fieldset class="uplifters-site-builder-blocks-shop-filters__group is-attribute" data-attribute="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_group['attribute'] ); ?>">
							<legend class="uplifters-site-builder-blocks-shop-filters__heading"><?php echo esc_html( $uplifters_site_builder_blocks_shop_filters_heading ); ?></legend>

							<?php if ( 'dropdown' === $uplifters_site_builder_blocks_shop_filters_group['display'] ) : ?>
								<label class="uplifters-site-builder-blocks-shop-filters__sr" for="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_gid . '-select' ); ?>"><?php echo esc_html( $uplifters_site_builder_blocks_shop_filters_heading ); ?></label>
								<select id="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_gid . '-select' ); ?>" class="uplifters-site-builder-blocks-shop-filters__select" name="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_name ); ?>">
									<option value=""><?php esc_html_e( 'Any', 'uplifters-site-builder-blocks' ); ?></option>
									<?php foreach ( $uplifters_site_builder_blocks_shop_filters_group['terms'] as $uplifters_site_builder_blocks_shop_filters_term ) : ?>
										<option value="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_term->slug ); ?>"<?php selected( in_array( $uplifters_site_builder_blocks_shop_filters_term->slug, $uplifters_site_builder_blocks_shop_filters_group['chosen'], true ) ); ?>><?php echo esc_html( $uplifters_site_builder_blocks_shop_filters_term->name ); ?></option>
									<?php endforeach; ?>
								</select>
							<?php else : ?>
								<?php // Any value matches (OR), as shoppers expect from a list of ticks. ?>
								<input type="hidden" name="<?php echo esc_attr( 'query_type_' . $uplifters_site_builder_blocks_shop_filters_group['attribute'] ); ?>" value="or">
								<ul class="uplifters-site-builder-blocks-shop-filters__options<?php echo 'chips' === $uplifters_site_builder_blocks_shop_filters_group['display'] ? ' is-chips' : ''; ?>">
									<?php foreach ( $uplifters_site_builder_blocks_shop_filters_group['terms'] as $uplifters_site_builder_blocks_shop_filters_term ) : ?>
										<li>
											<label class="uplifters-site-builder-blocks-shop-filters__option">
												<input type="checkbox" name="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_name . '[]' ); ?>" value="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_term->slug ); ?>"<?php checked( in_array( $uplifters_site_builder_blocks_shop_filters_term->slug, $uplifters_site_builder_blocks_shop_filters_group['chosen'], true ) ); ?>>
												<span><?php echo esc_html( $uplifters_site_builder_blocks_shop_filters_term->name ); ?></span>
											</label>
										</li>
									<?php endforeach; ?>
								</ul>
							<?php endif; ?>
						</fieldset>

					<?php elseif ( 'rating' === $uplifters_site_builder_blocks_shop_filters_group['type'] ) : ?>
						<?php $uplifters_site_builder_blocks_shop_filters_rating = $uplifters_site_builder_blocks_shop_filters_params['rating_filter'] ?? ''; ?>
						<fieldset class="uplifters-site-builder-blocks-shop-filters__group is-rating">
							<legend class="uplifters-site-builder-blocks-shop-filters__heading"><?php echo esc_html( $uplifters_site_builder_blocks_shop_filters_heading ); ?></legend>
							<ul class="uplifters-site-builder-blocks-shop-filters__options">
								<li>
									<label class="uplifters-site-builder-blocks-shop-filters__option">
										<input type="radio" name="rating_filter" value=""<?php checked( '', $uplifters_site_builder_blocks_shop_filters_rating ); ?>>
										<span><?php esc_html_e( 'Any rating', 'uplifters-site-builder-blocks' ); ?></span>
									</label>
								</li>
								<?php foreach ( $uplifters_site_builder_blocks_shop_filters_ratings as $uplifters_site_builder_blocks_shop_filters_stars ) : ?>
									<?php $uplifters_site_builder_blocks_shop_filters_value = implode( ',', range( $uplifters_site_builder_blocks_shop_filters_stars, 5 ) ); ?>
									<li>
										<label class="uplifters-site-builder-blocks-shop-filters__option">
											<input type="radio" name="rating_filter" value="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_value ); ?>"<?php checked( $uplifters_site_builder_blocks_shop_filters_value, $uplifters_site_builder_blocks_shop_filters_rating ); ?>>
											<span class="uplifters-site-builder-blocks-shop-filters__stars" aria-hidden="true"><?php echo esc_html( str_repeat( '★', $uplifters_site_builder_blocks_shop_filters_stars ) . str_repeat( '☆', 5 - $uplifters_site_builder_blocks_shop_filters_stars ) ); ?></span>
											<span>
												<?php
												echo esc_html(
													5 === $uplifters_site_builder_blocks_shop_filters_stars
														? __( '5 stars', 'uplifters-site-builder-blocks' )
														/* translators: %d: number of stars. */
														: sprintf( _n( '%d star and up', '%d stars and up', $uplifters_site_builder_blocks_shop_filters_stars, 'uplifters-site-builder-blocks' ), $uplifters_site_builder_blocks_shop_filters_stars )
												);
												?>
											</span>
										</label>
									</li>
								<?php endforeach; ?>
							</ul>
						</fieldset>

					<?php elseif ( 'stock' === $uplifters_site_builder_blocks_shop_filters_group['type'] ) : ?>
						<fieldset class="uplifters-site-builder-blocks-shop-filters__group is-stock">
							<legend class="uplifters-site-builder-blocks-shop-filters__heading"><?php echo esc_html( $uplifters_site_builder_blocks_shop_filters_heading ); ?></legend>
							<label class="uplifters-site-builder-blocks-shop-filters__option">
								<input type="checkbox" name="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_filters::STOCK_PARAM ); ?>" value="instock"<?php checked( 'instock', $uplifters_site_builder_blocks_shop_filters_params[ $uplifters_site_builder_blocks_shop_filters_filters::STOCK_PARAM ] ?? '' ); ?>>
								<span><?php esc_html_e( 'In stock only', 'uplifters-site-builder-blocks' ); ?></span>
							</label>
						</fieldset>

					<?php elseif ( 'sale' === $uplifters_site_builder_blocks_shop_filters_group['type'] ) : ?>
						<fieldset class="uplifters-site-builder-blocks-shop-filters__group is-sale">
							<legend class="uplifters-site-builder-blocks-shop-filters__heading"><?php echo esc_html( $uplifters_site_builder_blocks_shop_filters_heading ); ?></legend>
							<label class="uplifters-site-builder-blocks-shop-filters__option">
								<input type="checkbox" name="<?php echo esc_attr( $uplifters_site_builder_blocks_shop_filters_filters::SALE_PARAM ); ?>" value="1"<?php checked( isset( $uplifters_site_builder_blocks_shop_filters_params[ $uplifters_site_builder_blocks_shop_filters_filters::SALE_PARAM ] ) ); ?>>
								<span><?php esc_html_e( 'On sale', 'uplifters-site-builder-blocks' ); ?></span>
							</label>
						</fieldset>
					<?php endif; ?>
				<?php endforeach; ?>

				<div class="uplifters-site-builder-blocks-shop-filters__actions">
					<button type="submit" class="uplifters-site-builder-blocks-shop-filters__apply"><?php esc_html_e( 'Apply filters', 'uplifters-site-builder-blocks' ); ?></button>
					<?php if ( $uplifters_site_builder_blocks_shop_filters_active ) : ?>
						<a class="uplifters-site-builder-blocks-shop-filters__clear" href="<?php echo esc_url( $uplifters_site_builder_blocks_shop_filters_filters::clear_url() ); ?>" rel="nofollow"><?php esc_html_e( 'Clear all', 'uplifters-site-builder-blocks' ); ?></a>
					<?php endif; ?>
				</div>
			</form>
		</div>
	</div>
</div>
