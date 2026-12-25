<?php
/**
 * Server-side render callback for the Results Summary block.
 *
 * How many products the shop, category, tag or brand archive or product
 * search found: "Showing 1–12 of 48 products", "48 products", or the count
 * in a badge. The numbers are the archive's main query, the one a Product
 * Catalog that inherits it shows, after sorting, filters and paging
 * (ShopFilters::results()). Elsewhere the block renders nothing.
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

$uplifters_site_builder_blocks_results_summary_util    = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_results_summary_results = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\FilterEnhance\ShopFilters::results();
$uplifters_site_builder_blocks_results_summary_prefix  = 'uplifters-site-builder-blocks-results-summary';

if ( null === $uplifters_site_builder_blocks_results_summary_results ) {
	return;
}

$uplifters_site_builder_blocks_results_summary_format = $uplifters_site_builder_blocks_results_summary_util::choice( $attributes['format'] ?? 'range', array( 'range', 'count', 'badge' ), 'range' );
$uplifters_site_builder_blocks_results_summary_total  = (int) $uplifters_site_builder_blocks_results_summary_results['total'];

if ( 'range' === $uplifters_site_builder_blocks_results_summary_format && $uplifters_site_builder_blocks_results_summary_total > $uplifters_site_builder_blocks_results_summary_results['last'] - $uplifters_site_builder_blocks_results_summary_results['first'] + 1 ) {
	$uplifters_site_builder_blocks_results_summary_text = sprintf(
		/* translators: 1: first product shown, 2: last product shown, 3: products found. */
		_n( 'Showing %1$s–%2$s of %3$s product', 'Showing %1$s–%2$s of %3$s products', $uplifters_site_builder_blocks_results_summary_total, 'uplifters-site-builder-blocks' ),
		number_format_i18n( $uplifters_site_builder_blocks_results_summary_results['first'] ),
		number_format_i18n( $uplifters_site_builder_blocks_results_summary_results['last'] ),
		number_format_i18n( $uplifters_site_builder_blocks_results_summary_total )
	);
} elseif ( 'range' === $uplifters_site_builder_blocks_results_summary_format && $uplifters_site_builder_blocks_results_summary_total > 1 ) {
	$uplifters_site_builder_blocks_results_summary_text = sprintf(
		/* translators: %s: products found. */
		__( 'Showing all %s products', 'uplifters-site-builder-blocks' ),
		number_format_i18n( $uplifters_site_builder_blocks_results_summary_total )
	);
} elseif ( 'range' === $uplifters_site_builder_blocks_results_summary_format && 1 === $uplifters_site_builder_blocks_results_summary_total ) {
	$uplifters_site_builder_blocks_results_summary_text = __( 'Showing the single product', 'uplifters-site-builder-blocks' );
} elseif ( 0 === $uplifters_site_builder_blocks_results_summary_total ) {
	$uplifters_site_builder_blocks_results_summary_text = __( 'No products found', 'uplifters-site-builder-blocks' );
} else {
	$uplifters_site_builder_blocks_results_summary_text = sprintf(
		/* translators: %s: products found. */
		_n( '%s product', '%s products', $uplifters_site_builder_blocks_results_summary_total, 'uplifters-site-builder-blocks' ),
		number_format_i18n( $uplifters_site_builder_blocks_results_summary_total )
	);
}

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_results_summary_values   = array();
$uplifters_site_builder_blocks_results_summary_previous = array(
	'align'        => 'left',
	'text'         => '#4b5563',
	'badge_bg'     => '#f3f4f6',
	'badge_text'   => '#111827',
	'badge_radius' => 999,
	'font_size'    => 14,
	'font_weight'  => '500',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_results_summary_device ) {
	$uplifters_site_builder_blocks_results_summary_fallback = $uplifters_site_builder_blocks_results_summary_previous;

	$uplifters_site_builder_blocks_results_summary_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_results_summary_util, $uplifters_site_builder_blocks_results_summary_device, $uplifters_site_builder_blocks_results_summary_fallback ) {
		return $uplifters_site_builder_blocks_results_summary_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_results_summary_device, $uplifters_site_builder_blocks_results_summary_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_results_summary_values[ $uplifters_site_builder_blocks_results_summary_device ] = array(
		'align'        => $uplifters_site_builder_blocks_results_summary_util::choice( $uplifters_site_builder_blocks_results_summary_get( 'alignment', 'align' ), array_keys( $uplifters_site_builder_blocks_results_summary_util::JUSTIFY ), $uplifters_site_builder_blocks_results_summary_fallback['align'] ),
		'text'         => $uplifters_site_builder_blocks_results_summary_util::color( $uplifters_site_builder_blocks_results_summary_get( 'textColor', 'text' ), $uplifters_site_builder_blocks_results_summary_fallback['text'] ),
		'badge_bg'     => $uplifters_site_builder_blocks_results_summary_util::color( $uplifters_site_builder_blocks_results_summary_get( 'badgeBgColor', 'badge_bg' ), $uplifters_site_builder_blocks_results_summary_fallback['badge_bg'] ),
		'badge_text'   => $uplifters_site_builder_blocks_results_summary_util::color( $uplifters_site_builder_blocks_results_summary_get( 'badgeTextColor', 'badge_text' ), $uplifters_site_builder_blocks_results_summary_fallback['badge_text'] ),
		'badge_radius' => $uplifters_site_builder_blocks_results_summary_util::number( $uplifters_site_builder_blocks_results_summary_get( 'badgeRadius', 'badge_radius' ), $uplifters_site_builder_blocks_results_summary_fallback['badge_radius'], 0, 999 ),
		'font'         => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_results_summary_util::responsive_value( $attributes, 'fontFamily', $uplifters_site_builder_blocks_results_summary_device, 'inherit' )
		) ?: 'inherit',
		'font_size'    => $uplifters_site_builder_blocks_results_summary_util::number( $uplifters_site_builder_blocks_results_summary_get( 'fontSize', 'font_size' ), $uplifters_site_builder_blocks_results_summary_fallback['font_size'], 10, 30 ),
		'font_weight'  => $uplifters_site_builder_blocks_results_summary_util::choice( (string) $uplifters_site_builder_blocks_results_summary_get( 'fontWeight', 'font_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_results_summary_fallback['font_weight'] ),
	);

	$uplifters_site_builder_blocks_results_summary_previous = $uplifters_site_builder_blocks_results_summary_values[ $uplifters_site_builder_blocks_results_summary_device ];
}

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_results_summary_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-results-summary-' );
$uplifters_site_builder_blocks_results_summary_s           = '#' . $uplifters_site_builder_blocks_results_summary_instance_id;
$uplifters_site_builder_blocks_results_summary_badge       = 'badge' === $uplifters_site_builder_blocks_results_summary_format;

$uplifters_site_builder_blocks_results_summary_css = $uplifters_site_builder_blocks_results_summary_s . '{margin:0;line-height:1.4;}';

if ( $uplifters_site_builder_blocks_results_summary_badge ) {
	$uplifters_site_builder_blocks_results_summary_css .= $uplifters_site_builder_blocks_results_summary_s . ' .' . $uplifters_site_builder_blocks_results_summary_prefix . '__badge{display:inline-flex;align-items:center;padding:4px 12px;}';
}

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_results_summary_device => $uplifters_site_builder_blocks_results_summary_media ) {
	$uplifters_site_builder_blocks_results_summary_v = $uplifters_site_builder_blocks_results_summary_values[ $uplifters_site_builder_blocks_results_summary_device ];

	$uplifters_site_builder_blocks_results_summary_css .= $uplifters_site_builder_blocks_results_summary_media;
	$uplifters_site_builder_blocks_results_summary_css .= $uplifters_site_builder_blocks_results_summary_s . '{text-align:' . $uplifters_site_builder_blocks_results_summary_v['align'] . ';color:' . $uplifters_site_builder_blocks_results_summary_v['text'] . ';font-family:' . $uplifters_site_builder_blocks_results_summary_v['font'] . ';font-size:' . $uplifters_site_builder_blocks_results_summary_v['font_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_results_summary_v['font_weight'] . ';}';
	$uplifters_site_builder_blocks_results_summary_css .= $uplifters_site_builder_blocks_results_summary_badge ? $uplifters_site_builder_blocks_results_summary_s . ' .' . $uplifters_site_builder_blocks_results_summary_prefix . '__badge{background-color:' . $uplifters_site_builder_blocks_results_summary_v['badge_bg'] . ';color:' . $uplifters_site_builder_blocks_results_summary_v['badge_text'] . ';border-radius:' . $uplifters_site_builder_blocks_results_summary_v['badge_radius'] . 'px;}' : '';
	$uplifters_site_builder_blocks_results_summary_css .= '' !== $uplifters_site_builder_blocks_results_summary_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_results_summary_css );

$uplifters_site_builder_blocks_results_summary_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'    => $uplifters_site_builder_blocks_results_summary_instance_id,
		'class' => $uplifters_site_builder_blocks_results_summary_prefix . ' is-' . $uplifters_site_builder_blocks_results_summary_format,
	)
);
?>
<p
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_results_summary_wrapper_attributes, array() );
	?>
	role="status"
>
	<?php if ( $uplifters_site_builder_blocks_results_summary_badge ) : ?>
		<span class="uplifters-site-builder-blocks-results-summary__badge"><?php echo esc_html( $uplifters_site_builder_blocks_results_summary_text ); ?></span>
	<?php else : ?>
		<?php echo esc_html( $uplifters_site_builder_blocks_results_summary_text ); ?>
	<?php endif; ?>
</p>
