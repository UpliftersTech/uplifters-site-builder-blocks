<?php
/**
 * Server-side render callback for the Product Catalog block.
 *
 * Products in a responsive grid of cards. Two ways to pick them:
 * - its own query (ProductQuery): latest, a category, a tag, on sale,
 *   featured, best-selling or top rated, in the order set, with catalog
 *   visibility, private products and the "hide out of stock" setting
 *   respected as on the shop;
 * - "Inherit query from template": on the shop, a product category, tag or
 *   brand archive and product search it shows the page's main query, so it
 *   can replace the main shop grid and follows the visitor's sorting and
 *   filters. Its Products per page and Order by shape that main query
 *   (ProductArchiveQuery). Anywhere else it uses its own query.
 *
 * The grid pages when a Product Pagination block is inside it: the
 * archive's own /page/2/ links when it inherits, else a parameter of its own
 * (ProductPagination). The rest of its inner blocks are its empty state,
 * shown instead of the cards when nothing matches.
 *
 * The Shop Toolbar's grid/list switch adds is-view-list to the grid, which
 * lays the same cards out side by side, as Product List does, with CSS only.
 *
 * The cards are the shared product card (ProductCard). Their add-to-cart
 * buttons carry WooCommerce's own classes and pass through its
 * woocommerce_loop_add_to_cart_link filter, so a simple product goes into
 * the cart without a reload and a variable one links to its page ('Select
 * options'), as on the shop. The hover effect is this block's own, so the other
 * blocks that share the card stay as they are.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Saved block content: the empty state (the
 *                           Product Pagination block prints nothing in it).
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

$uplifters_site_builder_blocks_product_catalog_card       = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_product_catalog_query      = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductQuery::class;
$uplifters_site_builder_blocks_product_catalog_pagination = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductPagination::class;
$uplifters_site_builder_blocks_product_catalog_archive    = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductArchiveQuery::class;
$uplifters_site_builder_blocks_product_catalog_prefix     = 'uplifters-site-builder-blocks-product-catalog';

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_product_catalog_args = (array) apply_filters(
	'uplifters_site_builder_blocks_product_catalog_render_args',
	array(
		'inherit'    => ! empty( $attributes['inheritQuery'] ),
		'query'      => $uplifters_site_builder_blocks_product_catalog_query::args_from( $attributes, 48 ),
		'wishlist'   => ! empty( $attributes['showWishlist'] ),
		'whatsapp'   => ! empty( $attributes['showWhatsApp'] ),
		'card_style' => $uplifters_site_builder_blocks_product_catalog_card::choice( $attributes['cardStyle'] ?? 'classic', $uplifters_site_builder_blocks_product_catalog_card::CARD_STYLES, 'classic' ),
	),
	$attributes,
	$block
);

/*
 * Products: the archive's, or the grid's own query.
 */
$uplifters_site_builder_blocks_product_catalog_inherits = ! empty( $uplifters_site_builder_blocks_product_catalog_args['inherit'] )
	&& isset( $GLOBALS['wp_query'] )
	&& $GLOBALS['wp_query'] instanceof WP_Query
	&& $uplifters_site_builder_blocks_product_catalog_archive::is_archive();

$uplifters_site_builder_blocks_product_catalog_page_arg = $uplifters_site_builder_blocks_product_catalog_inherits ? '' : $uplifters_site_builder_blocks_product_catalog_pagination::query_arg( 'product-catalog' );
$uplifters_site_builder_blocks_product_catalog_paged    = $uplifters_site_builder_blocks_product_catalog_pagination::has_block( $block );

if ( $uplifters_site_builder_blocks_product_catalog_inherits ) {
	$uplifters_site_builder_blocks_product_catalog_found = array(
		'products' => $uplifters_site_builder_blocks_product_catalog_query::from_posts( (array) $GLOBALS['wp_query']->posts ),
		'pages'    => max( 1, (int) $GLOBALS['wp_query']->max_num_pages ),
	);
} else {
	$uplifters_site_builder_blocks_product_catalog_found = $uplifters_site_builder_blocks_product_catalog_query::query(
		array_merge(
			(array) ( $uplifters_site_builder_blocks_product_catalog_args['query'] ?? array() ),
			array(
				'page'     => $uplifters_site_builder_blocks_product_catalog_paged ? $uplifters_site_builder_blocks_product_catalog_pagination::current( $uplifters_site_builder_blocks_product_catalog_page_arg ) : 1,
				'paginate' => $uplifters_site_builder_blocks_product_catalog_paged,
			)
		)
	);
}

$uplifters_site_builder_blocks_product_catalog_products = $uplifters_site_builder_blocks_product_catalog_found['products'];

/*
 * Responsive values: the grid's columns and gap, plus the card's.
 */
$uplifters_site_builder_blocks_product_catalog_values   = $uplifters_site_builder_blocks_product_catalog_card::values( $attributes );
$uplifters_site_builder_blocks_product_catalog_style    = $uplifters_site_builder_blocks_product_catalog_card::style_settings( $attributes );
$uplifters_site_builder_blocks_product_catalog_layout   = array();
$uplifters_site_builder_blocks_product_catalog_previous = array(
	'columns' => 4,
	'gap'     => 24,
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_product_catalog_device ) {
	$uplifters_site_builder_blocks_product_catalog_layout[ $uplifters_site_builder_blocks_product_catalog_device ] = array(
		'columns' => $uplifters_site_builder_blocks_product_catalog_card::number(
			$uplifters_site_builder_blocks_product_catalog_card::responsive_value( $attributes, 'columns', $uplifters_site_builder_blocks_product_catalog_device, $uplifters_site_builder_blocks_product_catalog_previous['columns'] ),
			$uplifters_site_builder_blocks_product_catalog_previous['columns'],
			1,
			6
		),
		'gap'     => $uplifters_site_builder_blocks_product_catalog_card::number(
			$uplifters_site_builder_blocks_product_catalog_card::responsive_value( $attributes, 'gap', $uplifters_site_builder_blocks_product_catalog_device, $uplifters_site_builder_blocks_product_catalog_previous['gap'] ),
			$uplifters_site_builder_blocks_product_catalog_previous['gap'],
			0,
			80
		),
	);

	$uplifters_site_builder_blocks_product_catalog_previous = $uplifters_site_builder_blocks_product_catalog_layout[ $uplifters_site_builder_blocks_product_catalog_device ];
}

/*
 * Card images. A wide grid with few columns has cards several hundred
 * pixels wide, far past the 300px woocommerce_thumbnail; 'woocommerce_single'
 * brings a srcset with the larger sizes, and the sizes attribute tells the
 * browser how wide a card is on each device. A wide or unaligned grid is
 * capped by the theme's wideSize or contentSize when that is a plain px
 * value.
 */
$uplifters_site_builder_blocks_product_catalog_align         = isset( $attributes['align'] ) && is_string( $attributes['align'] ) ? $attributes['align'] : '';
$uplifters_site_builder_blocks_product_catalog_desktop_width = '100vw';

if ( 'full' !== $uplifters_site_builder_blocks_product_catalog_align && function_exists( 'wp_get_global_settings' ) ) {
	// Not text in a classic theme, which sets no width: WordPress answers with
	// all its settings then.
	$uplifters_site_builder_blocks_product_catalog_theme_width = wp_get_global_settings( array( 'layout', 'wide' === $uplifters_site_builder_blocks_product_catalog_align ? 'wideSize' : 'contentSize' ) );

	if ( is_string( $uplifters_site_builder_blocks_product_catalog_theme_width ) && preg_match( '/^\d+(\.\d+)?px$/', trim( $uplifters_site_builder_blocks_product_catalog_theme_width ) ) ) {
		$uplifters_site_builder_blocks_product_catalog_desktop_width = trim( $uplifters_site_builder_blocks_product_catalog_theme_width );
	}
}

$uplifters_site_builder_blocks_product_catalog_image = array(
	'size'  => 'woocommerce_single',
	'sizes' => sprintf(
		'(max-width: 767px) calc(100vw / %1$d), (max-width: 1024px) calc(100vw / %2$d), calc(%3$s / %4$d)',
		$uplifters_site_builder_blocks_product_catalog_layout['mobile']['columns'],
		$uplifters_site_builder_blocks_product_catalog_layout['tablet']['columns'],
		$uplifters_site_builder_blocks_product_catalog_desktop_width,
		$uplifters_site_builder_blocks_product_catalog_layout['desktop']['columns']
	),
);

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_product_catalog_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-product-catalog-' );
$uplifters_site_builder_blocks_product_catalog_selector    = '#' . $uplifters_site_builder_blocks_product_catalog_instance_id;
$uplifters_site_builder_blocks_product_catalog_p           = $uplifters_site_builder_blocks_product_catalog_selector . ' .' . $uplifters_site_builder_blocks_product_catalog_prefix . '__';

$uplifters_site_builder_blocks_product_catalog_css  = $uplifters_site_builder_blocks_product_catalog_selector . ',' . $uplifters_site_builder_blocks_product_catalog_selector . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_product_catalog_css .= $uplifters_site_builder_blocks_product_catalog_p . 'list{display:grid;list-style:none;margin:0;padding:0;}';
$uplifters_site_builder_blocks_product_catalog_css .= $uplifters_site_builder_blocks_product_catalog_card::base_css( $uplifters_site_builder_blocks_product_catalog_selector, $uplifters_site_builder_blocks_product_catalog_prefix );
$uplifters_site_builder_blocks_product_catalog_css .= $uplifters_site_builder_blocks_product_catalog_p . 'empty{padding:32px 0;text-align:center;}';
$uplifters_site_builder_blocks_product_catalog_css .= $uplifters_site_builder_blocks_product_catalog_p . 'empty>*+*{margin-top:16px;}';

// Full width reaches the screen edges; the theme's root padding keeps the
// outer cards off them, in line with the rest of the page.
$uplifters_site_builder_blocks_product_catalog_css .= $uplifters_site_builder_blocks_product_catalog_selector . '.alignfull{padding-left:var(--wp--style--root--padding-left,0px);padding-right:var(--wp--style--root--padding-right,0px);}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_product_catalog_device => $uplifters_site_builder_blocks_product_catalog_media ) {
	$uplifters_site_builder_blocks_product_catalog_l = $uplifters_site_builder_blocks_product_catalog_layout[ $uplifters_site_builder_blocks_product_catalog_device ];

	$uplifters_site_builder_blocks_product_catalog_css .= $uplifters_site_builder_blocks_product_catalog_media;
	$uplifters_site_builder_blocks_product_catalog_css .= $uplifters_site_builder_blocks_product_catalog_p . 'list{grid-template-columns:repeat(' . $uplifters_site_builder_blocks_product_catalog_l['columns'] . ',minmax(0,1fr));gap:' . $uplifters_site_builder_blocks_product_catalog_l['gap'] . 'px;}';
	$uplifters_site_builder_blocks_product_catalog_css .= $uplifters_site_builder_blocks_product_catalog_card::device_css( $uplifters_site_builder_blocks_product_catalog_selector, $uplifters_site_builder_blocks_product_catalog_prefix, $uplifters_site_builder_blocks_product_catalog_values[ $uplifters_site_builder_blocks_product_catalog_device ] );
	$uplifters_site_builder_blocks_product_catalog_css .= $uplifters_site_builder_blocks_product_catalog_card::padding_css( $uplifters_site_builder_blocks_product_catalog_selector, $uplifters_site_builder_blocks_product_catalog_prefix, $uplifters_site_builder_blocks_product_catalog_values[ $uplifters_site_builder_blocks_product_catalog_device ] );
	$uplifters_site_builder_blocks_product_catalog_css .= '' !== $uplifters_site_builder_blocks_product_catalog_media ? '}' : '';
}

$uplifters_site_builder_blocks_product_catalog_css .= $uplifters_site_builder_blocks_product_catalog_card::style_css( $uplifters_site_builder_blocks_product_catalog_selector, $uplifters_site_builder_blocks_product_catalog_prefix, $uplifters_site_builder_blocks_product_catalog_style );

/*
 * List view, from the Shop Toolbar's switch: one card per row, the image
 * beside the details, stacked again on phones.
 */
$uplifters_site_builder_blocks_product_catalog_css .= $uplifters_site_builder_blocks_product_catalog_selector . '.is-view-list .uplifters-site-builder-blocks-product-catalog__list{grid-template-columns:minmax(0,1fr) !important;}';
$uplifters_site_builder_blocks_product_catalog_css .= '@media(min-width:768px){' . $uplifters_site_builder_blocks_product_catalog_selector . '.is-view-list .uplifters-site-builder-blocks-product-catalog__item{flex-direction:row;align-items:stretch;}' . $uplifters_site_builder_blocks_product_catalog_selector . '.is-view-list .uplifters-site-builder-blocks-product-catalog__media{flex:0 0 220px;max-width:40%;}' . $uplifters_site_builder_blocks_product_catalog_selector . '.is-view-list .uplifters-site-builder-blocks-product-catalog__body{justify-content:center;}}';

if ( 'minimal' === ( $uplifters_site_builder_blocks_product_catalog_args['card_style'] ?? 'classic' ) ) {
	// No box around the card: its text lines up with the image's edge.
	$uplifters_site_builder_blocks_product_catalog_css .= $uplifters_site_builder_blocks_product_catalog_p . 'body{padding-left:0;padding-right:0;}';
}

/*
 * Hover, on devices that have it: the shadow deepens (a Minimal card has no box
 * to shade), and the card lifts and its
 * image zooms a little. Only transform and box-shadow change, so nothing shifts
 * the layout.
 */
$uplifters_site_builder_blocks_product_catalog_css .= $uplifters_site_builder_blocks_product_catalog_p . 'item{transition:transform .2s ease,box-shadow .2s ease;}';
$uplifters_site_builder_blocks_product_catalog_css .= $uplifters_site_builder_blocks_product_catalog_p . 'image img{transition:transform .3s ease;}';

if ( 'minimal' !== ( $uplifters_site_builder_blocks_product_catalog_args['card_style'] ?? 'classic' ) ) {
	$uplifters_site_builder_blocks_product_catalog_css .= '@media(hover:hover){' . $uplifters_site_builder_blocks_product_catalog_p . 'item:hover{box-shadow:' . $uplifters_site_builder_blocks_product_catalog_card::SHADOWS['strong'] . ';}}';
}

$uplifters_site_builder_blocks_product_catalog_css .= '@media(hover:hover){' . $uplifters_site_builder_blocks_product_catalog_p . 'item:hover{transform:translateY(-4px);}' . $uplifters_site_builder_blocks_product_catalog_p . 'item:hover .' . $uplifters_site_builder_blocks_product_catalog_prefix . '__image img{transform:scale(1.04);}}';

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_product_catalog_css );

if ( $uplifters_site_builder_blocks_product_catalog_products ) {
	$uplifters_site_builder_blocks_product_catalog_card::enqueue_add_to_cart_script();
}

$uplifters_site_builder_blocks_product_catalog_badge = $uplifters_site_builder_blocks_product_catalog_card::badge_settings( $attributes );
$uplifters_site_builder_blocks_product_catalog_links = $uplifters_site_builder_blocks_product_catalog_paged && $uplifters_site_builder_blocks_product_catalog_products
	? $uplifters_site_builder_blocks_product_catalog_pagination::render_blocks(
		$block,
		(int) $uplifters_site_builder_blocks_product_catalog_found['pages'],
		$uplifters_site_builder_blocks_product_catalog_pagination::current( $uplifters_site_builder_blocks_product_catalog_page_arg ),
		$uplifters_site_builder_blocks_product_catalog_page_arg
	)
	: '';

$uplifters_site_builder_blocks_product_catalog_wrapper = array(
	'id'    => $uplifters_site_builder_blocks_product_catalog_instance_id,
	'class' => $uplifters_site_builder_blocks_product_catalog_prefix . ' is-card-' . ( $uplifters_site_builder_blocks_product_catalog_args['card_style'] ?? 'classic' ),
);

// Where the wishlist hearts save to, for view.js (see WishlistStore).
if ( ! empty( $uplifters_site_builder_blocks_product_catalog_args['wishlist'] ) && $uplifters_site_builder_blocks_product_catalog_products ) {
	$uplifters_site_builder_blocks_product_catalog_wrapper['data-uplifters-wishlist'] = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\WishlistEnhance\WishlistStore::config();
}

// The block's Interactivity region; its view module starts on it.
$uplifters_site_builder_blocks_product_catalog_wrapper['data-wp-interactive'] = 'uplifters-site-builder-blocks/product-catalog';
$uplifters_site_builder_blocks_product_catalog_wrapper['data-wp-init']        = 'callbacks.start';

$uplifters_site_builder_blocks_product_catalog_wrapper_attributes = get_block_wrapper_attributes( $uplifters_site_builder_blocks_product_catalog_wrapper );
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_product_catalog_wrapper_attributes, array() );
	?>
>
	<?php if ( ! $uplifters_site_builder_blocks_product_catalog_products ) : ?>
		<div class="uplifters-site-builder-blocks-product-catalog__empty">
			<?php
			if ( '' !== trim( (string) $content ) ) {
				// The block's own inner blocks, already rendered by WordPress.
				echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			} else {
				echo '<p>' . esc_html__( 'No products were found matching your selection.', 'uplifters-site-builder-blocks' ) . '</p>';
			}
			?>
		</div>
	<?php else : ?>
		<ul class="uplifters-site-builder-blocks-product-catalog__list">
			<?php
			foreach ( $uplifters_site_builder_blocks_product_catalog_products as $uplifters_site_builder_blocks_product_catalog_product ) {
				$uplifters_site_builder_blocks_product_catalog_card_html = $uplifters_site_builder_blocks_product_catalog_card::render(
					$uplifters_site_builder_blocks_product_catalog_product,
					$uplifters_site_builder_blocks_product_catalog_prefix,
					$uplifters_site_builder_blocks_product_catalog_badge,
					$uplifters_site_builder_blocks_product_catalog_image,
					array(
						'wishlist' => ! empty( $uplifters_site_builder_blocks_product_catalog_args['wishlist'] ),
						'whatsapp' => ! empty( $uplifters_site_builder_blocks_product_catalog_args['whatsapp'] ),
					)
				);
				echo $uplifters_site_builder_blocks_product_catalog_card_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- ProductCard::render() escapes everything it prints.
			}
			?>
		</ul>

		<?php
		// The Product Pagination block escapes everything it prints.
		echo $uplifters_site_builder_blocks_product_catalog_links; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		?>
	<?php endif; ?>
</div>
