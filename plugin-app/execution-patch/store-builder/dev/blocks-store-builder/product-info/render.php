<?php
/**
 * Server-side render callback for the Product Info block.
 *
 * One block for the product's title, price, rating, short description, SKU
 * and stock status, each part on or off and in the order set:
 * - title: the product's name, the page's main heading (h1) on its own
 *   product page and an h2 anywhere else, so a product page built only
 *   from the plugin's blocks still has its heading;
 * - price: WooCommerce's own price HTML (currency, decimals, tax display),
 *   the sale price highlighted and the regular price struck through and
 *   muted, with an optional saving ("Save 20%");
 * - rating: stars only, stars and count, or large stars, linked to the
 *   reviews, with a text alternative ("Rated 4.5 out of 5"); nothing before
 *   the first review;
 * - short description: in full, or clamped to a number of lines with a
 *   "Read more" button that opens the rest (the clamp only applies while
 *   scripts run, so nothing is ever hidden without them);
 * - SKU, plain or as a badge;
 * - stock status, WooCommerce's stock line.
 * A variable product's price and stock follow the variation chosen in Buy
 * Box (the product store, uplifters-site-builder-blocks/product): every
 * variation's text is in data-states (ProductPrices) and the block's
 * Interactivity module (view.js) swaps it in.
 *
 * The product is the one the block is placed with (ProductContext): the
 * single product template, or a product card. The CSS is keyed by the style
 * attributes and attached once (ProductBlocksStyle).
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

$uplifters_site_builder_blocks_product_info_product = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductContext::product( $block );

if ( ! $uplifters_site_builder_blocks_product_info_product ) {
	return;
}

$uplifters_site_builder_blocks_product_info_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_product_info_prices = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductPrices::class;
$uplifters_site_builder_blocks_product_info_prefix = 'uplifters-site-builder-blocks-product-info';
$uplifters_site_builder_blocks_product_info_owner  = $uplifters_site_builder_blocks_product_info_product->is_type( 'variation' ) ? wc_get_product( $uplifters_site_builder_blocks_product_info_product->get_parent_id() ) : $uplifters_site_builder_blocks_product_info_product;
$uplifters_site_builder_blocks_product_info_owner  = $uplifters_site_builder_blocks_product_info_owner instanceof WC_Product ? $uplifters_site_builder_blocks_product_info_owner : $uplifters_site_builder_blocks_product_info_product;

/*
 * Settings: the parts in the order set (a part the setting does not list
 * keeps its place at the end, shown; the title, which came later, goes
 * first and stays hidden, so a block set up before it never shows a second
 * title).
 */
$uplifters_site_builder_blocks_product_info_keys  = array( 'title', 'price', 'rating', 'description', 'sku', 'stock' );
$uplifters_site_builder_blocks_product_info_parts = array();

foreach ( (array) ( $attributes['parts'] ?? array() ) as $uplifters_site_builder_blocks_product_info_row ) {
	$uplifters_site_builder_blocks_product_info_key = is_array( $uplifters_site_builder_blocks_product_info_row ) ? sanitize_key( (string) ( $uplifters_site_builder_blocks_product_info_row['key'] ?? '' ) ) : '';

	if ( in_array( $uplifters_site_builder_blocks_product_info_key, $uplifters_site_builder_blocks_product_info_keys, true ) && ! isset( $uplifters_site_builder_blocks_product_info_parts[ $uplifters_site_builder_blocks_product_info_key ] ) ) {
		$uplifters_site_builder_blocks_product_info_parts[ $uplifters_site_builder_blocks_product_info_key ] = ! isset( $uplifters_site_builder_blocks_product_info_row['show'] ) || (bool) $uplifters_site_builder_blocks_product_info_row['show'];
	}
}

if ( ! isset( $uplifters_site_builder_blocks_product_info_parts['title'] ) ) {
	$uplifters_site_builder_blocks_product_info_parts = array( 'title' => false ) + $uplifters_site_builder_blocks_product_info_parts;
}

foreach ( $uplifters_site_builder_blocks_product_info_keys as $uplifters_site_builder_blocks_product_info_key ) {
	if ( ! isset( $uplifters_site_builder_blocks_product_info_parts[ $uplifters_site_builder_blocks_product_info_key ] ) ) {
		$uplifters_site_builder_blocks_product_info_parts[ $uplifters_site_builder_blocks_product_info_key ] = true;
	}
}

$uplifters_site_builder_blocks_product_info_savings = ! empty( $attributes['showSavings'] );
$uplifters_site_builder_blocks_product_info_rating  = $uplifters_site_builder_blocks_product_info_util::choice( $attributes['ratingStyle'] ?? 'stars-count', array( 'stars', 'stars-count', 'large' ), 'stars-count' );
$uplifters_site_builder_blocks_product_info_clamp   = max( 0, min( 20, (int) ( $attributes['clampLines'] ?? 0 ) ) );
$uplifters_site_builder_blocks_product_info_badge   = 'badge' === ( $attributes['skuStyle'] ?? 'plain' );
$uplifters_site_builder_blocks_product_info_states  = $uplifters_site_builder_blocks_product_info_prices::states( $uplifters_site_builder_blocks_product_info_product );
$uplifters_site_builder_blocks_product_info_base    = $uplifters_site_builder_blocks_product_info_states['0'];
$uplifters_site_builder_blocks_product_info_follows = count( $uplifters_site_builder_blocks_product_info_states ) > 1;

/*
 * Each part's markup; a part with nothing to show is left out.
 */
$uplifters_site_builder_blocks_product_info_html = array();

if ( $uplifters_site_builder_blocks_product_info_parts['title'] ) {
	// The page's main heading on the product's own page.
	$uplifters_site_builder_blocks_product_info_heading = is_singular( 'product' ) && get_queried_object_id() === $uplifters_site_builder_blocks_product_info_owner->get_id() ? 'h1' : 'h2';

	$uplifters_site_builder_blocks_product_info_html['title'] = '<' . $uplifters_site_builder_blocks_product_info_heading . ' class="' . $uplifters_site_builder_blocks_product_info_prefix . '__title">' . esc_html( $uplifters_site_builder_blocks_product_info_owner->get_name() ) . '</' . $uplifters_site_builder_blocks_product_info_heading . '>';
}

if ( $uplifters_site_builder_blocks_product_info_parts['price'] ) {
	$uplifters_site_builder_blocks_product_info_price_html = (string) $uplifters_site_builder_blocks_product_info_product->get_price_html();

	if ( '' !== trim( wp_strip_all_tags( $uplifters_site_builder_blocks_product_info_price_html ) ) ) {
		$uplifters_site_builder_blocks_product_info_part = '<span class="' . $uplifters_site_builder_blocks_product_info_prefix . '__price-base">' . wp_kses_post( $uplifters_site_builder_blocks_product_info_price_html ) . '</span>';

		if ( $uplifters_site_builder_blocks_product_info_follows ) {
			// The chosen variation's price, as text; view.js fills it.
			$uplifters_site_builder_blocks_product_info_part .= '<span class="' . $uplifters_site_builder_blocks_product_info_prefix . '__price-variation price" hidden>';
			$uplifters_site_builder_blocks_product_info_part .= '<del class="' . $uplifters_site_builder_blocks_product_info_prefix . '__price-regular" aria-hidden="true" hidden></del> ';
			$uplifters_site_builder_blocks_product_info_part .= '<span class="' . $uplifters_site_builder_blocks_product_info_prefix . '__price-sr screen-reader-text" hidden>' . esc_html__( 'Original price:', 'uplifters-site-builder-blocks' ) . ' <span class="' . $uplifters_site_builder_blocks_product_info_prefix . '__price-sr-regular"></span>. ' . esc_html__( 'Current price:', 'uplifters-site-builder-blocks' ) . '</span>';
			$uplifters_site_builder_blocks_product_info_part .= '<ins class="' . $uplifters_site_builder_blocks_product_info_prefix . '__price-current"></ins>';
			$uplifters_site_builder_blocks_product_info_part .= '</span>';
		}

		if ( $uplifters_site_builder_blocks_product_info_savings ) {
			$uplifters_site_builder_blocks_product_info_part .= '<span class="' . $uplifters_site_builder_blocks_product_info_prefix . '__savings"' . ( '' === $uplifters_site_builder_blocks_product_info_base['savings'] ? ' hidden' : '' ) . '>' . esc_html( $uplifters_site_builder_blocks_product_info_base['savings'] ) . '</span>';
		}

		$uplifters_site_builder_blocks_product_info_html['price'] = '<div class="' . $uplifters_site_builder_blocks_product_info_prefix . '__price">' . $uplifters_site_builder_blocks_product_info_part . '</div>';
	}
}

if ( $uplifters_site_builder_blocks_product_info_parts['rating'] && wc_review_ratings_enabled() ) {
	$uplifters_site_builder_blocks_product_info_count   = (int) $uplifters_site_builder_blocks_product_info_owner->get_review_count();
	$uplifters_site_builder_blocks_product_info_average = (float) $uplifters_site_builder_blocks_product_info_owner->get_average_rating();

	if ( $uplifters_site_builder_blocks_product_info_count > 0 && $uplifters_site_builder_blocks_product_info_average > 0 ) {
		$uplifters_site_builder_blocks_product_info_label = sprintf(
			/* translators: %s: average rating, e.g. 4.5. */
			__( 'Rated %s out of 5', 'uplifters-site-builder-blocks' ),
			number_format_i18n( $uplifters_site_builder_blocks_product_info_average, 1 )
		);

		$uplifters_site_builder_blocks_product_info_part  = '<span class="' . $uplifters_site_builder_blocks_product_info_prefix . '__stars" role="img" aria-label="' . esc_attr( $uplifters_site_builder_blocks_product_info_label ) . '">';
		$uplifters_site_builder_blocks_product_info_part .= '<span class="' . $uplifters_site_builder_blocks_product_info_prefix . '__stars-fill" style="width:' . esc_attr( (string) round( $uplifters_site_builder_blocks_product_info_average / 5 * 100, 1 ) ) . '%"></span>';
		$uplifters_site_builder_blocks_product_info_part .= '</span>';

		if ( 'stars' !== $uplifters_site_builder_blocks_product_info_rating ) {
			$uplifters_site_builder_blocks_product_info_part .= '<span class="' . $uplifters_site_builder_blocks_product_info_prefix . '__count">' . esc_html(
				sprintf(
					/* translators: %s: number of reviews. */
					_n( '(%s customer review)', '(%s customer reviews)', $uplifters_site_builder_blocks_product_info_count, 'uplifters-site-builder-blocks' ),
					number_format_i18n( $uplifters_site_builder_blocks_product_info_count )
				)
			) . '</span>';
		}

		$uplifters_site_builder_blocks_product_info_html['rating'] = '<a class="' . $uplifters_site_builder_blocks_product_info_prefix . '__rating is-' . $uplifters_site_builder_blocks_product_info_rating . '" href="' . esc_url( $uplifters_site_builder_blocks_product_info_owner->get_permalink() . '#reviews' ) . '">' . $uplifters_site_builder_blocks_product_info_part . '</a>';
	}
}

if ( $uplifters_site_builder_blocks_product_info_parts['description'] ) {
	// phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce's own filter for the short description.
	$uplifters_site_builder_blocks_product_info_summary = (string) apply_filters( 'woocommerce_short_description', $uplifters_site_builder_blocks_product_info_owner->get_short_description() );

	if ( '' !== trim( wp_strip_all_tags( $uplifters_site_builder_blocks_product_info_summary ) ) ) {
		$uplifters_site_builder_blocks_product_info_part = '<div class="' . $uplifters_site_builder_blocks_product_info_prefix . '__description-text">' . wp_kses_post( $uplifters_site_builder_blocks_product_info_summary ) . '</div>';

		if ( $uplifters_site_builder_blocks_product_info_clamp ) {
			// Shown by view.js only when the text is longer than the clamp.
			$uplifters_site_builder_blocks_product_info_part .= '<button type="button" class="' . $uplifters_site_builder_blocks_product_info_prefix . '__more" data-wp-on--click="actions.more" hidden>' . esc_html__( 'Read more', 'uplifters-site-builder-blocks' ) . '</button>';
		}

		$uplifters_site_builder_blocks_product_info_html['description'] = '<div class="' . $uplifters_site_builder_blocks_product_info_prefix . '__description' . ( $uplifters_site_builder_blocks_product_info_clamp ? ' is-clamped" data-wp-init="callbacks.measure" data-wp-on-window--resize="callbacks.measure' : '' ) . '">' . $uplifters_site_builder_blocks_product_info_part . '</div>';
	}
}

if ( $uplifters_site_builder_blocks_product_info_parts['sku'] && wc_product_sku_enabled() ) {
	$uplifters_site_builder_blocks_product_info_sku = (string) $uplifters_site_builder_blocks_product_info_product->get_sku();

	if ( '' !== $uplifters_site_builder_blocks_product_info_sku ) {
		$uplifters_site_builder_blocks_product_info_html['sku'] = '<p class="' . $uplifters_site_builder_blocks_product_info_prefix . '__sku' . ( $uplifters_site_builder_blocks_product_info_badge ? ' is-badge' : '' ) . '"><span class="' . $uplifters_site_builder_blocks_product_info_prefix . '__sku-label">' . esc_html__( 'SKU:', 'uplifters-site-builder-blocks' ) . '</span> <span class="' . $uplifters_site_builder_blocks_product_info_prefix . '__sku-value">' . esc_html( $uplifters_site_builder_blocks_product_info_sku ) . '</span></p>';
	}
}

if ( $uplifters_site_builder_blocks_product_info_parts['stock'] && ( '' !== $uplifters_site_builder_blocks_product_info_base['stock'] || $uplifters_site_builder_blocks_product_info_follows ) ) {
	$uplifters_site_builder_blocks_product_info_html['stock'] = '<p class="' . $uplifters_site_builder_blocks_product_info_prefix . '__stock' . ( $uplifters_site_builder_blocks_product_info_base['outOfStock'] ? ' is-out-of-stock' : '' ) . '"'
		. ( '' === $uplifters_site_builder_blocks_product_info_base['stock'] ? ' hidden' : '' ) . '>'
		. esc_html( $uplifters_site_builder_blocks_product_info_base['stock'] ) . '</p>';
}

if ( ! $uplifters_site_builder_blocks_product_info_html ) {
	return;
}

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_product_info_values   = array();
$uplifters_site_builder_blocks_product_info_previous = array(
	'price'       => '#111827',
	'sale'        => '#dc2626',
	'regular'     => '#9ca3af',
	'savings_bg'  => '#fee2e2',
	'savings'     => '#b91c1c',
	'title'       => '#111827',
	'title_size'  => 32,
	'price_size'  => 24,
	'star'        => '#f59e0b',
	'star_size'   => 16,
	'sku_bg'      => '#f3f4f6',
	'sku'         => '#4b5563',
	'text'        => '#4b5563',
	'gap'         => 12,
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_product_info_device ) {
	$uplifters_site_builder_blocks_product_info_fallback = $uplifters_site_builder_blocks_product_info_previous;

	$uplifters_site_builder_blocks_product_info_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_product_info_util, $uplifters_site_builder_blocks_product_info_device, $uplifters_site_builder_blocks_product_info_fallback ) {
		return $uplifters_site_builder_blocks_product_info_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_product_info_device, $uplifters_site_builder_blocks_product_info_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_product_info_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_product_info_get, $uplifters_site_builder_blocks_product_info_util, $uplifters_site_builder_blocks_product_info_fallback ): string {
		return $uplifters_site_builder_blocks_product_info_util::color( $uplifters_site_builder_blocks_product_info_get( $attribute_name, $key ), $uplifters_site_builder_blocks_product_info_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_product_info_number = static function ( string $attribute_name, string $key, int $minimum, int $maximum ) use ( $uplifters_site_builder_blocks_product_info_get, $uplifters_site_builder_blocks_product_info_util, $uplifters_site_builder_blocks_product_info_fallback ): int {
		return $uplifters_site_builder_blocks_product_info_util::number( $uplifters_site_builder_blocks_product_info_get( $attribute_name, $key ), $uplifters_site_builder_blocks_product_info_fallback[ $key ], $minimum, $maximum );
	};

	$uplifters_site_builder_blocks_product_info_values[ $uplifters_site_builder_blocks_product_info_device ] = array(
		'price'      => $uplifters_site_builder_blocks_product_info_color( 'priceColor', 'price' ),
		'sale'       => $uplifters_site_builder_blocks_product_info_color( 'salePriceColor', 'sale' ),
		'regular'    => $uplifters_site_builder_blocks_product_info_color( 'regularPriceColor', 'regular' ),
		'savings_bg' => $uplifters_site_builder_blocks_product_info_color( 'savingsBgColor', 'savings_bg' ),
		'savings'    => $uplifters_site_builder_blocks_product_info_color( 'savingsTextColor', 'savings' ),
		'title'      => $uplifters_site_builder_blocks_product_info_color( 'titleColor', 'title' ),
		'title_size' => $uplifters_site_builder_blocks_product_info_number( 'titleFontSize', 'title_size', 14, 72 ),
		'price_size' => $uplifters_site_builder_blocks_product_info_number( 'priceFontSize', 'price_size', 12, 64 ),
		'star'       => $uplifters_site_builder_blocks_product_info_color( 'starColor', 'star' ),
		'star_size'  => $uplifters_site_builder_blocks_product_info_number( 'starSize', 'star_size', 10, 40 ),
		'sku_bg'     => $uplifters_site_builder_blocks_product_info_color( 'skuBgColor', 'sku_bg' ),
		'sku'        => $uplifters_site_builder_blocks_product_info_color( 'skuTextColor', 'sku' ),
		'text'       => $uplifters_site_builder_blocks_product_info_color( 'textColor', 'text' ),
		'gap'        => $uplifters_site_builder_blocks_product_info_number( 'gap', 'gap', 0, 48 ),
	);

	$uplifters_site_builder_blocks_product_info_previous = $uplifters_site_builder_blocks_product_info_values[ $uplifters_site_builder_blocks_product_info_device ];
}

/*
 * CSS, keyed by the style attributes.
 */
$uplifters_site_builder_blocks_product_info_style_attributes = $attributes;
unset( $uplifters_site_builder_blocks_product_info_style_attributes['preview'], $uplifters_site_builder_blocks_product_info_style_attributes['parts'], $uplifters_site_builder_blocks_product_info_style_attributes['showSavings'] );

$uplifters_site_builder_blocks_product_info_class = $uplifters_site_builder_blocks_product_info_prefix . '-' . substr( md5( (string) wp_json_encode( $uplifters_site_builder_blocks_product_info_style_attributes ) ), 0, 10 );
$uplifters_site_builder_blocks_product_info_s     = '.' . $uplifters_site_builder_blocks_product_info_class;
$uplifters_site_builder_blocks_product_info_p     = $uplifters_site_builder_blocks_product_info_s . ' .' . $uplifters_site_builder_blocks_product_info_prefix . '__';
$uplifters_site_builder_blocks_product_info_star  = '"\2605\2605\2605\2605\2605"';

$uplifters_site_builder_blocks_product_info_css  = $uplifters_site_builder_blocks_product_info_s . ',' . $uplifters_site_builder_blocks_product_info_s . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_s . '{display:flex;flex-direction:column;align-items:flex-start;}';
$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_s . ' [hidden]{display:none !important;}';
$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'title{margin:0;font-weight:700;line-height:1.2;}';
$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'price{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;font-weight:700;line-height:1.2;}';
$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'price del{font-weight:400;font-size:.75em;text-decoration:line-through;}';
$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'price ins{text-decoration:none;}';
$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'price del+ins,' . $uplifters_site_builder_blocks_product_info_p . 'price del~ins{margin-left:6px;}';
$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'savings{padding:4px 10px;border-radius:999px;font-size:13px;font-weight:700;line-height:1.3;}';
$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'rating{display:inline-flex;align-items:center;gap:8px;color:inherit;text-decoration:none;}';
$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'rating:hover ' . '.' . $uplifters_site_builder_blocks_product_info_prefix . '__count{text-decoration:underline;}';
$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'stars{position:relative;display:inline-block;line-height:1;letter-spacing:2px;}';
$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'stars::before{content:' . $uplifters_site_builder_blocks_product_info_star . ';opacity:.25;}';
$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'stars-fill{position:absolute;top:0;left:0;overflow:hidden;white-space:nowrap;}';
$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'stars-fill::before{content:' . $uplifters_site_builder_blocks_product_info_star . ';}';
$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'count{font-size:14px;}';
$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'description{line-height:1.6;}';
$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'description-text>:first-child{margin-top:0;}';
$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'description-text>:last-child{margin-bottom:0;}';
$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'more{margin:6px 0 0;padding:0;border:0;background:none;color:inherit;font:inherit;font-weight:600;text-decoration:underline;cursor:pointer;}';
$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'sku,' . $uplifters_site_builder_blocks_product_info_p . 'stock{margin:0;font-size:14px;}';
$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'sku.is-badge{padding:3px 10px;border-radius:6px;font-size:12px;letter-spacing:.02em;}';
$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'stock.is-out-of-stock{color:#b91c1c;}';

if ( $uplifters_site_builder_blocks_product_info_clamp ) {
	// Only while scripts run: without them the whole text shows.
	$uplifters_site_builder_blocks_product_info_css .= '@media(scripting:enabled){' . $uplifters_site_builder_blocks_product_info_p . 'description.is-clamped:not(.is-expanded) .' . $uplifters_site_builder_blocks_product_info_prefix . '__description-text{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:' . $uplifters_site_builder_blocks_product_info_clamp . ';line-clamp:' . $uplifters_site_builder_blocks_product_info_clamp . ';overflow:hidden;}}';
}

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_product_info_device => $uplifters_site_builder_blocks_product_info_media ) {
	$uplifters_site_builder_blocks_product_info_v = $uplifters_site_builder_blocks_product_info_values[ $uplifters_site_builder_blocks_product_info_device ];

	$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_media;
	$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_s . '{gap:' . $uplifters_site_builder_blocks_product_info_v['gap'] . 'px;color:' . $uplifters_site_builder_blocks_product_info_v['text'] . ';}';
	$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'title{color:' . $uplifters_site_builder_blocks_product_info_v['title'] . ';font-size:' . $uplifters_site_builder_blocks_product_info_v['title_size'] . 'px;}';
	$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'price{color:' . $uplifters_site_builder_blocks_product_info_v['price'] . ';font-size:' . $uplifters_site_builder_blocks_product_info_v['price_size'] . 'px;}';
	$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'price del{color:' . $uplifters_site_builder_blocks_product_info_v['regular'] . ';}';
	$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'price del~ins,' . $uplifters_site_builder_blocks_product_info_p . 'price ins.is-sale{color:' . $uplifters_site_builder_blocks_product_info_v['sale'] . ';}';
	$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'savings{background-color:' . $uplifters_site_builder_blocks_product_info_v['savings_bg'] . ';color:' . $uplifters_site_builder_blocks_product_info_v['savings'] . ';}';
	$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'stars{color:' . $uplifters_site_builder_blocks_product_info_v['star'] . ';font-size:' . $uplifters_site_builder_blocks_product_info_v['star_size'] . 'px;}';
	$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'rating.is-large .' . $uplifters_site_builder_blocks_product_info_prefix . '__stars{font-size:' . (int) round( $uplifters_site_builder_blocks_product_info_v['star_size'] * 1.5 ) . 'px;}';
	$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'sku{color:' . $uplifters_site_builder_blocks_product_info_v['sku'] . ';}';
	$uplifters_site_builder_blocks_product_info_css .= $uplifters_site_builder_blocks_product_info_p . 'sku.is-badge{background-color:' . $uplifters_site_builder_blocks_product_info_v['sku_bg'] . ';}';
	$uplifters_site_builder_blocks_product_info_css .= '' !== $uplifters_site_builder_blocks_product_info_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductBlocksStyle::enqueue_once(
	$block,
	$uplifters_site_builder_blocks_product_info_class,
	$uplifters_site_builder_blocks_product_info_css
);

/*
 * What view.js needs: for a variable product, its id in the block's context
 * (Buy Box's choices are kept by it in the product store) and every
 * variation's text in data-states ('0' before a choice, then one per
 * variation id). A product that never changes with a choice gets neither.
 */
$uplifters_site_builder_blocks_product_info_data = array(
	'class'               => $uplifters_site_builder_blocks_product_info_prefix . ' ' . $uplifters_site_builder_blocks_product_info_class,
	'data-wp-interactive' => 'uplifters-site-builder-blocks/product-info',
);

if ( $uplifters_site_builder_blocks_product_info_follows ) {
	$uplifters_site_builder_blocks_product_info_data['data-wp-context'] = (string) wp_json_encode( array( 'productId' => $uplifters_site_builder_blocks_product_info_owner->get_id() ) );
	$uplifters_site_builder_blocks_product_info_data['data-wp-watch']   = 'callbacks.follow';
	$uplifters_site_builder_blocks_product_info_data['data-states']     = (string) wp_json_encode( (object) $uplifters_site_builder_blocks_product_info_states );

	\UpliftersSiteBuilderBlocks\Modules\StoreBuilder\StoreEnhance\FrontModules::seed_product( $uplifters_site_builder_blocks_product_info_owner );
}

$uplifters_site_builder_blocks_product_info_wrapper_attributes = get_block_wrapper_attributes( $uplifters_site_builder_blocks_product_info_data );
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_product_info_wrapper_attributes, array() );
	?>
>
	<?php
	foreach ( array_keys( $uplifters_site_builder_blocks_product_info_parts ) as $uplifters_site_builder_blocks_product_info_key ) {
		if ( isset( $uplifters_site_builder_blocks_product_info_html[ $uplifters_site_builder_blocks_product_info_key ] ) ) {
			// Built above: WooCommerce's price and description HTML through
			// wp_kses_post(), every other value escaped.
			echo $uplifters_site_builder_blocks_product_info_html[ $uplifters_site_builder_blocks_product_info_key ]; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		}
	}
	?>
</div>
