<?php
/**
 * Server-side render callback for the Product Badges block.
 *
 * Sale and New labels over the product image, worked out from the product
 * itself (ProductBadges, which the product cards use too): Sale while
 * WooCommerce has it on sale, with the discount ("−20%"; a variable product
 * "Up to −30%"), New for the days after it was published. A product that
 * earns both shows both, Sale first; one that earns neither shows nothing.
 * The badges are text, so screen readers read them.
 *
 * They sit in a corner of the block they are placed in, which is made their
 * containing block. Placed in a product card beside the Product Image, or
 * with the image on the single product page, that corner is the image's.
 * No script.
 *
 * The product is the one the block is placed with (ProductContext): a
 * product card in a Product Collection, or the single product template.
 * The CSS is keyed by the attributes and attached once (ProductBlocksStyle).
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

$uplifters_site_builder_blocks_product_badges_product = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductContext::product( $block );

if ( ! $uplifters_site_builder_blocks_product_badges_product ) {
	return;
}

$uplifters_site_builder_blocks_product_badges_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_product_badges_rules  = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductBadges::class;
$uplifters_site_builder_blocks_product_badges_prefix = 'uplifters-site-builder-blocks-product-badges';

/*
 * Which badges, with their text: Sale, then New. The list goes through the
 * extension filter every split block offers (the store module Pro adds its rule
 * badges there).
 */
$uplifters_site_builder_blocks_product_badges_new_days = max( 1, min( 365, (int) ( $attributes['newDays'] ?? 30 ) ) );
$uplifters_site_builder_blocks_product_badges_list     = array();

if ( ( ! isset( $attributes['showSale'] ) || $attributes['showSale'] ) && $uplifters_site_builder_blocks_product_badges_rules::earns( $uplifters_site_builder_blocks_product_badges_product, 'sale', $uplifters_site_builder_blocks_product_badges_new_days ) ) {
	$uplifters_site_builder_blocks_product_badges_list[] = array(
		'type' => 'sale',
		'text' => $uplifters_site_builder_blocks_product_badges_rules::sale_text( $uplifters_site_builder_blocks_product_badges_product, sanitize_text_field( (string) ( $attributes['saleText'] ?? '' ) ) ),
	);
}

if ( ( ! isset( $attributes['showNew'] ) || $attributes['showNew'] ) && $uplifters_site_builder_blocks_product_badges_rules::earns( $uplifters_site_builder_blocks_product_badges_product, 'new', $uplifters_site_builder_blocks_product_badges_new_days ) ) {
	$uplifters_site_builder_blocks_product_badges_new_text = trim( sanitize_text_field( (string) ( $attributes['newText'] ?? '' ) ) );

	$uplifters_site_builder_blocks_product_badges_list[] = array(
		'type' => 'new',
		'text' => '' !== $uplifters_site_builder_blocks_product_badges_new_text ? $uplifters_site_builder_blocks_product_badges_new_text : $uplifters_site_builder_blocks_product_badges_rules::default_label( 'new' ),
	);
}

$uplifters_site_builder_blocks_product_badges_args = (array) apply_filters(
	'uplifters_site_builder_blocks_product_badges_render_args',
	array(
		'badges'   => $uplifters_site_builder_blocks_product_badges_list,
		'position' => $uplifters_site_builder_blocks_product_badges_util::choice( $attributes['position'] ?? 'top-left', array( 'top-left', 'top-right', 'bottom-left', 'bottom-right' ), 'top-left' ),
		'shape'    => $uplifters_site_builder_blocks_product_badges_util::choice( $attributes['shape'] ?? 'rounded', array( 'rounded', 'pill', 'circle' ), 'rounded' ),
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_product_badges_list = array_values(
	array_filter(
		(array) ( $uplifters_site_builder_blocks_product_badges_args['badges'] ?? array() ),
		static function ( $badge ): bool {
			return is_array( $badge ) && '' !== trim( (string) ( $badge['text'] ?? '' ) );
		}
	)
);

if ( ! $uplifters_site_builder_blocks_product_badges_list ) {
	return;
}

$uplifters_site_builder_blocks_product_badges_position  = (string) ( $uplifters_site_builder_blocks_product_badges_args['position'] ?? 'top-left' );
$uplifters_site_builder_blocks_product_badges_shape     = (string) ( $uplifters_site_builder_blocks_product_badges_args['shape'] ?? 'rounded' );
$uplifters_site_builder_blocks_product_badges_uppercase = ! empty( $attributes['uppercase'] );

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_product_badges_values   = array();
$uplifters_site_builder_blocks_product_badges_previous = array(
	'offset'      => 12,
	'font_size'   => 12,
	'font_weight' => '700',
	'sale_bg'     => '#dc2626',
	'sale_text'   => '#ffffff',
	'new_bg'      => '#2563eb',
	'new_text'    => '#ffffff',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_product_badges_device ) {
	$uplifters_site_builder_blocks_product_badges_fallback = $uplifters_site_builder_blocks_product_badges_previous;

	$uplifters_site_builder_blocks_product_badges_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_product_badges_util, $uplifters_site_builder_blocks_product_badges_device, $uplifters_site_builder_blocks_product_badges_fallback ) {
		return $uplifters_site_builder_blocks_product_badges_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_product_badges_device, $uplifters_site_builder_blocks_product_badges_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_product_badges_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_product_badges_get, $uplifters_site_builder_blocks_product_badges_util, $uplifters_site_builder_blocks_product_badges_fallback ): string {
		return $uplifters_site_builder_blocks_product_badges_util::color( $uplifters_site_builder_blocks_product_badges_get( $attribute_name, $key ), $uplifters_site_builder_blocks_product_badges_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_product_badges_values[ $uplifters_site_builder_blocks_product_badges_device ] = array(
		'offset'      => $uplifters_site_builder_blocks_product_badges_util::number( $uplifters_site_builder_blocks_product_badges_get( 'offset', 'offset' ), $uplifters_site_builder_blocks_product_badges_fallback['offset'], 0, 60 ),
		'font'        => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_product_badges_util::responsive_value( $attributes, 'fontFamily', $uplifters_site_builder_blocks_product_badges_device, 'inherit' )
		) ?: 'inherit',
		'font_size'   => $uplifters_site_builder_blocks_product_badges_util::number( $uplifters_site_builder_blocks_product_badges_get( 'fontSize', 'font_size' ), $uplifters_site_builder_blocks_product_badges_fallback['font_size'], 8, 32 ),
		'font_weight' => $uplifters_site_builder_blocks_product_badges_util::choice( (string) $uplifters_site_builder_blocks_product_badges_get( 'fontWeight', 'font_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_product_badges_fallback['font_weight'] ),
		'sale_bg'     => $uplifters_site_builder_blocks_product_badges_color( 'saleBgColor', 'sale_bg' ),
		'sale_text'   => $uplifters_site_builder_blocks_product_badges_color( 'saleTextColor', 'sale_text' ),
		'new_bg'      => $uplifters_site_builder_blocks_product_badges_color( 'newBgColor', 'new_bg' ),
		'new_text'    => $uplifters_site_builder_blocks_product_badges_color( 'newTextColor', 'new_text' ),
	);

	$uplifters_site_builder_blocks_product_badges_previous = $uplifters_site_builder_blocks_product_badges_values[ $uplifters_site_builder_blocks_product_badges_device ];
}

/*
 * CSS, keyed by the attributes.
 */
$uplifters_site_builder_blocks_product_badges_style_attributes = $attributes;
unset( $uplifters_site_builder_blocks_product_badges_style_attributes['preview'], $uplifters_site_builder_blocks_product_badges_style_attributes['saleText'], $uplifters_site_builder_blocks_product_badges_style_attributes['newText'], $uplifters_site_builder_blocks_product_badges_style_attributes['newDays'] );

$uplifters_site_builder_blocks_product_badges_class = $uplifters_site_builder_blocks_product_badges_prefix . '-' . substr( md5( (string) wp_json_encode( $uplifters_site_builder_blocks_product_badges_style_attributes ) ), 0, 10 );
$uplifters_site_builder_blocks_product_badges_s     = '.' . $uplifters_site_builder_blocks_product_badges_class;
$uplifters_site_builder_blocks_product_badges_label = $uplifters_site_builder_blocks_product_badges_s . ' .' . $uplifters_site_builder_blocks_product_badges_prefix . '__label';
list( $uplifters_site_builder_blocks_product_badges_y, $uplifters_site_builder_blocks_product_badges_x ) = explode( '-', $uplifters_site_builder_blocks_product_badges_position );

$uplifters_site_builder_blocks_product_badges_shapes = array(
	'rounded' => 'padding:.3em .65em;border-radius:4px;',
	'pill'    => 'padding:.3em .8em;border-radius:999px;',
	// Round, sized to fit "−20%"; longer text wraps inside.
	'circle'  => 'justify-content:center;width:3.6em;height:3.6em;padding:.25em;border-radius:50%;text-align:center;white-space:normal;line-height:1.05;',
);

$uplifters_site_builder_blocks_product_badges_css  = $uplifters_site_builder_blocks_product_badges_s . ',' . $uplifters_site_builder_blocks_product_badges_s . ' *{box-sizing:border-box;}';

// The block the badges are placed in becomes their containing block; :where()
// keeps that at zero specificity, so a position the theme sets still wins.
$uplifters_site_builder_blocks_product_badges_css .= ':where(:has(> ' . $uplifters_site_builder_blocks_product_badges_s . ')){position:relative;}';
$uplifters_site_builder_blocks_product_badges_css .= $uplifters_site_builder_blocks_product_badges_s . '{position:absolute;z-index:2;display:flex;flex-direction:column;gap:6px;margin:0;pointer-events:none;align-items:' . ( 'right' === $uplifters_site_builder_blocks_product_badges_x ? 'flex-end' : 'flex-start' ) . ';}';
$uplifters_site_builder_blocks_product_badges_css .= $uplifters_site_builder_blocks_product_badges_label . '{display:inline-flex;align-items:center;line-height:1.2;white-space:nowrap;' . $uplifters_site_builder_blocks_product_badges_shapes[ $uplifters_site_builder_blocks_product_badges_shape ] . ( $uplifters_site_builder_blocks_product_badges_uppercase ? 'text-transform:uppercase;letter-spacing:.04em;' : '' ) . '}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_product_badges_device => $uplifters_site_builder_blocks_product_badges_media ) {
	$uplifters_site_builder_blocks_product_badges_v = $uplifters_site_builder_blocks_product_badges_values[ $uplifters_site_builder_blocks_product_badges_device ];

	$uplifters_site_builder_blocks_product_badges_css .= $uplifters_site_builder_blocks_product_badges_media;
	$uplifters_site_builder_blocks_product_badges_css .= $uplifters_site_builder_blocks_product_badges_s . '{' . $uplifters_site_builder_blocks_product_badges_y . ':' . $uplifters_site_builder_blocks_product_badges_v['offset'] . 'px;' . $uplifters_site_builder_blocks_product_badges_x . ':' . $uplifters_site_builder_blocks_product_badges_v['offset'] . 'px;}';
	$uplifters_site_builder_blocks_product_badges_css .= $uplifters_site_builder_blocks_product_badges_label . '{font-family:' . $uplifters_site_builder_blocks_product_badges_v['font'] . ';font-size:' . $uplifters_site_builder_blocks_product_badges_v['font_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_product_badges_v['font_weight'] . ';}';
	$uplifters_site_builder_blocks_product_badges_css .= $uplifters_site_builder_blocks_product_badges_label . '.is-sale{background-color:' . $uplifters_site_builder_blocks_product_badges_v['sale_bg'] . ';color:' . $uplifters_site_builder_blocks_product_badges_v['sale_text'] . ';}';
	$uplifters_site_builder_blocks_product_badges_css .= $uplifters_site_builder_blocks_product_badges_label . '.is-new{background-color:' . $uplifters_site_builder_blocks_product_badges_v['new_bg'] . ';color:' . $uplifters_site_builder_blocks_product_badges_v['new_text'] . ';}';
	$uplifters_site_builder_blocks_product_badges_css .= '' !== $uplifters_site_builder_blocks_product_badges_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductBlocksStyle::enqueue_once(
	$block,
	$uplifters_site_builder_blocks_product_badges_class,
	$uplifters_site_builder_blocks_product_badges_css
);

$uplifters_site_builder_blocks_product_badges_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class' => $uplifters_site_builder_blocks_product_badges_prefix . ' ' . $uplifters_site_builder_blocks_product_badges_class . ' is-' . $uplifters_site_builder_blocks_product_badges_position . ' is-shape-' . $uplifters_site_builder_blocks_product_badges_shape,
	)
);
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_product_badges_wrapper_attributes, array() );
	?>
>
	<?php foreach ( $uplifters_site_builder_blocks_product_badges_list as $uplifters_site_builder_blocks_product_badges_badge ) : ?>
		<span class="uplifters-site-builder-blocks-product-badges__label is-<?php echo esc_attr( sanitize_html_class( (string) ( $uplifters_site_builder_blocks_product_badges_badge['type'] ?? 'custom' ) ) ); ?>"><?php echo esc_html( (string) $uplifters_site_builder_blocks_product_badges_badge['text'] ); ?></span>
	<?php endforeach; ?>
</div>
