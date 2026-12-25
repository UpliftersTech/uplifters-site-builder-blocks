<?php
/**
 * Server-side render callback for the Review Highlights block.
 *
 * Real customer reviews from across the store (ProductReviewHighlights):
 * approved reviews at or above a minimum rating, optionally from one
 * category, each with its stars, its text as written (clamped to a few
 * lines, with the whole text still in the page), the reviewer's first name
 * and initial, a "Verified owner" label and a link to the product. Above
 * them, the store's average rating and review count, counted from the same
 * reviews.
 *
 * In a grid, or in the shared slider (product-slider.js) with arrows, dots,
 * the arrow keys and, when it plays by itself, a pause button. With no
 * review to show, or reviews switched off in WooCommerce, the block renders
 * nothing.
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

if ( ! function_exists( 'wc_reviews_enabled' ) || ! wc_reviews_enabled() ) {
	return;
}

$uplifters_site_builder_blocks_review_highlights_util       = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_review_highlights_slider     = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductSlider::class;
$uplifters_site_builder_blocks_review_highlights_highlights = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductReviewHighlights::class;
$uplifters_site_builder_blocks_review_highlights_prefix     = 'uplifters-site-builder-blocks-review-highlights';

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_review_highlights_args = (array) apply_filters(
	'uplifters_site_builder_blocks_review_highlights_render_args',
	array(
		'number'       => $uplifters_site_builder_blocks_review_highlights_util::number( $attributes['number'] ?? 6, 6, 1, $uplifters_site_builder_blocks_review_highlights_highlights::MAX_REVIEWS ),
		'min_rating'   => $uplifters_site_builder_blocks_review_highlights_util::number( $attributes['minRating'] ?? 4, 4, 1, 5 ),
		'category'     => absint( $attributes['categoryId'] ?? 0 ),
		'summary'      => ! isset( $attributes['showSummary'] ) || (bool) $attributes['showSummary'],
		'product_link' => ! isset( $attributes['showProduct'] ) || (bool) $attributes['showProduct'],
		'date'         => ! empty( $attributes['showDate'] ),
		'layout'       => $uplifters_site_builder_blocks_review_highlights_util::choice( $attributes['layout'] ?? 'grid', array( 'grid', 'carousel' ), 'grid' ),
		'lines'        => $uplifters_site_builder_blocks_review_highlights_util::number( $attributes['textLines'] ?? 5, 5, 0, 20 ),
		'autoplay'     => ! isset( $attributes['autoplay'] ) || (bool) $attributes['autoplay'],
		'speed'        => $uplifters_site_builder_blocks_review_highlights_util::number( $attributes['speed'] ?? 6000, 6000, 2000, 20000 ),
		'shadow'       => $uplifters_site_builder_blocks_review_highlights_util::choice( $attributes['cardShadow'] ?? 'none', array_keys( $uplifters_site_builder_blocks_review_highlights_util::SHADOWS ), 'none' ),
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_review_highlights_reviews = $uplifters_site_builder_blocks_review_highlights_highlights::reviews(
	(int) $uplifters_site_builder_blocks_review_highlights_args['number'],
	(int) $uplifters_site_builder_blocks_review_highlights_args['min_rating'],
	(int) $uplifters_site_builder_blocks_review_highlights_args['category']
);

if ( ! $uplifters_site_builder_blocks_review_highlights_reviews ) {
	return;
}

$uplifters_site_builder_blocks_review_highlights_carousel = 'carousel' === $uplifters_site_builder_blocks_review_highlights_args['layout'];
$uplifters_site_builder_blocks_review_highlights_summary  = $uplifters_site_builder_blocks_review_highlights_args['summary'] ? $uplifters_site_builder_blocks_review_highlights_highlights::store_summary() : null;

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_review_highlights_values   = array();
$uplifters_site_builder_blocks_review_highlights_previous = array(
	'per_view'     => 3,
	'gap'          => 24,
	'arrows'       => true,
	'dots'         => true,
	'card_bg'      => '#ffffff',
	'card_border'  => '#e5e7eb',
	'card_radius'  => 14,
	'card_padding' => 24,
	'star'         => '#f59e0b',
	'text'         => '#374151',
	'name'         => '#111827',
	'muted'        => '#6b7280',
	'verified'     => '#15803d',
	'text_size'    => 16,
	'name_size'    => 15,
	'summary_size' => 40,
	'arrow_bg'     => '#ffffff',
	'arrow_color'  => '#111827',
	'dot'          => '#d1d5db',
	'dot_active'   => '#111827',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_review_highlights_device ) {
	$uplifters_site_builder_blocks_review_highlights_fallback = $uplifters_site_builder_blocks_review_highlights_previous;

	$uplifters_site_builder_blocks_review_highlights_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_review_highlights_util, $uplifters_site_builder_blocks_review_highlights_device, $uplifters_site_builder_blocks_review_highlights_fallback ) {
		return $uplifters_site_builder_blocks_review_highlights_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_review_highlights_device, $uplifters_site_builder_blocks_review_highlights_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_review_highlights_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_review_highlights_util, $uplifters_site_builder_blocks_review_highlights_get, $uplifters_site_builder_blocks_review_highlights_fallback ): string {
		return $uplifters_site_builder_blocks_review_highlights_util::color( $uplifters_site_builder_blocks_review_highlights_get( $attribute_name, $key ), $uplifters_site_builder_blocks_review_highlights_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_review_highlights_values[ $uplifters_site_builder_blocks_review_highlights_device ] = array(
		'per_view'     => $uplifters_site_builder_blocks_review_highlights_util::number( $uplifters_site_builder_blocks_review_highlights_get( 'columns', 'per_view' ), $uplifters_site_builder_blocks_review_highlights_fallback['per_view'], 1, 6 ),
		'gap'          => $uplifters_site_builder_blocks_review_highlights_util::number( $uplifters_site_builder_blocks_review_highlights_get( 'gap', 'gap' ), $uplifters_site_builder_blocks_review_highlights_fallback['gap'], 0, 80 ),
		'arrows'       => false !== $uplifters_site_builder_blocks_review_highlights_get( 'showArrows', 'arrows' ),
		'dots'         => false !== $uplifters_site_builder_blocks_review_highlights_get( 'showDots', 'dots' ),
		'card_bg'      => $uplifters_site_builder_blocks_review_highlights_color( 'cardBgColor', 'card_bg' ),
		'card_border'  => $uplifters_site_builder_blocks_review_highlights_color( 'cardBorderColor', 'card_border' ),
		'card_radius'  => $uplifters_site_builder_blocks_review_highlights_util::number( $uplifters_site_builder_blocks_review_highlights_get( 'cardRadius', 'card_radius' ), $uplifters_site_builder_blocks_review_highlights_fallback['card_radius'], 0, 60 ),
		'card_padding' => $uplifters_site_builder_blocks_review_highlights_util::number( $uplifters_site_builder_blocks_review_highlights_get( 'cardPadding', 'card_padding' ), $uplifters_site_builder_blocks_review_highlights_fallback['card_padding'], 0, 80 ),
		'star'         => $uplifters_site_builder_blocks_review_highlights_color( 'starColor', 'star' ),
		'text'         => $uplifters_site_builder_blocks_review_highlights_color( 'textColor', 'text' ),
		'name'         => $uplifters_site_builder_blocks_review_highlights_color( 'nameColor', 'name' ),
		'muted'        => $uplifters_site_builder_blocks_review_highlights_color( 'mutedColor', 'muted' ),
		'verified'     => $uplifters_site_builder_blocks_review_highlights_color( 'verifiedColor', 'verified' ),
		'text_font'    => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_review_highlights_util::responsive_value( $attributes, 'textFontFamily', $uplifters_site_builder_blocks_review_highlights_device, 'inherit' )
		) ?: 'inherit',
		'text_size'    => $uplifters_site_builder_blocks_review_highlights_util::number( $uplifters_site_builder_blocks_review_highlights_get( 'textFontSize', 'text_size' ), $uplifters_site_builder_blocks_review_highlights_fallback['text_size'], 10, 32 ),
		'name_size'    => $uplifters_site_builder_blocks_review_highlights_util::number( $uplifters_site_builder_blocks_review_highlights_get( 'nameFontSize', 'name_size' ), $uplifters_site_builder_blocks_review_highlights_fallback['name_size'], 10, 30 ),
		'summary_size' => $uplifters_site_builder_blocks_review_highlights_util::number( $uplifters_site_builder_blocks_review_highlights_get( 'summaryFontSize', 'summary_size' ), $uplifters_site_builder_blocks_review_highlights_fallback['summary_size'], 16, 96 ),
		'arrow_bg'     => $uplifters_site_builder_blocks_review_highlights_color( 'arrowBgColor', 'arrow_bg' ),
		'arrow_color'  => $uplifters_site_builder_blocks_review_highlights_color( 'arrowColor', 'arrow_color' ),
		'dot'          => $uplifters_site_builder_blocks_review_highlights_color( 'dotColor', 'dot' ),
		'dot_active'   => $uplifters_site_builder_blocks_review_highlights_color( 'dotActiveColor', 'dot_active' ),
	);

	$uplifters_site_builder_blocks_review_highlights_previous = $uplifters_site_builder_blocks_review_highlights_values[ $uplifters_site_builder_blocks_review_highlights_device ];
}

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_review_highlights_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-review-highlights-' );
$uplifters_site_builder_blocks_review_highlights_s           = '#' . $uplifters_site_builder_blocks_review_highlights_instance_id;
$uplifters_site_builder_blocks_review_highlights_p           = $uplifters_site_builder_blocks_review_highlights_s . ' .' . $uplifters_site_builder_blocks_review_highlights_prefix . '__';
$uplifters_site_builder_blocks_review_highlights_lines       = (int) $uplifters_site_builder_blocks_review_highlights_args['lines'];

$uplifters_site_builder_blocks_review_highlights_css  = $uplifters_site_builder_blocks_review_highlights_s . ',' . $uplifters_site_builder_blocks_review_highlights_s . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_s . '.alignfull{padding-left:var(--wp--style--root--padding-left,0px);padding-right:var(--wp--style--root--padding-right,0px);}';
$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'summary{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 14px;margin:0 0 28px;text-align:center;}';
$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'average{font-weight:800;line-height:1;}';
$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'stars{position:relative;display:inline-block;font-size:16px;line-height:1;letter-spacing:2px;color:#d1d5db;}';
$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'stars::before{content:"\2605\2605\2605\2605\2605";}';
$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'stars::after{content:"\2605\2605\2605\2605\2605";position:absolute;top:0;left:0;width:var(--uplifters-site-builder-blocks-review-rating,0%);overflow:hidden;white-space:nowrap;}';
$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'summary .' . $uplifters_site_builder_blocks_review_highlights_prefix . '__stars{font-size:22px;}';
$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'count{font-size:14px;}';
$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'list{display:grid;margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'item{display:flex;flex-direction:column;gap:12px;min-width:0;margin:0;border:1px solid;box-shadow:' . $uplifters_site_builder_blocks_review_highlights_util::SHADOWS[ $uplifters_site_builder_blocks_review_highlights_args['shadow'] ] . ';}';
$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'text{margin:0;line-height:1.6;}';
$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'text p{margin:0;}';
$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'text p+p{margin-top:.6em;}';

if ( $uplifters_site_builder_blocks_review_highlights_lines > 0 ) {
	// A few lines on the card; the whole review is still in the page.
	$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'text{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:' . $uplifters_site_builder_blocks_review_highlights_lines . ';line-clamp:' . $uplifters_site_builder_blocks_review_highlights_lines . ';overflow:hidden;}';
}

$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'meta{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;margin-top:auto;font-size:13px;line-height:1.4;}';
$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'author{font-weight:700;}';
$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'verified{display:inline-flex;align-items:center;gap:4px;font-weight:600;}';
$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'verified svg{width:14px;height:14px;fill:currentColor;}';
$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'product{flex-basis:100%;color:inherit;font-weight:600;text-decoration:underline;text-underline-offset:2px;}';

if ( $uplifters_site_builder_blocks_review_highlights_carousel ) {
	$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_slider::base_css( $uplifters_site_builder_blocks_review_highlights_s, $uplifters_site_builder_blocks_review_highlights_prefix );
	$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'controls{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:18px;}';
	$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'controls .' . $uplifters_site_builder_blocks_review_highlights_prefix . '__dots{margin-top:0;}';
	$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'pause{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;margin:0;padding:0;border:1px solid rgba(17,24,39,.2);border-radius:50%;background:transparent;color:inherit;cursor:pointer;}';
	$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'pause[hidden]{display:none;}';
	$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'pause svg{width:14px;height:14px;fill:currentColor;}';
	$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'pause .is-play,' . $uplifters_site_builder_blocks_review_highlights_p . 'pause[data-paused="1"] .is-pause{display:none;}';
	$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'pause[data-paused="1"] .is-play{display:block;}';
}

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_review_highlights_device => $uplifters_site_builder_blocks_review_highlights_media ) {
	$uplifters_site_builder_blocks_review_highlights_v = $uplifters_site_builder_blocks_review_highlights_values[ $uplifters_site_builder_blocks_review_highlights_device ];

	$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_media;
	$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_carousel
		? $uplifters_site_builder_blocks_review_highlights_slider::device_css( $uplifters_site_builder_blocks_review_highlights_s, $uplifters_site_builder_blocks_review_highlights_prefix, $uplifters_site_builder_blocks_review_highlights_v )
		: $uplifters_site_builder_blocks_review_highlights_p . 'list{grid-template-columns:repeat(' . $uplifters_site_builder_blocks_review_highlights_v['per_view'] . ',minmax(0,1fr));gap:' . $uplifters_site_builder_blocks_review_highlights_v['gap'] . 'px;}';
	$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'item{padding:' . $uplifters_site_builder_blocks_review_highlights_v['card_padding'] . 'px;background-color:' . $uplifters_site_builder_blocks_review_highlights_v['card_bg'] . ';border-color:' . $uplifters_site_builder_blocks_review_highlights_v['card_border'] . ';border-radius:' . $uplifters_site_builder_blocks_review_highlights_v['card_radius'] . 'px;}';
	$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'stars::after{color:' . $uplifters_site_builder_blocks_review_highlights_v['star'] . ';}';
	$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'text{color:' . $uplifters_site_builder_blocks_review_highlights_v['text'] . ';font-family:' . $uplifters_site_builder_blocks_review_highlights_v['text_font'] . ';font-size:' . $uplifters_site_builder_blocks_review_highlights_v['text_size'] . 'px;}';
	$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'author,' . $uplifters_site_builder_blocks_review_highlights_p . 'average,' . $uplifters_site_builder_blocks_review_highlights_p . 'product{color:' . $uplifters_site_builder_blocks_review_highlights_v['name'] . ';}';
	$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'author{font-size:' . $uplifters_site_builder_blocks_review_highlights_v['name_size'] . 'px;}';
	$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'meta,' . $uplifters_site_builder_blocks_review_highlights_p . 'count,' . $uplifters_site_builder_blocks_review_highlights_p . 'controls{color:' . $uplifters_site_builder_blocks_review_highlights_v['muted'] . ';}';
	$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'verified{color:' . $uplifters_site_builder_blocks_review_highlights_v['verified'] . ';}';
	$uplifters_site_builder_blocks_review_highlights_css .= $uplifters_site_builder_blocks_review_highlights_p . 'average{font-size:' . $uplifters_site_builder_blocks_review_highlights_v['summary_size'] . 'px;}';
	$uplifters_site_builder_blocks_review_highlights_css .= '' !== $uplifters_site_builder_blocks_review_highlights_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_review_highlights_css );

$uplifters_site_builder_blocks_review_highlights_wrapper = array(
	'id'    => $uplifters_site_builder_blocks_review_highlights_instance_id,
	'class' => $uplifters_site_builder_blocks_review_highlights_prefix . ' is-' . $uplifters_site_builder_blocks_review_highlights_args['layout'],
);

if ( $uplifters_site_builder_blocks_review_highlights_carousel ) {
	$uplifters_site_builder_blocks_review_highlights_wrapper += array(
		'data-loop'      => '1',
		'data-autoplay'  => $uplifters_site_builder_blocks_review_highlights_args['autoplay'] ? '1' : '0',
		'data-speed'     => (string) $uplifters_site_builder_blocks_review_highlights_args['speed'],
		'data-slide-by'  => 'one',
		/* translators: %d: carousel page number, read by screen readers on each dot. */
		'data-dot-label' => __( 'Go to page %d', 'uplifters-site-builder-blocks' ),
	);
}

// The block's Interactivity region; its view module starts on it.
$uplifters_site_builder_blocks_review_highlights_wrapper['data-wp-interactive'] = 'uplifters-site-builder-blocks/review-highlights';
$uplifters_site_builder_blocks_review_highlights_wrapper['data-wp-init']        = 'callbacks.start';

$uplifters_site_builder_blocks_review_highlights_wrapper_attributes = get_block_wrapper_attributes( $uplifters_site_builder_blocks_review_highlights_wrapper );

/* translators: %s: rating, e.g. "4.5". */
$uplifters_site_builder_blocks_review_highlights_rated = __( 'Rated %s out of 5', 'uplifters-site-builder-blocks' );
$uplifters_site_builder_blocks_review_highlights_list  = $uplifters_site_builder_blocks_review_highlights_carousel ? 'track' : 'list';
?>
<section
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_review_highlights_wrapper_attributes, array() );
	?>
	aria-label="<?php esc_attr_e( 'Customer reviews', 'uplifters-site-builder-blocks' ); ?>"
>
	<?php if ( $uplifters_site_builder_blocks_review_highlights_summary && $uplifters_site_builder_blocks_review_highlights_summary['count'] > 0 && $uplifters_site_builder_blocks_review_highlights_summary['average'] > 0 ) : ?>
		<?php
		// One decimal, rounded down, so the store never looks better than it is.
		$uplifters_site_builder_blocks_review_highlights_average = floor( (float) $uplifters_site_builder_blocks_review_highlights_summary['average'] * 10 ) / 10;
		?>
		<div class="uplifters-site-builder-blocks-review-highlights__summary">
			<span class="uplifters-site-builder-blocks-review-highlights__average" aria-hidden="true"><?php echo esc_html( number_format_i18n( $uplifters_site_builder_blocks_review_highlights_average, 1 ) ); ?></span>
			<span
				class="uplifters-site-builder-blocks-review-highlights__stars"
				role="img"
				aria-label="<?php echo esc_attr( sprintf( $uplifters_site_builder_blocks_review_highlights_rated, number_format_i18n( $uplifters_site_builder_blocks_review_highlights_average, 1 ) ) ); ?>"
				style="<?php echo esc_attr( '--uplifters-site-builder-blocks-review-rating:' . round( $uplifters_site_builder_blocks_review_highlights_average / 5 * 100, 2 ) . '%' ); ?>"
			></span>
			<span class="uplifters-site-builder-blocks-review-highlights__count">
				<?php
				echo esc_html(
					sprintf(
						/* translators: %s: number of reviews. */
						_n( 'Based on %s review', 'Based on %s reviews', (int) $uplifters_site_builder_blocks_review_highlights_summary['count'], 'uplifters-site-builder-blocks' ),
						number_format_i18n( (int) $uplifters_site_builder_blocks_review_highlights_summary['count'] )
					)
				);
				?>
			</span>
		</div>
	<?php endif; ?>

	<div class="uplifters-site-builder-blocks-review-highlights__viewport">
		<ul class="uplifters-site-builder-blocks-review-highlights__<?php echo esc_attr( $uplifters_site_builder_blocks_review_highlights_list ); ?>"<?php echo $uplifters_site_builder_blocks_review_highlights_carousel ? ' aria-label="' . esc_attr__( 'Reviews', 'uplifters-site-builder-blocks' ) . '"' : ''; ?>>
			<?php foreach ( $uplifters_site_builder_blocks_review_highlights_reviews as $uplifters_site_builder_blocks_review_highlights_review ) : ?>
				<li class="uplifters-site-builder-blocks-review-highlights__item">
					<span
						class="uplifters-site-builder-blocks-review-highlights__stars"
						role="img"
						aria-label="<?php echo esc_attr( sprintf( $uplifters_site_builder_blocks_review_highlights_rated, number_format_i18n( (int) $uplifters_site_builder_blocks_review_highlights_review['rating'] ) ) ); ?>"
						style="<?php echo esc_attr( '--uplifters-site-builder-blocks-review-rating:' . ( (int) $uplifters_site_builder_blocks_review_highlights_review['rating'] * 20 ) . '%' ); ?>"
					></span>

					<blockquote class="uplifters-site-builder-blocks-review-highlights__text"><?php echo wp_kses_post( $uplifters_site_builder_blocks_review_highlights_review['content'] ); ?></blockquote>

					<div class="uplifters-site-builder-blocks-review-highlights__meta">
						<span class="uplifters-site-builder-blocks-review-highlights__author"><?php echo esc_html( $uplifters_site_builder_blocks_review_highlights_review['author'] ); ?></span>

						<?php if ( $uplifters_site_builder_blocks_review_highlights_review['verified'] ) : ?>
							<span class="uplifters-site-builder-blocks-review-highlights__verified">
								<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M10.067.87a2.89 2.89 0 0 0-4.134 0l-.622.638-.89-.011a2.89 2.89 0 0 0-2.924 2.924l.01.89-.636.622a2.89 2.89 0 0 0 0 4.134l.637.622-.011.89a2.89 2.89 0 0 0 2.924 2.924l.89-.01.622.636a2.89 2.89 0 0 0 4.134 0l.622-.637.89.011a2.89 2.89 0 0 0 2.924-2.924l-.01-.89.636-.622a2.89 2.89 0 0 0 0-4.134l-.637-.622.011-.89a2.89 2.89 0 0 0-2.924-2.924l-.89.01zm.287 5.984-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7 8.793l2.646-2.647a.5.5 0 0 1 .708.708"></path></svg>
								<?php esc_html_e( 'Verified owner', 'uplifters-site-builder-blocks' ); ?>
							</span>
						<?php endif; ?>

						<?php if ( $uplifters_site_builder_blocks_review_highlights_args['date'] ) : ?>
							<span class="uplifters-site-builder-blocks-review-highlights__date"><?php echo esc_html( $uplifters_site_builder_blocks_review_highlights_review['date'] ); ?></span>
						<?php endif; ?>

						<?php if ( $uplifters_site_builder_blocks_review_highlights_args['product_link'] ) : ?>
							<a class="uplifters-site-builder-blocks-review-highlights__product" href="<?php echo esc_url( $uplifters_site_builder_blocks_review_highlights_review['url'] ); ?>">
								<?php
								/* translators: %s: product name. */
								echo esc_html( sprintf( __( 'On %s', 'uplifters-site-builder-blocks' ), $uplifters_site_builder_blocks_review_highlights_review['product'] ) );
								?>
							</a>
						<?php endif; ?>
					</div>
				</li>
			<?php endforeach; ?>
		</ul>

		<?php
		if ( $uplifters_site_builder_blocks_review_highlights_carousel ) {
			echo $uplifters_site_builder_blocks_review_highlights_slider::arrows( $uplifters_site_builder_blocks_review_highlights_prefix, __( 'Previous reviews', 'uplifters-site-builder-blocks' ), __( 'Next reviews', 'uplifters-site-builder-blocks' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped while built.
		}
		?>
	</div>

	<?php if ( $uplifters_site_builder_blocks_review_highlights_carousel ) : ?>
		<div class="uplifters-site-builder-blocks-review-highlights__controls">
			<?php if ( $uplifters_site_builder_blocks_review_highlights_args['autoplay'] ) : ?>
				<?php // Shown by the slider once it plays by itself. ?>
				<button
					type="button"
					class="uplifters-site-builder-blocks-review-highlights__pause"
					data-paused="0"
					aria-label="<?php esc_attr_e( 'Pause the reviews', 'uplifters-site-builder-blocks' ); ?>"
					data-label-pause="<?php esc_attr_e( 'Pause the reviews', 'uplifters-site-builder-blocks' ); ?>"
					data-label-play="<?php esc_attr_e( 'Play the reviews', 'uplifters-site-builder-blocks' ); ?>"
					hidden
				>
					<svg class="is-pause" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M5.5 3.5A1.5 1.5 0 0 1 7 5v6a1.5 1.5 0 0 1-3 0V5a1.5 1.5 0 0 1 1.5-1.5m5 0A1.5 1.5 0 0 1 12 5v6a1.5 1.5 0 0 1-3 0V5a1.5 1.5 0 0 1 1.5-1.5"></path></svg>
					<svg class="is-play" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="m11.596 8.697-6.363 3.692c-.54.313-1.233-.066-1.233-.697V4.308c0-.63.692-1.01 1.233-.696l6.363 3.692a.802.802 0 0 1 0 1.393"></path></svg>
				</button>
			<?php endif; ?>
			<div class="uplifters-site-builder-blocks-review-highlights__dots"></div>
		</div>
	<?php endif; ?>
</section>
