<?php
/**
 * Server-side render callback for the All Categories Menu block.
 *
 * An "All Categories" button that opens a vertical list of the store's
 * product categories (CategoryTree: read once and cached), each a link to
 * its archive, with its product count and image if set, in the order and to
 * the depth the block sets. Subcategories open as flyouts beside their
 * parent on wider screens and fold open under it on phones.
 *
 * view.js opens the list on click or, set so, on hover with a mouse (touch
 * always taps), and handles the keyboard as the Navigation Menu does: Enter
 * or Space opens the list or a submenu, ArrowDown and ArrowUp move between
 * the items, Escape closes and puts focus back on the button. A flyout that
 * would run off the right edge opens to the left. Without JavaScript the
 * list opens on hover and keyboard focus.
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

$uplifters_site_builder_blocks_all_categories_menu_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_all_categories_menu_tree   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\HeaderEnhance\CategoryTree::class;
$uplifters_site_builder_blocks_all_categories_menu_prefix = 'uplifters-site-builder-blocks-all-categories-menu';

$uplifters_site_builder_blocks_all_categories_menu_on = static function ( string $attribute_name ) use ( $attributes ): bool {
	return ! isset( $attributes[ $attribute_name ] ) || (bool) $attributes[ $attribute_name ];
};

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_all_categories_menu_args = (array) apply_filters(
	'uplifters_site_builder_blocks_all_categories_menu_render_args',
	array(
		'items'      => $uplifters_site_builder_blocks_all_categories_menu_tree::tree(
			array(
				'order_by'   => $uplifters_site_builder_blocks_all_categories_menu_util::choice( $attributes['orderBy'] ?? 'menu_order', $uplifters_site_builder_blocks_all_categories_menu_tree::ORDERS, 'menu_order' ),
				'hide_empty' => $uplifters_site_builder_blocks_all_categories_menu_on( 'hideEmpty' ),
				'exclude'    => isset( $attributes['exclude'] ) && is_array( $attributes['exclude'] ) ? $attributes['exclude'] : array(), // phpcs:ignore WordPressVIPMinimum.Performance.WPQueryParams.PostNotIn_exclude -- Category ids for CategoryTree's term query, not a post query.
				'depth'      => $uplifters_site_builder_blocks_all_categories_menu_util::number( $attributes['maxDepth'] ?? 3, 3, 1, 5 ),
			)
		),
		'label'      => '' !== trim( (string) ( $attributes['buttonLabel'] ?? '' ) ) ? trim( (string) $attributes['buttonLabel'] ) : __( 'All Categories', 'uplifters-site-builder-blocks' ),
		'open_on'    => $uplifters_site_builder_blocks_all_categories_menu_util::choice( $attributes['openOn'] ?? 'click', array( 'hover', 'click' ), 'click' ),
		'counts'     => ! empty( $attributes['showCounts'] ),
		'thumbnails' => ! empty( $attributes['showThumbnails'] ),
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_all_categories_menu_items = (array) $uplifters_site_builder_blocks_all_categories_menu_args['items'];

if ( ! $uplifters_site_builder_blocks_all_categories_menu_items ) {
	return;
}

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_all_categories_menu_spec = array(
	'button_bg'   => array( 'buttonBgColor', 'color', '#111827' ),
	'button_text' => array( 'buttonTextColor', 'color', '#ffffff' ),
	'button_r'    => array( 'buttonRadius', 'number', 8, 0, 999 ),
	'panel_w'     => array( 'panelWidth', 'number', 280, 180, 600 ),
	'panel_bg'    => array( 'panelBgColor', 'color', '#ffffff' ),
	'item'        => array( 'itemColor', 'color', '#111827' ),
	'item_hover'  => array( 'itemHoverColor', 'color', '#2563eb' ),
	'item_hbg'    => array( 'itemHoverBgColor', 'color', '#f3f4f6' ),
	'count'       => array( 'countColor', 'color', '#6b7280' ),
	'thumb'       => array( 'thumbnailSize', 'number', 28, 16, 64 ),
	'font'        => array( 'fontFamily', 'font', 'inherit' ),
	'font_size'   => array( 'fontSize', 'number', 15, 10, 30 ),
	'font_weight' => array( 'fontWeight', 'weight', '500' ),
);

$uplifters_site_builder_blocks_all_categories_menu_values   = array();
$uplifters_site_builder_blocks_all_categories_menu_previous = array();

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_all_categories_menu_device ) {
	$uplifters_site_builder_blocks_all_categories_menu_v = array();

	foreach ( $uplifters_site_builder_blocks_all_categories_menu_spec as $uplifters_site_builder_blocks_all_categories_menu_key => $uplifters_site_builder_blocks_all_categories_menu_entry ) {
		$uplifters_site_builder_blocks_all_categories_menu_fallback = $uplifters_site_builder_blocks_all_categories_menu_previous[ $uplifters_site_builder_blocks_all_categories_menu_key ] ?? $uplifters_site_builder_blocks_all_categories_menu_entry[2];
		$uplifters_site_builder_blocks_all_categories_menu_raw      = $uplifters_site_builder_blocks_all_categories_menu_util::responsive_value( $attributes, $uplifters_site_builder_blocks_all_categories_menu_entry[0], $uplifters_site_builder_blocks_all_categories_menu_device, 'font' === $uplifters_site_builder_blocks_all_categories_menu_entry[1] ? 'inherit' : $uplifters_site_builder_blocks_all_categories_menu_fallback );

		switch ( $uplifters_site_builder_blocks_all_categories_menu_entry[1] ) {
			case 'color':
				$uplifters_site_builder_blocks_all_categories_menu_v[ $uplifters_site_builder_blocks_all_categories_menu_key ] = $uplifters_site_builder_blocks_all_categories_menu_util::color( $uplifters_site_builder_blocks_all_categories_menu_raw, (string) $uplifters_site_builder_blocks_all_categories_menu_fallback );
				break;
			case 'number':
				$uplifters_site_builder_blocks_all_categories_menu_v[ $uplifters_site_builder_blocks_all_categories_menu_key ] = $uplifters_site_builder_blocks_all_categories_menu_util::number( $uplifters_site_builder_blocks_all_categories_menu_raw, (int) $uplifters_site_builder_blocks_all_categories_menu_fallback, $uplifters_site_builder_blocks_all_categories_menu_entry[3], $uplifters_site_builder_blocks_all_categories_menu_entry[4] );
				break;
			case 'weight':
				$uplifters_site_builder_blocks_all_categories_menu_v[ $uplifters_site_builder_blocks_all_categories_menu_key ] = $uplifters_site_builder_blocks_all_categories_menu_util::choice( (string) $uplifters_site_builder_blocks_all_categories_menu_raw, array( '400', '500', '600', '700', '800' ), (string) $uplifters_site_builder_blocks_all_categories_menu_fallback );
				break;
			default:
				$uplifters_site_builder_blocks_all_categories_menu_v[ $uplifters_site_builder_blocks_all_categories_menu_key ] = \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack( $uplifters_site_builder_blocks_all_categories_menu_raw ) ?: 'inherit';
		}
	}

	$uplifters_site_builder_blocks_all_categories_menu_values[ $uplifters_site_builder_blocks_all_categories_menu_device ] = $uplifters_site_builder_blocks_all_categories_menu_v;
	$uplifters_site_builder_blocks_all_categories_menu_previous                                                             = $uplifters_site_builder_blocks_all_categories_menu_v;
}

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_all_categories_menu_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-all-categories-menu-' );
$uplifters_site_builder_blocks_all_categories_menu_s           = '#' . $uplifters_site_builder_blocks_all_categories_menu_instance_id;
$uplifters_site_builder_blocks_all_categories_menu_p           = $uplifters_site_builder_blocks_all_categories_menu_s . ' .' . $uplifters_site_builder_blocks_all_categories_menu_prefix . '__';
$uplifters_site_builder_blocks_all_categories_menu_shadow      = $uplifters_site_builder_blocks_all_categories_menu_util::SHADOWS[ $uplifters_site_builder_blocks_all_categories_menu_util::choice( $attributes['panelShadow'] ?? 'soft', array_keys( $uplifters_site_builder_blocks_all_categories_menu_util::SHADOWS ), 'soft' ) ];
$uplifters_site_builder_blocks_all_categories_menu_sub         = $uplifters_site_builder_blocks_all_categories_menu_p . 'sub';

$uplifters_site_builder_blocks_all_categories_menu_css  = $uplifters_site_builder_blocks_all_categories_menu_s . '{position:relative;display:inline-block;line-height:1.35;}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'button{display:inline-flex;align-items:center;gap:10px;min-height:44px;margin:0;padding:0 18px;border:0;font:inherit;font-weight:600;cursor:pointer;}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'button svg{width:16px;height:16px;flex:none;fill:currentColor;}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'button .is-chevron{width:12px;height:12px;transition:transform .15s ease;}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'button[aria-expanded="true"] .is-chevron{transform:rotate(180deg);}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_s . ' :is(a,button):focus-visible{outline:2px solid currentColor;outline-offset:2px;}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'panel{position:absolute;top:calc(100% + 6px);left:0;z-index:1000;padding:8px 0;border-radius:10px;visibility:hidden;opacity:0;transition:opacity .15s ease,visibility 0s linear .15s;}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'panel.is-flipped{left:auto;right:0;}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_s . ':not(.is-ready):is(:hover,:focus-within) .' . $uplifters_site_builder_blocks_all_categories_menu_prefix . '__panel,' . $uplifters_site_builder_blocks_all_categories_menu_s . '.is-open .' . $uplifters_site_builder_blocks_all_categories_menu_prefix . '__panel{visibility:visible;opacity:1;transition-delay:0s;}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'list,' . $uplifters_site_builder_blocks_all_categories_menu_sub . '{margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'item{position:relative;margin:0;}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'row{display:flex;align-items:center;}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'link{display:flex;flex:1 1 auto;align-items:center;gap:10px;min-width:0;padding:9px 16px;text-decoration:none;}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'link img{flex:none;border-radius:4px;object-fit:cover;}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'name{flex:1 1 auto;min-width:0;}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'count{flex:none;font-size:.85em;}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'sub-toggle{display:inline-flex;align-items:center;justify-content:center;flex:none;width:36px;height:36px;margin:0 6px 0 0;padding:0;border:0;border-radius:6px;background:transparent;color:inherit;cursor:pointer;}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'sub-toggle svg{width:12px;height:12px;fill:currentColor;transform:rotate(-90deg);transition:transform .15s ease;}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'sub-toggle[aria-expanded="true"] svg{transform:rotate(-90deg) scale(1.1);}';

// Wider screens: flyouts beside the parent.
$uplifters_site_builder_blocks_all_categories_menu_css .= '@media(min-width:768px){';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_sub . '{position:absolute;top:-8px;left:100%;z-index:1;padding:8px 0;border-radius:10px;visibility:hidden;opacity:0;transition:opacity .15s ease,visibility 0s linear .15s;}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_sub . '.is-flipped{left:auto;right:100%;}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_s . ':not(.is-ready) .' . $uplifters_site_builder_blocks_all_categories_menu_prefix . '__item:is(:hover,:focus-within)>.' . $uplifters_site_builder_blocks_all_categories_menu_prefix . '__sub,' . $uplifters_site_builder_blocks_all_categories_menu_sub . '.is-open{visibility:visible;opacity:1;transition-delay:0s;}';
$uplifters_site_builder_blocks_all_categories_menu_css .= '}';

// Phones: the list under the button, subcategories folding open.
$uplifters_site_builder_blocks_all_categories_menu_css .= '@media(max-width:767px){';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'panel{max-width:calc(100vw - 32px);}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_sub . '{padding-left:16px;}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_s . '.is-ready .' . $uplifters_site_builder_blocks_all_categories_menu_prefix . '__sub:not(.is-open){display:none;}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'sub-toggle svg{transform:none;}';
$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'sub-toggle[aria-expanded="true"] svg{transform:rotate(180deg);}';
$uplifters_site_builder_blocks_all_categories_menu_css .= '}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_all_categories_menu_device => $uplifters_site_builder_blocks_all_categories_menu_media ) {
	$uplifters_site_builder_blocks_all_categories_menu_v = $uplifters_site_builder_blocks_all_categories_menu_values[ $uplifters_site_builder_blocks_all_categories_menu_device ];

	$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_media;
	$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_s . '{font-family:' . $uplifters_site_builder_blocks_all_categories_menu_v['font'] . ';font-size:' . $uplifters_site_builder_blocks_all_categories_menu_v['font_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_all_categories_menu_v['font_weight'] . ';}';
	$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'button{background-color:' . $uplifters_site_builder_blocks_all_categories_menu_v['button_bg'] . ';color:' . $uplifters_site_builder_blocks_all_categories_menu_v['button_text'] . ';border-radius:' . $uplifters_site_builder_blocks_all_categories_menu_v['button_r'] . 'px;}';
	$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'panel,' . $uplifters_site_builder_blocks_all_categories_menu_sub . '{width:' . $uplifters_site_builder_blocks_all_categories_menu_v['panel_w'] . 'px;background-color:' . $uplifters_site_builder_blocks_all_categories_menu_v['panel_bg'] . ';box-shadow:' . $uplifters_site_builder_blocks_all_categories_menu_shadow . ';}';
	$uplifters_site_builder_blocks_all_categories_menu_css .= '@media(max-width:767px){' . $uplifters_site_builder_blocks_all_categories_menu_sub . '{width:auto;box-shadow:none;}}';
	$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'link,' . $uplifters_site_builder_blocks_all_categories_menu_p . 'sub-toggle{color:' . $uplifters_site_builder_blocks_all_categories_menu_v['item'] . ';}';
	$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'row:hover,' . $uplifters_site_builder_blocks_all_categories_menu_p . 'row:focus-within{background-color:' . $uplifters_site_builder_blocks_all_categories_menu_v['item_hbg'] . ';}';
	$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'row:hover>.' . $uplifters_site_builder_blocks_all_categories_menu_prefix . '__link,' . $uplifters_site_builder_blocks_all_categories_menu_p . 'link[aria-current="page"]{color:' . $uplifters_site_builder_blocks_all_categories_menu_v['item_hover'] . ';}';
	$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'count{color:' . $uplifters_site_builder_blocks_all_categories_menu_v['count'] . ';}';
	$uplifters_site_builder_blocks_all_categories_menu_css .= $uplifters_site_builder_blocks_all_categories_menu_p . 'link img{width:' . $uplifters_site_builder_blocks_all_categories_menu_v['thumb'] . 'px;height:' . $uplifters_site_builder_blocks_all_categories_menu_v['thumb'] . 'px;}';
	$uplifters_site_builder_blocks_all_categories_menu_css .= '' !== $uplifters_site_builder_blocks_all_categories_menu_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_all_categories_menu_css );

$uplifters_site_builder_blocks_all_categories_menu_current = is_product_category() ? (int) get_queried_object_id() : 0;
$uplifters_site_builder_blocks_all_categories_menu_chevron = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708"></path></svg>';
$uplifters_site_builder_blocks_all_categories_menu_count   = 0;

$uplifters_site_builder_blocks_all_categories_menu_list = static function ( array $items ) use ( &$uplifters_site_builder_blocks_all_categories_menu_list, &$uplifters_site_builder_blocks_all_categories_menu_count, $uplifters_site_builder_blocks_all_categories_menu_args, $uplifters_site_builder_blocks_all_categories_menu_instance_id, $uplifters_site_builder_blocks_all_categories_menu_prefix, $uplifters_site_builder_blocks_all_categories_menu_current, $uplifters_site_builder_blocks_all_categories_menu_chevron ): string {
	$html = '';
	$p    = $uplifters_site_builder_blocks_all_categories_menu_prefix . '__';

	foreach ( $items as $item ) {
		$children = ! empty( $item['children'] ) ? (array) $item['children'] : array();
		$name     = (string) $item['name'];
		$html    .= '<li class="' . esc_attr( $p . 'item' . ( $children ? ' has-children' : '' ) ) . '"><div class="' . esc_attr( $p . 'row' ) . '">';
		$html    .= '<a class="' . esc_attr( $p . 'link' ) . '" href="' . esc_url( (string) $item['url'] ) . '"' . ( (int) $item['id'] === $uplifters_site_builder_blocks_all_categories_menu_current ? ' aria-current="page"' : '' ) . '>';

		if ( ! empty( $uplifters_site_builder_blocks_all_categories_menu_args['thumbnails'] ) && ! empty( $item['image'] ) ) {
			$html .= wp_get_attachment_image( (int) $item['image'], 'thumbnail', false, array( 'alt' => '', 'loading' => 'lazy' ) );
		}

		$html .= '<span class="' . esc_attr( $p . 'name' ) . '">' . esc_html( $name ) . '</span>';

		if ( ! empty( $uplifters_site_builder_blocks_all_categories_menu_args['counts'] ) ) {
			/* translators: %s: number of products. */
			$html .= '<span class="' . esc_attr( $p . 'count' ) . '"><span aria-hidden="true">' . esc_html( number_format_i18n( (int) $item['count'] ) ) . '</span><span class="' . esc_attr( $p . 'sr' ) . '">' . esc_html( sprintf( _n( '%s product', '%s products', (int) $item['count'], 'uplifters-site-builder-blocks' ), number_format_i18n( (int) $item['count'] ) ) ) . '</span></span>';
		}

		$html .= '</a>';

		if ( $children ) {
			$sub_id = $uplifters_site_builder_blocks_all_categories_menu_instance_id . '-sub-' . ( ++$uplifters_site_builder_blocks_all_categories_menu_count );
			/* translators: %s: category name. */
			$html .= '<button type="button" class="' . esc_attr( $p . 'sub-toggle' ) . '" aria-expanded="false" aria-controls="' . esc_attr( $sub_id ) . '" aria-label="' . esc_attr( sprintf( __( '%s subcategories', 'uplifters-site-builder-blocks' ), $name ) ) . '">' . $uplifters_site_builder_blocks_all_categories_menu_chevron . '</button>';
		}

		$html .= '</div>';

		if ( $children ) {
			$html .= '<ul class="' . esc_attr( $p . 'sub' ) . '" id="' . esc_attr( $sub_id ) . '">' . $uplifters_site_builder_blocks_all_categories_menu_list( $children ) . '</ul>';
		}

		$html .= '</li>';
	}

	return $html;
};

$uplifters_site_builder_blocks_all_categories_menu_panel_id = $uplifters_site_builder_blocks_all_categories_menu_instance_id . '-panel';

$uplifters_site_builder_blocks_all_categories_menu_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'                  => $uplifters_site_builder_blocks_all_categories_menu_instance_id,
		'class'               => $uplifters_site_builder_blocks_all_categories_menu_prefix,
		'data-open-on'        => (string) $uplifters_site_builder_blocks_all_categories_menu_args['open_on'],
		'data-wp-interactive' => 'uplifters-site-builder-blocks/all-categories-menu',
		'data-wp-init'        => 'callbacks.start',
	)
);
?>
<nav
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_all_categories_menu_wrapper_attributes, array() );
	?>
	aria-label="<?php esc_attr_e( 'Product categories', 'uplifters-site-builder-blocks' ); ?>"
>
	<button type="button" class="uplifters-site-builder-blocks-all-categories-menu__button" aria-expanded="false" aria-controls="<?php echo esc_attr( $uplifters_site_builder_blocks_all_categories_menu_panel_id ); ?>">
		<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5"></path></svg>
		<span><?php echo esc_html( (string) $uplifters_site_builder_blocks_all_categories_menu_args['label'] ); ?></span>
		<svg class="is-chevron" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708"></path></svg>
	</button>
	<div class="uplifters-site-builder-blocks-all-categories-menu__panel" id="<?php echo esc_attr( $uplifters_site_builder_blocks_all_categories_menu_panel_id ); ?>">
		<ul class="uplifters-site-builder-blocks-all-categories-menu__list">
			<?php
			// Built from escaped names and addresses above.
			echo $uplifters_site_builder_blocks_all_categories_menu_list( $uplifters_site_builder_blocks_all_categories_menu_items ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			?>
		</ul>
	</div>
</nav>
