<?php
/**
 * Server-side render callback for the Cart Drawer block.
 *
 * A cart icon (one of the bundled ones, or the merchant's own SVG) linking
 * to the cart page, with a count badge (a dot, a number or a pill) and, if
 * set, the subtotal. Its accessible name says how many items the cart holds
 * ("Cart, 3 items").
 *
 * A click opens the drawer (items with their image, a quantity stepper and
 * remove, the subtotal, View cart and Checkout), or goes to the cart page,
 * as set; the cart and checkout pages always link, since a drawer would
 * only repeat them. The drawer is printed once per page, however many Cart
 * Drawer blocks there are, and opens through the shared overlay store.
 * view.js keeps every icon and the drawer in step with the shared cart store
 * (the Store API cart), so anything added from any block, or from
 * WooCommerce's own, shows at once.
 *
 * Pages can be cached for guests, so the count and subtotal are printed
 * here only for logged-in customers; for everyone else view.js fills them
 * in from the cart.
 *
 * Settings go through the extension filter every split block offers:
 * "drawer" (print the cart drawer, default true) and "click_target" (the
 * overlay a click opens, default "cart-drawer"). With drawer false and
 * another target, a click opens that overlay instead, where one is
 * registered; a block set to go to the cart page always does.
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

if ( ! function_exists( 'wc_get_cart_url' ) ) {
	return;
}

$uplifters_site_builder_blocks_cart_drawer_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_cart_drawer_prefix = 'uplifters-site-builder-blocks-cart-drawer';

$uplifters_site_builder_blocks_cart_drawer_on = static function ( string $attribute_name ) use ( $attributes ): bool {
	return ! isset( $attributes[ $attribute_name ] ) || (bool) $attributes[ $attribute_name ];
};

$uplifters_site_builder_blocks_cart_drawer_goes_to_cart = 'cart' === ( $attributes['onClick'] ?? 'drawer' ) || is_cart() || is_checkout();

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_cart_drawer_args = (array) apply_filters(
	'uplifters_site_builder_blocks_cart_drawer_render_args',
	array(
		'drawer'       => ! $uplifters_site_builder_blocks_cart_drawer_goes_to_cart,
		'click_target' => $uplifters_site_builder_blocks_cart_drawer_goes_to_cart ? 'cart-page' : 'cart-drawer',
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_cart_drawer_target = $uplifters_site_builder_blocks_cart_drawer_goes_to_cart ? 'cart-page' : sanitize_key( (string) $uplifters_site_builder_blocks_cart_drawer_args['click_target'] );

// The one drawer of the page, printed by the first Cart Drawer block that needs it.
$uplifters_site_builder_blocks_cart_drawer_print_drawer = ! empty( $uplifters_site_builder_blocks_cart_drawer_args['drawer'] ) && 'cart-drawer' === $uplifters_site_builder_blocks_cart_drawer_target
	&& \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\HeaderEnhance\CartDrawerPanel::claim();

// Known only for logged-in customers, whose pages are not cached.
$uplifters_site_builder_blocks_cart_drawer_cart  = is_user_logged_in() && function_exists( 'WC' ) && WC()->cart instanceof WC_Cart ? WC()->cart : null;
$uplifters_site_builder_blocks_cart_drawer_count = $uplifters_site_builder_blocks_cart_drawer_cart ? (int) $uplifters_site_builder_blocks_cart_drawer_cart->get_cart_contents_count() : null;
$uplifters_site_builder_blocks_cart_drawer_total = $uplifters_site_builder_blocks_cart_drawer_cart ? (string) $uplifters_site_builder_blocks_cart_drawer_cart->get_cart_subtotal() : '';
$uplifters_site_builder_blocks_cart_drawer_tax   = 'incl' === get_option( 'woocommerce_tax_display_cart' );

$uplifters_site_builder_blocks_cart_drawer_badge = $uplifters_site_builder_blocks_cart_drawer_util::choice( $attributes['badgeStyle'] ?? 'number', array( 'dot', 'number', 'pill' ), 'number' );

$uplifters_site_builder_blocks_cart_drawer_icons = array(
	'cart'   => 'M0 1.5A.5.5 0 0 1 .5 1H2a.5.5 0 0 1 .485.379L2.89 3H14.5a.5.5 0 0 1 .49.598l-1 5a.5.5 0 0 1-.465.401l-9.397.472L4.415 11H13a.5.5 0 0 1 0 1H4a.5.5 0 0 1-.491-.408L2.01 3.607 1.61 2H.5a.5.5 0 0 1-.5-.5M3.102 4l.84 4.479 9.144-.459L13.89 4zM5 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4m7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4m-7 1a1 1 0 1 1 0 2 1 1 0 0 1 0-2m7 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2',
	'bag'    => 'M8 1a2.5 2.5 0 0 1 2.5 2.5V4h-5v-.5A2.5 2.5 0 0 1 8 1m3.5 3v-.5a3.5 3.5 0 1 0-7 0V4H1v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4zM2 5h12v9a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z',
	'basket' => 'M5.757 1.071a.5.5 0 0 1 .172.686L3.383 6h9.234L10.07 1.757a.5.5 0 1 1 .858-.514L13.783 6H15a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1v4.5a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 1 13.5V9a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h1.217L5.07 1.243a.5.5 0 0 1 .686-.172zM2 9v4.5A1.5 1.5 0 0 0 3.5 15h9a1.5 1.5 0 0 0 1.5-1.5V9zM1 7v1h14V7zm3 3a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-1 0v-3A.5.5 0 0 1 4 10m2 0a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-1 0v-3A.5.5 0 0 1 6 10m2 0a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-1 0v-3A.5.5 0 0 1 8 10m2 0a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-1 0v-3a.5.5 0 0 1 .5-.5m2 0a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-1 0v-3a.5.5 0 0 1 .5-.5',
);

$uplifters_site_builder_blocks_cart_drawer_choice = $uplifters_site_builder_blocks_cart_drawer_util::choice( $attributes['icon'] ?? 'cart', array( 'cart', 'bag', 'basket', 'custom' ), 'cart' );
$uplifters_site_builder_blocks_cart_drawer_svg    = '';

// The merchant's own icon: SVG shapes only, nothing that runs or links.
if ( 'custom' === $uplifters_site_builder_blocks_cart_drawer_choice && '' !== trim( (string) ( $attributes['customIcon'] ?? '' ) ) ) {
	$uplifters_site_builder_blocks_cart_drawer_shape = array(
		'fill'         => true,
		'stroke'       => true,
		'stroke-width' => true,
		'fill-rule'    => true,
		'clip-rule'    => true,
		'transform'    => true,
	);
	$uplifters_site_builder_blocks_cart_drawer_svg   = wp_kses(
		(string) $attributes['customIcon'],
		array(
			'svg'      => array( 'viewbox' => true, 'xmlns' => true, 'fill' => true, 'stroke' => true, 'stroke-width' => true, 'stroke-linecap' => true, 'stroke-linejoin' => true ),
			'g'        => $uplifters_site_builder_blocks_cart_drawer_shape,
			'path'     => array( 'd' => true ) + $uplifters_site_builder_blocks_cart_drawer_shape,
			'circle'   => array( 'cx' => true, 'cy' => true, 'r' => true ) + $uplifters_site_builder_blocks_cart_drawer_shape,
			'rect'     => array( 'x' => true, 'y' => true, 'width' => true, 'height' => true, 'rx' => true, 'ry' => true ) + $uplifters_site_builder_blocks_cart_drawer_shape,
			'line'     => array( 'x1' => true, 'y1' => true, 'x2' => true, 'y2' => true ) + $uplifters_site_builder_blocks_cart_drawer_shape,
			'polyline' => array( 'points' => true ) + $uplifters_site_builder_blocks_cart_drawer_shape,
			'polygon'  => array( 'points' => true ) + $uplifters_site_builder_blocks_cart_drawer_shape,
			'ellipse'  => array( 'cx' => true, 'cy' => true, 'rx' => true, 'ry' => true ) + $uplifters_site_builder_blocks_cart_drawer_shape,
		)
	);
	$uplifters_site_builder_blocks_cart_drawer_svg   = str_contains( $uplifters_site_builder_blocks_cart_drawer_svg, '<svg' ) ? preg_replace( '/<svg\b/', '<svg aria-hidden="true" focusable="false"', $uplifters_site_builder_blocks_cart_drawer_svg, 1 ) : '';
}

if ( '' === $uplifters_site_builder_blocks_cart_drawer_svg ) {
	$uplifters_site_builder_blocks_cart_drawer_path = $uplifters_site_builder_blocks_cart_drawer_icons[ 'custom' === $uplifters_site_builder_blocks_cart_drawer_choice ? 'cart' : $uplifters_site_builder_blocks_cart_drawer_choice ];
	$uplifters_site_builder_blocks_cart_drawer_svg  = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="' . esc_attr( $uplifters_site_builder_blocks_cart_drawer_path ) . '"></path></svg>';
}

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_cart_drawer_spec = array(
	'icon_size'      => array( 'iconSize', 'number', 24, 14, 64 ),
	'icon'           => array( 'iconColor', 'color', '#111827' ),
	'badge_bg'       => array( 'badgeBgColor', 'color', '#dc2626' ),
	'badge_text'     => array( 'badgeTextColor', 'color', '#ffffff' ),
	'subtotal'       => array( 'subtotalColor', 'color', '#111827' ),
	'subtotal_font'  => array( 'subtotalFontFamily', 'font', 'inherit' ),
	'subtotal_size'  => array( 'subtotalFontSize', 'number', 14, 10, 30 ),
	'subtotal_wt'    => array( 'subtotalFontWeight', 'weight', '600' ),
	'drawer_width'   => array( 'drawerWidth', 'number', 420, 280, 720 ),
	'drawer_bg'      => array( 'drawerBgColor', 'color', '#ffffff' ),
	'drawer_text'    => array( 'drawerTextColor', 'color', '#111827' ),
	'button_bg'      => array( 'buttonBgColor', 'color', '#111827' ),
	'button_text'    => array( 'buttonTextColor', 'color', '#ffffff' ),
);

$uplifters_site_builder_blocks_cart_drawer_values   = array();
$uplifters_site_builder_blocks_cart_drawer_previous = array();

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_cart_drawer_device ) {
	$uplifters_site_builder_blocks_cart_drawer_v = array();

	foreach ( $uplifters_site_builder_blocks_cart_drawer_spec as $uplifters_site_builder_blocks_cart_drawer_key => $uplifters_site_builder_blocks_cart_drawer_entry ) {
		$uplifters_site_builder_blocks_cart_drawer_fallback = $uplifters_site_builder_blocks_cart_drawer_previous[ $uplifters_site_builder_blocks_cart_drawer_key ] ?? $uplifters_site_builder_blocks_cart_drawer_entry[2];
		$uplifters_site_builder_blocks_cart_drawer_raw      = $uplifters_site_builder_blocks_cart_drawer_util::responsive_value( $attributes, $uplifters_site_builder_blocks_cart_drawer_entry[0], $uplifters_site_builder_blocks_cart_drawer_device, 'font' === $uplifters_site_builder_blocks_cart_drawer_entry[1] ? 'inherit' : $uplifters_site_builder_blocks_cart_drawer_fallback );

		switch ( $uplifters_site_builder_blocks_cart_drawer_entry[1] ) {
			case 'color':
				$uplifters_site_builder_blocks_cart_drawer_v[ $uplifters_site_builder_blocks_cart_drawer_key ] = $uplifters_site_builder_blocks_cart_drawer_util::color( $uplifters_site_builder_blocks_cart_drawer_raw, (string) $uplifters_site_builder_blocks_cart_drawer_fallback );
				break;
			case 'number':
				$uplifters_site_builder_blocks_cart_drawer_v[ $uplifters_site_builder_blocks_cart_drawer_key ] = $uplifters_site_builder_blocks_cart_drawer_util::number( $uplifters_site_builder_blocks_cart_drawer_raw, (int) $uplifters_site_builder_blocks_cart_drawer_fallback, $uplifters_site_builder_blocks_cart_drawer_entry[3], $uplifters_site_builder_blocks_cart_drawer_entry[4] );
				break;
			case 'weight':
				$uplifters_site_builder_blocks_cart_drawer_v[ $uplifters_site_builder_blocks_cart_drawer_key ] = $uplifters_site_builder_blocks_cart_drawer_util::choice( (string) $uplifters_site_builder_blocks_cart_drawer_raw, array( '400', '500', '600', '700', '800' ), (string) $uplifters_site_builder_blocks_cart_drawer_fallback );
				break;
			default:
				$uplifters_site_builder_blocks_cart_drawer_v[ $uplifters_site_builder_blocks_cart_drawer_key ] = \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack( $uplifters_site_builder_blocks_cart_drawer_raw ) ?: 'inherit';
		}
	}

	$uplifters_site_builder_blocks_cart_drawer_values[ $uplifters_site_builder_blocks_cart_drawer_device ] = $uplifters_site_builder_blocks_cart_drawer_v;
	$uplifters_site_builder_blocks_cart_drawer_previous                                                  = $uplifters_site_builder_blocks_cart_drawer_v;
}

/*
 * CSS, scoped to this instance; the drawer, which view.js moves to <body>,
 * by its own id.
 */
$uplifters_site_builder_blocks_cart_drawer_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-cart-drawer-' );
$uplifters_site_builder_blocks_cart_drawer_panel_id    = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\HeaderEnhance\CartDrawerPanel::ID;
$uplifters_site_builder_blocks_cart_drawer_s           = '#' . $uplifters_site_builder_blocks_cart_drawer_instance_id;
$uplifters_site_builder_blocks_cart_drawer_p           = $uplifters_site_builder_blocks_cart_drawer_s . ' .' . $uplifters_site_builder_blocks_cart_drawer_prefix . '__';
$uplifters_site_builder_blocks_cart_drawer_d           = '#' . $uplifters_site_builder_blocks_cart_drawer_panel_id;
$uplifters_site_builder_blocks_cart_drawer_dp          = $uplifters_site_builder_blocks_cart_drawer_d . ' .' . $uplifters_site_builder_blocks_cart_drawer_prefix . '__';

$uplifters_site_builder_blocks_cart_drawer_css  = $uplifters_site_builder_blocks_cart_drawer_s . '{display:inline-flex;align-items:center;}';
$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_p . 'link{display:inline-flex;align-items:center;gap:10px;min-height:40px;color:inherit;text-decoration:none;}';
$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_p . 'link:focus-visible{outline:2px solid currentColor;outline-offset:3px;border-radius:4px;}';
$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_p . 'icon{position:relative;display:inline-flex;}';
$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_p . 'icon svg{display:block;width:100%;height:100%;fill:currentColor;}';
$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_p . 'badge{position:absolute;top:-6px;right:-9px;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;font-size:11px;font-weight:700;line-height:1;}';
$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_p . 'badge.is-number{min-width:18px;height:18px;padding:0 4px;border-radius:999px;}';
$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_p . 'badge.is-pill{min-width:24px;height:18px;padding:0 7px;border-radius:999px;right:-14px;}';
$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_p . 'badge.is-dot{top:-2px;right:-2px;width:10px;height:10px;padding:0;border-radius:50%;font-size:0;}';
$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_s . '.is-hide-empty .' . $uplifters_site_builder_blocks_cart_drawer_prefix . '__badge[data-count="0"],' . $uplifters_site_builder_blocks_cart_drawer_p . 'badge[data-count=""]{display:none;}';
$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_p . 'subtotal:empty{display:none;}';

if ( $uplifters_site_builder_blocks_cart_drawer_print_drawer ) {
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_d . '{position:fixed;inset:0;z-index:100000;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_d . '[hidden]{display:none;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_d . ',' . $uplifters_site_builder_blocks_cart_drawer_d . ' *{box-sizing:border-box;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'overlay{position:absolute;inset:0;background:rgba(17,24,39,.45);opacity:0;transition:opacity .25s ease;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_d . '.is-open .' . $uplifters_site_builder_blocks_cart_drawer_prefix . '__overlay{opacity:1;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'panel{position:absolute;top:0;right:0;bottom:0;display:flex;flex-direction:column;max-width:100vw;box-shadow:-12px 0 32px rgba(17,24,39,.18);transform:translateX(100%);transition:transform .25s ease;outline:none;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_d . '.is-open .' . $uplifters_site_builder_blocks_cart_drawer_prefix . '__panel{transform:none;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;border-bottom:1px solid rgba(17,24,39,.1);}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'title{margin:0;font-size:18px;font-weight:700;line-height:1.3;color:inherit;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'close{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;margin:0;padding:0;border:0;border-radius:50%;background:transparent;color:inherit;cursor:pointer;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'close svg{width:20px;height:20px;fill:currentColor;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_d . ' :is(a,button):focus-visible{outline:2px solid currentColor;outline-offset:2px;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'body{flex:1 1 auto;overflow-y:auto;padding:8px 20px;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'items{margin:0;padding:0;list-style:none;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'line{display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:12px;align-items:start;padding:14px 0;border-bottom:1px solid rgba(17,24,39,.08);}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'line.is-busy{opacity:.5;pointer-events:none;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'line-image{display:block;width:64px;height:64px;border-radius:8px;overflow:hidden;background:rgba(17,24,39,.05);}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'line-image img{display:block;width:100%;height:100%;object-fit:cover;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'line-name{display:block;color:inherit;font-weight:600;line-height:1.35;text-decoration:none;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'line-meta{display:block;margin-top:2px;font-size:.85em;opacity:.7;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'line-row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:8px;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'qty{display:inline-flex;align-items:center;border:1px solid rgba(17,24,39,.2);border-radius:999px;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'qty button{width:32px;height:32px;margin:0;padding:0;border:0;border-radius:50%;background:transparent;color:inherit;font:inherit;font-size:16px;cursor:pointer;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'qty button:disabled{opacity:.35;cursor:not-allowed;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'qty-value{min-width:24px;text-align:center;font-weight:600;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'line-price{font-weight:600;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'remove{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;margin:0;padding:0;border:0;border-radius:50%;background:transparent;color:inherit;opacity:.6;cursor:pointer;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'remove:hover{opacity:1;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'remove svg{width:16px;height:16px;fill:currentColor;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'status{display:flex;flex-direction:column;align-items:center;gap:12px;padding:32px 0;text-align:center;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'status p{margin:0;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'status a{color:inherit;font-weight:600;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'notice{margin:8px 0;padding:10px 12px;border-radius:8px;background:#fef2f2;color:#b91c1c;font-size:.9em;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'foot{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:16px 20px;border-top:1px solid rgba(17,24,39,.1);}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'foot[hidden]{display:none;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'drawer-subtotal{grid-column:1/-1;display:flex;justify-content:space-between;font-weight:700;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'view-cart,' . $uplifters_site_builder_blocks_cart_drawer_dp . 'checkout{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 16px;border:1px solid;border-radius:8px;font-weight:700;text-decoration:none;}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'view-cart{background:transparent;color:inherit;}';
}

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_cart_drawer_device => $uplifters_site_builder_blocks_cart_drawer_media ) {
	$uplifters_site_builder_blocks_cart_drawer_v = $uplifters_site_builder_blocks_cart_drawer_values[ $uplifters_site_builder_blocks_cart_drawer_device ];

	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_media;
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_p . 'icon{width:' . $uplifters_site_builder_blocks_cart_drawer_v['icon_size'] . 'px;height:' . $uplifters_site_builder_blocks_cart_drawer_v['icon_size'] . 'px;color:' . $uplifters_site_builder_blocks_cart_drawer_v['icon'] . ';}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_p . 'badge{background-color:' . $uplifters_site_builder_blocks_cart_drawer_v['badge_bg'] . ';color:' . $uplifters_site_builder_blocks_cart_drawer_v['badge_text'] . ';}';
	$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_p . 'subtotal{color:' . $uplifters_site_builder_blocks_cart_drawer_v['subtotal'] . ';font-family:' . $uplifters_site_builder_blocks_cart_drawer_v['subtotal_font'] . ';font-size:' . $uplifters_site_builder_blocks_cart_drawer_v['subtotal_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_cart_drawer_v['subtotal_wt'] . ';}';

	if ( $uplifters_site_builder_blocks_cart_drawer_print_drawer ) {
		$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'panel{width:' . $uplifters_site_builder_blocks_cart_drawer_v['drawer_width'] . 'px;background-color:' . $uplifters_site_builder_blocks_cart_drawer_v['drawer_bg'] . ';color:' . $uplifters_site_builder_blocks_cart_drawer_v['drawer_text'] . ';}';
		$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'checkout{background-color:' . $uplifters_site_builder_blocks_cart_drawer_v['button_bg'] . ';border-color:' . $uplifters_site_builder_blocks_cart_drawer_v['button_bg'] . ';color:' . $uplifters_site_builder_blocks_cart_drawer_v['button_text'] . ';}';
		$uplifters_site_builder_blocks_cart_drawer_css .= $uplifters_site_builder_blocks_cart_drawer_dp . 'view-cart{border-color:' . $uplifters_site_builder_blocks_cart_drawer_v['button_bg'] . ';}';
	}

	$uplifters_site_builder_blocks_cart_drawer_css .= '' !== $uplifters_site_builder_blocks_cart_drawer_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_cart_drawer_css );

/*
 * Text view.js needs, translated here. JavaScript only picks singular or
 * plural by count, so languages with more plural forms get the closest of
 * the two.
 */
$uplifters_site_builder_blocks_cart_drawer_labels = array(
	'cart'     => __( 'Cart', 'uplifters-site-builder-blocks' ),
	/* translators: %d: number of items in the cart. */
	'cartOne'  => __( 'Cart, %d item', 'uplifters-site-builder-blocks' ),
	/* translators: %d: number of items in the cart. */
	'cartMany' => __( 'Cart, %d items', 'uplifters-site-builder-blocks' ),
	'empty'    => __( 'Your cart is empty.', 'uplifters-site-builder-blocks' ),
	'shop'     => __( 'Continue shopping', 'uplifters-site-builder-blocks' ),
	'loading'  => __( 'Loading your cart…', 'uplifters-site-builder-blocks' ),
	'error'    => __( 'The cart could not be updated. Please try again.', 'uplifters-site-builder-blocks' ),
	/* translators: %s: product name. */
	'remove'   => __( 'Remove %s from the cart', 'uplifters-site-builder-blocks' ),
	/* translators: %s: product name. */
	'decrease' => __( 'Reduce the quantity of %s', 'uplifters-site-builder-blocks' ),
	/* translators: %s: product name. */
	'increase' => __( 'Increase the quantity of %s', 'uplifters-site-builder-blocks' ),
);

if ( null === $uplifters_site_builder_blocks_cart_drawer_count ) {
	$uplifters_site_builder_blocks_cart_drawer_name = $uplifters_site_builder_blocks_cart_drawer_labels['cart'];
} else {
	/* translators: %d: number of items in the cart. */
	$uplifters_site_builder_blocks_cart_drawer_name = sprintf( _n( 'Cart, %d item', 'Cart, %d items', $uplifters_site_builder_blocks_cart_drawer_count, 'uplifters-site-builder-blocks' ), $uplifters_site_builder_blocks_cart_drawer_count );
}

$uplifters_site_builder_blocks_cart_drawer_classes = array( $uplifters_site_builder_blocks_cart_drawer_prefix );

if ( ! isset( $attributes['hideCountWhenEmpty'] ) || $attributes['hideCountWhenEmpty'] ) {
	$uplifters_site_builder_blocks_cart_drawer_classes[] = 'is-hide-empty';
}

$uplifters_site_builder_blocks_cart_drawer_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'                  => $uplifters_site_builder_blocks_cart_drawer_instance_id,
		'class'               => implode( ' ', $uplifters_site_builder_blocks_cart_drawer_classes ),
		'data-target'         => $uplifters_site_builder_blocks_cart_drawer_target,
		'data-drawer'         => ! empty( $uplifters_site_builder_blocks_cart_drawer_args['drawer'] ) && 'cart-drawer' === $uplifters_site_builder_blocks_cart_drawer_target ? $uplifters_site_builder_blocks_cart_drawer_panel_id : '',
		'data-tax-display'    => $uplifters_site_builder_blocks_cart_drawer_tax ? 'incl' : 'excl',
		'data-shop-url'       => esc_url_raw( wc_get_page_permalink( 'shop' ) ),
		'data-labels'         => (string) wp_json_encode( $uplifters_site_builder_blocks_cart_drawer_labels ),
		'data-wp-interactive' => 'uplifters-site-builder-blocks/cart-drawer',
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
	echo wp_kses( $uplifters_site_builder_blocks_cart_drawer_wrapper_attributes, array() );
	?>
>
	<a class="uplifters-site-builder-blocks-cart-drawer__link" href="<?php echo esc_url( wc_get_cart_url() ); ?>" aria-label="<?php echo esc_attr( $uplifters_site_builder_blocks_cart_drawer_name ); ?>"<?php echo 'cart-page' !== $uplifters_site_builder_blocks_cart_drawer_target ? ' aria-haspopup="dialog" aria-expanded="false"' : ''; ?>>
		<span class="uplifters-site-builder-blocks-cart-drawer__icon" aria-hidden="true">
			<?php echo $uplifters_site_builder_blocks_cart_drawer_svg; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Bundled path data, or the custom SVG through wp_kses() above. ?>
			<?php if ( $uplifters_site_builder_blocks_cart_drawer_on( 'showCount' ) ) : ?>
				<span class="<?php echo esc_attr( 'uplifters-site-builder-blocks-cart-drawer__badge is-' . $uplifters_site_builder_blocks_cart_drawer_badge ); ?>" data-count="<?php echo null === $uplifters_site_builder_blocks_cart_drawer_count ? '' : esc_attr( (string) $uplifters_site_builder_blocks_cart_drawer_count ); ?>"><?php echo null === $uplifters_site_builder_blocks_cart_drawer_count || 'dot' === $uplifters_site_builder_blocks_cart_drawer_badge ? '' : esc_html( number_format_i18n( $uplifters_site_builder_blocks_cart_drawer_count ) ); ?></span>
			<?php endif; ?>
		</span>
		<?php if ( ! empty( $attributes['showSubtotal'] ) ) : ?>
			<span class="uplifters-site-builder-blocks-cart-drawer__subtotal" aria-hidden="true"><?php echo wp_kses_post( $uplifters_site_builder_blocks_cart_drawer_total ); ?></span>
		<?php endif; ?>
	</a>

	<?php if ( $uplifters_site_builder_blocks_cart_drawer_print_drawer ) : ?>
		<div id="<?php echo esc_attr( $uplifters_site_builder_blocks_cart_drawer_panel_id ); ?>" class="uplifters-site-builder-blocks-cart-drawer__layer" hidden>
			<div class="uplifters-site-builder-blocks-cart-drawer__overlay" data-close></div>
			<div class="uplifters-site-builder-blocks-cart-drawer__panel" role="dialog" aria-modal="true" aria-labelledby="<?php echo esc_attr( $uplifters_site_builder_blocks_cart_drawer_panel_id . '-title' ); ?>" tabindex="-1">
				<div class="uplifters-site-builder-blocks-cart-drawer__head">
					<h2 id="<?php echo esc_attr( $uplifters_site_builder_blocks_cart_drawer_panel_id . '-title' ); ?>" class="uplifters-site-builder-blocks-cart-drawer__title"><?php esc_html_e( 'Your cart', 'uplifters-site-builder-blocks' ); ?></h2>
					<button type="button" class="uplifters-site-builder-blocks-cart-drawer__close" data-close aria-label="<?php esc_attr_e( 'Close the cart', 'uplifters-site-builder-blocks' ); ?>">
						<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z"></path></svg>
					</button>
				</div>
				<div class="uplifters-site-builder-blocks-cart-drawer__body" aria-live="polite"></div>
				<div class="uplifters-site-builder-blocks-cart-drawer__foot" hidden>
					<div class="uplifters-site-builder-blocks-cart-drawer__drawer-subtotal">
						<span><?php esc_html_e( 'Subtotal', 'uplifters-site-builder-blocks' ); ?></span>
						<span class="uplifters-site-builder-blocks-cart-drawer__drawer-subtotal-value"></span>
					</div>
					<a class="uplifters-site-builder-blocks-cart-drawer__view-cart" href="<?php echo esc_url( wc_get_cart_url() ); ?>"><?php esc_html_e( 'View cart', 'uplifters-site-builder-blocks' ); ?></a>
					<a class="uplifters-site-builder-blocks-cart-drawer__checkout" href="<?php echo esc_url( wc_get_checkout_url() ); ?>"><?php esc_html_e( 'Checkout', 'uplifters-site-builder-blocks' ); ?></a>
				</div>
			</div>
		</div>
	<?php endif; ?>
</div>
