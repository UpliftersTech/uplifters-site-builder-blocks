<?php
/**
 * Server-side render callback for the Shop Toolbar block.
 *
 * The bar above the products: its inner blocks, Results Summary and Sort
 * Products to begin with, in a row that wraps, and a grid/list switch. The
 * switch changes the first Product Catalog on the page between its grid and
 * side-by-side list cards (the grid's is-view-list, CSS only, so nothing is
 * drawn again), and the shopper's choice is kept in their browser for the
 * next pages (view.js). Toggle buttons with aria-pressed; hidden until the
 * script finds a Product Catalog to switch.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Saved block content: the toolbar's inner blocks.
 * @var WP_Block $block      Block instance.
 *
 * @package UpliftersSiteBuilderBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$uplifters_site_builder_blocks_shop_toolbar_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_shop_toolbar_prefix = 'uplifters-site-builder-blocks-shop-toolbar';

$uplifters_site_builder_blocks_shop_toolbar_toggle = ! isset( $attributes['showToggle'] ) || (bool) $attributes['showToggle'];
$uplifters_site_builder_blocks_shop_toolbar_view   = $uplifters_site_builder_blocks_shop_toolbar_util::choice( $attributes['defaultView'] ?? 'grid', array( 'grid', 'list' ), 'grid' );

if ( '' === trim( wp_strip_all_tags( (string) $content, true ) ) && ! $uplifters_site_builder_blocks_shop_toolbar_toggle ) {
	return;
}

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_shop_toolbar_values   = array();
$uplifters_site_builder_blocks_shop_toolbar_previous = array(
	'bg'           => 'rgba(0,0,0,0)',
	'border'       => '#e5e7eb',
	'border_width' => 1,
	'radius'       => 10,
	'padding'      => 12,
	'gap'          => 16,
	'icon'         => '#6b7280',
	'active'       => '#111827',
	'active_bg'    => '#f3f4f6',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_shop_toolbar_device ) {
	$uplifters_site_builder_blocks_shop_toolbar_fallback = $uplifters_site_builder_blocks_shop_toolbar_previous;

	$uplifters_site_builder_blocks_shop_toolbar_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_shop_toolbar_util, $uplifters_site_builder_blocks_shop_toolbar_device, $uplifters_site_builder_blocks_shop_toolbar_fallback ) {
		return $uplifters_site_builder_blocks_shop_toolbar_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_shop_toolbar_device, $uplifters_site_builder_blocks_shop_toolbar_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_shop_toolbar_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_shop_toolbar_util, $uplifters_site_builder_blocks_shop_toolbar_get, $uplifters_site_builder_blocks_shop_toolbar_fallback ): string {
		return $uplifters_site_builder_blocks_shop_toolbar_util::color( $uplifters_site_builder_blocks_shop_toolbar_get( $attribute_name, $key ), $uplifters_site_builder_blocks_shop_toolbar_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_shop_toolbar_values[ $uplifters_site_builder_blocks_shop_toolbar_device ] = array(
		'bg'           => $uplifters_site_builder_blocks_shop_toolbar_color( 'bgColor', 'bg' ),
		'border'       => $uplifters_site_builder_blocks_shop_toolbar_color( 'borderColor', 'border' ),
		'border_width' => $uplifters_site_builder_blocks_shop_toolbar_util::number( $uplifters_site_builder_blocks_shop_toolbar_get( 'borderWidth', 'border_width' ), $uplifters_site_builder_blocks_shop_toolbar_fallback['border_width'], 0, 8 ),
		'radius'       => $uplifters_site_builder_blocks_shop_toolbar_util::number( $uplifters_site_builder_blocks_shop_toolbar_get( 'radius', 'radius' ), $uplifters_site_builder_blocks_shop_toolbar_fallback['radius'], 0, 60 ),
		'padding'      => $uplifters_site_builder_blocks_shop_toolbar_util::number( $uplifters_site_builder_blocks_shop_toolbar_get( 'padding', 'padding' ), $uplifters_site_builder_blocks_shop_toolbar_fallback['padding'], 0, 60 ),
		'gap'          => $uplifters_site_builder_blocks_shop_toolbar_util::number( $uplifters_site_builder_blocks_shop_toolbar_get( 'gap', 'gap' ), $uplifters_site_builder_blocks_shop_toolbar_fallback['gap'], 0, 60 ),
		'icon'         => $uplifters_site_builder_blocks_shop_toolbar_color( 'iconColor', 'icon' ),
		'active'       => $uplifters_site_builder_blocks_shop_toolbar_color( 'activeColor', 'active' ),
		'active_bg'    => $uplifters_site_builder_blocks_shop_toolbar_color( 'activeBgColor', 'active_bg' ),
	);

	$uplifters_site_builder_blocks_shop_toolbar_previous = $uplifters_site_builder_blocks_shop_toolbar_values[ $uplifters_site_builder_blocks_shop_toolbar_device ];
}

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_shop_toolbar_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-shop-toolbar-' );
$uplifters_site_builder_blocks_shop_toolbar_s           = '#' . $uplifters_site_builder_blocks_shop_toolbar_instance_id;
$uplifters_site_builder_blocks_shop_toolbar_p           = $uplifters_site_builder_blocks_shop_toolbar_s . ' .' . $uplifters_site_builder_blocks_shop_toolbar_prefix . '__';

$uplifters_site_builder_blocks_shop_toolbar_css  = $uplifters_site_builder_blocks_shop_toolbar_s . '{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;border-style:solid;box-sizing:border-box;}';
$uplifters_site_builder_blocks_shop_toolbar_css .= $uplifters_site_builder_blocks_shop_toolbar_s . '.alignfull{padding-left:var(--wp--style--root--padding-left,0px);padding-right:var(--wp--style--root--padding-right,0px);}';
$uplifters_site_builder_blocks_shop_toolbar_css .= $uplifters_site_builder_blocks_shop_toolbar_p . 'content{display:flex;flex:1 1 auto;flex-wrap:wrap;align-items:center;justify-content:space-between;min-width:0;}';
$uplifters_site_builder_blocks_shop_toolbar_css .= $uplifters_site_builder_blocks_shop_toolbar_p . 'content>*{margin:0 !important;}';
$uplifters_site_builder_blocks_shop_toolbar_css .= $uplifters_site_builder_blocks_shop_toolbar_p . 'views{display:inline-flex;gap:4px;}';
$uplifters_site_builder_blocks_shop_toolbar_css .= $uplifters_site_builder_blocks_shop_toolbar_p . 'views[hidden]{display:none;}';
$uplifters_site_builder_blocks_shop_toolbar_css .= $uplifters_site_builder_blocks_shop_toolbar_p . 'view{display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;margin:0;padding:0;border:0;border-radius:8px;background:transparent;cursor:pointer;}';
$uplifters_site_builder_blocks_shop_toolbar_css .= $uplifters_site_builder_blocks_shop_toolbar_p . 'view svg{width:18px;height:18px;fill:currentColor;}';
$uplifters_site_builder_blocks_shop_toolbar_css .= $uplifters_site_builder_blocks_shop_toolbar_p . 'view:focus-visible{outline:2px solid currentColor;outline-offset:2px;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_shop_toolbar_device => $uplifters_site_builder_blocks_shop_toolbar_media ) {
	$uplifters_site_builder_blocks_shop_toolbar_v = $uplifters_site_builder_blocks_shop_toolbar_values[ $uplifters_site_builder_blocks_shop_toolbar_device ];

	$uplifters_site_builder_blocks_shop_toolbar_css .= $uplifters_site_builder_blocks_shop_toolbar_media;
	$uplifters_site_builder_blocks_shop_toolbar_css .= $uplifters_site_builder_blocks_shop_toolbar_s . '{gap:' . $uplifters_site_builder_blocks_shop_toolbar_v['gap'] . 'px;padding:' . $uplifters_site_builder_blocks_shop_toolbar_v['padding'] . 'px;background-color:' . $uplifters_site_builder_blocks_shop_toolbar_v['bg'] . ';border-color:' . $uplifters_site_builder_blocks_shop_toolbar_v['border'] . ';border-width:' . $uplifters_site_builder_blocks_shop_toolbar_v['border_width'] . 'px;border-radius:' . $uplifters_site_builder_blocks_shop_toolbar_v['radius'] . 'px;}';
	$uplifters_site_builder_blocks_shop_toolbar_css .= $uplifters_site_builder_blocks_shop_toolbar_p . 'content{gap:' . $uplifters_site_builder_blocks_shop_toolbar_v['gap'] . 'px;}';
	$uplifters_site_builder_blocks_shop_toolbar_css .= $uplifters_site_builder_blocks_shop_toolbar_p . 'view{color:' . $uplifters_site_builder_blocks_shop_toolbar_v['icon'] . ';}';
	$uplifters_site_builder_blocks_shop_toolbar_css .= $uplifters_site_builder_blocks_shop_toolbar_p . 'view[aria-pressed="true"]{color:' . $uplifters_site_builder_blocks_shop_toolbar_v['active'] . ';background-color:' . $uplifters_site_builder_blocks_shop_toolbar_v['active_bg'] . ';}';
	$uplifters_site_builder_blocks_shop_toolbar_css .= '' !== $uplifters_site_builder_blocks_shop_toolbar_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_shop_toolbar_css );

$uplifters_site_builder_blocks_shop_toolbar_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'                  => $uplifters_site_builder_blocks_shop_toolbar_instance_id,
		'class'               => $uplifters_site_builder_blocks_shop_toolbar_prefix,
		'data-default-view'   => $uplifters_site_builder_blocks_shop_toolbar_view,
		'data-wp-interactive' => 'uplifters-site-builder-blocks/shop-toolbar',
		'data-wp-init'        => 'callbacks.start',
	)
);
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_shop_toolbar_wrapper_attributes, array() );
	?>
>
	<div class="uplifters-site-builder-blocks-shop-toolbar__content">
		<?php
		// Inner blocks, already rendered and escaped by their own render callbacks.
		echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		?>
	</div>

	<?php if ( $uplifters_site_builder_blocks_shop_toolbar_toggle ) : ?>
		<?php // Shown by view.js once it finds a Product Catalog to switch. ?>
		<div class="uplifters-site-builder-blocks-shop-toolbar__views" role="group" aria-label="<?php esc_attr_e( 'Product view', 'uplifters-site-builder-blocks' ); ?>" hidden>
			<button type="button" class="uplifters-site-builder-blocks-shop-toolbar__view" data-view="grid" aria-pressed="<?php echo 'grid' === $uplifters_site_builder_blocks_shop_toolbar_view ? 'true' : 'false'; ?>" aria-label="<?php esc_attr_e( 'Grid view', 'uplifters-site-builder-blocks' ); ?>" title="<?php esc_attr_e( 'Grid view', 'uplifters-site-builder-blocks' ); ?>">
				<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M1 2.5A1.5 1.5 0 0 1 2.5 1h3A1.5 1.5 0 0 1 7 2.5v3A1.5 1.5 0 0 1 5.5 7h-3A1.5 1.5 0 0 1 1 5.5zm8 0A1.5 1.5 0 0 1 10.5 1h3A1.5 1.5 0 0 1 15 2.5v3A1.5 1.5 0 0 1 13.5 7h-3A1.5 1.5 0 0 1 9 5.5zm-8 8A1.5 1.5 0 0 1 2.5 9h3A1.5 1.5 0 0 1 7 10.5v3A1.5 1.5 0 0 1 5.5 15h-3A1.5 1.5 0 0 1 1 13.5zm8 0A1.5 1.5 0 0 1 10.5 9h3a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 13.5z"></path></svg>
			</button>
			<button type="button" class="uplifters-site-builder-blocks-shop-toolbar__view" data-view="list" aria-pressed="<?php echo 'list' === $uplifters_site_builder_blocks_shop_toolbar_view ? 'true' : 'false'; ?>" aria-label="<?php esc_attr_e( 'List view', 'uplifters-site-builder-blocks' ); ?>" title="<?php esc_attr_e( 'List view', 'uplifters-site-builder-blocks' ); ?>">
				<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M0 2.5A1.5 1.5 0 0 1 1.5 1h3A1.5 1.5 0 0 1 6 2.5v3A1.5 1.5 0 0 1 4.5 7h-3A1.5 1.5 0 0 1 0 5.5zm0 8A1.5 1.5 0 0 1 1.5 9h3A1.5 1.5 0 0 1 6 10.5v3A1.5 1.5 0 0 1 4.5 15h-3A1.5 1.5 0 0 1 0 13.5zM8 3.25a.75.75 0 0 1 .75-.75h6.5a.75.75 0 0 1 0 1.5h-6.5A.75.75 0 0 1 8 3.25m0 3a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5A.75.75 0 0 1 8 6.25m0 5a.75.75 0 0 1 .75-.75h6.5a.75.75 0 0 1 0 1.5h-6.5a.75.75 0 0 1-.75-.75m0 3a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1-.75-.75"></path></svg>
			</button>
		</div>
	<?php endif; ?>
</div>
