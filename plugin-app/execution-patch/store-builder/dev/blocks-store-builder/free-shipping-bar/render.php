<?php
/**
 * Server-side render callback for the Free Shipping Bar block.
 *
 * "Spend $12 more to get free shipping": the amount still needed, with a bar
 * filling up towards it, and a success line once it is reached. The minimum
 * is WooCommerce's own, from the Free shipping method of the customer's
 * shipping zone (FreeShippingThreshold), counted before or after coupons as
 * that method says; or one typed into the block.
 *
 * Drawn here for the cart as it is, then kept in step by view.js with the
 * Store API cart (the cart store, uplifters-site-builder-blocks/cart), whose
 * answers carry the same numbers (CartExtension), so it updates as soon as a quantity, a coupon or the
 * address changes. It stays hidden while the cart is empty, holds only
 * products that need no shipping, or no minimum applies.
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

if ( ! function_exists( 'wc_shipping_enabled' ) || ! wc_shipping_enabled() ) {
	return;
}

$uplifters_site_builder_blocks_free_shipping_bar_util      = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_free_shipping_bar_threshold = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\CartEnhance\FreeShippingThreshold::class;
$uplifters_site_builder_blocks_free_shipping_bar_prefix    = 'uplifters-site-builder-blocks-free-shipping-bar';

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_free_shipping_bar_args = (array) apply_filters(
	'uplifters_site_builder_blocks_free_shipping_bar_render_args',
	array(
		'source'          => $uplifters_site_builder_blocks_free_shipping_bar_util::choice( $attributes['source'] ?? 'woocommerce', array( 'woocommerce', 'manual' ), 'woocommerce' ),
		'manual'          => max( 0, (float) ( $attributes['manualThreshold'] ?? 50 ) ),
		/* translators: {remaining} stays as typed: the amount still needed replaces it. */
		'message'         => '' !== trim( (string) ( $attributes['message'] ?? '' ) ) ? trim( (string) $attributes['message'] ) : __( 'Spend {remaining} more to get free shipping!', 'uplifters-site-builder-blocks' ),
		'success_message' => '' !== trim( (string) ( $attributes['successMessage'] ?? '' ) ) ? trim( (string) $attributes['successMessage'] ) : __( 'You\'ve unlocked free shipping!', 'uplifters-site-builder-blocks' ),
		'show_icon'       => ! isset( $attributes['showIcon'] ) || (bool) $attributes['showIcon'],
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_free_shipping_bar_manual = 'manual' === $uplifters_site_builder_blocks_free_shipping_bar_args['source'];

if ( $uplifters_site_builder_blocks_free_shipping_bar_manual && $uplifters_site_builder_blocks_free_shipping_bar_args['manual'] <= 0 ) {
	return;
}

/*
 * Where the cart is now. Minor units, as the Store API reports money.
 */
$uplifters_site_builder_blocks_free_shipping_bar_cart     = function_exists( 'WC' ) && WC()->cart instanceof WC_Cart ? WC()->cart : null;
$uplifters_site_builder_blocks_free_shipping_bar_progress = null;

if ( $uplifters_site_builder_blocks_free_shipping_bar_cart && ! $uplifters_site_builder_blocks_free_shipping_bar_cart->is_empty() && $uplifters_site_builder_blocks_free_shipping_bar_cart->needs_shipping() ) {
	if ( $uplifters_site_builder_blocks_free_shipping_bar_manual ) {
		$uplifters_site_builder_blocks_free_shipping_bar_minor  = $uplifters_site_builder_blocks_free_shipping_bar_threshold::to_minor_units( $uplifters_site_builder_blocks_free_shipping_bar_args['manual'] );
		$uplifters_site_builder_blocks_free_shipping_bar_amount = max( 0, $uplifters_site_builder_blocks_free_shipping_bar_threshold::to_minor_units( $uplifters_site_builder_blocks_free_shipping_bar_threshold::cart_amount( true ) ) );

		$uplifters_site_builder_blocks_free_shipping_bar_progress = array(
			'threshold' => $uplifters_site_builder_blocks_free_shipping_bar_minor,
			'remaining' => max( 0, $uplifters_site_builder_blocks_free_shipping_bar_minor - $uplifters_site_builder_blocks_free_shipping_bar_amount ),
			'percent'   => min( 100, round( $uplifters_site_builder_blocks_free_shipping_bar_amount / $uplifters_site_builder_blocks_free_shipping_bar_minor * 100, 1 ) ),
			'qualified' => $uplifters_site_builder_blocks_free_shipping_bar_amount >= $uplifters_site_builder_blocks_free_shipping_bar_minor,
		);
	} else {
		$uplifters_site_builder_blocks_free_shipping_bar_progress = $uplifters_site_builder_blocks_free_shipping_bar_threshold::progress();
	}
}

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_free_shipping_bar_values   = array();
$uplifters_site_builder_blocks_free_shipping_bar_previous = array(
	'align'       => 'center',
	'bar_height'  => 8,
	'bar'         => '#16a34a',
	'track'       => '#e5e7eb',
	'success'     => '#15803d',
	'bg'          => 'rgba(0,0,0,0)',
	'border'      => 'rgba(0,0,0,0)',
	'radius'      => 10,
	'padding'     => 0,
	'text'        => '#111827',
	'icon'        => '#16a34a',
	'icon_size'   => 20,
	'font_size'   => 15,
	'font_weight' => '500',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_free_shipping_bar_device ) {
	$uplifters_site_builder_blocks_free_shipping_bar_fallback = $uplifters_site_builder_blocks_free_shipping_bar_previous;

	$uplifters_site_builder_blocks_free_shipping_bar_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_free_shipping_bar_util, $uplifters_site_builder_blocks_free_shipping_bar_device, $uplifters_site_builder_blocks_free_shipping_bar_fallback ) {
		return $uplifters_site_builder_blocks_free_shipping_bar_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_free_shipping_bar_device, $uplifters_site_builder_blocks_free_shipping_bar_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_free_shipping_bar_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_free_shipping_bar_util, $uplifters_site_builder_blocks_free_shipping_bar_get, $uplifters_site_builder_blocks_free_shipping_bar_fallback ): string {
		return $uplifters_site_builder_blocks_free_shipping_bar_util::color( $uplifters_site_builder_blocks_free_shipping_bar_get( $attribute_name, $key ), $uplifters_site_builder_blocks_free_shipping_bar_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_free_shipping_bar_values[ $uplifters_site_builder_blocks_free_shipping_bar_device ] = array(
		'align'       => $uplifters_site_builder_blocks_free_shipping_bar_util::choice( $uplifters_site_builder_blocks_free_shipping_bar_get( 'textAlign', 'align' ), array_keys( $uplifters_site_builder_blocks_free_shipping_bar_util::JUSTIFY ), $uplifters_site_builder_blocks_free_shipping_bar_fallback['align'] ),
		'bar_height'  => $uplifters_site_builder_blocks_free_shipping_bar_util::number( $uplifters_site_builder_blocks_free_shipping_bar_get( 'barHeight', 'bar_height' ), $uplifters_site_builder_blocks_free_shipping_bar_fallback['bar_height'], 2, 32 ),
		'bar'         => $uplifters_site_builder_blocks_free_shipping_bar_color( 'barColor', 'bar' ),
		'track'       => $uplifters_site_builder_blocks_free_shipping_bar_color( 'trackColor', 'track' ),
		'success'     => $uplifters_site_builder_blocks_free_shipping_bar_color( 'successColor', 'success' ),
		'bg'          => $uplifters_site_builder_blocks_free_shipping_bar_color( 'bgColor', 'bg' ),
		'border'      => $uplifters_site_builder_blocks_free_shipping_bar_color( 'borderColor', 'border' ),
		'radius'      => $uplifters_site_builder_blocks_free_shipping_bar_util::number( $uplifters_site_builder_blocks_free_shipping_bar_get( 'radius', 'radius' ), $uplifters_site_builder_blocks_free_shipping_bar_fallback['radius'], 0, 60 ),
		'padding'     => $uplifters_site_builder_blocks_free_shipping_bar_util::number( $uplifters_site_builder_blocks_free_shipping_bar_get( 'padding', 'padding' ), $uplifters_site_builder_blocks_free_shipping_bar_fallback['padding'], 0, 80 ),
		'text'        => $uplifters_site_builder_blocks_free_shipping_bar_color( 'textColor', 'text' ),
		'icon'        => $uplifters_site_builder_blocks_free_shipping_bar_color( 'iconColor', 'icon' ),
		'icon_size'   => $uplifters_site_builder_blocks_free_shipping_bar_util::number( $uplifters_site_builder_blocks_free_shipping_bar_get( 'iconSize', 'icon_size' ), $uplifters_site_builder_blocks_free_shipping_bar_fallback['icon_size'], 12, 48 ),
		'font'        => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_free_shipping_bar_util::responsive_value( $attributes, 'fontFamily', $uplifters_site_builder_blocks_free_shipping_bar_device, 'inherit' )
		) ?: 'inherit',
		'font_size'   => $uplifters_site_builder_blocks_free_shipping_bar_util::number( $uplifters_site_builder_blocks_free_shipping_bar_get( 'fontSize', 'font_size' ), $uplifters_site_builder_blocks_free_shipping_bar_fallback['font_size'], 10, 32 ),
		'font_weight' => $uplifters_site_builder_blocks_free_shipping_bar_util::choice( (string) $uplifters_site_builder_blocks_free_shipping_bar_get( 'fontWeight', 'font_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_free_shipping_bar_fallback['font_weight'] ),
	);

	$uplifters_site_builder_blocks_free_shipping_bar_previous = $uplifters_site_builder_blocks_free_shipping_bar_values[ $uplifters_site_builder_blocks_free_shipping_bar_device ];
}

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_free_shipping_bar_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-free-shipping-bar-' );
$uplifters_site_builder_blocks_free_shipping_bar_s           = '#' . $uplifters_site_builder_blocks_free_shipping_bar_instance_id;
$uplifters_site_builder_blocks_free_shipping_bar_p           = $uplifters_site_builder_blocks_free_shipping_bar_s . ' .' . $uplifters_site_builder_blocks_free_shipping_bar_prefix . '__';

$uplifters_site_builder_blocks_free_shipping_bar_css  = $uplifters_site_builder_blocks_free_shipping_bar_s . '{display:flex;flex-direction:column;gap:10px;border:1px solid;box-sizing:border-box;}';
$uplifters_site_builder_blocks_free_shipping_bar_css .= $uplifters_site_builder_blocks_free_shipping_bar_s . '[hidden]{display:none;}';
$uplifters_site_builder_blocks_free_shipping_bar_css .= $uplifters_site_builder_blocks_free_shipping_bar_p . 'line{display:flex;align-items:center;gap:10px;}';
$uplifters_site_builder_blocks_free_shipping_bar_css .= $uplifters_site_builder_blocks_free_shipping_bar_p . 'icon{flex:none;display:block;fill:currentColor;}';
$uplifters_site_builder_blocks_free_shipping_bar_css .= $uplifters_site_builder_blocks_free_shipping_bar_p . 'text{margin:0;line-height:1.45;}';
$uplifters_site_builder_blocks_free_shipping_bar_css .= $uplifters_site_builder_blocks_free_shipping_bar_p . 'text strong{font-weight:700;}';
$uplifters_site_builder_blocks_free_shipping_bar_css .= $uplifters_site_builder_blocks_free_shipping_bar_p . 'track{position:relative;overflow:hidden;border-radius:999px;}';
$uplifters_site_builder_blocks_free_shipping_bar_css .= $uplifters_site_builder_blocks_free_shipping_bar_p . 'fill{height:100%;border-radius:inherit;transition:width .4s ease;}';
$uplifters_site_builder_blocks_free_shipping_bar_css .= $uplifters_site_builder_blocks_free_shipping_bar_s . '.is-qualified .' . $uplifters_site_builder_blocks_free_shipping_bar_prefix . '__track{display:none;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_free_shipping_bar_device => $uplifters_site_builder_blocks_free_shipping_bar_media ) {
	$uplifters_site_builder_blocks_free_shipping_bar_v = $uplifters_site_builder_blocks_free_shipping_bar_values[ $uplifters_site_builder_blocks_free_shipping_bar_device ];

	$uplifters_site_builder_blocks_free_shipping_bar_css .= $uplifters_site_builder_blocks_free_shipping_bar_media;
	$uplifters_site_builder_blocks_free_shipping_bar_css .= $uplifters_site_builder_blocks_free_shipping_bar_s . '{padding:' . $uplifters_site_builder_blocks_free_shipping_bar_v['padding'] . 'px;border-radius:' . $uplifters_site_builder_blocks_free_shipping_bar_v['radius'] . 'px;background-color:' . $uplifters_site_builder_blocks_free_shipping_bar_v['bg'] . ';border-color:' . $uplifters_site_builder_blocks_free_shipping_bar_v['border'] . ';color:' . $uplifters_site_builder_blocks_free_shipping_bar_v['text'] . ';text-align:' . $uplifters_site_builder_blocks_free_shipping_bar_v['align'] . ';}';
	$uplifters_site_builder_blocks_free_shipping_bar_css .= $uplifters_site_builder_blocks_free_shipping_bar_p . 'line{justify-content:' . $uplifters_site_builder_blocks_free_shipping_bar_util::JUSTIFY[ $uplifters_site_builder_blocks_free_shipping_bar_v['align'] ] . ';}';
	$uplifters_site_builder_blocks_free_shipping_bar_css .= $uplifters_site_builder_blocks_free_shipping_bar_p . 'icon{width:' . $uplifters_site_builder_blocks_free_shipping_bar_v['icon_size'] . 'px;height:' . $uplifters_site_builder_blocks_free_shipping_bar_v['icon_size'] . 'px;color:' . $uplifters_site_builder_blocks_free_shipping_bar_v['icon'] . ';}';
	$uplifters_site_builder_blocks_free_shipping_bar_css .= $uplifters_site_builder_blocks_free_shipping_bar_p . 'text{font-family:' . $uplifters_site_builder_blocks_free_shipping_bar_v['font'] . ';font-size:' . $uplifters_site_builder_blocks_free_shipping_bar_v['font_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_free_shipping_bar_v['font_weight'] . ';}';
	$uplifters_site_builder_blocks_free_shipping_bar_css .= $uplifters_site_builder_blocks_free_shipping_bar_s . '.is-qualified .' . $uplifters_site_builder_blocks_free_shipping_bar_prefix . '__text,' . $uplifters_site_builder_blocks_free_shipping_bar_s . '.is-qualified .' . $uplifters_site_builder_blocks_free_shipping_bar_prefix . '__icon{color:' . $uplifters_site_builder_blocks_free_shipping_bar_v['success'] . ';}';
	$uplifters_site_builder_blocks_free_shipping_bar_css .= $uplifters_site_builder_blocks_free_shipping_bar_p . 'track{height:' . $uplifters_site_builder_blocks_free_shipping_bar_v['bar_height'] . 'px;background-color:' . $uplifters_site_builder_blocks_free_shipping_bar_v['track'] . ';}';
	$uplifters_site_builder_blocks_free_shipping_bar_css .= $uplifters_site_builder_blocks_free_shipping_bar_p . 'fill{background-color:' . $uplifters_site_builder_blocks_free_shipping_bar_v['bar'] . ';}';
	$uplifters_site_builder_blocks_free_shipping_bar_css .= '' !== $uplifters_site_builder_blocks_free_shipping_bar_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_free_shipping_bar_css );

$uplifters_site_builder_blocks_free_shipping_bar_currency  = $uplifters_site_builder_blocks_free_shipping_bar_threshold::currency();
$uplifters_site_builder_blocks_free_shipping_bar_qualified = $uplifters_site_builder_blocks_free_shipping_bar_progress && $uplifters_site_builder_blocks_free_shipping_bar_progress['qualified'];

$uplifters_site_builder_blocks_free_shipping_bar_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'                  => $uplifters_site_builder_blocks_free_shipping_bar_instance_id,
		'class'               => $uplifters_site_builder_blocks_free_shipping_bar_prefix . ( $uplifters_site_builder_blocks_free_shipping_bar_qualified ? ' is-qualified' : '' ),
		'data-source'         => $uplifters_site_builder_blocks_free_shipping_bar_args['source'],
		'data-threshold'      => $uplifters_site_builder_blocks_free_shipping_bar_manual ? (string) $uplifters_site_builder_blocks_free_shipping_bar_threshold::to_minor_units( $uplifters_site_builder_blocks_free_shipping_bar_args['manual'] ) : '0',
		'data-tax'            => $uplifters_site_builder_blocks_free_shipping_bar_threshold::cart_shows_tax() ? 'incl' : 'excl',
		'data-message'        => (string) $uplifters_site_builder_blocks_free_shipping_bar_args['message'],
		'data-success'        => (string) $uplifters_site_builder_blocks_free_shipping_bar_args['success_message'],
		'data-wp-interactive' => 'uplifters-site-builder-blocks/free-shipping-bar',
		'data-wp-init'        => 'callbacks.start',
	)
);

// The cart store's address (the Store API).
\UpliftersSiteBuilderBlocks\Modules\StoreBuilder\StoreEnhance\FrontModules::seed_cart();

/*
 * The message, its {remaining} and {threshold} as bold amounts. Same as
 * fillTemplate() in view.js.
 */
$uplifters_site_builder_blocks_free_shipping_bar_text = '';

if ( $uplifters_site_builder_blocks_free_shipping_bar_progress ) {
	$uplifters_site_builder_blocks_free_shipping_bar_amounts = array(
		'{remaining}' => \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\CartEnhance\Cart::money( $uplifters_site_builder_blocks_free_shipping_bar_progress['remaining'], $uplifters_site_builder_blocks_free_shipping_bar_currency ),
		'{threshold}' => \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\CartEnhance\Cart::money( $uplifters_site_builder_blocks_free_shipping_bar_progress['threshold'], $uplifters_site_builder_blocks_free_shipping_bar_currency ),
	);

	foreach ( preg_split( '/(\{remaining\}|\{threshold\})/', $uplifters_site_builder_blocks_free_shipping_bar_qualified ? $uplifters_site_builder_blocks_free_shipping_bar_args['success_message'] : $uplifters_site_builder_blocks_free_shipping_bar_args['message'], -1, PREG_SPLIT_DELIM_CAPTURE ) as $uplifters_site_builder_blocks_free_shipping_bar_part ) {
		$uplifters_site_builder_blocks_free_shipping_bar_text .= isset( $uplifters_site_builder_blocks_free_shipping_bar_amounts[ $uplifters_site_builder_blocks_free_shipping_bar_part ] )
			? '<strong>' . esc_html( $uplifters_site_builder_blocks_free_shipping_bar_amounts[ $uplifters_site_builder_blocks_free_shipping_bar_part ] ) . '</strong>'
			: esc_html( $uplifters_site_builder_blocks_free_shipping_bar_part );
	}
}
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_free_shipping_bar_wrapper_attributes, array() );
	?>
	<?php echo $uplifters_site_builder_blocks_free_shipping_bar_progress ? '' : 'hidden'; ?>
>
	<div class="uplifters-site-builder-blocks-free-shipping-bar__line">
		<?php if ( $uplifters_site_builder_blocks_free_shipping_bar_args['show_icon'] ) : ?>
			<svg class="uplifters-site-builder-blocks-free-shipping-bar__icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M0 3.5A1.5 1.5 0 0 1 1.5 2h9A1.5 1.5 0 0 1 12 3.5V5h1.02a1.5 1.5 0 0 1 1.17.563l1.481 1.85a1.5 1.5 0 0 1 .329.938V10.5a1.5 1.5 0 0 1-1.5 1.5H14a2 2 0 1 1-4 0H5a2 2 0 1 1-3.998-.085A1.5 1.5 0 0 1 0 10.5zm1.294 7.456A2 2 0 0 1 4.732 11h5.536a2 2 0 0 1 .732-.732V3.5a.5.5 0 0 0-.5-.5h-9a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .294.456M12 10a2 2 0 0 1 1.732 1h.768a.5.5 0 0 0 .5-.5V8.35a.5.5 0 0 0-.11-.312l-1.48-1.85A.5.5 0 0 0 13.02 6H12zm-9 1a1 1 0 1 0 0 2 1 1 0 0 0 0-2m9 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2"></path></svg>
		<?php endif; ?>

		<p class="uplifters-site-builder-blocks-free-shipping-bar__text" aria-live="polite"><?php echo wp_kses( $uplifters_site_builder_blocks_free_shipping_bar_text, array( 'strong' => array() ) ); ?></p>
	</div>

	<?php // Decorative: the text next to it says the same. ?>
	<div class="uplifters-site-builder-blocks-free-shipping-bar__track" aria-hidden="true">
		<div class="uplifters-site-builder-blocks-free-shipping-bar__fill" style="<?php echo esc_attr( 'width:' . ( $uplifters_site_builder_blocks_free_shipping_bar_progress ? (float) $uplifters_site_builder_blocks_free_shipping_bar_progress['percent'] : 0 ) . '%' ); ?>"></div>
	</div>
</div>
