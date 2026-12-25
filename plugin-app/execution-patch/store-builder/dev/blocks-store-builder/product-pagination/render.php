<?php
/**
 * Server-side render callback for the Product Pagination block.
 *
 * The numbered page links of the Product Catalog or Product List it is placed
 * in, with previous and next links. The listing works out its pages and
 * renders this block with them as block context (ProductPagination::
 * render_blocks()): the archive's own /page/2/ links when the grid shows the
 * archive's products, else the listing's own parameter, so two listings on
 * one page never move each other. They are real links, working without
 * JavaScript and followed by search engines; the current page carries
 * aria-current="page".
 *
 * Rendered without that context (WordPress renders inner blocks once on its
 * own, and a listing with one page) it prints nothing.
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

$uplifters_site_builder_blocks_product_pagination_helper = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductPagination::class;
$uplifters_site_builder_blocks_product_pagination_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_product_pagination_prefix = 'uplifters-site-builder-blocks-product-pagination';

$uplifters_site_builder_blocks_product_pagination_paging = $block->context[ $uplifters_site_builder_blocks_product_pagination_helper::CONTEXT ] ?? null;

if ( ! is_array( $uplifters_site_builder_blocks_product_pagination_paging ) || (int) ( $uplifters_site_builder_blocks_product_pagination_paging['total'] ?? 0 ) < 2 ) {
	return;
}

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_product_pagination_args = (array) apply_filters(
	'uplifters_site_builder_blocks_product_pagination_render_args',
	array(
		'prev_next' => ! isset( $attributes['showPrevNext'] ) || (bool) $attributes['showPrevNext'],
		'mid_size'  => $uplifters_site_builder_blocks_product_pagination_util::number( $attributes['midSize'] ?? 1, 1, 0, 5 ),
		'shape'     => $uplifters_site_builder_blocks_product_pagination_util::choice( $attributes['shape'] ?? 'rounded', array( 'rounded', 'square', 'pill' ), 'rounded' ),
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_product_pagination_links = $uplifters_site_builder_blocks_product_pagination_helper::links(
	(int) $uplifters_site_builder_blocks_product_pagination_paging['total'],
	(int) ( $uplifters_site_builder_blocks_product_pagination_paging['current'] ?? 1 ),
	(string) ( $uplifters_site_builder_blocks_product_pagination_paging['arg'] ?? '' ),
	$uplifters_site_builder_blocks_product_pagination_prefix,
	$uplifters_site_builder_blocks_product_pagination_args
);

if ( '' === $uplifters_site_builder_blocks_product_pagination_links ) {
	return;
}

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_product_pagination_values   = array();
$uplifters_site_builder_blocks_product_pagination_previous = array(
	'align'       => 'center',
	'margin'      => 32,
	'gap'         => 6,
	'size'        => 38,
	'text'        => '#111827',
	'bg'          => '#ffffff',
	'border'      => '#e5e7eb',
	'active_bg'   => '#111827',
	'active_text' => '#ffffff',
	'font_size'   => 14,
	'font_weight' => '600',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_product_pagination_device ) {
	$uplifters_site_builder_blocks_product_pagination_fallback = $uplifters_site_builder_blocks_product_pagination_previous;

	$uplifters_site_builder_blocks_product_pagination_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_product_pagination_util, $uplifters_site_builder_blocks_product_pagination_device, $uplifters_site_builder_blocks_product_pagination_fallback ) {
		return $uplifters_site_builder_blocks_product_pagination_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_product_pagination_device, $uplifters_site_builder_blocks_product_pagination_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_product_pagination_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_product_pagination_util, $uplifters_site_builder_blocks_product_pagination_get, $uplifters_site_builder_blocks_product_pagination_fallback ): string {
		return $uplifters_site_builder_blocks_product_pagination_util::color( $uplifters_site_builder_blocks_product_pagination_get( $attribute_name, $key ), $uplifters_site_builder_blocks_product_pagination_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_product_pagination_values[ $uplifters_site_builder_blocks_product_pagination_device ] = array(
		'align'       => $uplifters_site_builder_blocks_product_pagination_util::choice( $uplifters_site_builder_blocks_product_pagination_get( 'alignment', 'align' ), array_keys( $uplifters_site_builder_blocks_product_pagination_util::JUSTIFY ), $uplifters_site_builder_blocks_product_pagination_fallback['align'] ),
		'margin'      => $uplifters_site_builder_blocks_product_pagination_util::number( $uplifters_site_builder_blocks_product_pagination_get( 'marginTop', 'margin' ), $uplifters_site_builder_blocks_product_pagination_fallback['margin'], 0, 120 ),
		'gap'         => $uplifters_site_builder_blocks_product_pagination_util::number( $uplifters_site_builder_blocks_product_pagination_get( 'gap', 'gap' ), $uplifters_site_builder_blocks_product_pagination_fallback['gap'], 0, 40 ),
		'size'        => $uplifters_site_builder_blocks_product_pagination_util::number( $uplifters_site_builder_blocks_product_pagination_get( 'size', 'size' ), $uplifters_site_builder_blocks_product_pagination_fallback['size'], 24, 64 ),
		'text'        => $uplifters_site_builder_blocks_product_pagination_color( 'textColor', 'text' ),
		'bg'          => $uplifters_site_builder_blocks_product_pagination_color( 'bgColor', 'bg' ),
		'border'      => $uplifters_site_builder_blocks_product_pagination_color( 'borderColor', 'border' ),
		'active_bg'   => $uplifters_site_builder_blocks_product_pagination_color( 'activeBgColor', 'active_bg' ),
		'active_text' => $uplifters_site_builder_blocks_product_pagination_color( 'activeTextColor', 'active_text' ),
		'font'        => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_product_pagination_util::responsive_value( $attributes, 'fontFamily', $uplifters_site_builder_blocks_product_pagination_device, 'inherit' )
		) ?: 'inherit',
		'font_size'   => $uplifters_site_builder_blocks_product_pagination_util::number( $uplifters_site_builder_blocks_product_pagination_get( 'fontSize', 'font_size' ), $uplifters_site_builder_blocks_product_pagination_fallback['font_size'], 10, 30 ),
		'font_weight' => $uplifters_site_builder_blocks_product_pagination_util::choice( (string) $uplifters_site_builder_blocks_product_pagination_get( 'fontWeight', 'font_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_product_pagination_fallback['font_weight'] ),
	);

	$uplifters_site_builder_blocks_product_pagination_previous = $uplifters_site_builder_blocks_product_pagination_values[ $uplifters_site_builder_blocks_product_pagination_device ];
}

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_product_pagination_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-product-pagination-' );
$uplifters_site_builder_blocks_product_pagination_s           = '#' . $uplifters_site_builder_blocks_product_pagination_instance_id;
$uplifters_site_builder_blocks_product_pagination_p           = $uplifters_site_builder_blocks_product_pagination_s . ' .' . $uplifters_site_builder_blocks_product_pagination_prefix . '__';
$uplifters_site_builder_blocks_product_pagination_radius      = array(
	'rounded' => '8px',
	'square'  => '0',
	'pill'    => '999px',
)[ $uplifters_site_builder_blocks_product_pagination_args['shape'] ] ?? '8px';

$uplifters_site_builder_blocks_product_pagination_css  = $uplifters_site_builder_blocks_product_pagination_p . 'pages{display:flex;flex-wrap:wrap;list-style:none;margin:0;padding:0;}';
$uplifters_site_builder_blocks_product_pagination_css .= $uplifters_site_builder_blocks_product_pagination_p . 'pages li{margin:0;}';
$uplifters_site_builder_blocks_product_pagination_css .= $uplifters_site_builder_blocks_product_pagination_p . 'pages .page-numbers{display:inline-flex;align-items:center;justify-content:center;padding:0 12px;border:1px solid;border-radius:' . $uplifters_site_builder_blocks_product_pagination_radius . ';line-height:1;text-decoration:none;transition:border-color .2s ease,background-color .2s ease;}';
$uplifters_site_builder_blocks_product_pagination_css .= $uplifters_site_builder_blocks_product_pagination_p . 'pages .page-numbers.dots{border-color:transparent !important;background:transparent !important;}';
$uplifters_site_builder_blocks_product_pagination_css .= $uplifters_site_builder_blocks_product_pagination_p . 'pages a.page-numbers:focus-visible{outline:2px solid currentColor;outline-offset:2px;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_product_pagination_device => $uplifters_site_builder_blocks_product_pagination_media ) {
	$uplifters_site_builder_blocks_product_pagination_v = $uplifters_site_builder_blocks_product_pagination_values[ $uplifters_site_builder_blocks_product_pagination_device ];

	$uplifters_site_builder_blocks_product_pagination_css .= $uplifters_site_builder_blocks_product_pagination_media;
	$uplifters_site_builder_blocks_product_pagination_css .= $uplifters_site_builder_blocks_product_pagination_s . '{margin-top:' . $uplifters_site_builder_blocks_product_pagination_v['margin'] . 'px;}';
	$uplifters_site_builder_blocks_product_pagination_css .= $uplifters_site_builder_blocks_product_pagination_p . 'pages{justify-content:' . $uplifters_site_builder_blocks_product_pagination_util::JUSTIFY[ $uplifters_site_builder_blocks_product_pagination_v['align'] ] . ';gap:' . $uplifters_site_builder_blocks_product_pagination_v['gap'] . 'px;}';
	$uplifters_site_builder_blocks_product_pagination_css .= $uplifters_site_builder_blocks_product_pagination_p . 'pages .page-numbers{min-width:' . $uplifters_site_builder_blocks_product_pagination_v['size'] . 'px;height:' . $uplifters_site_builder_blocks_product_pagination_v['size'] . 'px;color:' . $uplifters_site_builder_blocks_product_pagination_v['text'] . ';background-color:' . $uplifters_site_builder_blocks_product_pagination_v['bg'] . ';border-color:' . $uplifters_site_builder_blocks_product_pagination_v['border'] . ';font-family:' . $uplifters_site_builder_blocks_product_pagination_v['font'] . ';font-size:' . $uplifters_site_builder_blocks_product_pagination_v['font_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_product_pagination_v['font_weight'] . ';}';
	$uplifters_site_builder_blocks_product_pagination_css .= $uplifters_site_builder_blocks_product_pagination_p . 'pages a.page-numbers:hover{border-color:' . $uplifters_site_builder_blocks_product_pagination_v['active_bg'] . ';}';
	$uplifters_site_builder_blocks_product_pagination_css .= $uplifters_site_builder_blocks_product_pagination_p . 'pages .page-numbers.current{background-color:' . $uplifters_site_builder_blocks_product_pagination_v['active_bg'] . ';border-color:' . $uplifters_site_builder_blocks_product_pagination_v['active_bg'] . ';color:' . $uplifters_site_builder_blocks_product_pagination_v['active_text'] . ';}';
	$uplifters_site_builder_blocks_product_pagination_css .= '' !== $uplifters_site_builder_blocks_product_pagination_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_product_pagination_css );

$uplifters_site_builder_blocks_product_pagination_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'    => $uplifters_site_builder_blocks_product_pagination_instance_id,
		'class' => $uplifters_site_builder_blocks_product_pagination_prefix,
	)
);
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_product_pagination_wrapper_attributes, array() );
	?>
>
	<?php
	// ProductPagination::links() escapes everything it prints.
	echo $uplifters_site_builder_blocks_product_pagination_links; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	?>
</div>
