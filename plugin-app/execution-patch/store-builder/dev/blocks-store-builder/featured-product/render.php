<?php
/**
 * Server-side render callback for the Featured Product block.
 *
 * Features products with a large image: the newest featured products, the
 * newest on-sale ones, or hand-picked ones, as many as set, in a grid (one
 * product makes a single spotlight). Each shows its image, title, price (a
 * sale price highlighted, with the saving), rating, a few words of its
 * short description and an add-to-cart button; each part can be turned off.
 * Layouts, per device: image beside the text (left or right), text over the
 * image, or stacked.
 *
 * A simple product goes into the cart without a reload (WooCommerce's own
 * AJAX button, as on the shop); a variable one links to its page ('Select
 * options'); an out-of-stock one says so and has no button. A product on a
 * scheduled sale can show a countdown to its end (countdown-clock.js, the
 * Sale Countdown's module, which view.js runs). Everything is read when the
 * page renders, so a change to a product's price, image or stock shows at
 * once. With no product to show the block renders nothing.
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

$uplifters_site_builder_blocks_featured_product_card   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_featured_product_query  = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductQuery::class;
$uplifters_site_builder_blocks_featured_product_badges = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductBadges::class;
$uplifters_site_builder_blocks_featured_product_prices = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductPrices::class;
$uplifters_site_builder_blocks_featured_product_sale   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductSale::class;
$uplifters_site_builder_blocks_featured_product_prefix = 'uplifters-site-builder-blocks-featured-product';

/*
 * Settings.
 */
$uplifters_site_builder_blocks_featured_product_source = $uplifters_site_builder_blocks_featured_product_card::choice( $attributes['source'] ?? 'featured', array( 'featured', 'on-sale', 'picked' ), 'featured' );
$uplifters_site_builder_blocks_featured_product_number = $uplifters_site_builder_blocks_featured_product_card::number( $attributes['number'] ?? 3, 3, 1, 12 );
$uplifters_site_builder_blocks_featured_product_words  = $uplifters_site_builder_blocks_featured_product_card::number( $attributes['descriptionLength'] ?? 24, 24, 5, 120 );
$uplifters_site_builder_blocks_featured_product_text   = trim( sanitize_text_field( (string) ( $attributes['buttonText'] ?? '' ) ) );
$uplifters_site_builder_blocks_featured_product_fit    = $uplifters_site_builder_blocks_featured_product_card::choice( $attributes['imageFit'] ?? 'cover', array( 'cover', 'contain' ), 'cover' );

$uplifters_site_builder_blocks_featured_product_show = array();

foreach ( array( 'image', 'title', 'price', 'rating', 'description', 'button', 'badge' ) as $uplifters_site_builder_blocks_featured_product_part ) {
	$uplifters_site_builder_blocks_featured_product_key = 'show' . ucfirst( $uplifters_site_builder_blocks_featured_product_part );

	$uplifters_site_builder_blocks_featured_product_show[ $uplifters_site_builder_blocks_featured_product_part ] = ! isset( $attributes[ $uplifters_site_builder_blocks_featured_product_key ] ) || (bool) $attributes[ $uplifters_site_builder_blocks_featured_product_key ];
}

$uplifters_site_builder_blocks_featured_product_show['countdown'] = ! empty( $attributes['showCountdown'] );

/*
 * Products.
 */
$uplifters_site_builder_blocks_featured_product_products = array();

if ( 'picked' === $uplifters_site_builder_blocks_featured_product_source ) {
	foreach ( array_slice( array_values( array_filter( array_map( 'absint', (array) ( $attributes['productIds'] ?? array() ) ) ) ), 0, $uplifters_site_builder_blocks_featured_product_number ) as $uplifters_site_builder_blocks_featured_product_id ) {
		$uplifters_site_builder_blocks_featured_product_product = wc_get_product( $uplifters_site_builder_blocks_featured_product_id );

		// Published and visible products only, as in the shop.
		if ( $uplifters_site_builder_blocks_featured_product_product instanceof WC_Product && 'publish' === $uplifters_site_builder_blocks_featured_product_product->get_status() && $uplifters_site_builder_blocks_featured_product_product->is_visible() ) {
			$uplifters_site_builder_blocks_featured_product_products[] = $uplifters_site_builder_blocks_featured_product_product;
		}
	}
} else {
	// The newest featured or on-sale products (WooCommerce keeps the on-sale
	// ids in its own short transient).
	$uplifters_site_builder_blocks_featured_product_products = $uplifters_site_builder_blocks_featured_product_query::products(
		array(
			'per_page'  => $uplifters_site_builder_blocks_featured_product_number,
			'filter_by' => $uplifters_site_builder_blocks_featured_product_source,
			'order_by'  => 'date',
		)
	);
}

if ( ! $uplifters_site_builder_blocks_featured_product_products ) {
	return;
}

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_featured_product_layouts  = array( 'image-left', 'image-right', 'overlay', 'stacked' );
$uplifters_site_builder_blocks_featured_product_values   = array();
$uplifters_site_builder_blocks_featured_product_previous = array(
	'columns'      => 3,
	'layout'       => 'stacked',
	'image_height' => 320,
	'image_width'  => 50,
	'gap'          => 24,
	'padding'      => 24,
	'radius'       => 16,
	'bg'           => '#ffffff',
	'border'       => '#e5e7eb',
	'image_bg'     => '#f3f4f6',
	'overlay'      => '#111827',
	'opacity'      => 55,
	'overlay_text' => '#ffffff',
	'align'        => 'left',
	'title_size'   => 22,
	'title_weight' => '700',
	'title_color'  => '#111827',
	'text_size'    => 15,
	'text_color'   => '#4b5563',
	'price_size'   => 20,
	'price_color'  => '#111827',
	'sale_color'   => '#dc2626',
	'rating_color' => '#f59e0b',
	'badge_bg'     => '#dc2626',
	'badge_text'   => '#ffffff',
	'button_bg'    => '#111827',
	'button_text'  => '#ffffff',
	'button_size'  => 15,
	'button_radius' => 8,
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_featured_product_device ) {
	$uplifters_site_builder_blocks_featured_product_fallback = $uplifters_site_builder_blocks_featured_product_previous;

	$uplifters_site_builder_blocks_featured_product_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_featured_product_card, $uplifters_site_builder_blocks_featured_product_device, $uplifters_site_builder_blocks_featured_product_fallback ) {
		return $uplifters_site_builder_blocks_featured_product_card::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_featured_product_device, $uplifters_site_builder_blocks_featured_product_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_featured_product_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_featured_product_get, $uplifters_site_builder_blocks_featured_product_card, $uplifters_site_builder_blocks_featured_product_fallback ): string {
		return $uplifters_site_builder_blocks_featured_product_card::color( $uplifters_site_builder_blocks_featured_product_get( $attribute_name, $key ), $uplifters_site_builder_blocks_featured_product_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_featured_product_number_of = static function ( string $attribute_name, string $key, int $minimum, int $maximum ) use ( $uplifters_site_builder_blocks_featured_product_get, $uplifters_site_builder_blocks_featured_product_card, $uplifters_site_builder_blocks_featured_product_fallback ): int {
		return $uplifters_site_builder_blocks_featured_product_card::number( $uplifters_site_builder_blocks_featured_product_get( $attribute_name, $key ), $uplifters_site_builder_blocks_featured_product_fallback[ $key ], $minimum, $maximum );
	};

	$uplifters_site_builder_blocks_featured_product_values[ $uplifters_site_builder_blocks_featured_product_device ] = array(
		'columns'      => $uplifters_site_builder_blocks_featured_product_number_of( 'columns', 'columns', 1, 4 ),
		'layout'       => $uplifters_site_builder_blocks_featured_product_card::choice( (string) $uplifters_site_builder_blocks_featured_product_get( 'layout', 'layout' ), $uplifters_site_builder_blocks_featured_product_layouts, $uplifters_site_builder_blocks_featured_product_fallback['layout'] ),
		'image_height' => $uplifters_site_builder_blocks_featured_product_number_of( 'imageHeight', 'image_height', 120, 900 ),
		'image_width'  => $uplifters_site_builder_blocks_featured_product_number_of( 'imageWidth', 'image_width', 20, 80 ),
		'gap'          => $uplifters_site_builder_blocks_featured_product_number_of( 'gap', 'gap', 0, 80 ),
		'padding'      => $uplifters_site_builder_blocks_featured_product_number_of( 'padding', 'padding', 0, 80 ),
		'radius'       => $uplifters_site_builder_blocks_featured_product_number_of( 'cardRadius', 'radius', 0, 60 ),
		'bg'           => $uplifters_site_builder_blocks_featured_product_color( 'cardBgColor', 'bg' ),
		'border'       => $uplifters_site_builder_blocks_featured_product_color( 'cardBorderColor', 'border' ),
		'image_bg'     => $uplifters_site_builder_blocks_featured_product_color( 'imageBgColor', 'image_bg' ),
		'overlay'      => $uplifters_site_builder_blocks_featured_product_color( 'overlayColor', 'overlay' ),
		'opacity'      => $uplifters_site_builder_blocks_featured_product_number_of( 'overlayOpacity', 'opacity', 0, 100 ),
		'overlay_text' => $uplifters_site_builder_blocks_featured_product_color( 'overlayTextColor', 'overlay_text' ),
		'align'        => $uplifters_site_builder_blocks_featured_product_card::choice( (string) $uplifters_site_builder_blocks_featured_product_get( 'contentAlign', 'align' ), array_keys( $uplifters_site_builder_blocks_featured_product_card::JUSTIFY ), $uplifters_site_builder_blocks_featured_product_fallback['align'] ),
		'title_font'   => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_featured_product_card::responsive_value( $attributes, 'titleFontFamily', $uplifters_site_builder_blocks_featured_product_device, 'inherit' )
		) ?: 'inherit',
		'title_size'    => $uplifters_site_builder_blocks_featured_product_number_of( 'titleFontSize', 'title_size', 12, 72 ),
		'title_weight'  => $uplifters_site_builder_blocks_featured_product_card::choice( (string) $uplifters_site_builder_blocks_featured_product_get( 'titleFontWeight', 'title_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_featured_product_fallback['title_weight'] ),
		'title_color'   => $uplifters_site_builder_blocks_featured_product_color( 'titleColor', 'title_color' ),
		'text_size'     => $uplifters_site_builder_blocks_featured_product_number_of( 'textFontSize', 'text_size', 10, 32 ),
		'text_color'    => $uplifters_site_builder_blocks_featured_product_color( 'textColor', 'text_color' ),
		'price_size'    => $uplifters_site_builder_blocks_featured_product_number_of( 'priceFontSize', 'price_size', 10, 48 ),
		'price_color'   => $uplifters_site_builder_blocks_featured_product_color( 'priceColor', 'price_color' ),
		'sale_color'    => $uplifters_site_builder_blocks_featured_product_color( 'saleColor', 'sale_color' ),
		'rating_color'  => $uplifters_site_builder_blocks_featured_product_color( 'ratingColor', 'rating_color' ),
		'badge_bg'      => $uplifters_site_builder_blocks_featured_product_color( 'badgeBgColor', 'badge_bg' ),
		'badge_text'    => $uplifters_site_builder_blocks_featured_product_color( 'badgeTextColor', 'badge_text' ),
		'button_bg'     => $uplifters_site_builder_blocks_featured_product_color( 'buttonBgColor', 'button_bg' ),
		'button_text'   => $uplifters_site_builder_blocks_featured_product_color( 'buttonTextColor', 'button_text' ),
		'button_size'   => $uplifters_site_builder_blocks_featured_product_number_of( 'buttonFontSize', 'button_size', 10, 30 ),
		'button_radius' => $uplifters_site_builder_blocks_featured_product_number_of( 'buttonRadius', 'button_radius', 0, 999 ),
	);

	$uplifters_site_builder_blocks_featured_product_previous = $uplifters_site_builder_blocks_featured_product_values[ $uplifters_site_builder_blocks_featured_product_device ];
}

// The image is as wide as its column, beside the text or across the card.
$uplifters_site_builder_blocks_featured_product_width_of = static function ( array $v ): string {
	$share = in_array( $v['layout'], array( 'image-left', 'image-right' ), true ) ? $v['image_width'] / 100 : 1;

	return 'calc(100vw / ' . $v['columns'] . ' * ' . round( $share, 2 ) . ')';
};

$uplifters_site_builder_blocks_featured_product_sizes = sprintf(
	'(max-width: 767px) %1$s, (max-width: 1024px) %2$s, %3$s',
	$uplifters_site_builder_blocks_featured_product_width_of( $uplifters_site_builder_blocks_featured_product_values['mobile'] ),
	$uplifters_site_builder_blocks_featured_product_width_of( $uplifters_site_builder_blocks_featured_product_values['tablet'] ),
	$uplifters_site_builder_blocks_featured_product_width_of( $uplifters_site_builder_blocks_featured_product_values['desktop'] )
);

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_featured_product_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-featured-product-' );
$uplifters_site_builder_blocks_featured_product_selector    = '#' . $uplifters_site_builder_blocks_featured_product_instance_id;
$uplifters_site_builder_blocks_featured_product_p           = $uplifters_site_builder_blocks_featured_product_selector . ' .' . $uplifters_site_builder_blocks_featured_product_prefix . '__';

$uplifters_site_builder_blocks_featured_product_css  = $uplifters_site_builder_blocks_featured_product_selector . ',' . $uplifters_site_builder_blocks_featured_product_selector . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_selector . '.alignfull{padding-left:var(--wp--style--root--padding-left,0px);padding-right:var(--wp--style--root--padding-right,0px);}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'list{display:grid;list-style:none;margin:0;padding:0;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'item{position:relative;display:flex;min-width:0;margin:0;overflow:hidden;border:1px solid;isolation:isolate;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'media{position:relative;display:block;overflow:hidden;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'media img{display:block;width:100%;height:100%;margin:0;object-fit:' . $uplifters_site_builder_blocks_featured_product_fit . ';}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'image{display:block;width:100%;height:100%;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'shade{position:absolute;inset:0;z-index:1;display:none;pointer-events:none;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'badge{position:absolute;top:12px;left:12px;z-index:2;padding:4px 10px;border-radius:4px;font-size:12px;font-weight:700;line-height:1.4;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'badge.is-inline{position:static;align-self:flex-start;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'body{display:flex;flex:1 1 auto;flex-direction:column;justify-content:center;gap:10px;min-width:0;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'title{margin:0;line-height:1.25;word-break:break-word;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'title a{color:inherit;text-decoration:none;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'title a:hover{text-decoration:underline;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'stars{position:relative;display:inline-block;font-size:15px;line-height:1;letter-spacing:2px;color:#d1d5db;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'stars::before{content:"\2605\2605\2605\2605\2605";}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'stars::after{content:"\2605\2605\2605\2605\2605";position:absolute;top:0;left:0;width:var(--uplifters-site-builder-blocks-product-rating,0%);overflow:hidden;white-space:nowrap;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'price{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 10px;font-weight:700;line-height:1.3;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'price del{font-weight:400;font-size:.75em;opacity:.65;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'price ins{text-decoration:none;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'savings{padding:2px 8px;border-radius:999px;background:rgba(220,38,38,.1);font-size:13px;font-weight:700;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'description{margin:0;line-height:1.6;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'countdown{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0;font-size:13px;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'countdown[hidden]{display:none;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'unit{display:inline-flex;flex-direction:column;align-items:center;min-width:44px;padding:4px 6px;border-radius:6px;background:rgba(17,24,39,.06);line-height:1.15;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'number{font-size:16px;font-weight:700;font-variant-numeric:tabular-nums;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'unit-label{font-size:10px;text-transform:uppercase;letter-spacing:.04em;opacity:.75;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'actions{margin-top:4px;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'button{display:inline-flex;align-items:center;justify-content:center;padding:12px 22px;border:0;font-weight:600;line-height:1.2;text-decoration:none;cursor:pointer;transition:opacity .2s ease;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'button:hover,' . $uplifters_site_builder_blocks_featured_product_p . 'button:focus-visible{opacity:.88;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'button.loading{opacity:.6;pointer-events:none;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_selector . ' .added_to_cart{display:inline-block;margin-left:10px;font-size:14px;font-weight:600;color:inherit;}';
$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'stock{margin:0;font-weight:600;color:#b91c1c;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_featured_product_device => $uplifters_site_builder_blocks_featured_product_media ) {
	$uplifters_site_builder_blocks_featured_product_v = $uplifters_site_builder_blocks_featured_product_values[ $uplifters_site_builder_blocks_featured_product_device ];
	$uplifters_site_builder_blocks_featured_product_l = $uplifters_site_builder_blocks_featured_product_v['layout'];
	$uplifters_site_builder_blocks_featured_product_o = 'overlay' === $uplifters_site_builder_blocks_featured_product_l;

	$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_media;
	$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'list{grid-template-columns:repeat(' . $uplifters_site_builder_blocks_featured_product_v['columns'] . ',minmax(0,1fr));gap:' . $uplifters_site_builder_blocks_featured_product_v['gap'] . 'px;}';
	$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'item{flex-direction:' . array(
		'image-left'  => 'row',
		'image-right' => 'row-reverse',
		'overlay'     => 'column',
		'stacked'     => 'column',
	)[ $uplifters_site_builder_blocks_featured_product_l ] . ';border-radius:' . $uplifters_site_builder_blocks_featured_product_v['radius'] . 'px;background-color:' . $uplifters_site_builder_blocks_featured_product_v['bg'] . ';border-color:' . $uplifters_site_builder_blocks_featured_product_v['border'] . ';text-align:' . $uplifters_site_builder_blocks_featured_product_v['align'] . ';' . ( $uplifters_site_builder_blocks_featured_product_o ? 'min-height:' . $uplifters_site_builder_blocks_featured_product_v['image_height'] . 'px;justify-content:flex-end;color:' . $uplifters_site_builder_blocks_featured_product_v['overlay_text'] . ';' : 'min-height:0;justify-content:flex-start;color:inherit;' ) . '}';

	if ( $uplifters_site_builder_blocks_featured_product_o ) {
		// The image fills the card, under a shade, and the text sits on it.
		$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'media{position:absolute;inset:0;z-index:-1;width:auto;height:auto;flex:none;background-color:' . $uplifters_site_builder_blocks_featured_product_v['image_bg'] . ';}';
		$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'shade{display:block;background-color:' . $uplifters_site_builder_blocks_featured_product_v['overlay'] . ';opacity:' . ( $uplifters_site_builder_blocks_featured_product_v['opacity'] / 100 ) . ';}';
		$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'body{flex:0 0 auto;justify-content:flex-end;}';
	} else {
		$uplifters_site_builder_blocks_featured_product_side = in_array( $uplifters_site_builder_blocks_featured_product_l, array( 'image-left', 'image-right' ), true );

		$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'media{position:relative;inset:auto;z-index:auto;' . ( $uplifters_site_builder_blocks_featured_product_side ? 'flex:0 0 ' . $uplifters_site_builder_blocks_featured_product_v['image_width'] . '%;width:auto;height:auto;min-height:' . $uplifters_site_builder_blocks_featured_product_v['image_height'] . 'px;' : 'flex:none;width:100%;height:' . $uplifters_site_builder_blocks_featured_product_v['image_height'] . 'px;min-height:0;' ) . 'background-color:' . $uplifters_site_builder_blocks_featured_product_v['image_bg'] . ';}';
		$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'shade{display:none;}';
		$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'body{flex:1 1 auto;justify-content:center;}';

		if ( $uplifters_site_builder_blocks_featured_product_side ) {
			$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'media img{position:absolute;inset:0;}';
		} else {
			$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'media img{position:static;}';
		}
	}

	$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'body{padding:' . $uplifters_site_builder_blocks_featured_product_v['padding'] . 'px;align-items:' . $uplifters_site_builder_blocks_featured_product_card::JUSTIFY[ $uplifters_site_builder_blocks_featured_product_v['align'] ] . ';}';
	$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'title{font-family:' . $uplifters_site_builder_blocks_featured_product_v['title_font'] . ';font-size:' . $uplifters_site_builder_blocks_featured_product_v['title_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_featured_product_v['title_weight'] . ';color:' . ( $uplifters_site_builder_blocks_featured_product_o ? 'inherit' : $uplifters_site_builder_blocks_featured_product_v['title_color'] ) . ';}';
	$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'description{font-size:' . $uplifters_site_builder_blocks_featured_product_v['text_size'] . 'px;color:' . ( $uplifters_site_builder_blocks_featured_product_o ? 'inherit' : $uplifters_site_builder_blocks_featured_product_v['text_color'] ) . ';}';
	$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'price{font-size:' . $uplifters_site_builder_blocks_featured_product_v['price_size'] . 'px;color:' . ( $uplifters_site_builder_blocks_featured_product_o ? 'inherit' : $uplifters_site_builder_blocks_featured_product_v['price_color'] ) . ';}';
	$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'price del~ins,' . $uplifters_site_builder_blocks_featured_product_p . 'savings{color:' . $uplifters_site_builder_blocks_featured_product_v['sale_color'] . ';}';
	$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'stars::after{color:' . $uplifters_site_builder_blocks_featured_product_v['rating_color'] . ';}';
	$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'badge{background-color:' . $uplifters_site_builder_blocks_featured_product_v['badge_bg'] . ';color:' . $uplifters_site_builder_blocks_featured_product_v['badge_text'] . ';}';
	$uplifters_site_builder_blocks_featured_product_css .= $uplifters_site_builder_blocks_featured_product_p . 'button{background-color:' . $uplifters_site_builder_blocks_featured_product_v['button_bg'] . ';color:' . $uplifters_site_builder_blocks_featured_product_v['button_text'] . ';font-size:' . $uplifters_site_builder_blocks_featured_product_v['button_size'] . 'px;border-radius:' . $uplifters_site_builder_blocks_featured_product_v['button_radius'] . 'px;}';
	$uplifters_site_builder_blocks_featured_product_css .= '' !== $uplifters_site_builder_blocks_featured_product_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_featured_product_css );

if ( $uplifters_site_builder_blocks_featured_product_show['button'] ) {
	$uplifters_site_builder_blocks_featured_product_card::enqueue_add_to_cart_script();
}

// The countdown's words, read by view.js.
$uplifters_site_builder_blocks_featured_product_units = array(
	'days'    => __( 'Days', 'uplifters-site-builder-blocks' ),
	'hours'   => __( 'Hours', 'uplifters-site-builder-blocks' ),
	'minutes' => __( 'Min', 'uplifters-site-builder-blocks' ),
	'seconds' => __( 'Sec', 'uplifters-site-builder-blocks' ),
);

$uplifters_site_builder_blocks_featured_product_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'                  => $uplifters_site_builder_blocks_featured_product_instance_id,
		'class'               => $uplifters_site_builder_blocks_featured_product_prefix,
		'data-wp-interactive' => 'uplifters-site-builder-blocks/featured-product',
		'data-wp-init'        => 'callbacks.start',
	)
);

// One product is the section's heading; several are a list of them.
$uplifters_site_builder_blocks_featured_product_tag = 1 === count( $uplifters_site_builder_blocks_featured_product_products ) ? 'h2' : 'h3';
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_featured_product_wrapper_attributes, array() );
	?>
>
	<ul class="uplifters-site-builder-blocks-featured-product__list">
		<?php foreach ( $uplifters_site_builder_blocks_featured_product_products as $uplifters_site_builder_blocks_featured_product_index => $uplifters_site_builder_blocks_featured_product_product ) : ?>
			<?php
			$uplifters_site_builder_blocks_featured_product_link     = $uplifters_site_builder_blocks_featured_product_product->get_permalink();
			$uplifters_site_builder_blocks_featured_product_name     = $uplifters_site_builder_blocks_featured_product_product->get_name();
			$uplifters_site_builder_blocks_featured_product_image_id = (int) $uplifters_site_builder_blocks_featured_product_product->get_image_id();
			$uplifters_site_builder_blocks_featured_product_on_sale  = $uplifters_site_builder_blocks_featured_product_product->is_on_sale();
			$uplifters_site_builder_blocks_featured_product_rating   = wc_review_ratings_enabled() ? (float) $uplifters_site_builder_blocks_featured_product_product->get_average_rating() : 0.0;
			$uplifters_site_builder_blocks_featured_product_end      = $uplifters_site_builder_blocks_featured_product_show['countdown'] && $uplifters_site_builder_blocks_featured_product_on_sale ? $uplifters_site_builder_blocks_featured_product_sale::end( $uplifters_site_builder_blocks_featured_product_product ) : null;
			$uplifters_site_builder_blocks_featured_product_left     = $uplifters_site_builder_blocks_featured_product_end ? max( 0, $uplifters_site_builder_blocks_featured_product_end - time() ) : 0;
			$uplifters_site_builder_blocks_featured_product_badge    = $uplifters_site_builder_blocks_featured_product_show['badge'] && $uplifters_site_builder_blocks_featured_product_on_sale ? $uplifters_site_builder_blocks_featured_product_badges::label( 'sale', array(), 'percent', $uplifters_site_builder_blocks_featured_product_product ) : '';
			?>
			<li class="uplifters-site-builder-blocks-featured-product__item">
				<?php if ( $uplifters_site_builder_blocks_featured_product_show['image'] ) : ?>
					<div class="uplifters-site-builder-blocks-featured-product__media">
						<a class="uplifters-site-builder-blocks-featured-product__image" href="<?php echo esc_url( $uplifters_site_builder_blocks_featured_product_link ); ?>" tabindex="-1" aria-hidden="true">
							<?php
							// The first spotlight is usually the top of the page; the rest wait.
							$uplifters_site_builder_blocks_featured_product_image_attrs = array(
								'alt'     => $uplifters_site_builder_blocks_featured_product_name,
								'sizes'   => $uplifters_site_builder_blocks_featured_product_sizes,
								'loading' => 0 === $uplifters_site_builder_blocks_featured_product_index ? 'eager' : 'lazy',
							);

							if ( $uplifters_site_builder_blocks_featured_product_image_id ) {
								echo wp_get_attachment_image( $uplifters_site_builder_blocks_featured_product_image_id, 'woocommerce_single', false, $uplifters_site_builder_blocks_featured_product_image_attrs );
							} else {
								echo wp_kses_post( wc_placeholder_img( 'woocommerce_single', $uplifters_site_builder_blocks_featured_product_image_attrs ) );
							}
							?>
						</a>

						<span class="uplifters-site-builder-blocks-featured-product__shade" aria-hidden="true"></span>

						<?php if ( $uplifters_site_builder_blocks_featured_product_badge ) : ?>
							<span class="uplifters-site-builder-blocks-featured-product__badge"><?php echo esc_html( $uplifters_site_builder_blocks_featured_product_badge ); ?></span>
						<?php endif; ?>
					</div>
				<?php endif; ?>

				<div class="uplifters-site-builder-blocks-featured-product__body">
					<?php if ( ! $uplifters_site_builder_blocks_featured_product_show['image'] && $uplifters_site_builder_blocks_featured_product_badge ) : ?>
						<span class="uplifters-site-builder-blocks-featured-product__badge is-inline"><?php echo esc_html( $uplifters_site_builder_blocks_featured_product_badge ); ?></span>
					<?php endif; ?>

					<?php if ( $uplifters_site_builder_blocks_featured_product_show['title'] ) : ?>
						<<?php echo esc_html( $uplifters_site_builder_blocks_featured_product_tag ); ?> class="uplifters-site-builder-blocks-featured-product__title">
							<a href="<?php echo esc_url( $uplifters_site_builder_blocks_featured_product_link ); ?>"><?php echo esc_html( $uplifters_site_builder_blocks_featured_product_name ); ?></a>
						</<?php echo esc_html( $uplifters_site_builder_blocks_featured_product_tag ); ?>>
					<?php endif; ?>

					<?php if ( $uplifters_site_builder_blocks_featured_product_show['rating'] && $uplifters_site_builder_blocks_featured_product_rating > 0 && $uplifters_site_builder_blocks_featured_product_product->get_rating_count() > 0 ) : ?>
						<div class="uplifters-site-builder-blocks-featured-product__rating" role="img" aria-label="<?php echo esc_attr( sprintf( /* translators: %s: average rating. */ __( 'Rated %s out of 5', 'uplifters-site-builder-blocks' ), number_format_i18n( $uplifters_site_builder_blocks_featured_product_rating, 2 ) ) ); ?>">
							<span class="uplifters-site-builder-blocks-featured-product__stars" style="<?php echo esc_attr( '--uplifters-site-builder-blocks-product-rating:' . round( $uplifters_site_builder_blocks_featured_product_rating / 5 * 100, 2 ) . '%' ); ?>"></span>
						</div>
					<?php endif; ?>

					<?php if ( $uplifters_site_builder_blocks_featured_product_show['price'] && '' !== $uplifters_site_builder_blocks_featured_product_product->get_price_html() ) : ?>
						<div class="uplifters-site-builder-blocks-featured-product__price">
							<span class="uplifters-site-builder-blocks-featured-product__amount"><?php echo wp_kses_post( $uplifters_site_builder_blocks_featured_product_product->get_price_html() ); ?></span>

							<?php $uplifters_site_builder_blocks_featured_product_savings = $uplifters_site_builder_blocks_featured_product_prices::savings( $uplifters_site_builder_blocks_featured_product_product ); ?>
							<?php if ( '' !== $uplifters_site_builder_blocks_featured_product_savings ) : ?>
								<span class="uplifters-site-builder-blocks-featured-product__savings"><?php echo esc_html( $uplifters_site_builder_blocks_featured_product_savings ); ?></span>
							<?php endif; ?>
						</div>
					<?php endif; ?>

					<?php if ( $uplifters_site_builder_blocks_featured_product_left > 0 ) : ?>
						<p class="uplifters-site-builder-blocks-featured-product__countdown" data-ends="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_featured_product_end ); ?>">
							<span class="uplifters-site-builder-blocks-featured-product__countdown-label"><?php esc_html_e( 'Sale ends in', 'uplifters-site-builder-blocks' ); ?></span>
							<?php
							$uplifters_site_builder_blocks_featured_product_numbers = array(
								'days'    => (string) floor( $uplifters_site_builder_blocks_featured_product_left / DAY_IN_SECONDS ),
								'hours'   => str_pad( (string) floor( ( $uplifters_site_builder_blocks_featured_product_left % DAY_IN_SECONDS ) / HOUR_IN_SECONDS ), 2, '0', STR_PAD_LEFT ),
								'minutes' => str_pad( (string) floor( ( $uplifters_site_builder_blocks_featured_product_left % HOUR_IN_SECONDS ) / MINUTE_IN_SECONDS ), 2, '0', STR_PAD_LEFT ),
								'seconds' => str_pad( (string) ( $uplifters_site_builder_blocks_featured_product_left % MINUTE_IN_SECONDS ), 2, '0', STR_PAD_LEFT ),
							);
							?>
							<?php foreach ( $uplifters_site_builder_blocks_featured_product_units as $uplifters_site_builder_blocks_featured_product_unit => $uplifters_site_builder_blocks_featured_product_word ) : ?>
								<span class="uplifters-site-builder-blocks-featured-product__unit" aria-hidden="true">
									<span class="uplifters-site-builder-blocks-featured-product__number" data-unit="<?php echo esc_attr( $uplifters_site_builder_blocks_featured_product_unit ); ?>"><?php echo esc_html( $uplifters_site_builder_blocks_featured_product_numbers[ $uplifters_site_builder_blocks_featured_product_unit ] ); ?></span>
									<span class="uplifters-site-builder-blocks-featured-product__unit-label"><?php echo esc_html( $uplifters_site_builder_blocks_featured_product_word ); ?></span>
								</span>
							<?php endforeach; ?>
							<span class="screen-reader-text">
								<?php
								echo esc_html(
									sprintf(
										/* translators: %s: date and time the sale ends. */
										__( 'Sale ends %s', 'uplifters-site-builder-blocks' ),
										wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), (int) $uplifters_site_builder_blocks_featured_product_end )
									)
								);
								?>
							</span>
						</p>
					<?php endif; ?>

					<?php if ( $uplifters_site_builder_blocks_featured_product_show['description'] ) : ?>
						<?php $uplifters_site_builder_blocks_featured_product_excerpt = $uplifters_site_builder_blocks_featured_product_card::excerpt( $uplifters_site_builder_blocks_featured_product_product, $uplifters_site_builder_blocks_featured_product_words ); ?>
						<?php if ( '' !== $uplifters_site_builder_blocks_featured_product_excerpt ) : ?>
							<p class="uplifters-site-builder-blocks-featured-product__description"><?php echo esc_html( $uplifters_site_builder_blocks_featured_product_excerpt ); ?></p>
						<?php endif; ?>
					<?php endif; ?>

					<?php if ( $uplifters_site_builder_blocks_featured_product_show['button'] ) : ?>
						<div class="uplifters-site-builder-blocks-featured-product__actions">
							<?php if ( ! $uplifters_site_builder_blocks_featured_product_product->is_in_stock() ) : ?>
								<p class="uplifters-site-builder-blocks-featured-product__stock"><?php esc_html_e( 'Out of stock', 'uplifters-site-builder-blocks' ); ?></p>
							<?php else : ?>
								<?php echo wp_kses_post( $uplifters_site_builder_blocks_featured_product_card::add_to_cart_button( $uplifters_site_builder_blocks_featured_product_product, $uplifters_site_builder_blocks_featured_product_prefix, $uplifters_site_builder_blocks_featured_product_product->is_type( 'simple' ) ? $uplifters_site_builder_blocks_featured_product_text : '' ) ); ?>
							<?php endif; ?>
						</div>
					<?php endif; ?>
				</div>
			</li>
		<?php endforeach; ?>
	</ul>
</div>
