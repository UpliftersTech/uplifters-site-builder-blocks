<?php
/**
 * Server-side render callback for the Related & Upsells block.
 *
 * "You may also like" under a product: the store's own upsells first, in the
 * order it set them, then WooCommerce's related products to fill the row
 * (ProductRelated); the product itself never shows and nothing repeats. The
 * cards are the Product Catalog's (ProductCard), so the two look alike and their
 * add-to-cart buttons work through WooCommerce's AJAX cart in the same way.
 *
 * The product is the one the block is placed with (ProductContext): the
 * single product template, or a product in a Query Loop. With nothing to
 * show the block renders nothing, not even its heading. The CSS is keyed by
 * the attributes and attached once (ProductBlocksStyle).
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

$uplifters_site_builder_blocks_related_upsells_product = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductContext::product( $block );

if ( ! $uplifters_site_builder_blocks_related_upsells_product ) {
	return;
}

$uplifters_site_builder_blocks_related_upsells_card   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_related_upsells_prefix = 'uplifters-site-builder-blocks-related-upsells';

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_related_upsells_heading = trim( sanitize_text_field( (string) ( $attributes['heading'] ?? '' ) ) );

$uplifters_site_builder_blocks_related_upsells_args = (array) apply_filters(
	'uplifters_site_builder_blocks_related_upsells_render_args',
	array(
		'source'     => $uplifters_site_builder_blocks_related_upsells_card::choice( $attributes['source'] ?? 'upsells-related', \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductRelated::SOURCES, 'upsells-related' ),
		'number'     => $uplifters_site_builder_blocks_related_upsells_card::number( $attributes['perPage'] ?? 4, 4, 1, 24 ),
		'in_stock'   => ! empty( $attributes['hideOutOfStock'] ),
		'heading'    => '' !== $uplifters_site_builder_blocks_related_upsells_heading ? $uplifters_site_builder_blocks_related_upsells_heading : __( 'You may also like', 'uplifters-site-builder-blocks' ),
		'whatsapp'   => ! empty( $attributes['showWhatsApp'] ),
		'card_style' => $uplifters_site_builder_blocks_related_upsells_card::choice( $attributes['cardStyle'] ?? 'classic', $uplifters_site_builder_blocks_related_upsells_card::CARD_STYLES, 'classic' ),
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_related_upsells_items = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductRelated::products(
	$uplifters_site_builder_blocks_related_upsells_product,
	(string) ( $uplifters_site_builder_blocks_related_upsells_args['source'] ?? 'upsells-related' ),
	(int) ( $uplifters_site_builder_blocks_related_upsells_args['number'] ?? 4 ),
	! empty( $uplifters_site_builder_blocks_related_upsells_args['in_stock'] )
);

if ( ! $uplifters_site_builder_blocks_related_upsells_items ) {
	return;
}

/*
 * Responsive values: the grid's columns and gap, the heading, and the card's
 * (from the card style).
 */
$uplifters_site_builder_blocks_related_upsells_values   = $uplifters_site_builder_blocks_related_upsells_card::values( $uplifters_site_builder_blocks_related_upsells_card::style_attributes( (string) ( $uplifters_site_builder_blocks_related_upsells_args['card_style'] ?? 'classic' ) ) );
$uplifters_site_builder_blocks_related_upsells_layout   = array();
$uplifters_site_builder_blocks_related_upsells_previous = array(
	'columns'        => 4,
	'gap'            => 24,
	'heading_size'   => 24,
	'heading_weight' => '700',
	'heading_color'  => '#111827',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_related_upsells_device ) {
	$uplifters_site_builder_blocks_related_upsells_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_related_upsells_card, $uplifters_site_builder_blocks_related_upsells_device, $uplifters_site_builder_blocks_related_upsells_previous ) {
		return $uplifters_site_builder_blocks_related_upsells_card::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_related_upsells_device, $uplifters_site_builder_blocks_related_upsells_previous[ $key ] );
	};

	$uplifters_site_builder_blocks_related_upsells_layout[ $uplifters_site_builder_blocks_related_upsells_device ] = array(
		'columns'        => $uplifters_site_builder_blocks_related_upsells_card::number( $uplifters_site_builder_blocks_related_upsells_get( 'columns', 'columns' ), $uplifters_site_builder_blocks_related_upsells_previous['columns'], 1, 6 ),
		'gap'            => $uplifters_site_builder_blocks_related_upsells_card::number( $uplifters_site_builder_blocks_related_upsells_get( 'gap', 'gap' ), $uplifters_site_builder_blocks_related_upsells_previous['gap'], 0, 80 ),
		'heading_font'   => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_related_upsells_card::responsive_value( $attributes, 'headingFontFamily', $uplifters_site_builder_blocks_related_upsells_device, 'inherit' )
		) ?: 'inherit',
		'heading_size'   => $uplifters_site_builder_blocks_related_upsells_card::number( $uplifters_site_builder_blocks_related_upsells_get( 'headingFontSize', 'heading_size' ), $uplifters_site_builder_blocks_related_upsells_previous['heading_size'], 12, 56 ),
		'heading_weight' => $uplifters_site_builder_blocks_related_upsells_card::choice( (string) $uplifters_site_builder_blocks_related_upsells_get( 'headingFontWeight', 'heading_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_related_upsells_previous['heading_weight'] ),
		'heading_color'  => $uplifters_site_builder_blocks_related_upsells_card::color( $uplifters_site_builder_blocks_related_upsells_get( 'headingColor', 'heading_color' ), $uplifters_site_builder_blocks_related_upsells_previous['heading_color'] ),
	);

	$uplifters_site_builder_blocks_related_upsells_previous = $uplifters_site_builder_blocks_related_upsells_layout[ $uplifters_site_builder_blocks_related_upsells_device ];
}

/*
 * Card images: the Product Catalog's sizes, from the columns on each device and
 * the block's width (the theme's wideSize or contentSize, when plain px).
 */
$uplifters_site_builder_blocks_related_upsells_align         = isset( $attributes['align'] ) && is_string( $attributes['align'] ) ? $attributes['align'] : '';
$uplifters_site_builder_blocks_related_upsells_desktop_width = '100vw';

if ( 'full' !== $uplifters_site_builder_blocks_related_upsells_align && function_exists( 'wp_get_global_settings' ) ) {
	// Not text in a classic theme, which sets no width: WordPress answers with
	// all its settings then.
	$uplifters_site_builder_blocks_related_upsells_theme_width = wp_get_global_settings( array( 'layout', 'wide' === $uplifters_site_builder_blocks_related_upsells_align ? 'wideSize' : 'contentSize' ) );

	if ( is_string( $uplifters_site_builder_blocks_related_upsells_theme_width ) && preg_match( '/^\d+(\.\d+)?px$/', trim( $uplifters_site_builder_blocks_related_upsells_theme_width ) ) ) {
		$uplifters_site_builder_blocks_related_upsells_desktop_width = trim( $uplifters_site_builder_blocks_related_upsells_theme_width );
	}
}

$uplifters_site_builder_blocks_related_upsells_image = array(
	'size'  => 'woocommerce_single',
	'sizes' => sprintf(
		'(max-width: 767px) calc(100vw / %1$d), (max-width: 1024px) calc(100vw / %2$d), calc(%3$s / %4$d)',
		$uplifters_site_builder_blocks_related_upsells_layout['mobile']['columns'],
		$uplifters_site_builder_blocks_related_upsells_layout['tablet']['columns'],
		$uplifters_site_builder_blocks_related_upsells_desktop_width,
		$uplifters_site_builder_blocks_related_upsells_layout['desktop']['columns']
	),
);

/*
 * CSS, keyed by the attributes.
 */
$uplifters_site_builder_blocks_related_upsells_style_attributes = $attributes;
unset( $uplifters_site_builder_blocks_related_upsells_style_attributes['preview'], $uplifters_site_builder_blocks_related_upsells_style_attributes['heading'] );

$uplifters_site_builder_blocks_related_upsells_class = $uplifters_site_builder_blocks_related_upsells_prefix . '-' . substr( md5( (string) wp_json_encode( $uplifters_site_builder_blocks_related_upsells_style_attributes ) ), 0, 10 );
$uplifters_site_builder_blocks_related_upsells_s     = '.' . $uplifters_site_builder_blocks_related_upsells_class;
$uplifters_site_builder_blocks_related_upsells_p     = $uplifters_site_builder_blocks_related_upsells_s . ' .' . $uplifters_site_builder_blocks_related_upsells_prefix . '__';

$uplifters_site_builder_blocks_related_upsells_css  = $uplifters_site_builder_blocks_related_upsells_s . ',' . $uplifters_site_builder_blocks_related_upsells_s . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_related_upsells_css .= $uplifters_site_builder_blocks_related_upsells_p . 'heading{margin:0 0 .9em;line-height:1.25;}';
$uplifters_site_builder_blocks_related_upsells_css .= $uplifters_site_builder_blocks_related_upsells_p . 'list{display:grid;list-style:none;margin:0;padding:0;}';
$uplifters_site_builder_blocks_related_upsells_css .= $uplifters_site_builder_blocks_related_upsells_card::base_css( $uplifters_site_builder_blocks_related_upsells_s, $uplifters_site_builder_blocks_related_upsells_prefix );
$uplifters_site_builder_blocks_related_upsells_css .= $uplifters_site_builder_blocks_related_upsells_s . '.alignfull{padding-left:var(--wp--style--root--padding-left,0px);padding-right:var(--wp--style--root--padding-right,0px);}';

// As in the Product Catalog: spacing grows with each card.
$uplifters_site_builder_blocks_related_upsells_css .= $uplifters_site_builder_blocks_related_upsells_p . 'item{container-type:inline-size;}';
$uplifters_site_builder_blocks_related_upsells_css .= $uplifters_site_builder_blocks_related_upsells_p . 'body{gap:clamp(8px,1.6cqi,14px);padding:clamp(16px,4cqi,32px);}';
$uplifters_site_builder_blocks_related_upsells_css .= $uplifters_site_builder_blocks_related_upsells_p . 'button{padding:clamp(10px,1.6cqi,16px) clamp(18px,3.2cqi,32px);}';

if ( 'minimal' === ( $uplifters_site_builder_blocks_related_upsells_args['card_style'] ?? 'classic' ) ) {
	// No box around the card: its text lines up with the image's edge.
	$uplifters_site_builder_blocks_related_upsells_css .= $uplifters_site_builder_blocks_related_upsells_p . 'body{padding-left:0;padding-right:0;}';
}

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_related_upsells_device => $uplifters_site_builder_blocks_related_upsells_media ) {
	$uplifters_site_builder_blocks_related_upsells_l = $uplifters_site_builder_blocks_related_upsells_layout[ $uplifters_site_builder_blocks_related_upsells_device ];

	$uplifters_site_builder_blocks_related_upsells_css .= $uplifters_site_builder_blocks_related_upsells_media;
	$uplifters_site_builder_blocks_related_upsells_css .= $uplifters_site_builder_blocks_related_upsells_p . 'heading{font-family:' . $uplifters_site_builder_blocks_related_upsells_l['heading_font'] . ';font-size:' . $uplifters_site_builder_blocks_related_upsells_l['heading_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_related_upsells_l['heading_weight'] . ';color:' . $uplifters_site_builder_blocks_related_upsells_l['heading_color'] . ';}';
	$uplifters_site_builder_blocks_related_upsells_css .= $uplifters_site_builder_blocks_related_upsells_p . 'list{grid-template-columns:repeat(' . $uplifters_site_builder_blocks_related_upsells_l['columns'] . ',minmax(0,1fr));gap:' . $uplifters_site_builder_blocks_related_upsells_l['gap'] . 'px;}';
	$uplifters_site_builder_blocks_related_upsells_css .= $uplifters_site_builder_blocks_related_upsells_card::device_css(
		$uplifters_site_builder_blocks_related_upsells_s,
		$uplifters_site_builder_blocks_related_upsells_prefix,
		$uplifters_site_builder_blocks_related_upsells_values[ $uplifters_site_builder_blocks_related_upsells_device ]
	);
	$uplifters_site_builder_blocks_related_upsells_css .= '' !== $uplifters_site_builder_blocks_related_upsells_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductBlocksStyle::enqueue_once(
	$block,
	$uplifters_site_builder_blocks_related_upsells_class,
	$uplifters_site_builder_blocks_related_upsells_css
);

$uplifters_site_builder_blocks_related_upsells_card::enqueue_add_to_cart_script();

// The cards' badges: the same ones Product Badges and the Product Catalog give.
$uplifters_site_builder_blocks_related_upsells_badge = $uplifters_site_builder_blocks_related_upsells_card::badge_settings( array( 'badgeSaleFormat' => 'percent' ) );

$uplifters_site_builder_blocks_related_upsells_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class' => $uplifters_site_builder_blocks_related_upsells_prefix . ' ' . $uplifters_site_builder_blocks_related_upsells_class . ' is-card-' . ( $uplifters_site_builder_blocks_related_upsells_args['card_style'] ?? 'classic' ),
	)
);
?>
<section
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_related_upsells_wrapper_attributes, array() );
	?>
>
	<h2 class="uplifters-site-builder-blocks-related-upsells__heading"><?php echo esc_html( (string) ( $uplifters_site_builder_blocks_related_upsells_args['heading'] ?? '' ) ); ?></h2>

	<ul class="uplifters-site-builder-blocks-related-upsells__list">
		<?php
		foreach ( $uplifters_site_builder_blocks_related_upsells_items as $uplifters_site_builder_blocks_related_upsells_item ) {
			// ProductCard::render() escapes everything it prints.
			echo $uplifters_site_builder_blocks_related_upsells_card::render( $uplifters_site_builder_blocks_related_upsells_item, $uplifters_site_builder_blocks_related_upsells_prefix, $uplifters_site_builder_blocks_related_upsells_badge, $uplifters_site_builder_blocks_related_upsells_image, array( 'whatsapp' => ! empty( $uplifters_site_builder_blocks_related_upsells_args['whatsapp'] ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		}
		?>
	</ul>
</section>
