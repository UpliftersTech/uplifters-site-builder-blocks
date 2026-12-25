<?php
/**
 * Server-side render callback for the Recently Viewed block.
 *
 * The products this shopper looked at lately, newest first, in the shared
 * product card: a grid, or a compact list. Which products those are is
 * known only in the shopper's browser (ProductRecentlyViewed keeps the list
 * there), so this prints the block's heading, an empty list and the card
 * CSS, all hidden; view.js reads the list, asks the Store API for the
 * products and draws their cards (store-product-card.js), leaving out the
 * product of the page it is on. With nothing to show the block stays hidden,
 * and the same HTML serves every shopper, so the page can be cached.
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

if ( ! function_exists( 'wc_placeholder_img_src' ) ) {
	return;
}

$uplifters_site_builder_blocks_recently_viewed_card    = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_recently_viewed_tracker = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductRecentlyViewed::class;
$uplifters_site_builder_blocks_recently_viewed_prefix  = 'uplifters-site-builder-blocks-recently-viewed';

$uplifters_site_builder_blocks_recently_viewed_number   = $uplifters_site_builder_blocks_recently_viewed_card::number( $attributes['number'] ?? 4, 4, 1, $uplifters_site_builder_blocks_recently_viewed_tracker::MAX_ITEMS );
$uplifters_site_builder_blocks_recently_viewed_layout   = $uplifters_site_builder_blocks_recently_viewed_card::choice( $attributes['layout'] ?? 'grid', array( 'grid', 'list' ), 'grid' );
$uplifters_site_builder_blocks_recently_viewed_wishlist = ! empty( $attributes['showWishlist'] );
$uplifters_site_builder_blocks_recently_viewed_tag      = $uplifters_site_builder_blocks_recently_viewed_card::choice( $attributes['headingTag'] ?? 'h2', array( 'h2', 'h3', 'h4' ), 'h2' );
$uplifters_site_builder_blocks_recently_viewed_heading  = ( ! isset( $attributes['showHeading'] ) || $attributes['showHeading'] )
	? ( '' !== trim( (string) ( $attributes['heading'] ?? '' ) ) ? trim( (string) $attributes['heading'] ) : __( 'Recently viewed', 'uplifters-site-builder-blocks' ) )
	: '';

// On a product page, that product is the one being viewed, not a recent one.
$uplifters_site_builder_blocks_recently_viewed_current = 0;

if ( isset( $block->context['postId'], $block->context['postType'] ) && 'product' === $block->context['postType'] ) {
	$uplifters_site_builder_blocks_recently_viewed_current = absint( $block->context['postId'] );
} elseif ( function_exists( 'is_product' ) && is_product() ) {
	$uplifters_site_builder_blocks_recently_viewed_current = get_queried_object_id();
}

/*
 * Responsive values: the list's columns and gap, the heading's, plus the
 * card's.
 */
$uplifters_site_builder_blocks_recently_viewed_values   = $uplifters_site_builder_blocks_recently_viewed_card::values( $attributes );
$uplifters_site_builder_blocks_recently_viewed_layouts  = array();
$uplifters_site_builder_blocks_recently_viewed_previous = array(
	'columns'        => 4,
	'gap'            => 24,
	'heading_align'  => 'left',
	'heading_size'   => 26,
	'heading_weight' => '700',
	'heading_color'  => '#111827',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_recently_viewed_device ) {
	$uplifters_site_builder_blocks_recently_viewed_fallback = $uplifters_site_builder_blocks_recently_viewed_previous;

	$uplifters_site_builder_blocks_recently_viewed_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_recently_viewed_card, $uplifters_site_builder_blocks_recently_viewed_device, $uplifters_site_builder_blocks_recently_viewed_fallback ) {
		return $uplifters_site_builder_blocks_recently_viewed_card::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_recently_viewed_device, $uplifters_site_builder_blocks_recently_viewed_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_recently_viewed_layouts[ $uplifters_site_builder_blocks_recently_viewed_device ] = array(
		'columns'        => $uplifters_site_builder_blocks_recently_viewed_card::number( $uplifters_site_builder_blocks_recently_viewed_get( 'columns', 'columns' ), $uplifters_site_builder_blocks_recently_viewed_fallback['columns'], 1, 6 ),
		'gap'            => $uplifters_site_builder_blocks_recently_viewed_card::number( $uplifters_site_builder_blocks_recently_viewed_get( 'gap', 'gap' ), $uplifters_site_builder_blocks_recently_viewed_fallback['gap'], 0, 80 ),
		'heading_align'  => $uplifters_site_builder_blocks_recently_viewed_card::choice( $uplifters_site_builder_blocks_recently_viewed_get( 'headingAlign', 'heading_align' ), array_keys( $uplifters_site_builder_blocks_recently_viewed_card::JUSTIFY ), $uplifters_site_builder_blocks_recently_viewed_fallback['heading_align'] ),
		'heading_font'   => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_recently_viewed_card::responsive_value( $attributes, 'headingFontFamily', $uplifters_site_builder_blocks_recently_viewed_device, 'inherit' )
		) ?: 'inherit',
		'heading_size'   => $uplifters_site_builder_blocks_recently_viewed_card::number( $uplifters_site_builder_blocks_recently_viewed_get( 'headingFontSize', 'heading_size' ), $uplifters_site_builder_blocks_recently_viewed_fallback['heading_size'], 12, 60 ),
		'heading_weight' => $uplifters_site_builder_blocks_recently_viewed_card::choice( (string) $uplifters_site_builder_blocks_recently_viewed_get( 'headingFontWeight', 'heading_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_recently_viewed_fallback['heading_weight'] ),
		'heading_color'  => $uplifters_site_builder_blocks_recently_viewed_card::color( $uplifters_site_builder_blocks_recently_viewed_get( 'headingColor', 'heading_color' ), $uplifters_site_builder_blocks_recently_viewed_fallback['heading_color'] ),
	);

	$uplifters_site_builder_blocks_recently_viewed_previous = $uplifters_site_builder_blocks_recently_viewed_layouts[ $uplifters_site_builder_blocks_recently_viewed_device ];
}

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_recently_viewed_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-recently-viewed-' );
$uplifters_site_builder_blocks_recently_viewed_s           = '#' . $uplifters_site_builder_blocks_recently_viewed_instance_id;
$uplifters_site_builder_blocks_recently_viewed_p           = $uplifters_site_builder_blocks_recently_viewed_s . ' .' . $uplifters_site_builder_blocks_recently_viewed_prefix . '__';
$uplifters_site_builder_blocks_recently_viewed_compact     = 'list' === $uplifters_site_builder_blocks_recently_viewed_layout;

$uplifters_site_builder_blocks_recently_viewed_css  = $uplifters_site_builder_blocks_recently_viewed_s . ',' . $uplifters_site_builder_blocks_recently_viewed_s . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_recently_viewed_css .= $uplifters_site_builder_blocks_recently_viewed_s . '[hidden]{display:none;}';
$uplifters_site_builder_blocks_recently_viewed_css .= $uplifters_site_builder_blocks_recently_viewed_s . '.alignfull{padding-left:var(--wp--style--root--padding-left,0px);padding-right:var(--wp--style--root--padding-right,0px);}';
$uplifters_site_builder_blocks_recently_viewed_css .= $uplifters_site_builder_blocks_recently_viewed_p . 'heading{margin:0 0 20px;line-height:1.25;}';
$uplifters_site_builder_blocks_recently_viewed_css .= $uplifters_site_builder_blocks_recently_viewed_p . 'list{display:grid;list-style:none;margin:0;padding:0;}';
$uplifters_site_builder_blocks_recently_viewed_css .= $uplifters_site_builder_blocks_recently_viewed_card::base_css( $uplifters_site_builder_blocks_recently_viewed_s, $uplifters_site_builder_blocks_recently_viewed_prefix );

if ( $uplifters_site_builder_blocks_recently_viewed_compact ) {
	// A small image beside the name, the rating and the price.
	$uplifters_site_builder_blocks_recently_viewed_css .= $uplifters_site_builder_blocks_recently_viewed_p . 'item{flex-direction:row;align-items:center;}';
	$uplifters_site_builder_blocks_recently_viewed_css .= $uplifters_site_builder_blocks_recently_viewed_p . 'media{flex:none;width:88px;}';
	$uplifters_site_builder_blocks_recently_viewed_css .= $uplifters_site_builder_blocks_recently_viewed_p . 'badge,' . $uplifters_site_builder_blocks_recently_viewed_p . 'wishlist,' . $uplifters_site_builder_blocks_recently_viewed_p . 'actions{display:none !important;}';
	$uplifters_site_builder_blocks_recently_viewed_css .= $uplifters_site_builder_blocks_recently_viewed_p . 'body{gap:4px;padding:10px 14px !important;}';
}

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_recently_viewed_device => $uplifters_site_builder_blocks_recently_viewed_media ) {
	$uplifters_site_builder_blocks_recently_viewed_l = $uplifters_site_builder_blocks_recently_viewed_layouts[ $uplifters_site_builder_blocks_recently_viewed_device ];

	$uplifters_site_builder_blocks_recently_viewed_css .= $uplifters_site_builder_blocks_recently_viewed_media;
	$uplifters_site_builder_blocks_recently_viewed_css .= $uplifters_site_builder_blocks_recently_viewed_p . 'list{grid-template-columns:repeat(' . $uplifters_site_builder_blocks_recently_viewed_l['columns'] . ',minmax(0,1fr));gap:' . $uplifters_site_builder_blocks_recently_viewed_l['gap'] . 'px;}';
	$uplifters_site_builder_blocks_recently_viewed_css .= $uplifters_site_builder_blocks_recently_viewed_p . 'heading{text-align:' . $uplifters_site_builder_blocks_recently_viewed_l['heading_align'] . ';font-family:' . $uplifters_site_builder_blocks_recently_viewed_l['heading_font'] . ';font-size:' . $uplifters_site_builder_blocks_recently_viewed_l['heading_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_recently_viewed_l['heading_weight'] . ';color:' . $uplifters_site_builder_blocks_recently_viewed_l['heading_color'] . ';}';
	$uplifters_site_builder_blocks_recently_viewed_css .= $uplifters_site_builder_blocks_recently_viewed_card::device_css( $uplifters_site_builder_blocks_recently_viewed_s, $uplifters_site_builder_blocks_recently_viewed_prefix, $uplifters_site_builder_blocks_recently_viewed_values[ $uplifters_site_builder_blocks_recently_viewed_device ] );
	$uplifters_site_builder_blocks_recently_viewed_css .= $uplifters_site_builder_blocks_recently_viewed_card::padding_css( $uplifters_site_builder_blocks_recently_viewed_s, $uplifters_site_builder_blocks_recently_viewed_prefix, $uplifters_site_builder_blocks_recently_viewed_values[ $uplifters_site_builder_blocks_recently_viewed_device ] );
	$uplifters_site_builder_blocks_recently_viewed_css .= $uplifters_site_builder_blocks_recently_viewed_compact ? $uplifters_site_builder_blocks_recently_viewed_p . 'image{aspect-ratio:1/1;}' : '';
	$uplifters_site_builder_blocks_recently_viewed_css .= '' !== $uplifters_site_builder_blocks_recently_viewed_media ? '}' : '';
}

$uplifters_site_builder_blocks_recently_viewed_css .= $uplifters_site_builder_blocks_recently_viewed_card::style_css( $uplifters_site_builder_blocks_recently_viewed_s, $uplifters_site_builder_blocks_recently_viewed_prefix, $uplifters_site_builder_blocks_recently_viewed_card::style_settings( array() ) );

if ( 'minimal' === ( $attributes['cardStyle'] ?? 'classic' ) && ! $uplifters_site_builder_blocks_recently_viewed_compact ) {
	// No box around the card: its text lines up with the image's edge.
	$uplifters_site_builder_blocks_recently_viewed_css .= $uplifters_site_builder_blocks_recently_viewed_p . 'body{padding-left:0;padding-right:0;}';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_recently_viewed_css );

$uplifters_site_builder_blocks_recently_viewed_card::enqueue_add_to_cart_script();

$uplifters_site_builder_blocks_recently_viewed_wrapper = array(
	'id'               => $uplifters_site_builder_blocks_recently_viewed_instance_id,
	'class'            => $uplifters_site_builder_blocks_recently_viewed_prefix . ' is-' . $uplifters_site_builder_blocks_recently_viewed_layout,
	'data-store-api'   => esc_url_raw( rest_url( 'wc/store/v1/' ) ),
	'data-number'      => (string) $uplifters_site_builder_blocks_recently_viewed_number,
	'data-exclude'     => (string) $uplifters_site_builder_blocks_recently_viewed_current,
	'data-wishlist'    => $uplifters_site_builder_blocks_recently_viewed_wishlist ? '1' : '0',
	'data-ajax'        => 'yes' === get_option( 'woocommerce_enable_ajax_add_to_cart' ) ? '1' : '0',
	'data-ratings'     => wc_review_ratings_enabled() ? '1' : '0',
	'data-placeholder' => esc_url_raw( wc_placeholder_img_src( 'woocommerce_thumbnail' ) ),
	'data-labels'      => (string) wp_json_encode(
		array(
			'sale'           => __( 'Sale', 'uplifters-site-builder-blocks' ),
			'outOfStock'     => __( 'Out of stock', 'uplifters-site-builder-blocks' ),
			/* translators: %s: average rating. */
			'rated'          => __( 'Rated %s out of 5', 'uplifters-site-builder-blocks' ),
			/* translators: %s: product name. */
			'wishlistAdd'    => __( 'Add %s to the wishlist', 'uplifters-site-builder-blocks' ),
			/* translators: %s: product name. */
			'wishlistRemove' => __( 'Remove %s from the wishlist', 'uplifters-site-builder-blocks' ),
		)
	),
);

// Where the wishlist hearts save to, for view.js (see WishlistStore).
if ( $uplifters_site_builder_blocks_recently_viewed_wishlist ) {
	$uplifters_site_builder_blocks_recently_viewed_wrapper['data-uplifters-wishlist'] = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\WishlistEnhance\WishlistStore::config();
}

// The block's Interactivity region; its view module starts on it.
$uplifters_site_builder_blocks_recently_viewed_wrapper['data-wp-interactive'] = 'uplifters-site-builder-blocks/recently-viewed';
$uplifters_site_builder_blocks_recently_viewed_wrapper['data-wp-init']        = 'callbacks.start';

$uplifters_site_builder_blocks_recently_viewed_wrapper_attributes = get_block_wrapper_attributes( $uplifters_site_builder_blocks_recently_viewed_wrapper );
?>
<section
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_recently_viewed_wrapper_attributes, array() );
	?>
	<?php echo '' !== $uplifters_site_builder_blocks_recently_viewed_heading ? 'aria-labelledby="' . esc_attr( $uplifters_site_builder_blocks_recently_viewed_instance_id . '-heading' ) . '"' : ''; ?>
	hidden
>
	<?php if ( '' !== $uplifters_site_builder_blocks_recently_viewed_heading ) : ?>
		<<?php echo esc_html( $uplifters_site_builder_blocks_recently_viewed_tag ); ?> id="<?php echo esc_attr( $uplifters_site_builder_blocks_recently_viewed_instance_id . '-heading' ); ?>" class="uplifters-site-builder-blocks-recently-viewed__heading"><?php echo esc_html( $uplifters_site_builder_blocks_recently_viewed_heading ); ?></<?php echo esc_html( $uplifters_site_builder_blocks_recently_viewed_tag ); ?>>
	<?php endif; ?>

	<ul class="uplifters-site-builder-blocks-recently-viewed__list"></ul>
</section>
