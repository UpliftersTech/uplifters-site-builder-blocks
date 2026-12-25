<?php
/**
 * Server-side render callback for the Order on WhatsApp block.
 *
 * A link that opens a WhatsApp chat with the store, the order already
 * written: the product, its price and address, and, while the shopper
 * chooses in Buy Box, the chosen options, quantity and that variation's
 * price. It sits next to Add to Cart and never replaces it.
 *
 * The link is a real href (https://wa.me/…, see the site module's
 * ContactChannels), printed with
 * the product's own message, so it works without JavaScript and can be
 * copied. The view module follows the product store
 * (uplifters-site-builder-blocks/product), which Buy Box writes, and
 * rewrites the href as the choice changes; it fills the template the same
 * way ContactChannels::fill() does, from the values printed in the context.
 *
 * Nothing is printed while there is no valid number (the site's, from
 * Contact channels, or the block's own); the editor says where to set one.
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

$uplifters_site_builder_blocks_order_on_whatsapp_product = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductContext::product( $block );

if ( ! $uplifters_site_builder_blocks_order_on_whatsapp_product || $uplifters_site_builder_blocks_order_on_whatsapp_product->is_type( 'variation' ) ) {
	return;
}

$uplifters_site_builder_blocks_order_on_whatsapp_link   = \UpliftersSiteBuilderBlocks\Modules\SiteBuilder\ContactChannels::class;
$uplifters_site_builder_blocks_order_on_whatsapp_store  = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ChatEnhance\WhatsappStore::class;
$uplifters_site_builder_blocks_order_on_whatsapp_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_order_on_whatsapp_prefix = 'uplifters-site-builder-blocks-order-on-whatsapp';
$uplifters_site_builder_blocks_order_on_whatsapp_own    = $uplifters_site_builder_blocks_order_on_whatsapp_link::message( $attributes['message'] ?? '' );
$uplifters_site_builder_blocks_order_on_whatsapp_text   = trim( sanitize_text_field( (string) ( $attributes['buttonText'] ?? '' ) ) );

/*
 * Settings, passed through the extension filter every store-module block
 * offers.
 */
$uplifters_site_builder_blocks_order_on_whatsapp_args = (array) apply_filters(
	'uplifters_site_builder_blocks_order_on_whatsapp_render_args',
	array(
		'number'        => $uplifters_site_builder_blocks_order_on_whatsapp_store::pick_number(
			$uplifters_site_builder_blocks_order_on_whatsapp_util::choice( $attributes['numberSource'] ?? 'site', array( 'site', 'custom' ), 'site' ),
			(string) ( $attributes['number'] ?? '' )
		),
		'template'      => '' !== $uplifters_site_builder_blocks_order_on_whatsapp_own ? $uplifters_site_builder_blocks_order_on_whatsapp_own : $uplifters_site_builder_blocks_order_on_whatsapp_store::values()['order_message'],
		'text'          => '' !== $uplifters_site_builder_blocks_order_on_whatsapp_text ? $uplifters_site_builder_blocks_order_on_whatsapp_text : __( 'Order on WhatsApp', 'uplifters-site-builder-blocks' ),
		'icon'          => ! isset( $attributes['showIcon'] ) || (bool) $attributes['showIcon'],
		'icon_position' => $uplifters_site_builder_blocks_order_on_whatsapp_util::choice( $attributes['iconPosition'] ?? 'before', array( 'before', 'after' ), 'before' ),
		'size'          => $uplifters_site_builder_blocks_order_on_whatsapp_util::choice( $attributes['buttonSize'] ?? 'medium', array( 'small', 'medium', 'large' ), 'medium' ),
		'custom_colors' => 'custom' === ( $attributes['colorScheme'] ?? 'whatsapp' ),
	),
	$attributes,
	$block
);

// The number came through a filter too: it must still be one wa.me accepts.
$uplifters_site_builder_blocks_order_on_whatsapp_number = $uplifters_site_builder_blocks_order_on_whatsapp_link::number( (string) ( $uplifters_site_builder_blocks_order_on_whatsapp_args['number'] ?? '' ) );

if ( '' === $uplifters_site_builder_blocks_order_on_whatsapp_number ) {
	return;
}

$uplifters_site_builder_blocks_order_on_whatsapp_template = $uplifters_site_builder_blocks_order_on_whatsapp_link::message( $uplifters_site_builder_blocks_order_on_whatsapp_args['template'] ?? '' );

/*
 * The message's values: the product's, with the quantity Buy Box starts
 * at, and what each variation changes (its options, price and SKU).
 */
$uplifters_site_builder_blocks_order_on_whatsapp_values             = $uplifters_site_builder_blocks_order_on_whatsapp_store::product_values( $uplifters_site_builder_blocks_order_on_whatsapp_product );
$uplifters_site_builder_blocks_order_on_whatsapp_values['quantity'] = (string) \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductBuyBox::quantity( $uplifters_site_builder_blocks_order_on_whatsapp_product )['min'];
$uplifters_site_builder_blocks_order_on_whatsapp_variations         = array();

if ( $uplifters_site_builder_blocks_order_on_whatsapp_product instanceof WC_Product_Variable ) {
	foreach ( $uplifters_site_builder_blocks_order_on_whatsapp_product->get_children() as $uplifters_site_builder_blocks_order_on_whatsapp_child_id ) {
		$uplifters_site_builder_blocks_order_on_whatsapp_child = wc_get_product( $uplifters_site_builder_blocks_order_on_whatsapp_child_id );

		if ( $uplifters_site_builder_blocks_order_on_whatsapp_child instanceof WC_Product_Variation && $uplifters_site_builder_blocks_order_on_whatsapp_child->variation_is_visible() ) {
			$uplifters_site_builder_blocks_order_on_whatsapp_variations[ (string) $uplifters_site_builder_blocks_order_on_whatsapp_child->get_id() ] = $uplifters_site_builder_blocks_order_on_whatsapp_store::variation_values( $uplifters_site_builder_blocks_order_on_whatsapp_child );
		}
	}
}

$uplifters_site_builder_blocks_order_on_whatsapp_href = $uplifters_site_builder_blocks_order_on_whatsapp_link::link(
	'whatsapp',
	$uplifters_site_builder_blocks_order_on_whatsapp_number,
	$uplifters_site_builder_blocks_order_on_whatsapp_link::fill( $uplifters_site_builder_blocks_order_on_whatsapp_template, $uplifters_site_builder_blocks_order_on_whatsapp_values )
);

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_order_on_whatsapp_green    = $uplifters_site_builder_blocks_order_on_whatsapp_link::COLORS['whatsapp'][0];
$uplifters_site_builder_blocks_order_on_whatsapp_values_d = array();
$uplifters_site_builder_blocks_order_on_whatsapp_previous = array(
	'width'       => 'auto',
	'align'       => 'left',
	'bg'          => $uplifters_site_builder_blocks_order_on_whatsapp_green,
	'text'        => '#ffffff',
	'hover'       => '#1ebe5b',
	'radius'      => 8,
	'font_size'   => 16,
	'font_weight' => '600',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_order_on_whatsapp_device ) {
	$uplifters_site_builder_blocks_order_on_whatsapp_fallback = $uplifters_site_builder_blocks_order_on_whatsapp_previous;

	$uplifters_site_builder_blocks_order_on_whatsapp_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_order_on_whatsapp_util, $uplifters_site_builder_blocks_order_on_whatsapp_device, $uplifters_site_builder_blocks_order_on_whatsapp_fallback ) {
		return $uplifters_site_builder_blocks_order_on_whatsapp_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_order_on_whatsapp_device, $uplifters_site_builder_blocks_order_on_whatsapp_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_order_on_whatsapp_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_order_on_whatsapp_util, $uplifters_site_builder_blocks_order_on_whatsapp_get, $uplifters_site_builder_blocks_order_on_whatsapp_fallback ): string {
		return $uplifters_site_builder_blocks_order_on_whatsapp_util::color( $uplifters_site_builder_blocks_order_on_whatsapp_get( $attribute_name, $key ), $uplifters_site_builder_blocks_order_on_whatsapp_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_order_on_whatsapp_values_d[ $uplifters_site_builder_blocks_order_on_whatsapp_device ] = array(
		'width'  => $uplifters_site_builder_blocks_order_on_whatsapp_util::choice( $uplifters_site_builder_blocks_order_on_whatsapp_get( 'width', 'width' ), array( 'auto', 'full' ), $uplifters_site_builder_blocks_order_on_whatsapp_fallback['width'] ),
		'align'  => $uplifters_site_builder_blocks_order_on_whatsapp_util::choice( $uplifters_site_builder_blocks_order_on_whatsapp_get( 'alignment', 'align' ), array_keys( $uplifters_site_builder_blocks_order_on_whatsapp_util::JUSTIFY ), $uplifters_site_builder_blocks_order_on_whatsapp_fallback['align'] ),
		'bg'     => $uplifters_site_builder_blocks_order_on_whatsapp_args['custom_colors'] ? $uplifters_site_builder_blocks_order_on_whatsapp_color( 'bgColor', 'bg' ) : $uplifters_site_builder_blocks_order_on_whatsapp_green,
		'text'   => $uplifters_site_builder_blocks_order_on_whatsapp_args['custom_colors'] ? $uplifters_site_builder_blocks_order_on_whatsapp_color( 'textColor', 'text' ) : '#ffffff',
		'hover'  => $uplifters_site_builder_blocks_order_on_whatsapp_args['custom_colors'] ? $uplifters_site_builder_blocks_order_on_whatsapp_color( 'hoverBgColor', 'hover' ) : '#1ebe5b',
		'radius' => $uplifters_site_builder_blocks_order_on_whatsapp_util::number( $uplifters_site_builder_blocks_order_on_whatsapp_get( 'radius', 'radius' ), $uplifters_site_builder_blocks_order_on_whatsapp_fallback['radius'], 0, 999 ),
		'font'   => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_order_on_whatsapp_util::responsive_value( $attributes, 'fontFamily', $uplifters_site_builder_blocks_order_on_whatsapp_device, 'inherit' )
		) ?: 'inherit',
		'font_size'   => $uplifters_site_builder_blocks_order_on_whatsapp_util::number( $uplifters_site_builder_blocks_order_on_whatsapp_get( 'fontSize', 'font_size' ), $uplifters_site_builder_blocks_order_on_whatsapp_fallback['font_size'], 10, 30 ),
		'font_weight' => $uplifters_site_builder_blocks_order_on_whatsapp_util::choice( (string) $uplifters_site_builder_blocks_order_on_whatsapp_get( 'fontWeight', 'font_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_order_on_whatsapp_fallback['font_weight'] ),
	);

	$uplifters_site_builder_blocks_order_on_whatsapp_previous = $uplifters_site_builder_blocks_order_on_whatsapp_values_d[ $uplifters_site_builder_blocks_order_on_whatsapp_device ];
}

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_order_on_whatsapp_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-order-on-whatsapp-' );
$uplifters_site_builder_blocks_order_on_whatsapp_s           = '#' . $uplifters_site_builder_blocks_order_on_whatsapp_instance_id;
$uplifters_site_builder_blocks_order_on_whatsapp_b           = $uplifters_site_builder_blocks_order_on_whatsapp_s . ' .' . $uplifters_site_builder_blocks_order_on_whatsapp_prefix . '__button';
$uplifters_site_builder_blocks_order_on_whatsapp_padding     = array(
	'small'  => '8px 14px',
	'medium' => '12px 20px',
	'large'  => '15px 26px',
);

$uplifters_site_builder_blocks_order_on_whatsapp_css  = $uplifters_site_builder_blocks_order_on_whatsapp_s . '{display:flex;}';
$uplifters_site_builder_blocks_order_on_whatsapp_css .= $uplifters_site_builder_blocks_order_on_whatsapp_b . '{display:inline-flex;align-items:center;justify-content:center;gap:.5em;box-sizing:border-box;max-width:100%;padding:' . $uplifters_site_builder_blocks_order_on_whatsapp_padding[ $uplifters_site_builder_blocks_order_on_whatsapp_args['size'] ] . ';border:0;line-height:1.2;text-align:center;text-decoration:none;cursor:pointer;transition:background-color .2s ease;}';
$uplifters_site_builder_blocks_order_on_whatsapp_css .= $uplifters_site_builder_blocks_order_on_whatsapp_b . ':focus-visible{outline:2px solid currentColor;outline-offset:2px;}';
$uplifters_site_builder_blocks_order_on_whatsapp_css .= $uplifters_site_builder_blocks_order_on_whatsapp_b . ' svg{display:block;flex:none;width:1.25em;height:1.25em;fill:currentColor;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_order_on_whatsapp_device => $uplifters_site_builder_blocks_order_on_whatsapp_media ) {
	$uplifters_site_builder_blocks_order_on_whatsapp_v = $uplifters_site_builder_blocks_order_on_whatsapp_values_d[ $uplifters_site_builder_blocks_order_on_whatsapp_device ];

	$uplifters_site_builder_blocks_order_on_whatsapp_css .= $uplifters_site_builder_blocks_order_on_whatsapp_media;
	$uplifters_site_builder_blocks_order_on_whatsapp_css .= $uplifters_site_builder_blocks_order_on_whatsapp_s . '{justify-content:' . $uplifters_site_builder_blocks_order_on_whatsapp_util::JUSTIFY[ $uplifters_site_builder_blocks_order_on_whatsapp_v['align'] ] . ';}';
	$uplifters_site_builder_blocks_order_on_whatsapp_css .= $uplifters_site_builder_blocks_order_on_whatsapp_b . '{width:' . ( 'full' === $uplifters_site_builder_blocks_order_on_whatsapp_v['width'] ? '100%' : 'auto' ) . ';background-color:' . $uplifters_site_builder_blocks_order_on_whatsapp_v['bg'] . ';color:' . $uplifters_site_builder_blocks_order_on_whatsapp_v['text'] . ';border-radius:' . $uplifters_site_builder_blocks_order_on_whatsapp_v['radius'] . 'px;font-family:' . $uplifters_site_builder_blocks_order_on_whatsapp_v['font'] . ';font-size:' . $uplifters_site_builder_blocks_order_on_whatsapp_v['font_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_order_on_whatsapp_v['font_weight'] . ';}';
	$uplifters_site_builder_blocks_order_on_whatsapp_css .= $uplifters_site_builder_blocks_order_on_whatsapp_b . ':hover,' . $uplifters_site_builder_blocks_order_on_whatsapp_b . ':focus-visible{background-color:' . $uplifters_site_builder_blocks_order_on_whatsapp_v['hover'] . ';color:' . $uplifters_site_builder_blocks_order_on_whatsapp_v['text'] . ';}';
	$uplifters_site_builder_blocks_order_on_whatsapp_css .= '' !== $uplifters_site_builder_blocks_order_on_whatsapp_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_order_on_whatsapp_css );

/*
 * The message's template and values go in the context, for view.js to
 * write the chosen variation's and quantity's message into the href.
 */
$uplifters_site_builder_blocks_order_on_whatsapp_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'                  => $uplifters_site_builder_blocks_order_on_whatsapp_instance_id,
		'class'               => $uplifters_site_builder_blocks_order_on_whatsapp_prefix,
		'data-wp-interactive' => 'uplifters-site-builder-blocks/order-on-whatsapp',
		'data-wp-context'     => (string) wp_json_encode(
			array(
				'productId'  => $uplifters_site_builder_blocks_order_on_whatsapp_product->get_id(),
				'number'     => $uplifters_site_builder_blocks_order_on_whatsapp_number,
				'template'   => $uplifters_site_builder_blocks_order_on_whatsapp_template,
				'values'     => $uplifters_site_builder_blocks_order_on_whatsapp_values,
				'variations' => (object) $uplifters_site_builder_blocks_order_on_whatsapp_variations,
			)
		),
		'data-wp-watch'       => 'callbacks.follow',
	)
);

\UpliftersSiteBuilderBlocks\Modules\StoreBuilder\StoreEnhance\FrontModules::seed_product( $uplifters_site_builder_blocks_order_on_whatsapp_product );

// A name that starts with the words on the button, so speech users can say
// them, and names the product ("Order on WhatsApp: Blue T-shirt").
/* translators: 1: the button's text, 2: product name. */
$uplifters_site_builder_blocks_order_on_whatsapp_label = sprintf( __( '%1$s: %2$s', 'uplifters-site-builder-blocks' ), $uplifters_site_builder_blocks_order_on_whatsapp_args['text'], $uplifters_site_builder_blocks_order_on_whatsapp_product->get_name() );

$uplifters_site_builder_blocks_order_on_whatsapp_icon = $uplifters_site_builder_blocks_order_on_whatsapp_args['icon']
	? '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' . esc_attr( $uplifters_site_builder_blocks_order_on_whatsapp_link::ICONS['whatsapp'] ) . '"></path></svg>'
	: '';
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_order_on_whatsapp_wrapper_attributes, array() );
	?>
>
	<a
		class="uplifters-site-builder-blocks-order-on-whatsapp__button"
		href="<?php echo esc_attr( $uplifters_site_builder_blocks_order_on_whatsapp_href ); // Not esc_url(): it drops the message's line breaks (%0A); see ContactChannels::link(). ?>"
		target="_blank"
		rel="noopener noreferrer nofollow"
		aria-label="<?php echo esc_attr( $uplifters_site_builder_blocks_order_on_whatsapp_label ); ?>"
	>
		<?php
		if ( 'before' === $uplifters_site_builder_blocks_order_on_whatsapp_args['icon_position'] ) {
			// Fixed markup; the path data is escaped above.
			echo $uplifters_site_builder_blocks_order_on_whatsapp_icon; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		}
		?>
		<span><?php echo esc_html( (string) $uplifters_site_builder_blocks_order_on_whatsapp_args['text'] ); ?></span>
		<?php
		if ( 'after' === $uplifters_site_builder_blocks_order_on_whatsapp_args['icon_position'] ) {
			echo $uplifters_site_builder_blocks_order_on_whatsapp_icon; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		}
		?>
	</a>
</div>
