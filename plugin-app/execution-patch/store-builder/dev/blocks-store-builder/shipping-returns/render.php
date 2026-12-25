<?php
/**
 * Server-side render callback for the Shipping & Returns block.
 *
 * When it arrives, what shipping costs and how returns work, with a link to
 * the full return policy, for placing near the buy button. The texts are
 * written once for the store (Uplifters Builder → Apps → Site & Store Builder →
 * Shipping & Returns) and changed per product on its Shipping tab
 * (ShippingReturnsInfo);
 * the block decides which lines show and how they look. A line with no text
 * is left out, and a virtual product gets no delivery or shipping line.
 *
 * As a list, each line shows its icon, label and text. As an accordion, each
 * line is a native <details> that opens on its label, with no script.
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

$uplifters_site_builder_blocks_shipping_returns_product = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductContext::product( $block );

if ( ! $uplifters_site_builder_blocks_shipping_returns_product ) {
	return;
}

$uplifters_site_builder_blocks_shipping_returns_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_shipping_returns_prefix = 'uplifters-site-builder-blocks-shipping-returns';
$uplifters_site_builder_blocks_shipping_returns_info   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ShippingEnhance\ShippingReturnsInfo::resolve( $uplifters_site_builder_blocks_shipping_returns_product );

/*
 * Settings.
 */
$uplifters_site_builder_blocks_shipping_returns_flag = static function ( string $name ) use ( $attributes ): bool {
	return ! isset( $attributes[ $name ] ) || (bool) $attributes[ $name ];
};

$uplifters_site_builder_blocks_shipping_returns_accordion = 'accordion' === ( $attributes['layout'] ?? 'list' );
$uplifters_site_builder_blocks_shipping_returns_icon      = $uplifters_site_builder_blocks_shipping_returns_util::choice( $attributes['iconStyle'] ?? 'circle', array( 'circle', 'plain', 'none' ), 'circle' );
$uplifters_site_builder_blocks_shipping_returns_divider   = $uplifters_site_builder_blocks_shipping_returns_flag( 'showDivider' );
$uplifters_site_builder_blocks_shipping_returns_policy    = $uplifters_site_builder_blocks_shipping_returns_flag( 'showPolicyLink' ) ? $uplifters_site_builder_blocks_shipping_returns_info['policy_url'] : '';

// Bootstrap Icons (MIT): a truck, a banknote, an arrow turning back.
$uplifters_site_builder_blocks_shipping_returns_lines = array(
	'delivery' => array(
		'show'  => $uplifters_site_builder_blocks_shipping_returns_flag( 'showDelivery' ),
		'label' => __( 'Delivery', 'uplifters-site-builder-blocks' ),
		'text'  => $uplifters_site_builder_blocks_shipping_returns_info['delivery'],
		'icon'  => '<path d="M0 3.5A1.5 1.5 0 0 1 1.5 2h9A1.5 1.5 0 0 1 12 3.5V5h1.02a1.5 1.5 0 0 1 1.17.563l1.481 1.85a1.5 1.5 0 0 1 .329.938V10.5a1.5 1.5 0 0 1-1.5 1.5H14a2 2 0 1 1-4 0H5a2 2 0 1 1-3.998-.085A1.5 1.5 0 0 1 0 10.5zm1.294 7.456A2 2 0 0 1 4.732 11h5.536a2 2 0 0 1 .732-.732V3.5a.5.5 0 0 0-.5-.5h-9a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .294.456M12 10a2 2 0 0 1 1.732 1h.768a.5.5 0 0 0 .5-.5V8.35a.5.5 0 0 0-.11-.312l-1.48-1.85A.5.5 0 0 0 13.02 6H12zm-9 1a1 1 0 1 0 0 2 1 1 0 0 0 0-2m9 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2"></path>',
	),
	'shipping' => array(
		'show'  => $uplifters_site_builder_blocks_shipping_returns_flag( 'showShipping' ),
		'label' => __( 'Shipping', 'uplifters-site-builder-blocks' ),
		'text'  => $uplifters_site_builder_blocks_shipping_returns_info['shipping'],
		'icon'  => '<path d="M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4"></path><path d="M0 4a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1zm3 0a2 2 0 0 1-2 2v4a2 2 0 0 1 2 2h10a2 2 0 0 1 2-2V6a2 2 0 0 1-2-2z"></path>',
	),
	'returns'  => array(
		'show'  => $uplifters_site_builder_blocks_shipping_returns_flag( 'showReturns' ),
		'label' => __( 'Returns', 'uplifters-site-builder-blocks' ),
		'text'  => $uplifters_site_builder_blocks_shipping_returns_info['returns'],
		'icon'  => '<path fill-rule="evenodd" d="M8 3a5 5 0 1 1-4.546 2.914.5.5 0 0 0-.908-.417A6 6 0 1 0 8 2z"></path><path d="M8 4.466V.534a.25.25 0 0 0-.41-.192L5.23 2.308a.25.25 0 0 0 0 .384l2.36 1.966A.25.25 0 0 0 8 4.466"></path>',
	),
);

// The policy link sits on the returns line; with that line hidden or empty
// it still shows, on a line of its own.
$uplifters_site_builder_blocks_shipping_returns_shown = array_filter(
	$uplifters_site_builder_blocks_shipping_returns_lines,
	static function ( array $line, string $key ) use ( $uplifters_site_builder_blocks_shipping_returns_policy ): bool {
		$has_text = $line['show'] && '' !== trim( wp_strip_all_tags( $line['text'] ) );

		return $has_text || ( 'returns' === $key && '' !== $uplifters_site_builder_blocks_shipping_returns_policy );
	},
	ARRAY_FILTER_USE_BOTH
);

if ( ! $uplifters_site_builder_blocks_shipping_returns_shown ) {
	return;
}

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_shipping_returns_values   = array();
$uplifters_site_builder_blocks_shipping_returns_previous = array(
	'icon'         => '#111827',
	'size'         => 14,
	'label_weight' => '600',
	'label'        => '#111827',
	'text'         => '#4b5563',
	'divider'      => '#e5e7eb',
	'bg'           => '#f9fafb',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_shipping_returns_device ) {
	$uplifters_site_builder_blocks_shipping_returns_fallback = $uplifters_site_builder_blocks_shipping_returns_previous;

	$uplifters_site_builder_blocks_shipping_returns_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_shipping_returns_util, $uplifters_site_builder_blocks_shipping_returns_device, $uplifters_site_builder_blocks_shipping_returns_fallback ) {
		return $uplifters_site_builder_blocks_shipping_returns_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_shipping_returns_device, $uplifters_site_builder_blocks_shipping_returns_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_shipping_returns_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_shipping_returns_get, $uplifters_site_builder_blocks_shipping_returns_util, $uplifters_site_builder_blocks_shipping_returns_fallback ): string {
		return $uplifters_site_builder_blocks_shipping_returns_util::color( $uplifters_site_builder_blocks_shipping_returns_get( $attribute_name, $key ), $uplifters_site_builder_blocks_shipping_returns_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_shipping_returns_values[ $uplifters_site_builder_blocks_shipping_returns_device ] = array(
		'icon'         => $uplifters_site_builder_blocks_shipping_returns_color( 'iconColor', 'icon' ),
		'font'         => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_shipping_returns_util::responsive_value( $attributes, 'fontFamily', $uplifters_site_builder_blocks_shipping_returns_device, 'inherit' )
		) ?: 'inherit',
		'size'         => $uplifters_site_builder_blocks_shipping_returns_util::number( $uplifters_site_builder_blocks_shipping_returns_get( 'fontSize', 'size' ), $uplifters_site_builder_blocks_shipping_returns_fallback['size'], 10, 24 ),
		'label_weight' => $uplifters_site_builder_blocks_shipping_returns_util::choice( (string) $uplifters_site_builder_blocks_shipping_returns_get( 'labelFontWeight', 'label_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_shipping_returns_fallback['label_weight'] ),
		'label'        => $uplifters_site_builder_blocks_shipping_returns_color( 'labelColor', 'label' ),
		'text'         => $uplifters_site_builder_blocks_shipping_returns_color( 'textColor', 'text' ),
		'divider'      => $uplifters_site_builder_blocks_shipping_returns_color( 'dividerColor', 'divider' ),
		'bg'           => $uplifters_site_builder_blocks_shipping_returns_color( 'bgColor', 'bg' ),
	);

	$uplifters_site_builder_blocks_shipping_returns_previous = $uplifters_site_builder_blocks_shipping_returns_values[ $uplifters_site_builder_blocks_shipping_returns_device ];
}

/*
 * CSS, keyed by the attributes.
 */
$uplifters_site_builder_blocks_shipping_returns_style_attributes = $attributes;
unset( $uplifters_site_builder_blocks_shipping_returns_style_attributes['preview'] );

$uplifters_site_builder_blocks_shipping_returns_class = $uplifters_site_builder_blocks_shipping_returns_prefix . '-' . substr( md5( (string) wp_json_encode( $uplifters_site_builder_blocks_shipping_returns_style_attributes ) ), 0, 10 );
$uplifters_site_builder_blocks_shipping_returns_s     = '.' . $uplifters_site_builder_blocks_shipping_returns_class;
$uplifters_site_builder_blocks_shipping_returns_p     = $uplifters_site_builder_blocks_shipping_returns_s . ' .' . $uplifters_site_builder_blocks_shipping_returns_prefix . '__';
$uplifters_site_builder_blocks_shipping_returns_item  = $uplifters_site_builder_blocks_shipping_returns_p . 'item';
$uplifters_site_builder_blocks_shipping_returns_head  = $uplifters_site_builder_blocks_shipping_returns_p . 'head';

$uplifters_site_builder_blocks_shipping_returns_css  = $uplifters_site_builder_blocks_shipping_returns_s . ',' . $uplifters_site_builder_blocks_shipping_returns_s . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_s . '{padding:4px 16px;border-radius:10px;}';
$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_p . 'list{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_item . '{margin:0;padding:12px 0;}';
$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_head . '{display:flex;align-items:center;gap:12px;}';
$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_s . '.is-layout-list .' . $uplifters_site_builder_blocks_shipping_returns_prefix . '__head{align-items:flex-start;}';
$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_p . 'icon{display:inline-flex;flex:0 0 auto;align-items:center;justify-content:center;}';
$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_p . 'icon svg{display:block;width:18px;height:18px;fill:currentColor;}';
$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_s . '.is-icon-circle .' . $uplifters_site_builder_blocks_shipping_returns_prefix . '__icon{width:34px;height:34px;border-radius:50%;background:color-mix(in srgb,currentColor 10%,transparent);}';
$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_p . 'body{flex:1 1 auto;min-width:0;line-height:1.5;}';
$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_p . 'label{display:block;}';
$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_p . 'text>:first-child{margin-top:0;}';
$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_p . 'text>:last-child{margin-bottom:0;}';
$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_p . 'policy{display:inline-block;margin-top:4px;color:inherit;text-decoration:underline;}';

if ( $uplifters_site_builder_blocks_shipping_returns_accordion ) {
	// The label opens the line; its text and the policy link sit under it.
	$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_head . '{list-style:none;cursor:pointer;}';
	$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_head . '::-webkit-details-marker{display:none;}';
	$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_head . '::marker{content:"";}';
	$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_head . ':focus-visible{outline:2px solid currentColor;outline-offset:2px;}';
	$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_head . '::after{content:"";flex:0 0 auto;width:8px;height:8px;margin-right:4px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);transition:transform .2s ease;}';
	$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_p . 'details[open]>.' . $uplifters_site_builder_blocks_shipping_returns_prefix . '__head::after{transform:rotate(-135deg);}';
	$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_p . 'panel{padding:8px 0 0;line-height:1.5;}';
	$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_s . '.is-icon-circle .' . $uplifters_site_builder_blocks_shipping_returns_prefix . '__panel{padding-left:46px;}';
	$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_s . '.is-icon-plain .' . $uplifters_site_builder_blocks_shipping_returns_prefix . '__panel{padding-left:30px;}';
}

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_shipping_returns_device => $uplifters_site_builder_blocks_shipping_returns_media ) {
	$uplifters_site_builder_blocks_shipping_returns_v = $uplifters_site_builder_blocks_shipping_returns_values[ $uplifters_site_builder_blocks_shipping_returns_device ];

	$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_media;
	$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_s . '{background-color:' . $uplifters_site_builder_blocks_shipping_returns_v['bg'] . ';color:' . $uplifters_site_builder_blocks_shipping_returns_v['text'] . ';font-size:' . $uplifters_site_builder_blocks_shipping_returns_v['size'] . 'px;font-family:' . $uplifters_site_builder_blocks_shipping_returns_v['font'] . ';}';
	$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_p . 'icon{color:' . $uplifters_site_builder_blocks_shipping_returns_v['icon'] . ';}';
	$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_p . 'label{color:' . $uplifters_site_builder_blocks_shipping_returns_v['label'] . ';font-weight:' . $uplifters_site_builder_blocks_shipping_returns_v['label_weight'] . ';}';

	if ( $uplifters_site_builder_blocks_shipping_returns_divider ) {
		$uplifters_site_builder_blocks_shipping_returns_css .= $uplifters_site_builder_blocks_shipping_returns_item . '+.' . $uplifters_site_builder_blocks_shipping_returns_prefix . '__item{border-top:1px solid ' . $uplifters_site_builder_blocks_shipping_returns_v['divider'] . ';}';
	}

	$uplifters_site_builder_blocks_shipping_returns_css .= '' !== $uplifters_site_builder_blocks_shipping_returns_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductBlocksStyle::enqueue_once(
	$block,
	$uplifters_site_builder_blocks_shipping_returns_class,
	$uplifters_site_builder_blocks_shipping_returns_css
);

$uplifters_site_builder_blocks_shipping_returns_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class' => $uplifters_site_builder_blocks_shipping_returns_prefix . ' ' . $uplifters_site_builder_blocks_shipping_returns_class . ' is-layout-' . ( $uplifters_site_builder_blocks_shipping_returns_accordion ? 'accordion' : 'list' ) . ' is-icon-' . $uplifters_site_builder_blocks_shipping_returns_icon,
	)
);

/**
 * One line's icon (unless icons are off).
 */
$uplifters_site_builder_blocks_shipping_returns_icon_html = static function ( string $path ) use ( $uplifters_site_builder_blocks_shipping_returns_icon ): string {
	if ( 'none' === $uplifters_site_builder_blocks_shipping_returns_icon ) {
		return '';
	}

	// A fixed path from the list above.
	return '<span class="uplifters-site-builder-blocks-shipping-returns__icon" aria-hidden="true"><svg viewBox="0 0 16 16" focusable="false">' . $path . '</svg></span>';
};

/**
 * One line's text and, on the returns line, the policy link.
 */
$uplifters_site_builder_blocks_shipping_returns_details = static function ( string $key, array $line ) use ( $uplifters_site_builder_blocks_shipping_returns_policy ): string {
	$html = '';

	if ( $line['show'] && '' !== trim( wp_strip_all_tags( $line['text'] ) ) ) {
		$html .= '<div class="uplifters-site-builder-blocks-shipping-returns__text">' . wp_kses_post( wpautop( $line['text'] ) ) . '</div>';
	}

	if ( 'returns' === $key && '' !== $uplifters_site_builder_blocks_shipping_returns_policy ) {
		$html .= '<a class="uplifters-site-builder-blocks-shipping-returns__policy" href="' . esc_url( $uplifters_site_builder_blocks_shipping_returns_policy ) . '">' . esc_html__( 'Read our return policy', 'uplifters-site-builder-blocks' ) . '</a>';
	}

	return $html;
};
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_shipping_returns_wrapper_attributes, array() );
	?>
>
	<ul class="uplifters-site-builder-blocks-shipping-returns__list">
		<?php foreach ( $uplifters_site_builder_blocks_shipping_returns_shown as $uplifters_site_builder_blocks_shipping_returns_key => $uplifters_site_builder_blocks_shipping_returns_line_data ) : ?>
			<li class="uplifters-site-builder-blocks-shipping-returns__item is-<?php echo esc_attr( $uplifters_site_builder_blocks_shipping_returns_key ); ?>">
				<?php if ( $uplifters_site_builder_blocks_shipping_returns_accordion ) : ?>
					<details class="uplifters-site-builder-blocks-shipping-returns__details">
						<summary class="uplifters-site-builder-blocks-shipping-returns__head">
							<?php echo $uplifters_site_builder_blocks_shipping_returns_icon_html( $uplifters_site_builder_blocks_shipping_returns_line_data['icon'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed markup built above. ?>
							<span class="uplifters-site-builder-blocks-shipping-returns__body">
								<strong class="uplifters-site-builder-blocks-shipping-returns__label"><?php echo esc_html( $uplifters_site_builder_blocks_shipping_returns_line_data['label'] ); ?></strong>
							</span>
						</summary>
						<div class="uplifters-site-builder-blocks-shipping-returns__panel">
							<?php echo $uplifters_site_builder_blocks_shipping_returns_details( $uplifters_site_builder_blocks_shipping_returns_key, $uplifters_site_builder_blocks_shipping_returns_line_data ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped while built above. ?>
						</div>
					</details>
				<?php else : ?>
					<div class="uplifters-site-builder-blocks-shipping-returns__head">
						<?php echo $uplifters_site_builder_blocks_shipping_returns_icon_html( $uplifters_site_builder_blocks_shipping_returns_line_data['icon'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed markup built above. ?>
						<div class="uplifters-site-builder-blocks-shipping-returns__body">
							<strong class="uplifters-site-builder-blocks-shipping-returns__label"><?php echo esc_html( $uplifters_site_builder_blocks_shipping_returns_line_data['label'] ); ?></strong>
							<?php echo $uplifters_site_builder_blocks_shipping_returns_details( $uplifters_site_builder_blocks_shipping_returns_key, $uplifters_site_builder_blocks_shipping_returns_line_data ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped while built above. ?>
						</div>
					</div>
				<?php endif; ?>
			</li>
		<?php endforeach; ?>
	</ul>
</div>
