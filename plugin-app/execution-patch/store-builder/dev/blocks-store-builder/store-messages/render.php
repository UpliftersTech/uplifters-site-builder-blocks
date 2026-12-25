<?php
/**
 * Server-side render callback for the Store Messages block.
 *
 * WooCommerce's queued messages (success, error and info, such as "Added to
 * cart" or "Coupon code applied") in this block's design. They are taken
 * from WooCommerce's queue and the queue is cleared, so whatever prints
 * notices next, WooCommerce's own Store Notices block included, does not
 * print them again: each message shows once, where it renders first.
 *
 * view.js adds the messages the store module's own blocks say while the page is
 * open (through the shared cart store: a Store API answer such as "Only 2
 * left in stock"), with no reload, and dismisses or hides success messages.
 * Errors are role="alert"; success and info messages role="status".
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

$uplifters_site_builder_blocks_store_messages_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_store_messages_prefix = 'uplifters-site-builder-blocks-store-messages';

$uplifters_site_builder_blocks_store_messages_icons_on = ! isset( $attributes['showIcons'] ) || (bool) $attributes['showIcons'];
$uplifters_site_builder_blocks_store_messages_dismiss  = ! isset( $attributes['showDismiss'] ) || (bool) $attributes['showDismiss'];
$uplifters_site_builder_blocks_store_messages_hide     = max( 0, min( 60, (int) ( $attributes['autoHide'] ?? 0 ) ) );

// Bootstrap Icons path data (16 × 16) per type, and the dismiss cross.
$uplifters_site_builder_blocks_store_messages_icons = array(
	'success' => 'M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0m-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z',
	'error'   => 'M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0M8 4a.905.905 0 0 0-.9.995l.35 3.507a.552.552 0 0 0 1.1 0l.35-3.507A.905.905 0 0 0 8 4m.002 6a1 1 0 1 0 0 2 1 1 0 0 0 0-2',
	'info'    => 'M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16m.93-9.412-1 4.705c-.07.34.029.533.304.533.194 0 .487-.07.686-.246l-.088.416c-.287.346-.92.598-1.465.598-.703 0-1.002-.422-.808-1.319l.738-3.468c.064-.293.006-.399-.287-.47l-.451-.081.082-.381 2.29-.287zM8 5.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2',
	'close'   => 'M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708',
);

/*
 * WooCommerce's queue, by our type names; taking it clears it.
 */
$uplifters_site_builder_blocks_store_messages_items = array();

if ( function_exists( 'wc_get_notices' ) && function_exists( 'wc_clear_notices' ) && did_action( 'woocommerce_init' ) && WC()->session ) {
	foreach ( array( 'error' => 'error', 'success' => 'success', 'notice' => 'info' ) as $uplifters_site_builder_blocks_store_messages_wc_type => $uplifters_site_builder_blocks_store_messages_type ) {
		foreach ( (array) wc_get_notices( $uplifters_site_builder_blocks_store_messages_wc_type ) as $uplifters_site_builder_blocks_store_messages_notice ) {
			$uplifters_site_builder_blocks_store_messages_html = is_array( $uplifters_site_builder_blocks_store_messages_notice ) ? (string) ( $uplifters_site_builder_blocks_store_messages_notice['notice'] ?? '' ) : (string) $uplifters_site_builder_blocks_store_messages_notice;

			if ( '' !== trim( wp_strip_all_tags( $uplifters_site_builder_blocks_store_messages_html ) ) ) {
				$uplifters_site_builder_blocks_store_messages_items[] = array(
					'type' => $uplifters_site_builder_blocks_store_messages_type,
					'html' => $uplifters_site_builder_blocks_store_messages_html,
				);
			}
		}
	}

	wc_clear_notices();
}

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_store_messages_spec = array(
	'success_bg'     => array( 'successBgColor', 'color', '#f0fdf4' ),
	'success_text'   => array( 'successTextColor', 'color', '#14532d' ),
	'success_border' => array( 'successBorderColor', 'color', '#86efac' ),
	'success_icon'   => array( 'successIconColor', 'color', '#16a34a' ),
	'error_bg'       => array( 'errorBgColor', 'color', '#fef2f2' ),
	'error_text'     => array( 'errorTextColor', 'color', '#7f1d1d' ),
	'error_border'   => array( 'errorBorderColor', 'color', '#fca5a5' ),
	'error_icon'     => array( 'errorIconColor', 'color', '#dc2626' ),
	'info_bg'        => array( 'infoBgColor', 'color', '#eff6ff' ),
	'info_text'      => array( 'infoTextColor', 'color', '#1e3a8a' ),
	'info_border'    => array( 'infoBorderColor', 'color', '#93c5fd' ),
	'info_icon'      => array( 'infoIconColor', 'color', '#2563eb' ),
	'border_width'   => array( 'borderWidth', 'number', 1, 0, 8 ),
	'radius'         => array( 'radius', 'number', 8, 0, 40 ),
	'padding_y'      => array( 'paddingY', 'number', 14, 0, 60 ),
	'padding_x'      => array( 'paddingX', 'number', 16, 0, 60 ),
	'gap'            => array( 'gap', 'number', 10, 0, 40 ),
	'font'           => array( 'fontFamily', 'font', 'inherit' ),
	'font_size'      => array( 'fontSize', 'number', 15, 10, 30 ),
	'font_weight'    => array( 'fontWeight', 'weight', '400' ),
);

$uplifters_site_builder_blocks_store_messages_values   = array();
$uplifters_site_builder_blocks_store_messages_previous = array();

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_store_messages_device ) {
	$uplifters_site_builder_blocks_store_messages_v = array();

	foreach ( $uplifters_site_builder_blocks_store_messages_spec as $uplifters_site_builder_blocks_store_messages_key => $uplifters_site_builder_blocks_store_messages_entry ) {
		$uplifters_site_builder_blocks_store_messages_fallback = $uplifters_site_builder_blocks_store_messages_previous[ $uplifters_site_builder_blocks_store_messages_key ] ?? $uplifters_site_builder_blocks_store_messages_entry[2];
		$uplifters_site_builder_blocks_store_messages_raw      = $uplifters_site_builder_blocks_store_messages_util::responsive_value( $attributes, $uplifters_site_builder_blocks_store_messages_entry[0], $uplifters_site_builder_blocks_store_messages_device, 'font' === $uplifters_site_builder_blocks_store_messages_entry[1] ? 'inherit' : $uplifters_site_builder_blocks_store_messages_fallback );

		switch ( $uplifters_site_builder_blocks_store_messages_entry[1] ) {
			case 'color':
				$uplifters_site_builder_blocks_store_messages_v[ $uplifters_site_builder_blocks_store_messages_key ] = $uplifters_site_builder_blocks_store_messages_util::color( $uplifters_site_builder_blocks_store_messages_raw, (string) $uplifters_site_builder_blocks_store_messages_fallback );
				break;
			case 'number':
				$uplifters_site_builder_blocks_store_messages_v[ $uplifters_site_builder_blocks_store_messages_key ] = $uplifters_site_builder_blocks_store_messages_util::number( $uplifters_site_builder_blocks_store_messages_raw, (int) $uplifters_site_builder_blocks_store_messages_fallback, $uplifters_site_builder_blocks_store_messages_entry[3], $uplifters_site_builder_blocks_store_messages_entry[4] );
				break;
			case 'weight':
				$uplifters_site_builder_blocks_store_messages_v[ $uplifters_site_builder_blocks_store_messages_key ] = $uplifters_site_builder_blocks_store_messages_util::choice( (string) $uplifters_site_builder_blocks_store_messages_raw, array( '400', '500', '600', '700' ), (string) $uplifters_site_builder_blocks_store_messages_fallback );
				break;
			default:
				$uplifters_site_builder_blocks_store_messages_v[ $uplifters_site_builder_blocks_store_messages_key ] = \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack( $uplifters_site_builder_blocks_store_messages_raw ) ?: 'inherit';
		}
	}

	$uplifters_site_builder_blocks_store_messages_values[ $uplifters_site_builder_blocks_store_messages_device ] = $uplifters_site_builder_blocks_store_messages_v;
	$uplifters_site_builder_blocks_store_messages_previous                                                      = $uplifters_site_builder_blocks_store_messages_v;
}

$uplifters_site_builder_blocks_store_messages_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-store-messages-' );
$uplifters_site_builder_blocks_store_messages_s           = '#' . $uplifters_site_builder_blocks_store_messages_instance_id;
$uplifters_site_builder_blocks_store_messages_p           = $uplifters_site_builder_blocks_store_messages_s . ' .' . $uplifters_site_builder_blocks_store_messages_prefix . '__';

// With no message the block takes no room, but stays on the page as the
// place view.js adds messages to.
$uplifters_site_builder_blocks_store_messages_css  = $uplifters_site_builder_blocks_store_messages_s . ':not(:has(.uplifters-site-builder-blocks-store-messages__message)){margin-top:0;margin-bottom:0;}';
$uplifters_site_builder_blocks_store_messages_css .= $uplifters_site_builder_blocks_store_messages_p . 'list{display:flex;flex-direction:column;}';
$uplifters_site_builder_blocks_store_messages_css .= $uplifters_site_builder_blocks_store_messages_p . 'list:focus{outline:none;}';
$uplifters_site_builder_blocks_store_messages_css .= $uplifters_site_builder_blocks_store_messages_p . 'message{display:flex;align-items:flex-start;gap:10px;box-sizing:border-box;margin:0;border-style:solid;line-height:1.5;}';
$uplifters_site_builder_blocks_store_messages_css .= $uplifters_site_builder_blocks_store_messages_p . 'icon{flex:none;width:18px;height:18px;margin-top:.15em;fill:currentColor;}';
$uplifters_site_builder_blocks_store_messages_css .= $uplifters_site_builder_blocks_store_messages_p . 'text{flex:1 1 auto;min-width:0;}';
// WooCommerce's "View cart" comes with the theme's button look; in a message it is a link.
$uplifters_site_builder_blocks_store_messages_css .= $uplifters_site_builder_blocks_store_messages_p . 'text a{display:inline;padding:0;border:0;border-radius:0;box-shadow:none;background:none;color:inherit;font:inherit;font-weight:600;text-decoration:underline;}';
$uplifters_site_builder_blocks_store_messages_css .= $uplifters_site_builder_blocks_store_messages_p . 'dismiss{flex:none;display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;margin:-4px -6px -4px 0;padding:0;border:0;border-radius:4px;background:none;color:inherit;cursor:pointer;opacity:.7;}';
$uplifters_site_builder_blocks_store_messages_css .= $uplifters_site_builder_blocks_store_messages_p . 'dismiss:hover{opacity:1;}';
$uplifters_site_builder_blocks_store_messages_css .= $uplifters_site_builder_blocks_store_messages_p . 'dismiss:focus-visible{opacity:1;outline:2px solid currentColor;outline-offset:1px;}';
$uplifters_site_builder_blocks_store_messages_css .= $uplifters_site_builder_blocks_store_messages_p . 'dismiss svg{width:18px;height:18px;fill:currentColor;}';
$uplifters_site_builder_blocks_store_messages_css .= $uplifters_site_builder_blocks_store_messages_p . 'message.is-leaving{opacity:0;transition:opacity .2s ease;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_store_messages_device => $uplifters_site_builder_blocks_store_messages_media ) {
	$uplifters_site_builder_blocks_store_messages_v = $uplifters_site_builder_blocks_store_messages_values[ $uplifters_site_builder_blocks_store_messages_device ];

	$uplifters_site_builder_blocks_store_messages_css .= $uplifters_site_builder_blocks_store_messages_media;
	$uplifters_site_builder_blocks_store_messages_css .= $uplifters_site_builder_blocks_store_messages_p . 'list{gap:' . $uplifters_site_builder_blocks_store_messages_v['gap'] . 'px;}';
	$uplifters_site_builder_blocks_store_messages_css .= $uplifters_site_builder_blocks_store_messages_p . 'message{padding:' . $uplifters_site_builder_blocks_store_messages_v['padding_y'] . 'px ' . $uplifters_site_builder_blocks_store_messages_v['padding_x'] . 'px;border-width:' . $uplifters_site_builder_blocks_store_messages_v['border_width'] . 'px;border-radius:' . $uplifters_site_builder_blocks_store_messages_v['radius'] . 'px;font-family:' . $uplifters_site_builder_blocks_store_messages_v['font'] . ';font-size:' . $uplifters_site_builder_blocks_store_messages_v['font_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_store_messages_v['font_weight'] . ';}';

	foreach ( array( 'success', 'error', 'info' ) as $uplifters_site_builder_blocks_store_messages_type ) {
		$uplifters_site_builder_blocks_store_messages_css .= $uplifters_site_builder_blocks_store_messages_p . 'message.is-' . $uplifters_site_builder_blocks_store_messages_type . '{background-color:' . $uplifters_site_builder_blocks_store_messages_v[ $uplifters_site_builder_blocks_store_messages_type . '_bg' ] . ';color:' . $uplifters_site_builder_blocks_store_messages_v[ $uplifters_site_builder_blocks_store_messages_type . '_text' ] . ';border-color:' . $uplifters_site_builder_blocks_store_messages_v[ $uplifters_site_builder_blocks_store_messages_type . '_border' ] . ';}';
		$uplifters_site_builder_blocks_store_messages_css .= $uplifters_site_builder_blocks_store_messages_p . 'message.is-' . $uplifters_site_builder_blocks_store_messages_type . ' .uplifters-site-builder-blocks-store-messages__icon{color:' . $uplifters_site_builder_blocks_store_messages_v[ $uplifters_site_builder_blocks_store_messages_type . '_icon' ] . ';}';
	}

	$uplifters_site_builder_blocks_store_messages_css .= '' !== $uplifters_site_builder_blocks_store_messages_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_store_messages_css );

$uplifters_site_builder_blocks_store_messages_svg = static function ( string $key, string $class ) use ( $uplifters_site_builder_blocks_store_messages_icons ): string {
	return '<svg class="' . esc_attr( $class ) . '" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="' . esc_attr( $uplifters_site_builder_blocks_store_messages_icons[ $key ] ) . '"></path></svg>';
};

/*
 * One message's markup. view.js copies the templates below for the
 * messages it adds, so both look the same.
 */
$uplifters_site_builder_blocks_store_messages_render = static function ( string $type, string $html ) use ( $uplifters_site_builder_blocks_store_messages_icons_on, $uplifters_site_builder_blocks_store_messages_dismiss, $uplifters_site_builder_blocks_store_messages_svg ): string {
	$markup  = '<div class="uplifters-site-builder-blocks-store-messages__message is-' . esc_attr( $type ) . '" role="' . ( 'error' === $type ? 'alert' : 'status' ) . '">';
	$markup .= $uplifters_site_builder_blocks_store_messages_icons_on ? $uplifters_site_builder_blocks_store_messages_svg( $type, 'uplifters-site-builder-blocks-store-messages__icon' ) : '';
	$markup .= '<div class="uplifters-site-builder-blocks-store-messages__text">' . wp_kses_post( $html ) . '</div>';

	if ( 'success' === $type && $uplifters_site_builder_blocks_store_messages_dismiss ) {
		$markup .= '<button type="button" class="uplifters-site-builder-blocks-store-messages__dismiss" aria-label="' . esc_attr__( 'Dismiss message', 'uplifters-site-builder-blocks' ) . '">' . $uplifters_site_builder_blocks_store_messages_svg( 'close', '' ) . '</button>';
	}

	return $markup . '</div>';
};

$uplifters_site_builder_blocks_store_messages_wrapper_attributes = get_block_wrapper_attributes(
	array_filter(
		array(
			'id'                  => $uplifters_site_builder_blocks_store_messages_instance_id,
			'class'               => $uplifters_site_builder_blocks_store_messages_prefix,
			'data-auto-hide'      => $uplifters_site_builder_blocks_store_messages_hide ? (string) $uplifters_site_builder_blocks_store_messages_hide : '',
			'data-wp-interactive' => 'uplifters-site-builder-blocks/store-messages',
			'data-wp-init'        => 'callbacks.start',
		)
	)
);
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_store_messages_wrapper_attributes, array() );
	?>
>
	<div class="uplifters-site-builder-blocks-store-messages__list" tabindex="-1">
		<?php foreach ( $uplifters_site_builder_blocks_store_messages_items as $uplifters_site_builder_blocks_store_messages_item ) : ?>
			<?php echo $uplifters_site_builder_blocks_store_messages_render( $uplifters_site_builder_blocks_store_messages_item['type'], $uplifters_site_builder_blocks_store_messages_item['html'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped in the closure; the message through wp_kses_post(). ?>
		<?php endforeach; ?>
	</div>
	<?php foreach ( array( 'success', 'error', 'info' ) as $uplifters_site_builder_blocks_store_messages_type ) : ?>
		<template class="uplifters-site-builder-blocks-store-messages__template" data-type="<?php echo esc_attr( $uplifters_site_builder_blocks_store_messages_type ); ?>"><?php echo $uplifters_site_builder_blocks_store_messages_render( $uplifters_site_builder_blocks_store_messages_type, '' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped in the closure. ?></template>
	<?php endforeach; ?>
</div>
