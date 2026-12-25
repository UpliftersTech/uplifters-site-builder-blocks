<?php
/**
 * Server-side render callback for the Best Sellers block.
 *
 * The store's best-selling products of all time, best first (WooCommerce's
 * total_sales, ProductBestSellers), optionally from one category. Only
 * products that sold are ranked: nothing invented, no product without a
 * sale gets a place. Each card can show its rank (#1, #2 …) and the top
 * three a "Best seller" badge. The cards are the Product Catalog's
 * (ProductCard), so their add-to-cart buttons and wishlist hearts work the
 * same way.
 *
 * A heading and a "View all" link (by default the shop limited to the best
 * sellers, sorted by popularity: ProductBestSellers::view_all_url()) sit
 * above the products, each of them can be turned off (the Best Sellers
 * Layout brings its own), in a grid, in the Product Carousel's
 * slider (ProductSlider, and front-modules/product-slider.js,
 * which view.js runs) or as a numbered list. With nothing sold yet the block
 * renders nothing.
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

$uplifters_site_builder_blocks_best_sellers_card   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_best_sellers_helper = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductBestSellers::class;
$uplifters_site_builder_blocks_best_sellers_slider = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductSlider::class;
$uplifters_site_builder_blocks_best_sellers_prefix = 'uplifters-site-builder-blocks-best-sellers';

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_best_sellers_heading  = trim( sanitize_text_field( (string) ( $attributes['heading'] ?? '' ) ) );
$uplifters_site_builder_blocks_best_sellers_all_text = trim( sanitize_text_field( (string) ( $attributes['viewAllText'] ?? '' ) ) );
$uplifters_site_builder_blocks_best_sellers_all_url  = trim( (string) ( $attributes['viewAllUrl'] ?? '' ) );
$uplifters_site_builder_blocks_best_sellers_shop     = $uplifters_site_builder_blocks_best_sellers_helper::view_all_url();

$uplifters_site_builder_blocks_best_sellers_args = (array) apply_filters(
	'uplifters_site_builder_blocks_best_sellers_render_args',
	array(
		'number'       => $uplifters_site_builder_blocks_best_sellers_card::number( $attributes['perPage'] ?? 8, 8, 1, 24 ),
		'category_ids' => array_values( array_filter( array_map( 'absint', (array) ( $attributes['categoryIds'] ?? array() ) ) ) ),
		'in_stock'     => ! empty( $attributes['hideOutOfStock'] ),
		'show_rank'    => ! isset( $attributes['showRank'] ) || (bool) $attributes['showRank'],
		'badge'        => ! isset( $attributes['showBestSellerBadge'] ) || (bool) $attributes['showBestSellerBadge'],
		'layout'       => $uplifters_site_builder_blocks_best_sellers_card::choice( $attributes['layout'] ?? 'grid', array( 'grid', 'carousel', 'list' ), 'grid' ),
		'heading'      => '' !== $uplifters_site_builder_blocks_best_sellers_heading ? $uplifters_site_builder_blocks_best_sellers_heading : __( 'Best Sellers', 'uplifters-site-builder-blocks' ),
		'show_heading' => ! isset( $attributes['showHeading'] ) || (bool) $attributes['showHeading'],
		'view_all'     =>! isset( $attributes['showViewAll'] ) || (bool) $attributes['showViewAll'],
		'view_all_url' => '' !== $uplifters_site_builder_blocks_best_sellers_all_url ? $uplifters_site_builder_blocks_best_sellers_all_url : $uplifters_site_builder_blocks_best_sellers_shop,
		'card_style'   => $uplifters_site_builder_blocks_best_sellers_card::choice( $attributes['cardStyle'] ?? 'classic', $uplifters_site_builder_blocks_best_sellers_card::CARD_STYLES, 'classic' ),
		'rank_style'   => $uplifters_site_builder_blocks_best_sellers_card::choice( $attributes['rankStyle'] ?? 'circle', array( 'circle', 'pill', 'square' ), 'circle' ),
		'wishlist'     => ! empty( $attributes['showWishlist'] ),
		'whatsapp'     => ! empty( $attributes['showWhatsApp'] ),
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_best_sellers_products = $uplifters_site_builder_blocks_best_sellers_helper::products(
	(int) ( $uplifters_site_builder_blocks_best_sellers_args['number'] ?? 8 ),
	(array) ( $uplifters_site_builder_blocks_best_sellers_args['category_ids'] ?? array() ),
	! empty( $uplifters_site_builder_blocks_best_sellers_args['in_stock'] )
);

if ( ! $uplifters_site_builder_blocks_best_sellers_products ) {
	return;
}

$uplifters_site_builder_blocks_best_sellers_layout_name = (string) $uplifters_site_builder_blocks_best_sellers_args['layout'];
$uplifters_site_builder_blocks_best_sellers_carousel    = 'carousel' === $uplifters_site_builder_blocks_best_sellers_layout_name;
$uplifters_site_builder_blocks_best_sellers_list        = 'list' === $uplifters_site_builder_blocks_best_sellers_layout_name;

/*
 * Responsive values: the columns (cards per view in the carousel) and gap,
 * the heading, the rank, and the card's, from the card style and the badge
 * colors.
 */
$uplifters_site_builder_blocks_best_sellers_values   = $uplifters_site_builder_blocks_best_sellers_card::values(
	array_merge(
		array_intersect_key( $attributes, array_flip( array( 'badgeBgColor', 'badgeTextColor' ) ) ),
		$uplifters_site_builder_blocks_best_sellers_card::style_attributes( (string) $uplifters_site_builder_blocks_best_sellers_args['card_style'] )
	)
);
$uplifters_site_builder_blocks_best_sellers_layout   = array();
$uplifters_site_builder_blocks_best_sellers_previous = array(
	'columns'        => 4,
	'gap'            => 24,
	'heading_size'   => 24,
	'heading_weight' => '700',
	'heading_color'  => '#111827',
	'rank_bg'        => '#111827',
	'rank_text'      => '#ffffff',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_best_sellers_device ) {
	$uplifters_site_builder_blocks_best_sellers_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_best_sellers_card, $uplifters_site_builder_blocks_best_sellers_device, $uplifters_site_builder_blocks_best_sellers_previous ) {
		return $uplifters_site_builder_blocks_best_sellers_card::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_best_sellers_device, $uplifters_site_builder_blocks_best_sellers_previous[ $key ] );
	};

	$uplifters_site_builder_blocks_best_sellers_layout[ $uplifters_site_builder_blocks_best_sellers_device ] = array(
		'columns'        => $uplifters_site_builder_blocks_best_sellers_card::number( $uplifters_site_builder_blocks_best_sellers_get( 'columns', 'columns' ), $uplifters_site_builder_blocks_best_sellers_previous['columns'], 1, 6 ),
		'gap'            => $uplifters_site_builder_blocks_best_sellers_card::number( $uplifters_site_builder_blocks_best_sellers_get( 'gap', 'gap' ), $uplifters_site_builder_blocks_best_sellers_previous['gap'], 0, 80 ),
		'heading_font'   => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_best_sellers_card::responsive_value( $attributes, 'headingFontFamily', $uplifters_site_builder_blocks_best_sellers_device, 'inherit' )
		) ?: 'inherit',
		'heading_size'   => $uplifters_site_builder_blocks_best_sellers_card::number( $uplifters_site_builder_blocks_best_sellers_get( 'headingFontSize', 'heading_size' ), $uplifters_site_builder_blocks_best_sellers_previous['heading_size'], 12, 56 ),
		'heading_weight' => $uplifters_site_builder_blocks_best_sellers_card::choice( (string) $uplifters_site_builder_blocks_best_sellers_get( 'headingFontWeight', 'heading_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_best_sellers_previous['heading_weight'] ),
		'heading_color'  => $uplifters_site_builder_blocks_best_sellers_card::color( $uplifters_site_builder_blocks_best_sellers_get( 'headingColor', 'heading_color' ), $uplifters_site_builder_blocks_best_sellers_previous['heading_color'] ),
		'rank_bg'        => $uplifters_site_builder_blocks_best_sellers_card::color( $uplifters_site_builder_blocks_best_sellers_get( 'rankBgColor', 'rank_bg' ), $uplifters_site_builder_blocks_best_sellers_previous['rank_bg'] ),
		'rank_text'      => $uplifters_site_builder_blocks_best_sellers_card::color( $uplifters_site_builder_blocks_best_sellers_get( 'rankTextColor', 'rank_text' ), $uplifters_site_builder_blocks_best_sellers_previous['rank_text'] ),
	);

	$uplifters_site_builder_blocks_best_sellers_previous = $uplifters_site_builder_blocks_best_sellers_layout[ $uplifters_site_builder_blocks_best_sellers_device ];
}

/*
 * Card images: the Product Catalog's sizes, from the columns on each device and
 * the block's width; a numbered list's small thumbnails need far less.
 */
$uplifters_site_builder_blocks_best_sellers_align         = isset( $attributes['align'] ) && is_string( $attributes['align'] ) ? $attributes['align'] : '';
$uplifters_site_builder_blocks_best_sellers_desktop_width = '100vw';

if ( 'full' !== $uplifters_site_builder_blocks_best_sellers_align && function_exists( 'wp_get_global_settings' ) ) {
	// Not text in a classic theme, which sets no width: WordPress answers with
	// all its settings then.
	$uplifters_site_builder_blocks_best_sellers_theme_width = wp_get_global_settings( array( 'layout', 'wide' === $uplifters_site_builder_blocks_best_sellers_align ? 'wideSize' : 'contentSize' ) );

	if ( is_string( $uplifters_site_builder_blocks_best_sellers_theme_width ) && preg_match( '/^\d+(\.\d+)?px$/', trim( $uplifters_site_builder_blocks_best_sellers_theme_width ) ) ) {
		$uplifters_site_builder_blocks_best_sellers_desktop_width = trim( $uplifters_site_builder_blocks_best_sellers_theme_width );
	}
}

$uplifters_site_builder_blocks_best_sellers_image = $uplifters_site_builder_blocks_best_sellers_list
	? array(
		'size'  => 'woocommerce_gallery_thumbnail',
		'sizes' => '96px',
	)
	: array(
		'size'  => 'woocommerce_single',
		'sizes' => sprintf(
			'(max-width: 767px) calc(100vw / %1$d), (max-width: 1024px) calc(100vw / %2$d), calc(%3$s / %4$d)',
			$uplifters_site_builder_blocks_best_sellers_layout['mobile']['columns'],
			$uplifters_site_builder_blocks_best_sellers_layout['tablet']['columns'],
			$uplifters_site_builder_blocks_best_sellers_desktop_width,
			$uplifters_site_builder_blocks_best_sellers_layout['desktop']['columns']
		),
	);

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_best_sellers_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-best-sellers-' );
$uplifters_site_builder_blocks_best_sellers_selector    = '#' . $uplifters_site_builder_blocks_best_sellers_instance_id;
$uplifters_site_builder_blocks_best_sellers_p           = $uplifters_site_builder_blocks_best_sellers_selector . ' .' . $uplifters_site_builder_blocks_best_sellers_prefix . '__';

$uplifters_site_builder_blocks_best_sellers_css  = $uplifters_site_builder_blocks_best_sellers_selector . ',' . $uplifters_site_builder_blocks_best_sellers_selector . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_p . 'header{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px 16px;margin:0 0 .9em;}';
$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_p . 'heading{margin:0;line-height:1.25;}';
$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_p . 'view-all{margin-left:auto;font-size:15px;font-weight:600;color:inherit;text-decoration:underline;}';
$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_card::base_css( $uplifters_site_builder_blocks_best_sellers_selector, $uplifters_site_builder_blocks_best_sellers_prefix );
$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_selector . '.alignfull{padding-left:var(--wp--style--root--padding-left,0px);padding-right:var(--wp--style--root--padding-right,0px);}';

// The rank's shape.
$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_p . 'rank{border-radius:' . array(
	'circle' => '999px',
	'pill'   => '999px',
	'square' => '6px',
)[ $uplifters_site_builder_blocks_best_sellers_args['rank_style'] ] . ';' . ( 'pill' === $uplifters_site_builder_blocks_best_sellers_args['rank_style'] ? 'padding:0 14px;' : '' ) . '}';

if ( $uplifters_site_builder_blocks_best_sellers_list ) {
	// A numbered list: the rank, a small image and the details on one row.
	// The rank says what a badge would, so badges stay off here.
	$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_p . 'list{display:flex;flex-direction:column;list-style:none;margin:0;padding:0;}';
	$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_p . 'item{flex-direction:row;align-items:center;}';
	$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_p . 'item>.' . $uplifters_site_builder_blocks_best_sellers_prefix . '__media{display:flex !important;flex:0 0 auto;align-items:center;gap:12px;margin:12px 0 12px 12px;}';
	$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_p . 'image{flex:0 0 96px;width:96px;border-radius:8px;}';
	$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_p . 'rank{position:static;flex:0 0 auto;order:-1;}';
	$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_p . 'badge{display:none !important;}';
	$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_p . 'body{padding:12px 16px;}';
	$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_p . 'actions{margin-top:0;}';
	$uplifters_site_builder_blocks_best_sellers_css .= '@media(max-width:767px){' . $uplifters_site_builder_blocks_best_sellers_p . 'image{flex-basis:64px;width:64px;}}';
} elseif ( $uplifters_site_builder_blocks_best_sellers_carousel ) {
	$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_slider::base_css( $uplifters_site_builder_blocks_best_sellers_selector, $uplifters_site_builder_blocks_best_sellers_prefix );
} else {
	$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_p . 'list{display:grid;list-style:none;margin:0;padding:0;}';
}

if ( ! $uplifters_site_builder_blocks_best_sellers_list ) {
	// As in the Product Catalog: spacing grows with each card.
	$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_p . 'item{container-type:inline-size;}';
	$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_p . 'body{gap:clamp(8px,1.6cqi,14px);padding:clamp(16px,4cqi,32px);}';
	$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_p . 'button{padding:clamp(10px,1.6cqi,16px) clamp(18px,3.2cqi,32px);}';

	if ( 'minimal' === $uplifters_site_builder_blocks_best_sellers_args['card_style'] ) {
		// No box around the card: its text lines up with the image's edge.
		$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_p . 'body{padding-left:0;padding-right:0;}';
	}
}

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_best_sellers_device => $uplifters_site_builder_blocks_best_sellers_media ) {
	$uplifters_site_builder_blocks_best_sellers_l = $uplifters_site_builder_blocks_best_sellers_layout[ $uplifters_site_builder_blocks_best_sellers_device ];

	$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_media;
	$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_p . 'heading{font-family:' . $uplifters_site_builder_blocks_best_sellers_l['heading_font'] . ';font-size:' . $uplifters_site_builder_blocks_best_sellers_l['heading_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_best_sellers_l['heading_weight'] . ';color:' . $uplifters_site_builder_blocks_best_sellers_l['heading_color'] . ';}';
	$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_p . 'rank{background-color:' . $uplifters_site_builder_blocks_best_sellers_l['rank_bg'] . ';color:' . $uplifters_site_builder_blocks_best_sellers_l['rank_text'] . ';}';

	if ( $uplifters_site_builder_blocks_best_sellers_list ) {
		$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_p . 'list{gap:' . $uplifters_site_builder_blocks_best_sellers_l['gap'] . 'px;}';
	} elseif ( $uplifters_site_builder_blocks_best_sellers_carousel ) {
		$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_slider::device_css(
			$uplifters_site_builder_blocks_best_sellers_selector,
			$uplifters_site_builder_blocks_best_sellers_prefix,
			array(
				'per_view'    => $uplifters_site_builder_blocks_best_sellers_l['columns'],
				'gap'         => $uplifters_site_builder_blocks_best_sellers_l['gap'],
				'arrows'      => true,
				'dots'        => true,
				'arrow_bg'    => '#ffffff',
				'arrow_color' => '#111827',
				'dot'         => '#d1d5db',
				'dot_active'  => '#111827',
			)
		);
	} else {
		$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_p . 'list{grid-template-columns:repeat(' . $uplifters_site_builder_blocks_best_sellers_l['columns'] . ',minmax(0,1fr));gap:' . $uplifters_site_builder_blocks_best_sellers_l['gap'] . 'px;}';
	}

	$uplifters_site_builder_blocks_best_sellers_css .= $uplifters_site_builder_blocks_best_sellers_card::device_css(
		$uplifters_site_builder_blocks_best_sellers_selector,
		$uplifters_site_builder_blocks_best_sellers_prefix,
		$uplifters_site_builder_blocks_best_sellers_values[ $uplifters_site_builder_blocks_best_sellers_device ]
	);
	$uplifters_site_builder_blocks_best_sellers_css .= '' !== $uplifters_site_builder_blocks_best_sellers_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_best_sellers_css );

$uplifters_site_builder_blocks_best_sellers_card::enqueue_add_to_cart_script();

// Products below the top three keep a sale badge.
$uplifters_site_builder_blocks_best_sellers_badge = array(
	'type'     => 'sale',
	'format'   => 'percent',
	'new_days' => 30,
);

$uplifters_site_builder_blocks_best_sellers_wrapper = array(
	'id'    => $uplifters_site_builder_blocks_best_sellers_instance_id,
	'class' => $uplifters_site_builder_blocks_best_sellers_prefix . ' is-card-' . $uplifters_site_builder_blocks_best_sellers_args['card_style'] . ' is-layout-' . $uplifters_site_builder_blocks_best_sellers_layout_name,
);

if ( $uplifters_site_builder_blocks_best_sellers_carousel ) {
	// What the shared slider reads: free carousels loop and do not autoplay.
	$uplifters_site_builder_blocks_best_sellers_wrapper['data-loop']      = '1';
	$uplifters_site_builder_blocks_best_sellers_wrapper['data-autoplay']  = '0';
	/* translators: %d: carousel page number, read by screen readers on each dot. */
	$uplifters_site_builder_blocks_best_sellers_wrapper['data-dot-label'] = __( 'Go to page %d', 'uplifters-site-builder-blocks' );
}

// Where the wishlist hearts save to, for view.js (see WishlistStore).
if ( ! empty( $uplifters_site_builder_blocks_best_sellers_args['wishlist'] ) ) {
	$uplifters_site_builder_blocks_best_sellers_wrapper['data-uplifters-wishlist'] = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\WishlistEnhance\WishlistStore::config();
}

// The block's Interactivity region; its view module starts on it.
$uplifters_site_builder_blocks_best_sellers_wrapper['data-wp-interactive'] = 'uplifters-site-builder-blocks/best-sellers';
$uplifters_site_builder_blocks_best_sellers_wrapper['data-wp-init']        = 'callbacks.start';

$uplifters_site_builder_blocks_best_sellers_wrapper_attributes = get_block_wrapper_attributes( $uplifters_site_builder_blocks_best_sellers_wrapper );
$uplifters_site_builder_blocks_best_sellers_heading_id         = wp_unique_id( $uplifters_site_builder_blocks_best_sellers_prefix . '-heading-' );
$uplifters_site_builder_blocks_best_sellers_show_heading       = ! empty( $uplifters_site_builder_blocks_best_sellers_args['show_heading'] );
$uplifters_site_builder_blocks_best_sellers_show_all           = ! empty( $uplifters_site_builder_blocks_best_sellers_args['view_all'] ) && '' !== (string) ( $uplifters_site_builder_blocks_best_sellers_args['view_all_url'] ?? '' );

$uplifters_site_builder_blocks_best_sellers_cards = '';

foreach ( $uplifters_site_builder_blocks_best_sellers_products as $uplifters_site_builder_blocks_best_sellers_index => $uplifters_site_builder_blocks_best_sellers_product ) {
	$uplifters_site_builder_blocks_best_sellers_rank = $uplifters_site_builder_blocks_best_sellers_index + 1;

	// ProductCard::render() escapes everything it prints.
	$uplifters_site_builder_blocks_best_sellers_cards .= $uplifters_site_builder_blocks_best_sellers_card::render(
		$uplifters_site_builder_blocks_best_sellers_product,
		$uplifters_site_builder_blocks_best_sellers_prefix,
		$uplifters_site_builder_blocks_best_sellers_badge,
		$uplifters_site_builder_blocks_best_sellers_image,
		array(
			'wishlist'   => ! empty( $uplifters_site_builder_blocks_best_sellers_args['wishlist'] ),
			'whatsapp'   => ! empty( $uplifters_site_builder_blocks_best_sellers_args['whatsapp'] ),
			'rank'       => ! empty( $uplifters_site_builder_blocks_best_sellers_args['show_rank'] ) ? $uplifters_site_builder_blocks_best_sellers_rank : 0,
			'badge_text' => ! empty( $uplifters_site_builder_blocks_best_sellers_args['badge'] ) && $uplifters_site_builder_blocks_best_sellers_rank <= $uplifters_site_builder_blocks_best_sellers_helper::BADGE_TOP ? __( 'Best seller', 'uplifters-site-builder-blocks' ) : '',
		)
	);
}
?>
<section
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_best_sellers_wrapper_attributes, array() );
	?>
	<?php if ( $uplifters_site_builder_blocks_best_sellers_show_heading ) : ?>
		aria-labelledby="<?php echo esc_attr( $uplifters_site_builder_blocks_best_sellers_heading_id ); ?>"
	<?php else : ?>
		aria-label="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_best_sellers_args['heading'] ); ?>"
	<?php endif; ?>
>
	<?php if ( $uplifters_site_builder_blocks_best_sellers_show_heading || $uplifters_site_builder_blocks_best_sellers_show_all ) : ?>
		<div class="uplifters-site-builder-blocks-best-sellers__header">
			<?php if ( $uplifters_site_builder_blocks_best_sellers_show_heading ) : ?>
				<h2 class="uplifters-site-builder-blocks-best-sellers__heading" id="<?php echo esc_attr( $uplifters_site_builder_blocks_best_sellers_heading_id ); ?>"><?php echo esc_html( (string) $uplifters_site_builder_blocks_best_sellers_args['heading'] ); ?></h2>
			<?php endif; ?>

			<?php if ( $uplifters_site_builder_blocks_best_sellers_show_all ) : ?>
				<a class="uplifters-site-builder-blocks-best-sellers__view-all" href="<?php echo esc_url( (string) $uplifters_site_builder_blocks_best_sellers_args['view_all_url'] ); ?>">
					<?php echo esc_html( '' !== $uplifters_site_builder_blocks_best_sellers_all_text ? $uplifters_site_builder_blocks_best_sellers_all_text : __( 'View all', 'uplifters-site-builder-blocks' ) ); ?>
				</a>
			<?php endif; ?>
		</div>
	<?php endif; ?>

	<?php if ( $uplifters_site_builder_blocks_best_sellers_carousel ) : ?>
		<div class="uplifters-site-builder-blocks-best-sellers__viewport">
			<ul class="uplifters-site-builder-blocks-best-sellers__track" aria-label="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_best_sellers_args['heading'] ); ?>">
				<?php echo $uplifters_site_builder_blocks_best_sellers_cards; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by ProductCard::render(). ?>
			</ul>

			<?php echo $uplifters_site_builder_blocks_best_sellers_slider::arrows( $uplifters_site_builder_blocks_best_sellers_prefix ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped while built. ?>
		</div>

		<div class="uplifters-site-builder-blocks-best-sellers__dots"></div>
	<?php elseif ( $uplifters_site_builder_blocks_best_sellers_list ) : ?>
		<ol class="uplifters-site-builder-blocks-best-sellers__list">
			<?php echo $uplifters_site_builder_blocks_best_sellers_cards; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by ProductCard::render(). ?>
		</ol>
	<?php else : ?>
		<ul class="uplifters-site-builder-blocks-best-sellers__list">
			<?php echo $uplifters_site_builder_blocks_best_sellers_cards; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by ProductCard::render(). ?>
		</ul>
	<?php endif; ?>
</section>
