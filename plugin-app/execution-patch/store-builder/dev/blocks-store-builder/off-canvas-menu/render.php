<?php
/**
 * Server-side render callback for the Off-canvas Menu block.
 *
 * A menu drawer that slides in from the left or right: a WordPress menu (a
 * block menu or a classic menu location, MenuItems, the same source as the
 * Navigation Menu) with its submenus as accordions, the current page's open.
 * The drawer is in the HTML from the start, closed and hidden.
 *
 * view.js moves the drawer to <body> and opens it from the block's own menu
 * button or from a Navigation Menu's mobile button, through the shared
 * overlay store: one drawer open at a time, the page behind inert and not
 * scrolling, focus kept inside, Escape, the close button or a click outside
 * closing it, and focus going back to the button. The drawer starts at the
 * header's visible bottom edge (--uplifters-site-builder-blocks-header-bottom)
 * and the overlay is see-through over the header, so tapping the menu button
 * again (or anywhere on the header) closes it.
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

$uplifters_site_builder_blocks_off_canvas_menu_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_off_canvas_menu_menus  = \UpliftersSiteBuilderBlocks\Modules\SiteBuilder\HeaderEnhance\MenuItems::class;
$uplifters_site_builder_blocks_off_canvas_menu_prefix = 'uplifters-site-builder-blocks-off-canvas-menu';

$uplifters_site_builder_blocks_off_canvas_menu_on = static function ( string $attribute_name ) use ( $attributes ): bool {
	return ! isset( $attributes[ $attribute_name ] ) || (bool) $attributes[ $attribute_name ];
};

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_off_canvas_menu_args = (array) apply_filters(
	'uplifters_site_builder_blocks_off_canvas_menu_render_args',
	array(
		'items'  => $uplifters_site_builder_blocks_off_canvas_menu_menus::tree(
			$uplifters_site_builder_blocks_off_canvas_menu_util::choice( $attributes['source'] ?? 'navigation', array( 'navigation', 'location' ), 'navigation' ),
			absint( $attributes['navigationId'] ?? 0 ),
			sanitize_key( (string) ( $attributes['location'] ?? '' ) ),
			6
		),
		'side'   => $uplifters_site_builder_blocks_off_canvas_menu_util::choice( $attributes['side'] ?? 'left', array( 'left', 'right' ), 'left' ),
		'close'  => $uplifters_site_builder_blocks_off_canvas_menu_on( 'showClose' ),
		'toggle' => $uplifters_site_builder_blocks_off_canvas_menu_on( 'showToggle' ),
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_off_canvas_menu_items = (array) $uplifters_site_builder_blocks_off_canvas_menu_args['items'];

// Path data for the menu button's icon (16 × 16).
$uplifters_site_builder_blocks_off_canvas_menu_icons = array(
	'menu' => 'M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5',
	'text' => 'M2 12.5a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7a.5.5 0 0 1-.5-.5m0-3a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5m0-3a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7a.5.5 0 0 1-.5-.5m0-3a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5',
	'grid' => 'M1 2.5A1.5 1.5 0 0 1 2.5 1h3A1.5 1.5 0 0 1 7 2.5v3A1.5 1.5 0 0 1 5.5 7h-3A1.5 1.5 0 0 1 1 5.5zM2.5 2a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5zm6.5.5A1.5 1.5 0 0 1 10.5 1h3A1.5 1.5 0 0 1 15 2.5v3A1.5 1.5 0 0 1 13.5 7h-3A1.5 1.5 0 0 1 9 5.5zm1.5-.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5zM1 10.5A1.5 1.5 0 0 1 2.5 9h3A1.5 1.5 0 0 1 7 10.5v3A1.5 1.5 0 0 1 5.5 15h-3A1.5 1.5 0 0 1 1 13.5zm1.5-.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5zm6.5.5A1.5 1.5 0 0 1 10.5 9h3a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 13.5zm1.5-.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5z',
);
$uplifters_site_builder_blocks_off_canvas_menu_icon = $uplifters_site_builder_blocks_off_canvas_menu_icons[ $uplifters_site_builder_blocks_off_canvas_menu_util::choice( $attributes['toggleIcon'] ?? 'menu', array_keys( $uplifters_site_builder_blocks_off_canvas_menu_icons ), 'menu' ) ];
$uplifters_site_builder_blocks_off_canvas_menu_unit = $uplifters_site_builder_blocks_off_canvas_menu_util::choice( $attributes['widthUnit'] ?? 'px', array( 'px', '%' ), 'px' );

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_off_canvas_menu_spec = array(
	'width'          => array( 'width', 'number', 360, 10, 1200 ),
	'toggle_size'    => array( 'toggleSize', 'number', 24, 12, 64 ),
	'toggle'         => array( 'toggleColor', 'color', '#111827' ),
	'drawer_bg'      => array( 'drawerBgColor', 'color', '#ffffff' ),
	'overlay'        => array( 'overlayColor', 'color', '#111827' ),
	'overlay_alpha'  => array( 'overlayOpacity', 'number', 45, 0, 100 ),
	'item'           => array( 'itemColor', 'color', '#111827' ),
	'item_active'    => array( 'itemActiveColor', 'color', '#2563eb' ),
	'divider'        => array( 'dividerColor', 'color', '#e5e7eb' ),
	'font'           => array( 'fontFamily', 'font', 'inherit' ),
	'font_size'      => array( 'fontSize', 'number', 16, 10, 30 ),
	'font_weight'    => array( 'fontWeight', 'weight', '500' ),
);

$uplifters_site_builder_blocks_off_canvas_menu_values   = array();
$uplifters_site_builder_blocks_off_canvas_menu_previous = array();

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_off_canvas_menu_device ) {
	$uplifters_site_builder_blocks_off_canvas_menu_v = array();

	foreach ( $uplifters_site_builder_blocks_off_canvas_menu_spec as $uplifters_site_builder_blocks_off_canvas_menu_key => $uplifters_site_builder_blocks_off_canvas_menu_entry ) {
		$uplifters_site_builder_blocks_off_canvas_menu_fallback = $uplifters_site_builder_blocks_off_canvas_menu_previous[ $uplifters_site_builder_blocks_off_canvas_menu_key ] ?? $uplifters_site_builder_blocks_off_canvas_menu_entry[2];
		$uplifters_site_builder_blocks_off_canvas_menu_raw      = $uplifters_site_builder_blocks_off_canvas_menu_util::responsive_value( $attributes, $uplifters_site_builder_blocks_off_canvas_menu_entry[0], $uplifters_site_builder_blocks_off_canvas_menu_device, 'font' === $uplifters_site_builder_blocks_off_canvas_menu_entry[1] ? 'inherit' : $uplifters_site_builder_blocks_off_canvas_menu_fallback );

		switch ( $uplifters_site_builder_blocks_off_canvas_menu_entry[1] ) {
			case 'color':
				$uplifters_site_builder_blocks_off_canvas_menu_v[ $uplifters_site_builder_blocks_off_canvas_menu_key ] = $uplifters_site_builder_blocks_off_canvas_menu_util::color( $uplifters_site_builder_blocks_off_canvas_menu_raw, (string) $uplifters_site_builder_blocks_off_canvas_menu_fallback );
				break;
			case 'number':
				$uplifters_site_builder_blocks_off_canvas_menu_v[ $uplifters_site_builder_blocks_off_canvas_menu_key ] = $uplifters_site_builder_blocks_off_canvas_menu_util::number( $uplifters_site_builder_blocks_off_canvas_menu_raw, (int) $uplifters_site_builder_blocks_off_canvas_menu_fallback, $uplifters_site_builder_blocks_off_canvas_menu_entry[3], $uplifters_site_builder_blocks_off_canvas_menu_entry[4] );
				break;
			case 'weight':
				$uplifters_site_builder_blocks_off_canvas_menu_v[ $uplifters_site_builder_blocks_off_canvas_menu_key ] = $uplifters_site_builder_blocks_off_canvas_menu_util::choice( (string) $uplifters_site_builder_blocks_off_canvas_menu_raw, array( '400', '500', '600', '700', '800' ), (string) $uplifters_site_builder_blocks_off_canvas_menu_fallback );
				break;
			default:
				$uplifters_site_builder_blocks_off_canvas_menu_v[ $uplifters_site_builder_blocks_off_canvas_menu_key ] = \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack( $uplifters_site_builder_blocks_off_canvas_menu_raw ) ?: 'inherit';
		}
	}

	$uplifters_site_builder_blocks_off_canvas_menu_values[ $uplifters_site_builder_blocks_off_canvas_menu_device ] = $uplifters_site_builder_blocks_off_canvas_menu_v;
	$uplifters_site_builder_blocks_off_canvas_menu_previous                                                        = $uplifters_site_builder_blocks_off_canvas_menu_v;
}

/*
 * CSS, scoped to this instance: the button in the block, and the layer,
 * which view.js moves to <body>, by its own id.
 */
$uplifters_site_builder_blocks_off_canvas_menu_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-off-canvas-menu-' );
$uplifters_site_builder_blocks_off_canvas_menu_layer_id    = $uplifters_site_builder_blocks_off_canvas_menu_instance_id . '-layer';
$uplifters_site_builder_blocks_off_canvas_menu_drawer_id   = $uplifters_site_builder_blocks_off_canvas_menu_instance_id . '-drawer';
$uplifters_site_builder_blocks_off_canvas_menu_s           = '#' . $uplifters_site_builder_blocks_off_canvas_menu_instance_id;
$uplifters_site_builder_blocks_off_canvas_menu_l           = '#' . $uplifters_site_builder_blocks_off_canvas_menu_layer_id;
$uplifters_site_builder_blocks_off_canvas_menu_lp          = $uplifters_site_builder_blocks_off_canvas_menu_l . ' .' . $uplifters_site_builder_blocks_off_canvas_menu_prefix . '__';
$uplifters_site_builder_blocks_off_canvas_menu_right       = 'right' === $uplifters_site_builder_blocks_off_canvas_menu_args['side'];
$uplifters_site_builder_blocks_off_canvas_menu_top         = 'var(--uplifters-site-builder-blocks-header-bottom,0px)';

$uplifters_site_builder_blocks_off_canvas_menu_css  = $uplifters_site_builder_blocks_off_canvas_menu_s . '{display:inline-flex;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_s . ' .' . $uplifters_site_builder_blocks_off_canvas_menu_prefix . '__toggle{display:none;align-items:center;justify-content:center;min-width:44px;min-height:44px;margin:0;padding:0;border:0;background:transparent;cursor:pointer;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_s . '.is-ready .' . $uplifters_site_builder_blocks_off_canvas_menu_prefix . '__toggle{display:inline-flex;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_s . ' .' . $uplifters_site_builder_blocks_off_canvas_menu_prefix . '__toggle svg{fill:currentColor;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_s . ' .' . $uplifters_site_builder_blocks_off_canvas_menu_prefix . '__toggle:focus-visible{outline:2px solid currentColor;outline-offset:2px;border-radius:4px;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_s . ' .' . $uplifters_site_builder_blocks_off_canvas_menu_prefix . '__sr,' . $uplifters_site_builder_blocks_off_canvas_menu_lp . 'sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_l . '{position:fixed;inset:0;z-index:100000;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_l . '[hidden]{display:none;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_lp . 'overlay{position:absolute;inset:0;opacity:0;transition:opacity .25s ease;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_l . '.is-open .' . $uplifters_site_builder_blocks_off_canvas_menu_prefix . '__overlay{opacity:1;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_lp . 'drawer{position:absolute;top:' . $uplifters_site_builder_blocks_off_canvas_menu_top . ';bottom:0;' . ( $uplifters_site_builder_blocks_off_canvas_menu_right ? 'right:0;' : 'left:0;' ) . 'display:flex;flex-direction:column;max-width:100vw;overflow-y:auto;overscroll-behavior:contain;box-shadow:0 10px 30px rgba(17,24,39,.18);transform:translateX(' . ( $uplifters_site_builder_blocks_off_canvas_menu_right ? '100%' : '-100%' ) . ');transition:transform .25s ease;outline:none;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_l . '.is-open .' . $uplifters_site_builder_blocks_off_canvas_menu_prefix . '__drawer{transform:none;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_lp . 'head{display:flex;justify-content:flex-end;padding:8px 8px 0;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_lp . 'close{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;margin:0;padding:0;border:0;border-radius:50%;background:transparent;color:inherit;cursor:pointer;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_lp . 'close svg{width:20px;height:20px;fill:currentColor;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_lp . 'nav{padding:8px 20px 24px;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_lp . 'list,' . $uplifters_site_builder_blocks_off_canvas_menu_lp . 'sub{margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_lp . 'sub{padding-left:16px;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_lp . 'item{margin:0;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_lp . 'list>.' . $uplifters_site_builder_blocks_off_canvas_menu_prefix . '__item{border-bottom:1px solid;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_lp . 'row{display:flex;align-items:center;justify-content:space-between;gap:8px;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_lp . 'link{flex:1 1 auto;padding:12px 0;text-decoration:none;line-height:1.35;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_lp . 'sub .' . $uplifters_site_builder_blocks_off_canvas_menu_prefix . '__link{padding:9px 0;font-weight:400;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_lp . 'expand{display:inline-flex;align-items:center;justify-content:center;flex:none;width:40px;height:40px;margin:0;padding:0;border:0;background:transparent;color:inherit;cursor:pointer;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_lp . 'expand svg{width:14px;height:14px;fill:currentColor;transition:transform .2s ease;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_lp . 'expand[aria-expanded="true"] svg{transform:rotate(180deg);}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_l . ' :is(a,button):focus-visible{outline:2px solid currentColor;outline-offset:2px;border-radius:3px;}';
$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_lp . 'empty{margin:0;padding:12px 0;opacity:.7;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_off_canvas_menu_device => $uplifters_site_builder_blocks_off_canvas_menu_media ) {
	$uplifters_site_builder_blocks_off_canvas_menu_v = $uplifters_site_builder_blocks_off_canvas_menu_values[ $uplifters_site_builder_blocks_off_canvas_menu_device ];
	$uplifters_site_builder_blocks_off_canvas_menu_a = round( $uplifters_site_builder_blocks_off_canvas_menu_v['overlay_alpha'] / 100, 2 );

	$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_media;
	$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_s . ' .' . $uplifters_site_builder_blocks_off_canvas_menu_prefix . '__toggle{color:' . $uplifters_site_builder_blocks_off_canvas_menu_v['toggle'] . ';}';
	$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_s . ' .' . $uplifters_site_builder_blocks_off_canvas_menu_prefix . '__toggle svg{width:' . $uplifters_site_builder_blocks_off_canvas_menu_v['toggle_size'] . 'px;height:' . $uplifters_site_builder_blocks_off_canvas_menu_v['toggle_size'] . 'px;}';
	// See-through over the header, dimmed below it.
	$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_lp . 'overlay{background:linear-gradient(to bottom,transparent 0,transparent ' . $uplifters_site_builder_blocks_off_canvas_menu_top . ',color-mix(in srgb,' . $uplifters_site_builder_blocks_off_canvas_menu_v['overlay'] . ' ' . ( $uplifters_site_builder_blocks_off_canvas_menu_a * 100 ) . '%,transparent) ' . $uplifters_site_builder_blocks_off_canvas_menu_top . ');}';
	$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_lp . 'drawer{width:' . $uplifters_site_builder_blocks_off_canvas_menu_v['width'] . ( '%' === $uplifters_site_builder_blocks_off_canvas_menu_unit ? 'vw' : 'px' ) . ';background-color:' . $uplifters_site_builder_blocks_off_canvas_menu_v['drawer_bg'] . ';color:' . $uplifters_site_builder_blocks_off_canvas_menu_v['item'] . ';font-family:' . $uplifters_site_builder_blocks_off_canvas_menu_v['font'] . ';font-size:' . $uplifters_site_builder_blocks_off_canvas_menu_v['font_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_off_canvas_menu_v['font_weight'] . ';}';
	$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_lp . 'link{color:' . $uplifters_site_builder_blocks_off_canvas_menu_v['item'] . ';}';
	$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_lp . 'link[aria-current="page"],' . $uplifters_site_builder_blocks_off_canvas_menu_lp . 'item.is-ancestor>.' . $uplifters_site_builder_blocks_off_canvas_menu_prefix . '__row>.' . $uplifters_site_builder_blocks_off_canvas_menu_prefix . '__link{color:' . $uplifters_site_builder_blocks_off_canvas_menu_v['item_active'] . ';}';
	$uplifters_site_builder_blocks_off_canvas_menu_css .= $uplifters_site_builder_blocks_off_canvas_menu_lp . 'list>.' . $uplifters_site_builder_blocks_off_canvas_menu_prefix . '__item{border-color:' . $uplifters_site_builder_blocks_off_canvas_menu_v['divider'] . ';}';
	$uplifters_site_builder_blocks_off_canvas_menu_css .= '' !== $uplifters_site_builder_blocks_off_canvas_menu_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_off_canvas_menu_css );

$uplifters_site_builder_blocks_off_canvas_menu_chevron = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708"></path></svg>';

/*
 * The menu, level by level; a submenu with the current page starts open.
 */
$uplifters_site_builder_blocks_off_canvas_menu_count = 0;
$uplifters_site_builder_blocks_off_canvas_menu_list  = static function ( array $items ) use ( &$uplifters_site_builder_blocks_off_canvas_menu_list, &$uplifters_site_builder_blocks_off_canvas_menu_count, $uplifters_site_builder_blocks_off_canvas_menu_prefix, $uplifters_site_builder_blocks_off_canvas_menu_instance_id, $uplifters_site_builder_blocks_off_canvas_menu_chevron ): string {
	$html = '';

	foreach ( $items as $item ) {
		$children = ! empty( $item['children'] ) && is_array( $item['children'] ) ? $item['children'] : array();
		$open     = ! empty( $item['ancestor'] );
		$label    = (string) $item['label'];

		$html .= '<li class="' . esc_attr( $uplifters_site_builder_blocks_off_canvas_menu_prefix . '__item' . ( $open ? ' is-ancestor' : '' ) ) . '"><div class="' . esc_attr( $uplifters_site_builder_blocks_off_canvas_menu_prefix . '__row' ) . '">';
		$html .= '<a class="' . esc_attr( $uplifters_site_builder_blocks_off_canvas_menu_prefix . '__link' ) . '" href="' . esc_url( '' !== (string) $item['url'] ? (string) $item['url'] : '#' ) . '"' . ( ! empty( $item['current'] ) ? ' aria-current="page"' : '' ) . ( ! empty( $item['new_tab'] ) ? ' target="_blank" rel="noopener"' : '' ) . '>' . esc_html( $label ) . '</a>';

		if ( $children ) {
			$sub_id = $uplifters_site_builder_blocks_off_canvas_menu_instance_id . '-sub-' . ( ++$uplifters_site_builder_blocks_off_canvas_menu_count );
			/* translators: %s: menu item label. */
			$html .= '<button type="button" class="' . esc_attr( $uplifters_site_builder_blocks_off_canvas_menu_prefix . '__expand' ) . '" aria-expanded="' . ( $open ? 'true' : 'false' ) . '" aria-controls="' . esc_attr( $sub_id ) . '" aria-label="' . esc_attr( sprintf( __( '%s submenu', 'uplifters-site-builder-blocks' ), $label ) ) . '">' . $uplifters_site_builder_blocks_off_canvas_menu_chevron . '</button>';
		}

		$html .= '</div>';

		if ( $children ) {
			$html .= '<ul class="' . esc_attr( $uplifters_site_builder_blocks_off_canvas_menu_prefix . '__sub' ) . '" id="' . esc_attr( $sub_id ) . '"' . ( $open ? '' : ' hidden' ) . '>' . $uplifters_site_builder_blocks_off_canvas_menu_list( $children ) . '</ul>';
		}

		$html .= '</li>';
	}

	return $html;
};

$uplifters_site_builder_blocks_off_canvas_menu_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'                  => $uplifters_site_builder_blocks_off_canvas_menu_instance_id,
		'class'               => $uplifters_site_builder_blocks_off_canvas_menu_prefix,
		'data-overlay'        => $uplifters_site_builder_blocks_off_canvas_menu_instance_id,
		'data-layer'          => $uplifters_site_builder_blocks_off_canvas_menu_layer_id,
		'data-wp-interactive' => 'uplifters-site-builder-blocks/off-canvas-menu',
		'data-wp-init'        => 'callbacks.start',
	)
);
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_off_canvas_menu_wrapper_attributes, array() );
	?>
>
	<?php if ( ! empty( $uplifters_site_builder_blocks_off_canvas_menu_args['toggle'] ) ) : ?>
		<button type="button" class="uplifters-site-builder-blocks-off-canvas-menu__toggle" aria-expanded="false" aria-controls="<?php echo esc_attr( $uplifters_site_builder_blocks_off_canvas_menu_drawer_id ); ?>" aria-haspopup="dialog">
			<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="<?php echo esc_attr( $uplifters_site_builder_blocks_off_canvas_menu_icon ); ?>"></path></svg>
			<span class="uplifters-site-builder-blocks-off-canvas-menu__sr"><?php esc_html_e( 'Menu', 'uplifters-site-builder-blocks' ); ?></span>
		</button>
	<?php endif; ?>

	<div class="uplifters-site-builder-blocks-off-canvas-menu__layer" id="<?php echo esc_attr( $uplifters_site_builder_blocks_off_canvas_menu_layer_id ); ?>" hidden>
		<div class="uplifters-site-builder-blocks-off-canvas-menu__overlay" data-close></div>
		<div class="uplifters-site-builder-blocks-off-canvas-menu__drawer" id="<?php echo esc_attr( $uplifters_site_builder_blocks_off_canvas_menu_drawer_id ); ?>" role="dialog" aria-modal="true" aria-label="<?php esc_attr_e( 'Menu', 'uplifters-site-builder-blocks' ); ?>" tabindex="-1">
			<?php if ( ! empty( $uplifters_site_builder_blocks_off_canvas_menu_args['close'] ) ) : ?>
				<div class="uplifters-site-builder-blocks-off-canvas-menu__head">
					<button type="button" class="uplifters-site-builder-blocks-off-canvas-menu__close" data-close aria-label="<?php esc_attr_e( 'Close menu', 'uplifters-site-builder-blocks' ); ?>">
						<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z"></path></svg>
					</button>
				</div>
			<?php endif; ?>
			<nav class="uplifters-site-builder-blocks-off-canvas-menu__nav" aria-label="<?php esc_attr_e( 'Menu', 'uplifters-site-builder-blocks' ); ?>">
				<?php if ( $uplifters_site_builder_blocks_off_canvas_menu_items ) : ?>
					<ul class="uplifters-site-builder-blocks-off-canvas-menu__list">
						<?php
						// Built from escaped labels and addresses above.
						echo $uplifters_site_builder_blocks_off_canvas_menu_list( $uplifters_site_builder_blocks_off_canvas_menu_items ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
						?>
					</ul>
				<?php else : ?>
					<p class="uplifters-site-builder-blocks-off-canvas-menu__empty"><?php esc_html_e( 'This menu has no items yet.', 'uplifters-site-builder-blocks' ); ?></p>
				<?php endif; ?>
			</nav>
		</div>
	</div>
</div>
