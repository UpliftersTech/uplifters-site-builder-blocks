<?php
/**
 * Server-side render callback for the Product Carousel block.
 *
 * A sliding row of product cards: the Product Catalog's queries (ProductQuery)
 * and its card (ProductCard), in the shared slider (ProductSlider, and
 * product-slider.js in front-modules, which view.js runs).
 * The track is a CSS scroll-snap row, so it slides by touch and trackpad
 * before any script runs and nothing shifts when it loads; the script adds
 * the arrows (one product or a page at a time), the dots, the arrow keys and
 * looping. No autoplay.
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

if ( ! function_exists( 'wc_get_product' ) ) {
	return;
}

$uplifters_site_builder_blocks_product_carousel_card   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_product_carousel_query  = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductQuery::class;
$uplifters_site_builder_blocks_product_carousel_slider = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductSlider::class;
$uplifters_site_builder_blocks_product_carousel_prefix = 'uplifters-site-builder-blocks-product-carousel';

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_product_carousel_args = (array) apply_filters(
	'uplifters_site_builder_blocks_product_carousel_render_args',
	array(
		'query'          => $uplifters_site_builder_blocks_product_carousel_query::args_from( $attributes, 24 ),
		'slide_by'       => $uplifters_site_builder_blocks_product_carousel_card::choice( $attributes['slideBy'] ?? 'one', array( 'one', 'page' ), 'one' ),
		'loop'           => ! isset( $attributes['loop'] ) || (bool) $attributes['loop'],
		'wishlist'       => ! empty( $attributes['showWishlist'] ),
		'whatsapp'       => ! empty( $attributes['showWhatsApp'] ),
		'card_style'     => $uplifters_site_builder_blocks_product_carousel_card::choice( $attributes['cardStyle'] ?? 'classic', $uplifters_site_builder_blocks_product_carousel_card::CARD_STYLES, 'classic' ),
		'arrow_style'    => $uplifters_site_builder_blocks_product_carousel_card::choice( $attributes['arrowStyle'] ?? 'circle', array( 'circle', 'square' ), 'circle' ),
		'arrow_position' => $uplifters_site_builder_blocks_product_carousel_card::choice( $attributes['arrowPosition'] ?? 'inside', array( 'inside', 'outside' ), 'inside' ),
		'dot_style'      => $uplifters_site_builder_blocks_product_carousel_card::choice( $attributes['dotStyle'] ?? 'dots', array( 'dots', 'lines' ), 'dots' ),
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_product_carousel_products = $uplifters_site_builder_blocks_product_carousel_query::products( (array) ( $uplifters_site_builder_blocks_product_carousel_args['query'] ?? array() ) );

if ( ! $uplifters_site_builder_blocks_product_carousel_products ) {
	return;
}

/*
 * Responsive values: cards per view, gap, arrows and dots, plus the card's.
 */
$uplifters_site_builder_blocks_product_carousel_values   = $uplifters_site_builder_blocks_product_carousel_card::values( $attributes );
$uplifters_site_builder_blocks_product_carousel_style    = $uplifters_site_builder_blocks_product_carousel_card::style_settings( $attributes );
$uplifters_site_builder_blocks_product_carousel_layout   = array();
$uplifters_site_builder_blocks_product_carousel_previous = array(
	'per_view'    => 4,
	'gap'         => 24,
	'arrows'      => true,
	'dots'        => true,
	'arrow_bg'    => '#ffffff',
	'arrow_color' => '#111827',
	'dot'         => '#d1d5db',
	'dot_active'  => '#111827',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_product_carousel_device ) {
	$uplifters_site_builder_blocks_product_carousel_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_product_carousel_card, $uplifters_site_builder_blocks_product_carousel_device, $uplifters_site_builder_blocks_product_carousel_previous ) {
		return $uplifters_site_builder_blocks_product_carousel_card::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_product_carousel_device, $uplifters_site_builder_blocks_product_carousel_previous[ $key ] );
	};

	$uplifters_site_builder_blocks_product_carousel_layout[ $uplifters_site_builder_blocks_product_carousel_device ] = array(
		'per_view'    => $uplifters_site_builder_blocks_product_carousel_card::number( $uplifters_site_builder_blocks_product_carousel_get( 'slidesPerView', 'per_view' ), $uplifters_site_builder_blocks_product_carousel_previous['per_view'], 1, 6 ),
		'gap'         => $uplifters_site_builder_blocks_product_carousel_card::number( $uplifters_site_builder_blocks_product_carousel_get( 'gap', 'gap' ), $uplifters_site_builder_blocks_product_carousel_previous['gap'], 0, 80 ),
		'arrows'      => false !== $uplifters_site_builder_blocks_product_carousel_get( 'showArrows', 'arrows' ),
		'dots'        => false !== $uplifters_site_builder_blocks_product_carousel_get( 'showDots', 'dots' ),
		'arrow_bg'    => $uplifters_site_builder_blocks_product_carousel_card::color( $uplifters_site_builder_blocks_product_carousel_get( 'arrowBgColor', 'arrow_bg' ), $uplifters_site_builder_blocks_product_carousel_previous['arrow_bg'] ),
		'arrow_color' => $uplifters_site_builder_blocks_product_carousel_card::color( $uplifters_site_builder_blocks_product_carousel_get( 'arrowColor', 'arrow_color' ), $uplifters_site_builder_blocks_product_carousel_previous['arrow_color'] ),
		'dot'         => $uplifters_site_builder_blocks_product_carousel_card::color( $uplifters_site_builder_blocks_product_carousel_get( 'dotColor', 'dot' ), $uplifters_site_builder_blocks_product_carousel_previous['dot'] ),
		'dot_active'  => $uplifters_site_builder_blocks_product_carousel_card::color( $uplifters_site_builder_blocks_product_carousel_get( 'dotActiveColor', 'dot_active' ), $uplifters_site_builder_blocks_product_carousel_previous['dot_active'] ),
	);

	$uplifters_site_builder_blocks_product_carousel_previous = $uplifters_site_builder_blocks_product_carousel_layout[ $uplifters_site_builder_blocks_product_carousel_device ];
}

/*
 * Card images: as in the Product Catalog, sized from the cards per view and the
 * block's width.
 */
$uplifters_site_builder_blocks_product_carousel_align         = isset( $attributes['align'] ) && is_string( $attributes['align'] ) ? $attributes['align'] : '';
$uplifters_site_builder_blocks_product_carousel_desktop_width = '100vw';

if ( 'full' !== $uplifters_site_builder_blocks_product_carousel_align && function_exists( 'wp_get_global_settings' ) ) {
	// Not text in a classic theme, which sets no width: WordPress answers with
	// all its settings then.
	$uplifters_site_builder_blocks_product_carousel_theme_width = wp_get_global_settings( array( 'layout', 'wide' === $uplifters_site_builder_blocks_product_carousel_align ? 'wideSize' : 'contentSize' ) );

	if ( is_string( $uplifters_site_builder_blocks_product_carousel_theme_width ) && preg_match( '/^\d+(\.\d+)?px$/', trim( $uplifters_site_builder_blocks_product_carousel_theme_width ) ) ) {
		$uplifters_site_builder_blocks_product_carousel_desktop_width = trim( $uplifters_site_builder_blocks_product_carousel_theme_width );
	}
}

$uplifters_site_builder_blocks_product_carousel_image = array(
	'size'  => 'woocommerce_single',
	'sizes' => sprintf(
		'(max-width: 767px) calc(100vw / %1$d), (max-width: 1024px) calc(100vw / %2$d), calc(%3$s / %4$d)',
		$uplifters_site_builder_blocks_product_carousel_layout['mobile']['per_view'],
		$uplifters_site_builder_blocks_product_carousel_layout['tablet']['per_view'],
		$uplifters_site_builder_blocks_product_carousel_desktop_width,
		$uplifters_site_builder_blocks_product_carousel_layout['desktop']['per_view']
	),
);

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_product_carousel_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-product-carousel-' );
$uplifters_site_builder_blocks_product_carousel_selector    = '#' . $uplifters_site_builder_blocks_product_carousel_instance_id;
$uplifters_site_builder_blocks_product_carousel_p           = $uplifters_site_builder_blocks_product_carousel_selector . ' .' . $uplifters_site_builder_blocks_product_carousel_prefix . '__';

$uplifters_site_builder_blocks_product_carousel_css  = $uplifters_site_builder_blocks_product_carousel_selector . ',' . $uplifters_site_builder_blocks_product_carousel_selector . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_product_carousel_css .= $uplifters_site_builder_blocks_product_carousel_slider::base_css( $uplifters_site_builder_blocks_product_carousel_selector, $uplifters_site_builder_blocks_product_carousel_prefix );
$uplifters_site_builder_blocks_product_carousel_css .= $uplifters_site_builder_blocks_product_carousel_card::base_css( $uplifters_site_builder_blocks_product_carousel_selector, $uplifters_site_builder_blocks_product_carousel_prefix );
$uplifters_site_builder_blocks_product_carousel_css .= $uplifters_site_builder_blocks_product_carousel_selector . '.alignfull{padding-left:var(--wp--style--root--padding-left,0px);padding-right:var(--wp--style--root--padding-right,0px);}';

if ( 'square' === $uplifters_site_builder_blocks_product_carousel_args['arrow_style'] ) {
	$uplifters_site_builder_blocks_product_carousel_css .= $uplifters_site_builder_blocks_product_carousel_p . 'arrow{border-radius:8px;}';
}

if ( 'outside' === $uplifters_site_builder_blocks_product_carousel_args['arrow_position'] ) {
	// Beside the track rather than over the cards; on phones, where there is
	// no room beside it, over the cards again.
	$uplifters_site_builder_blocks_product_carousel_css .= '@media(min-width:768px){' . $uplifters_site_builder_blocks_product_carousel_p . 'viewport{margin:0 52px;}' . $uplifters_site_builder_blocks_product_carousel_p . 'arrow.is-prev{left:-52px;}' . $uplifters_site_builder_blocks_product_carousel_p . 'arrow.is-next{right:-52px;}}';
}

if ( 'lines' === $uplifters_site_builder_blocks_product_carousel_args['dot_style'] ) {
	$uplifters_site_builder_blocks_product_carousel_css .= $uplifters_site_builder_blocks_product_carousel_p . 'dot{width:24px;height:4px;border-radius:2px;}' . $uplifters_site_builder_blocks_product_carousel_p . 'dot[aria-current="true"]{width:40px;}';
}

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_product_carousel_device => $uplifters_site_builder_blocks_product_carousel_media ) {
	$uplifters_site_builder_blocks_product_carousel_css .= $uplifters_site_builder_blocks_product_carousel_media;
	$uplifters_site_builder_blocks_product_carousel_css .= $uplifters_site_builder_blocks_product_carousel_slider::device_css( $uplifters_site_builder_blocks_product_carousel_selector, $uplifters_site_builder_blocks_product_carousel_prefix, $uplifters_site_builder_blocks_product_carousel_layout[ $uplifters_site_builder_blocks_product_carousel_device ] );
	$uplifters_site_builder_blocks_product_carousel_css .= $uplifters_site_builder_blocks_product_carousel_card::device_css( $uplifters_site_builder_blocks_product_carousel_selector, $uplifters_site_builder_blocks_product_carousel_prefix, $uplifters_site_builder_blocks_product_carousel_values[ $uplifters_site_builder_blocks_product_carousel_device ] );
	$uplifters_site_builder_blocks_product_carousel_css .= $uplifters_site_builder_blocks_product_carousel_card::padding_css( $uplifters_site_builder_blocks_product_carousel_selector, $uplifters_site_builder_blocks_product_carousel_prefix, $uplifters_site_builder_blocks_product_carousel_values[ $uplifters_site_builder_blocks_product_carousel_device ] );
	$uplifters_site_builder_blocks_product_carousel_css .= '' !== $uplifters_site_builder_blocks_product_carousel_media ? '}' : '';
}

$uplifters_site_builder_blocks_product_carousel_css .= $uplifters_site_builder_blocks_product_carousel_card::style_css( $uplifters_site_builder_blocks_product_carousel_selector, $uplifters_site_builder_blocks_product_carousel_prefix, $uplifters_site_builder_blocks_product_carousel_style );

if ( 'minimal' === $uplifters_site_builder_blocks_product_carousel_args['card_style'] ) {
	// No box around the card: its text lines up with the image's edge.
	$uplifters_site_builder_blocks_product_carousel_css .= $uplifters_site_builder_blocks_product_carousel_p . 'body{padding-left:0;padding-right:0;}';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_product_carousel_css );

$uplifters_site_builder_blocks_product_carousel_card::enqueue_add_to_cart_script();

$uplifters_site_builder_blocks_product_carousel_badge = $uplifters_site_builder_blocks_product_carousel_card::badge_settings( $attributes );

$uplifters_site_builder_blocks_product_carousel_wrapper = array(
	'id'             => $uplifters_site_builder_blocks_product_carousel_instance_id,
	'class'          => $uplifters_site_builder_blocks_product_carousel_prefix . ' is-card-' . $uplifters_site_builder_blocks_product_carousel_args['card_style'],
	// What the shared slider reads: free carousels never autoplay.
	'data-loop'      => ! empty( $uplifters_site_builder_blocks_product_carousel_args['loop'] ) ? '1' : '0',
	'data-autoplay'  => '0',
	'data-slide-by'  => $uplifters_site_builder_blocks_product_carousel_args['slide_by'],
	/* translators: %d: carousel page number, read by screen readers on each dot. */
	'data-dot-label' => __( 'Go to page %d', 'uplifters-site-builder-blocks' ),
);

// Where the wishlist hearts save to, for view.js (see WishlistStore).
if ( ! empty( $uplifters_site_builder_blocks_product_carousel_args['wishlist'] ) ) {
	$uplifters_site_builder_blocks_product_carousel_wrapper['data-uplifters-wishlist'] = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\WishlistEnhance\WishlistStore::config();
}

// The block's Interactivity region; its view module starts on it.
$uplifters_site_builder_blocks_product_carousel_wrapper['data-wp-interactive'] = 'uplifters-site-builder-blocks/product-carousel';
$uplifters_site_builder_blocks_product_carousel_wrapper['data-wp-init']        = 'callbacks.start';

$uplifters_site_builder_blocks_product_carousel_wrapper_attributes = get_block_wrapper_attributes( $uplifters_site_builder_blocks_product_carousel_wrapper );
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_product_carousel_wrapper_attributes, array() );
	?>
>
	<div class="uplifters-site-builder-blocks-product-carousel__viewport">
		<ul class="uplifters-site-builder-blocks-product-carousel__track" aria-label="<?php esc_attr_e( 'Products', 'uplifters-site-builder-blocks' ); ?>">
			<?php
			foreach ( $uplifters_site_builder_blocks_product_carousel_products as $uplifters_site_builder_blocks_product_carousel_product ) {
				$uplifters_site_builder_blocks_product_carousel_card_html = $uplifters_site_builder_blocks_product_carousel_card::render(
					$uplifters_site_builder_blocks_product_carousel_product,
					$uplifters_site_builder_blocks_product_carousel_prefix,
					$uplifters_site_builder_blocks_product_carousel_badge,
					$uplifters_site_builder_blocks_product_carousel_image,
					array(
						'wishlist' => ! empty( $uplifters_site_builder_blocks_product_carousel_args['wishlist'] ),
						'whatsapp' => ! empty( $uplifters_site_builder_blocks_product_carousel_args['whatsapp'] ),
					)
				);
				echo $uplifters_site_builder_blocks_product_carousel_card_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- ProductCard::render() escapes everything it prints.
			}
			?>
		</ul>

		<?php echo $uplifters_site_builder_blocks_product_carousel_slider::arrows( $uplifters_site_builder_blocks_product_carousel_prefix ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped while built. ?>
	</div>

	<div class="uplifters-site-builder-blocks-product-carousel__dots"></div>
</div>
