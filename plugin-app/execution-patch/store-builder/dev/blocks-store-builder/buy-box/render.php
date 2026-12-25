<?php
/**
 * Server-side render callback for the Buy Box block.
 *
 * The store module's own add-to-cart form (ProductBuyBox): options, quantity and
 * the add-to-cart button for the product the block is placed with. It is a
 * real <form> that posts to the product the way WooCommerce's does, so it
 * still adds to the cart with no script. With its Interactivity module
 * (view.js, bound through the directives and context below):
 * - a variable product's options are dropdowns or swatches (Selector style;
 *   an attribute shows as swatches when it has a Swatch type, ProductSwatches).
 *   Options that make no variation with the rest of the choice are disabled,
 *   and "Clear" resets the choice. The chosen variation goes to the product
 *   store (uplifters-site-builder-blocks/product), so the gallery, Product
 *   Info and Sale Countdown follow it;
 * - the quantity stepper keeps to the product's minimum, maximum and step;
 * - the button adds through the cart store (uplifters-site-builder-blocks/cart,
 *   the Store API's cart/add-item) without a reload, shows that it worked,
 *   and errors show under it. It stays disabled, with a message saying why,
 *   until every option is chosen.
 * A grouped product takes a quantity per child product; an external product
 * gets a button to its URL. Any other product type renders nothing: its form
 * comes from another plugin (the editor says so).
 *
 * The CSS is keyed by the style attributes and attached once
 * (ProductBlocksStyle).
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

$uplifters_site_builder_blocks_buy_box_product = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductContext::product( $block );

// A variation sells through its parent's Buy Box.
if ( $uplifters_site_builder_blocks_buy_box_product && $uplifters_site_builder_blocks_buy_box_product->is_type( 'variation' ) ) {
	$uplifters_site_builder_blocks_buy_box_product = wc_get_product( $uplifters_site_builder_blocks_buy_box_product->get_parent_id() );
}

$uplifters_site_builder_blocks_buy_box_helper = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductBuyBox::class;

if ( ! $uplifters_site_builder_blocks_buy_box_product instanceof WC_Product || ! $uplifters_site_builder_blocks_buy_box_helper::is_supported( $uplifters_site_builder_blocks_buy_box_product ) ) {
	return;
}

$uplifters_site_builder_blocks_buy_box_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_buy_box_prefix = 'uplifters-site-builder-blocks-buy-box';
$uplifters_site_builder_blocks_buy_box_type   = $uplifters_site_builder_blocks_buy_box_product->get_type();
$uplifters_site_builder_blocks_buy_box_id     = $uplifters_site_builder_blocks_buy_box_product->get_id();

/*
 * Settings.
 */
$uplifters_site_builder_blocks_buy_box_swatches      = 'dropdown' !== ( $attributes['selectorStyle'] ?? 'swatches' );
$uplifters_site_builder_blocks_buy_box_show_quantity = ! isset( $attributes['showQuantity'] ) || (bool) $attributes['showQuantity'];
$uplifters_site_builder_blocks_buy_box_show_stock    = ! isset( $attributes['showStock'] ) || (bool) $attributes['showStock'];
$uplifters_site_builder_blocks_buy_box_button_text   = trim( sanitize_text_field( (string) ( $attributes['buttonText'] ?? '' ) ) );

if ( 'external' === $uplifters_site_builder_blocks_buy_box_type ) {
	$uplifters_site_builder_blocks_buy_box_button_text = '' !== $uplifters_site_builder_blocks_buy_box_button_text ? $uplifters_site_builder_blocks_buy_box_button_text : $uplifters_site_builder_blocks_buy_box_product->single_add_to_cart_text();
} elseif ( '' === $uplifters_site_builder_blocks_buy_box_button_text ) {
	// WooCommerce's own text, which extensions adjust through its filter.
	$uplifters_site_builder_blocks_buy_box_button_text = $uplifters_site_builder_blocks_buy_box_product->single_add_to_cart_text();
}

/*
 * What the product sells, and whether it can be bought at all.
 */
$uplifters_site_builder_blocks_buy_box_selectors  = array();
$uplifters_site_builder_blocks_buy_box_variations = array();
$uplifters_site_builder_blocks_buy_box_children   = array();
$uplifters_site_builder_blocks_buy_box_chosen     = array();
$uplifters_site_builder_blocks_buy_box_quantity   = $uplifters_site_builder_blocks_buy_box_helper::quantity( $uplifters_site_builder_blocks_buy_box_product );
$uplifters_site_builder_blocks_buy_box_stock      = $uplifters_site_builder_blocks_buy_box_show_stock ? $uplifters_site_builder_blocks_buy_box_helper::stock_text( $uplifters_site_builder_blocks_buy_box_product ) : '';
$uplifters_site_builder_blocks_buy_box_sold_out   = '';

switch ( $uplifters_site_builder_blocks_buy_box_type ) {
	case 'variable':
		$uplifters_site_builder_blocks_buy_box_selectors  = $uplifters_site_builder_blocks_buy_box_helper::selectors( $uplifters_site_builder_blocks_buy_box_product, $uplifters_site_builder_blocks_buy_box_swatches );
		$uplifters_site_builder_blocks_buy_box_variations = $uplifters_site_builder_blocks_buy_box_product instanceof WC_Product_Variable ? $uplifters_site_builder_blocks_buy_box_helper::variations( $uplifters_site_builder_blocks_buy_box_product ) : array();
		$uplifters_site_builder_blocks_buy_box_chosen     = $uplifters_site_builder_blocks_buy_box_helper::defaults( $uplifters_site_builder_blocks_buy_box_product, $uplifters_site_builder_blocks_buy_box_selectors );

		if ( ! $uplifters_site_builder_blocks_buy_box_selectors ) {
			return;
		}

		if ( ! $uplifters_site_builder_blocks_buy_box_variations ) {
			$uplifters_site_builder_blocks_buy_box_sold_out = __( 'This product is currently out of stock and unavailable.', 'uplifters-site-builder-blocks' );
		}

		$uplifters_site_builder_blocks_buy_box_stock = '';
		break;

	case 'grouped':
		$uplifters_site_builder_blocks_buy_box_children = $uplifters_site_builder_blocks_buy_box_helper::children( $uplifters_site_builder_blocks_buy_box_product );

		if ( ! $uplifters_site_builder_blocks_buy_box_children ) {
			return;
		}

		break;

	case 'external':
		if ( '' === (string) $uplifters_site_builder_blocks_buy_box_product->get_product_url() ) {
			return;
		}

		break;

	default:
		if ( ! $uplifters_site_builder_blocks_buy_box_product->is_purchasable() ) {
			return;
		}

		if ( ! $uplifters_site_builder_blocks_buy_box_product->is_in_stock() ) {
			// Out of stock: the stock line, and no button.
			$uplifters_site_builder_blocks_buy_box_sold_out = $uplifters_site_builder_blocks_buy_box_helper::stock_text( $uplifters_site_builder_blocks_buy_box_product );
		}
}

/*
 * What the block sells with, passed through the extension filter every split
 * block offers (the swatches, S09, are a split feature drawn here).
 */
$uplifters_site_builder_blocks_buy_box_args = (array) apply_filters(
	'uplifters_site_builder_blocks_buy_box_render_args',
	array(
		'selectors'   => $uplifters_site_builder_blocks_buy_box_selectors,
		'button_text' => $uplifters_site_builder_blocks_buy_box_button_text,
		'show_stock'  => $uplifters_site_builder_blocks_buy_box_show_stock,
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_buy_box_selectors   = is_array( $uplifters_site_builder_blocks_buy_box_args['selectors'] ?? null ) ? $uplifters_site_builder_blocks_buy_box_args['selectors'] : $uplifters_site_builder_blocks_buy_box_selectors;
$uplifters_site_builder_blocks_buy_box_button_text = (string) ( $uplifters_site_builder_blocks_buy_box_args['button_text'] ?? $uplifters_site_builder_blocks_buy_box_button_text );
$uplifters_site_builder_blocks_buy_box_show_stock  = ! empty( $uplifters_site_builder_blocks_buy_box_args['show_stock'] );

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_buy_box_values   = array();
$uplifters_site_builder_blocks_buy_box_previous = array(
	'layout'         => 'inline',
	'button_bg'      => '#111827',
	'button_text'    => '#ffffff',
	'button_hover'   => '#374151',
	'button_hover_t' => '#ffffff',
	'button_radius'  => 8,
	'stepper_border' => '#d1d5db',
	'label_size'     => 14,
	'label_weight'   => '600',
	'label_color'    => '#111827',
	'swatch_size'    => 32,
	'swatch_gap'     => 8,
	'selected'       => '#111827',
	'swatch_text'    => 14,
	'swatch_weight'  => '500',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_buy_box_device ) {
	$uplifters_site_builder_blocks_buy_box_fallback = $uplifters_site_builder_blocks_buy_box_previous;

	$uplifters_site_builder_blocks_buy_box_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_buy_box_util, $uplifters_site_builder_blocks_buy_box_device, $uplifters_site_builder_blocks_buy_box_fallback ) {
		return $uplifters_site_builder_blocks_buy_box_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_buy_box_device, $uplifters_site_builder_blocks_buy_box_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_buy_box_number = static function ( string $attribute_name, string $key, int $minimum, int $maximum ) use ( $uplifters_site_builder_blocks_buy_box_get, $uplifters_site_builder_blocks_buy_box_util, $uplifters_site_builder_blocks_buy_box_fallback ): int {
		return $uplifters_site_builder_blocks_buy_box_util::number( $uplifters_site_builder_blocks_buy_box_get( $attribute_name, $key ), $uplifters_site_builder_blocks_buy_box_fallback[ $key ], $minimum, $maximum );
	};

	$uplifters_site_builder_blocks_buy_box_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_buy_box_get, $uplifters_site_builder_blocks_buy_box_util, $uplifters_site_builder_blocks_buy_box_fallback ): string {
		return $uplifters_site_builder_blocks_buy_box_util::color( $uplifters_site_builder_blocks_buy_box_get( $attribute_name, $key ), $uplifters_site_builder_blocks_buy_box_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_buy_box_weight = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_buy_box_get, $uplifters_site_builder_blocks_buy_box_util, $uplifters_site_builder_blocks_buy_box_fallback ): string {
		return $uplifters_site_builder_blocks_buy_box_util::choice( (string) $uplifters_site_builder_blocks_buy_box_get( $attribute_name, $key ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_buy_box_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_buy_box_values[ $uplifters_site_builder_blocks_buy_box_device ] = array(
		'layout'         => $uplifters_site_builder_blocks_buy_box_util::choice( (string) $uplifters_site_builder_blocks_buy_box_get( 'layout', 'layout' ), array( 'inline', 'stacked', 'full' ), $uplifters_site_builder_blocks_buy_box_fallback['layout'] ),
		'button_bg'      => $uplifters_site_builder_blocks_buy_box_color( 'buttonBgColor', 'button_bg' ),
		'button_text'    => $uplifters_site_builder_blocks_buy_box_color( 'buttonTextColor', 'button_text' ),
		'button_hover'   => $uplifters_site_builder_blocks_buy_box_color( 'buttonHoverBgColor', 'button_hover' ),
		'button_hover_t' => $uplifters_site_builder_blocks_buy_box_color( 'buttonHoverTextColor', 'button_hover_t' ),
		'button_radius'  => $uplifters_site_builder_blocks_buy_box_number( 'buttonRadius', 'button_radius', 0, 999 ),
		'stepper_border' => $uplifters_site_builder_blocks_buy_box_color( 'stepperBorderColor', 'stepper_border' ),
		'label_font'     => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_buy_box_util::responsive_value( $attributes, 'labelFontFamily', $uplifters_site_builder_blocks_buy_box_device, 'inherit' )
		) ?: 'inherit',
		'label_size'     => $uplifters_site_builder_blocks_buy_box_number( 'labelFontSize', 'label_size', 10, 28 ),
		'label_weight'   => $uplifters_site_builder_blocks_buy_box_weight( 'labelFontWeight', 'label_weight' ),
		'label_color'    => $uplifters_site_builder_blocks_buy_box_color( 'labelColor', 'label_color' ),
		'swatch_size'    => $uplifters_site_builder_blocks_buy_box_number( 'swatchSize', 'swatch_size', 20, 72 ),
		'swatch_gap'     => $uplifters_site_builder_blocks_buy_box_number( 'swatchGap', 'swatch_gap', 0, 32 ),
		'selected'       => $uplifters_site_builder_blocks_buy_box_color( 'selectedBorderColor', 'selected' ),
		'swatch_text'    => $uplifters_site_builder_blocks_buy_box_number( 'swatchLabelFontSize', 'swatch_text', 10, 24 ),
		'swatch_weight'  => $uplifters_site_builder_blocks_buy_box_weight( 'swatchLabelFontWeight', 'swatch_weight' ),
	);

	$uplifters_site_builder_blocks_buy_box_previous = $uplifters_site_builder_blocks_buy_box_values[ $uplifters_site_builder_blocks_buy_box_device ];
}

/*
 * CSS: style.scss lays the block out with custom properties; these set them
 * per device, keyed by the style attributes.
 */
$uplifters_site_builder_blocks_buy_box_style_attributes = $attributes;
unset( $uplifters_site_builder_blocks_buy_box_style_attributes['preview'], $uplifters_site_builder_blocks_buy_box_style_attributes['selectorStyle'], $uplifters_site_builder_blocks_buy_box_style_attributes['showQuantity'], $uplifters_site_builder_blocks_buy_box_style_attributes['buttonText'], $uplifters_site_builder_blocks_buy_box_style_attributes['showStock'] );

$uplifters_site_builder_blocks_buy_box_class = $uplifters_site_builder_blocks_buy_box_prefix . '-' . substr( md5( (string) wp_json_encode( $uplifters_site_builder_blocks_buy_box_style_attributes ) ), 0, 10 );
$uplifters_site_builder_blocks_buy_box_size  = $uplifters_site_builder_blocks_buy_box_util::choice( $attributes['buttonSize'] ?? 'medium', array( 'small', 'medium', 'large' ), 'medium' );
$uplifters_site_builder_blocks_buy_box_shape = $uplifters_site_builder_blocks_buy_box_util::choice( $attributes['swatchShape'] ?? 'circle', array( 'circle', 'rounded', 'square' ), 'circle' );
$uplifters_site_builder_blocks_buy_box_steps = $uplifters_site_builder_blocks_buy_box_util::choice( $attributes['stepperStyle'] ?? 'boxed', array( 'boxed', 'rounded', 'minimal' ), 'boxed' );

// Layout => flex direction, cross-axis alignment, whether the button grows.
$uplifters_site_builder_blocks_buy_box_layouts = array(
	'inline'  => array( 'row', 'center', '0' ),
	'stacked' => array( 'column', 'flex-start', '0' ),
	'full'    => array( 'row', 'stretch', '1' ),
);

$uplifters_site_builder_blocks_buy_box_css = '';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_buy_box_device => $uplifters_site_builder_blocks_buy_box_media ) {
	$uplifters_site_builder_blocks_buy_box_v      = $uplifters_site_builder_blocks_buy_box_values[ $uplifters_site_builder_blocks_buy_box_device ];
	$uplifters_site_builder_blocks_buy_box_layout = $uplifters_site_builder_blocks_buy_box_layouts[ $uplifters_site_builder_blocks_buy_box_v['layout'] ];
	$uplifters_site_builder_blocks_buy_box_var    = '--' . $uplifters_site_builder_blocks_buy_box_prefix . '-';

	$uplifters_site_builder_blocks_buy_box_css .= $uplifters_site_builder_blocks_buy_box_media . '.' . $uplifters_site_builder_blocks_buy_box_class . '{';
	$uplifters_site_builder_blocks_buy_box_css .= $uplifters_site_builder_blocks_buy_box_var . 'direction:' . $uplifters_site_builder_blocks_buy_box_layout[0] . ';';
	$uplifters_site_builder_blocks_buy_box_css .= $uplifters_site_builder_blocks_buy_box_var . 'align:' . $uplifters_site_builder_blocks_buy_box_layout[1] . ';';
	$uplifters_site_builder_blocks_buy_box_css .= $uplifters_site_builder_blocks_buy_box_var . 'grow:' . $uplifters_site_builder_blocks_buy_box_layout[2] . ';';
	$uplifters_site_builder_blocks_buy_box_css .= $uplifters_site_builder_blocks_buy_box_var . 'button-bg:' . $uplifters_site_builder_blocks_buy_box_v['button_bg'] . ';';
	$uplifters_site_builder_blocks_buy_box_css .= $uplifters_site_builder_blocks_buy_box_var . 'button-color:' . $uplifters_site_builder_blocks_buy_box_v['button_text'] . ';';
	$uplifters_site_builder_blocks_buy_box_css .= $uplifters_site_builder_blocks_buy_box_var . 'button-hover-bg:' . $uplifters_site_builder_blocks_buy_box_v['button_hover'] . ';';
	$uplifters_site_builder_blocks_buy_box_css .= $uplifters_site_builder_blocks_buy_box_var . 'button-hover-color:' . $uplifters_site_builder_blocks_buy_box_v['button_hover_t'] . ';';
	$uplifters_site_builder_blocks_buy_box_css .= $uplifters_site_builder_blocks_buy_box_var . 'button-radius:' . $uplifters_site_builder_blocks_buy_box_v['button_radius'] . 'px;';
	$uplifters_site_builder_blocks_buy_box_css .= $uplifters_site_builder_blocks_buy_box_var . 'stepper-border:' . $uplifters_site_builder_blocks_buy_box_v['stepper_border'] . ';';
	$uplifters_site_builder_blocks_buy_box_css .= $uplifters_site_builder_blocks_buy_box_var . 'label-font:' . $uplifters_site_builder_blocks_buy_box_v['label_font'] . ';';
	$uplifters_site_builder_blocks_buy_box_css .= $uplifters_site_builder_blocks_buy_box_var . 'label-size:' . $uplifters_site_builder_blocks_buy_box_v['label_size'] . 'px;';
	$uplifters_site_builder_blocks_buy_box_css .= $uplifters_site_builder_blocks_buy_box_var . 'label-weight:' . $uplifters_site_builder_blocks_buy_box_v['label_weight'] . ';';
	$uplifters_site_builder_blocks_buy_box_css .= $uplifters_site_builder_blocks_buy_box_var . 'label-color:' . $uplifters_site_builder_blocks_buy_box_v['label_color'] . ';';
	$uplifters_site_builder_blocks_buy_box_css .= $uplifters_site_builder_blocks_buy_box_var . 'swatch-size:' . $uplifters_site_builder_blocks_buy_box_v['swatch_size'] . 'px;';
	$uplifters_site_builder_blocks_buy_box_css .= $uplifters_site_builder_blocks_buy_box_var . 'swatch-gap:' . $uplifters_site_builder_blocks_buy_box_v['swatch_gap'] . 'px;';
	$uplifters_site_builder_blocks_buy_box_css .= $uplifters_site_builder_blocks_buy_box_var . 'swatch-selected:' . $uplifters_site_builder_blocks_buy_box_v['selected'] . ';';
	$uplifters_site_builder_blocks_buy_box_css .= $uplifters_site_builder_blocks_buy_box_var . 'swatch-text:' . $uplifters_site_builder_blocks_buy_box_v['swatch_text'] . 'px;';
	$uplifters_site_builder_blocks_buy_box_css .= $uplifters_site_builder_blocks_buy_box_var . 'swatch-weight:' . $uplifters_site_builder_blocks_buy_box_v['swatch_weight'] . ';';
	$uplifters_site_builder_blocks_buy_box_css .= '}' . ( '' !== $uplifters_site_builder_blocks_buy_box_media ? '}' : '' );
}

\UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductBlocksStyle::enqueue_once(
	$block,
	$uplifters_site_builder_blocks_buy_box_class,
	$uplifters_site_builder_blocks_buy_box_css
);

$uplifters_site_builder_blocks_buy_box_wrapper = array(
	'class' => implode(
		' ',
		array(
			$uplifters_site_builder_blocks_buy_box_prefix,
			$uplifters_site_builder_blocks_buy_box_class,
			'is-type-' . $uplifters_site_builder_blocks_buy_box_type,
			'is-size-' . $uplifters_site_builder_blocks_buy_box_size,
			'is-shape-' . $uplifters_site_builder_blocks_buy_box_shape,
			'is-stepper-' . $uplifters_site_builder_blocks_buy_box_steps,
		)
	),
);

// Sold out, or an external product: no form.
$uplifters_site_builder_blocks_buy_box_has_form = '' === $uplifters_site_builder_blocks_buy_box_sold_out && 'external' !== $uplifters_site_builder_blocks_buy_box_type;
$uplifters_site_builder_blocks_buy_box_fields   = wp_list_pluck( $uplifters_site_builder_blocks_buy_box_selectors, 'field' );

// The variation the starting choice (the product's default options) points to.
$uplifters_site_builder_blocks_buy_box_match = 'variable' === $uplifters_site_builder_blocks_buy_box_type
	? $uplifters_site_builder_blocks_buy_box_helper::match( $uplifters_site_builder_blocks_buy_box_variations, $uplifters_site_builder_blocks_buy_box_chosen, $uplifters_site_builder_blocks_buy_box_fields )
	: null;

if ( ! $uplifters_site_builder_blocks_buy_box_has_form ) {
	$uplifters_site_builder_blocks_buy_box_wrapper_attributes = get_block_wrapper_attributes( $uplifters_site_builder_blocks_buy_box_wrapper );
	?>
	<div
		<?php
		// get_block_wrapper_attributes() already escapes every value with
		// esc_attr() before returning. wp_kses() with an empty allowlist
		// leaves that string unchanged and satisfies static analysis.
		echo wp_kses( $uplifters_site_builder_blocks_buy_box_wrapper_attributes, array() );
		?>
	>
		<?php if ( '' !== $uplifters_site_builder_blocks_buy_box_sold_out ) : ?>
			<p class="uplifters-site-builder-blocks-buy-box__stock is-out-of-stock"><?php echo esc_html( $uplifters_site_builder_blocks_buy_box_sold_out ); ?></p>
		<?php else : ?>
			<div class="uplifters-site-builder-blocks-buy-box__actions">
				<a class="uplifters-site-builder-blocks-buy-box__button wp-element-button" href="<?php echo esc_url( $uplifters_site_builder_blocks_buy_box_product->get_product_url() ); ?>" rel="nofollow"><?php echo esc_html( $uplifters_site_builder_blocks_buy_box_button_text ); ?></a>
			</div>
		<?php endif; ?>
	</div>
	<?php
	return;
}

/*
 * The form as the starting choice leaves it; view.js keeps it up to date.
 */
$uplifters_site_builder_blocks_buy_box_min      = $uplifters_site_builder_blocks_buy_box_match ? (int) $uplifters_site_builder_blocks_buy_box_match['minQty'] : (int) $uplifters_site_builder_blocks_buy_box_quantity['min'];
$uplifters_site_builder_blocks_buy_box_max      = $uplifters_site_builder_blocks_buy_box_match ? (int) $uplifters_site_builder_blocks_buy_box_match['maxQty'] : (int) $uplifters_site_builder_blocks_buy_box_quantity['max'];
$uplifters_site_builder_blocks_buy_box_disabled = 'variable' === $uplifters_site_builder_blocks_buy_box_type
	&& ( ! $uplifters_site_builder_blocks_buy_box_match || empty( $uplifters_site_builder_blocks_buy_box_match['inStock'] ) || empty( $uplifters_site_builder_blocks_buy_box_match['purchasable'] ) );

if ( 'variable' === $uplifters_site_builder_blocks_buy_box_type && $uplifters_site_builder_blocks_buy_box_match && $uplifters_site_builder_blocks_buy_box_show_stock ) {
	$uplifters_site_builder_blocks_buy_box_stock = (string) $uplifters_site_builder_blocks_buy_box_match['stockText'];
}

$uplifters_site_builder_blocks_buy_box_instance = wp_unique_id( $uplifters_site_builder_blocks_buy_box_prefix . '-' );
$uplifters_site_builder_blocks_buy_box_hint_id  = $uplifters_site_builder_blocks_buy_box_instance . '-hint';
$uplifters_site_builder_blocks_buy_box_has_qty  = $uplifters_site_builder_blocks_buy_box_show_quantity && ! $uplifters_site_builder_blocks_buy_box_quantity['individually'] && 'grouped' !== $uplifters_site_builder_blocks_buy_box_type;
$uplifters_site_builder_blocks_buy_box_max_attr = $uplifters_site_builder_blocks_buy_box_max > 0 ? max( $uplifters_site_builder_blocks_buy_box_min, $uplifters_site_builder_blocks_buy_box_max ) : null;

/*
 * The block's Interactivity context (view.js): the product, its type and
 * name, its quantity limits and the texts it shows, and the choice with
 * everything the directives below show from it, as the starting choice (the
 * product's default options) leaves it. A variable product's variations
 * (ProductBuyBox::variations()) go in data-variations, so a choice finds its
 * variation without a request.
 */
$uplifters_site_builder_blocks_buy_box_context = array(
	'productId'    => $uplifters_site_builder_blocks_buy_box_id,
	'type'         => $uplifters_site_builder_blocks_buy_box_type,
	'name'         => $uplifters_site_builder_blocks_buy_box_product->get_name(),
	'fields'       => array_values( $uplifters_site_builder_blocks_buy_box_fields ),
	'limits'       => array(
		'min'  => (int) $uplifters_site_builder_blocks_buy_box_quantity['min'],
		'max'  => $uplifters_site_builder_blocks_buy_box_quantity['individually'] ? 1 : (int) $uplifters_site_builder_blocks_buy_box_quantity['max'],
		'step' => (int) $uplifters_site_builder_blocks_buy_box_quantity['step'],
	),
	'showStock'    => $uplifters_site_builder_blocks_buy_box_show_stock,
	'labels'       => array(
		'adding'      => __( 'Adding…', 'uplifters-site-builder-blocks' ),
		'added'       => __( 'Added to cart', 'uplifters-site-builder-blocks' ),
		/* translators: %s: product name. */
		'addedNotice' => __( '“%s” has been added to your cart.', 'uplifters-site-builder-blocks' ),
		'unavailable' => __( 'Sorry, this product is unavailable. Please choose a different combination.', 'uplifters-site-builder-blocks' ),
		'noQuantity'  => __( 'Enter a quantity for at least one product.', 'uplifters-site-builder-blocks' ),
		'failed'      => __( 'The product could not be added to your cart. Please try again.', 'uplifters-site-builder-blocks' ),
	),
	'chosen'       => (object) $uplifters_site_builder_blocks_buy_box_chosen,
	'variationId'  => $uplifters_site_builder_blocks_buy_box_match ? (int) $uplifters_site_builder_blocks_buy_box_match['id'] : 0,
	'hasChoice'    => (bool) array_filter( array_map( 'strval', $uplifters_site_builder_blocks_buy_box_chosen ), 'strlen' ),
	'hasVariation' => (bool) $uplifters_site_builder_blocks_buy_box_match,
	'stockText'    => $uplifters_site_builder_blocks_buy_box_stock,
	'hasStepper'   => $uplifters_site_builder_blocks_buy_box_has_qty,
	'quantity'     => $uplifters_site_builder_blocks_buy_box_min,
	'min'          => $uplifters_site_builder_blocks_buy_box_min,
	'max'          => $uplifters_site_builder_blocks_buy_box_max_attr,
	'blocked'      => $uplifters_site_builder_blocks_buy_box_disabled,
	'isLoading'    => false,
	'isAdded'      => false,
	'ownText'      => $uplifters_site_builder_blocks_buy_box_button_text,
	'buttonLabel'  => $uplifters_site_builder_blocks_buy_box_button_text,
	'notice'       => '',
	'error'        => '',
	'addedTimer'   => 0,
);

$uplifters_site_builder_blocks_buy_box_wrapper['data-wp-interactive'] = 'uplifters-site-builder-blocks/buy-box';
$uplifters_site_builder_blocks_buy_box_wrapper['data-wp-context']     = (string) wp_json_encode( $uplifters_site_builder_blocks_buy_box_context );
$uplifters_site_builder_blocks_buy_box_wrapper['data-wp-init']        = 'callbacks.start';

if ( 'variable' === $uplifters_site_builder_blocks_buy_box_type ) {
	$uplifters_site_builder_blocks_buy_box_wrapper['data-variations'] = (string) wp_json_encode( $uplifters_site_builder_blocks_buy_box_variations );
}

$uplifters_site_builder_blocks_buy_box_wrapper_attributes = get_block_wrapper_attributes( $uplifters_site_builder_blocks_buy_box_wrapper );

// The product store's entry for this product, and the cart store's address.
\UpliftersSiteBuilderBlocks\Modules\StoreBuilder\StoreEnhance\FrontModules::seed_product( $uplifters_site_builder_blocks_buy_box_product );
\UpliftersSiteBuilderBlocks\Modules\StoreBuilder\StoreEnhance\FrontModules::seed_cart();

// The minus and plus of a quantity stepper (Bootstrap Icons, MIT).
$uplifters_site_builder_blocks_buy_box_minus = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M4 8a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7A.5.5 0 0 1 4 8"></path></svg>';
$uplifters_site_builder_blocks_buy_box_plus  = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4"></path></svg>';
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_buy_box_wrapper_attributes, array() );
	?>
>
	<form
		class="uplifters-site-builder-blocks-buy-box__form"
		action="<?php echo esc_url( $uplifters_site_builder_blocks_buy_box_product->get_permalink() ); ?>"
		method="post"
		enctype="multipart/form-data"
		data-wp-on--submit="actions.submit"
	>
		<?php if ( 'variable' === $uplifters_site_builder_blocks_buy_box_type ) : ?>
			<div class="uplifters-site-builder-blocks-buy-box__options">
				<?php foreach ( $uplifters_site_builder_blocks_buy_box_selectors as $uplifters_site_builder_blocks_buy_box_selector ) : ?>
					<?php
					$uplifters_site_builder_blocks_buy_box_field_id = $uplifters_site_builder_blocks_buy_box_instance . '-' . sanitize_html_class( $uplifters_site_builder_blocks_buy_box_selector['field'] );
					$uplifters_site_builder_blocks_buy_box_selected = (string) ( $uplifters_site_builder_blocks_buy_box_chosen[ $uplifters_site_builder_blocks_buy_box_selector['field'] ] ?? '' );
					?>
					<?php if ( 'select' === $uplifters_site_builder_blocks_buy_box_selector['type'] ) : ?>
						<div class="uplifters-site-builder-blocks-buy-box__field is-select" data-field="<?php echo esc_attr( $uplifters_site_builder_blocks_buy_box_selector['field'] ); ?>">
							<label class="uplifters-site-builder-blocks-buy-box__label" for="<?php echo esc_attr( $uplifters_site_builder_blocks_buy_box_field_id ); ?>"><?php echo esc_html( $uplifters_site_builder_blocks_buy_box_selector['label'] ); ?></label>
							<select
								id="<?php echo esc_attr( $uplifters_site_builder_blocks_buy_box_field_id ); ?>"
								class="uplifters-site-builder-blocks-buy-box__select"
								name="<?php echo esc_attr( $uplifters_site_builder_blocks_buy_box_selector['field'] ); ?>"
								data-wp-on--change="actions.choose"
							>
								<option value=""><?php esc_html_e( 'Choose an option', 'uplifters-site-builder-blocks' ); ?></option>
								<?php foreach ( $uplifters_site_builder_blocks_buy_box_selector['options'] as $uplifters_site_builder_blocks_buy_box_option ) : ?>
									<option
										value="<?php echo esc_attr( $uplifters_site_builder_blocks_buy_box_option['value'] ); ?>"
										<?php selected( $uplifters_site_builder_blocks_buy_box_selected, $uplifters_site_builder_blocks_buy_box_option['value'] ); ?>
									><?php echo esc_html( $uplifters_site_builder_blocks_buy_box_option['label'] ); ?></option>
								<?php endforeach; ?>
							</select>
						</div>
					<?php else : ?>
						<fieldset class="uplifters-site-builder-blocks-buy-box__field is-swatches is-type-<?php echo esc_attr( $uplifters_site_builder_blocks_buy_box_selector['type'] ); ?>" data-field="<?php echo esc_attr( $uplifters_site_builder_blocks_buy_box_selector['field'] ); ?>">
							<legend class="uplifters-site-builder-blocks-buy-box__label"><?php echo esc_html( $uplifters_site_builder_blocks_buy_box_selector['label'] ); ?></legend>
							<div class="uplifters-site-builder-blocks-buy-box__swatches">
								<?php foreach ( $uplifters_site_builder_blocks_buy_box_selector['options'] as $uplifters_site_builder_blocks_buy_box_option ) : ?>
									<?php
									$uplifters_site_builder_blocks_buy_box_kind = 'label';

									if ( 'image' === $uplifters_site_builder_blocks_buy_box_selector['type'] && '' !== $uplifters_site_builder_blocks_buy_box_option['image'] ) {
										$uplifters_site_builder_blocks_buy_box_kind = 'image';
									} elseif ( 'color' === $uplifters_site_builder_blocks_buy_box_selector['type'] && '' !== $uplifters_site_builder_blocks_buy_box_option['color'] ) {
										$uplifters_site_builder_blocks_buy_box_kind = 'color';
									}
									?>
									<label
										class="uplifters-site-builder-blocks-buy-box__swatch is-<?php echo esc_attr( $uplifters_site_builder_blocks_buy_box_kind ); ?>"
										<?php if ( 'label' !== $uplifters_site_builder_blocks_buy_box_kind ) : ?>
											title="<?php echo esc_attr( $uplifters_site_builder_blocks_buy_box_option['label'] ); ?>"
										<?php endif; ?>
									>
										<input
											type="radio"
											class="uplifters-site-builder-blocks-buy-box__radio"
											name="<?php echo esc_attr( $uplifters_site_builder_blocks_buy_box_selector['field'] ); ?>"
											value="<?php echo esc_attr( $uplifters_site_builder_blocks_buy_box_option['value'] ); ?>"
											<?php checked( $uplifters_site_builder_blocks_buy_box_selected, $uplifters_site_builder_blocks_buy_box_option['value'] ); ?>
											data-wp-on--change="actions.choose"
										>
										<?php if ( 'image' === $uplifters_site_builder_blocks_buy_box_kind ) : ?>
											<img class="uplifters-site-builder-blocks-buy-box__swatch-image" src="<?php echo esc_url( $uplifters_site_builder_blocks_buy_box_option['image'] ); ?>" alt="" loading="lazy">
											<span class="screen-reader-text"><?php echo esc_html( $uplifters_site_builder_blocks_buy_box_option['label'] ); ?></span>
										<?php elseif ( 'color' === $uplifters_site_builder_blocks_buy_box_kind ) : ?>
											<span class="uplifters-site-builder-blocks-buy-box__swatch-color" style="<?php echo esc_attr( 'background-color:' . $uplifters_site_builder_blocks_buy_box_option['color'] ); ?>" aria-hidden="true"></span>
											<span class="screen-reader-text"><?php echo esc_html( $uplifters_site_builder_blocks_buy_box_option['label'] ); ?></span>
										<?php else : ?>
											<span class="uplifters-site-builder-blocks-buy-box__swatch-text"><?php echo esc_html( $uplifters_site_builder_blocks_buy_box_option['label'] ); ?></span>
										<?php endif; ?>
									</label>
								<?php endforeach; ?>
							</div>
						</fieldset>
					<?php endif; ?>
				<?php endforeach; ?>

				<button
					type="button"
					class="uplifters-site-builder-blocks-buy-box__clear"
					data-wp-on--click="actions.clear"
					data-wp-bind--hidden="!context.hasChoice"
				><?php esc_html_e( 'Clear', 'uplifters-site-builder-blocks' ); ?></button>
			</div>

			<input type="hidden" name="product_id" value="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_buy_box_id ); ?>">
			<input type="hidden" class="uplifters-site-builder-blocks-buy-box__variation" name="variation_id" value="<?php echo esc_attr( (string) ( $uplifters_site_builder_blocks_buy_box_match ? $uplifters_site_builder_blocks_buy_box_match['id'] : 0 ) ); ?>" data-wp-bind--value="context.variationId">
		<?php endif; ?>

		<?php if ( 'grouped' === $uplifters_site_builder_blocks_buy_box_type ) : ?>
			<ul class="uplifters-site-builder-blocks-buy-box__group">
				<?php foreach ( $uplifters_site_builder_blocks_buy_box_children as $uplifters_site_builder_blocks_buy_box_child ) : ?>
					<?php $uplifters_site_builder_blocks_buy_box_child_id = $uplifters_site_builder_blocks_buy_box_instance . '-child-' . $uplifters_site_builder_blocks_buy_box_child['id']; ?>
					<li class="uplifters-site-builder-blocks-buy-box__child">
						<div class="uplifters-site-builder-blocks-buy-box__child-info">
							<a class="uplifters-site-builder-blocks-buy-box__child-name" id="<?php echo esc_attr( $uplifters_site_builder_blocks_buy_box_child_id ); ?>" href="<?php echo esc_url( $uplifters_site_builder_blocks_buy_box_child['url'] ); ?>"><?php echo esc_html( $uplifters_site_builder_blocks_buy_box_child['name'] ); ?></a>
							<span class="uplifters-site-builder-blocks-buy-box__child-price"><?php echo wp_kses_post( $uplifters_site_builder_blocks_buy_box_child['priceHtml'] ); ?></span>
							<?php if ( $uplifters_site_builder_blocks_buy_box_show_stock && '' !== $uplifters_site_builder_blocks_buy_box_child['stockText'] ) : ?>
								<span class="uplifters-site-builder-blocks-buy-box__child-stock"><?php echo esc_html( $uplifters_site_builder_blocks_buy_box_child['stockText'] ); ?></span>
							<?php endif; ?>
						</div>
						<?php if ( $uplifters_site_builder_blocks_buy_box_child['inline'] ) : ?>
							<div class="uplifters-site-builder-blocks-buy-box__quantity">
								<button type="button" class="uplifters-site-builder-blocks-buy-box__step is-minus" data-step="-1" data-wp-on--click="actions.step" aria-label="<?php esc_attr_e( 'Decrease quantity', 'uplifters-site-builder-blocks' ); ?>"><?php echo $uplifters_site_builder_blocks_buy_box_minus; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed markup. ?></button>
								<input
									type="number"
									class="uplifters-site-builder-blocks-buy-box__qty"
									name="quantity[<?php echo esc_attr( (string) $uplifters_site_builder_blocks_buy_box_child['id'] ); ?>]"
									value="0"
									min="0"
									<?php echo $uplifters_site_builder_blocks_buy_box_child['max'] > 0 ? 'max="' . esc_attr( (string) $uplifters_site_builder_blocks_buy_box_child['max'] ) . '"' : ''; ?>
									step="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_buy_box_child['step'] ); ?>"
									inputmode="numeric"
									aria-labelledby="<?php echo esc_attr( $uplifters_site_builder_blocks_buy_box_child_id ); ?>"
									data-child-id="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_buy_box_child['id'] ); ?>"
									data-wp-on--change="actions.tidy"
								>
								<button type="button" class="uplifters-site-builder-blocks-buy-box__step is-plus" data-step="1" data-wp-on--click="actions.step" aria-label="<?php esc_attr_e( 'Increase quantity', 'uplifters-site-builder-blocks' ); ?>"><?php echo $uplifters_site_builder_blocks_buy_box_plus; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed markup. ?></button>
							</div>
						<?php else : ?>
							<a class="uplifters-site-builder-blocks-buy-box__child-link" href="<?php echo esc_url( $uplifters_site_builder_blocks_buy_box_child['url'] ); ?>"><?php echo esc_html( $uplifters_site_builder_blocks_buy_box_child['linkText'] ); ?></a>
						<?php endif; ?>
					</li>
				<?php endforeach; ?>
			</ul>
		<?php endif; ?>

		<?php if ( $uplifters_site_builder_blocks_buy_box_show_stock && 'grouped' !== $uplifters_site_builder_blocks_buy_box_type ) : ?>
			<p
				class="uplifters-site-builder-blocks-buy-box__stock"
				data-wp-text="context.stockText"
				data-wp-bind--hidden="!context.stockText"
			><?php echo esc_html( $uplifters_site_builder_blocks_buy_box_stock ); ?></p>
		<?php endif; ?>

		<div class="uplifters-site-builder-blocks-buy-box__actions">
			<?php if ( $uplifters_site_builder_blocks_buy_box_has_qty ) : ?>
				<div class="uplifters-site-builder-blocks-buy-box__quantity">
					<button type="button" class="uplifters-site-builder-blocks-buy-box__step is-minus" data-step="-1" data-wp-on--click="actions.step" aria-label="<?php esc_attr_e( 'Decrease quantity', 'uplifters-site-builder-blocks' ); ?>"><?php echo $uplifters_site_builder_blocks_buy_box_minus; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed markup. ?></button>
					<input
						type="number"
						class="uplifters-site-builder-blocks-buy-box__qty"
						name="quantity"
						value="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_buy_box_min ); ?>"
						min="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_buy_box_min ); ?>"
						<?php echo null !== $uplifters_site_builder_blocks_buy_box_max_attr ? 'max="' . esc_attr( (string) $uplifters_site_builder_blocks_buy_box_max_attr ) . '"' : ''; ?>
						step="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_buy_box_quantity['step'] ); ?>"
						inputmode="numeric"
						aria-label="<?php esc_attr_e( 'Product quantity', 'uplifters-site-builder-blocks' ); ?>"
						data-wp-bind--value="context.quantity"
						data-wp-bind--min="context.min"
						data-wp-bind--max="context.max"
						data-wp-on--change="actions.tidy"
					>
					<button type="button" class="uplifters-site-builder-blocks-buy-box__step is-plus" data-step="1" data-wp-on--click="actions.step" aria-label="<?php esc_attr_e( 'Increase quantity', 'uplifters-site-builder-blocks' ); ?>"><?php echo $uplifters_site_builder_blocks_buy_box_plus; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed markup. ?></button>
				</div>
			<?php elseif ( 'grouped' !== $uplifters_site_builder_blocks_buy_box_type ) : ?>
				<input type="hidden" name="quantity" value="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_buy_box_min ); ?>">
			<?php endif; ?>

			<button
				type="submit"
				class="uplifters-site-builder-blocks-buy-box__button wp-element-button"
				name="add-to-cart"
				value="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_buy_box_id ); ?>"
				aria-disabled="<?php echo $uplifters_site_builder_blocks_buy_box_disabled ? 'true' : 'false'; ?>"
				<?php if ( 'variable' === $uplifters_site_builder_blocks_buy_box_type ) : ?>
					aria-describedby="<?php echo esc_attr( $uplifters_site_builder_blocks_buy_box_hint_id ); ?>"
				<?php endif; ?>
				data-wp-bind--aria-disabled="context.blocked"
				data-wp-class--is-loading="context.isLoading"
				data-wp-class--is-added="context.isAdded"
			>
				<span class="uplifters-site-builder-blocks-buy-box__button-text" data-wp-text="context.buttonLabel"><?php echo esc_html( $uplifters_site_builder_blocks_buy_box_button_text ); ?></span>
			</button>
		</div>

		<?php if ( 'variable' === $uplifters_site_builder_blocks_buy_box_type ) : ?>
			<p
				class="uplifters-site-builder-blocks-buy-box__hint"
				id="<?php echo esc_attr( $uplifters_site_builder_blocks_buy_box_hint_id ); ?>"
				data-wp-bind--hidden="context.hasVariation"
			><?php esc_html_e( 'Choose an option for each of the choices above to add this product to your cart.', 'uplifters-site-builder-blocks' ); ?></p>
		<?php endif; ?>

		<p class="uplifters-site-builder-blocks-buy-box__notice" role="status" data-wp-text="context.notice" data-wp-bind--hidden="!context.notice"></p>
		<p class="uplifters-site-builder-blocks-buy-box__error" role="alert" data-wp-text="context.error" data-wp-bind--hidden="!context.error"></p>
	</form>
</div>
