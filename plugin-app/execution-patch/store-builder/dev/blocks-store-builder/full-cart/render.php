<?php
/**
 * Server-side render callback for the Full Cart block.
 *
 * The full cart for WooCommerce's Cart page: each line with its image, name,
 * chosen options, price, quantity and remove button, the coupon field, the
 * shipping options with an address estimate, and the totals with what the
 * shopper saves. "Proceed to checkout" goes to WooCommerce's own Checkout.
 *
 * It is drawn here from the WooCommerce Store API cart (the Cart class), so
 * the items show before any script runs; view.js then keeps it in step with
 * the same API (the cart store, uplifters-site-builder-blocks/cart) and
 * draws the same markup on every change, without reloading. While the cart is empty the block shows its empty state
 * instead: its inner blocks, rendered here too and switched on and off by
 * view.js.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Saved block content: the empty state.
 * @var WP_Block $block      Block instance.
 *
 * @package UpliftersSiteBuilderBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! function_exists( 'wc_get_checkout_url' ) ) {
	return;
}

$uplifters_site_builder_blocks_full_cart_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_full_cart_helper = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\CartEnhance\Cart::class;
$uplifters_site_builder_blocks_full_cart_prefix = 'uplifters-site-builder-blocks-full-cart';

$uplifters_site_builder_blocks_full_cart_cart     = $uplifters_site_builder_blocks_full_cart_helper::store_cart();
$uplifters_site_builder_blocks_full_cart_items    = (array) ( $uplifters_site_builder_blocks_full_cart_cart['items'] ?? array() );
$uplifters_site_builder_blocks_full_cart_empty    = ! $uplifters_site_builder_blocks_full_cart_items;
$uplifters_site_builder_blocks_full_cart_with_tax = $uplifters_site_builder_blocks_full_cart_helper::with_tax();
$uplifters_site_builder_blocks_full_cart_labels   = $uplifters_site_builder_blocks_full_cart_helper::labels();

$uplifters_site_builder_blocks_full_cart_toggle = static function ( string $name ) use ( $attributes ): bool {
	return ! isset( $attributes[ $name ] ) || (bool) $attributes[ $name ];
};

$uplifters_site_builder_blocks_full_cart_estimate = $uplifters_site_builder_blocks_full_cart_toggle( 'showShipping' ) && wc_shipping_enabled();
$uplifters_site_builder_blocks_full_cart_options  = array(
	'with_tax'  => $uplifters_site_builder_blocks_full_cart_with_tax,
	'estimate'  => $uplifters_site_builder_blocks_full_cart_estimate,
	'savings'   => $uplifters_site_builder_blocks_full_cart_toggle( 'showSavings' ),
	'countries' => $uplifters_site_builder_blocks_full_cart_estimate ? $uplifters_site_builder_blocks_full_cart_helper::countries() : array(),
);

$uplifters_site_builder_blocks_full_cart_row_style    = $uplifters_site_builder_blocks_full_cart_util::choice( $attributes['rowStyle'] ?? 'clean', $uplifters_site_builder_blocks_full_cart_helper::ROW_STYLES, 'clean' );
$uplifters_site_builder_blocks_full_cart_totals_style = $uplifters_site_builder_blocks_full_cart_util::choice( $attributes['totalsStyle'] ?? 'card', $uplifters_site_builder_blocks_full_cart_helper::TOTALS_STYLES, 'card' );

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_full_cart_values   = array();
$uplifters_site_builder_blocks_full_cart_previous = array(
	'layout'        => 'columns',
	'gap'           => 40,
	'side_width'    => 380,
	'image_size'    => 88,
	'text'          => '#111827',
	'muted'         => '#6b7280',
	'border'        => '#e5e7eb',
	'row_bg'        => '#ffffff',
	'totals_bg'     => '#f9fafb',
	'accent'        => '#15803d',
	'button_bg'     => '#111827',
	'button_text'   => '#ffffff',
	'button_radius' => 8,
	'button_size'   => 16,
	'name_size'     => 16,
	'name_weight'   => '600',
	'price_size'    => 15,
	'title_size'    => 20,
	'total_size'    => 20,
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_full_cart_device ) {
	$uplifters_site_builder_blocks_full_cart_fallback = $uplifters_site_builder_blocks_full_cart_previous;

	$uplifters_site_builder_blocks_full_cart_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_full_cart_util, $uplifters_site_builder_blocks_full_cart_device, $uplifters_site_builder_blocks_full_cart_fallback ) {
		return $uplifters_site_builder_blocks_full_cart_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_full_cart_device, $uplifters_site_builder_blocks_full_cart_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_full_cart_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_full_cart_util, $uplifters_site_builder_blocks_full_cart_get, $uplifters_site_builder_blocks_full_cart_fallback ): string {
		return $uplifters_site_builder_blocks_full_cart_util::color( $uplifters_site_builder_blocks_full_cart_get( $attribute_name, $key ), $uplifters_site_builder_blocks_full_cart_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_full_cart_number = static function ( string $attribute_name, string $key, int $minimum, int $maximum ) use ( $uplifters_site_builder_blocks_full_cart_util, $uplifters_site_builder_blocks_full_cart_get, $uplifters_site_builder_blocks_full_cart_fallback ): int {
		return $uplifters_site_builder_blocks_full_cart_util::number( $uplifters_site_builder_blocks_full_cart_get( $attribute_name, $key ), $uplifters_site_builder_blocks_full_cart_fallback[ $key ], $minimum, $maximum );
	};

	$uplifters_site_builder_blocks_full_cart_values[ $uplifters_site_builder_blocks_full_cart_device ] = array(
		'layout'        => $uplifters_site_builder_blocks_full_cart_util::choice( $uplifters_site_builder_blocks_full_cart_get( 'layout', 'layout' ), $uplifters_site_builder_blocks_full_cart_helper::LAYOUTS, $uplifters_site_builder_blocks_full_cart_fallback['layout'] ),
		'gap'           => $uplifters_site_builder_blocks_full_cart_number( 'gap', 'gap', 0, 120 ),
		'side_width'    => $uplifters_site_builder_blocks_full_cart_number( 'sideWidth', 'side_width', 260, 600 ),
		'image_size'    => $uplifters_site_builder_blocks_full_cart_number( 'imageSize', 'image_size', 40, 200 ),
		'text'          => $uplifters_site_builder_blocks_full_cart_color( 'textColor', 'text' ),
		'muted'         => $uplifters_site_builder_blocks_full_cart_color( 'mutedColor', 'muted' ),
		'border'        => $uplifters_site_builder_blocks_full_cart_color( 'borderColor', 'border' ),
		'row_bg'        => $uplifters_site_builder_blocks_full_cart_color( 'rowBgColor', 'row_bg' ),
		'totals_bg'     => $uplifters_site_builder_blocks_full_cart_color( 'totalsBgColor', 'totals_bg' ),
		'accent'        => $uplifters_site_builder_blocks_full_cart_color( 'accentColor', 'accent' ),
		'button_bg'     => $uplifters_site_builder_blocks_full_cart_color( 'buttonBgColor', 'button_bg' ),
		'button_text'   => $uplifters_site_builder_blocks_full_cart_color( 'buttonTextColor', 'button_text' ),
		'button_radius' => $uplifters_site_builder_blocks_full_cart_number( 'buttonRadius', 'button_radius', 0, 999 ),
		'button_size'   => $uplifters_site_builder_blocks_full_cart_number( 'buttonFontSize', 'button_size', 10, 30 ),
		'name_font'     => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_full_cart_util::responsive_value( $attributes, 'nameFontFamily', $uplifters_site_builder_blocks_full_cart_device, 'inherit' )
		) ?: 'inherit',
		'name_size'   => $uplifters_site_builder_blocks_full_cart_number( 'nameFontSize', 'name_size', 10, 40 ),
		'name_weight' => $uplifters_site_builder_blocks_full_cart_util::choice( (string) $uplifters_site_builder_blocks_full_cart_get( 'nameFontWeight', 'name_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_full_cart_fallback['name_weight'] ),
		'price_size'  => $uplifters_site_builder_blocks_full_cart_number( 'priceFontSize', 'price_size', 10, 40 ),
		'title_size'  => $uplifters_site_builder_blocks_full_cart_number( 'titleFontSize', 'title_size', 12, 48 ),
		'total_size'  => $uplifters_site_builder_blocks_full_cart_number( 'totalFontSize', 'total_size', 12, 48 ),
	);

	$uplifters_site_builder_blocks_full_cart_previous = $uplifters_site_builder_blocks_full_cart_values[ $uplifters_site_builder_blocks_full_cart_device ];
}

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_full_cart_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-full-cart-' );
$uplifters_site_builder_blocks_full_cart_s           = '#' . $uplifters_site_builder_blocks_full_cart_instance_id;
$uplifters_site_builder_blocks_full_cart_p           = $uplifters_site_builder_blocks_full_cart_s . ' .' . $uplifters_site_builder_blocks_full_cart_prefix . '__';
$uplifters_site_builder_blocks_full_cart_sticky      = $uplifters_site_builder_blocks_full_cart_toggle( 'stickyTotals' );

$uplifters_site_builder_blocks_full_cart_css  = $uplifters_site_builder_blocks_full_cart_s . ',' . $uplifters_site_builder_blocks_full_cart_s . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_s . '.alignfull{padding-left:var(--wp--style--root--padding-left,0px);padding-right:var(--wp--style--root--padding-right,0px);}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_s . ' [hidden]{display:none !important;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'cart{display:grid;align-items:start;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'main{min-width:0;container-type:inline-size;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'notices:empty,' . $uplifters_site_builder_blocks_full_cart_p . 'errors:empty,' . $uplifters_site_builder_blocks_full_cart_p . 'shipping-text:empty,' . $uplifters_site_builder_blocks_full_cart_p . 'message:empty{display:none;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'empty>.uplifters-site-builder-blocks-product-catalog{margin-top:32px;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'notices{margin:0 0 16px;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'errors{margin:0 0 16px;padding:12px 16px;border-radius:8px;background:#fef2f2;color:#991b1b;font-size:14px;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'errors p{margin:0;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'errors p+p{margin-top:6px;}';

// The lines: image, details, quantity, line total, remove.
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'items{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item{display:grid;grid-template-columns:var(--uplifters-site-builder-blocks-full-cart-image) minmax(0,1fr) auto minmax(80px,auto) auto;grid-template-areas:"image info qty total remove";gap:12px 18px;align-items:center;margin:0;transition:opacity .2s ease;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item.is-busy{opacity:.55;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item-image{grid-area:image;display:block;width:var(--uplifters-site-builder-blocks-full-cart-image);aspect-ratio:1;overflow:hidden;border-radius:8px;background:#f3f4f6;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item-image img{display:block;width:100%;height:100%;margin:0;object-fit:cover;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item-info{grid-area:info;display:flex;flex-direction:column;gap:4px;min-width:0;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item-name{color:inherit;line-height:1.35;text-decoration:none;word-break:break-word;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item-name:hover{text-decoration:underline;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item-meta{margin:0;padding:0;list-style:none;font-size:13px;line-height:1.45;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item-price{line-height:1.4;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item-price del{margin-inline-end:6px;opacity:.6;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item-note{font-size:13px;font-weight:600;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item-error{margin:4px 0 0;color:#b91c1c;font-size:13px;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item-qty{grid-area:qty;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'qty{display:inline-flex;align-items:stretch;border:1px solid;border-radius:8px;overflow:hidden;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'qty-button{width:36px;min-height:38px;margin:0;padding:0;border:0;background:transparent;color:inherit;font-size:18px;line-height:1;cursor:pointer;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'qty-button:disabled{opacity:.35;cursor:default;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'qty-button:hover:not(:disabled){background:rgba(127,127,127,.12);}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'qty-input{width:48px;min-height:38px;margin:0;padding:0 4px;border:0;border-inline:1px solid;border-color:inherit;border-radius:0;background:transparent;color:inherit;font:inherit;text-align:center;-moz-appearance:textfield;appearance:textfield;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'qty-input::-webkit-outer-spin-button,' . $uplifters_site_builder_blocks_full_cart_p . 'qty-input::-webkit-inner-spin-button{margin:0;-webkit-appearance:none;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item-total{grid-area:total;font-weight:700;text-align:end;white-space:nowrap;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item-remove,' . $uplifters_site_builder_blocks_full_cart_p . 'coupon-chip button{display:inline-flex;align-items:center;justify-content:center;margin:0;padding:0;border:0;border-radius:50%;background:transparent;color:inherit;cursor:pointer;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item-remove{grid-area:remove;width:34px;height:34px;opacity:.6;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item-remove:hover,' . $uplifters_site_builder_blocks_full_cart_p . 'item-remove:focus-visible{background:rgba(127,127,127,.15);opacity:1;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item-remove svg,' . $uplifters_site_builder_blocks_full_cart_p . 'coupon-chip svg{width:18px;height:18px;fill:currentColor;}';

// A narrow cart column puts the quantity and the line total under the details.
$uplifters_site_builder_blocks_full_cart_css .= '@container (max-width:560px){' . $uplifters_site_builder_blocks_full_cart_p . 'item{grid-template-columns:var(--uplifters-site-builder-blocks-full-cart-image) minmax(0,1fr) auto;grid-template-areas:"image info remove" "image qty total";align-items:start;}' . $uplifters_site_builder_blocks_full_cart_p . 'item-total{align-self:center;}}';

// Row styles.
if ( 'boxed' === $uplifters_site_builder_blocks_full_cart_row_style ) {
	$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'items{gap:12px;}';
	$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item{padding:16px;border:1px solid;border-radius:12px;}';
} elseif ( 'minimal' === $uplifters_site_builder_blocks_full_cart_row_style ) {
	$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'items{gap:24px;}';
} else {
	$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item{padding:18px 0;border-bottom:1px solid;}';
	$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item:first-child{border-top:1px solid;}';
}

// Undo, after a line is removed.
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'undo{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 16px;margin:0 0 16px;padding:12px 16px;border:1px solid;border-radius:8px;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'undo p{margin:0;}';

// Totals.
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'side{min-width:0;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'totals{display:flex;flex-direction:column;gap:16px;}';
$uplifters_site_builder_blocks_full_cart_css .= 'card' === $uplifters_site_builder_blocks_full_cart_totals_style
	? $uplifters_site_builder_blocks_full_cart_p . 'totals{padding:24px;border:1px solid;border-radius:12px;}'
	: $uplifters_site_builder_blocks_full_cart_p . 'totals{padding:20px 0 0;border-top:2px solid;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'totals-title{margin:0;color:inherit;font-weight:700;line-height:1.3;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'label{display:block;margin:0 0 6px;font-size:14px;font-weight:600;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'coupon-row{display:flex;gap:8px;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'input,' . $uplifters_site_builder_blocks_full_cart_p . 'select{width:100%;min-width:0;min-height:42px;margin:0;padding:8px 12px;border:1px solid;border-radius:8px;background:#ffffff;color:#111827;font:inherit;font-size:15px;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'secondary{flex:none;min-height:42px;margin:0;padding:0 16px;border:1px solid currentColor;border-radius:8px;background:transparent;color:inherit;font:inherit;font-size:15px;font-weight:600;cursor:pointer;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'secondary:disabled{opacity:.6;cursor:default;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'message{margin:6px 0 0;font-size:13px;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'message.is-error{color:#b91c1c;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'coupons{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'coupon-chip{display:inline-flex;align-items:center;gap:4px;margin:0;padding:2px 4px 2px 10px;border:1px dashed;border-radius:999px;font-size:13px;font-weight:700;letter-spacing:.04em;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'coupon-chip button{width:26px;height:26px;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'coupon-chip svg{width:14px;height:14px;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'rows{display:flex;flex-direction:column;gap:10px;margin:0;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'row{display:flex;justify-content:space-between;gap:16px;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'row dt,' . $uplifters_site_builder_blocks_full_cart_p . 'row dd{margin:0;line-height:1.4;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'row dd{text-align:end;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'row.is-total{padding-top:14px;border-top:1px solid;font-weight:700;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'tax-note{display:block;font-size:12px;font-weight:400;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'row.is-savings{font-weight:700;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'shipping{display:flex;flex-direction:column;gap:8px;margin-top:10px;padding-top:12px;border-top:1px solid;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'shipping-title,' . $uplifters_site_builder_blocks_full_cart_p . 'package-name{margin:0;font-weight:600;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'package-name{font-size:14px;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'shipping-text{margin:4px 0 0;font-size:13px;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'rates{display:flex;flex-direction:column;gap:6px;margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'rate{display:flex;align-items:center;gap:8px;cursor:pointer;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'rate input{flex:none;margin:0;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'rate-name{flex:1 1 auto;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'rate-price{font-weight:600;white-space:nowrap;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'link{align-self:flex-start;margin:0;padding:0;border:0;background:none;color:inherit;font:inherit;font-size:14px;font-weight:600;text-decoration:underline;cursor:pointer;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'estimate{display:flex;flex-direction:column;gap:10px;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'estimate label{display:block;margin:0 0 4px;font-size:13px;font-weight:600;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'checkout{display:flex;align-items:center;justify-content:center;min-height:50px;padding:12px 20px;font-weight:700;line-height:1.2;text-align:center;text-decoration:none;transition:opacity .2s ease;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'checkout:hover,' . $uplifters_site_builder_blocks_full_cart_p . 'checkout:focus-visible{opacity:.9;}';
$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_s . '.is-busy ' . '.' . $uplifters_site_builder_blocks_full_cart_prefix . '__totals{opacity:.7;transition:opacity .2s ease;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_full_cart_device => $uplifters_site_builder_blocks_full_cart_media ) {
	$uplifters_site_builder_blocks_full_cart_v       = $uplifters_site_builder_blocks_full_cart_values[ $uplifters_site_builder_blocks_full_cart_device ];
	$uplifters_site_builder_blocks_full_cart_columns = 'columns' === $uplifters_site_builder_blocks_full_cart_v['layout'];

	$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_media;
	$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_s . '{color:' . $uplifters_site_builder_blocks_full_cart_v['text'] . ';--uplifters-site-builder-blocks-full-cart-image:' . $uplifters_site_builder_blocks_full_cart_v['image_size'] . 'px;}';
	$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'cart{gap:' . $uplifters_site_builder_blocks_full_cart_v['gap'] . 'px;grid-template-columns:' . ( $uplifters_site_builder_blocks_full_cart_columns ? 'minmax(0,1fr) ' . $uplifters_site_builder_blocks_full_cart_v['side_width'] . 'px' : 'minmax(0,1fr)' ) . ';}';
	$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'side{' . ( $uplifters_site_builder_blocks_full_cart_columns && $uplifters_site_builder_blocks_full_cart_sticky ? 'position:sticky;top:calc(var(--wp-admin--admin-bar--height,0px) + 24px);' : 'position:static;' ) . '}';
	$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item,' . $uplifters_site_builder_blocks_full_cart_p . 'item:first-child,' . $uplifters_site_builder_blocks_full_cart_p . 'qty,' . $uplifters_site_builder_blocks_full_cart_p . 'input,' . $uplifters_site_builder_blocks_full_cart_p . 'select,' . $uplifters_site_builder_blocks_full_cart_p . 'undo,' . $uplifters_site_builder_blocks_full_cart_p . 'totals,' . $uplifters_site_builder_blocks_full_cart_p . 'row.is-total,' . $uplifters_site_builder_blocks_full_cart_p . 'shipping{border-color:' . $uplifters_site_builder_blocks_full_cart_v['border'] . ';}';
	$uplifters_site_builder_blocks_full_cart_css .= 'boxed' === $uplifters_site_builder_blocks_full_cart_row_style ? $uplifters_site_builder_blocks_full_cart_p . 'item{background-color:' . $uplifters_site_builder_blocks_full_cart_v['row_bg'] . ';}' : '';
	$uplifters_site_builder_blocks_full_cart_css .= 'card' === $uplifters_site_builder_blocks_full_cart_totals_style ? $uplifters_site_builder_blocks_full_cart_p . 'totals{background-color:' . $uplifters_site_builder_blocks_full_cart_v['totals_bg'] . ';}' : '';
	$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item-meta,' . $uplifters_site_builder_blocks_full_cart_p . 'shipping-text,' . $uplifters_site_builder_blocks_full_cart_p . 'tax-note,' . $uplifters_site_builder_blocks_full_cart_p . 'item-price del{color:' . $uplifters_site_builder_blocks_full_cart_v['muted'] . ';}';
	$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item-note,' . $uplifters_site_builder_blocks_full_cart_p . 'row.is-savings,' . $uplifters_site_builder_blocks_full_cart_p . 'message.is-success{color:' . $uplifters_site_builder_blocks_full_cart_v['accent'] . ';}';
	$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item-name{font-family:' . $uplifters_site_builder_blocks_full_cart_v['name_font'] . ';font-size:' . $uplifters_site_builder_blocks_full_cart_v['name_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_full_cart_v['name_weight'] . ';}';
	$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'item-price,' . $uplifters_site_builder_blocks_full_cart_p . 'item-total{font-size:' . $uplifters_site_builder_blocks_full_cart_v['price_size'] . 'px;}';
	$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'totals-title{font-size:' . $uplifters_site_builder_blocks_full_cart_v['title_size'] . 'px;}';
	$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'row.is-total{font-size:' . $uplifters_site_builder_blocks_full_cart_v['total_size'] . 'px;}';
	$uplifters_site_builder_blocks_full_cart_css .= $uplifters_site_builder_blocks_full_cart_p . 'checkout{background-color:' . $uplifters_site_builder_blocks_full_cart_v['button_bg'] . ';color:' . $uplifters_site_builder_blocks_full_cart_v['button_text'] . ';border-radius:' . $uplifters_site_builder_blocks_full_cart_v['button_radius'] . 'px;font-size:' . $uplifters_site_builder_blocks_full_cart_v['button_size'] . 'px;}';
	$uplifters_site_builder_blocks_full_cart_css .= '' !== $uplifters_site_builder_blocks_full_cart_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_full_cart_css );

$uplifters_site_builder_blocks_full_cart_form_id = $uplifters_site_builder_blocks_full_cart_instance_id . '-estimate';
$uplifters_site_builder_blocks_full_cart_title   = trim( (string) ( $attributes['totalsTitle'] ?? '' ) );
$uplifters_site_builder_blocks_full_cart_title   = '' !== $uplifters_site_builder_blocks_full_cart_title ? $uplifters_site_builder_blocks_full_cart_title : __( 'Cart totals', 'uplifters-site-builder-blocks' );
$uplifters_site_builder_blocks_full_cart_button  = trim( (string) ( $attributes['checkoutText'] ?? '' ) );
$uplifters_site_builder_blocks_full_cart_button  = '' !== $uplifters_site_builder_blocks_full_cart_button ? $uplifters_site_builder_blocks_full_cart_button : __( 'Proceed to checkout', 'uplifters-site-builder-blocks' );

$uplifters_site_builder_blocks_full_cart_options['form_id'] = $uplifters_site_builder_blocks_full_cart_form_id;

// The shopper's address so far, to start the estimate from.
$uplifters_site_builder_blocks_full_cart_address = (array) ( $uplifters_site_builder_blocks_full_cart_cart['shipping_address'] ?? array() );
$uplifters_site_builder_blocks_full_cart_fields  = $uplifters_site_builder_blocks_full_cart_helper::estimate_fields();

$uplifters_site_builder_blocks_full_cart_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'                  => $uplifters_site_builder_blocks_full_cart_instance_id,
		'class'               => $uplifters_site_builder_blocks_full_cart_prefix . ' is-rows-' . $uplifters_site_builder_blocks_full_cart_row_style . ' is-totals-' . $uplifters_site_builder_blocks_full_cart_totals_style,
		'data-signature'      => $uplifters_site_builder_blocks_full_cart_cart ? $uplifters_site_builder_blocks_full_cart_helper::signature( $uplifters_site_builder_blocks_full_cart_cart ) : '',
		'data-tax'            => $uplifters_site_builder_blocks_full_cart_with_tax ? 'incl' : 'excl',
		'data-undo'           => $uplifters_site_builder_blocks_full_cart_toggle( 'undoRemove' ) ? '1' : '0',
		'data-estimate'       => $uplifters_site_builder_blocks_full_cart_estimate ? '1' : '0',
		'data-savings'        => $uplifters_site_builder_blocks_full_cart_options['savings'] ? '1' : '0',
		'data-labels'         => (string) wp_json_encode( $uplifters_site_builder_blocks_full_cart_labels ),
		'data-wp-interactive' => 'uplifters-site-builder-blocks/full-cart',
		'data-wp-init'        => 'callbacks.start',
	)
);

// The cart store's address (the Store API).
\UpliftersSiteBuilderBlocks\Modules\StoreBuilder\StoreEnhance\FrontModules::seed_cart();
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_full_cart_wrapper_attributes, array() );
	?>
>
	<?php if ( $uplifters_site_builder_blocks_full_cart_estimate ) : ?>
		<script type="application/json" class="uplifters-site-builder-blocks-full-cart__countries"><?php echo wp_json_encode( $uplifters_site_builder_blocks_full_cart_options['countries'], JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE ); ?></script>
	<?php endif; ?>

	<div class="uplifters-site-builder-blocks-full-cart__notices">
		<?php
		// WooCommerce's notices for this page ("… has been added to your
		// cart"), as its own cart page prints them, escaped by WooCommerce.
		if ( function_exists( 'wc_print_notices' ) && WC()->session && ! is_admin() ) {
			echo wc_print_notices( true ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		}
		?>
	</div>

	<div class="uplifters-site-builder-blocks-full-cart__undo" hidden>
		<p class="uplifters-site-builder-blocks-full-cart__undo-text"></p>
		<button type="button" class="uplifters-site-builder-blocks-full-cart__secondary" data-action="undo"><?php echo esc_html( $uplifters_site_builder_blocks_full_cart_labels['undo'] ); ?></button>
	</div>

	<div class="uplifters-site-builder-blocks-full-cart__cart"<?php echo $uplifters_site_builder_blocks_full_cart_empty ? ' hidden' : ''; ?>>
		<div class="uplifters-site-builder-blocks-full-cart__main">
			<div class="uplifters-site-builder-blocks-full-cart__errors" role="alert"><?php
				foreach ( (array) ( $uplifters_site_builder_blocks_full_cart_cart['errors'] ?? array() ) as $uplifters_site_builder_blocks_full_cart_error ) {
					echo '<p>' . esc_html( $uplifters_site_builder_blocks_full_cart_helper::text( $uplifters_site_builder_blocks_full_cart_error['message'] ?? '' ) ) . '</p>';
				}
			?></div>

			<?php
			// The Free Shipping Bar's slot: the block itself, with its own
			// defaults, reading the same cart.
			if ( $uplifters_site_builder_blocks_full_cart_toggle( 'showFreeShipping' ) && WP_Block_Type_Registry::get_instance()->is_registered( 'uplifters-site-builder-blocks/free-shipping-bar' ) ) {
				echo '<div class="uplifters-site-builder-blocks-full-cart__free-shipping">';
				echo render_block( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- The block's own render escapes its output.
					array(
						'blockName'    => 'uplifters-site-builder-blocks/free-shipping-bar',
						'attrs'        => array( 'textAlign' => array( 'desktop' => 'left', 'tablet' => 'left', 'mobile' => 'left' ) ),
						'innerBlocks'  => array(),
						'innerHTML'    => '',
						'innerContent' => array(),
					)
				);
				echo '</div>';
			}
			?>

			<ul class="uplifters-site-builder-blocks-full-cart__items">
				<?php
				foreach ( $uplifters_site_builder_blocks_full_cart_items as $uplifters_site_builder_blocks_full_cart_item ) {
					echo $uplifters_site_builder_blocks_full_cart_helper::item_html( (array) $uplifters_site_builder_blocks_full_cart_item, $uplifters_site_builder_blocks_full_cart_prefix, $uplifters_site_builder_blocks_full_cart_labels, $uplifters_site_builder_blocks_full_cart_with_tax ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped in item_html().
				}
				?>
			</ul>
		</div>

		<aside class="uplifters-site-builder-blocks-full-cart__side" aria-labelledby="<?php echo esc_attr( $uplifters_site_builder_blocks_full_cart_instance_id . '-title' ); ?>">
			<div class="uplifters-site-builder-blocks-full-cart__totals">
				<h2 id="<?php echo esc_attr( $uplifters_site_builder_blocks_full_cart_instance_id . '-title' ); ?>" class="uplifters-site-builder-blocks-full-cart__totals-title"><?php echo esc_html( $uplifters_site_builder_blocks_full_cart_title ); ?></h2>

				<?php if ( $uplifters_site_builder_blocks_full_cart_toggle( 'showCoupon' ) && wc_coupons_enabled() ) : ?>
					<form class="uplifters-site-builder-blocks-full-cart__coupon" novalidate>
						<label class="uplifters-site-builder-blocks-full-cart__label" for="<?php echo esc_attr( $uplifters_site_builder_blocks_full_cart_instance_id . '-coupon' ); ?>"><?php esc_html_e( 'Have a coupon?', 'uplifters-site-builder-blocks' ); ?></label>
						<div class="uplifters-site-builder-blocks-full-cart__coupon-row">
							<input
								id="<?php echo esc_attr( $uplifters_site_builder_blocks_full_cart_instance_id . '-coupon' ); ?>"
								class="uplifters-site-builder-blocks-full-cart__input"
								type="text"
								name="coupon_code"
								autocomplete="off"
								placeholder="<?php esc_attr_e( 'Coupon code', 'uplifters-site-builder-blocks' ); ?>"
								aria-describedby="<?php echo esc_attr( $uplifters_site_builder_blocks_full_cart_instance_id . '-coupon-message' ); ?>"
							>
							<button type="submit" class="uplifters-site-builder-blocks-full-cart__secondary"><?php esc_html_e( 'Apply', 'uplifters-site-builder-blocks' ); ?></button>
						</div>
						<p id="<?php echo esc_attr( $uplifters_site_builder_blocks_full_cart_instance_id . '-coupon-message' ); ?>" class="uplifters-site-builder-blocks-full-cart__message" aria-live="polite"></p>
					</form>
				<?php endif; ?>

				<div class="uplifters-site-builder-blocks-full-cart__summary">
					<?php
					if ( $uplifters_site_builder_blocks_full_cart_cart ) {
						echo $uplifters_site_builder_blocks_full_cart_helper::summary_html( $uplifters_site_builder_blocks_full_cart_cart, $uplifters_site_builder_blocks_full_cart_prefix, $uplifters_site_builder_blocks_full_cart_labels, $uplifters_site_builder_blocks_full_cart_options ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped in summary_html().
					}
					?>
				</div>

				<?php if ( $uplifters_site_builder_blocks_full_cart_estimate ) : ?>
					<form id="<?php echo esc_attr( $uplifters_site_builder_blocks_full_cart_form_id ); ?>" class="uplifters-site-builder-blocks-full-cart__estimate" novalidate hidden>
						<div>
							<label for="<?php echo esc_attr( $uplifters_site_builder_blocks_full_cart_form_id . '-country' ); ?>"><?php esc_html_e( 'Country / Region', 'uplifters-site-builder-blocks' ); ?></label>
							<select id="<?php echo esc_attr( $uplifters_site_builder_blocks_full_cart_form_id . '-country' ); ?>" class="uplifters-site-builder-blocks-full-cart__select" name="country" autocomplete="country">
								<option value=""><?php esc_html_e( 'Choose a country / region', 'uplifters-site-builder-blocks' ); ?></option>
								<?php foreach ( $uplifters_site_builder_blocks_full_cart_options['countries'] as $uplifters_site_builder_blocks_full_cart_code => $uplifters_site_builder_blocks_full_cart_country ) : ?>
									<option value="<?php echo esc_attr( $uplifters_site_builder_blocks_full_cart_code ); ?>"<?php selected( (string) ( $uplifters_site_builder_blocks_full_cart_address['country'] ?? '' ), $uplifters_site_builder_blocks_full_cart_code ); ?>><?php echo esc_html( $uplifters_site_builder_blocks_full_cart_country['name'] ); ?></option>
								<?php endforeach; ?>
							</select>
						</div>

						<?php if ( $uplifters_site_builder_blocks_full_cart_fields['state'] ) : ?>
							<?php // view.js turns this into a list for countries that have one and hides it for those with no state. ?>
							<div class="uplifters-site-builder-blocks-full-cart__state">
								<label for="<?php echo esc_attr( $uplifters_site_builder_blocks_full_cart_form_id . '-state' ); ?>"><?php esc_html_e( 'State / County', 'uplifters-site-builder-blocks' ); ?></label>
								<input id="<?php echo esc_attr( $uplifters_site_builder_blocks_full_cart_form_id . '-state' ); ?>" class="uplifters-site-builder-blocks-full-cart__input" type="text" name="state" autocomplete="address-level1" value="<?php echo esc_attr( (string) ( $uplifters_site_builder_blocks_full_cart_address['state'] ?? '' ) ); ?>">
							</div>
						<?php endif; ?>

						<?php if ( $uplifters_site_builder_blocks_full_cart_fields['city'] ) : ?>
							<div>
								<label for="<?php echo esc_attr( $uplifters_site_builder_blocks_full_cart_form_id . '-city' ); ?>"><?php esc_html_e( 'Town / City', 'uplifters-site-builder-blocks' ); ?></label>
								<input id="<?php echo esc_attr( $uplifters_site_builder_blocks_full_cart_form_id . '-city' ); ?>" class="uplifters-site-builder-blocks-full-cart__input" type="text" name="city" autocomplete="address-level2" value="<?php echo esc_attr( (string) ( $uplifters_site_builder_blocks_full_cart_address['city'] ?? '' ) ); ?>">
							</div>
						<?php endif; ?>

						<?php if ( $uplifters_site_builder_blocks_full_cart_fields['postcode'] ) : ?>
							<div>
								<label for="<?php echo esc_attr( $uplifters_site_builder_blocks_full_cart_form_id . '-postcode' ); ?>"><?php esc_html_e( 'Postcode / ZIP', 'uplifters-site-builder-blocks' ); ?></label>
								<input id="<?php echo esc_attr( $uplifters_site_builder_blocks_full_cart_form_id . '-postcode' ); ?>" class="uplifters-site-builder-blocks-full-cart__input" type="text" name="postcode" autocomplete="postal-code" value="<?php echo esc_attr( (string) ( $uplifters_site_builder_blocks_full_cart_address['postcode'] ?? '' ) ); ?>">
							</div>
						<?php endif; ?>

						<button type="submit" class="uplifters-site-builder-blocks-full-cart__secondary"><?php esc_html_e( 'Update', 'uplifters-site-builder-blocks' ); ?></button>
						<p class="uplifters-site-builder-blocks-full-cart__message" aria-live="polite"></p>
					</form>
				<?php endif; ?>

				<div class="uplifters-site-builder-blocks-full-cart__grand">
					<?php
					if ( $uplifters_site_builder_blocks_full_cart_cart ) {
						echo $uplifters_site_builder_blocks_full_cart_helper::grand_html( $uplifters_site_builder_blocks_full_cart_cart, $uplifters_site_builder_blocks_full_cart_prefix, $uplifters_site_builder_blocks_full_cart_labels, $uplifters_site_builder_blocks_full_cart_options ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped in grand_html().
					}
					?>
				</div>

				<a class="uplifters-site-builder-blocks-full-cart__checkout" href="<?php echo esc_url( wc_get_checkout_url() ); ?>"><?php echo esc_html( $uplifters_site_builder_blocks_full_cart_button ); ?></a>
			</div>
		</aside>
	</div>

	<div class="uplifters-site-builder-blocks-full-cart__empty"<?php echo $uplifters_site_builder_blocks_full_cart_empty ? '' : ' hidden'; ?>>
		<?php
		// Inner blocks, already rendered and escaped by their own render callbacks.
		echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		?>
	</div>

	<p class="uplifters-site-builder-blocks-full-cart__sr" aria-live="polite"></p>
</div>
