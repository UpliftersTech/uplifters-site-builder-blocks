<?php
/**
 * Server-side render callback for the Selected Filters block.
 *
 * The filters in use on the shop, a product archive or product search, one
 * chip each: a category from the filters' dropdown, each attribute value, the
 * price range, the rating, stock and "on sale" (ShopFilters::active()). Each
 * chip is a link to the same page without that filter, named for what it
 * removes ("Remove filter: Color: Red"), and "Clear all" goes back to the
 * page with no filters, keeping its sorting. Plain links: they work without
 * JavaScript and the page reloads with the products and the other filter
 * blocks updated. With no filter in use the block renders nothing.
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

if ( ! function_exists( 'wc_get_product' ) || ! \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductArchiveQuery::is_archive() ) {
	return;
}

$uplifters_site_builder_blocks_selected_filters_util    = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_selected_filters_filters = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\FilterEnhance\ShopFilters::class;
$uplifters_site_builder_blocks_selected_filters_prefix  = 'uplifters-site-builder-blocks-selected-filters';

$uplifters_site_builder_blocks_selected_filters_active = $uplifters_site_builder_blocks_selected_filters_filters::active();

if ( ! $uplifters_site_builder_blocks_selected_filters_active ) {
	return;
}

$uplifters_site_builder_blocks_selected_filters_style = $uplifters_site_builder_blocks_selected_filters_util::choice( $attributes['chipStyle'] ?? 'pill', array( 'pill', 'outline', 'minimal' ), 'pill' );
$uplifters_site_builder_blocks_selected_filters_label = trim( (string) ( $attributes['label'] ?? '' ) );
$uplifters_site_builder_blocks_selected_filters_clear = ! isset( $attributes['showClearAll'] ) || (bool) $attributes['showClearAll'];

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_selected_filters_values   = array();
$uplifters_site_builder_blocks_selected_filters_previous = array(
	'align'       => 'left',
	'gap'         => 8,
	'chip_bg'     => '#f3f4f6',
	'chip_text'   => '#111827',
	'chip_border' => '#d1d5db',
	'clear'       => '#111827',
	'label'       => '#6b7280',
	'font_size'   => 14,
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_selected_filters_device ) {
	$uplifters_site_builder_blocks_selected_filters_fallback = $uplifters_site_builder_blocks_selected_filters_previous;

	$uplifters_site_builder_blocks_selected_filters_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_selected_filters_util, $uplifters_site_builder_blocks_selected_filters_device, $uplifters_site_builder_blocks_selected_filters_fallback ) {
		return $uplifters_site_builder_blocks_selected_filters_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_selected_filters_device, $uplifters_site_builder_blocks_selected_filters_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_selected_filters_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_selected_filters_util, $uplifters_site_builder_blocks_selected_filters_get, $uplifters_site_builder_blocks_selected_filters_fallback ): string {
		return $uplifters_site_builder_blocks_selected_filters_util::color( $uplifters_site_builder_blocks_selected_filters_get( $attribute_name, $key ), $uplifters_site_builder_blocks_selected_filters_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_selected_filters_values[ $uplifters_site_builder_blocks_selected_filters_device ] = array(
		'align'       => $uplifters_site_builder_blocks_selected_filters_util::choice( $uplifters_site_builder_blocks_selected_filters_get( 'alignment', 'align' ), array_keys( $uplifters_site_builder_blocks_selected_filters_util::JUSTIFY ), $uplifters_site_builder_blocks_selected_filters_fallback['align'] ),
		'gap'         => $uplifters_site_builder_blocks_selected_filters_util::number( $uplifters_site_builder_blocks_selected_filters_get( 'gap', 'gap' ), $uplifters_site_builder_blocks_selected_filters_fallback['gap'], 0, 40 ),
		'chip_bg'     => $uplifters_site_builder_blocks_selected_filters_color( 'chipBgColor', 'chip_bg' ),
		'chip_text'   => $uplifters_site_builder_blocks_selected_filters_color( 'chipTextColor', 'chip_text' ),
		'chip_border' => $uplifters_site_builder_blocks_selected_filters_color( 'chipBorderColor', 'chip_border' ),
		'clear'       => $uplifters_site_builder_blocks_selected_filters_color( 'clearColor', 'clear' ),
		'label'       => $uplifters_site_builder_blocks_selected_filters_color( 'labelColor', 'label' ),
		'font'        => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_selected_filters_util::responsive_value( $attributes, 'fontFamily', $uplifters_site_builder_blocks_selected_filters_device, 'inherit' )
		) ?: 'inherit',
		'font_size'   => $uplifters_site_builder_blocks_selected_filters_util::number( $uplifters_site_builder_blocks_selected_filters_get( 'fontSize', 'font_size' ), $uplifters_site_builder_blocks_selected_filters_fallback['font_size'], 10, 30 ),
	);

	$uplifters_site_builder_blocks_selected_filters_previous = $uplifters_site_builder_blocks_selected_filters_values[ $uplifters_site_builder_blocks_selected_filters_device ];
}

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_selected_filters_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-selected-filters-' );
$uplifters_site_builder_blocks_selected_filters_s           = '#' . $uplifters_site_builder_blocks_selected_filters_instance_id;
$uplifters_site_builder_blocks_selected_filters_p           = $uplifters_site_builder_blocks_selected_filters_s . ' .' . $uplifters_site_builder_blocks_selected_filters_prefix . '__';

$uplifters_site_builder_blocks_selected_filters_css  = $uplifters_site_builder_blocks_selected_filters_s . '{display:flex;flex-wrap:wrap;align-items:center;}';
$uplifters_site_builder_blocks_selected_filters_css .= $uplifters_site_builder_blocks_selected_filters_p . 'label{margin:0;font-weight:600;}';
$uplifters_site_builder_blocks_selected_filters_css .= $uplifters_site_builder_blocks_selected_filters_p . 'list{display:flex;flex-wrap:wrap;margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_selected_filters_css .= $uplifters_site_builder_blocks_selected_filters_p . 'list li{margin:0;}';
$uplifters_site_builder_blocks_selected_filters_css .= $uplifters_site_builder_blocks_selected_filters_p . 'chip{display:inline-flex;align-items:center;gap:6px;min-height:32px;padding:0 10px 0 12px;border:1px solid transparent;line-height:1.2;text-decoration:none;}';
$uplifters_site_builder_blocks_selected_filters_css .= $uplifters_site_builder_blocks_selected_filters_p . 'chip svg{width:14px;height:14px;flex:none;fill:currentColor;opacity:.7;}';
$uplifters_site_builder_blocks_selected_filters_css .= $uplifters_site_builder_blocks_selected_filters_p . 'chip:hover svg,' . $uplifters_site_builder_blocks_selected_filters_p . 'chip:focus-visible svg{opacity:1;}';
$uplifters_site_builder_blocks_selected_filters_css .= $uplifters_site_builder_blocks_selected_filters_p . 'chip:focus-visible,' . $uplifters_site_builder_blocks_selected_filters_p . 'clear:focus-visible{outline:2px solid currentColor;outline-offset:2px;}';
$uplifters_site_builder_blocks_selected_filters_css .= $uplifters_site_builder_blocks_selected_filters_p . 'clear{font-weight:600;text-decoration:underline;text-underline-offset:2px;}';
$uplifters_site_builder_blocks_selected_filters_css .= $uplifters_site_builder_blocks_selected_filters_p . 'chip{border-radius:' . ( 'minimal' === $uplifters_site_builder_blocks_selected_filters_style ? '4px' : '999px' ) . ';}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_selected_filters_device => $uplifters_site_builder_blocks_selected_filters_media ) {
	$uplifters_site_builder_blocks_selected_filters_v = $uplifters_site_builder_blocks_selected_filters_values[ $uplifters_site_builder_blocks_selected_filters_device ];

	$uplifters_site_builder_blocks_selected_filters_css .= $uplifters_site_builder_blocks_selected_filters_media;
	$uplifters_site_builder_blocks_selected_filters_css .= $uplifters_site_builder_blocks_selected_filters_s . '{justify-content:' . $uplifters_site_builder_blocks_selected_filters_util::JUSTIFY[ $uplifters_site_builder_blocks_selected_filters_v['align'] ] . ';gap:' . $uplifters_site_builder_blocks_selected_filters_v['gap'] . 'px;font-family:' . $uplifters_site_builder_blocks_selected_filters_v['font'] . ';font-size:' . $uplifters_site_builder_blocks_selected_filters_v['font_size'] . 'px;}';
	$uplifters_site_builder_blocks_selected_filters_css .= $uplifters_site_builder_blocks_selected_filters_p . 'list{gap:' . $uplifters_site_builder_blocks_selected_filters_v['gap'] . 'px;}';
	$uplifters_site_builder_blocks_selected_filters_css .= $uplifters_site_builder_blocks_selected_filters_p . 'label{color:' . $uplifters_site_builder_blocks_selected_filters_v['label'] . ';}';
	$uplifters_site_builder_blocks_selected_filters_css .= $uplifters_site_builder_blocks_selected_filters_p . 'clear{color:' . $uplifters_site_builder_blocks_selected_filters_v['clear'] . ';}';

	if ( 'pill' === $uplifters_site_builder_blocks_selected_filters_style ) {
		$uplifters_site_builder_blocks_selected_filters_css .= $uplifters_site_builder_blocks_selected_filters_p . 'chip{background-color:' . $uplifters_site_builder_blocks_selected_filters_v['chip_bg'] . ';color:' . $uplifters_site_builder_blocks_selected_filters_v['chip_text'] . ';}';
	} elseif ( 'outline' === $uplifters_site_builder_blocks_selected_filters_style ) {
		$uplifters_site_builder_blocks_selected_filters_css .= $uplifters_site_builder_blocks_selected_filters_p . 'chip{background-color:transparent;border-color:' . $uplifters_site_builder_blocks_selected_filters_v['chip_border'] . ';color:' . $uplifters_site_builder_blocks_selected_filters_v['chip_text'] . ';}';
	} else {
		$uplifters_site_builder_blocks_selected_filters_css .= $uplifters_site_builder_blocks_selected_filters_p . 'chip{padding-left:4px;padding-right:4px;background-color:transparent;color:' . $uplifters_site_builder_blocks_selected_filters_v['chip_text'] . ';}';
	}

	$uplifters_site_builder_blocks_selected_filters_css .= '' !== $uplifters_site_builder_blocks_selected_filters_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_selected_filters_css );

$uplifters_site_builder_blocks_selected_filters_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'         => $uplifters_site_builder_blocks_selected_filters_instance_id,
		'class'      => $uplifters_site_builder_blocks_selected_filters_prefix . ' is-' . $uplifters_site_builder_blocks_selected_filters_style,
		'aria-label' => '' !== $uplifters_site_builder_blocks_selected_filters_label ? $uplifters_site_builder_blocks_selected_filters_label : __( 'Selected filters', 'uplifters-site-builder-blocks' ),
	)
);
?>
<nav
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_selected_filters_wrapper_attributes, array() );
	?>
>
	<?php if ( '' !== $uplifters_site_builder_blocks_selected_filters_label ) : ?>
		<p class="uplifters-site-builder-blocks-selected-filters__label" aria-hidden="true"><?php echo esc_html( $uplifters_site_builder_blocks_selected_filters_label ); ?></p>
	<?php endif; ?>

	<ul class="uplifters-site-builder-blocks-selected-filters__list">
		<?php foreach ( $uplifters_site_builder_blocks_selected_filters_active as $uplifters_site_builder_blocks_selected_filters_filter ) : ?>
			<li>
				<a
					class="uplifters-site-builder-blocks-selected-filters__chip is-<?php echo esc_attr( $uplifters_site_builder_blocks_selected_filters_filter['type'] ); ?>"
					href="<?php echo esc_url( $uplifters_site_builder_blocks_selected_filters_filter['url'] ); ?>"
					rel="nofollow"
					aria-label="<?php echo esc_attr( sprintf( /* translators: %s: the filter, e.g. "Color: Red". */ __( 'Remove filter: %s', 'uplifters-site-builder-blocks' ), $uplifters_site_builder_blocks_selected_filters_filter['label'] ) ); ?>"
				>
					<span><?php echo esc_html( $uplifters_site_builder_blocks_selected_filters_filter['label'] ); ?></span>
					<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"></path></svg>
				</a>
			</li>
		<?php endforeach; ?>
	</ul>

	<?php if ( $uplifters_site_builder_blocks_selected_filters_clear ) : ?>
		<a class="uplifters-site-builder-blocks-selected-filters__clear" href="<?php echo esc_url( $uplifters_site_builder_blocks_selected_filters_filters::clear_url() ); ?>" rel="nofollow"><?php esc_html_e( 'Clear all', 'uplifters-site-builder-blocks' ); ?></a>
	<?php endif; ?>
</nav>
