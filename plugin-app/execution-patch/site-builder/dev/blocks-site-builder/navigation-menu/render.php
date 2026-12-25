<?php
/**
 * Server-side render callback for the Navigation Menu block.
 *
 * A WordPress menu (a block menu or a classic menu location, MenuItems; the
 * site's pages while it has neither) as a nested list, printed here so every link works without JavaScript: up to
 * three levels, the current page marked with aria-current="page" and its
 * parents highlighted, and a New or Sale badge on items with the CSS class
 * uplifters-site-builder-blocks-badge-new or -sale.
 *
 * view.js opens the submenus on hover or on click (touch always taps),
 * moves through them with the arrow keys and closes them with Escape,
 * focus going back to the parent. Below the mobile breakpoint the list hides
 * behind a toggle that opens the page's Off-canvas Menu, or, without one,
 * folds the list open under it. Without JavaScript every link shows: the
 * submenus open on hover and focus, and on small screens the whole list
 * shows, stacked.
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

$uplifters_site_builder_blocks_navigation_menu_util   = \UpliftersSiteBuilderBlocks\BlocksRoute\BlockValues::class;
$uplifters_site_builder_blocks_navigation_menu_menus  = \UpliftersSiteBuilderBlocks\Modules\SiteBuilder\HeaderEnhance\MenuItems::class;
$uplifters_site_builder_blocks_navigation_menu_prefix = 'uplifters-site-builder-blocks-navigation-menu';

$uplifters_site_builder_blocks_navigation_menu_source = $uplifters_site_builder_blocks_navigation_menu_util::choice( $attributes['source'] ?? 'navigation', array( 'navigation', 'location' ), 'navigation' );

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_navigation_menu_args = (array) apply_filters(
	'uplifters_site_builder_blocks_navigation_menu_render_args',
	array(
		'items'      => $uplifters_site_builder_blocks_navigation_menu_menus::tree( $uplifters_site_builder_blocks_navigation_menu_source, absint( $attributes['navigationId'] ?? 0 ), sanitize_key( (string) ( $attributes['location'] ?? '' ) ), 3 ),
		'open_on'    => $uplifters_site_builder_blocks_navigation_menu_util::choice( $attributes['openOn'] ?? 'hover', array( 'hover', 'click' ), 'hover' ),
		'breakpoint' => $uplifters_site_builder_blocks_navigation_menu_util::number( $attributes['mobileBreakpoint'] ?? 1024, 1024, 0, 2400 ),
		'mobile'     => $uplifters_site_builder_blocks_navigation_menu_util::choice( $attributes['mobileBehavior'] ?? 'offcanvas', array( 'offcanvas', 'collapse' ), 'offcanvas' ),
		'badges'     => ! isset( $attributes['showBadges'] ) || (bool) $attributes['showBadges'],
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_navigation_menu_items = (array) $uplifters_site_builder_blocks_navigation_menu_args['items'];

if ( ! $uplifters_site_builder_blocks_navigation_menu_items ) {
	return;
}

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it.
 */
$uplifters_site_builder_blocks_navigation_menu_spec = array(
	'align'         => array( 'alignment', 'align', 'left' ),
	'gap'           => array( 'itemGap', 'number', 28, 0, 80 ),
	'padding_y'     => array( 'itemPaddingY', 'number', 10, 0, 40 ),
	'link'          => array( 'linkColor', 'color', '#111827' ),
	'hover'         => array( 'hoverColor', 'color', '#2563eb' ),
	'active'        => array( 'activeColor', 'color', '#2563eb' ),
	'dropdown_bg'   => array( 'dropdownBgColor', 'color', '#ffffff' ),
	'dropdown_link' => array( 'dropdownLinkColor', 'color', '#374151' ),
	'dropdown_w'    => array( 'dropdownWidth', 'number', 220, 140, 480 ),
	'dropdown_r'    => array( 'dropdownRadius', 'number', 10, 0, 32 ),
	'badge_new'     => array( 'badgeNewBgColor', 'color', '#2563eb' ),
	'badge_sale'    => array( 'badgeSaleBgColor', 'color', '#dc2626' ),
	'badge_text'    => array( 'badgeTextColor', 'color', '#ffffff' ),
	'toggle'        => array( 'toggleColor', 'color', '#111827' ),
	'font'          => array( 'fontFamily', 'font', 'inherit' ),
	'font_size'     => array( 'fontSize', 'number', 15, 10, 30 ),
	'font_weight'   => array( 'fontWeight', 'weight', '500' ),
);

$uplifters_site_builder_blocks_navigation_menu_values   = array();
$uplifters_site_builder_blocks_navigation_menu_previous = array();

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_navigation_menu_device ) {
	$uplifters_site_builder_blocks_navigation_menu_v = array();

	foreach ( $uplifters_site_builder_blocks_navigation_menu_spec as $uplifters_site_builder_blocks_navigation_menu_key => $uplifters_site_builder_blocks_navigation_menu_entry ) {
		$uplifters_site_builder_blocks_navigation_menu_fallback = $uplifters_site_builder_blocks_navigation_menu_previous[ $uplifters_site_builder_blocks_navigation_menu_key ] ?? $uplifters_site_builder_blocks_navigation_menu_entry[2];
		$uplifters_site_builder_blocks_navigation_menu_raw      = $uplifters_site_builder_blocks_navigation_menu_util::responsive_value( $attributes, $uplifters_site_builder_blocks_navigation_menu_entry[0], $uplifters_site_builder_blocks_navigation_menu_device, 'font' === $uplifters_site_builder_blocks_navigation_menu_entry[1] ? 'inherit' : $uplifters_site_builder_blocks_navigation_menu_fallback );

		switch ( $uplifters_site_builder_blocks_navigation_menu_entry[1] ) {
			case 'color':
				$uplifters_site_builder_blocks_navigation_menu_v[ $uplifters_site_builder_blocks_navigation_menu_key ] = $uplifters_site_builder_blocks_navigation_menu_util::color( $uplifters_site_builder_blocks_navigation_menu_raw, (string) $uplifters_site_builder_blocks_navigation_menu_fallback );
				break;
			case 'number':
				$uplifters_site_builder_blocks_navigation_menu_v[ $uplifters_site_builder_blocks_navigation_menu_key ] = $uplifters_site_builder_blocks_navigation_menu_util::number( $uplifters_site_builder_blocks_navigation_menu_raw, (int) $uplifters_site_builder_blocks_navigation_menu_fallback, $uplifters_site_builder_blocks_navigation_menu_entry[3], $uplifters_site_builder_blocks_navigation_menu_entry[4] );
				break;
			case 'weight':
				$uplifters_site_builder_blocks_navigation_menu_v[ $uplifters_site_builder_blocks_navigation_menu_key ] = $uplifters_site_builder_blocks_navigation_menu_util::choice( (string) $uplifters_site_builder_blocks_navigation_menu_raw, array( '400', '500', '600', '700', '800' ), (string) $uplifters_site_builder_blocks_navigation_menu_fallback );
				break;
			case 'align':
				$uplifters_site_builder_blocks_navigation_menu_v[ $uplifters_site_builder_blocks_navigation_menu_key ] = $uplifters_site_builder_blocks_navigation_menu_util::choice( (string) $uplifters_site_builder_blocks_navigation_menu_raw, array_keys( $uplifters_site_builder_blocks_navigation_menu_util::JUSTIFY ), (string) $uplifters_site_builder_blocks_navigation_menu_fallback );
				break;
			default:
				$uplifters_site_builder_blocks_navigation_menu_v[ $uplifters_site_builder_blocks_navigation_menu_key ] = \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack( $uplifters_site_builder_blocks_navigation_menu_raw ) ?: 'inherit';
		}
	}

	$uplifters_site_builder_blocks_navigation_menu_values[ $uplifters_site_builder_blocks_navigation_menu_device ] = $uplifters_site_builder_blocks_navigation_menu_v;
	$uplifters_site_builder_blocks_navigation_menu_previous                                                         = $uplifters_site_builder_blocks_navigation_menu_v;
}

/*
 * CSS, scoped to this instance. Wide screens: a row with dropdowns; below
 * the breakpoint: a stacked list, hidden behind the toggle once view.js runs.
 */
$uplifters_site_builder_blocks_navigation_menu_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-navigation-menu-' );
$uplifters_site_builder_blocks_navigation_menu_s           = '#' . $uplifters_site_builder_blocks_navigation_menu_instance_id;
$uplifters_site_builder_blocks_navigation_menu_p           = $uplifters_site_builder_blocks_navigation_menu_s . ' .' . $uplifters_site_builder_blocks_navigation_menu_prefix . '__';
$uplifters_site_builder_blocks_navigation_menu_breakpoint  = (int) $uplifters_site_builder_blocks_navigation_menu_args['breakpoint'];
$uplifters_site_builder_blocks_navigation_menu_shadow      = $uplifters_site_builder_blocks_navigation_menu_util::SHADOWS[ $uplifters_site_builder_blocks_navigation_menu_util::choice( $attributes['dropdownShadow'] ?? 'soft', array_keys( $uplifters_site_builder_blocks_navigation_menu_util::SHADOWS ), 'soft' ) ];
$uplifters_site_builder_blocks_navigation_menu_wide        = '@media(min-width:' . ( $uplifters_site_builder_blocks_navigation_menu_breakpoint + 1 ) . 'px){';
$uplifters_site_builder_blocks_navigation_menu_narrow      = '@media(max-width:' . $uplifters_site_builder_blocks_navigation_menu_breakpoint . 'px){';
$uplifters_site_builder_blocks_navigation_menu_sub         = $uplifters_site_builder_blocks_navigation_menu_p . 'sub';

$uplifters_site_builder_blocks_navigation_menu_css  = $uplifters_site_builder_blocks_navigation_menu_s . '{position:relative;line-height:1.4;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'list,' . $uplifters_site_builder_blocks_navigation_menu_sub . '{margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'item{position:relative;margin:0;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'row{display:flex;align-items:center;gap:2px;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'link{display:inline-flex;align-items:center;gap:8px;text-decoration:none;transition:color .15s ease;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'link:focus-visible,' . $uplifters_site_builder_blocks_navigation_menu_p . 'sub-toggle:focus-visible,' . $uplifters_site_builder_blocks_navigation_menu_p . 'toggle:focus-visible{outline:2px solid currentColor;outline-offset:2px;border-radius:3px;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'sub-toggle,' . $uplifters_site_builder_blocks_navigation_menu_p . 'toggle{display:inline-flex;align-items:center;justify-content:center;margin:0;padding:0;border:0;background:transparent;color:inherit;font:inherit;cursor:pointer;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'sub-toggle{width:24px;height:24px;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'sub-toggle svg{width:12px;height:12px;fill:currentColor;transition:transform .15s ease;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'sub-toggle[aria-expanded="true"] svg{transform:rotate(180deg);}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'badge{display:inline-flex;align-items:center;padding:1px 7px;border-radius:999px;font-size:.7em;font-weight:700;line-height:1.5;letter-spacing:.02em;text-transform:uppercase;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'toggle{display:none;width:44px;height:44px;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'toggle svg{width:24px;height:24px;fill:currentColor;}';

// Wide screens: a row, with dropdown panels.
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_wide;
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'list{display:flex;flex-wrap:wrap;align-items:center;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_sub . '{position:absolute;top:100%;left:0;z-index:1000;padding:8px 0;visibility:hidden;opacity:0;transform:translateY(6px);transition:opacity .15s ease,transform .15s ease,visibility 0s linear .15s;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_sub . ' ' . '.' . $uplifters_site_builder_blocks_navigation_menu_prefix . '__sub{top:-8px;left:100%;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_sub . '.is-flipped{left:auto;right:0;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_sub . ' .' . $uplifters_site_builder_blocks_navigation_menu_prefix . '__sub.is-flipped{right:100%;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_sub . ' .' . $uplifters_site_builder_blocks_navigation_menu_prefix . '__row{justify-content:space-between;padding:0 8px 0 0;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_sub . ' .' . $uplifters_site_builder_blocks_navigation_menu_prefix . '__link{flex:1 1 auto;padding:8px 16px;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_sub . ' .' . $uplifters_site_builder_blocks_navigation_menu_prefix . '__sub-toggle svg{transform:rotate(-90deg);}';
// Without JavaScript, or opening on hover: hover and keyboard focus show a submenu.
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_s . ':not(.is-ready) .' . $uplifters_site_builder_blocks_navigation_menu_prefix . '__item:is(:hover,:focus-within)>.' . $uplifters_site_builder_blocks_navigation_menu_prefix . '__sub,' . $uplifters_site_builder_blocks_navigation_menu_sub . '.is-open{visibility:visible;opacity:1;transform:none;transition-delay:0s;}';
$uplifters_site_builder_blocks_navigation_menu_css .= '}';

// Narrow screens: stacked; behind the toggle once view.js runs.
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_narrow;
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'list{display:flex;flex-direction:column;align-items:stretch;gap:0 !important;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'row{justify-content:space-between;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'sub-toggle{width:40px;height:40px;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_sub . '{padding-left:16px;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_s . '.is-ready .' . $uplifters_site_builder_blocks_navigation_menu_prefix . '__toggle{display:inline-flex;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_s . '.is-ready .' . $uplifters_site_builder_blocks_navigation_menu_prefix . '__list{display:none;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_s . '.is-ready.is-expanded .' . $uplifters_site_builder_blocks_navigation_menu_prefix . '__list{display:flex;position:absolute;top:100%;left:0;right:0;z-index:1000;min-width:240px;padding:8px 16px;}';
$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_s . '.is-ready .' . $uplifters_site_builder_blocks_navigation_menu_prefix . '__sub:not(.is-open){display:none;}';
$uplifters_site_builder_blocks_navigation_menu_css .= '}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_navigation_menu_device => $uplifters_site_builder_blocks_navigation_menu_media ) {
	$uplifters_site_builder_blocks_navigation_menu_v = $uplifters_site_builder_blocks_navigation_menu_values[ $uplifters_site_builder_blocks_navigation_menu_device ];

	$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_media;
	$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_s . '{display:flex;justify-content:' . $uplifters_site_builder_blocks_navigation_menu_util::JUSTIFY[ $uplifters_site_builder_blocks_navigation_menu_v['align'] ] . ';font-family:' . $uplifters_site_builder_blocks_navigation_menu_v['font'] . ';font-size:' . $uplifters_site_builder_blocks_navigation_menu_v['font_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_navigation_menu_v['font_weight'] . ';}';
	$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'list{gap:0 ' . $uplifters_site_builder_blocks_navigation_menu_v['gap'] . 'px;justify-content:' . $uplifters_site_builder_blocks_navigation_menu_util::JUSTIFY[ $uplifters_site_builder_blocks_navigation_menu_v['align'] ] . ';}';
	$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'list>li>.' . $uplifters_site_builder_blocks_navigation_menu_prefix . '__row>.' . $uplifters_site_builder_blocks_navigation_menu_prefix . '__link{padding-top:' . $uplifters_site_builder_blocks_navigation_menu_v['padding_y'] . 'px;padding-bottom:' . $uplifters_site_builder_blocks_navigation_menu_v['padding_y'] . 'px;}';
	$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'link,' . $uplifters_site_builder_blocks_navigation_menu_p . 'sub-toggle{color:' . $uplifters_site_builder_blocks_navigation_menu_v['link'] . ';}';
	$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'link:hover,' . $uplifters_site_builder_blocks_navigation_menu_p . 'row:hover>.' . $uplifters_site_builder_blocks_navigation_menu_prefix . '__sub-toggle{color:' . $uplifters_site_builder_blocks_navigation_menu_v['hover'] . ';}';
	$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'link[aria-current="page"],' . $uplifters_site_builder_blocks_navigation_menu_p . 'item.is-ancestor>.' . $uplifters_site_builder_blocks_navigation_menu_prefix . '__row>.' . $uplifters_site_builder_blocks_navigation_menu_prefix . '__link{color:' . $uplifters_site_builder_blocks_navigation_menu_v['active'] . ';}';
	$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_sub . ' .' . $uplifters_site_builder_blocks_navigation_menu_prefix . '__link,' . $uplifters_site_builder_blocks_navigation_menu_sub . ' .' . $uplifters_site_builder_blocks_navigation_menu_prefix . '__sub-toggle{color:' . $uplifters_site_builder_blocks_navigation_menu_v['dropdown_link'] . ';}';
	$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_sub . ' .' . $uplifters_site_builder_blocks_navigation_menu_prefix . '__link:hover{color:' . $uplifters_site_builder_blocks_navigation_menu_v['hover'] . ';}';
	$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_sub . ' .' . $uplifters_site_builder_blocks_navigation_menu_prefix . '__link[aria-current="page"]{color:' . $uplifters_site_builder_blocks_navigation_menu_v['active'] . ';}';
	$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_wide . $uplifters_site_builder_blocks_navigation_menu_sub . '{width:' . $uplifters_site_builder_blocks_navigation_menu_v['dropdown_w'] . 'px;background-color:' . $uplifters_site_builder_blocks_navigation_menu_v['dropdown_bg'] . ';border-radius:' . $uplifters_site_builder_blocks_navigation_menu_v['dropdown_r'] . 'px;box-shadow:' . $uplifters_site_builder_blocks_navigation_menu_shadow . ';}}';
	// Folded open, the list is in line with the button, so it never runs off the screen.
	$uplifters_site_builder_blocks_navigation_menu_place = array(
		'left'   => 'left:0;right:auto;transform:none;',
		'center' => 'left:50%;right:auto;transform:translateX(-50%);',
		'right'  => 'left:auto;right:0;transform:none;',
	)[ $uplifters_site_builder_blocks_navigation_menu_v['align'] ];

	$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_narrow . $uplifters_site_builder_blocks_navigation_menu_s . '.is-ready.is-expanded .' . $uplifters_site_builder_blocks_navigation_menu_prefix . '__list{' . $uplifters_site_builder_blocks_navigation_menu_place . 'background-color:' . $uplifters_site_builder_blocks_navigation_menu_v['dropdown_bg'] . ';border-radius:' . $uplifters_site_builder_blocks_navigation_menu_v['dropdown_r'] . 'px;box-shadow:' . $uplifters_site_builder_blocks_navigation_menu_shadow . ';}}';
	$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'badge.is-new{background-color:' . $uplifters_site_builder_blocks_navigation_menu_v['badge_new'] . ';color:' . $uplifters_site_builder_blocks_navigation_menu_v['badge_text'] . ';}';
	$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'badge.is-sale{background-color:' . $uplifters_site_builder_blocks_navigation_menu_v['badge_sale'] . ';color:' . $uplifters_site_builder_blocks_navigation_menu_v['badge_text'] . ';}';
	$uplifters_site_builder_blocks_navigation_menu_css .= $uplifters_site_builder_blocks_navigation_menu_p . 'toggle{color:' . $uplifters_site_builder_blocks_navigation_menu_v['toggle'] . ';}';
	$uplifters_site_builder_blocks_navigation_menu_css .= '' !== $uplifters_site_builder_blocks_navigation_menu_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_navigation_menu_css );

$uplifters_site_builder_blocks_navigation_menu_badges = array(
	'new'  => __( 'New', 'uplifters-site-builder-blocks' ),
	'sale' => __( 'Sale', 'uplifters-site-builder-blocks' ),
);

$uplifters_site_builder_blocks_navigation_menu_chevron = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708"></path></svg>';

/*
 * The list, level by level.
 */
$uplifters_site_builder_blocks_navigation_menu_list = static function ( array $items, int $level ) use ( &$uplifters_site_builder_blocks_navigation_menu_list, $uplifters_site_builder_blocks_navigation_menu_prefix, $uplifters_site_builder_blocks_navigation_menu_instance_id, $uplifters_site_builder_blocks_navigation_menu_args, $uplifters_site_builder_blocks_navigation_menu_badges, $uplifters_site_builder_blocks_navigation_menu_chevron ): string {
	static $uplifters_site_builder_blocks_navigation_menu_count = 0;

	$html = '';

	foreach ( $items as $item ) {
		$children = ! empty( $item['children'] ) && is_array( $item['children'] ) ? $item['children'] : array();
		$classes  = $uplifters_site_builder_blocks_navigation_menu_prefix . '__item' . ( $children ? ' has-children' : '' ) . ( ! empty( $item['current'] ) ? ' is-current' : '' ) . ( ! empty( $item['ancestor'] ) ? ' is-ancestor' : '' );
		$label    = (string) $item['label'];
		$badge    = ! empty( $uplifters_site_builder_blocks_navigation_menu_args['badges'] ) && isset( $uplifters_site_builder_blocks_navigation_menu_badges[ $item['badge'] ?? '' ] ) ? (string) $item['badge'] : '';

		$html .= '<li class="' . esc_attr( $classes ) . '"><div class="' . esc_attr( $uplifters_site_builder_blocks_navigation_menu_prefix . '__row' ) . '">';
		$html .= '<a class="' . esc_attr( $uplifters_site_builder_blocks_navigation_menu_prefix . '__link' ) . '" href="' . esc_url( '' !== (string) $item['url'] ? (string) $item['url'] : '#' ) . '"' . ( ! empty( $item['current'] ) ? ' aria-current="page"' : '' ) . ( ! empty( $item['new_tab'] ) ? ' target="_blank" rel="noopener"' : '' ) . '>';
		$html .= '<span>' . esc_html( $label ) . '</span>';

		if ( '' !== $badge ) {
			$html .= '<span class="' . esc_attr( $uplifters_site_builder_blocks_navigation_menu_prefix . '__badge is-' . $badge ) . '">' . esc_html( $uplifters_site_builder_blocks_navigation_menu_badges[ $badge ] ) . '</span>';
		}

		$html .= '</a>';

		if ( $children ) {
			$sub_id = $uplifters_site_builder_blocks_navigation_menu_instance_id . '-sub-' . ( ++$uplifters_site_builder_blocks_navigation_menu_count );
			/* translators: %s: menu item label. */
			$html .= '<button type="button" class="' . esc_attr( $uplifters_site_builder_blocks_navigation_menu_prefix . '__sub-toggle' ) . '" aria-expanded="false" aria-controls="' . esc_attr( $sub_id ) . '" aria-label="' . esc_attr( sprintf( __( '%s submenu', 'uplifters-site-builder-blocks' ), $label ) ) . '">' . $uplifters_site_builder_blocks_navigation_menu_chevron . '</button>';
		}

		$html .= '</div>';

		if ( $children ) {
			$html .= '<ul class="' . esc_attr( $uplifters_site_builder_blocks_navigation_menu_prefix . '__sub' ) . '" id="' . esc_attr( $sub_id ) . '" data-level="' . esc_attr( (string) ( $level + 1 ) ) . '">' . $uplifters_site_builder_blocks_navigation_menu_list( $children, $level + 1 ) . '</ul>';
		}

		$html .= '</li>';
	}

	return $html;
};

$uplifters_site_builder_blocks_navigation_menu_list_id = $uplifters_site_builder_blocks_navigation_menu_instance_id . '-list';

$uplifters_site_builder_blocks_navigation_menu_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'                  => $uplifters_site_builder_blocks_navigation_menu_instance_id,
		'class'               => $uplifters_site_builder_blocks_navigation_menu_prefix,
		'aria-label'          => __( 'Main menu', 'uplifters-site-builder-blocks' ),
		'data-open-on'        => $uplifters_site_builder_blocks_navigation_menu_args['open_on'],
		'data-breakpoint'     => (string) $uplifters_site_builder_blocks_navigation_menu_breakpoint,
		'data-mobile'         => $uplifters_site_builder_blocks_navigation_menu_args['mobile'],
		'data-wp-interactive' => 'uplifters-site-builder-blocks/navigation-menu',
		'data-wp-init'        => 'callbacks.start',
	)
);
?>
<nav
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_navigation_menu_wrapper_attributes, array() );
	?>
>
	<button type="button" class="uplifters-site-builder-blocks-navigation-menu__toggle" aria-expanded="false" aria-controls="<?php echo esc_attr( $uplifters_site_builder_blocks_navigation_menu_list_id ); ?>">
		<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5"></path></svg>
		<span class="uplifters-site-builder-blocks-navigation-menu__sr"><?php esc_html_e( 'Menu', 'uplifters-site-builder-blocks' ); ?></span>
	</button>
	<ul class="uplifters-site-builder-blocks-navigation-menu__list" id="<?php echo esc_attr( $uplifters_site_builder_blocks_navigation_menu_list_id ); ?>">
		<?php
		// Built from escaped labels and addresses above.
		echo $uplifters_site_builder_blocks_navigation_menu_list( $uplifters_site_builder_blocks_navigation_menu_items, 1 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		?>
	</ul>
</nav>
