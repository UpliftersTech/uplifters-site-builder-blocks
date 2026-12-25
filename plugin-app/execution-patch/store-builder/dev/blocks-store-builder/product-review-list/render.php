<?php
/**
 * Server-side render callback for the Product Review List block.
 *
 * A rating summary (the average, the number of reviews and a bar per star,
 * from the counts WooCommerce stores) and the product's reviews, newest
 * first: name, "Verified owner", date, stars and text (ProductReviews). A
 * "Write a review" button jumps to WooCommerce's own review form.
 *
 * More reviews come by plain links, so they work with no script: numbered
 * pages, or a "Load more reviews" link that shows the next ones under those
 * already shown. The block follows WooCommerce's review settings: with
 * reviews off (store-wide, or on the product) it shows nothing.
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

if ( ! function_exists( 'wc_get_product' ) || ! function_exists( 'wc_reviews_enabled' ) || ! wc_reviews_enabled() ) {
	return;
}

$uplifters_site_builder_blocks_product_review_list_product = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductContext::product( $block );

if ( ! $uplifters_site_builder_blocks_product_review_list_product ) {
	return;
}

$uplifters_site_builder_blocks_product_review_list_owner_id = $uplifters_site_builder_blocks_product_review_list_product->is_type( 'variation' )
	? $uplifters_site_builder_blocks_product_review_list_product->get_parent_id()
	: $uplifters_site_builder_blocks_product_review_list_product->get_id();

// The product's own "Enable reviews" (comments) setting.
if ( ! comments_open( $uplifters_site_builder_blocks_product_review_list_owner_id ) ) {
	return;
}

$uplifters_site_builder_blocks_product_review_list_util    = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_product_review_list_reviews = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductReviews::class;
$uplifters_site_builder_blocks_product_review_list_prefix  = 'uplifters-site-builder-blocks-product-review-list';

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_product_review_list_flag = static function ( string $name ) use ( $attributes ): bool {
	return ! isset( $attributes[ $name ] ) || (bool) $attributes[ $name ];
};

$uplifters_site_builder_blocks_product_review_list_args = (array) apply_filters(
	'uplifters_site_builder_blocks_product_review_list_render_args',
	array(
		'show_summary'  => $uplifters_site_builder_blocks_product_review_list_flag( 'showSummary' ),
		'per_page'      => $uplifters_site_builder_blocks_product_review_list_util::number( $attributes['perPage'] ?? 5, 5, 1, 50 ),
		'load_more'     => 'load-more' === ( $attributes['loadMode'] ?? 'pagination' ),
		'show_verified' => $uplifters_site_builder_blocks_product_review_list_flag( 'showVerified' ),
		'show_write'    => $uplifters_site_builder_blocks_product_review_list_flag( 'showWriteReview' ),
		'card_style'    => $uplifters_site_builder_blocks_product_review_list_util::choice( $attributes['cardStyle'] ?? 'boxed', array( 'boxed', 'divided', 'plain' ), 'boxed' ),
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_product_review_list_per_page = max( 1, (int) ( $uplifters_site_builder_blocks_product_review_list_args['per_page'] ?? 5 ) );
$uplifters_site_builder_blocks_product_review_list_summary  = $uplifters_site_builder_blocks_product_review_list_reviews::summary( $uplifters_site_builder_blocks_product_review_list_product );
$uplifters_site_builder_blocks_product_review_list_total    = $uplifters_site_builder_blocks_product_review_list_reviews::total( $uplifters_site_builder_blocks_product_review_list_product );
$uplifters_site_builder_blocks_product_review_list_pages    = max( 1, (int) ceil( $uplifters_site_builder_blocks_product_review_list_total / $uplifters_site_builder_blocks_product_review_list_per_page ) );

// The page the shopper asked for, through the list's own links.
// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only paging through public reviews.
$uplifters_site_builder_blocks_product_review_list_page = isset( $_GET['reviews-page'] ) ? absint( $_GET['reviews-page'] ) : 1;
$uplifters_site_builder_blocks_product_review_list_page = max( 1, min( $uplifters_site_builder_blocks_product_review_list_pages, $uplifters_site_builder_blocks_product_review_list_page ) );

$uplifters_site_builder_blocks_product_review_list_items = $uplifters_site_builder_blocks_product_review_list_reviews::reviews(
	$uplifters_site_builder_blocks_product_review_list_product,
	$uplifters_site_builder_blocks_product_review_list_per_page,
	$uplifters_site_builder_blocks_product_review_list_page,
	! empty( $uplifters_site_builder_blocks_product_review_list_args['load_more'] )
);

$uplifters_site_builder_blocks_product_review_list_anchor = 'uplifters-site-builder-blocks-reviews-' . $uplifters_site_builder_blocks_product_review_list_owner_id;

// WooCommerce's review form: on the product's own page, or on that page.
$uplifters_site_builder_blocks_product_review_list_form_url = ( is_singular( 'product' ) && get_queried_object_id() === $uplifters_site_builder_blocks_product_review_list_owner_id )
	? '#review_form_wrapper'
	: get_permalink( $uplifters_site_builder_blocks_product_review_list_owner_id ) . '#review_form_wrapper';

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_product_review_list_values   = array();
$uplifters_site_builder_blocks_product_review_list_previous = array(
	'star'   => '#f59e0b',
	'bar'    => '#f59e0b',
	'track'  => '#f3f4f6',
	'size'   => 15,
	'author' => '#111827',
	'text'   => '#4b5563',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_product_review_list_device ) {
	$uplifters_site_builder_blocks_product_review_list_fallback = $uplifters_site_builder_blocks_product_review_list_previous;

	$uplifters_site_builder_blocks_product_review_list_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_product_review_list_util, $uplifters_site_builder_blocks_product_review_list_device, $uplifters_site_builder_blocks_product_review_list_fallback ) {
		return $uplifters_site_builder_blocks_product_review_list_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_product_review_list_device, $uplifters_site_builder_blocks_product_review_list_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_product_review_list_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_product_review_list_get, $uplifters_site_builder_blocks_product_review_list_util, $uplifters_site_builder_blocks_product_review_list_fallback ): string {
		return $uplifters_site_builder_blocks_product_review_list_util::color( $uplifters_site_builder_blocks_product_review_list_get( $attribute_name, $key ), $uplifters_site_builder_blocks_product_review_list_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_product_review_list_values[ $uplifters_site_builder_blocks_product_review_list_device ] = array(
		'star'   => $uplifters_site_builder_blocks_product_review_list_color( 'starColor', 'star' ),
		'bar'    => $uplifters_site_builder_blocks_product_review_list_color( 'barColor', 'bar' ),
		'track'  => $uplifters_site_builder_blocks_product_review_list_color( 'barTrackColor', 'track' ),
		'font'   => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_product_review_list_util::responsive_value( $attributes, 'fontFamily', $uplifters_site_builder_blocks_product_review_list_device, 'inherit' )
		) ?: 'inherit',
		'size'   => $uplifters_site_builder_blocks_product_review_list_util::number( $uplifters_site_builder_blocks_product_review_list_get( 'fontSize', 'size' ), $uplifters_site_builder_blocks_product_review_list_fallback['size'], 10, 24 ),
		'author' => $uplifters_site_builder_blocks_product_review_list_color( 'authorColor', 'author' ),
		'text'   => $uplifters_site_builder_blocks_product_review_list_color( 'textColor', 'text' ),
	);

	$uplifters_site_builder_blocks_product_review_list_previous = $uplifters_site_builder_blocks_product_review_list_values[ $uplifters_site_builder_blocks_product_review_list_device ];
}

/*
 * CSS, keyed by the attributes.
 */
$uplifters_site_builder_blocks_product_review_list_style_attributes = $attributes;
unset( $uplifters_site_builder_blocks_product_review_list_style_attributes['preview'], $uplifters_site_builder_blocks_product_review_list_style_attributes['perPage'] );

$uplifters_site_builder_blocks_product_review_list_class = $uplifters_site_builder_blocks_product_review_list_prefix . '-' . substr( md5( (string) wp_json_encode( $uplifters_site_builder_blocks_product_review_list_style_attributes ) ), 0, 10 );
$uplifters_site_builder_blocks_product_review_list_s     = '.' . $uplifters_site_builder_blocks_product_review_list_class;
$uplifters_site_builder_blocks_product_review_list_p     = $uplifters_site_builder_blocks_product_review_list_s . ' .' . $uplifters_site_builder_blocks_product_review_list_prefix . '__';
$uplifters_site_builder_blocks_product_review_list_card  = $uplifters_site_builder_blocks_product_review_list_p . 'review';
$uplifters_site_builder_blocks_product_review_list_style = (string) ( $uplifters_site_builder_blocks_product_review_list_args['card_style'] ?? 'boxed' );

$uplifters_site_builder_blocks_product_review_list_css  = $uplifters_site_builder_blocks_product_review_list_s . ',' . $uplifters_site_builder_blocks_product_review_list_s . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_s . '{display:flex;flex-direction:column;gap:24px;line-height:1.6;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'summary{display:flex;flex-wrap:wrap;align-items:center;gap:16px 32px;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'average{display:flex;flex-direction:column;gap:4px;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'score{margin:0;font-size:2.6em;font-weight:700;line-height:1;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'based{margin:0;font-size:.9em;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'bars{display:flex;flex:1 1 240px;flex-direction:column;gap:6px;margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'bar-row{display:grid;grid-template-columns:4.5em 1fr 2.5em;align-items:center;gap:10px;margin:0;font-size:.9em;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'bar{display:block;height:8px;border-radius:999px;overflow:hidden;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'bar-fill{display:block;height:100%;border-radius:inherit;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'bar-count{text-align:right;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'stars{position:relative;display:inline-block;width:max-content;line-height:1;letter-spacing:2px;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'stars::before{content:"\2605\2605\2605\2605\2605";opacity:.25;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'stars::after{content:"\2605\2605\2605\2605\2605";position:absolute;top:0;left:0;width:var(--uplifters-site-builder-blocks-product-rating,0%);overflow:hidden;white-space:nowrap;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'list{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_card . '{display:flex;flex-direction:column;gap:6px;margin:0;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'meta{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;margin:0;font-size:.9em;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'author{font-weight:600;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'verified{padding:.1em .5em;border-radius:999px;background:color-mix(in srgb,#16a34a 12%,transparent);color:#15803d;font-size:.85em;font-weight:600;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'text>:first-child{margin-top:0;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'text>:last-child{margin-bottom:0;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'empty{margin:0;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'more,' . $uplifters_site_builder_blocks_product_review_list_p . 'write{display:inline-flex;align-items:center;align-self:flex-start;padding:.6em 1.2em;border:1px solid currentColor;border-radius:6px;color:inherit;font-weight:600;text-decoration:none;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'pages{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'pages a,' . $uplifters_site_builder_blocks_product_review_list_p . 'pages span{display:inline-flex;align-items:center;justify-content:center;min-width:2.2em;height:2.2em;padding:0 .6em;border:1px solid color-mix(in srgb,currentColor 20%,transparent);border-radius:6px;color:inherit;text-decoration:none;}';
$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'pages [aria-current="page"]{border-color:currentColor;font-weight:700;}';

switch ( $uplifters_site_builder_blocks_product_review_list_style ) {
	case 'divided':
		$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_card . '{padding:18px 0;border-bottom:1px solid color-mix(in srgb,currentColor 12%,transparent);}';
		$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_card . ':first-child{border-top:1px solid color-mix(in srgb,currentColor 12%,transparent);}';
		break;
	case 'plain':
		$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'list{gap:24px;}';
		break;
	default:
		$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'list{gap:14px;}';
		$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_card . '{padding:18px 20px;border:1px solid color-mix(in srgb,currentColor 12%,transparent);border-radius:12px;}';
}

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_product_review_list_device => $uplifters_site_builder_blocks_product_review_list_media ) {
	$uplifters_site_builder_blocks_product_review_list_v = $uplifters_site_builder_blocks_product_review_list_values[ $uplifters_site_builder_blocks_product_review_list_device ];

	$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_media;
	$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_s . '{color:' . $uplifters_site_builder_blocks_product_review_list_v['text'] . ';font-family:' . $uplifters_site_builder_blocks_product_review_list_v['font'] . ';font-size:' . $uplifters_site_builder_blocks_product_review_list_v['size'] . 'px;}';
	$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'author,' . $uplifters_site_builder_blocks_product_review_list_p . 'score{color:' . $uplifters_site_builder_blocks_product_review_list_v['author'] . ';}';
	$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'stars{color:' . $uplifters_site_builder_blocks_product_review_list_v['star'] . ';}';
	$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'bar{background-color:' . $uplifters_site_builder_blocks_product_review_list_v['track'] . ';}';
	$uplifters_site_builder_blocks_product_review_list_css .= $uplifters_site_builder_blocks_product_review_list_p . 'bar-fill{background-color:' . $uplifters_site_builder_blocks_product_review_list_v['bar'] . ';}';
	$uplifters_site_builder_blocks_product_review_list_css .= '' !== $uplifters_site_builder_blocks_product_review_list_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductBlocksStyle::enqueue_once(
	$block,
	$uplifters_site_builder_blocks_product_review_list_class,
	$uplifters_site_builder_blocks_product_review_list_css
);

/**
 * Stars filled to a rating, read out as "Rated 4.5 out of 5".
 */
$uplifters_site_builder_blocks_product_review_list_stars = static function ( float $rating ): string {
	return sprintf(
		'<span class="uplifters-site-builder-blocks-product-review-list__stars" role="img" aria-label="%1$s" style="%2$s"></span>',
		/* translators: %s: rating, e.g. 4.5. */
		esc_attr( sprintf( __( 'Rated %s out of 5', 'uplifters-site-builder-blocks' ), number_format_i18n( $rating, 1 ) ) ),
		esc_attr( '--uplifters-site-builder-blocks-product-rating:' . max( 0, min( 100, $rating / 5 * 100 ) ) . '%' )
	);
};

/**
 * A link to one page of the list, back to the list's own place on the page.
 */
$uplifters_site_builder_blocks_product_review_list_url = static function ( int $page ) use ( $uplifters_site_builder_blocks_product_review_list_anchor ): string {
	return add_query_arg( 'reviews-page', $page > 1 ? $page : false ) . '#' . $uplifters_site_builder_blocks_product_review_list_anchor;
};

$uplifters_site_builder_blocks_product_review_list_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'    => $uplifters_site_builder_blocks_product_review_list_anchor,
		'class' => $uplifters_site_builder_blocks_product_review_list_prefix . ' ' . $uplifters_site_builder_blocks_product_review_list_class . ' is-card-' . $uplifters_site_builder_blocks_product_review_list_style,
	)
);

// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- $stars() escapes everything it prints; review content is run through wp_kses_post() by ProductReviews.
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_product_review_list_wrapper_attributes, array() );
	?>
>
	<?php if ( ! empty( $uplifters_site_builder_blocks_product_review_list_args['show_summary'] ) && $uplifters_site_builder_blocks_product_review_list_summary['count'] > 0 ) : ?>
		<div class="uplifters-site-builder-blocks-product-review-list__summary">
			<div class="uplifters-site-builder-blocks-product-review-list__average">
				<p class="uplifters-site-builder-blocks-product-review-list__score"><?php echo esc_html( number_format_i18n( $uplifters_site_builder_blocks_product_review_list_summary['average'], 1 ) ); ?></p>
				<?php echo $uplifters_site_builder_blocks_product_review_list_stars( (float) $uplifters_site_builder_blocks_product_review_list_summary['average'] ); ?>
				<p class="uplifters-site-builder-blocks-product-review-list__based">
					<?php
					/* translators: %s: number of reviews. */
					echo esc_html( sprintf( _n( 'Based on %s review', 'Based on %s reviews', $uplifters_site_builder_blocks_product_review_list_summary['count'], 'uplifters-site-builder-blocks' ), number_format_i18n( $uplifters_site_builder_blocks_product_review_list_summary['count'] ) ) );
					?>
				</p>
			</div>

			<ul class="uplifters-site-builder-blocks-product-review-list__bars">
				<?php foreach ( $uplifters_site_builder_blocks_product_review_list_summary['counts'] as $uplifters_site_builder_blocks_product_review_list_stars_count => $uplifters_site_builder_blocks_product_review_list_count ) : ?>
					<?php
					$uplifters_site_builder_blocks_product_review_list_share = $uplifters_site_builder_blocks_product_review_list_summary['count'] > 0 ? round( $uplifters_site_builder_blocks_product_review_list_count / $uplifters_site_builder_blocks_product_review_list_summary['count'] * 100, 1 ) : 0;
					/* translators: 1: number of stars, 2: number of reviews. */
					$uplifters_site_builder_blocks_product_review_list_row_label = sprintf( _n( '%1$d star: %2$s review', '%1$d stars: %2$s reviews', $uplifters_site_builder_blocks_product_review_list_count, 'uplifters-site-builder-blocks' ), $uplifters_site_builder_blocks_product_review_list_stars_count, number_format_i18n( $uplifters_site_builder_blocks_product_review_list_count ) );
					?>
					<li class="uplifters-site-builder-blocks-product-review-list__bar-row" aria-label="<?php echo esc_attr( $uplifters_site_builder_blocks_product_review_list_row_label ); ?>">
						<span aria-hidden="true">
							<?php
							/* translators: %d: number of stars. */
							echo esc_html( sprintf( _n( '%d star', '%d stars', $uplifters_site_builder_blocks_product_review_list_stars_count, 'uplifters-site-builder-blocks' ), $uplifters_site_builder_blocks_product_review_list_stars_count ) );
							?>
						</span>
						<span class="uplifters-site-builder-blocks-product-review-list__bar" aria-hidden="true"><span class="uplifters-site-builder-blocks-product-review-list__bar-fill" style="<?php echo esc_attr( 'width:' . $uplifters_site_builder_blocks_product_review_list_share . '%' ); ?>"></span></span>
						<span class="uplifters-site-builder-blocks-product-review-list__bar-count" aria-hidden="true"><?php echo esc_html( number_format_i18n( $uplifters_site_builder_blocks_product_review_list_count ) ); ?></span>
					</li>
				<?php endforeach; ?>
			</ul>
		</div>
	<?php endif; ?>

	<?php if ( $uplifters_site_builder_blocks_product_review_list_items ) : ?>
		<ol class="uplifters-site-builder-blocks-product-review-list__list">
			<?php foreach ( $uplifters_site_builder_blocks_product_review_list_items as $uplifters_site_builder_blocks_product_review_list_review ) : ?>
				<li class="uplifters-site-builder-blocks-product-review-list__review">
					<?php if ( $uplifters_site_builder_blocks_product_review_list_review['rating'] > 0 ) : ?>
						<?php echo $uplifters_site_builder_blocks_product_review_list_stars( (float) $uplifters_site_builder_blocks_product_review_list_review['rating'] ); ?>
					<?php endif; ?>

					<p class="uplifters-site-builder-blocks-product-review-list__meta">
						<span class="uplifters-site-builder-blocks-product-review-list__author"><?php echo esc_html( $uplifters_site_builder_blocks_product_review_list_review['author'] ); ?></span>
						<?php if ( ! empty( $uplifters_site_builder_blocks_product_review_list_args['show_verified'] ) && $uplifters_site_builder_blocks_product_review_list_review['verified'] ) : ?>
							<span class="uplifters-site-builder-blocks-product-review-list__verified"><?php esc_html_e( 'Verified owner', 'uplifters-site-builder-blocks' ); ?></span>
						<?php endif; ?>
						<time class="uplifters-site-builder-blocks-product-review-list__date"><?php echo esc_html( $uplifters_site_builder_blocks_product_review_list_review['date'] ); ?></time>
					</p>

					<div class="uplifters-site-builder-blocks-product-review-list__text"><?php echo $uplifters_site_builder_blocks_product_review_list_review['content']; ?></div>
				</li>
			<?php endforeach; ?>
		</ol>

		<?php if ( $uplifters_site_builder_blocks_product_review_list_pages > 1 ) : ?>
			<?php if ( ! empty( $uplifters_site_builder_blocks_product_review_list_args['load_more'] ) ) : ?>
				<?php if ( $uplifters_site_builder_blocks_product_review_list_page < $uplifters_site_builder_blocks_product_review_list_pages ) : ?>
					<a class="uplifters-site-builder-blocks-product-review-list__more" href="<?php echo esc_url( $uplifters_site_builder_blocks_product_review_list_url( $uplifters_site_builder_blocks_product_review_list_page + 1 ) ); ?>"><?php esc_html_e( 'Load more reviews', 'uplifters-site-builder-blocks' ); ?></a>
				<?php endif; ?>
			<?php else : ?>
				<nav aria-label="<?php esc_attr_e( 'Review pages', 'uplifters-site-builder-blocks' ); ?>">
					<ul class="uplifters-site-builder-blocks-product-review-list__pages">
						<?php for ( $uplifters_site_builder_blocks_product_review_list_number = 1; $uplifters_site_builder_blocks_product_review_list_number <= $uplifters_site_builder_blocks_product_review_list_pages; $uplifters_site_builder_blocks_product_review_list_number++ ) : ?>
							<li>
								<?php if ( $uplifters_site_builder_blocks_product_review_list_number === $uplifters_site_builder_blocks_product_review_list_page ) : ?>
									<span aria-current="page"><?php echo esc_html( number_format_i18n( $uplifters_site_builder_blocks_product_review_list_number ) ); ?></span>
								<?php else : ?>
									<a href="<?php echo esc_url( $uplifters_site_builder_blocks_product_review_list_url( $uplifters_site_builder_blocks_product_review_list_number ) ); ?>"><?php echo esc_html( number_format_i18n( $uplifters_site_builder_blocks_product_review_list_number ) ); ?></a>
								<?php endif; ?>
							</li>
						<?php endfor; ?>
					</ul>
				</nav>
			<?php endif; ?>
		<?php endif; ?>
	<?php else : ?>
		<p class="uplifters-site-builder-blocks-product-review-list__empty"><?php esc_html_e( 'There are no reviews yet.', 'uplifters-site-builder-blocks' ); ?></p>
	<?php endif; ?>

	<?php if ( ! empty( $uplifters_site_builder_blocks_product_review_list_args['show_write'] ) ) : ?>
		<a class="uplifters-site-builder-blocks-product-review-list__write" href="<?php echo esc_url( $uplifters_site_builder_blocks_product_review_list_form_url ); ?>"><?php esc_html_e( 'Write a review', 'uplifters-site-builder-blocks' ); ?></a>
	<?php endif; ?>
</div>
<?php
// phpcs:enable WordPress.Security.EscapeOutput.OutputNotEscaped
