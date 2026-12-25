<?php
/**
 * Server-side render callback for the New Arrivals block.
 *
 * The products published in the last N days, newest first
 * (ProductNewArrivals); with too few of them, the newest older ones fill the
 * rest. Only the new ones get the New badge (ProductBadges, the same badge
 * as Product Badges and the Product Catalog) and the optional "Added 2 days
 * ago" line. The cards are the Product Catalog's (ProductCard), so their
 * add-to-cart buttons and wishlist hearts work the same way.
 *
 * The products sit in a grid, each card with a shadow and a hover effect of
 * the block's choosing. With nothing to show the block renders nothing.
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

$uplifters_site_builder_blocks_new_arrivals_card   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_new_arrivals_helper = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductNewArrivals::class;
$uplifters_site_builder_blocks_new_arrivals_prefix = 'uplifters-site-builder-blocks-new-arrivals';

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_new_arrivals_args = (array) apply_filters(
	'uplifters_site_builder_blocks_new_arrivals_render_args',
	array(
		'days'         => $uplifters_site_builder_blocks_new_arrivals_card::number( $attributes['days'] ?? 30, 30, 1, 365 ),
		'number'       => $uplifters_site_builder_blocks_new_arrivals_card::number( $attributes['perPage'] ?? 8, 8, 1, 24 ),
		'category_ids' => array_values( array_filter( array_map( 'absint', (array) ( $attributes['categoryIds'] ?? array() ) ) ) ),
		'in_stock'     => ! empty( $attributes['hideOutOfStock'] ),
		'show_added'   => ! isset( $attributes['showAddedAgo'] ) || (bool) $attributes['showAddedAgo'],
		'card_style'   => $uplifters_site_builder_blocks_new_arrivals_card::choice( $attributes['cardStyle'] ?? 'classic', $uplifters_site_builder_blocks_new_arrivals_card::CARD_STYLES, 'classic' ),
		'card_shadow'  => $uplifters_site_builder_blocks_new_arrivals_card::choice( $attributes['cardShadow'] ?? 'soft', array_keys( $uplifters_site_builder_blocks_new_arrivals_card::SHADOWS ), 'soft' ),
		'hover_effect' => $uplifters_site_builder_blocks_new_arrivals_card::choice( $attributes['hoverEffect'] ?? 'lift', array( 'lift', 'zoom', 'none' ), 'lift' ),
		'wishlist'     => ! empty( $attributes['showWishlist'] ),
		'whatsapp'     => ! empty( $attributes['showWhatsApp'] ),
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_new_arrivals_ids = $uplifters_site_builder_blocks_new_arrivals_helper::ids(
	(int) ( $uplifters_site_builder_blocks_new_arrivals_args['days'] ?? 30 ),
	(int) ( $uplifters_site_builder_blocks_new_arrivals_args['number'] ?? 8 ),
	(array) ( $uplifters_site_builder_blocks_new_arrivals_args['category_ids'] ?? array() ),
	! empty( $uplifters_site_builder_blocks_new_arrivals_args['in_stock'] )
);

$uplifters_site_builder_blocks_new_arrivals_products = array();

foreach ( array_merge( $uplifters_site_builder_blocks_new_arrivals_ids['new'], $uplifters_site_builder_blocks_new_arrivals_ids['fill'] ) as $uplifters_site_builder_blocks_new_arrivals_id ) {
	$uplifters_site_builder_blocks_new_arrivals_product = wc_get_product( $uplifters_site_builder_blocks_new_arrivals_id );

	if ( $uplifters_site_builder_blocks_new_arrivals_product instanceof WC_Product ) {
		$uplifters_site_builder_blocks_new_arrivals_products[] = $uplifters_site_builder_blocks_new_arrivals_product;
	}
}

if ( ! $uplifters_site_builder_blocks_new_arrivals_products ) {
	return;
}

$uplifters_site_builder_blocks_new_arrivals_new_ids = array_flip( $uplifters_site_builder_blocks_new_arrivals_ids['new'] );

// A Minimal card has no box, so it casts no shadow.
$uplifters_site_builder_blocks_new_arrivals_minimal = 'minimal' === ( $uplifters_site_builder_blocks_new_arrivals_args['card_style'] ?? 'classic' );

/*
 * Responsive values: the columns and gap, and the card's, from the card style
 * and the badge colors.
 */
$uplifters_site_builder_blocks_new_arrivals_values   = $uplifters_site_builder_blocks_new_arrivals_card::values(
	array_merge(
		array_intersect_key( $attributes, array_flip( array( 'badgeBgColor', 'badgeTextColor' ) ) ),
		$uplifters_site_builder_blocks_new_arrivals_card::style_attributes( (string) ( $uplifters_site_builder_blocks_new_arrivals_args['card_style'] ?? 'classic' ) )
	)
);
$uplifters_site_builder_blocks_new_arrivals_layout   = array();
$uplifters_site_builder_blocks_new_arrivals_previous = array(
	'columns' => 4,
	'gap'     => 24,
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_new_arrivals_device ) {
	$uplifters_site_builder_blocks_new_arrivals_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_new_arrivals_card, $uplifters_site_builder_blocks_new_arrivals_device, $uplifters_site_builder_blocks_new_arrivals_previous ) {
		return $uplifters_site_builder_blocks_new_arrivals_card::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_new_arrivals_device, $uplifters_site_builder_blocks_new_arrivals_previous[ $key ] );
	};

	$uplifters_site_builder_blocks_new_arrivals_layout[ $uplifters_site_builder_blocks_new_arrivals_device ] = array(
		'columns' => $uplifters_site_builder_blocks_new_arrivals_card::number( $uplifters_site_builder_blocks_new_arrivals_get( 'columns', 'columns' ), $uplifters_site_builder_blocks_new_arrivals_previous['columns'], 1, 6 ),
		'gap'     => $uplifters_site_builder_blocks_new_arrivals_card::number( $uplifters_site_builder_blocks_new_arrivals_get( 'gap', 'gap' ), $uplifters_site_builder_blocks_new_arrivals_previous['gap'], 0, 80 ),
	);

	$uplifters_site_builder_blocks_new_arrivals_previous = $uplifters_site_builder_blocks_new_arrivals_layout[ $uplifters_site_builder_blocks_new_arrivals_device ];
}

/*
 * Card images: the Product Catalog's sizes, from the columns on each device and
 * the block's width (the theme's wideSize or contentSize, when plain px).
 */
$uplifters_site_builder_blocks_new_arrivals_align         = isset( $attributes['align'] ) && is_string( $attributes['align'] ) ? $attributes['align'] : '';
$uplifters_site_builder_blocks_new_arrivals_desktop_width = '100vw';

if ( 'full' !== $uplifters_site_builder_blocks_new_arrivals_align && function_exists( 'wp_get_global_settings' ) ) {
	// Not text in a classic theme, which sets no width: WordPress answers with
	// all its settings then.
	$uplifters_site_builder_blocks_new_arrivals_theme_width = wp_get_global_settings( array( 'layout', 'wide' === $uplifters_site_builder_blocks_new_arrivals_align ? 'wideSize' : 'contentSize' ) );

	if ( is_string( $uplifters_site_builder_blocks_new_arrivals_theme_width ) && preg_match( '/^\d+(\.\d+)?px$/', trim( $uplifters_site_builder_blocks_new_arrivals_theme_width ) ) ) {
		$uplifters_site_builder_blocks_new_arrivals_desktop_width = trim( $uplifters_site_builder_blocks_new_arrivals_theme_width );
	}
}

$uplifters_site_builder_blocks_new_arrivals_image = array(
	'size'  => 'woocommerce_single',
	'sizes' => sprintf(
		'(max-width: 767px) calc(100vw / %1$d), (max-width: 1024px) calc(100vw / %2$d), calc(%3$s / %4$d)',
		$uplifters_site_builder_blocks_new_arrivals_layout['mobile']['columns'],
		$uplifters_site_builder_blocks_new_arrivals_layout['tablet']['columns'],
		$uplifters_site_builder_blocks_new_arrivals_desktop_width,
		$uplifters_site_builder_blocks_new_arrivals_layout['desktop']['columns']
	),
);

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_new_arrivals_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-new-arrivals-' );
$uplifters_site_builder_blocks_new_arrivals_selector    = '#' . $uplifters_site_builder_blocks_new_arrivals_instance_id;
$uplifters_site_builder_blocks_new_arrivals_p           = $uplifters_site_builder_blocks_new_arrivals_selector . ' .' . $uplifters_site_builder_blocks_new_arrivals_prefix . '__';

$uplifters_site_builder_blocks_new_arrivals_css  = $uplifters_site_builder_blocks_new_arrivals_selector . ',' . $uplifters_site_builder_blocks_new_arrivals_selector . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_new_arrivals_css .= $uplifters_site_builder_blocks_new_arrivals_card::base_css( $uplifters_site_builder_blocks_new_arrivals_selector, $uplifters_site_builder_blocks_new_arrivals_prefix );
$uplifters_site_builder_blocks_new_arrivals_css .= $uplifters_site_builder_blocks_new_arrivals_selector . '.alignfull{padding-left:var(--wp--style--root--padding-left,0px);padding-right:var(--wp--style--root--padding-right,0px);}';

// As in the Product Catalog: spacing grows with each card.
$uplifters_site_builder_blocks_new_arrivals_css .= $uplifters_site_builder_blocks_new_arrivals_p . 'item{container-type:inline-size;}';
$uplifters_site_builder_blocks_new_arrivals_css .= $uplifters_site_builder_blocks_new_arrivals_p . 'body{gap:clamp(8px,1.6cqi,14px);padding:clamp(16px,4cqi,32px);}';
$uplifters_site_builder_blocks_new_arrivals_css .= $uplifters_site_builder_blocks_new_arrivals_p . 'button{padding:clamp(10px,1.6cqi,16px) clamp(18px,3.2cqi,32px);}';

if ( $uplifters_site_builder_blocks_new_arrivals_minimal ) {
	// No box around the card: its text lines up with the image's edge.
	$uplifters_site_builder_blocks_new_arrivals_css .= $uplifters_site_builder_blocks_new_arrivals_p . 'body{padding-left:0;padding-right:0;}';
}

$uplifters_site_builder_blocks_new_arrivals_css .= $uplifters_site_builder_blocks_new_arrivals_p . 'list{display:grid;list-style:none;margin:0;padding:0;}';

// The card's shadow and hover effect. Only where hovering is real, so a tap on
// a phone does not leave a card lifted.
$uplifters_site_builder_blocks_new_arrivals_shadow = $uplifters_site_builder_blocks_new_arrivals_minimal ? 'none' : ( $uplifters_site_builder_blocks_new_arrivals_card::SHADOWS[ $uplifters_site_builder_blocks_new_arrivals_args['card_shadow'] ?? 'soft' ] ?? $uplifters_site_builder_blocks_new_arrivals_card::SHADOWS['soft'] );
$uplifters_site_builder_blocks_new_arrivals_hover  = $uplifters_site_builder_blocks_new_arrivals_args['hover_effect'] ?? 'lift';

$uplifters_site_builder_blocks_new_arrivals_css .= $uplifters_site_builder_blocks_new_arrivals_p . 'item{box-shadow:' . $uplifters_site_builder_blocks_new_arrivals_shadow . ';transition:transform .2s ease,box-shadow .2s ease;}';

if ( 'lift' === $uplifters_site_builder_blocks_new_arrivals_hover ) {
	$uplifters_site_builder_blocks_new_arrivals_css .= '@media(hover:hover){' . $uplifters_site_builder_blocks_new_arrivals_p . 'item:hover{transform:translateY(-4px);' . ( $uplifters_site_builder_blocks_new_arrivals_minimal ? '' : 'box-shadow:0 14px 34px rgba(17,24,39,.18);' ) . '}}';
} elseif ( 'zoom' === $uplifters_site_builder_blocks_new_arrivals_hover ) {
	$uplifters_site_builder_blocks_new_arrivals_css .= $uplifters_site_builder_blocks_new_arrivals_p . 'image img{transition:transform .35s ease;}';
	$uplifters_site_builder_blocks_new_arrivals_css .= '@media(hover:hover){' . $uplifters_site_builder_blocks_new_arrivals_p . 'item:hover .' . $uplifters_site_builder_blocks_new_arrivals_prefix . '__image img{transform:scale(1.06);}}';
}


foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_new_arrivals_device => $uplifters_site_builder_blocks_new_arrivals_media ) {
	$uplifters_site_builder_blocks_new_arrivals_l = $uplifters_site_builder_blocks_new_arrivals_layout[ $uplifters_site_builder_blocks_new_arrivals_device ];

	$uplifters_site_builder_blocks_new_arrivals_css .= $uplifters_site_builder_blocks_new_arrivals_media;
	$uplifters_site_builder_blocks_new_arrivals_css .= $uplifters_site_builder_blocks_new_arrivals_p . 'list{grid-template-columns:repeat(' . $uplifters_site_builder_blocks_new_arrivals_l['columns'] . ',minmax(0,1fr));gap:' . $uplifters_site_builder_blocks_new_arrivals_l['gap'] . 'px;}';
	$uplifters_site_builder_blocks_new_arrivals_css .= $uplifters_site_builder_blocks_new_arrivals_card::device_css(
		$uplifters_site_builder_blocks_new_arrivals_selector,
		$uplifters_site_builder_blocks_new_arrivals_prefix,
		$uplifters_site_builder_blocks_new_arrivals_values[ $uplifters_site_builder_blocks_new_arrivals_device ]
	);
	$uplifters_site_builder_blocks_new_arrivals_css .= '' !== $uplifters_site_builder_blocks_new_arrivals_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_new_arrivals_css );

$uplifters_site_builder_blocks_new_arrivals_card::enqueue_add_to_cart_script();

// The New badge, for the products published within the block's days.
$uplifters_site_builder_blocks_new_arrivals_badge = array(
	'type'     => 'new',
	'format'   => 'text',
	'new_days' => (int) ( $uplifters_site_builder_blocks_new_arrivals_args['days'] ?? 30 ),
);

$uplifters_site_builder_blocks_new_arrivals_wrapper = array(
	'id'    => $uplifters_site_builder_blocks_new_arrivals_instance_id,
	'class' => $uplifters_site_builder_blocks_new_arrivals_prefix . ' is-card-' . ( $uplifters_site_builder_blocks_new_arrivals_args['card_style'] ?? 'classic' ),
);

// Where the wishlist hearts save to, for view.js (see WishlistStore).
if ( ! empty( $uplifters_site_builder_blocks_new_arrivals_args['wishlist'] ) ) {
	$uplifters_site_builder_blocks_new_arrivals_wrapper['data-uplifters-wishlist'] = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\WishlistEnhance\WishlistStore::config();
}

// The block's Interactivity region; its view module starts on it.
$uplifters_site_builder_blocks_new_arrivals_wrapper['data-wp-interactive'] = 'uplifters-site-builder-blocks/new-arrivals';
$uplifters_site_builder_blocks_new_arrivals_wrapper['data-wp-init']        = 'callbacks.start';

$uplifters_site_builder_blocks_new_arrivals_wrapper_attributes = get_block_wrapper_attributes( $uplifters_site_builder_blocks_new_arrivals_wrapper );

$uplifters_site_builder_blocks_new_arrivals_cards = '';

foreach ( $uplifters_site_builder_blocks_new_arrivals_products as $uplifters_site_builder_blocks_new_arrivals_product ) {
	$uplifters_site_builder_blocks_new_arrivals_is_new = isset( $uplifters_site_builder_blocks_new_arrivals_new_ids[ $uplifters_site_builder_blocks_new_arrivals_product->get_id() ] );

	// ProductCard::render() escapes everything it prints. A product that only
	// fills the row is older than the block's days, so it earns no New badge,
	// and gets no "Added … ago".
	$uplifters_site_builder_blocks_new_arrivals_cards .= $uplifters_site_builder_blocks_new_arrivals_card::render(
		$uplifters_site_builder_blocks_new_arrivals_product,
		$uplifters_site_builder_blocks_new_arrivals_prefix,
		$uplifters_site_builder_blocks_new_arrivals_badge,
		$uplifters_site_builder_blocks_new_arrivals_image,
		array(
			'wishlist' => ! empty( $uplifters_site_builder_blocks_new_arrivals_args['wishlist'] ),
			'whatsapp' => ! empty( $uplifters_site_builder_blocks_new_arrivals_args['whatsapp'] ),
			'note'     => $uplifters_site_builder_blocks_new_arrivals_is_new && ! empty( $uplifters_site_builder_blocks_new_arrivals_args['show_added'] ) ? $uplifters_site_builder_blocks_new_arrivals_helper::added_text( $uplifters_site_builder_blocks_new_arrivals_product ) : '',
		)
	);
}
?>
<section
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_new_arrivals_wrapper_attributes, array() );
	?>
>
	<ul class="uplifters-site-builder-blocks-new-arrivals__list">
		<?php echo $uplifters_site_builder_blocks_new_arrivals_cards; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by ProductCard::render(). ?>
	</ul>
</section>
