<?php
/**
 * Server-side render callback for the Login / Register Form block.
 *
 * WooCommerce's own login and registration forms (LoginRegisterForm), side
 * by side, one above the other or as tabs, in the block's card, field and
 * button styles. Registration shows only while WooCommerce allows it on the
 * account page. WooCommerce signs the shopper in and sends them where the
 * block says (the shop, My Account or an address on this site); a failed
 * login comes back with WooCommerce's error above the form.
 *
 * view.js turns the two forms into tabs, opening Register after a
 * registration was sent, and adds a show/hide button to each password field
 * (aria-pressed). Without JavaScript the forms show one above the other.
 * For a logged-in visitor the block says who is logged in, with links to My
 * Account and Log out, or shows nothing, as it is set.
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

if ( ! function_exists( 'wc_get_template' ) ) {
	return;
}

$uplifters_site_builder_blocks_login_register_form_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_login_register_form_helper = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\AccountEnhance\LoginRegisterForm::class;
$uplifters_site_builder_blocks_login_register_form_prefix = 'uplifters-site-builder-blocks-login-register-form';

$uplifters_site_builder_blocks_login_register_form_logged_in = is_user_logged_in();

if ( $uplifters_site_builder_blocks_login_register_form_logged_in && 'hide' === ( $attributes['loggedInView'] ?? 'greeting' ) ) {
	return;
}

$uplifters_site_builder_blocks_login_register_form_layout   = $uplifters_site_builder_blocks_login_register_form_util::choice( $attributes['layout'] ?? 'side', array( 'side', 'stacked', 'tabs' ), 'side' );
$uplifters_site_builder_blocks_login_register_form_register = $uplifters_site_builder_blocks_login_register_form_helper::registration_open();
$uplifters_site_builder_blocks_login_register_form_toggle   = ! isset( $attributes['showPasswordToggle'] ) || (bool) $attributes['showPasswordToggle'];
$uplifters_site_builder_blocks_login_register_form_shadow   = $uplifters_site_builder_blocks_login_register_form_util::SHADOWS[ $uplifters_site_builder_blocks_login_register_form_util::choice( $attributes['cardShadow'] ?? 'soft', array_keys( $uplifters_site_builder_blocks_login_register_form_util::SHADOWS ), 'soft' ) ];

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values(). Each entry: attribute, kind
 * (color, number or font), fallback, and for numbers the range.
 */
$uplifters_site_builder_blocks_login_register_form_spec = array(
	'max_width'     => array( 'maxWidth', 'number', 960, 280, 1600 ),
	'gap'           => array( 'gap', 'number', 32, 0, 120 ),
	'card_bg'       => array( 'cardBgColor', 'color', '#ffffff' ),
	'card_border'   => array( 'cardBorderColor', 'color', '#e5e7eb' ),
	'card_border_w' => array( 'cardBorderWidth', 'number', 1, 0, 10 ),
	'card_radius'   => array( 'cardRadius', 'number', 12, 0, 60 ),
	'card_padding'  => array( 'cardPadding', 'number', 32, 0, 80 ),
	'heading'       => array( 'headingColor', 'color', '#111827' ),
	'text'          => array( 'textColor', 'color', '#374151' ),
	'link'          => array( 'linkColor', 'color', '#111827' ),
	'input_bg'      => array( 'inputBgColor', 'color', '#ffffff' ),
	'input_text'    => array( 'inputTextColor', 'color', '#111827' ),
	'input_border'  => array( 'inputBorderColor', 'color', '#d1d5db' ),
	'input_focus'   => array( 'inputFocusColor', 'color', '#111827' ),
	'input_radius'  => array( 'inputRadius', 'number', 8, 0, 30 ),
	'button_bg'     => array( 'buttonBgColor', 'color', '#111827' ),
	'button_text'   => array( 'buttonTextColor', 'color', '#ffffff' ),
	'button_radius' => array( 'buttonRadius', 'number', 8, 0, 999 ),
	'tab_text'      => array( 'tabTextColor', 'color', '#6b7280' ),
	'tab_active'    => array( 'tabActiveColor', 'color', '#111827' ),
	'heading_font'  => array( 'headingFontFamily', 'font', 'inherit' ),
	'heading_size'  => array( 'headingFontSize', 'number', 22, 12, 48 ),
	'heading_weight' => array( 'headingFontWeight', 'weight', '700' ),
	'font'          => array( 'fontFamily', 'font', 'inherit' ),
	'font_size'     => array( 'fontSize', 'number', 15, 10, 30 ),
);

$uplifters_site_builder_blocks_login_register_form_values   = array();
$uplifters_site_builder_blocks_login_register_form_previous = array();

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_login_register_form_device ) {
	$uplifters_site_builder_blocks_login_register_form_v = array();

	foreach ( $uplifters_site_builder_blocks_login_register_form_spec as $uplifters_site_builder_blocks_login_register_form_key => $uplifters_site_builder_blocks_login_register_form_entry ) {
		$uplifters_site_builder_blocks_login_register_form_fallback = $uplifters_site_builder_blocks_login_register_form_previous[ $uplifters_site_builder_blocks_login_register_form_key ] ?? $uplifters_site_builder_blocks_login_register_form_entry[2];
		$uplifters_site_builder_blocks_login_register_form_raw      = $uplifters_site_builder_blocks_login_register_form_util::responsive_value( $attributes, $uplifters_site_builder_blocks_login_register_form_entry[0], $uplifters_site_builder_blocks_login_register_form_device, 'font' === $uplifters_site_builder_blocks_login_register_form_entry[1] ? 'inherit' : $uplifters_site_builder_blocks_login_register_form_fallback );

		switch ( $uplifters_site_builder_blocks_login_register_form_entry[1] ) {
			case 'color':
				$uplifters_site_builder_blocks_login_register_form_v[ $uplifters_site_builder_blocks_login_register_form_key ] = $uplifters_site_builder_blocks_login_register_form_util::color( $uplifters_site_builder_blocks_login_register_form_raw, (string) $uplifters_site_builder_blocks_login_register_form_fallback );
				break;
			case 'number':
				$uplifters_site_builder_blocks_login_register_form_v[ $uplifters_site_builder_blocks_login_register_form_key ] = $uplifters_site_builder_blocks_login_register_form_util::number( $uplifters_site_builder_blocks_login_register_form_raw, (int) $uplifters_site_builder_blocks_login_register_form_fallback, $uplifters_site_builder_blocks_login_register_form_entry[3], $uplifters_site_builder_blocks_login_register_form_entry[4] );
				break;
			case 'weight':
				$uplifters_site_builder_blocks_login_register_form_v[ $uplifters_site_builder_blocks_login_register_form_key ] = $uplifters_site_builder_blocks_login_register_form_util::choice( (string) $uplifters_site_builder_blocks_login_register_form_raw, array( '400', '500', '600', '700', '800' ), (string) $uplifters_site_builder_blocks_login_register_form_fallback );
				break;
			default:
				$uplifters_site_builder_blocks_login_register_form_v[ $uplifters_site_builder_blocks_login_register_form_key ] = \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack( $uplifters_site_builder_blocks_login_register_form_raw ) ?: 'inherit';
		}
	}

	$uplifters_site_builder_blocks_login_register_form_values[ $uplifters_site_builder_blocks_login_register_form_device ] = $uplifters_site_builder_blocks_login_register_form_v;
	$uplifters_site_builder_blocks_login_register_form_previous                                                           = $uplifters_site_builder_blocks_login_register_form_v;
}

/*
 * CSS, scoped to this instance. The forms are WooCommerce's template, so the
 * rules reach its markup (and undo the floats and widths WooCommerce's own
 * stylesheet gives it on account pages).
 */
$uplifters_site_builder_blocks_login_register_form_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-login-register-form-' );
$uplifters_site_builder_blocks_login_register_form_s           = '#' . $uplifters_site_builder_blocks_login_register_form_instance_id;
$uplifters_site_builder_blocks_login_register_form_p           = $uplifters_site_builder_blocks_login_register_form_s . ' .' . $uplifters_site_builder_blocks_login_register_form_prefix . '__';
$uplifters_site_builder_blocks_login_register_form_cols        = $uplifters_site_builder_blocks_login_register_form_s . ' .u-columns';
$uplifters_site_builder_blocks_login_register_form_col         = $uplifters_site_builder_blocks_login_register_form_cols . '>.u-column1,' . $uplifters_site_builder_blocks_login_register_form_cols . '>.u-column2';

// The card: each form's column, or the whole block with one form, as tabs or logged in.
$uplifters_site_builder_blocks_login_register_form_one_card = ! $uplifters_site_builder_blocks_login_register_form_register || 'tabs' === $uplifters_site_builder_blocks_login_register_form_layout || $uplifters_site_builder_blocks_login_register_form_logged_in;
$uplifters_site_builder_blocks_login_register_form_card     = $uplifters_site_builder_blocks_login_register_form_one_card ? $uplifters_site_builder_blocks_login_register_form_p . 'body' : $uplifters_site_builder_blocks_login_register_form_col;

$uplifters_site_builder_blocks_login_register_form_css  = $uplifters_site_builder_blocks_login_register_form_s . '{margin-left:auto;margin-right:auto;line-height:1.5;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . ',' . $uplifters_site_builder_blocks_login_register_form_s . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_p . 'sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_cols . '{display:grid;grid-template-columns:minmax(0,1fr);margin:0;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_cols . '::before,' . $uplifters_site_builder_blocks_login_register_form_cols . '::after{content:none;display:none;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_col . '{float:none;width:auto;max-width:none;margin:0;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_card . '{border-style:solid;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . ' h2{margin:0 0 18px;padding:0;line-height:1.25;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . ' form{margin:0;padding:0;border:0;border-radius:0;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . ' .form-row{display:block;float:none;width:auto;margin:0 0 16px;padding:0;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . ' .form-row label{display:block;margin:0 0 6px;font-weight:600;font-size:.93em;line-height:1.4;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . ' .form-row .woocommerce-form__label-for-checkbox{display:inline-flex;align-items:center;gap:8px;margin:0;font-weight:400;cursor:pointer;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . ' .form-row:has(>[type="submit"]){display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . ' .required{color:#b91c1c;text-decoration:none;border:0;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . ' .input-text,' . $uplifters_site_builder_blocks_login_register_form_s . ' input[type="text"],' . $uplifters_site_builder_blocks_login_register_form_s . ' input[type="email"],' . $uplifters_site_builder_blocks_login_register_form_s . ' input[type="password"],' . $uplifters_site_builder_blocks_login_register_form_s . ' input[type="tel"]{display:block;width:100%;min-height:44px;margin:0;padding:10px 12px;border:1px solid;box-shadow:none;font:inherit;line-height:1.4;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . ' input:focus-visible,' . $uplifters_site_builder_blocks_login_register_form_s . ' button:focus-visible,' . $uplifters_site_builder_blocks_login_register_form_s . ' a:focus-visible{outline:2px solid;outline-offset:2px;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . ' input[type="checkbox"]{width:18px;height:18px;margin:0;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . ' [type="submit"]{display:inline-flex;align-items:center;justify-content:center;min-height:46px;margin:0;padding:0 26px;border:0;font:inherit;font-weight:700;line-height:1.2;cursor:pointer;transition:opacity .15s ease;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . ' [type="submit"]:hover{opacity:.9;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . ' .lost_password{margin:0;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . ' a{text-decoration:underline;text-underline-offset:2px;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . ' .woocommerce-privacy-policy-text{margin:0 0 16px;font-size:.9em;opacity:.85;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . ' .woocommerce-privacy-policy-text p{margin:0;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . ' .woocommerce-notices-wrapper:not(:empty){margin:0 0 16px;}';

// Show / hide password, added by view.js.
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_p . 'password{position:relative;display:block;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_p . 'password input{padding-right:48px !important;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_p . 'reveal{position:absolute;top:50%;right:4px;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;margin:0;padding:0;border:0;border-radius:6px;background:transparent;color:inherit;cursor:pointer;transform:translateY(-50%);}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_p . 'reveal svg{width:18px;height:18px;fill:currentColor;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_p . 'reveal .is-hide,' . $uplifters_site_builder_blocks_login_register_form_p . 'reveal[aria-pressed="true"] .is-show{display:none;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_p . 'reveal[aria-pressed="true"] .is-hide{display:block;}';

// Logged in.
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_p . 'greeting{margin:0 0 12px;}';
$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_p . 'links{display:flex;flex-wrap:wrap;align-items:center;gap:12px 20px;margin:0;}';

// Side by side from tablets up; tabs once view.js has made them.
if ( 'side' === $uplifters_site_builder_blocks_login_register_form_layout ) {
	$uplifters_site_builder_blocks_login_register_form_css .= '@media(min-width:768px){' . $uplifters_site_builder_blocks_login_register_form_cols . '{grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;}}';
}

if ( 'tabs' === $uplifters_site_builder_blocks_login_register_form_layout ) {
	$uplifters_site_builder_blocks_login_register_form_t    = $uplifters_site_builder_blocks_login_register_form_s . '.is-ready';
	$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_p . 'tabs{display:flex;gap:4px;margin:0 0 22px;border-bottom:1px solid;}';
	$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_p . 'tab{flex:1 1 0;margin:0 0 -1px;padding:12px 16px;border:0;border-bottom:2px solid transparent;background:transparent;font:inherit;font-weight:700;cursor:pointer;}';
	$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_t . ' .u-columns>[hidden]{display:none;}';
	$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_t . ' .u-columns h2{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}';
}

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_login_register_form_device => $uplifters_site_builder_blocks_login_register_form_media ) {
	$uplifters_site_builder_blocks_login_register_form_v = $uplifters_site_builder_blocks_login_register_form_values[ $uplifters_site_builder_blocks_login_register_form_device ];

	$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_media;
	$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . '{max-width:' . $uplifters_site_builder_blocks_login_register_form_v['max_width'] . 'px;color:' . $uplifters_site_builder_blocks_login_register_form_v['text'] . ';font-family:' . $uplifters_site_builder_blocks_login_register_form_v['font'] . ';font-size:' . $uplifters_site_builder_blocks_login_register_form_v['font_size'] . 'px;}';
	$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_cols . '{gap:' . $uplifters_site_builder_blocks_login_register_form_v['gap'] . 'px;}';
	$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_card . '{padding:' . $uplifters_site_builder_blocks_login_register_form_v['card_padding'] . 'px;background-color:' . $uplifters_site_builder_blocks_login_register_form_v['card_bg'] . ';border-color:' . $uplifters_site_builder_blocks_login_register_form_v['card_border'] . ';border-width:' . $uplifters_site_builder_blocks_login_register_form_v['card_border_w'] . 'px;border-radius:' . $uplifters_site_builder_blocks_login_register_form_v['card_radius'] . 'px;box-shadow:' . $uplifters_site_builder_blocks_login_register_form_shadow . ';}';
	$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . ' h2{color:' . $uplifters_site_builder_blocks_login_register_form_v['heading'] . ';font-family:' . $uplifters_site_builder_blocks_login_register_form_v['heading_font'] . ';font-size:' . $uplifters_site_builder_blocks_login_register_form_v['heading_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_login_register_form_v['heading_weight'] . ';}';
	$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . ' a{color:' . $uplifters_site_builder_blocks_login_register_form_v['link'] . ';}';
	$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . ' .input-text,' . $uplifters_site_builder_blocks_login_register_form_s . ' input[type="text"],' . $uplifters_site_builder_blocks_login_register_form_s . ' input[type="email"],' . $uplifters_site_builder_blocks_login_register_form_s . ' input[type="password"],' . $uplifters_site_builder_blocks_login_register_form_s . ' input[type="tel"]{background-color:' . $uplifters_site_builder_blocks_login_register_form_v['input_bg'] . ';color:' . $uplifters_site_builder_blocks_login_register_form_v['input_text'] . ';border-color:' . $uplifters_site_builder_blocks_login_register_form_v['input_border'] . ';border-radius:' . $uplifters_site_builder_blocks_login_register_form_v['input_radius'] . 'px;}';
	$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . ' input:focus{border-color:' . $uplifters_site_builder_blocks_login_register_form_v['input_focus'] . ';outline-color:' . $uplifters_site_builder_blocks_login_register_form_v['input_focus'] . ';}';
	$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . ' input[type="checkbox"]{accent-color:' . $uplifters_site_builder_blocks_login_register_form_v['button_bg'] . ';}';
	$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_s . ' [type="submit"],' . $uplifters_site_builder_blocks_login_register_form_p . 'button{background-color:' . $uplifters_site_builder_blocks_login_register_form_v['button_bg'] . ';color:' . $uplifters_site_builder_blocks_login_register_form_v['button_text'] . ';border-radius:' . $uplifters_site_builder_blocks_login_register_form_v['button_radius'] . 'px;}';
	$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_p . 'reveal{color:' . $uplifters_site_builder_blocks_login_register_form_v['input_text'] . ';}';

	if ( 'tabs' === $uplifters_site_builder_blocks_login_register_form_layout ) {
		$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_p . 'tabs{border-color:' . $uplifters_site_builder_blocks_login_register_form_v['card_border'] . ';}';
		$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_p . 'tab{color:' . $uplifters_site_builder_blocks_login_register_form_v['tab_text'] . ';font-family:' . $uplifters_site_builder_blocks_login_register_form_v['heading_font'] . ';}';
		$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_p . 'tab[aria-selected="true"]{color:' . $uplifters_site_builder_blocks_login_register_form_v['tab_active'] . ';border-bottom-color:' . $uplifters_site_builder_blocks_login_register_form_v['tab_active'] . ';}';
	}

	$uplifters_site_builder_blocks_login_register_form_css .= '' !== $uplifters_site_builder_blocks_login_register_form_media ? '}' : '';
}

$uplifters_site_builder_blocks_login_register_form_css .= $uplifters_site_builder_blocks_login_register_form_p . 'button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 22px;font-weight:700;text-decoration:none;}';

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_login_register_form_css );

$uplifters_site_builder_blocks_login_register_form_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'                   => $uplifters_site_builder_blocks_login_register_form_instance_id,
		'class'                => $uplifters_site_builder_blocks_login_register_form_prefix . ' is-layout-' . $uplifters_site_builder_blocks_login_register_form_layout . ( $uplifters_site_builder_blocks_login_register_form_register ? ' has-register' : '' ),
		'data-layout'          => $uplifters_site_builder_blocks_login_register_form_layout,
		'data-tab'             => $uplifters_site_builder_blocks_login_register_form_helper::initial_tab(),
		'data-password-toggle' => $uplifters_site_builder_blocks_login_register_form_toggle ? 'true' : 'false',
		'data-show-password'   => __( 'Show password', 'uplifters-site-builder-blocks' ),
		'data-tabs-label'      => __( 'Log in or register', 'uplifters-site-builder-blocks' ),
		'data-wp-interactive'  => 'uplifters-site-builder-blocks/login-register-form',
		'data-wp-init'         => 'callbacks.start',
	)
);
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_login_register_form_wrapper_attributes, array() );
	?>
>
	<div class="uplifters-site-builder-blocks-login-register-form__body">
		<?php if ( $uplifters_site_builder_blocks_login_register_form_logged_in ) : ?>
			<?php $uplifters_site_builder_blocks_login_register_form_user = wp_get_current_user(); ?>
			<p class="uplifters-site-builder-blocks-login-register-form__greeting">
				<?php
				printf(
					/* translators: %s: the customer's display name. */
					esc_html__( 'You are logged in as %s.', 'uplifters-site-builder-blocks' ),
					'<strong>' . esc_html( $uplifters_site_builder_blocks_login_register_form_user->display_name ) . '</strong>'
				);
				?>
			</p>
			<p class="uplifters-site-builder-blocks-login-register-form__links">
				<a class="uplifters-site-builder-blocks-login-register-form__button" href="<?php echo esc_url( wc_get_page_permalink( 'myaccount' ) ); ?>"><?php esc_html_e( 'My account', 'uplifters-site-builder-blocks' ); ?></a>
				<a href="<?php echo esc_url( wc_logout_url() ); ?>"><?php esc_html_e( 'Log out', 'uplifters-site-builder-blocks' ); ?></a>
			</p>
		<?php else : ?>
			<?php
			$uplifters_site_builder_blocks_login_register_form_forms = $uplifters_site_builder_blocks_login_register_form_helper::render(
				$uplifters_site_builder_blocks_login_register_form_helper::redirect_url(
					$uplifters_site_builder_blocks_login_register_form_util::choice( $attributes['redirect'] ?? 'account', $uplifters_site_builder_blocks_login_register_form_helper::REDIRECTS, 'account' ),
					(string) ( $attributes['redirectUrl'] ?? '' )
				)
			);
			echo $uplifters_site_builder_blocks_login_register_form_forms; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- WooCommerce's template, which escapes its own output.
			?>
		<?php endif; ?>
	</div>
</div>
