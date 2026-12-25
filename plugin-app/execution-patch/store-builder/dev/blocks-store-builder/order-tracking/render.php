<?php
/**
 * Server-side render callback for the Order Tracking block.
 *
 * A form for an order number and the billing email. Sent, it shows the
 * order (OrderTracking): its status, date, and if the block says so its
 * items and totals. Any mismatch gets the same "not found" message, and
 * after five failed tries from one IP address within ten minutes the form
 * is blocked for a while. A logged-in customer can see their latest orders
 * instead, linked to their account.
 *
 * Settings go through the extension filter every split block offers.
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

if ( ! function_exists( 'wc_get_order' ) ) {
	return;
}

$uplifters_site_builder_blocks_order_tracking_util     = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_order_tracking_tracking = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\AccountEnhance\OrderTracking::class;
$uplifters_site_builder_blocks_order_tracking_status   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\AccountEnhance\OrderStatus::class;
$uplifters_site_builder_blocks_order_tracking_prefix   = 'uplifters-site-builder-blocks-order-tracking';

$uplifters_site_builder_blocks_order_tracking_on = static function ( string $attribute_name ) use ( $attributes ): bool {
	return ! isset( $attributes[ $attribute_name ] ) || (bool) $attributes[ $attribute_name ];
};

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_order_tracking_args = (array) apply_filters(
	'uplifters_site_builder_blocks_order_tracking_render_args',
	array(
		'heading'       => '' !== trim( (string) ( $attributes['heading'] ?? '' ) ) ? trim( (string) $attributes['heading'] ) : __( 'Track your order', 'uplifters-site-builder-blocks' ),
		'intro'         => '' !== trim( (string) ( $attributes['intro'] ?? '' ) ) ? trim( (string) $attributes['intro'] ) : __( 'Enter your order number and the email address you used at checkout.', 'uplifters-site-builder-blocks' ),
		'show_items'    => $uplifters_site_builder_blocks_order_tracking_on( 'showItems' ),
		'show_totals'   => $uplifters_site_builder_blocks_order_tracking_on( 'showTotals' ),
		'recent_orders' => $uplifters_site_builder_blocks_order_tracking_on( 'recentOrders' ),
		'recent_count'  => $uplifters_site_builder_blocks_order_tracking_util::number( $attributes['recentCount'] ?? 5, 5, 1, 20 ),
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_order_tracking_result = $uplifters_site_builder_blocks_order_tracking_tracking::result();
$uplifters_site_builder_blocks_order_tracking_order  = $uplifters_site_builder_blocks_order_tracking_result['order'];
$uplifters_site_builder_blocks_order_tracking_recent = ! $uplifters_site_builder_blocks_order_tracking_order && ! empty( $uplifters_site_builder_blocks_order_tracking_args['recent_orders'] ) && 'none' === $uplifters_site_builder_blocks_order_tracking_result['state']
	? $uplifters_site_builder_blocks_order_tracking_tracking::recent_orders( get_current_user_id(), (int) $uplifters_site_builder_blocks_order_tracking_args['recent_count'] )
	: array();

$uplifters_site_builder_blocks_order_tracking_messages = array(
	'not-found' => __( 'We could not find an order with those details. Please check them and try again.', 'uplifters-site-builder-blocks' ),
	'missing'   => __( 'Please enter your order number and the email address used for the order.', 'uplifters-site-builder-blocks' ),
	'expired'   => __( 'This page has been open for too long. Please try again.', 'uplifters-site-builder-blocks' ),
	'blocked'   => __( 'Too many tries. Please wait a few minutes and try again.', 'uplifters-site-builder-blocks' ),
);
$uplifters_site_builder_blocks_order_tracking_message  = $uplifters_site_builder_blocks_order_tracking_messages[ $uplifters_site_builder_blocks_order_tracking_result['state'] ] ?? '';

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_order_tracking_spec = array(
	'align'          => array( 'alignment', 'align', 'center' ),
	'max_width'      => array( 'maxWidth', 'number', 640, 280, 1200 ),
	'card_bg'        => array( 'cardBgColor', 'color', '#ffffff' ),
	'card_border'    => array( 'cardBorderColor', 'color', '#e5e7eb' ),
	'card_radius'    => array( 'cardRadius', 'number', 12, 0, 40 ),
	'card_padding'   => array( 'cardPadding', 'number', 28, 0, 80 ),
	'input_bg'       => array( 'inputBgColor', 'color', '#ffffff' ),
	'input_border'   => array( 'inputBorderColor', 'color', '#d1d5db' ),
	'input_focus'    => array( 'inputFocusColor', 'color', '#111827' ),
	'input_radius'   => array( 'inputRadius', 'number', 8, 0, 30 ),
	'button_bg'      => array( 'buttonBgColor', 'color', '#111827' ),
	'button_text'    => array( 'buttonTextColor', 'color', '#ffffff' ),
	'button_radius'  => array( 'buttonRadius', 'number', 8, 0, 999 ),
	'text'           => array( 'textColor', 'color', '#111827' ),
	'muted'          => array( 'mutedColor', 'color', '#6b7280' ),
	'divider'        => array( 'dividerColor', 'color', '#e5e7eb' ),
	'error'          => array( 'errorColor', 'color', '#b91c1c' ),
	'pending'        => array( 'statusPendingColor', 'color', '#b45309' ),
	'processing'     => array( 'statusProcessingColor', 'color', '#1d4ed8' ),
	'on-hold'        => array( 'statusOnHoldColor', 'color', '#7c3aed' ),
	'completed'      => array( 'statusCompletedColor', 'color', '#15803d' ),
	'cancelled'      => array( 'statusCancelledColor', 'color', '#b91c1c' ),
	'heading_font'   => array( 'headingFontFamily', 'font', 'inherit' ),
	'heading_size'   => array( 'headingFontSize', 'number', 22, 12, 48 ),
	'heading_weight' => array( 'headingFontWeight', 'weight', '700' ),
	'font'           => array( 'fontFamily', 'font', 'inherit' ),
	'font_size'      => array( 'fontSize', 'number', 15, 10, 30 ),
);

$uplifters_site_builder_blocks_order_tracking_values   = array();
$uplifters_site_builder_blocks_order_tracking_previous = array();

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_order_tracking_device ) {
	$uplifters_site_builder_blocks_order_tracking_v = array();

	foreach ( $uplifters_site_builder_blocks_order_tracking_spec as $uplifters_site_builder_blocks_order_tracking_key => $uplifters_site_builder_blocks_order_tracking_entry ) {
		$uplifters_site_builder_blocks_order_tracking_fallback = $uplifters_site_builder_blocks_order_tracking_previous[ $uplifters_site_builder_blocks_order_tracking_key ] ?? $uplifters_site_builder_blocks_order_tracking_entry[2];
		$uplifters_site_builder_blocks_order_tracking_raw      = $uplifters_site_builder_blocks_order_tracking_util::responsive_value( $attributes, $uplifters_site_builder_blocks_order_tracking_entry[0], $uplifters_site_builder_blocks_order_tracking_device, 'font' === $uplifters_site_builder_blocks_order_tracking_entry[1] ? 'inherit' : $uplifters_site_builder_blocks_order_tracking_fallback );

		switch ( $uplifters_site_builder_blocks_order_tracking_entry[1] ) {
			case 'color':
				$uplifters_site_builder_blocks_order_tracking_v[ $uplifters_site_builder_blocks_order_tracking_key ] = $uplifters_site_builder_blocks_order_tracking_util::color( $uplifters_site_builder_blocks_order_tracking_raw, (string) $uplifters_site_builder_blocks_order_tracking_fallback );
				break;
			case 'number':
				$uplifters_site_builder_blocks_order_tracking_v[ $uplifters_site_builder_blocks_order_tracking_key ] = $uplifters_site_builder_blocks_order_tracking_util::number( $uplifters_site_builder_blocks_order_tracking_raw, (int) $uplifters_site_builder_blocks_order_tracking_fallback, $uplifters_site_builder_blocks_order_tracking_entry[3], $uplifters_site_builder_blocks_order_tracking_entry[4] );
				break;
			case 'weight':
				$uplifters_site_builder_blocks_order_tracking_v[ $uplifters_site_builder_blocks_order_tracking_key ] = $uplifters_site_builder_blocks_order_tracking_util::choice( (string) $uplifters_site_builder_blocks_order_tracking_raw, array( '400', '500', '600', '700', '800' ), (string) $uplifters_site_builder_blocks_order_tracking_fallback );
				break;
			case 'align':
				$uplifters_site_builder_blocks_order_tracking_v[ $uplifters_site_builder_blocks_order_tracking_key ] = $uplifters_site_builder_blocks_order_tracking_util::choice( (string) $uplifters_site_builder_blocks_order_tracking_raw, array( 'left', 'center', 'right' ), (string) $uplifters_site_builder_blocks_order_tracking_fallback );
				break;
			default:
				$uplifters_site_builder_blocks_order_tracking_v[ $uplifters_site_builder_blocks_order_tracking_key ] = \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack( $uplifters_site_builder_blocks_order_tracking_raw ) ?: 'inherit';
		}
	}

	$uplifters_site_builder_blocks_order_tracking_values[ $uplifters_site_builder_blocks_order_tracking_device ] = $uplifters_site_builder_blocks_order_tracking_v;
	$uplifters_site_builder_blocks_order_tracking_previous                                                       = $uplifters_site_builder_blocks_order_tracking_v;
}

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_order_tracking_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-order-tracking-' );
$uplifters_site_builder_blocks_order_tracking_s           = '#' . $uplifters_site_builder_blocks_order_tracking_instance_id;
$uplifters_site_builder_blocks_order_tracking_p           = $uplifters_site_builder_blocks_order_tracking_s . ' .' . $uplifters_site_builder_blocks_order_tracking_prefix . '__';
$uplifters_site_builder_blocks_order_tracking_shadow      = $uplifters_site_builder_blocks_order_tracking_util::SHADOWS[ $uplifters_site_builder_blocks_order_tracking_util::choice( $attributes['cardShadow'] ?? 'none', array_keys( $uplifters_site_builder_blocks_order_tracking_util::SHADOWS ), 'none' ) ];
$uplifters_site_builder_blocks_order_tracking_margins     = array(
	'left'   => 'margin-left:0;margin-right:auto;',
	'center' => 'margin-left:auto;margin-right:auto;',
	'right'  => 'margin-left:auto;margin-right:0;',
);

$uplifters_site_builder_blocks_order_tracking_css  = $uplifters_site_builder_blocks_order_tracking_s . '{border-style:solid;border-width:1px;line-height:1.55;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_s . ',' . $uplifters_site_builder_blocks_order_tracking_s . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'heading{margin:0 0 8px;line-height:1.3;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'intro{margin:0 0 20px;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'message{margin:0 0 16px;padding:10px 14px;border-left:3px solid;border-radius:6px;font-weight:500;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'form{display:grid;gap:14px;margin:0;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'fields{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;}';
$uplifters_site_builder_blocks_order_tracking_css .= '@media(min-width:600px){' . $uplifters_site_builder_blocks_order_tracking_p . 'fields{grid-template-columns:repeat(2,minmax(0,1fr));}}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'field{display:grid;gap:6px;margin:0;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'label{font-weight:600;font-size:.93em;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'input{width:100%;min-height:44px;margin:0;padding:10px 12px;border:1px solid;box-shadow:none;font:inherit;color:inherit;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_s . ' :is(input,button,a):focus-visible{outline:2px solid;outline-offset:2px;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'button{display:inline-flex;align-items:center;justify-content:center;justify-self:start;min-height:46px;margin:0;padding:0 26px;border:0;font:inherit;font-weight:700;line-height:1.2;text-decoration:none;cursor:pointer;transition:opacity .15s ease;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'button:hover{opacity:.9;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'result-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin:0 0 6px;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'result-head h3{margin:0;font-size:1.15em;line-height:1.3;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'meta{margin:0 0 18px;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'subheading{margin:18px 0 8px;font-size:.85em;font-weight:700;letter-spacing:.04em;text-transform:uppercase;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'items,' . $uplifters_site_builder_blocks_order_tracking_p . 'orders{margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'items li,' . $uplifters_site_builder_blocks_order_tracking_p . 'orders li{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 16px;margin:0;padding:12px 0;border-bottom:1px solid;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'items .wc-item-meta{margin:4px 0 0;padding:0;list-style:none;font-size:.9em;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'items .wc-item-meta li{display:block;padding:0;border:0;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'items .wc-item-meta :is(strong,p){display:inline;margin:0;font-weight:inherit;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'item-name{font-weight:600;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'totals{width:100%;margin:12px 0 0;border:0;border-collapse:collapse;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'totals :is(th,td){padding:6px 0;border:0;background:none;text-align:left;font-weight:400;vertical-align:top;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'totals td{text-align:right;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'totals tr:last-child :is(th,td){padding-top:10px;border-top:1px solid;font-weight:700;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'again{display:inline-block;margin:20px 0 0;font-weight:600;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'order-link{font-weight:600;}';
$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'order-info{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_order_tracking_device => $uplifters_site_builder_blocks_order_tracking_media ) {
	$uplifters_site_builder_blocks_order_tracking_v = $uplifters_site_builder_blocks_order_tracking_values[ $uplifters_site_builder_blocks_order_tracking_device ];

	$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_media;
	$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_s . '{' . $uplifters_site_builder_blocks_order_tracking_margins[ $uplifters_site_builder_blocks_order_tracking_v['align'] ] . 'max-width:' . $uplifters_site_builder_blocks_order_tracking_v['max_width'] . 'px;padding:' . $uplifters_site_builder_blocks_order_tracking_v['card_padding'] . 'px;background-color:' . $uplifters_site_builder_blocks_order_tracking_v['card_bg'] . ';border-color:' . $uplifters_site_builder_blocks_order_tracking_v['card_border'] . ';border-radius:' . $uplifters_site_builder_blocks_order_tracking_v['card_radius'] . 'px;box-shadow:' . $uplifters_site_builder_blocks_order_tracking_shadow . ';color:' . $uplifters_site_builder_blocks_order_tracking_v['text'] . ';font-family:' . $uplifters_site_builder_blocks_order_tracking_v['font'] . ';font-size:' . $uplifters_site_builder_blocks_order_tracking_v['font_size'] . 'px;}';
	$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'heading{font-family:' . $uplifters_site_builder_blocks_order_tracking_v['heading_font'] . ';font-size:' . $uplifters_site_builder_blocks_order_tracking_v['heading_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_order_tracking_v['heading_weight'] . ';color:' . $uplifters_site_builder_blocks_order_tracking_v['text'] . ';}';
	$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'result-head h3{font-family:' . $uplifters_site_builder_blocks_order_tracking_v['heading_font'] . ';color:' . $uplifters_site_builder_blocks_order_tracking_v['text'] . ';}';
	$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'intro,' . $uplifters_site_builder_blocks_order_tracking_p . 'meta,' . $uplifters_site_builder_blocks_order_tracking_p . 'subheading,' . $uplifters_site_builder_blocks_order_tracking_p . 'items .wc-item-meta,' . $uplifters_site_builder_blocks_order_tracking_p . 'order-info{color:' . $uplifters_site_builder_blocks_order_tracking_v['muted'] . ';}';
	$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'message{color:' . $uplifters_site_builder_blocks_order_tracking_v['error'] . ';border-color:' . $uplifters_site_builder_blocks_order_tracking_v['error'] . ';background-color:color-mix(in srgb,' . $uplifters_site_builder_blocks_order_tracking_v['error'] . ' 8%,transparent);}';
	$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'input{background-color:' . $uplifters_site_builder_blocks_order_tracking_v['input_bg'] . ';border-color:' . $uplifters_site_builder_blocks_order_tracking_v['input_border'] . ';border-radius:' . $uplifters_site_builder_blocks_order_tracking_v['input_radius'] . 'px;}';
	$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'input:focus{border-color:' . $uplifters_site_builder_blocks_order_tracking_v['input_focus'] . ';outline-color:' . $uplifters_site_builder_blocks_order_tracking_v['input_focus'] . ';}';
	$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'button{background-color:' . $uplifters_site_builder_blocks_order_tracking_v['button_bg'] . ';color:' . $uplifters_site_builder_blocks_order_tracking_v['button_text'] . ';border-radius:' . $uplifters_site_builder_blocks_order_tracking_v['button_radius'] . 'px;}';
	$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_p . 'items li,' . $uplifters_site_builder_blocks_order_tracking_p . 'orders li,' . $uplifters_site_builder_blocks_order_tracking_p . 'totals tr:last-child :is(th,td){border-color:' . $uplifters_site_builder_blocks_order_tracking_v['divider'] . ';}';
	$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_s . ' a:not(.' . $uplifters_site_builder_blocks_order_tracking_prefix . '__button){color:' . $uplifters_site_builder_blocks_order_tracking_v['text'] . ';}';
	$uplifters_site_builder_blocks_order_tracking_css .= $uplifters_site_builder_blocks_order_tracking_status::css(
		$uplifters_site_builder_blocks_order_tracking_p . 'status',
		array_intersect_key( $uplifters_site_builder_blocks_order_tracking_v, $uplifters_site_builder_blocks_order_tracking_status::GROUPS )
	);
	$uplifters_site_builder_blocks_order_tracking_css .= '' !== $uplifters_site_builder_blocks_order_tracking_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_order_tracking_css );

$uplifters_site_builder_blocks_order_tracking_heading_id = $uplifters_site_builder_blocks_order_tracking_instance_id . '-heading';

$uplifters_site_builder_blocks_order_tracking_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'              => $uplifters_site_builder_blocks_order_tracking_instance_id,
		'class'           => $uplifters_site_builder_blocks_order_tracking_prefix . ' is-' . $uplifters_site_builder_blocks_order_tracking_result['state'],
		'aria-labelledby' => $uplifters_site_builder_blocks_order_tracking_heading_id,
	)
);

// This page's address: the form posts back to it.
$uplifters_site_builder_blocks_order_tracking_here = add_query_arg( array() );
?>
<section
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_order_tracking_wrapper_attributes, array() );
	?>
>
	<h2 id="<?php echo esc_attr( $uplifters_site_builder_blocks_order_tracking_heading_id ); ?>" class="uplifters-site-builder-blocks-order-tracking__heading"><?php echo esc_html( $uplifters_site_builder_blocks_order_tracking_args['heading'] ); ?></h2>

	<?php if ( $uplifters_site_builder_blocks_order_tracking_order ) : ?>
		<?php
		$uplifters_site_builder_blocks_order_tracking_created = $uplifters_site_builder_blocks_order_tracking_order->get_date_created();
		$uplifters_site_builder_blocks_order_tracking_number  = (string) $uplifters_site_builder_blocks_order_tracking_order->get_order_number();
		?>
		<div class="uplifters-site-builder-blocks-order-tracking__result" role="status">
			<div class="uplifters-site-builder-blocks-order-tracking__result-head">
				<h3>
					<?php
					/* translators: %s: order number. */
					echo esc_html( sprintf( __( 'Order #%s', 'uplifters-site-builder-blocks' ), $uplifters_site_builder_blocks_order_tracking_number ) );
					?>
				</h3>
				<?php echo $uplifters_site_builder_blocks_order_tracking_status::badge( $uplifters_site_builder_blocks_order_tracking_order, $uplifters_site_builder_blocks_order_tracking_prefix ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped in OrderStatus::badge(). ?>
			</div>

			<?php if ( $uplifters_site_builder_blocks_order_tracking_created ) : ?>
				<p class="uplifters-site-builder-blocks-order-tracking__meta">
					<?php
					printf(
						/* translators: %s: the date the order was placed. */
						esc_html__( 'Placed on %s', 'uplifters-site-builder-blocks' ),
						'<time datetime="' . esc_attr( $uplifters_site_builder_blocks_order_tracking_created->date( 'c' ) ) . '">' . esc_html( wc_format_datetime( $uplifters_site_builder_blocks_order_tracking_created ) ) . '</time>'
					);
					?>
				</p>
			<?php endif; ?>

			<?php if ( ! empty( $uplifters_site_builder_blocks_order_tracking_args['show_items'] ) ) : ?>
				<h4 class="uplifters-site-builder-blocks-order-tracking__subheading"><?php esc_html_e( 'Items', 'uplifters-site-builder-blocks' ); ?></h4>
				<ul class="uplifters-site-builder-blocks-order-tracking__items">
					<?php foreach ( $uplifters_site_builder_blocks_order_tracking_order->get_items() as $uplifters_site_builder_blocks_order_tracking_item ) : ?>
						<li>
							<div>
								<span class="uplifters-site-builder-blocks-order-tracking__item-name"><?php echo esc_html( $uplifters_site_builder_blocks_order_tracking_item->get_name() ); ?></span>
								<span>&times;&nbsp;<?php echo esc_html( number_format_i18n( $uplifters_site_builder_blocks_order_tracking_item->get_quantity() ) ); ?></span>
								<?php wc_display_item_meta( $uplifters_site_builder_blocks_order_tracking_item ); ?>
							</div>
							<span><?php echo wp_kses_post( $uplifters_site_builder_blocks_order_tracking_order->get_formatted_line_subtotal( $uplifters_site_builder_blocks_order_tracking_item ) ); ?></span>
						</li>
					<?php endforeach; ?>
				</ul>
			<?php endif; ?>

			<?php if ( ! empty( $uplifters_site_builder_blocks_order_tracking_args['show_totals'] ) ) : ?>
				<table class="uplifters-site-builder-blocks-order-tracking__totals">
					<?php foreach ( $uplifters_site_builder_blocks_order_tracking_order->get_order_item_totals() as $uplifters_site_builder_blocks_order_tracking_total ) : ?>
						<tr>
							<th scope="row"><?php echo esc_html( wp_strip_all_tags( (string) $uplifters_site_builder_blocks_order_tracking_total['label'] ) ); ?></th>
							<td><?php echo wp_kses_post( (string) $uplifters_site_builder_blocks_order_tracking_total['value'] ); ?></td>
						</tr>
					<?php endforeach; ?>
				</table>
			<?php endif; ?>

			<a class="uplifters-site-builder-blocks-order-tracking__again" href="<?php echo esc_url( $uplifters_site_builder_blocks_order_tracking_here ); ?>"><?php esc_html_e( 'Track another order', 'uplifters-site-builder-blocks' ); ?></a>
		</div>

	<?php elseif ( $uplifters_site_builder_blocks_order_tracking_recent ) : ?>
		<p class="uplifters-site-builder-blocks-order-tracking__intro"><?php esc_html_e( 'Your latest orders:', 'uplifters-site-builder-blocks' ); ?></p>
		<ul class="uplifters-site-builder-blocks-order-tracking__orders">
			<?php foreach ( $uplifters_site_builder_blocks_order_tracking_recent as $uplifters_site_builder_blocks_order_tracking_order_row ) : ?>
				<?php $uplifters_site_builder_blocks_order_tracking_created = $uplifters_site_builder_blocks_order_tracking_order_row->get_date_created(); ?>
				<li>
					<span class="uplifters-site-builder-blocks-order-tracking__order-info">
						<a class="uplifters-site-builder-blocks-order-tracking__order-link" href="<?php echo esc_url( $uplifters_site_builder_blocks_order_tracking_order_row->get_view_order_url() ); ?>">
							<?php
							/* translators: %s: order number. */
							echo esc_html( sprintf( __( 'Order #%s', 'uplifters-site-builder-blocks' ), $uplifters_site_builder_blocks_order_tracking_order_row->get_order_number() ) );
							?>
						</a>
						<?php if ( $uplifters_site_builder_blocks_order_tracking_created ) : ?>
							<time datetime="<?php echo esc_attr( $uplifters_site_builder_blocks_order_tracking_created->date( 'c' ) ); ?>"><?php echo esc_html( wc_format_datetime( $uplifters_site_builder_blocks_order_tracking_created ) ); ?></time>
						<?php endif; ?>
						<span><?php echo wp_kses_post( $uplifters_site_builder_blocks_order_tracking_order_row->get_formatted_order_total() ); ?></span>
					</span>
					<?php echo $uplifters_site_builder_blocks_order_tracking_status::badge( $uplifters_site_builder_blocks_order_tracking_order_row, $uplifters_site_builder_blocks_order_tracking_prefix ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped in OrderStatus::badge(). ?>
				</li>
			<?php endforeach; ?>
		</ul>
		<a class="uplifters-site-builder-blocks-order-tracking__again" href="<?php echo esc_url( wc_get_account_endpoint_url( 'orders' ) ); ?>"><?php esc_html_e( 'All your orders', 'uplifters-site-builder-blocks' ); ?></a>

	<?php else : ?>
		<p class="uplifters-site-builder-blocks-order-tracking__intro"><?php echo esc_html( $uplifters_site_builder_blocks_order_tracking_args['intro'] ); ?></p>

		<?php if ( '' !== $uplifters_site_builder_blocks_order_tracking_message ) : ?>
			<p class="uplifters-site-builder-blocks-order-tracking__message" role="alert"><?php echo esc_html( $uplifters_site_builder_blocks_order_tracking_message ); ?></p>
		<?php endif; ?>

		<form class="uplifters-site-builder-blocks-order-tracking__form" method="post" action="<?php echo esc_url( $uplifters_site_builder_blocks_order_tracking_here ); ?>">
			<div class="uplifters-site-builder-blocks-order-tracking__fields">
				<p class="uplifters-site-builder-blocks-order-tracking__field">
					<label class="uplifters-site-builder-blocks-order-tracking__label" for="<?php echo esc_attr( $uplifters_site_builder_blocks_order_tracking_instance_id . '-number' ); ?>"><?php esc_html_e( 'Order number', 'uplifters-site-builder-blocks' ); ?></label>
					<input
						class="uplifters-site-builder-blocks-order-tracking__input"
						type="text"
						inputmode="text"
						id="<?php echo esc_attr( $uplifters_site_builder_blocks_order_tracking_instance_id . '-number' ); ?>"
						name="<?php echo esc_attr( $uplifters_site_builder_blocks_order_tracking_tracking::NUMBER_FIELD ); ?>"
						value="<?php echo esc_attr( $uplifters_site_builder_blocks_order_tracking_result['number'] ); ?>"
						placeholder="<?php esc_attr_e( 'Found in your order email', 'uplifters-site-builder-blocks' ); ?>"
						autocomplete="off"
						required
					/>
				</p>
				<p class="uplifters-site-builder-blocks-order-tracking__field">
					<label class="uplifters-site-builder-blocks-order-tracking__label" for="<?php echo esc_attr( $uplifters_site_builder_blocks_order_tracking_instance_id . '-email' ); ?>"><?php esc_html_e( 'Billing email', 'uplifters-site-builder-blocks' ); ?></label>
					<input
						class="uplifters-site-builder-blocks-order-tracking__input"
						type="email"
						id="<?php echo esc_attr( $uplifters_site_builder_blocks_order_tracking_instance_id . '-email' ); ?>"
						name="<?php echo esc_attr( $uplifters_site_builder_blocks_order_tracking_tracking::EMAIL_FIELD ); ?>"
						value="<?php echo esc_attr( $uplifters_site_builder_blocks_order_tracking_result['email'] ); ?>"
						placeholder="<?php esc_attr_e( 'Email you used during checkout', 'uplifters-site-builder-blocks' ); ?>"
						autocomplete="email"
						required
					/>
				</p>
			</div>
			<?php wp_nonce_field( $uplifters_site_builder_blocks_order_tracking_tracking::NONCE_ACTION, $uplifters_site_builder_blocks_order_tracking_tracking::NONCE_FIELD, false ); ?>
			<button type="submit" class="uplifters-site-builder-blocks-order-tracking__button"><?php esc_html_e( 'Track order', 'uplifters-site-builder-blocks' ); ?></button>
		</form>
	<?php endif; ?>
</section>
