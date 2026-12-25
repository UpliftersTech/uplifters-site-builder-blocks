<?php
/**
 * Server-side render callback for the Product List block.
 *
 * Products in horizontal cards: the image on the left; name, rating, price,
 * a few words of the short description and the button on the right. The
 * Product Catalog's queries (ProductQuery) and its card (ProductCard), laid out
 * side by side, so a card shows and works the same in both. Below the stack
 * breakpoint the image goes on top.
 *
 * The list pages when a Product Pagination block is inside it, with a
 * parameter of its own (ProductPagination), so it never moves another
 * listing on the page. With nothing to show the block renders nothing.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Saved block content: its Product Pagination
 *                           block, which prints nothing there.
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

$uplifters_site_builder_blocks_product_list_card       = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_product_list_query      = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductQuery::class;
$uplifters_site_builder_blocks_product_list_pagination = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductPagination::class;
$uplifters_site_builder_blocks_product_list_prefix     = 'uplifters-site-builder-blocks-product-list';

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_product_list_args = (array) apply_filters(
	'uplifters_site_builder_blocks_product_list_render_args',
	array(
		'query'      => $uplifters_site_builder_blocks_product_list_query::args_from( $attributes, 48 ),
		'excerpt'    => $uplifters_site_builder_blocks_product_list_card::number( $attributes['excerptLength'] ?? 20, 20, 5, 80 ),
		'stack'      => $uplifters_site_builder_blocks_product_list_card::choice( $attributes['stackBreakpoint'] ?? 'mobile', array( 'mobile', 'tablet', 'never' ), 'mobile' ),
		'wishlist'   => ! empty( $attributes['showWishlist'] ),
		'whatsapp'   => ! empty( $attributes['showWhatsApp'] ),
		'card_style' => $uplifters_site_builder_blocks_product_list_card::choice( $attributes['cardStyle'] ?? 'classic', $uplifters_site_builder_blocks_product_list_card::CARD_STYLES, 'classic' ),
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_product_list_page_arg = $uplifters_site_builder_blocks_product_list_pagination::query_arg( 'product-list' );
$uplifters_site_builder_blocks_product_list_paged    = $uplifters_site_builder_blocks_product_list_pagination::has_block( $block );
$uplifters_site_builder_blocks_product_list_page     = $uplifters_site_builder_blocks_product_list_paged ? $uplifters_site_builder_blocks_product_list_pagination::current( $uplifters_site_builder_blocks_product_list_page_arg ) : 1;

$uplifters_site_builder_blocks_product_list_found = $uplifters_site_builder_blocks_product_list_query::query(
	array_merge(
		(array) ( $uplifters_site_builder_blocks_product_list_args['query'] ?? array() ),
		array(
			'page'     => $uplifters_site_builder_blocks_product_list_page,
			'paginate' => $uplifters_site_builder_blocks_product_list_paged,
		)
	)
);

$uplifters_site_builder_blocks_product_list_products = $uplifters_site_builder_blocks_product_list_found['products'];

if ( ! $uplifters_site_builder_blocks_product_list_products ) {
	return;
}

/*
 * Responsive values: the image's width, the gap and the excerpt, plus the
 * card's.
 */
$uplifters_site_builder_blocks_product_list_values   = $uplifters_site_builder_blocks_product_list_card::values( $attributes );
$uplifters_site_builder_blocks_product_list_style    = $uplifters_site_builder_blocks_product_list_card::style_settings( $attributes );
$uplifters_site_builder_blocks_product_list_layout   = array();
$uplifters_site_builder_blocks_product_list_previous = array(
	'image_width'   => 220,
	'gap'           => 20,
	'show_excerpt'  => true,
	'excerpt_size'  => 14,
	'excerpt_color' => '#4b5563',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_product_list_device ) {
	$uplifters_site_builder_blocks_product_list_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_product_list_card, $uplifters_site_builder_blocks_product_list_device, $uplifters_site_builder_blocks_product_list_previous ) {
		return $uplifters_site_builder_blocks_product_list_card::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_product_list_device, $uplifters_site_builder_blocks_product_list_previous[ $key ] );
	};

	$uplifters_site_builder_blocks_product_list_layout[ $uplifters_site_builder_blocks_product_list_device ] = array(
		'image_width'   => $uplifters_site_builder_blocks_product_list_card::number( $uplifters_site_builder_blocks_product_list_get( 'imageWidth', 'image_width' ), $uplifters_site_builder_blocks_product_list_previous['image_width'], 60, 600 ),
		'gap'           => $uplifters_site_builder_blocks_product_list_card::number( $uplifters_site_builder_blocks_product_list_get( 'gap', 'gap' ), $uplifters_site_builder_blocks_product_list_previous['gap'], 0, 80 ),
		'show_excerpt'  => false !== $uplifters_site_builder_blocks_product_list_get( 'showExcerpt', 'show_excerpt' ),
		'excerpt_size'  => $uplifters_site_builder_blocks_product_list_card::number( $uplifters_site_builder_blocks_product_list_get( 'excerptFontSize', 'excerpt_size' ), $uplifters_site_builder_blocks_product_list_previous['excerpt_size'], 10, 30 ),
		'excerpt_color' => $uplifters_site_builder_blocks_product_list_card::color( $uplifters_site_builder_blocks_product_list_get( 'excerptColor', 'excerpt_color' ), $uplifters_site_builder_blocks_product_list_previous['excerpt_color'] ),
	);

	$uplifters_site_builder_blocks_product_list_previous = $uplifters_site_builder_blocks_product_list_layout[ $uplifters_site_builder_blocks_product_list_device ];
}

// The image is at most its set width, and the full card width once stacked.
$uplifters_site_builder_blocks_product_list_image = array(
	'size'  => 'woocommerce_single',
	'sizes' => sprintf(
		'(max-width: 767px) %1$s, (max-width: 1024px) %2$s, %3$dpx',
		'mobile' === $uplifters_site_builder_blocks_product_list_args['stack'] || 'tablet' === $uplifters_site_builder_blocks_product_list_args['stack'] ? '100vw' : $uplifters_site_builder_blocks_product_list_layout['mobile']['image_width'] . 'px',
		'tablet' === $uplifters_site_builder_blocks_product_list_args['stack'] ? '100vw' : $uplifters_site_builder_blocks_product_list_layout['tablet']['image_width'] . 'px',
		$uplifters_site_builder_blocks_product_list_layout['desktop']['image_width']
	),
);

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_product_list_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-product-list-' );
$uplifters_site_builder_blocks_product_list_selector    = '#' . $uplifters_site_builder_blocks_product_list_instance_id;
$uplifters_site_builder_blocks_product_list_p           = $uplifters_site_builder_blocks_product_list_selector . ' .' . $uplifters_site_builder_blocks_product_list_prefix . '__';

$uplifters_site_builder_blocks_product_list_css  = $uplifters_site_builder_blocks_product_list_selector . ',' . $uplifters_site_builder_blocks_product_list_selector . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_product_list_css .= $uplifters_site_builder_blocks_product_list_p . 'list{display:flex;flex-direction:column;list-style:none;margin:0;padding:0;}';
$uplifters_site_builder_blocks_product_list_css .= $uplifters_site_builder_blocks_product_list_card::base_css( $uplifters_site_builder_blocks_product_list_selector, $uplifters_site_builder_blocks_product_list_prefix );
$uplifters_site_builder_blocks_product_list_css .= $uplifters_site_builder_blocks_product_list_selector . '.alignfull{padding-left:var(--wp--style--root--padding-left,0px);padding-right:var(--wp--style--root--padding-right,0px);}';

// Side by side: the image a column of its own, the details beside it.
$uplifters_site_builder_blocks_product_list_side  = $uplifters_site_builder_blocks_product_list_p . 'item{flex-direction:row;align-items:stretch;}';
$uplifters_site_builder_blocks_product_list_side .= $uplifters_site_builder_blocks_product_list_p . 'body{justify-content:center;}';
$uplifters_site_builder_blocks_product_list_side .= $uplifters_site_builder_blocks_product_list_p . 'actions{margin-top:4px;}';

// Stacked: the image on top, as in a grid card.
$uplifters_site_builder_blocks_product_list_stacked  = $uplifters_site_builder_blocks_product_list_p . 'item{flex-direction:column;}';
$uplifters_site_builder_blocks_product_list_stacked .= $uplifters_site_builder_blocks_product_list_p . 'media{flex:none;width:100%;max-width:none;}';

$uplifters_site_builder_blocks_product_list_stack_at = array(
	'mobile' => 'mobile',
	'tablet' => 'tablet',
	'never'  => '',
);

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_product_list_device => $uplifters_site_builder_blocks_product_list_media ) {
	$uplifters_site_builder_blocks_product_list_l = $uplifters_site_builder_blocks_product_list_layout[ $uplifters_site_builder_blocks_product_list_device ];

	$uplifters_site_builder_blocks_product_list_stacks = 'mobile' === $uplifters_site_builder_blocks_product_list_device
		? '' !== $uplifters_site_builder_blocks_product_list_stack_at[ $uplifters_site_builder_blocks_product_list_args['stack'] ]
		: ( 'tablet' === $uplifters_site_builder_blocks_product_list_device && 'tablet' === $uplifters_site_builder_blocks_product_list_args['stack'] );

	$uplifters_site_builder_blocks_product_list_css .= $uplifters_site_builder_blocks_product_list_media;
	$uplifters_site_builder_blocks_product_list_css .= $uplifters_site_builder_blocks_product_list_p . 'list{gap:' . $uplifters_site_builder_blocks_product_list_l['gap'] . 'px;}';
	$uplifters_site_builder_blocks_product_list_css .= $uplifters_site_builder_blocks_product_list_stacks ? $uplifters_site_builder_blocks_product_list_stacked : $uplifters_site_builder_blocks_product_list_side . $uplifters_site_builder_blocks_product_list_p . 'media{flex:0 0 ' . $uplifters_site_builder_blocks_product_list_l['image_width'] . 'px;max-width:45%;}';
	$uplifters_site_builder_blocks_product_list_css .= $uplifters_site_builder_blocks_product_list_p . 'excerpt{display:' . ( $uplifters_site_builder_blocks_product_list_l['show_excerpt'] ? 'block' : 'none' ) . ';font-size:' . $uplifters_site_builder_blocks_product_list_l['excerpt_size'] . 'px;color:' . $uplifters_site_builder_blocks_product_list_l['excerpt_color'] . ';opacity:1;}';
	$uplifters_site_builder_blocks_product_list_css .= $uplifters_site_builder_blocks_product_list_card::device_css( $uplifters_site_builder_blocks_product_list_selector, $uplifters_site_builder_blocks_product_list_prefix, $uplifters_site_builder_blocks_product_list_values[ $uplifters_site_builder_blocks_product_list_device ] );
	$uplifters_site_builder_blocks_product_list_css .= $uplifters_site_builder_blocks_product_list_card::padding_css( $uplifters_site_builder_blocks_product_list_selector, $uplifters_site_builder_blocks_product_list_prefix, $uplifters_site_builder_blocks_product_list_values[ $uplifters_site_builder_blocks_product_list_device ] );
	$uplifters_site_builder_blocks_product_list_css .= '' !== $uplifters_site_builder_blocks_product_list_media ? '}' : '';
}

$uplifters_site_builder_blocks_product_list_css .= $uplifters_site_builder_blocks_product_list_card::style_css( $uplifters_site_builder_blocks_product_list_selector, $uplifters_site_builder_blocks_product_list_prefix, $uplifters_site_builder_blocks_product_list_style );

if ( 'minimal' === $uplifters_site_builder_blocks_product_list_args['card_style'] ) {
	// No box around the card: the details sit right beside the image.
	$uplifters_site_builder_blocks_product_list_css .= $uplifters_site_builder_blocks_product_list_p . 'body{padding-top:0;padding-right:0;padding-bottom:0;}';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_product_list_css );

$uplifters_site_builder_blocks_product_list_card::enqueue_add_to_cart_script();

$uplifters_site_builder_blocks_product_list_badge = $uplifters_site_builder_blocks_product_list_card::badge_settings( $attributes );
$uplifters_site_builder_blocks_product_list_links = $uplifters_site_builder_blocks_product_list_paged
	? $uplifters_site_builder_blocks_product_list_pagination::render_blocks( $block, (int) $uplifters_site_builder_blocks_product_list_found['pages'], $uplifters_site_builder_blocks_product_list_page, $uplifters_site_builder_blocks_product_list_page_arg )
	: '';

$uplifters_site_builder_blocks_product_list_wrapper = array(
	'id'    => $uplifters_site_builder_blocks_product_list_instance_id,
	'class' => $uplifters_site_builder_blocks_product_list_prefix . ' is-card-' . $uplifters_site_builder_blocks_product_list_args['card_style'],
);

// Where the wishlist hearts save to, for view.js (see WishlistStore).
if ( ! empty( $uplifters_site_builder_blocks_product_list_args['wishlist'] ) ) {
	$uplifters_site_builder_blocks_product_list_wrapper['data-uplifters-wishlist'] = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\WishlistEnhance\WishlistStore::config();
}

// The block's Interactivity region; its view module starts on it.
$uplifters_site_builder_blocks_product_list_wrapper['data-wp-interactive'] = 'uplifters-site-builder-blocks/product-list';
$uplifters_site_builder_blocks_product_list_wrapper['data-wp-init']        = 'callbacks.start';

$uplifters_site_builder_blocks_product_list_wrapper_attributes = get_block_wrapper_attributes( $uplifters_site_builder_blocks_product_list_wrapper );
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_product_list_wrapper_attributes, array() );
	?>
>
	<ul class="uplifters-site-builder-blocks-product-list__list">
		<?php
		foreach ( $uplifters_site_builder_blocks_product_list_products as $uplifters_site_builder_blocks_product_list_product ) {
			$uplifters_site_builder_blocks_product_list_card_html = $uplifters_site_builder_blocks_product_list_card::render(
				$uplifters_site_builder_blocks_product_list_product,
				$uplifters_site_builder_blocks_product_list_prefix,
				$uplifters_site_builder_blocks_product_list_badge,
				$uplifters_site_builder_blocks_product_list_image,
				array(
					'wishlist' => ! empty( $uplifters_site_builder_blocks_product_list_args['wishlist'] ),
					'whatsapp' => ! empty( $uplifters_site_builder_blocks_product_list_args['whatsapp'] ),
					'excerpt'  => (int) $uplifters_site_builder_blocks_product_list_args['excerpt'],
				)
			);
			echo $uplifters_site_builder_blocks_product_list_card_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- ProductCard::render() escapes everything it prints.
		}
		?>
	</ul>

	<?php
	// The Product Pagination block escapes everything it prints.
	echo $uplifters_site_builder_blocks_product_list_links; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	?>
</div>
