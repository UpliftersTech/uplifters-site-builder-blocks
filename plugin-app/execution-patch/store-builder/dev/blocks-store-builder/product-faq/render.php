<?php
/**
 * Server-side render callback for the Product FAQ block.
 *
 * The questions the store wrote for the product, then for its categories
 * (ProductFaq), as an accordion. Each question is a native <details>/<summary>,
 * so it opens with a click, Enter or Space and needs no script.
 *
 * Questions are written on the product's FAQ tab and on product categories;
 * a product with none, in categories with none, shows nothing (no empty
 * box). Optionally the block also prints FAQPage structured data (off by
 * default: search engines show FAQ results for few sites).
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

$uplifters_site_builder_blocks_product_faq_product = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductContext::product( $block );

if ( ! $uplifters_site_builder_blocks_product_faq_product ) {
	return;
}

$uplifters_site_builder_blocks_product_faq_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_product_faq_prefix = 'uplifters-site-builder-blocks-product-faq';

$uplifters_site_builder_blocks_product_faq_items = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductFaq::items(
	$uplifters_site_builder_blocks_product_faq_product,
	$uplifters_site_builder_blocks_product_faq_util::choice( $attributes['source'] ?? 'both', array( 'both', 'product', 'category' ), 'both' )
);

if ( ! $uplifters_site_builder_blocks_product_faq_items ) {
	return;
}

/*
 * Settings.
 */
$uplifters_site_builder_blocks_product_faq_first_open = ! empty( $attributes['firstOpen'] );
$uplifters_site_builder_blocks_product_faq_schema     = ! empty( $attributes['faqSchema'] );
$uplifters_site_builder_blocks_product_faq_icon       = $uplifters_site_builder_blocks_product_faq_util::choice( $attributes['iconStyle'] ?? 'chevron', array( 'chevron', 'plus' ), 'chevron' );

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_product_faq_values   = array();
$uplifters_site_builder_blocks_product_faq_previous = array(
	'border'          => 1,
	'border_color'    => '#e5e7eb',
	'item_bg'         => '#ffffff',
	'radius'          => 10,
	'question_size'   => 16,
	'question_weight' => '600',
	'question'        => '#111827',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_product_faq_device ) {
	$uplifters_site_builder_blocks_product_faq_fallback = $uplifters_site_builder_blocks_product_faq_previous;

	$uplifters_site_builder_blocks_product_faq_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_product_faq_util, $uplifters_site_builder_blocks_product_faq_device, $uplifters_site_builder_blocks_product_faq_fallback ) {
		return $uplifters_site_builder_blocks_product_faq_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_product_faq_device, $uplifters_site_builder_blocks_product_faq_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_product_faq_number = static function ( string $attribute_name, string $key, int $minimum, int $maximum ) use ( $uplifters_site_builder_blocks_product_faq_get, $uplifters_site_builder_blocks_product_faq_util, $uplifters_site_builder_blocks_product_faq_fallback ): int {
		return $uplifters_site_builder_blocks_product_faq_util::number( $uplifters_site_builder_blocks_product_faq_get( $attribute_name, $key ), $uplifters_site_builder_blocks_product_faq_fallback[ $key ], $minimum, $maximum );
	};

	$uplifters_site_builder_blocks_product_faq_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_product_faq_get, $uplifters_site_builder_blocks_product_faq_util, $uplifters_site_builder_blocks_product_faq_fallback ): string {
		return $uplifters_site_builder_blocks_product_faq_util::color( $uplifters_site_builder_blocks_product_faq_get( $attribute_name, $key ), $uplifters_site_builder_blocks_product_faq_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_product_faq_values[ $uplifters_site_builder_blocks_product_faq_device ] = array(
		'border'          => $uplifters_site_builder_blocks_product_faq_number( 'borderWidth', 'border', 0, 6 ),
		'border_color'    => $uplifters_site_builder_blocks_product_faq_color( 'borderColor', 'border_color' ),
		'item_bg'         => $uplifters_site_builder_blocks_product_faq_color( 'itemBgColor', 'item_bg' ),
		'radius'          => $uplifters_site_builder_blocks_product_faq_number( 'radius', 'radius', 0, 40 ),
		'question_size'   => $uplifters_site_builder_blocks_product_faq_number( 'questionFontSize', 'question_size', 10, 32 ),
		'question_weight' => $uplifters_site_builder_blocks_product_faq_util::choice( (string) $uplifters_site_builder_blocks_product_faq_get( 'questionFontWeight', 'question_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_product_faq_fallback['question_weight'] ),
		'question_font'   => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_product_faq_util::responsive_value( $attributes, 'questionFontFamily', $uplifters_site_builder_blocks_product_faq_device, 'inherit' )
		) ?: 'inherit',
		'question'        => $uplifters_site_builder_blocks_product_faq_color( 'questionColor', 'question' ),
	);

	$uplifters_site_builder_blocks_product_faq_previous = $uplifters_site_builder_blocks_product_faq_values[ $uplifters_site_builder_blocks_product_faq_device ];
}

/*
 * CSS, keyed by the attributes.
 */
$uplifters_site_builder_blocks_product_faq_style_attributes = $attributes;
unset( $uplifters_site_builder_blocks_product_faq_style_attributes['preview'], $uplifters_site_builder_blocks_product_faq_style_attributes['faqSchema'] );

$uplifters_site_builder_blocks_product_faq_class = $uplifters_site_builder_blocks_product_faq_prefix . '-' . substr( md5( (string) wp_json_encode( $uplifters_site_builder_blocks_product_faq_style_attributes ) ), 0, 10 );
$uplifters_site_builder_blocks_product_faq_s     = '.' . $uplifters_site_builder_blocks_product_faq_class;
$uplifters_site_builder_blocks_product_faq_p     = $uplifters_site_builder_blocks_product_faq_s . ' .' . $uplifters_site_builder_blocks_product_faq_prefix . '__';
$uplifters_site_builder_blocks_product_faq_item  = $uplifters_site_builder_blocks_product_faq_p . 'item';
$uplifters_site_builder_blocks_product_faq_q     = $uplifters_site_builder_blocks_product_faq_p . 'question';
$uplifters_site_builder_blocks_product_faq_open  = $uplifters_site_builder_blocks_product_faq_item . '[open]';
$uplifters_site_builder_blocks_product_faq_icon_s = $uplifters_site_builder_blocks_product_faq_p . 'icon';

$uplifters_site_builder_blocks_product_faq_css  = $uplifters_site_builder_blocks_product_faq_s . ',' . $uplifters_site_builder_blocks_product_faq_s . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_product_faq_css .= $uplifters_site_builder_blocks_product_faq_p . 'list{display:flex;flex-direction:column;gap:10px;}';
$uplifters_site_builder_blocks_product_faq_css .= $uplifters_site_builder_blocks_product_faq_item . '{margin:0;border-style:solid;overflow:hidden;}';
$uplifters_site_builder_blocks_product_faq_css .= $uplifters_site_builder_blocks_product_faq_q . '{display:flex;align-items:center;gap:14px;padding:16px 18px;line-height:1.4;list-style:none;cursor:pointer;}';
$uplifters_site_builder_blocks_product_faq_css .= $uplifters_site_builder_blocks_product_faq_q . '::-webkit-details-marker{display:none;}';
$uplifters_site_builder_blocks_product_faq_css .= $uplifters_site_builder_blocks_product_faq_q . '::marker{content:"";}';
$uplifters_site_builder_blocks_product_faq_css .= $uplifters_site_builder_blocks_product_faq_q . ':focus-visible{outline:2px solid currentColor;outline-offset:-2px;}';
$uplifters_site_builder_blocks_product_faq_css .= $uplifters_site_builder_blocks_product_faq_p . 'text{flex:1 1 auto;min-width:0;}';
$uplifters_site_builder_blocks_product_faq_css .= $uplifters_site_builder_blocks_product_faq_icon_s . '{position:relative;display:inline-flex;flex:0 0 auto;align-items:center;justify-content:center;width:18px;height:18px;opacity:.7;transition:transform .25s ease;}';
$uplifters_site_builder_blocks_product_faq_css .= $uplifters_site_builder_blocks_product_faq_icon_s . ' svg{display:block;width:14px;height:14px;fill:currentColor;}';

if ( 'plus' === $uplifters_site_builder_blocks_product_faq_icon ) {
	// A plus whose upright bar turns flat when open, leaving a minus.
	$uplifters_site_builder_blocks_product_faq_css .= $uplifters_site_builder_blocks_product_faq_icon_s . '::before,' . $uplifters_site_builder_blocks_product_faq_icon_s . '::after{content:"";position:absolute;top:50%;left:50%;width:14px;height:2px;margin:-1px 0 0 -7px;border-radius:1px;background:currentColor;transition:transform .25s ease;}';
	$uplifters_site_builder_blocks_product_faq_css .= $uplifters_site_builder_blocks_product_faq_icon_s . '::after{transform:rotate(90deg);}';
	$uplifters_site_builder_blocks_product_faq_css .= $uplifters_site_builder_blocks_product_faq_open . ' .' . $uplifters_site_builder_blocks_product_faq_prefix . '__icon::after{transform:rotate(0deg);}';
} else {
	$uplifters_site_builder_blocks_product_faq_css .= $uplifters_site_builder_blocks_product_faq_open . ' .' . $uplifters_site_builder_blocks_product_faq_prefix . '__icon{transform:rotate(180deg);}';
}

$uplifters_site_builder_blocks_product_faq_css .= $uplifters_site_builder_blocks_product_faq_p . 'answer{padding:0 18px 16px;line-height:1.7;overflow-wrap:break-word;}';
$uplifters_site_builder_blocks_product_faq_css .= $uplifters_site_builder_blocks_product_faq_p . 'answer>:first-child{margin-top:0;}';
$uplifters_site_builder_blocks_product_faq_css .= $uplifters_site_builder_blocks_product_faq_p . 'answer>:last-child{margin-bottom:0;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_product_faq_device => $uplifters_site_builder_blocks_product_faq_media ) {
	$uplifters_site_builder_blocks_product_faq_v = $uplifters_site_builder_blocks_product_faq_values[ $uplifters_site_builder_blocks_product_faq_device ];

	$uplifters_site_builder_blocks_product_faq_css .= $uplifters_site_builder_blocks_product_faq_media;
	$uplifters_site_builder_blocks_product_faq_css .= $uplifters_site_builder_blocks_product_faq_item . '{border-width:' . $uplifters_site_builder_blocks_product_faq_v['border'] . 'px;border-color:' . $uplifters_site_builder_blocks_product_faq_v['border_color'] . ';border-radius:' . $uplifters_site_builder_blocks_product_faq_v['radius'] . 'px;background-color:' . $uplifters_site_builder_blocks_product_faq_v['item_bg'] . ';}';
	$uplifters_site_builder_blocks_product_faq_css .= $uplifters_site_builder_blocks_product_faq_q . '{color:' . $uplifters_site_builder_blocks_product_faq_v['question'] . ';font-size:' . $uplifters_site_builder_blocks_product_faq_v['question_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_product_faq_v['question_weight'] . ';font-family:' . $uplifters_site_builder_blocks_product_faq_v['question_font'] . ';}';
	$uplifters_site_builder_blocks_product_faq_css .= '' !== $uplifters_site_builder_blocks_product_faq_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductBlocksStyle::enqueue_once(
	$block,
	$uplifters_site_builder_blocks_product_faq_class,
	$uplifters_site_builder_blocks_product_faq_css
);

$uplifters_site_builder_blocks_product_faq_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class' => $uplifters_site_builder_blocks_product_faq_prefix . ' ' . $uplifters_site_builder_blocks_product_faq_class . ' is-icon-' . $uplifters_site_builder_blocks_product_faq_icon,
	)
);
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_product_faq_wrapper_attributes, array() );
	?>
>
	<div class="uplifters-site-builder-blocks-product-faq__list">
		<?php foreach ( $uplifters_site_builder_blocks_product_faq_items as $uplifters_site_builder_blocks_product_faq_index => $uplifters_site_builder_blocks_product_faq_entry ) : ?>
			<details
				class="uplifters-site-builder-blocks-product-faq__item is-from-<?php echo esc_attr( $uplifters_site_builder_blocks_product_faq_entry['from'] ); ?>"
				<?php echo 0 === $uplifters_site_builder_blocks_product_faq_index && $uplifters_site_builder_blocks_product_faq_first_open ? 'open' : ''; ?>
			>
				<summary class="uplifters-site-builder-blocks-product-faq__question">
					<span class="uplifters-site-builder-blocks-product-faq__text"><?php echo esc_html( $uplifters_site_builder_blocks_product_faq_entry['question'] ); ?></span>
					<span class="uplifters-site-builder-blocks-product-faq__icon" aria-hidden="true">
						<?php if ( 'chevron' === $uplifters_site_builder_blocks_product_faq_icon ) : ?>
							<svg viewBox="0 0 16 16" focusable="false"><path fill-rule="evenodd" d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708"></path></svg>
						<?php endif; ?>
					</span>
				</summary>

				<div class="uplifters-site-builder-blocks-product-faq__answer"><?php echo wp_kses_post( $uplifters_site_builder_blocks_product_faq_entry['answer'] ); ?></div>
			</details>
		<?php endforeach; ?>
	</div>
	<?php
	if ( $uplifters_site_builder_blocks_product_faq_schema ) {
		$uplifters_site_builder_blocks_product_faq_data = array(
			'@context'   => 'https://schema.org',
			'@type'      => 'FAQPage',
			'mainEntity' => array_map(
				static function ( array $entry ): array {
					return array(
						'@type'          => 'Question',
						'name'           => $entry['question'],
						'acceptedAnswer' => array(
							'@type' => 'Answer',
							// Links, lists and emphasis are allowed in an answer's text.
							'text'  => trim( wp_kses( $entry['answer'], array( 'a' => array( 'href' => true ), 'br' => array(), 'p' => array(), 'ul' => array(), 'ol' => array(), 'li' => array(), 'strong' => array(), 'em' => array(), 'b' => array(), 'i' => array() ) ) ),
						),
					);
				},
				$uplifters_site_builder_blocks_product_faq_items
			),
		);

		printf(
			'<script type="application/ld+json">%s</script>',
			// wp_json_encode() with JSON_HEX_TAG cannot close the script element.
			wp_json_encode( $uplifters_site_builder_blocks_product_faq_data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG ) // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		);
	}
	?>
</div>
