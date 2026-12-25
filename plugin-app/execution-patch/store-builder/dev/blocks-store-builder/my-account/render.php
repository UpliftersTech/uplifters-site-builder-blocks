<?php
/**
 * Server-side render callback for the My Account block.
 *
 * WooCommerce's account, in the block's layout (AccountPage): its endpoint
 * routing, notices and pages, every endpoint other plugins add included,
 * with the block's navigation (a sidebar, tabs, or cards on the dashboard,
 * an icon per endpoint, the current page marked with aria-current) and its
 * dashboard (a greeting, the latest order with its status, quick links).
 * The orders table, address cards and account forms are WooCommerce's own
 * templates, styled here; on phones the orders table becomes a list of
 * cards. Logged out, the block shows its inner blocks (a Login / Register
 * Form to begin with), or WooCommerce's login form when there are none; the
 * lost password pages stay WooCommerce's.
 *
 * Meant for the My Account page; WooCommerce's account links lead there.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Saved block content: the logged-out view, rendered.
 * @var WP_Block $block      Block instance.
 *
 * @package UpliftersSiteBuilderBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'WC_Shortcode_My_Account' ) ) {
	return;
}

$uplifters_site_builder_blocks_my_account_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_my_account_page   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\AccountEnhance\AccountPage::class;
$uplifters_site_builder_blocks_my_account_prefix = 'uplifters-site-builder-blocks-my-account';

$uplifters_site_builder_blocks_my_account_on = static function ( string $attribute_name ) use ( $attributes ): bool {
	return ! isset( $attributes[ $attribute_name ] ) || (bool) $attributes[ $attribute_name ];
};

$uplifters_site_builder_blocks_my_account_layout = $uplifters_site_builder_blocks_my_account_util::choice( $attributes['navLayout'] ?? 'sidebar', array( 'sidebar', 'tabs', 'cards' ), 'sidebar' );
$uplifters_site_builder_blocks_my_account_table  = $uplifters_site_builder_blocks_my_account_util::choice( $attributes['tableStyle'] ?? 'lined', array( 'lined', 'striped', 'boxed' ), 'lined' );
$uplifters_site_builder_blocks_my_account_shadow = $uplifters_site_builder_blocks_my_account_util::SHADOWS[ $uplifters_site_builder_blocks_my_account_util::choice( $attributes['cardShadow'] ?? 'none', array_keys( $uplifters_site_builder_blocks_my_account_util::SHADOWS ), 'none' ) ];

$uplifters_site_builder_blocks_my_account_html = $uplifters_site_builder_blocks_my_account_page::render(
	array(
		'prefix'       => $uplifters_site_builder_blocks_my_account_prefix,
		'layout'       => $uplifters_site_builder_blocks_my_account_layout,
		'icons'        => $uplifters_site_builder_blocks_my_account_on( 'showIcons' ),
		'latest_order' => $uplifters_site_builder_blocks_my_account_on( 'showLatestOrder' ),
		'quick_links'  => $uplifters_site_builder_blocks_my_account_on( 'showQuickLinks' ),
	),
	(string) $content
);

// The inner blocks style themselves; the rest is WooCommerce's markup.
$uplifters_site_builder_blocks_my_account_guest = '' !== trim( (string) $content ) && str_contains( $uplifters_site_builder_blocks_my_account_html, trim( (string) $content ) );

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values(). Each entry: attribute, kind
 * (color, number, weight or font), fallback, and for numbers the range.
 */
$uplifters_site_builder_blocks_my_account_spec = array(
	'nav_width'      => array( 'navWidth', 'number', 260, 160, 420 ),
	'gap'            => array( 'gap', 'number', 32, 0, 96 ),
	'nav_bg'         => array( 'navBgColor', 'color', '#f9fafb' ),
	'nav_border'     => array( 'navBorderColor', 'color', '#e5e7eb' ),
	'nav_text'       => array( 'navTextColor', 'color', '#374151' ),
	'nav_hover'      => array( 'navHoverBgColor', 'color', '#f3f4f6' ),
	'nav_active_bg'  => array( 'navActiveBgColor', 'color', '#111827' ),
	'nav_active'     => array( 'navActiveTextColor', 'color', '#ffffff' ),
	'nav_radius'     => array( 'navRadius', 'number', 10, 0, 40 ),
	'card_bg'        => array( 'cardBgColor', 'color', '#ffffff' ),
	'card_border'    => array( 'cardBorderColor', 'color', '#e5e7eb' ),
	'card_radius'    => array( 'cardRadius', 'number', 12, 0, 40 ),
	'table_head'     => array( 'tableHeaderBgColor', 'color', '#f9fafb' ),
	'table_border'   => array( 'tableBorderColor', 'color', '#e5e7eb' ),
	'accent'         => array( 'accentColor', 'color', '#111827' ),
	'button_text'    => array( 'buttonTextColor', 'color', '#ffffff' ),
	'button_radius'  => array( 'buttonRadius', 'number', 8, 0, 999 ),
	'text'           => array( 'textColor', 'color', '#111827' ),
	'muted'          => array( 'mutedColor', 'color', '#6b7280' ),
	'heading_font'   => array( 'headingFontFamily', 'font', 'inherit' ),
	'heading_size'   => array( 'headingFontSize', 'number', 20, 12, 48 ),
	'heading_weight' => array( 'headingFontWeight', 'weight', '700' ),
	'font'           => array( 'fontFamily', 'font', 'inherit' ),
	'font_size'      => array( 'fontSize', 'number', 15, 10, 30 ),
);

$uplifters_site_builder_blocks_my_account_values   = array();
$uplifters_site_builder_blocks_my_account_previous = array();

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_my_account_device ) {
	$uplifters_site_builder_blocks_my_account_v = array();

	foreach ( $uplifters_site_builder_blocks_my_account_spec as $uplifters_site_builder_blocks_my_account_key => $uplifters_site_builder_blocks_my_account_entry ) {
		$uplifters_site_builder_blocks_my_account_fallback = $uplifters_site_builder_blocks_my_account_previous[ $uplifters_site_builder_blocks_my_account_key ] ?? $uplifters_site_builder_blocks_my_account_entry[2];
		$uplifters_site_builder_blocks_my_account_raw      = $uplifters_site_builder_blocks_my_account_util::responsive_value( $attributes, $uplifters_site_builder_blocks_my_account_entry[0], $uplifters_site_builder_blocks_my_account_device, 'font' === $uplifters_site_builder_blocks_my_account_entry[1] ? 'inherit' : $uplifters_site_builder_blocks_my_account_fallback );

		switch ( $uplifters_site_builder_blocks_my_account_entry[1] ) {
			case 'color':
				$uplifters_site_builder_blocks_my_account_v[ $uplifters_site_builder_blocks_my_account_key ] = $uplifters_site_builder_blocks_my_account_util::color( $uplifters_site_builder_blocks_my_account_raw, (string) $uplifters_site_builder_blocks_my_account_fallback );
				break;
			case 'number':
				$uplifters_site_builder_blocks_my_account_v[ $uplifters_site_builder_blocks_my_account_key ] = $uplifters_site_builder_blocks_my_account_util::number( $uplifters_site_builder_blocks_my_account_raw, (int) $uplifters_site_builder_blocks_my_account_fallback, $uplifters_site_builder_blocks_my_account_entry[3], $uplifters_site_builder_blocks_my_account_entry[4] );
				break;
			case 'weight':
				$uplifters_site_builder_blocks_my_account_v[ $uplifters_site_builder_blocks_my_account_key ] = $uplifters_site_builder_blocks_my_account_util::choice( (string) $uplifters_site_builder_blocks_my_account_raw, array( '400', '500', '600', '700', '800' ), (string) $uplifters_site_builder_blocks_my_account_fallback );
				break;
			default:
				$uplifters_site_builder_blocks_my_account_v[ $uplifters_site_builder_blocks_my_account_key ] = \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack( $uplifters_site_builder_blocks_my_account_raw ) ?: 'inherit';
		}
	}

	$uplifters_site_builder_blocks_my_account_values[ $uplifters_site_builder_blocks_my_account_device ] = $uplifters_site_builder_blocks_my_account_v;
	$uplifters_site_builder_blocks_my_account_previous                                                   = $uplifters_site_builder_blocks_my_account_v;
}

/*
 * CSS, scoped to this instance. W is WooCommerce's markup in the block (not
 * the inner blocks): its tables, address cards, forms and buttons, with the
 * floats and widths WooCommerce's own stylesheet gives them undone.
 */
$uplifters_site_builder_blocks_my_account_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-my-account-' );
$uplifters_site_builder_blocks_my_account_s           = '#' . $uplifters_site_builder_blocks_my_account_instance_id;
$uplifters_site_builder_blocks_my_account_p           = $uplifters_site_builder_blocks_my_account_s . ' .' . $uplifters_site_builder_blocks_my_account_prefix . '__';
$uplifters_site_builder_blocks_my_account_w           = $uplifters_site_builder_blocks_my_account_p . 'wc';

$uplifters_site_builder_blocks_my_account_inputs = implode(
	',',
	array_map(
		static fn( string $field ): string => $uplifters_site_builder_blocks_my_account_w . ' ' . $field,
		array( '.input-text', 'input[type="text"]', 'input[type="email"]', 'input[type="password"]', 'input[type="tel"]', 'input[type="number"]', 'select', 'textarea' )
	)
);
$uplifters_site_builder_blocks_my_account_buttons = $uplifters_site_builder_blocks_my_account_w . ' .button,' . $uplifters_site_builder_blocks_my_account_w . ' .woocommerce-Button,' . $uplifters_site_builder_blocks_my_account_w . ' [type="submit"],' . $uplifters_site_builder_blocks_my_account_p . 'button';
$uplifters_site_builder_blocks_my_account_tables  = $uplifters_site_builder_blocks_my_account_w . ' table.shop_table,' . $uplifters_site_builder_blocks_my_account_w . ' table.woocommerce-table';
$uplifters_site_builder_blocks_my_account_cells   = $uplifters_site_builder_blocks_my_account_w . ' table.shop_table :is(th,td),' . $uplifters_site_builder_blocks_my_account_w . ' table.woocommerce-table :is(th,td)';
$uplifters_site_builder_blocks_my_account_cards   = $uplifters_site_builder_blocks_my_account_p . 'latest,' . $uplifters_site_builder_blocks_my_account_p . 'link,' . $uplifters_site_builder_blocks_my_account_w . ' .woocommerce-Address,' . $uplifters_site_builder_blocks_my_account_w . ' .addresses .col-1,' . $uplifters_site_builder_blocks_my_account_w . ' .addresses .col-2';
$uplifters_site_builder_blocks_my_account_textlinks = $uplifters_site_builder_blocks_my_account_w . ' a:not(.button):not(.' . $uplifters_site_builder_blocks_my_account_prefix . '__nav-link):not(.' . $uplifters_site_builder_blocks_my_account_prefix . '__link):not(.' . $uplifters_site_builder_blocks_my_account_prefix . '__button)';
$uplifters_site_builder_blocks_my_account_headings = $uplifters_site_builder_blocks_my_account_w . ' :is(h2,h3),' . $uplifters_site_builder_blocks_my_account_p . 'title';

$uplifters_site_builder_blocks_my_account_css  = $uplifters_site_builder_blocks_my_account_s . '{line-height:1.55;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_s . ',' . $uplifters_site_builder_blocks_my_account_s . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}';

// Layout and navigation.
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'layout{display:grid;grid-template-columns:minmax(0,1fr);align-items:start;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'nav{border:1px solid;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'nav-list{display:flex;flex-direction:row;gap:4px;margin:0;padding:6px;list-style:none;overflow-x:auto;scrollbar-width:thin;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'nav-item{flex:none;margin:0;padding:0;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'nav-link{display:flex;align-items:center;gap:10px;padding:10px 14px;font-weight:500;line-height:1.3;text-decoration:none;white-space:nowrap;transition:background-color .15s ease,color .15s ease;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'nav-link[aria-current="page"]{font-weight:600;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'nav-link:focus-visible{outline:2px solid;outline-offset:2px;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'nav-link svg{flex:none;width:16px;height:16px;fill:currentColor;}';
$uplifters_site_builder_blocks_my_account_css .= '@media(min-width:768px){' . $uplifters_site_builder_blocks_my_account_p . 'layout.has-nav-sidebar ' . '.' . $uplifters_site_builder_blocks_my_account_prefix . '__nav-list{flex-direction:column;padding:8px;overflow:visible;}' . $uplifters_site_builder_blocks_my_account_p . 'layout.has-nav-sidebar .' . $uplifters_site_builder_blocks_my_account_prefix . '__nav-link{white-space:normal;}}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_s . ' .woocommerce-MyAccount-content{float:none;width:auto;min-width:0;margin:0;padding:0;}';

// Dashboard.
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'dashboard{display:flex;flex-direction:column;gap:20px;margin:0 0 20px;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'greeting{margin:0;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_cards . '{border:1px solid;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'latest{padding:20px;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'title{margin:0 0 12px;line-height:1.3;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'order{display:grid;gap:10px;justify-items:start;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'order-head{display:flex;flex-wrap:wrap;align-items:center;gap:10px;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'order-meta{display:flex;flex-wrap:wrap;gap:6px;margin:0;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'empty{margin:0;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'links ul{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'links li{margin:0;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'link{display:flex;align-items:center;gap:10px;height:100%;padding:14px 16px;font-weight:600;line-height:1.3;text-decoration:none;transition:border-color .15s ease;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'link svg{flex:none;width:18px;height:18px;fill:currentColor;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'links.is-menu ul{grid-template-columns:repeat(auto-fill,minmax(200px,1fr));}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'links.is-menu .' . $uplifters_site_builder_blocks_my_account_prefix . '__link{flex-direction:column;align-items:flex-start;gap:14px;padding:20px;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'links.is-menu svg{width:24px;height:24px;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_p . 'link:focus-visible{outline:2px solid;outline-offset:2px;}';
$uplifters_site_builder_blocks_my_account_css .= \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\AccountEnhance\OrderStatus::css( $uplifters_site_builder_blocks_my_account_p . 'status' );

// WooCommerce's markup: headings, links, notices.
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_w . ' :is(h2,h3){margin:0 0 14px;line-height:1.3;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_textlinks . '{text-decoration:underline;text-underline-offset:2px;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_w . ' .woocommerce-notices-wrapper:not(:empty){margin:0 0 16px;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_w . ' mark{padding:0;background:none;color:inherit;font-weight:600;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_w . ' address{margin:0;font-style:normal;line-height:1.65;}';

// Tables.
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_tables . '{width:100%;margin:0 0 20px;border:0;border-collapse:collapse;border-radius:0;font-size:inherit;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_cells . '{padding:12px 14px;border:0;border-bottom:1px solid;text-align:left;vertical-align:middle;line-height:1.45;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_w . ' table :is(thead th){font-size:.88em;font-weight:600;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_w . ' table .button{min-height:34px;margin:2px 4px 2px 0;padding:0 12px;font-size:.9em;}';

if ( 'striped' === $uplifters_site_builder_blocks_my_account_table ) {
	$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_cells . '{border-bottom:0;}';
}

if ( 'boxed' === $uplifters_site_builder_blocks_my_account_table ) {
	$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_tables . '{border:1px solid;border-collapse:separate;border-spacing:0;overflow:hidden;}';
	$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_w . ' table tr:last-child>:is(th,td){border-bottom:0;}';
}

// Phones: the orders table and other responsive tables become cards.
$uplifters_site_builder_blocks_my_account_r    = $uplifters_site_builder_blocks_my_account_w . ' table.shop_table_responsive';
$uplifters_site_builder_blocks_my_account_css .= '@media(max-width:767px){';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_r . '{border:0;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_r . ' thead{display:none;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_r . ' tbody tr{display:block;margin:0 0 12px;padding:6px 0;border:1px solid;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_r . ' tbody :is(th,td){display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 12px;padding:8px 14px;border:0;background:none;text-align:right !important;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_r . ' tbody :is(th,td)::before{content:attr(data-title);float:none;font-weight:600;text-align:left;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_r . ' tbody :is(th,td):not([data-title])::before{content:none;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_r . ' tbody .woocommerce-orders-table__cell-order-actions{justify-content:flex-start;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_r . ' tbody .woocommerce-orders-table__cell-order-actions::before{content:none;}';
$uplifters_site_builder_blocks_my_account_css .= '}';

// Address cards.
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_w . ' .addresses{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;margin:0 0 20px;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_w . ' .addresses::before,' . $uplifters_site_builder_blocks_my_account_w . ' .addresses::after{content:none;display:none;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_w . ' .addresses>*{float:none;width:auto;max-width:none;margin:0;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_w . ' .woocommerce-Address{padding:20px;}';
$uplifters_site_builder_blocks_my_account_css .= '@media(min-width:768px){' . $uplifters_site_builder_blocks_my_account_w . ' .addresses{grid-template-columns:repeat(2,minmax(0,1fr));}}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_w . ' .woocommerce-Address-title{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin:0 0 12px;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_w . ' .woocommerce-Address-title::before,' . $uplifters_site_builder_blocks_my_account_w . ' .woocommerce-Address-title::after{content:none;display:none;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_w . ' .woocommerce-Address-title :is(h2,h3){margin:0;float:none;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_w . ' .woocommerce-Address-title .edit{float:none;font-weight:600;}';

// Forms: account details, addresses, lost password.
$uplifters_site_builder_blocks_my_account_flow  = $uplifters_site_builder_blocks_my_account_w . ' form.edit-account,' . $uplifters_site_builder_blocks_my_account_w . ' .woocommerce-address-fields__field-wrapper';
$uplifters_site_builder_blocks_my_account_css  .= $uplifters_site_builder_blocks_my_account_flow . '{display:flex;flex-wrap:wrap;column-gap:16px;}';
$uplifters_site_builder_blocks_my_account_css  .= $uplifters_site_builder_blocks_my_account_w . ' form.edit-account>*,' . $uplifters_site_builder_blocks_my_account_w . ' .woocommerce-address-fields__field-wrapper>*{flex:1 1 100%;min-width:0;}';
$uplifters_site_builder_blocks_my_account_css  .= $uplifters_site_builder_blocks_my_account_w . ' .form-row-first,' . $uplifters_site_builder_blocks_my_account_w . ' .form-row-last{flex:1 1 calc(50% - 8px);min-width:200px;}';
$uplifters_site_builder_blocks_my_account_css  .= $uplifters_site_builder_blocks_my_account_w . ' form .clear{flex-basis:100%;height:0;}';
$uplifters_site_builder_blocks_my_account_css  .= $uplifters_site_builder_blocks_my_account_w . ' .form-row{display:block;float:none;width:auto;margin:0 0 16px;padding:0;}';
$uplifters_site_builder_blocks_my_account_css  .= $uplifters_site_builder_blocks_my_account_w . ' .form-row label{display:block;margin:0 0 6px;font-weight:600;font-size:.93em;line-height:1.4;}';
$uplifters_site_builder_blocks_my_account_css  .= $uplifters_site_builder_blocks_my_account_w . ' .form-row .woocommerce-form__label-for-checkbox{display:inline-flex;align-items:center;gap:8px;font-weight:400;}';
$uplifters_site_builder_blocks_my_account_css  .= $uplifters_site_builder_blocks_my_account_w . ' fieldset{margin:8px 0 16px;padding:0;border:0;}';
$uplifters_site_builder_blocks_my_account_css  .= $uplifters_site_builder_blocks_my_account_w . ' legend{margin:0 0 12px;padding:0;font-weight:700;}';
$uplifters_site_builder_blocks_my_account_css  .= $uplifters_site_builder_blocks_my_account_w . ' .required{color:#b91c1c;text-decoration:none;border:0;}';
$uplifters_site_builder_blocks_my_account_css  .= $uplifters_site_builder_blocks_my_account_inputs . '{display:block;width:100%;min-height:44px;margin:0;padding:10px 12px;border:1px solid;border-radius:8px;background-color:#ffffff;color:inherit;box-shadow:none;font:inherit;line-height:1.4;}';
$uplifters_site_builder_blocks_my_account_css  .= $uplifters_site_builder_blocks_my_account_w . ' textarea{min-height:96px;}';
$uplifters_site_builder_blocks_my_account_css  .= $uplifters_site_builder_blocks_my_account_w . ' :is(input,select,textarea,button,a):focus-visible{outline:2px solid;outline-offset:2px;}';
$uplifters_site_builder_blocks_my_account_css  .= $uplifters_site_builder_blocks_my_account_w . ' .woocommerce-pagination{display:flex;flex-wrap:wrap;gap:8px;}';

// Buttons.
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_buttons . '{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:42px;padding:0 18px;border:0;font:inherit;font-weight:600;line-height:1.2;text-decoration:none;cursor:pointer;transition:opacity .15s ease;}';
$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_w . ' .button:hover,' . $uplifters_site_builder_blocks_my_account_w . ' [type="submit"]:hover,' . $uplifters_site_builder_blocks_my_account_p . 'button:hover{opacity:.9;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_my_account_device => $uplifters_site_builder_blocks_my_account_media ) {
	$uplifters_site_builder_blocks_my_account_v      = $uplifters_site_builder_blocks_my_account_values[ $uplifters_site_builder_blocks_my_account_device ];
	$uplifters_site_builder_blocks_my_account_inner  = max( 0, $uplifters_site_builder_blocks_my_account_v['nav_radius'] - 4 );
	$uplifters_site_builder_blocks_my_account_css   .= $uplifters_site_builder_blocks_my_account_media;
	$uplifters_site_builder_blocks_my_account_css   .= $uplifters_site_builder_blocks_my_account_s . '{color:' . $uplifters_site_builder_blocks_my_account_v['text'] . ';font-family:' . $uplifters_site_builder_blocks_my_account_v['font'] . ';font-size:' . $uplifters_site_builder_blocks_my_account_v['font_size'] . 'px;}';
	$uplifters_site_builder_blocks_my_account_css   .= $uplifters_site_builder_blocks_my_account_p . 'layout{gap:' . $uplifters_site_builder_blocks_my_account_v['gap'] . 'px;}';
	$uplifters_site_builder_blocks_my_account_css   .= $uplifters_site_builder_blocks_my_account_p . 'nav{background-color:' . $uplifters_site_builder_blocks_my_account_v['nav_bg'] . ';border-color:' . $uplifters_site_builder_blocks_my_account_v['nav_border'] . ';border-radius:' . $uplifters_site_builder_blocks_my_account_v['nav_radius'] . 'px;}';
	$uplifters_site_builder_blocks_my_account_css   .= $uplifters_site_builder_blocks_my_account_p . 'nav-link{color:' . $uplifters_site_builder_blocks_my_account_v['nav_text'] . ';border-radius:' . $uplifters_site_builder_blocks_my_account_inner . 'px;}';
	$uplifters_site_builder_blocks_my_account_css   .= $uplifters_site_builder_blocks_my_account_p . 'nav-link:hover{background-color:' . $uplifters_site_builder_blocks_my_account_v['nav_hover'] . ';}';
	$uplifters_site_builder_blocks_my_account_css   .= $uplifters_site_builder_blocks_my_account_p . 'nav-link[aria-current="page"]{background-color:' . $uplifters_site_builder_blocks_my_account_v['nav_active_bg'] . ';color:' . $uplifters_site_builder_blocks_my_account_v['nav_active'] . ';}';
	$uplifters_site_builder_blocks_my_account_css   .= $uplifters_site_builder_blocks_my_account_cards . '{background-color:' . $uplifters_site_builder_blocks_my_account_v['card_bg'] . ';border-color:' . $uplifters_site_builder_blocks_my_account_v['card_border'] . ';border-radius:' . $uplifters_site_builder_blocks_my_account_v['card_radius'] . 'px;box-shadow:' . $uplifters_site_builder_blocks_my_account_shadow . ';}';
	$uplifters_site_builder_blocks_my_account_css   .= $uplifters_site_builder_blocks_my_account_p . 'link{color:' . $uplifters_site_builder_blocks_my_account_v['text'] . ';}';
	$uplifters_site_builder_blocks_my_account_css   .= $uplifters_site_builder_blocks_my_account_p . 'link:hover{border-color:' . $uplifters_site_builder_blocks_my_account_v['accent'] . ';}';
	$uplifters_site_builder_blocks_my_account_css   .= $uplifters_site_builder_blocks_my_account_p . 'order-meta,' . $uplifters_site_builder_blocks_my_account_p . 'empty{color:' . $uplifters_site_builder_blocks_my_account_v['muted'] . ';}';
	$uplifters_site_builder_blocks_my_account_css   .= $uplifters_site_builder_blocks_my_account_headings . '{color:' . $uplifters_site_builder_blocks_my_account_v['text'] . ';font-family:' . $uplifters_site_builder_blocks_my_account_v['heading_font'] . ';font-size:' . $uplifters_site_builder_blocks_my_account_v['heading_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_my_account_v['heading_weight'] . ';}';
	$uplifters_site_builder_blocks_my_account_css   .= $uplifters_site_builder_blocks_my_account_textlinks . ',' . $uplifters_site_builder_blocks_my_account_p . 'greeting a,' . $uplifters_site_builder_blocks_my_account_p . 'empty a{color:' . $uplifters_site_builder_blocks_my_account_v['accent'] . ';}';
	$uplifters_site_builder_blocks_my_account_css   .= $uplifters_site_builder_blocks_my_account_buttons . '{background-color:' . $uplifters_site_builder_blocks_my_account_v['accent'] . ';color:' . $uplifters_site_builder_blocks_my_account_v['button_text'] . ';border-radius:' . $uplifters_site_builder_blocks_my_account_v['button_radius'] . 'px;}';
	$uplifters_site_builder_blocks_my_account_css   .= $uplifters_site_builder_blocks_my_account_inputs . '{border-color:' . $uplifters_site_builder_blocks_my_account_v['table_border'] . ';}';
	$uplifters_site_builder_blocks_my_account_css   .= $uplifters_site_builder_blocks_my_account_w . ' input[type="checkbox"],' . $uplifters_site_builder_blocks_my_account_w . ' input[type="radio"]{accent-color:' . $uplifters_site_builder_blocks_my_account_v['accent'] . ';}';
	$uplifters_site_builder_blocks_my_account_css   .= $uplifters_site_builder_blocks_my_account_cells . '{border-color:' . $uplifters_site_builder_blocks_my_account_v['table_border'] . ';}';
	$uplifters_site_builder_blocks_my_account_css   .= $uplifters_site_builder_blocks_my_account_w . ' table thead th{background-color:' . $uplifters_site_builder_blocks_my_account_v['table_head'] . ';}';

	if ( 'striped' === $uplifters_site_builder_blocks_my_account_table ) {
		$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_w . ' table tbody tr:nth-child(even)>:is(th,td){background-color:' . $uplifters_site_builder_blocks_my_account_v['table_head'] . ';}';
	}

	if ( 'boxed' === $uplifters_site_builder_blocks_my_account_table ) {
		$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_tables . '{border-color:' . $uplifters_site_builder_blocks_my_account_v['table_border'] . ';border-radius:' . $uplifters_site_builder_blocks_my_account_v['card_radius'] . 'px;}';
	}

	if ( 'mobile' === $uplifters_site_builder_blocks_my_account_device ) {
		$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_r . ' tbody tr{background-color:' . $uplifters_site_builder_blocks_my_account_v['card_bg'] . ';border-color:' . $uplifters_site_builder_blocks_my_account_v['table_border'] . ';border-radius:' . $uplifters_site_builder_blocks_my_account_v['card_radius'] . 'px;}';
		$uplifters_site_builder_blocks_my_account_css .= $uplifters_site_builder_blocks_my_account_r . ' tbody :is(th,td)::before{color:' . $uplifters_site_builder_blocks_my_account_v['muted'] . ';}';
	} else {
		$uplifters_site_builder_blocks_my_account_css .= '@media(min-width:768px){' . $uplifters_site_builder_blocks_my_account_p . 'layout.has-nav-sidebar{grid-template-columns:' . $uplifters_site_builder_blocks_my_account_v['nav_width'] . 'px minmax(0,1fr);}}';
	}

	$uplifters_site_builder_blocks_my_account_css .= '' !== $uplifters_site_builder_blocks_my_account_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_my_account_css );

$uplifters_site_builder_blocks_my_account_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'    => $uplifters_site_builder_blocks_my_account_instance_id,
		'class' => $uplifters_site_builder_blocks_my_account_prefix . ' is-nav-' . $uplifters_site_builder_blocks_my_account_layout . ' is-table-' . $uplifters_site_builder_blocks_my_account_table,
	)
);
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_my_account_wrapper_attributes, array() );
	?>
>
	<?php
	// WooCommerce's scripts look for its "woocommerce" wrapper, as its shortcode prints it.
	printf(
		'<div class="%s">',
		esc_attr( $uplifters_site_builder_blocks_my_account_guest ? $uplifters_site_builder_blocks_my_account_prefix . '__guest' : 'woocommerce ' . $uplifters_site_builder_blocks_my_account_prefix . '__wc' )
	);
	echo $uplifters_site_builder_blocks_my_account_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- WooCommerce's account output and the block's templates, escaped where they are built.
	echo '</div>';
	?>
</div>
