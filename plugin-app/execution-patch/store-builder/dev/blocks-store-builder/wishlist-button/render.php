<?php
/**
 * Server-side render callback for the Wishlist Button block.
 *
 * A heart (or a heart with "Add to wishlist") that saves the product to the
 * shopper's wishlist and takes it off again: on the single product page, or
 * on any product the block is placed in. It is the same toggle as the hearts
 * on the product cards (data-uplifters-wishlist-toggle, see
 * wishlist-store.js), so the Wishlist Counter, the cards and the
 * Wishlist Page all change with it. The button is a toggle with
 * aria-pressed and a name with the product's ("Add Blue Tee to the
 * wishlist"); a short confirmation follows each change, with a link to the
 * wishlist page when there is one (WishlistPage).
 *
 * Shown by the wishlist store once it has loaded the list: without
 * JavaScript it could not do anything.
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

$uplifters_site_builder_blocks_wishlist_button_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_wishlist_button_prefix = 'uplifters-site-builder-blocks-wishlist-button';

// The product: the block's context (a product template or loop), or the
// product page it is on.
$uplifters_site_builder_blocks_wishlist_button_product_id = isset( $block->context['postId'], $block->context['postType'] ) && 'product' === $block->context['postType']
	? absint( $block->context['postId'] )
	: ( function_exists( 'is_product' ) && is_product() ? get_queried_object_id() : 0 );

$uplifters_site_builder_blocks_wishlist_button_product = $uplifters_site_builder_blocks_wishlist_button_product_id ? wc_get_product( $uplifters_site_builder_blocks_wishlist_button_product_id ) : null;

if ( ! $uplifters_site_builder_blocks_wishlist_button_product instanceof WC_Product || $uplifters_site_builder_blocks_wishlist_button_product->is_type( 'variation' ) ) {
	return;
}

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_wishlist_button_args = (array) apply_filters(
	'uplifters_site_builder_blocks_wishlist_button_render_args',
	array(
		'style'        => $uplifters_site_builder_blocks_wishlist_button_util::choice( $attributes['buttonStyle'] ?? 'icon-text', array( 'icon', 'icon-text' ), 'icon-text' ),
		'add_text'     => '' !== trim( (string) ( $attributes['addText'] ?? '' ) ) ? trim( (string) $attributes['addText'] ) : __( 'Add to wishlist', 'uplifters-site-builder-blocks' ),
		'saved_text'   => '' !== trim( (string) ( $attributes['savedText'] ?? '' ) ) ? trim( (string) $attributes['savedText'] ) : __( 'Saved to wishlist', 'uplifters-site-builder-blocks' ),
		'confirmation' => ! isset( $attributes['showConfirmation'] ) || (bool) $attributes['showConfirmation'],
		'page_url'     => \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\WishlistEnhance\WishlistPage::url(),
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_wishlist_button_with_text = 'icon-text' === $uplifters_site_builder_blocks_wishlist_button_args['style'];
$uplifters_site_builder_blocks_wishlist_button_name      = $uplifters_site_builder_blocks_wishlist_button_product->get_name();

// Names that start with the words on the button, so speech users can say them.
if ( $uplifters_site_builder_blocks_wishlist_button_with_text ) {
	/* translators: 1: the button's text, 2: product name. */
	$uplifters_site_builder_blocks_wishlist_button_label_add = sprintf( __( '%1$s: %2$s', 'uplifters-site-builder-blocks' ), $uplifters_site_builder_blocks_wishlist_button_args['add_text'], $uplifters_site_builder_blocks_wishlist_button_name );
	/* translators: 1: the button's text, 2: product name. */
	$uplifters_site_builder_blocks_wishlist_button_label_remove = sprintf( __( '%1$s: %2$s', 'uplifters-site-builder-blocks' ), $uplifters_site_builder_blocks_wishlist_button_args['saved_text'], $uplifters_site_builder_blocks_wishlist_button_name );
} else {
	/* translators: %s: product name. */
	$uplifters_site_builder_blocks_wishlist_button_label_add = sprintf( __( 'Add %s to the wishlist', 'uplifters-site-builder-blocks' ), $uplifters_site_builder_blocks_wishlist_button_name );
	/* translators: %s: product name. */
	$uplifters_site_builder_blocks_wishlist_button_label_remove = sprintf( __( 'Remove %s from the wishlist', 'uplifters-site-builder-blocks' ), $uplifters_site_builder_blocks_wishlist_button_name );
}

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_wishlist_button_values   = array();
$uplifters_site_builder_blocks_wishlist_button_previous = array(
	'align'       => 'left',
	'icon_size'   => 20,
	'icon'        => '#111827',
	'saved'       => '#dc2626',
	'text'        => '#111827',
	'bg'          => 'rgba(0,0,0,0)',
	'border'      => '#d1d5db',
	'radius'      => 999,
	'font_size'   => 15,
	'font_weight' => '600',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_wishlist_button_device ) {
	$uplifters_site_builder_blocks_wishlist_button_fallback = $uplifters_site_builder_blocks_wishlist_button_previous;

	$uplifters_site_builder_blocks_wishlist_button_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_wishlist_button_util, $uplifters_site_builder_blocks_wishlist_button_device, $uplifters_site_builder_blocks_wishlist_button_fallback ) {
		return $uplifters_site_builder_blocks_wishlist_button_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_wishlist_button_device, $uplifters_site_builder_blocks_wishlist_button_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_wishlist_button_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_wishlist_button_util, $uplifters_site_builder_blocks_wishlist_button_get, $uplifters_site_builder_blocks_wishlist_button_fallback ): string {
		return $uplifters_site_builder_blocks_wishlist_button_util::color( $uplifters_site_builder_blocks_wishlist_button_get( $attribute_name, $key ), $uplifters_site_builder_blocks_wishlist_button_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_wishlist_button_values[ $uplifters_site_builder_blocks_wishlist_button_device ] = array(
		'align'       => $uplifters_site_builder_blocks_wishlist_button_util::choice( $uplifters_site_builder_blocks_wishlist_button_get( 'alignment', 'align' ), array_keys( $uplifters_site_builder_blocks_wishlist_button_util::JUSTIFY ), $uplifters_site_builder_blocks_wishlist_button_fallback['align'] ),
		'icon_size'   => $uplifters_site_builder_blocks_wishlist_button_util::number( $uplifters_site_builder_blocks_wishlist_button_get( 'iconSize', 'icon_size' ), $uplifters_site_builder_blocks_wishlist_button_fallback['icon_size'], 12, 48 ),
		'icon'        => $uplifters_site_builder_blocks_wishlist_button_color( 'iconColor', 'icon' ),
		'saved'       => $uplifters_site_builder_blocks_wishlist_button_color( 'savedColor', 'saved' ),
		'text'        => $uplifters_site_builder_blocks_wishlist_button_color( 'textColor', 'text' ),
		'bg'          => $uplifters_site_builder_blocks_wishlist_button_color( 'bgColor', 'bg' ),
		'border'      => $uplifters_site_builder_blocks_wishlist_button_color( 'borderColor', 'border' ),
		'radius'      => $uplifters_site_builder_blocks_wishlist_button_util::number( $uplifters_site_builder_blocks_wishlist_button_get( 'radius', 'radius' ), $uplifters_site_builder_blocks_wishlist_button_fallback['radius'], 0, 999 ),
		'font'        => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_wishlist_button_util::responsive_value( $attributes, 'fontFamily', $uplifters_site_builder_blocks_wishlist_button_device, 'inherit' )
		) ?: 'inherit',
		'font_size'   => $uplifters_site_builder_blocks_wishlist_button_util::number( $uplifters_site_builder_blocks_wishlist_button_get( 'fontSize', 'font_size' ), $uplifters_site_builder_blocks_wishlist_button_fallback['font_size'], 10, 30 ),
		'font_weight' => $uplifters_site_builder_blocks_wishlist_button_util::choice( (string) $uplifters_site_builder_blocks_wishlist_button_get( 'fontWeight', 'font_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_wishlist_button_fallback['font_weight'] ),
	);

	$uplifters_site_builder_blocks_wishlist_button_previous = $uplifters_site_builder_blocks_wishlist_button_values[ $uplifters_site_builder_blocks_wishlist_button_device ];
}

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_wishlist_button_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-wishlist-button-' );
$uplifters_site_builder_blocks_wishlist_button_s           = '#' . $uplifters_site_builder_blocks_wishlist_button_instance_id;
$uplifters_site_builder_blocks_wishlist_button_p           = $uplifters_site_builder_blocks_wishlist_button_s . ' .' . $uplifters_site_builder_blocks_wishlist_button_prefix . '__';
$uplifters_site_builder_blocks_wishlist_button_t           = $uplifters_site_builder_blocks_wishlist_button_p . 'toggle';

$uplifters_site_builder_blocks_wishlist_button_css  = $uplifters_site_builder_blocks_wishlist_button_s . '{display:flex;flex-direction:column;gap:6px;}';
$uplifters_site_builder_blocks_wishlist_button_css .= $uplifters_site_builder_blocks_wishlist_button_t . '{display:inline-flex;align-items:center;justify-content:center;gap:8px;margin:0;border:1px solid;font:inherit;line-height:1.2;cursor:pointer;transition:transform .2s ease,color .2s ease,border-color .2s ease;}';
$uplifters_site_builder_blocks_wishlist_button_css .= $uplifters_site_builder_blocks_wishlist_button_t . '[hidden]{display:none;}';
$uplifters_site_builder_blocks_wishlist_button_css .= $uplifters_site_builder_blocks_wishlist_button_t . ( $uplifters_site_builder_blocks_wishlist_button_with_text ? '{padding:10px 18px;}' : '{width:44px;height:44px;padding:0;}' );
$uplifters_site_builder_blocks_wishlist_button_css .= $uplifters_site_builder_blocks_wishlist_button_t . ':hover,' . $uplifters_site_builder_blocks_wishlist_button_t . ':focus-visible{transform:scale(1.04);}';
$uplifters_site_builder_blocks_wishlist_button_css .= $uplifters_site_builder_blocks_wishlist_button_t . ' svg{display:block;flex:none;fill:currentColor;}';
$uplifters_site_builder_blocks_wishlist_button_css .= $uplifters_site_builder_blocks_wishlist_button_t . ' .is-on,' . $uplifters_site_builder_blocks_wishlist_button_t . '[aria-pressed="true"] .is-off{display:none;}';
$uplifters_site_builder_blocks_wishlist_button_css .= $uplifters_site_builder_blocks_wishlist_button_t . '[aria-pressed="true"] .is-on{display:block;}';
$uplifters_site_builder_blocks_wishlist_button_css .= $uplifters_site_builder_blocks_wishlist_button_t . '[aria-pressed="true"] span.is-on{display:inline;}';
$uplifters_site_builder_blocks_wishlist_button_css .= $uplifters_site_builder_blocks_wishlist_button_t . '.is-bumping svg{animation:uplifters-site-builder-blocks-wishlist-bump .35s ease;}';
$uplifters_site_builder_blocks_wishlist_button_css .= '@keyframes uplifters-site-builder-blocks-wishlist-bump{40%{transform:scale(1.25);}}';
$uplifters_site_builder_blocks_wishlist_button_css .= $uplifters_site_builder_blocks_wishlist_button_p . 'confirm{margin:0;font-size:13px;line-height:1.4;}';
$uplifters_site_builder_blocks_wishlist_button_css .= $uplifters_site_builder_blocks_wishlist_button_p . 'confirm:empty{display:none;}';
$uplifters_site_builder_blocks_wishlist_button_css .= $uplifters_site_builder_blocks_wishlist_button_p . 'confirm a{margin-inline-start:6px;color:inherit;font-weight:600;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_wishlist_button_device => $uplifters_site_builder_blocks_wishlist_button_media ) {
	$uplifters_site_builder_blocks_wishlist_button_v = $uplifters_site_builder_blocks_wishlist_button_values[ $uplifters_site_builder_blocks_wishlist_button_device ];

	$uplifters_site_builder_blocks_wishlist_button_css .= $uplifters_site_builder_blocks_wishlist_button_media;
	$uplifters_site_builder_blocks_wishlist_button_css .= $uplifters_site_builder_blocks_wishlist_button_s . '{align-items:' . $uplifters_site_builder_blocks_wishlist_button_util::JUSTIFY[ $uplifters_site_builder_blocks_wishlist_button_v['align'] ] . ';text-align:' . $uplifters_site_builder_blocks_wishlist_button_v['align'] . ';color:' . $uplifters_site_builder_blocks_wishlist_button_v['text'] . ';}';
	$uplifters_site_builder_blocks_wishlist_button_css .= $uplifters_site_builder_blocks_wishlist_button_t . '{background-color:' . $uplifters_site_builder_blocks_wishlist_button_v['bg'] . ';border-color:' . $uplifters_site_builder_blocks_wishlist_button_v['border'] . ';border-radius:' . $uplifters_site_builder_blocks_wishlist_button_v['radius'] . 'px;color:' . $uplifters_site_builder_blocks_wishlist_button_v['icon'] . ';font-family:' . $uplifters_site_builder_blocks_wishlist_button_v['font'] . ';font-size:' . $uplifters_site_builder_blocks_wishlist_button_v['font_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_wishlist_button_v['font_weight'] . ';}';
	$uplifters_site_builder_blocks_wishlist_button_css .= $uplifters_site_builder_blocks_wishlist_button_t . ' span{color:' . $uplifters_site_builder_blocks_wishlist_button_v['text'] . ';}';
	$uplifters_site_builder_blocks_wishlist_button_css .= $uplifters_site_builder_blocks_wishlist_button_t . '[aria-pressed="true"]{color:' . $uplifters_site_builder_blocks_wishlist_button_v['saved'] . ';border-color:' . $uplifters_site_builder_blocks_wishlist_button_v['saved'] . ';}';
	$uplifters_site_builder_blocks_wishlist_button_css .= $uplifters_site_builder_blocks_wishlist_button_t . ' svg{width:' . $uplifters_site_builder_blocks_wishlist_button_v['icon_size'] . 'px;height:' . $uplifters_site_builder_blocks_wishlist_button_v['icon_size'] . 'px;}';
	$uplifters_site_builder_blocks_wishlist_button_css .= '' !== $uplifters_site_builder_blocks_wishlist_button_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_wishlist_button_css );

$uplifters_site_builder_blocks_wishlist_button_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'                      => $uplifters_site_builder_blocks_wishlist_button_instance_id,
		'class'                   => $uplifters_site_builder_blocks_wishlist_button_prefix . ' is-' . $uplifters_site_builder_blocks_wishlist_button_args['style'],
		'data-uplifters-wishlist' => \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\WishlistEnhance\WishlistStore::config(),
		'data-confirm'            => $uplifters_site_builder_blocks_wishlist_button_args['confirmation'] ? '1' : '0',
		'data-page-url'           => esc_url_raw( (string) $uplifters_site_builder_blocks_wishlist_button_args['page_url'] ),
		'data-labels'             => (string) wp_json_encode(
			array(
				'saved'                   => __( 'Saved to your wishlist.', 'uplifters-site-builder-blocks' ),
				'removed'                 => __( 'Removed from your wishlist.', 'uplifters-site-builder-blocks' ),
				'view'                    => __( 'View wishlist', 'uplifters-site-builder-blocks' ),
				'error'                   => __( 'The wishlist could not be changed. Please try again.', 'uplifters-site-builder-blocks' ),
			)
		),
		'data-wp-interactive'     => 'uplifters-site-builder-blocks/wishlist-button',
		'data-wp-init'            => 'callbacks.start',
	)
);

?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_wishlist_button_wrapper_attributes, array() );
	?>
>
	<button
		type="button"
		class="uplifters-site-builder-blocks-wishlist-button__toggle"
		data-uplifters-wishlist-toggle
		data-product-id="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_wishlist_button_product->get_id() ); ?>"
		data-label-add="<?php echo esc_attr( $uplifters_site_builder_blocks_wishlist_button_label_add ); ?>"
		data-label-remove="<?php echo esc_attr( $uplifters_site_builder_blocks_wishlist_button_label_remove ); ?>"
		aria-label="<?php echo esc_attr( $uplifters_site_builder_blocks_wishlist_button_label_add ); ?>"
		aria-pressed="false"
		hidden
	>
		<svg class="is-off" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="<?php echo esc_attr( $uplifters_site_builder_blocks_wishlist_button_util::WISHLIST_ICON ); ?>"></path></svg>
		<svg class="is-on" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="<?php echo esc_attr( $uplifters_site_builder_blocks_wishlist_button_util::WISHLIST_ICON_FILL ); ?>"></path></svg>

		<?php if ( $uplifters_site_builder_blocks_wishlist_button_with_text ) : ?>
			<span class="is-off" aria-hidden="true"><?php echo esc_html( $uplifters_site_builder_blocks_wishlist_button_args['add_text'] ); ?></span>
			<span class="is-on" aria-hidden="true"><?php echo esc_html( $uplifters_site_builder_blocks_wishlist_button_args['saved_text'] ); ?></span>
		<?php endif; ?>
	</button>

	<p class="uplifters-site-builder-blocks-wishlist-button__confirm" aria-live="polite"></p>
</div>
