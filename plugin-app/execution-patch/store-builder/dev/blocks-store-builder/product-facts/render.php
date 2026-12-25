<?php
/**
 * Server-side render callback for the Product Facts block.
 *
 * The product's SKU, categories, tags and brand (ProductFacts), each part on
 * or off, in the order set, with its own label. Terms link to their archives
 * unless Link terms is off. A part with nothing in it prints nothing, not
 * even its label, and with every part empty the block prints nothing.
 *
 * Layouts (per device): inline (the parts in a row, with the separator
 * between them), stacked (one part per line), or label above value. Muted
 * labels draws the labels lighter than the values. No script.
 *
 * Sharing the product is the site module's Social Share Buttons, used as it is:
 * on a product template it shares the product (the single product pattern
 * puts the two together).
 *
 * The product is the one the block is placed with (ProductContext). The CSS
 * is keyed by the style attributes and attached once (ProductBlocksStyle).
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

$uplifters_site_builder_blocks_product_facts_product = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductContext::product( $block );

if ( ! $uplifters_site_builder_blocks_product_facts_product ) {
	return;
}

$uplifters_site_builder_blocks_product_facts_helper = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductFacts::class;
$uplifters_site_builder_blocks_product_facts_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_product_facts_prefix = 'uplifters-site-builder-blocks-product-facts';
$uplifters_site_builder_blocks_product_facts_facts  = $uplifters_site_builder_blocks_product_facts_helper::facts( $uplifters_site_builder_blocks_product_facts_product );
$uplifters_site_builder_blocks_product_facts_link   = ! isset( $attributes['linkTerms'] ) || (bool) $attributes['linkTerms'];

$uplifters_site_builder_blocks_product_facts_shown = array();

foreach ( $uplifters_site_builder_blocks_product_facts_helper::parts( $attributes['parts'] ?? array() ) as $uplifters_site_builder_blocks_product_facts_part ) {
	$uplifters_site_builder_blocks_product_facts_items = $uplifters_site_builder_blocks_product_facts_facts[ $uplifters_site_builder_blocks_product_facts_part['key'] ] ?? array();

	if ( ! $uplifters_site_builder_blocks_product_facts_part['show'] || ! $uplifters_site_builder_blocks_product_facts_items ) {
		continue;
	}

	$uplifters_site_builder_blocks_product_facts_shown[] = array(
		'key'   => $uplifters_site_builder_blocks_product_facts_part['key'],
		'label' => '' !== $uplifters_site_builder_blocks_product_facts_part['label']
			? $uplifters_site_builder_blocks_product_facts_part['label']
			: $uplifters_site_builder_blocks_product_facts_helper::default_label( $uplifters_site_builder_blocks_product_facts_part['key'], count( $uplifters_site_builder_blocks_product_facts_items ) ),
		'items' => $uplifters_site_builder_blocks_product_facts_items,
	);
}

if ( ! $uplifters_site_builder_blocks_product_facts_shown ) {
	return;
}

$uplifters_site_builder_blocks_product_facts_separator = $uplifters_site_builder_blocks_product_facts_util::choice( $attributes['separator'] ?? '·', array( '·', '|', '/', 'none' ), '·' );
$uplifters_site_builder_blocks_product_facts_muted     = ! isset( $attributes['mutedLabels'] ) || (bool) $attributes['mutedLabels'];

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_product_facts_values   = array();
$uplifters_site_builder_blocks_product_facts_previous = array(
	'layout'       => 'inline',
	'label_size'   => 14,
	'label_weight' => '600',
	'value_size'   => 14,
	'value_weight' => '400',
	'label'        => '#111827',
	'value'        => '#4b5563',
	'link'         => '#111827',
	'separator'    => '#d1d5db',
	'gap'          => 16,
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_product_facts_device ) {
	$uplifters_site_builder_blocks_product_facts_fallback = $uplifters_site_builder_blocks_product_facts_previous;

	$uplifters_site_builder_blocks_product_facts_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_product_facts_util, $uplifters_site_builder_blocks_product_facts_device, $uplifters_site_builder_blocks_product_facts_fallback ) {
		return $uplifters_site_builder_blocks_product_facts_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_product_facts_device, $uplifters_site_builder_blocks_product_facts_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_product_facts_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_product_facts_get, $uplifters_site_builder_blocks_product_facts_util, $uplifters_site_builder_blocks_product_facts_fallback ): string {
		return $uplifters_site_builder_blocks_product_facts_util::color( $uplifters_site_builder_blocks_product_facts_get( $attribute_name, $key ), $uplifters_site_builder_blocks_product_facts_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_product_facts_weight = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_product_facts_get, $uplifters_site_builder_blocks_product_facts_util, $uplifters_site_builder_blocks_product_facts_fallback ): string {
		return $uplifters_site_builder_blocks_product_facts_util::choice( (string) $uplifters_site_builder_blocks_product_facts_get( $attribute_name, $key ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_product_facts_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_product_facts_values[ $uplifters_site_builder_blocks_product_facts_device ] = array(
		'layout'       => $uplifters_site_builder_blocks_product_facts_util::choice( (string) $uplifters_site_builder_blocks_product_facts_get( 'layout', 'layout' ), array( 'inline', 'stacked', 'label-above' ), $uplifters_site_builder_blocks_product_facts_fallback['layout'] ),
		'font'         => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_product_facts_util::responsive_value( $attributes, 'labelFontFamily', $uplifters_site_builder_blocks_product_facts_device, 'inherit' )
		) ?: 'inherit',
		'label_size'   => $uplifters_site_builder_blocks_product_facts_util::number( $uplifters_site_builder_blocks_product_facts_get( 'labelFontSize', 'label_size' ), $uplifters_site_builder_blocks_product_facts_fallback['label_size'], 10, 28 ),
		'label_weight' => $uplifters_site_builder_blocks_product_facts_weight( 'labelFontWeight', 'label_weight' ),
		'value_size'   => $uplifters_site_builder_blocks_product_facts_util::number( $uplifters_site_builder_blocks_product_facts_get( 'valueFontSize', 'value_size' ), $uplifters_site_builder_blocks_product_facts_fallback['value_size'], 10, 28 ),
		'value_weight' => $uplifters_site_builder_blocks_product_facts_weight( 'valueFontWeight', 'value_weight' ),
		'label'        => $uplifters_site_builder_blocks_product_facts_color( 'labelColor', 'label' ),
		'value'        => $uplifters_site_builder_blocks_product_facts_color( 'valueColor', 'value' ),
		'link'         => $uplifters_site_builder_blocks_product_facts_color( 'linkColor', 'link' ),
		'separator'    => $uplifters_site_builder_blocks_product_facts_color( 'separatorColor', 'separator' ),
		'gap'          => $uplifters_site_builder_blocks_product_facts_util::number( $uplifters_site_builder_blocks_product_facts_get( 'gap', 'gap' ), $uplifters_site_builder_blocks_product_facts_fallback['gap'], 0, 48 ),
	);

	$uplifters_site_builder_blocks_product_facts_previous = $uplifters_site_builder_blocks_product_facts_values[ $uplifters_site_builder_blocks_product_facts_device ];
}

/*
 * CSS, keyed by the style attributes.
 */
$uplifters_site_builder_blocks_product_facts_style_attributes = $attributes;
unset( $uplifters_site_builder_blocks_product_facts_style_attributes['preview'], $uplifters_site_builder_blocks_product_facts_style_attributes['parts'], $uplifters_site_builder_blocks_product_facts_style_attributes['linkTerms'] );

$uplifters_site_builder_blocks_product_facts_class = $uplifters_site_builder_blocks_product_facts_prefix . '-' . substr( md5( (string) wp_json_encode( $uplifters_site_builder_blocks_product_facts_style_attributes ) ), 0, 10 );
$uplifters_site_builder_blocks_product_facts_s     = '.' . $uplifters_site_builder_blocks_product_facts_class;
$uplifters_site_builder_blocks_product_facts_p     = $uplifters_site_builder_blocks_product_facts_s . ' .' . $uplifters_site_builder_blocks_product_facts_prefix . '__';

$uplifters_site_builder_blocks_product_facts_css  = $uplifters_site_builder_blocks_product_facts_s . ',' . $uplifters_site_builder_blocks_product_facts_s . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_product_facts_css .= $uplifters_site_builder_blocks_product_facts_s . '{display:flex;margin:0;padding:0;line-height:1.5;}';
$uplifters_site_builder_blocks_product_facts_css .= $uplifters_site_builder_blocks_product_facts_p . 'part{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 6px;margin:0;}';
$uplifters_site_builder_blocks_product_facts_css .= $uplifters_site_builder_blocks_product_facts_p . 'label,' . $uplifters_site_builder_blocks_product_facts_p . 'value{margin:0;}';
$uplifters_site_builder_blocks_product_facts_css .= $uplifters_site_builder_blocks_product_facts_p . 'value a{text-decoration:none;}';
$uplifters_site_builder_blocks_product_facts_css .= $uplifters_site_builder_blocks_product_facts_p . 'value a:hover,' . $uplifters_site_builder_blocks_product_facts_p . 'value a:focus-visible{text-decoration:underline;}';

if ( $uplifters_site_builder_blocks_product_facts_muted ) {
	$uplifters_site_builder_blocks_product_facts_css .= $uplifters_site_builder_blocks_product_facts_p . 'label{opacity:.65;}';
}

if ( 'none' !== $uplifters_site_builder_blocks_product_facts_separator ) {
	// Between the parts while they sit in a row.
	$uplifters_site_builder_blocks_product_facts_css .= $uplifters_site_builder_blocks_product_facts_s . '>.' . $uplifters_site_builder_blocks_product_facts_prefix . '__part+.' . $uplifters_site_builder_blocks_product_facts_prefix . '__part::before{content:var(--uplifters-site-builder-blocks-product-facts-separator,none);margin-right:var(--uplifters-site-builder-blocks-product-facts-gap-half,8px);}';
}

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_product_facts_device => $uplifters_site_builder_blocks_product_facts_media ) {
	$uplifters_site_builder_blocks_product_facts_v      = $uplifters_site_builder_blocks_product_facts_values[ $uplifters_site_builder_blocks_product_facts_device ];
	$uplifters_site_builder_blocks_product_facts_inline = 'inline' === $uplifters_site_builder_blocks_product_facts_v['layout'];

	$uplifters_site_builder_blocks_product_facts_css .= $uplifters_site_builder_blocks_product_facts_media;
	$uplifters_site_builder_blocks_product_facts_css .= $uplifters_site_builder_blocks_product_facts_s . '{flex-direction:' . ( $uplifters_site_builder_blocks_product_facts_inline ? 'row' : 'column' ) . ';flex-wrap:wrap;gap:' . ( $uplifters_site_builder_blocks_product_facts_inline ? '6px ' : '' ) . $uplifters_site_builder_blocks_product_facts_v['gap'] . 'px;font-family:' . $uplifters_site_builder_blocks_product_facts_v['font'] . ';';
	$uplifters_site_builder_blocks_product_facts_css .= '--uplifters-site-builder-blocks-product-facts-separator:' . ( $uplifters_site_builder_blocks_product_facts_inline && 'none' !== $uplifters_site_builder_blocks_product_facts_separator ? wp_json_encode( $uplifters_site_builder_blocks_product_facts_separator, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ) : 'none' ) . ';';
	$uplifters_site_builder_blocks_product_facts_css .= '--uplifters-site-builder-blocks-product-facts-gap-half:' . (int) floor( $uplifters_site_builder_blocks_product_facts_v['gap'] / 2 ) . 'px;}';
	$uplifters_site_builder_blocks_product_facts_css .= $uplifters_site_builder_blocks_product_facts_p . 'part{flex-direction:' . ( 'label-above' === $uplifters_site_builder_blocks_product_facts_v['layout'] ? 'column' : 'row' ) . ';}';
	$uplifters_site_builder_blocks_product_facts_css .= $uplifters_site_builder_blocks_product_facts_p . 'part::before{color:' . $uplifters_site_builder_blocks_product_facts_v['separator'] . ';}';
	$uplifters_site_builder_blocks_product_facts_css .= $uplifters_site_builder_blocks_product_facts_p . 'label{color:' . $uplifters_site_builder_blocks_product_facts_v['label'] . ';font-size:' . $uplifters_site_builder_blocks_product_facts_v['label_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_product_facts_v['label_weight'] . ';}';
	$uplifters_site_builder_blocks_product_facts_css .= $uplifters_site_builder_blocks_product_facts_p . 'value{color:' . $uplifters_site_builder_blocks_product_facts_v['value'] . ';font-size:' . $uplifters_site_builder_blocks_product_facts_v['value_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_product_facts_v['value_weight'] . ';}';
	$uplifters_site_builder_blocks_product_facts_css .= $uplifters_site_builder_blocks_product_facts_p . 'value a{color:' . $uplifters_site_builder_blocks_product_facts_v['link'] . ';}';
	$uplifters_site_builder_blocks_product_facts_css .= '' !== $uplifters_site_builder_blocks_product_facts_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductBlocksStyle::enqueue_once(
	$block,
	$uplifters_site_builder_blocks_product_facts_class,
	$uplifters_site_builder_blocks_product_facts_css
);

$uplifters_site_builder_blocks_product_facts_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class' => $uplifters_site_builder_blocks_product_facts_prefix . ' ' . $uplifters_site_builder_blocks_product_facts_class,
	)
);
?>
<dl
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_product_facts_wrapper_attributes, array() );
	?>
>
	<?php foreach ( $uplifters_site_builder_blocks_product_facts_shown as $uplifters_site_builder_blocks_product_facts_part ) : ?>
		<div class="uplifters-site-builder-blocks-product-facts__part is-<?php echo esc_attr( $uplifters_site_builder_blocks_product_facts_part['key'] ); ?>">
			<dt class="uplifters-site-builder-blocks-product-facts__label"><?php echo esc_html( $uplifters_site_builder_blocks_product_facts_part['label'] ); ?></dt>
			<dd class="uplifters-site-builder-blocks-product-facts__value">
				<?php
				$uplifters_site_builder_blocks_product_facts_html = array();

				foreach ( $uplifters_site_builder_blocks_product_facts_part['items'] as $uplifters_site_builder_blocks_product_facts_item ) {
					$uplifters_site_builder_blocks_product_facts_html[] = $uplifters_site_builder_blocks_product_facts_link && '' !== $uplifters_site_builder_blocks_product_facts_item['url']
						? '<a href="' . esc_url( $uplifters_site_builder_blocks_product_facts_item['url'] ) . '" rel="tag">' . esc_html( $uplifters_site_builder_blocks_product_facts_item['text'] ) . '</a>'
						: esc_html( $uplifters_site_builder_blocks_product_facts_item['text'] );
				}

				// Each item escaped above.
				echo implode( ', ', $uplifters_site_builder_blocks_product_facts_html ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
				?>
			</dd>
		</div>
	<?php endforeach; ?>
</dl>
