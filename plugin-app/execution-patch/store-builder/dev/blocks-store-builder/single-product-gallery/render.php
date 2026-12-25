<?php
/**
 * Server-side render callback for the Single Product Gallery block.
 *
 * The product's main image and gallery images: one large image with
 * thumbnails under it, arrows, a hover zoom and a full-screen lightbox with
 * captions. Choosing a variation shows its image and resetting the choice
 * goes back to the main one: the block's Interactivity module (view.js)
 * follows the variation chosen in the Buy Box (the product store,
 * uplifters-site-builder-blocks/product). The lightbox is a <dialog>, opened
 * with showModal(), so the page behind it is out of reach while it is open.
 *
 * Without JavaScript the first image shows, and every thumbnail and the large
 * image link to the full-size file.
 *
 * The product is the one the block is placed with (ProductContext). The
 * CSS is keyed by the attributes and attached once (ProductBlocksStyle).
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

$uplifters_site_builder_blocks_single_product_gallery_product = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductContext::product( $block );

if ( ! $uplifters_site_builder_blocks_single_product_gallery_product ) {
	return;
}

// A variation shows its parent's gallery, starting from its own image.
$uplifters_site_builder_blocks_single_product_gallery_owner = $uplifters_site_builder_blocks_single_product_gallery_product->is_type( 'variation' )
	? wc_get_product( $uplifters_site_builder_blocks_single_product_gallery_product->get_parent_id() )
	: $uplifters_site_builder_blocks_single_product_gallery_product;

if ( ! $uplifters_site_builder_blocks_single_product_gallery_owner instanceof WC_Product ) {
	return;
}

$uplifters_site_builder_blocks_single_product_gallery_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_single_product_gallery_prefix = 'uplifters-site-builder-blocks-single-product-gallery';
$uplifters_site_builder_blocks_single_product_gallery_name   = $uplifters_site_builder_blocks_single_product_gallery_owner->get_name();

$uplifters_site_builder_blocks_single_product_gallery_ids = array_values(
	array_unique(
		array_filter(
			array_map(
				'absint',
				array_merge(
					array( $uplifters_site_builder_blocks_single_product_gallery_product->get_image_id() ),
					$uplifters_site_builder_blocks_single_product_gallery_owner->get_gallery_image_ids()
				)
			)
		)
	)
);

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_single_product_gallery_args = (array) apply_filters(
	'uplifters_site_builder_blocks_single_product_gallery_render_args',
	array(
		'image_ids' => $uplifters_site_builder_blocks_single_product_gallery_ids,
		'lightbox'  => ! isset( $attributes['lightbox'] ) || (bool) $attributes['lightbox'],
		'zoom'      => 'off' !== ( $attributes['zoom'] ?? 'hover' ),
		'arrows'    => $uplifters_site_builder_blocks_single_product_gallery_util::choice( $attributes['arrowStyle'] ?? 'circle', array( 'circle', 'square', 'plain' ), 'circle' ),
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_single_product_gallery_ids      = array_values( array_filter( array_map( 'absint', (array) ( $uplifters_site_builder_blocks_single_product_gallery_args['image_ids'] ?? array() ) ) ) );
$uplifters_site_builder_blocks_single_product_gallery_lightbox = ! empty( $uplifters_site_builder_blocks_single_product_gallery_args['lightbox'] );
$uplifters_site_builder_blocks_single_product_gallery_zoom     = ! empty( $uplifters_site_builder_blocks_single_product_gallery_args['zoom'] );
$uplifters_site_builder_blocks_single_product_gallery_arrows   = (string) ( $uplifters_site_builder_blocks_single_product_gallery_args['arrows'] ?? 'circle' );

/*
 * The images: large (with srcset), thumbnail and full-size for each.
 */
$uplifters_site_builder_blocks_single_product_gallery_images = array();

foreach ( $uplifters_site_builder_blocks_single_product_gallery_ids as $uplifters_site_builder_blocks_single_product_gallery_id ) {
	$uplifters_site_builder_blocks_single_product_gallery_full = wp_get_attachment_image_src( $uplifters_site_builder_blocks_single_product_gallery_id, 'full' );

	if ( ! $uplifters_site_builder_blocks_single_product_gallery_full ) {
		continue;
	}

	$uplifters_site_builder_blocks_single_product_gallery_index = count( $uplifters_site_builder_blocks_single_product_gallery_images );
	$uplifters_site_builder_blocks_single_product_gallery_alt   = trim( (string) get_post_meta( $uplifters_site_builder_blocks_single_product_gallery_id, '_wp_attachment_image_alt', true ) );
	$uplifters_site_builder_blocks_single_product_gallery_alt   = '' !== $uplifters_site_builder_blocks_single_product_gallery_alt ? $uplifters_site_builder_blocks_single_product_gallery_alt : $uplifters_site_builder_blocks_single_product_gallery_name;

	$uplifters_site_builder_blocks_single_product_gallery_main_attrs = array(
		'class' => $uplifters_site_builder_blocks_single_product_gallery_prefix . '__image',
		'alt'   => $uplifters_site_builder_blocks_single_product_gallery_alt,
		'sizes' => '(max-width: 767px) 100vw, 50vw',
	);

	// The first image is the page's main picture: loaded at once, first. The
	// rest wait until shown.
	if ( 0 === $uplifters_site_builder_blocks_single_product_gallery_index ) {
		$uplifters_site_builder_blocks_single_product_gallery_main_attrs['loading']       = 'eager';
		$uplifters_site_builder_blocks_single_product_gallery_main_attrs['fetchpriority'] = 'high';
	} else {
		$uplifters_site_builder_blocks_single_product_gallery_main_attrs['loading'] = 'lazy';
	}

	$uplifters_site_builder_blocks_single_product_gallery_large = wp_get_attachment_image_src( $uplifters_site_builder_blocks_single_product_gallery_id, 'woocommerce_single' );

	$uplifters_site_builder_blocks_single_product_gallery_images[] = array(
		'id'      => $uplifters_site_builder_blocks_single_product_gallery_id,
		'alt'     => $uplifters_site_builder_blocks_single_product_gallery_alt,
		'caption' => trim( wp_strip_all_tags( (string) wp_get_attachment_caption( $uplifters_site_builder_blocks_single_product_gallery_id ) ) ),
		'full'    => $uplifters_site_builder_blocks_single_product_gallery_full[0],
		'src'     => $uplifters_site_builder_blocks_single_product_gallery_large ? $uplifters_site_builder_blocks_single_product_gallery_large[0] : $uplifters_site_builder_blocks_single_product_gallery_full[0],
		'srcset'  => (string) wp_get_attachment_image_srcset( $uplifters_site_builder_blocks_single_product_gallery_id, 'woocommerce_single' ),
		'main'    => wp_get_attachment_image( $uplifters_site_builder_blocks_single_product_gallery_id, 'woocommerce_single', false, $uplifters_site_builder_blocks_single_product_gallery_main_attrs ),
		'thumb'   => wp_get_attachment_image(
			$uplifters_site_builder_blocks_single_product_gallery_id,
			'woocommerce_gallery_thumbnail',
			false,
			array(
				'alt'     => '',
				'loading' => 'lazy',
			)
		),
	);
}

// No image at all: WooCommerce's placeholder, alone.
if ( ! $uplifters_site_builder_blocks_single_product_gallery_images ) {
	$uplifters_site_builder_blocks_single_product_gallery_src = wc_placeholder_img_src( 'woocommerce_single' );

	$uplifters_site_builder_blocks_single_product_gallery_images[] = array(
		'id'      => 0,
		'alt'     => $uplifters_site_builder_blocks_single_product_gallery_name,
		'caption' => '',
		'full'    => $uplifters_site_builder_blocks_single_product_gallery_src,
		'src'     => $uplifters_site_builder_blocks_single_product_gallery_src,
		'srcset'  => '',
		'main'    => '<img class="' . esc_attr( $uplifters_site_builder_blocks_single_product_gallery_prefix . '__image' ) . '" src="' . esc_url( $uplifters_site_builder_blocks_single_product_gallery_src ) . '" alt="' . esc_attr( $uplifters_site_builder_blocks_single_product_gallery_name ) . '">',
		'thumb'   => '',
	);
}

$uplifters_site_builder_blocks_single_product_gallery_count = count( $uplifters_site_builder_blocks_single_product_gallery_images );
$uplifters_site_builder_blocks_single_product_gallery_many  = $uplifters_site_builder_blocks_single_product_gallery_count > 1;

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_single_product_gallery_values   = array();
$uplifters_site_builder_blocks_single_product_gallery_previous = array(
	'visible'  => 5,
	'ratio'    => '1/1',
	'size'     => 80,
	'gap'      => 10,
	'radius'   => 8,
	'active'   => '#111827',
	'arrow_bg' => '#ffffff',
	'arrow'    => '#111827',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_single_product_gallery_device ) {
	$uplifters_site_builder_blocks_single_product_gallery_fallback = $uplifters_site_builder_blocks_single_product_gallery_previous;

	$uplifters_site_builder_blocks_single_product_gallery_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_single_product_gallery_util, $uplifters_site_builder_blocks_single_product_gallery_device, $uplifters_site_builder_blocks_single_product_gallery_fallback ) {
		return $uplifters_site_builder_blocks_single_product_gallery_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_single_product_gallery_device, $uplifters_site_builder_blocks_single_product_gallery_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_single_product_gallery_number = static function ( string $attribute_name, string $key, int $minimum, int $maximum ) use ( $uplifters_site_builder_blocks_single_product_gallery_get, $uplifters_site_builder_blocks_single_product_gallery_util, $uplifters_site_builder_blocks_single_product_gallery_fallback ): int {
		return $uplifters_site_builder_blocks_single_product_gallery_util::number( $uplifters_site_builder_blocks_single_product_gallery_get( $attribute_name, $key ), $uplifters_site_builder_blocks_single_product_gallery_fallback[ $key ], $minimum, $maximum );
	};

	$uplifters_site_builder_blocks_single_product_gallery_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_single_product_gallery_get, $uplifters_site_builder_blocks_single_product_gallery_util, $uplifters_site_builder_blocks_single_product_gallery_fallback ): string {
		return $uplifters_site_builder_blocks_single_product_gallery_util::color( $uplifters_site_builder_blocks_single_product_gallery_get( $attribute_name, $key ), $uplifters_site_builder_blocks_single_product_gallery_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_single_product_gallery_values[ $uplifters_site_builder_blocks_single_product_gallery_device ] = array(
		'visible'  => $uplifters_site_builder_blocks_single_product_gallery_number( 'thumbsVisible', 'visible', 2, 10 ),
		'ratio'    => $uplifters_site_builder_blocks_single_product_gallery_util::choice( $uplifters_site_builder_blocks_single_product_gallery_get( 'imageRatio', 'ratio' ), $uplifters_site_builder_blocks_single_product_gallery_util::RATIOS, $uplifters_site_builder_blocks_single_product_gallery_fallback['ratio'] ),
		'size'     => $uplifters_site_builder_blocks_single_product_gallery_number( 'thumbSize', 'size', 40, 160 ),
		'gap'      => $uplifters_site_builder_blocks_single_product_gallery_number( 'thumbGap', 'gap', 0, 40 ),
		'radius'   => $uplifters_site_builder_blocks_single_product_gallery_number( 'thumbRadius', 'radius', 0, 40 ),
		'active'   => $uplifters_site_builder_blocks_single_product_gallery_color( 'activeBorderColor', 'active' ),
		'arrow_bg' => $uplifters_site_builder_blocks_single_product_gallery_color( 'arrowBgColor', 'arrow_bg' ),
		'arrow'    => $uplifters_site_builder_blocks_single_product_gallery_color( 'arrowColor', 'arrow' ),
	);

	$uplifters_site_builder_blocks_single_product_gallery_previous = $uplifters_site_builder_blocks_single_product_gallery_values[ $uplifters_site_builder_blocks_single_product_gallery_device ];
}

/*
 * CSS, keyed by the attributes.
 */
$uplifters_site_builder_blocks_single_product_gallery_style_attributes = $attributes;
unset( $uplifters_site_builder_blocks_single_product_gallery_style_attributes['preview'] );

$uplifters_site_builder_blocks_single_product_gallery_class = $uplifters_site_builder_blocks_single_product_gallery_prefix . '-' . substr( md5( (string) wp_json_encode( $uplifters_site_builder_blocks_single_product_gallery_style_attributes ) ), 0, 10 );
$uplifters_site_builder_blocks_single_product_gallery_s     = '.' . $uplifters_site_builder_blocks_single_product_gallery_class;
$uplifters_site_builder_blocks_single_product_gallery_p     = $uplifters_site_builder_blocks_single_product_gallery_s . ' .' . $uplifters_site_builder_blocks_single_product_gallery_prefix . '__';
$uplifters_site_builder_blocks_single_product_gallery_lb    = '.' . $uplifters_site_builder_blocks_single_product_gallery_prefix . '__';

$uplifters_site_builder_blocks_single_product_gallery_css  = $uplifters_site_builder_blocks_single_product_gallery_s . ',' . $uplifters_site_builder_blocks_single_product_gallery_s . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_s . '{display:flex;flex-direction:column;gap:12px;min-width:0;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_p . 'stage{position:relative;overflow:hidden;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_p . 'slides{margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_p . 'slide{margin:0;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_p . 'slide[hidden]{display:none;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_p . 'frame{display:block;overflow:hidden;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_p . 'image{display:block;width:100%;object-fit:cover;transition:transform .2s ease;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= 'a' . $uplifters_site_builder_blocks_single_product_gallery_p . 'frame{cursor:zoom-in;}';

if ( $uplifters_site_builder_blocks_single_product_gallery_zoom ) {
	// Hover zoom with a mouse only: the image grows where the pointer is
	// (view.js sets the origin). Touch screens zoom in the lightbox instead.
	$uplifters_site_builder_blocks_single_product_gallery_css .= '@media(hover:hover) and (pointer:fine){' . $uplifters_site_builder_blocks_single_product_gallery_p . 'frame:hover .' . $uplifters_site_builder_blocks_single_product_gallery_prefix . '__image{transform:scale(2);transform-origin:var(--uplifters-site-builder-blocks-zoom-x,50%) var(--uplifters-site-builder-blocks-zoom-y,50%);}}';
}

$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_p . 'arrow{position:absolute;top:50%;z-index:2;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;margin:0;padding:0;border:0;transform:translateY(-50%);cursor:pointer;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_p . 'arrow.is-prev{left:12px;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_p . 'arrow.is-next{right:12px;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_p . 'arrow svg{display:block;width:16px;height:16px;fill:currentColor;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_p . 'arrow:focus-visible,' . $uplifters_site_builder_blocks_single_product_gallery_p . 'thumb:focus-visible{outline:2px solid currentColor;outline-offset:2px;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_s . '.is-arrow-circle .' . $uplifters_site_builder_blocks_single_product_gallery_prefix . '__arrow{border-radius:50%;box-shadow:0 1px 4px rgba(0,0,0,.15);}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_s . '.is-arrow-square .' . $uplifters_site_builder_blocks_single_product_gallery_prefix . '__arrow{border-radius:6px;box-shadow:0 1px 4px rgba(0,0,0,.15);}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_s . '.is-arrow-plain .' . $uplifters_site_builder_blocks_single_product_gallery_prefix . '__arrow{background:none !important;}';

$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_p . 'thumbs{display:flex;margin:0;padding:0 0 2px;overflow-x:auto;list-style:none;scrollbar-width:thin;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_p . 'thumbs>li{flex:0 0 auto;margin:0;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_p . 'thumb{display:block;aspect-ratio:1/1;overflow:hidden;border:2px solid transparent;opacity:.75;transition:opacity .2s ease,border-color .2s ease;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_p . 'thumb:hover,' . $uplifters_site_builder_blocks_single_product_gallery_p . 'thumb.is-active{opacity:1;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_p . 'thumb img{display:block;width:100%;height:100%;object-fit:cover;}';

// The lightbox is a top-layer <dialog>, so its rules do not need the block's class.
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_lb . 'lightbox{width:100vw;max-width:none;height:100vh;max-height:none;margin:0;padding:0;border:0;background:rgba(17,24,39,.94);color:#fff;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_lb . 'lightbox::backdrop{background:rgba(17,24,39,.94);}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_lb . 'lightbox[open]{display:flex;flex-direction:column;align-items:center;justify-content:center;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_lb . 'figure{display:flex;flex-direction:column;align-items:center;gap:12px;margin:0;padding:56px 72px;max-width:100%;max-height:100%;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_lb . 'full{display:block;max-width:100%;max-height:calc(100vh - 160px);object-fit:contain;touch-action:pan-x pan-y pinch-zoom;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_lb . 'caption{margin:0;font-size:14px;line-height:1.5;text-align:center;opacity:.85;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_lb . 'caption[hidden]{display:none;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_lb . 'counter{position:absolute;top:18px;left:20px;margin:0;font-size:14px;opacity:.8;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_lb . 'control{position:absolute;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;margin:0;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.12);color:#fff;cursor:pointer;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_lb . 'control:hover{background:rgba(255,255,255,.22);}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_lb . 'control:focus-visible{outline:2px solid #fff;outline-offset:2px;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_lb . 'control svg{display:block;width:18px;height:18px;fill:currentColor;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_lb . 'control.is-close{top:12px;right:12px;}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_lb . 'control.is-prev{top:50%;left:12px;transform:translateY(-50%);}';
$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_lb . 'control.is-next{top:50%;right:12px;transform:translateY(-50%);}';
$uplifters_site_builder_blocks_single_product_gallery_css .= '@media(max-width:767px){' . $uplifters_site_builder_blocks_single_product_gallery_lb . 'figure{padding:56px 12px 72px;}' . $uplifters_site_builder_blocks_single_product_gallery_lb . 'control.is-prev,' . $uplifters_site_builder_blocks_single_product_gallery_lb . 'control.is-next{top:auto;bottom:16px;transform:none;}' . $uplifters_site_builder_blocks_single_product_gallery_lb . 'control.is-prev{left:calc(50% - 56px);}' . $uplifters_site_builder_blocks_single_product_gallery_lb . 'control.is-next{right:calc(50% - 56px);}}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_single_product_gallery_device => $uplifters_site_builder_blocks_single_product_gallery_media ) {
	$uplifters_site_builder_blocks_single_product_gallery_v = $uplifters_site_builder_blocks_single_product_gallery_values[ $uplifters_site_builder_blocks_single_product_gallery_device ];

	$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_media;
	$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_p . 'frame{aspect-ratio:' . str_replace( '/', ' / ', $uplifters_site_builder_blocks_single_product_gallery_v['ratio'] ) . ';}';
	$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_p . 'image{height:' . ( 'auto' === $uplifters_site_builder_blocks_single_product_gallery_v['ratio'] ? 'auto' : '100%' ) . ';}';
	// As many thumbnails as set fit across; more scroll sideways.
	$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_p . 'thumbs{gap:' . $uplifters_site_builder_blocks_single_product_gallery_v['gap'] . 'px;max-width:' . ( $uplifters_site_builder_blocks_single_product_gallery_v['visible'] * $uplifters_site_builder_blocks_single_product_gallery_v['size'] + ( $uplifters_site_builder_blocks_single_product_gallery_v['visible'] - 1 ) * $uplifters_site_builder_blocks_single_product_gallery_v['gap'] ) . 'px;}';
	$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_p . 'thumbs>li{width:' . $uplifters_site_builder_blocks_single_product_gallery_v['size'] . 'px;}';
	$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_p . 'thumb{border-radius:' . $uplifters_site_builder_blocks_single_product_gallery_v['radius'] . 'px;}';
	$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_p . 'thumb.is-active{border-color:' . $uplifters_site_builder_blocks_single_product_gallery_v['active'] . ';}';
	$uplifters_site_builder_blocks_single_product_gallery_css .= $uplifters_site_builder_blocks_single_product_gallery_p . 'arrow{background-color:' . $uplifters_site_builder_blocks_single_product_gallery_v['arrow_bg'] . ';color:' . $uplifters_site_builder_blocks_single_product_gallery_v['arrow'] . ';}';
	$uplifters_site_builder_blocks_single_product_gallery_css .= '' !== $uplifters_site_builder_blocks_single_product_gallery_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductBlocksStyle::enqueue_once(
	$block,
	$uplifters_site_builder_blocks_single_product_gallery_class,
	$uplifters_site_builder_blocks_single_product_gallery_css
);

/*
 * What view.js needs: every image's large and full-size files, alt text and
 * caption, so the lightbox and a variation's image show without a request.
 */
$uplifters_site_builder_blocks_single_product_gallery_data = array_map(
	static function ( array $image ): array {
		return array(
			'id'      => $image['id'],
			'src'     => $image['src'],
			'srcset'  => $image['srcset'],
			'full'    => $image['full'],
			'alt'     => $image['alt'],
			'caption' => $image['caption'],
		);
	},
	$uplifters_site_builder_blocks_single_product_gallery_images
);

$uplifters_site_builder_blocks_single_product_gallery_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class'               => $uplifters_site_builder_blocks_single_product_gallery_prefix . ' ' . $uplifters_site_builder_blocks_single_product_gallery_class . ' is-arrow-' . $uplifters_site_builder_blocks_single_product_gallery_arrows,
		'data-wp-interactive' => 'uplifters-site-builder-blocks/single-product-gallery',
		'data-wp-context'     => (string) wp_json_encode( array( 'productId' => $uplifters_site_builder_blocks_single_product_gallery_owner->get_id() ) ),
		'data-wp-init'        => 'callbacks.start',
		'data-wp-watch'       => 'callbacks.follow',
		'data-images'         => (string) wp_json_encode( $uplifters_site_builder_blocks_single_product_gallery_data ),
	)
);

\UpliftersSiteBuilderBlocks\Modules\StoreBuilder\StoreEnhance\FrontModules::seed_product( $uplifters_site_builder_blocks_single_product_gallery_owner );

// The hover zoom follows a mouse pointer over the large image.
$uplifters_site_builder_blocks_single_product_gallery_zoom_on = $uplifters_site_builder_blocks_single_product_gallery_zoom ? ' data-wp-on--mousemove="actions.zoom"' : '';

// Bootstrap Icons (MIT): chevrons and a cross.
$uplifters_site_builder_blocks_single_product_gallery_icons = array(
	'prev'  => '<svg viewBox="0 0 16 16" focusable="false" aria-hidden="true"><path fill-rule="evenodd" d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0"></path></svg>',
	'next'  => '<svg viewBox="0 0 16 16" focusable="false" aria-hidden="true"><path fill-rule="evenodd" d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708"></path></svg>',
	'close' => '<svg viewBox="0 0 16 16" focusable="false" aria-hidden="true"><path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z"></path></svg>',
);
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_single_product_gallery_wrapper_attributes, array() );
	?>
>
	<div class="uplifters-site-builder-blocks-single-product-gallery__stage">
		<ul class="uplifters-site-builder-blocks-single-product-gallery__slides">
			<?php foreach ( $uplifters_site_builder_blocks_single_product_gallery_images as $uplifters_site_builder_blocks_single_product_gallery_index => $uplifters_site_builder_blocks_single_product_gallery_image ) : ?>
				<li
					class="uplifters-site-builder-blocks-single-product-gallery__slide"
					data-index="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_single_product_gallery_index ); ?>"
					<?php echo 0 === $uplifters_site_builder_blocks_single_product_gallery_index ? '' : 'hidden'; ?>
				>
					<?php if ( $uplifters_site_builder_blocks_single_product_gallery_lightbox ) : ?>
						<a
							class="uplifters-site-builder-blocks-single-product-gallery__frame"
							href="<?php echo esc_url( $uplifters_site_builder_blocks_single_product_gallery_image['full'] ); ?>"
							aria-label="<?php echo esc_attr( sprintf( /* translators: 1: image number, 2: number of images. */ __( 'Open image %1$d of %2$d full screen', 'uplifters-site-builder-blocks' ), $uplifters_site_builder_blocks_single_product_gallery_index + 1, $uplifters_site_builder_blocks_single_product_gallery_count ) ); ?>"
							data-wp-on--click="actions.open"
							<?php echo $uplifters_site_builder_blocks_single_product_gallery_zoom_on; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed markup. ?>
						>
					<?php else : ?>
						<div class="uplifters-site-builder-blocks-single-product-gallery__frame"<?php echo $uplifters_site_builder_blocks_single_product_gallery_zoom_on; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed markup. ?>>
					<?php endif; ?>
						<?php echo $uplifters_site_builder_blocks_single_product_gallery_image['main']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image() output. ?>
					<?php echo $uplifters_site_builder_blocks_single_product_gallery_lightbox ? '</a>' : '</div>'; ?>
				</li>
			<?php endforeach; ?>
		</ul>

		<?php if ( $uplifters_site_builder_blocks_single_product_gallery_many ) : ?>
			<button type="button" class="uplifters-site-builder-blocks-single-product-gallery__arrow is-prev" data-step="-1" data-wp-on--click="actions.step" aria-label="<?php esc_attr_e( 'Previous image', 'uplifters-site-builder-blocks' ); ?>"><?php echo $uplifters_site_builder_blocks_single_product_gallery_icons['prev']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed markup. ?></button>
			<button type="button" class="uplifters-site-builder-blocks-single-product-gallery__arrow is-next" data-step="1" data-wp-on--click="actions.step" aria-label="<?php esc_attr_e( 'Next image', 'uplifters-site-builder-blocks' ); ?>"><?php echo $uplifters_site_builder_blocks_single_product_gallery_icons['next']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed markup. ?></button>
		<?php endif; ?>
	</div>

	<?php if ( $uplifters_site_builder_blocks_single_product_gallery_many ) : ?>
		<ul class="uplifters-site-builder-blocks-single-product-gallery__thumbs">
			<?php foreach ( $uplifters_site_builder_blocks_single_product_gallery_images as $uplifters_site_builder_blocks_single_product_gallery_index => $uplifters_site_builder_blocks_single_product_gallery_image ) : ?>
				<li>
					<a
						class="uplifters-site-builder-blocks-single-product-gallery__thumb<?php echo 0 === $uplifters_site_builder_blocks_single_product_gallery_index ? ' is-active' : ''; ?>"
						href="<?php echo esc_url( $uplifters_site_builder_blocks_single_product_gallery_image['full'] ); ?>"
						data-index="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_single_product_gallery_index ); ?>"
						data-wp-on--click="actions.select"
						aria-current="<?php echo 0 === $uplifters_site_builder_blocks_single_product_gallery_index ? 'true' : 'false'; ?>"
						aria-label="<?php echo esc_attr( sprintf( /* translators: 1: image number, 2: number of images. */ __( 'Show image %1$d of %2$d', 'uplifters-site-builder-blocks' ), $uplifters_site_builder_blocks_single_product_gallery_index + 1, $uplifters_site_builder_blocks_single_product_gallery_count ) ); ?>"
					><?php echo $uplifters_site_builder_blocks_single_product_gallery_image['thumb']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image() output. ?></a>
				</li>
			<?php endforeach; ?>
		</ul>
	<?php endif; ?>

	<?php if ( $uplifters_site_builder_blocks_single_product_gallery_lightbox ) : ?>
		<dialog
			class="uplifters-site-builder-blocks-single-product-gallery__lightbox"
			aria-label="<?php echo esc_attr( sprintf( /* translators: %s: product name. */ __( '%s images', 'uplifters-site-builder-blocks' ), $uplifters_site_builder_blocks_single_product_gallery_name ) ); ?>"
			data-wp-on--close="actions.closed"
			data-wp-on--click="actions.lightboxClick"
			data-wp-on--keydown="actions.lightboxKey"
		>
			<?php if ( $uplifters_site_builder_blocks_single_product_gallery_many ) : ?>
				<p class="uplifters-site-builder-blocks-single-product-gallery__counter" aria-live="polite"></p>
			<?php endif; ?>

			<figure class="uplifters-site-builder-blocks-single-product-gallery__figure">
				<img class="uplifters-site-builder-blocks-single-product-gallery__full" alt="">
				<figcaption class="uplifters-site-builder-blocks-single-product-gallery__caption" hidden></figcaption>
			</figure>

			<button type="button" class="uplifters-site-builder-blocks-single-product-gallery__control is-close" data-close aria-label="<?php esc_attr_e( 'Close', 'uplifters-site-builder-blocks' ); ?>"><?php echo $uplifters_site_builder_blocks_single_product_gallery_icons['close']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed markup. ?></button>

			<?php if ( $uplifters_site_builder_blocks_single_product_gallery_many ) : ?>
				<button type="button" class="uplifters-site-builder-blocks-single-product-gallery__control is-prev" data-step="-1" data-wp-on--click="actions.step" aria-label="<?php esc_attr_e( 'Previous image', 'uplifters-site-builder-blocks' ); ?>"><?php echo $uplifters_site_builder_blocks_single_product_gallery_icons['prev']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed markup. ?></button>
				<button type="button" class="uplifters-site-builder-blocks-single-product-gallery__control is-next" data-step="1" data-wp-on--click="actions.step" aria-label="<?php esc_attr_e( 'Next image', 'uplifters-site-builder-blocks' ); ?>"><?php echo $uplifters_site_builder_blocks_single_product_gallery_icons['next']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed markup. ?></button>
			<?php endif; ?>
		</dialog>
	<?php endif; ?>
</div>
