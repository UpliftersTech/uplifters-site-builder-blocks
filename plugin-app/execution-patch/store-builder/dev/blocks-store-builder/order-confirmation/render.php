<?php
/**
 * Server-side render callback for the Order Confirmation block.
 *
 * The order on WooCommerce's order-received page (OrderConfirmation), shown only
 * to the person allowed to see it under WooCommerce's own rules: a message
 * that follows the order's status, the order number, date, total and
 * payment method, the items and totals, the billing and shipping addresses
 * and any downloads, then what core lacks: "What happens next" steps, a
 * link to track the order and the store's support details, and "Confirm your
 * order on WhatsApp": a link to a chat with the store, the order already
 * written (WhatsappStore::order_values()), for cash on delivery orders or
 * for every order. Confirming takes the shopper one tap and tells the store
 * the order is real before it is packed, so fewer cash on delivery parcels
 * come back. It shows only with the site's WhatsApp number (Contact
 * channels), and only to the person allowed to see the order. An order still
 * waiting for its payment (a bank transfer) shows the payment instructions
 * first.
 *
 * Gateways print their instructions through woocommerce_thankyou_{gateway},
 * and analytics and tracking plugins still get woocommerce_thankyou, once.
 * Works through WC_Order, so it is the same with HPOS on or off.
 *
 * Off the order-received page the block renders nothing.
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

if ( ! function_exists( 'is_wc_endpoint_url' ) || ! is_wc_endpoint_url( 'order-received' ) ) {
	return;
}

$uplifters_site_builder_blocks_order_confirmation_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_order_confirmation_helper = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\CheckoutEnhance\OrderConfirmation::class;
$uplifters_site_builder_blocks_order_confirmation_prefix = 'uplifters-site-builder-blocks-order-confirmation';

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_order_confirmation_steps = array();

foreach ( (array) ( $attributes['steps'] ?? array() ) as $uplifters_site_builder_blocks_order_confirmation_row ) {
	$uplifters_site_builder_blocks_order_confirmation_title = is_array( $uplifters_site_builder_blocks_order_confirmation_row ) ? trim( sanitize_text_field( (string) ( $uplifters_site_builder_blocks_order_confirmation_row['title'] ?? '' ) ) ) : '';

	if ( '' !== $uplifters_site_builder_blocks_order_confirmation_title ) {
		$uplifters_site_builder_blocks_order_confirmation_steps[] = array(
			'title' => $uplifters_site_builder_blocks_order_confirmation_title,
			'text'  => trim( sanitize_text_field( (string) ( $uplifters_site_builder_blocks_order_confirmation_row['text'] ?? '' ) ) ),
		);
	}
}

if ( ! $uplifters_site_builder_blocks_order_confirmation_steps ) {
	$uplifters_site_builder_blocks_order_confirmation_steps = array(
		array(
			'title' => __( 'Order received', 'uplifters-site-builder-blocks' ),
			'text'  => __( 'We have your order and sent the details to your email address.', 'uplifters-site-builder-blocks' ),
		),
		array(
			'title' => __( 'Packed', 'uplifters-site-builder-blocks' ),
			'text'  => __( 'We get your items ready and packed with care.', 'uplifters-site-builder-blocks' ),
		),
		array(
			'title' => __( 'Shipped', 'uplifters-site-builder-blocks' ),
			'text'  => __( 'You get an email with the tracking details as soon as it is on its way.', 'uplifters-site-builder-blocks' ),
		),
	);
}

$uplifters_site_builder_blocks_order_confirmation_args = (array) apply_filters(
	'uplifters_site_builder_blocks_order_confirmation_render_args',
	array(
		'layout'        => $uplifters_site_builder_blocks_order_confirmation_util::choice( $attributes['layout'] ?? 'two', array( 'one', 'two' ), 'two' ),
		'show_steps'    => ! isset( $attributes['showSteps'] ) || (bool) $attributes['showSteps'],
		'steps'         => $uplifters_site_builder_blocks_order_confirmation_steps,
		'steps_style'   => $uplifters_site_builder_blocks_order_confirmation_util::choice( $attributes['stepsStyle'] ?? 'numbered', array( 'numbered', 'timeline' ), 'numbered' ),
		'show_tracking' => ! isset( $attributes['showTracking'] ) || (bool) $attributes['showTracking'],
		'tracking_url'  => esc_url_raw( trim( (string) ( $attributes['trackingUrl'] ?? '' ) ) ),
		'support_email' => sanitize_email( (string) ( $attributes['supportEmail'] ?? '' ) ),
		'support_phone' => trim( sanitize_text_field( (string) ( $attributes['supportPhone'] ?? '' ) ) ),
		'support_text'  => trim( sanitize_text_field( (string) ( $attributes['supportText'] ?? '' ) ) ),
		// cod: cash on delivery orders only; all: every order; off.
		'confirm'       => $uplifters_site_builder_blocks_order_confirmation_util::choice( $attributes['whatsAppConfirm'] ?? 'cod', array( 'cod', 'all', 'off' ), 'cod' ),
		'confirm_text'  => \UpliftersSiteBuilderBlocks\Modules\SiteBuilder\ContactChannels::message( $attributes['whatsAppConfirmMessage'] ?? '' ),
	),
	$attributes,
	$block
);

/*
 * The order, and what the visitor may see of it.
 */
$uplifters_site_builder_blocks_order_confirmation_order      = $uplifters_site_builder_blocks_order_confirmation_helper::order();
$uplifters_site_builder_blocks_order_confirmation_permission = $uplifters_site_builder_blocks_order_confirmation_helper::permission( $uplifters_site_builder_blocks_order_confirmation_order );
$uplifters_site_builder_blocks_order_confirmation_full       = 'full' === $uplifters_site_builder_blocks_order_confirmation_permission && $uplifters_site_builder_blocks_order_confirmation_order;

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_order_confirmation_values   = array();
$uplifters_site_builder_blocks_order_confirmation_previous = array(
	'accent'       => '#16a34a',
	'heading'      => '#111827',
	'text'         => '#374151',
	'panel_bg'     => '#ffffff',
	'panel_border' => '#e5e7eb',
	'radius'       => 12,
	'gap'          => 24,
	'heading_size' => 28,
	'text_size'    => 15,
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_order_confirmation_device ) {
	$uplifters_site_builder_blocks_order_confirmation_fallback = $uplifters_site_builder_blocks_order_confirmation_previous;

	$uplifters_site_builder_blocks_order_confirmation_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_order_confirmation_util, $uplifters_site_builder_blocks_order_confirmation_device, $uplifters_site_builder_blocks_order_confirmation_fallback ) {
		return $uplifters_site_builder_blocks_order_confirmation_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_order_confirmation_device, $uplifters_site_builder_blocks_order_confirmation_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_order_confirmation_values[ $uplifters_site_builder_blocks_order_confirmation_device ] = array(
		'accent'       => $uplifters_site_builder_blocks_order_confirmation_util::color( $uplifters_site_builder_blocks_order_confirmation_get( 'accentColor', 'accent' ), $uplifters_site_builder_blocks_order_confirmation_fallback['accent'] ),
		'heading'      => $uplifters_site_builder_blocks_order_confirmation_util::color( $uplifters_site_builder_blocks_order_confirmation_get( 'headingColor', 'heading' ), $uplifters_site_builder_blocks_order_confirmation_fallback['heading'] ),
		'text'         => $uplifters_site_builder_blocks_order_confirmation_util::color( $uplifters_site_builder_blocks_order_confirmation_get( 'textColor', 'text' ), $uplifters_site_builder_blocks_order_confirmation_fallback['text'] ),
		'panel_bg'     => $uplifters_site_builder_blocks_order_confirmation_util::color( $uplifters_site_builder_blocks_order_confirmation_get( 'panelBgColor', 'panel_bg' ), $uplifters_site_builder_blocks_order_confirmation_fallback['panel_bg'] ),
		'panel_border' => $uplifters_site_builder_blocks_order_confirmation_util::color( $uplifters_site_builder_blocks_order_confirmation_get( 'panelBorderColor', 'panel_border' ), $uplifters_site_builder_blocks_order_confirmation_fallback['panel_border'] ),
		'radius'       => $uplifters_site_builder_blocks_order_confirmation_util::number( $uplifters_site_builder_blocks_order_confirmation_get( 'panelRadius', 'radius' ), $uplifters_site_builder_blocks_order_confirmation_fallback['radius'], 0, 40 ),
		'gap'          => $uplifters_site_builder_blocks_order_confirmation_util::number( $uplifters_site_builder_blocks_order_confirmation_get( 'gap', 'gap' ), $uplifters_site_builder_blocks_order_confirmation_fallback['gap'], 0, 80 ),
		'heading_font' => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_order_confirmation_util::responsive_value( $attributes, 'headingFontFamily', $uplifters_site_builder_blocks_order_confirmation_device, 'inherit' )
		) ?: 'inherit',
		'heading_size' => $uplifters_site_builder_blocks_order_confirmation_util::number( $uplifters_site_builder_blocks_order_confirmation_get( 'headingFontSize', 'heading_size' ), $uplifters_site_builder_blocks_order_confirmation_fallback['heading_size'], 14, 64 ),
		'text_size'    => $uplifters_site_builder_blocks_order_confirmation_util::number( $uplifters_site_builder_blocks_order_confirmation_get( 'textFontSize', 'text_size' ), $uplifters_site_builder_blocks_order_confirmation_fallback['text_size'], 10, 28 ),
	);

	$uplifters_site_builder_blocks_order_confirmation_previous = $uplifters_site_builder_blocks_order_confirmation_values[ $uplifters_site_builder_blocks_order_confirmation_device ];
}

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_order_confirmation_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-order-confirmation-' );
$uplifters_site_builder_blocks_order_confirmation_selector    = '#' . $uplifters_site_builder_blocks_order_confirmation_instance_id;
$uplifters_site_builder_blocks_order_confirmation_p           = $uplifters_site_builder_blocks_order_confirmation_selector . ' .' . $uplifters_site_builder_blocks_order_confirmation_prefix . '__';

$uplifters_site_builder_blocks_order_confirmation_css  = $uplifters_site_builder_blocks_order_confirmation_selector . ',' . $uplifters_site_builder_blocks_order_confirmation_selector . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_selector . '{display:flex;flex-direction:column;line-height:1.55;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'columns{display:grid;align-items:start;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'column{display:flex;flex-direction:column;min-width:0;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'panel{padding:20px 22px;border:1px solid;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'panel-title{margin:0 0 14px;font-size:1.15em;line-height:1.3;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'status{display:flex;align-items:flex-start;gap:14px;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'status-icon{flex:0 0 auto;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'status-icon svg{width:22px;height:22px;fill:currentColor;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'status.is-failed .' . $uplifters_site_builder_blocks_order_confirmation_prefix . '__status-icon,' . $uplifters_site_builder_blocks_order_confirmation_p . 'status.is-cancelled .' . $uplifters_site_builder_blocks_order_confirmation_prefix . '__status-icon{background:#b91c1c !important;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'heading{margin:0;line-height:1.25;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'message{margin:6px 0 0;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'action{display:inline-flex;align-items:center;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;color:#fff;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'action.is-secondary{background:transparent !important;color:inherit;border:1px solid currentColor;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'confirm{margin-top:14px;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'confirm-text{margin:0 0 8px;font-size:.95em;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'whatsapp{display:inline-flex;align-items:center;gap:8px;padding:10px 18px;border-radius:8px;background:' . \UpliftersSiteBuilderBlocks\Modules\SiteBuilder\ContactChannels::COLORS['whatsapp'][0] . ';color:#ffffff;font-weight:600;line-height:1.2;text-decoration:none;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'whatsapp:hover,' . $uplifters_site_builder_blocks_order_confirmation_p . 'whatsapp:focus-visible{background:#1ebe5b;color:#ffffff;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'whatsapp:focus-visible{outline:2px solid currentColor;outline-offset:2px;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'whatsapp svg{display:block;flex:none;width:1.25em;height:1.25em;fill:currentColor;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'overview{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px 20px;margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'overview li{margin:0;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'label{display:block;font-size:.8em;text-transform:uppercase;letter-spacing:.05em;opacity:.7;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'value{display:block;font-weight:600;word-break:break-word;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'steps{display:flex;flex-direction:column;gap:14px;margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'step{position:relative;display:flex;gap:12px;margin:0;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'step-mark{flex:0 0 auto;display:flex;align-items:center;justify-content:center;width:30px;height:30px;border:2px solid;border-radius:50%;font-size:14px;font-weight:700;background:#fff;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'step.is-done .' . $uplifters_site_builder_blocks_order_confirmation_prefix . '__step-mark{color:#fff;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'step-title{display:block;font-weight:700;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'step-text{display:block;font-size:.93em;opacity:.85;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_selector . '.is-steps-timeline .' . $uplifters_site_builder_blocks_order_confirmation_prefix . '__step:not(:last-child)::after{content:"";position:absolute;top:32px;bottom:-14px;left:14px;width:2px;background:currentColor;opacity:.2;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'track{display:inline-block;margin-top:14px;font-weight:600;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'items{margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'item{display:flex;justify-content:space-between;gap:16px;margin:0;padding:10px 0;border-bottom:1px solid rgba(17,24,39,.08);}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'item-name{font-weight:600;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'item-name a{color:inherit;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'item-meta{display:block;font-size:.88em;opacity:.8;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'item-total{flex:0 0 auto;font-weight:600;text-align:right;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'totals{width:100%;margin:12px 0 0;border-collapse:collapse;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'totals th,' . $uplifters_site_builder_blocks_order_confirmation_p . 'totals td{padding:6px 0;border:0;text-align:left;font-weight:400;vertical-align:top;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'totals td{text-align:right;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'totals tr:last-child th,' . $uplifters_site_builder_blocks_order_confirmation_p . 'totals tr:last-child td{padding-top:10px;border-top:1px solid rgba(17,24,39,.12);font-weight:700;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'addresses{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'address{margin:0;font-style:normal;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'downloads{margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'downloads li{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;padding:8px 0;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'support{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'support a{color:inherit;font-weight:600;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'instructions>:first-child{margin-top:0;}';
$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'instructions>:last-child{margin-bottom:0;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_order_confirmation_device => $uplifters_site_builder_blocks_order_confirmation_media ) {
	$uplifters_site_builder_blocks_order_confirmation_v = $uplifters_site_builder_blocks_order_confirmation_values[ $uplifters_site_builder_blocks_order_confirmation_device ];

	$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_media;
	$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_selector . '{gap:' . $uplifters_site_builder_blocks_order_confirmation_v['gap'] . 'px;color:' . $uplifters_site_builder_blocks_order_confirmation_v['text'] . ';font-size:' . $uplifters_site_builder_blocks_order_confirmation_v['text_size'] . 'px;}';
	$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'columns,' . $uplifters_site_builder_blocks_order_confirmation_p . 'column{gap:' . $uplifters_site_builder_blocks_order_confirmation_v['gap'] . 'px;}';
	$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'columns{grid-template-columns:' . ( 'two' === $uplifters_site_builder_blocks_order_confirmation_args['layout'] && 'mobile' !== $uplifters_site_builder_blocks_order_confirmation_device ? 'minmax(0,3fr) minmax(0,2fr)' : 'minmax(0,1fr)' ) . ';}';
	$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'panel{background-color:' . $uplifters_site_builder_blocks_order_confirmation_v['panel_bg'] . ';border-color:' . $uplifters_site_builder_blocks_order_confirmation_v['panel_border'] . ';border-radius:' . $uplifters_site_builder_blocks_order_confirmation_v['radius'] . 'px;}';
	$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'heading{font-family:' . $uplifters_site_builder_blocks_order_confirmation_v['heading_font'] . ';font-size:' . $uplifters_site_builder_blocks_order_confirmation_v['heading_size'] . 'px;color:' . $uplifters_site_builder_blocks_order_confirmation_v['heading'] . ';}';
	$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'panel-title{font-family:' . $uplifters_site_builder_blocks_order_confirmation_v['heading_font'] . ';color:' . $uplifters_site_builder_blocks_order_confirmation_v['heading'] . ';}';
	$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'status-icon,' . $uplifters_site_builder_blocks_order_confirmation_p . 'action{background-color:' . $uplifters_site_builder_blocks_order_confirmation_v['accent'] . ';}';
	$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'step-mark{border-color:' . $uplifters_site_builder_blocks_order_confirmation_v['accent'] . ';color:' . $uplifters_site_builder_blocks_order_confirmation_v['accent'] . ';}';
	$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'step.is-done .' . $uplifters_site_builder_blocks_order_confirmation_prefix . '__step-mark{background-color:' . $uplifters_site_builder_blocks_order_confirmation_v['accent'] . ';}';
	$uplifters_site_builder_blocks_order_confirmation_css .= $uplifters_site_builder_blocks_order_confirmation_p . 'track{color:' . $uplifters_site_builder_blocks_order_confirmation_v['accent'] . ';}';
	$uplifters_site_builder_blocks_order_confirmation_css .= '' !== $uplifters_site_builder_blocks_order_confirmation_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_order_confirmation_css );

$uplifters_site_builder_blocks_order_confirmation_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'    => $uplifters_site_builder_blocks_order_confirmation_instance_id,
		'class' => $uplifters_site_builder_blocks_order_confirmation_prefix . ' is-layout-' . $uplifters_site_builder_blocks_order_confirmation_args['layout'] . ' is-steps-' . $uplifters_site_builder_blocks_order_confirmation_args['steps_style'],
	)
);

// Bootstrap Icons (MIT): a check for a received order, a cross for one that failed.
$uplifters_site_builder_blocks_order_confirmation_check = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M13.854 3.646a.5.5 0 0 1 0 .708l-7 7a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L6.5 10.293l6.646-6.647a.5.5 0 0 1 .708 0"></path></svg>';
$uplifters_site_builder_blocks_order_confirmation_cross = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708"></path></svg>';
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_order_confirmation_wrapper_attributes, array() );
	?>
>
	<?php if ( ! $uplifters_site_builder_blocks_order_confirmation_full ) : ?>
		<section class="uplifters-site-builder-blocks-order-confirmation__panel uplifters-site-builder-blocks-order-confirmation__status">
			<span class="uplifters-site-builder-blocks-order-confirmation__status-icon"><?php echo $uplifters_site_builder_blocks_order_confirmation_check; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed markup. ?></span>
			<div>
				<h2 class="uplifters-site-builder-blocks-order-confirmation__heading"><?php esc_html_e( 'Thank you. Your order has been received.', 'uplifters-site-builder-blocks' ); ?></h2>

				<?php if ( 'login' === $uplifters_site_builder_blocks_order_confirmation_permission && $uplifters_site_builder_blocks_order_confirmation_order ) : ?>
					<p class="uplifters-site-builder-blocks-order-confirmation__message"><?php esc_html_e( 'Please log in to your account to view this order.', 'uplifters-site-builder-blocks' ); ?></p>
					<?php woocommerce_login_form( array( 'redirect' => $uplifters_site_builder_blocks_order_confirmation_order->get_checkout_order_received_url() ) ); ?>
				<?php elseif ( 'verify' === $uplifters_site_builder_blocks_order_confirmation_permission && $uplifters_site_builder_blocks_order_confirmation_order ) : ?>
					<?php
					// WooCommerce's own form: the billing email address unlocks the order.
					wc_get_template(
						'checkout/form-verify-email.php',
						array(
							// phpcs:ignore WordPress.Security.NonceVerification.Missing -- Only whether the form was sent; WooCommerce's form checks its nonce.
							'failed_submission' => ! empty( $_POST['email'] ),
							'verify_url'        => $uplifters_site_builder_blocks_order_confirmation_order->get_checkout_order_received_url(),
						)
					);
					?>
				<?php endif; ?>
			</div>
		</section>
	<?php else : ?>
		<?php
		$uplifters_site_builder_blocks_order_confirmation_hooks  = $uplifters_site_builder_blocks_order_confirmation_helper::hook_output( $uplifters_site_builder_blocks_order_confirmation_order );
		$uplifters_site_builder_blocks_order_confirmation_first  = $uplifters_site_builder_blocks_order_confirmation_helper::instructions_first( $uplifters_site_builder_blocks_order_confirmation_order );
		$uplifters_site_builder_blocks_order_confirmation_status = $uplifters_site_builder_blocks_order_confirmation_order->get_status();
		$uplifters_site_builder_blocks_order_confirmation_failed = in_array( $uplifters_site_builder_blocks_order_confirmation_status, array( 'failed', 'cancelled' ), true );
		$uplifters_site_builder_blocks_order_confirmation_track  = $uplifters_site_builder_blocks_order_confirmation_args['show_tracking'] ? $uplifters_site_builder_blocks_order_confirmation_helper::tracking_url( $uplifters_site_builder_blocks_order_confirmation_order, (string) $uplifters_site_builder_blocks_order_confirmation_args['tracking_url'] ) : '';
		$uplifters_site_builder_blocks_order_confirmation_done   = $uplifters_site_builder_blocks_order_confirmation_helper::steps_done( $uplifters_site_builder_blocks_order_confirmation_order, count( $uplifters_site_builder_blocks_order_confirmation_args['steps'] ) );
		$uplifters_site_builder_blocks_order_confirmation_instr  = trim( $uplifters_site_builder_blocks_order_confirmation_hooks['gateway'] );

		// Confirm on WhatsApp: an order still on its way, of the kind the block asks for, and a number to write to.
		$uplifters_site_builder_blocks_order_confirmation_confirm = '';
		$uplifters_site_builder_blocks_order_confirmation_kind    = (string) ( $uplifters_site_builder_blocks_order_confirmation_args['confirm'] ?? 'cod' );

		if ( ! $uplifters_site_builder_blocks_order_confirmation_failed && ( 'all' === $uplifters_site_builder_blocks_order_confirmation_kind || ( 'cod' === $uplifters_site_builder_blocks_order_confirmation_kind && 'cod' === $uplifters_site_builder_blocks_order_confirmation_order->get_payment_method() ) ) ) {
			$uplifters_site_builder_blocks_order_confirmation_template = (string) ( $uplifters_site_builder_blocks_order_confirmation_args['confirm_text'] ?? '' );
			$uplifters_site_builder_blocks_order_confirmation_template = '' !== $uplifters_site_builder_blocks_order_confirmation_template ? $uplifters_site_builder_blocks_order_confirmation_template : \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ChatEnhance\WhatsappStore::values()['confirm_message'];
			$uplifters_site_builder_blocks_order_confirmation_confirm  = \UpliftersSiteBuilderBlocks\Modules\SiteBuilder\ContactChannels::link(
				'whatsapp',
				\UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ChatEnhance\WhatsappStore::number(),
				\UpliftersSiteBuilderBlocks\Modules\SiteBuilder\ContactChannels::fill( $uplifters_site_builder_blocks_order_confirmation_template, \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ChatEnhance\WhatsappStore::order_values( $uplifters_site_builder_blocks_order_confirmation_order ) )
			);
		}
		?>

		<?php if ( $uplifters_site_builder_blocks_order_confirmation_first && '' !== $uplifters_site_builder_blocks_order_confirmation_instr ) : ?>
			<section class="uplifters-site-builder-blocks-order-confirmation__panel uplifters-site-builder-blocks-order-confirmation__instructions" aria-label="<?php esc_attr_e( 'Payment instructions', 'uplifters-site-builder-blocks' ); ?>">
				<?php echo $uplifters_site_builder_blocks_order_confirmation_instr; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- The gateway's own hook output, printed as WooCommerce prints it. ?>
			</section>
		<?php endif; ?>

		<section class="uplifters-site-builder-blocks-order-confirmation__panel uplifters-site-builder-blocks-order-confirmation__status is-<?php echo esc_attr( $uplifters_site_builder_blocks_order_confirmation_status ); ?>">
			<span class="uplifters-site-builder-blocks-order-confirmation__status-icon"><?php echo $uplifters_site_builder_blocks_order_confirmation_failed ? $uplifters_site_builder_blocks_order_confirmation_cross : $uplifters_site_builder_blocks_order_confirmation_check; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed markup. ?></span>
			<div>
				<h2 class="uplifters-site-builder-blocks-order-confirmation__heading"><?php echo esc_html( $uplifters_site_builder_blocks_order_confirmation_helper::status_message( $uplifters_site_builder_blocks_order_confirmation_order ) ); ?></h2>

				<?php if ( '' !== $uplifters_site_builder_blocks_order_confirmation_confirm ) : ?>
					<div class="uplifters-site-builder-blocks-order-confirmation__confirm">
						<p class="uplifters-site-builder-blocks-order-confirmation__confirm-text"><?php esc_html_e( 'One tap confirms your order, so we can pack it sooner.', 'uplifters-site-builder-blocks' ); ?></p>
						<a
							class="uplifters-site-builder-blocks-order-confirmation__whatsapp"
							href="<?php echo esc_attr( $uplifters_site_builder_blocks_order_confirmation_confirm ); // Not esc_url(): it drops the message's line breaks (%0A); see ContactChannels::link(). ?>"
							target="_blank"
							rel="noopener noreferrer nofollow"
						>
							<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="<?php echo esc_attr( \UpliftersSiteBuilderBlocks\Modules\SiteBuilder\ContactChannels::ICONS['whatsapp'] ); ?>"></path></svg>
							<span><?php esc_html_e( 'Confirm your order on WhatsApp', 'uplifters-site-builder-blocks' ); ?></span>
						</a>
					</div>
				<?php endif; ?>

				<?php if ( $uplifters_site_builder_blocks_order_confirmation_order->has_status( 'failed' ) ) : ?>
					<div class="uplifters-site-builder-blocks-order-confirmation__actions">
						<a class="uplifters-site-builder-blocks-order-confirmation__action" href="<?php echo esc_url( $uplifters_site_builder_blocks_order_confirmation_order->get_checkout_payment_url() ); ?>"><?php esc_html_e( 'Pay again', 'uplifters-site-builder-blocks' ); ?></a>
						<?php if ( is_user_logged_in() ) : ?>
							<a class="uplifters-site-builder-blocks-order-confirmation__action is-secondary" href="<?php echo esc_url( wc_get_page_permalink( 'myaccount' ) ); ?>"><?php esc_html_e( 'My account', 'uplifters-site-builder-blocks' ); ?></a>
						<?php endif; ?>
					</div>
				<?php endif; ?>
			</div>
		</section>

		<section class="uplifters-site-builder-blocks-order-confirmation__panel" aria-label="<?php esc_attr_e( 'Order overview', 'uplifters-site-builder-blocks' ); ?>">
			<ul class="uplifters-site-builder-blocks-order-confirmation__overview">
				<li>
					<span class="uplifters-site-builder-blocks-order-confirmation__label"><?php esc_html_e( 'Order number', 'uplifters-site-builder-blocks' ); ?></span>
					<span class="uplifters-site-builder-blocks-order-confirmation__value"><?php echo esc_html( $uplifters_site_builder_blocks_order_confirmation_order->get_order_number() ); ?></span>
				</li>
				<?php if ( $uplifters_site_builder_blocks_order_confirmation_order->get_date_created() ) : ?>
					<li>
						<span class="uplifters-site-builder-blocks-order-confirmation__label"><?php esc_html_e( 'Date', 'uplifters-site-builder-blocks' ); ?></span>
						<span class="uplifters-site-builder-blocks-order-confirmation__value"><?php echo esc_html( wc_format_datetime( $uplifters_site_builder_blocks_order_confirmation_order->get_date_created() ) ); ?></span>
					</li>
				<?php endif; ?>
				<?php if ( '' !== $uplifters_site_builder_blocks_order_confirmation_order->get_billing_email() ) : ?>
					<li>
						<span class="uplifters-site-builder-blocks-order-confirmation__label"><?php esc_html_e( 'Email', 'uplifters-site-builder-blocks' ); ?></span>
						<span class="uplifters-site-builder-blocks-order-confirmation__value"><?php echo esc_html( $uplifters_site_builder_blocks_order_confirmation_order->get_billing_email() ); ?></span>
					</li>
				<?php endif; ?>
				<li>
					<span class="uplifters-site-builder-blocks-order-confirmation__label"><?php esc_html_e( 'Total', 'uplifters-site-builder-blocks' ); ?></span>
					<span class="uplifters-site-builder-blocks-order-confirmation__value"><?php echo wp_kses_post( $uplifters_site_builder_blocks_order_confirmation_order->get_formatted_order_total() ); ?></span>
				</li>
				<?php if ( '' !== $uplifters_site_builder_blocks_order_confirmation_order->get_payment_method_title() ) : ?>
					<li>
						<span class="uplifters-site-builder-blocks-order-confirmation__label"><?php esc_html_e( 'Payment method', 'uplifters-site-builder-blocks' ); ?></span>
						<span class="uplifters-site-builder-blocks-order-confirmation__value"><?php echo wp_kses_post( $uplifters_site_builder_blocks_order_confirmation_order->get_payment_method_title() ); ?></span>
					</li>
				<?php endif; ?>
			</ul>
		</section>

		<?php if ( ! $uplifters_site_builder_blocks_order_confirmation_first && '' !== $uplifters_site_builder_blocks_order_confirmation_instr ) : ?>
			<section class="uplifters-site-builder-blocks-order-confirmation__panel uplifters-site-builder-blocks-order-confirmation__instructions">
				<?php echo $uplifters_site_builder_blocks_order_confirmation_instr; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- The gateway's own hook output, printed as WooCommerce prints it. ?>
			</section>
		<?php endif; ?>

		<div class="uplifters-site-builder-blocks-order-confirmation__columns">
			<div class="uplifters-site-builder-blocks-order-confirmation__column">
				<?php if ( $uplifters_site_builder_blocks_order_confirmation_args['show_steps'] && ! $uplifters_site_builder_blocks_order_confirmation_failed ) : ?>
					<section class="uplifters-site-builder-blocks-order-confirmation__panel">
						<h2 class="uplifters-site-builder-blocks-order-confirmation__panel-title"><?php esc_html_e( 'What happens next', 'uplifters-site-builder-blocks' ); ?></h2>

						<ol class="uplifters-site-builder-blocks-order-confirmation__steps">
							<?php foreach ( $uplifters_site_builder_blocks_order_confirmation_args['steps'] as $uplifters_site_builder_blocks_order_confirmation_index => $uplifters_site_builder_blocks_order_confirmation_step ) : ?>
								<?php $uplifters_site_builder_blocks_order_confirmation_is_done = $uplifters_site_builder_blocks_order_confirmation_index < $uplifters_site_builder_blocks_order_confirmation_done; ?>
								<li class="uplifters-site-builder-blocks-order-confirmation__step<?php echo $uplifters_site_builder_blocks_order_confirmation_is_done ? ' is-done' : ''; ?>">
									<span class="uplifters-site-builder-blocks-order-confirmation__step-mark" aria-hidden="true"><?php echo $uplifters_site_builder_blocks_order_confirmation_is_done ? $uplifters_site_builder_blocks_order_confirmation_check : esc_html( (string) ( $uplifters_site_builder_blocks_order_confirmation_index + 1 ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed markup or an escaped number. ?></span>
									<span>
										<span class="uplifters-site-builder-blocks-order-confirmation__step-title">
											<?php echo esc_html( $uplifters_site_builder_blocks_order_confirmation_step['title'] ); ?>
											<?php if ( $uplifters_site_builder_blocks_order_confirmation_is_done ) : ?>
												<span class="screen-reader-text"><?php esc_html_e( '(done)', 'uplifters-site-builder-blocks' ); ?></span>
											<?php endif; ?>
										</span>
										<?php if ( '' !== $uplifters_site_builder_blocks_order_confirmation_step['text'] ) : ?>
											<span class="uplifters-site-builder-blocks-order-confirmation__step-text"><?php echo esc_html( $uplifters_site_builder_blocks_order_confirmation_step['text'] ); ?></span>
										<?php endif; ?>
									</span>
								</li>
							<?php endforeach; ?>
						</ol>

						<?php if ( '' !== $uplifters_site_builder_blocks_order_confirmation_track ) : ?>
							<a class="uplifters-site-builder-blocks-order-confirmation__track" href="<?php echo esc_url( $uplifters_site_builder_blocks_order_confirmation_track ); ?>"><?php esc_html_e( 'Track your order', 'uplifters-site-builder-blocks' ); ?> &rarr;</a>
						<?php endif; ?>
					</section>
				<?php endif; ?>

				<section class="uplifters-site-builder-blocks-order-confirmation__panel">
					<h2 class="uplifters-site-builder-blocks-order-confirmation__panel-title"><?php esc_html_e( 'Order details', 'uplifters-site-builder-blocks' ); ?></h2>

					<ul class="uplifters-site-builder-blocks-order-confirmation__items">
						<?php foreach ( $uplifters_site_builder_blocks_order_confirmation_helper::items( $uplifters_site_builder_blocks_order_confirmation_order ) as $uplifters_site_builder_blocks_order_confirmation_item ) : ?>
							<li class="uplifters-site-builder-blocks-order-confirmation__item">
								<span>
									<span class="uplifters-site-builder-blocks-order-confirmation__item-name">
										<?php if ( '' !== $uplifters_site_builder_blocks_order_confirmation_item['url'] ) : ?>
											<a href="<?php echo esc_url( $uplifters_site_builder_blocks_order_confirmation_item['url'] ); ?>"><?php echo esc_html( $uplifters_site_builder_blocks_order_confirmation_item['name'] ); ?></a>
										<?php else : ?>
											<?php echo esc_html( $uplifters_site_builder_blocks_order_confirmation_item['name'] ); ?>
										<?php endif; ?>
										&times; <?php echo esc_html( (string) $uplifters_site_builder_blocks_order_confirmation_item['quantity'] ); ?>
									</span>
									<?php if ( '' !== trim( wp_strip_all_tags( $uplifters_site_builder_blocks_order_confirmation_item['meta'] ) ) ) : ?>
										<span class="uplifters-site-builder-blocks-order-confirmation__item-meta"><?php echo wp_kses_post( $uplifters_site_builder_blocks_order_confirmation_item['meta'] ); ?></span>
									<?php endif; ?>
								</span>
								<span class="uplifters-site-builder-blocks-order-confirmation__item-total"><?php echo wp_kses_post( $uplifters_site_builder_blocks_order_confirmation_item['total'] ); ?></span>
							</li>
						<?php endforeach; ?>
					</ul>

					<table class="uplifters-site-builder-blocks-order-confirmation__totals">
						<tbody>
							<?php foreach ( $uplifters_site_builder_blocks_order_confirmation_order->get_order_item_totals() as $uplifters_site_builder_blocks_order_confirmation_total ) : ?>
								<tr>
									<th scope="row"><?php echo wp_kses_post( rtrim( (string) $uplifters_site_builder_blocks_order_confirmation_total['label'], ':' ) ); ?></th>
									<td><?php echo wp_kses_post( (string) $uplifters_site_builder_blocks_order_confirmation_total['value'] ); ?></td>
								</tr>
							<?php endforeach; ?>
						</tbody>
					</table>
				</section>

				<?php if ( $uplifters_site_builder_blocks_order_confirmation_order->has_downloadable_item() && $uplifters_site_builder_blocks_order_confirmation_order->is_download_permitted() ) : ?>
					<?php $uplifters_site_builder_blocks_order_confirmation_downloads = $uplifters_site_builder_blocks_order_confirmation_order->get_downloadable_items(); ?>
					<?php if ( $uplifters_site_builder_blocks_order_confirmation_downloads ) : ?>
						<section class="uplifters-site-builder-blocks-order-confirmation__panel">
							<h2 class="uplifters-site-builder-blocks-order-confirmation__panel-title"><?php esc_html_e( 'Downloads', 'uplifters-site-builder-blocks' ); ?></h2>

							<ul class="uplifters-site-builder-blocks-order-confirmation__downloads">
								<?php foreach ( $uplifters_site_builder_blocks_order_confirmation_downloads as $uplifters_site_builder_blocks_order_confirmation_download ) : ?>
									<li>
										<a href="<?php echo esc_url( (string) $uplifters_site_builder_blocks_order_confirmation_download['download_url'] ); ?>"><?php echo esc_html( (string) $uplifters_site_builder_blocks_order_confirmation_download['download_name'] ); ?></a>
										<?php if ( ! empty( $uplifters_site_builder_blocks_order_confirmation_download['access_expires'] ) ) : ?>
											<span>
												<?php
												echo esc_html(
													sprintf(
														/* translators: %s: date the download link expires. */
														__( 'Available until %s', 'uplifters-site-builder-blocks' ),
														date_i18n( get_option( 'date_format' ), strtotime( (string) $uplifters_site_builder_blocks_order_confirmation_download['access_expires'] ) )
													)
												);
												?>
											</span>
										<?php endif; ?>
									</li>
								<?php endforeach; ?>
							</ul>
						</section>
					<?php endif; ?>
				<?php endif; ?>
			</div>

			<div class="uplifters-site-builder-blocks-order-confirmation__column">
				<section class="uplifters-site-builder-blocks-order-confirmation__panel">
					<h2 class="uplifters-site-builder-blocks-order-confirmation__panel-title"><?php esc_html_e( 'Addresses', 'uplifters-site-builder-blocks' ); ?></h2>

					<div class="uplifters-site-builder-blocks-order-confirmation__addresses">
						<div>
							<span class="uplifters-site-builder-blocks-order-confirmation__label"><?php esc_html_e( 'Billing', 'uplifters-site-builder-blocks' ); ?></span>
							<address class="uplifters-site-builder-blocks-order-confirmation__address">
								<?php echo wp_kses_post( $uplifters_site_builder_blocks_order_confirmation_order->get_formatted_billing_address( esc_html__( 'N/A', 'uplifters-site-builder-blocks' ) ) ); ?>
								<?php if ( '' !== $uplifters_site_builder_blocks_order_confirmation_order->get_billing_phone() ) : ?>
									<br><?php echo esc_html( $uplifters_site_builder_blocks_order_confirmation_order->get_billing_phone() ); ?>
								<?php endif; ?>
							</address>
						</div>

						<?php if ( ! wc_ship_to_billing_address_only() && $uplifters_site_builder_blocks_order_confirmation_order->needs_shipping_address() && '' !== $uplifters_site_builder_blocks_order_confirmation_order->get_formatted_shipping_address() ) : ?>
							<div>
								<span class="uplifters-site-builder-blocks-order-confirmation__label"><?php esc_html_e( 'Shipping', 'uplifters-site-builder-blocks' ); ?></span>
								<address class="uplifters-site-builder-blocks-order-confirmation__address"><?php echo wp_kses_post( $uplifters_site_builder_blocks_order_confirmation_order->get_formatted_shipping_address() ); ?></address>
							</div>
						<?php endif; ?>
					</div>
				</section>

				<?php if ( '' !== $uplifters_site_builder_blocks_order_confirmation_args['support_email'] || '' !== $uplifters_site_builder_blocks_order_confirmation_args['support_phone'] || '' !== $uplifters_site_builder_blocks_order_confirmation_args['support_text'] ) : ?>
					<section class="uplifters-site-builder-blocks-order-confirmation__panel">
						<h2 class="uplifters-site-builder-blocks-order-confirmation__panel-title"><?php esc_html_e( 'Need help?', 'uplifters-site-builder-blocks' ); ?></h2>

						<ul class="uplifters-site-builder-blocks-order-confirmation__support">
							<?php if ( '' !== $uplifters_site_builder_blocks_order_confirmation_args['support_text'] ) : ?>
								<li><?php echo esc_html( $uplifters_site_builder_blocks_order_confirmation_args['support_text'] ); ?></li>
							<?php endif; ?>
							<?php if ( '' !== $uplifters_site_builder_blocks_order_confirmation_args['support_email'] ) : ?>
								<li><a href="<?php echo esc_url( 'mailto:' . $uplifters_site_builder_blocks_order_confirmation_args['support_email'] ); ?>"><?php echo esc_html( $uplifters_site_builder_blocks_order_confirmation_args['support_email'] ); ?></a></li>
							<?php endif; ?>
							<?php if ( '' !== $uplifters_site_builder_blocks_order_confirmation_args['support_phone'] ) : ?>
								<li><a href="<?php echo esc_url( 'tel:' . preg_replace( '/[^0-9+]/', '', $uplifters_site_builder_blocks_order_confirmation_args['support_phone'] ) ); ?>"><?php echo esc_html( $uplifters_site_builder_blocks_order_confirmation_args['support_phone'] ); ?></a></li>
							<?php endif; ?>
						</ul>
					</section>
				<?php endif; ?>
			</div>
		</div>

		<?php
		// What woocommerce_thankyou listeners printed (often nothing visible).
		echo $uplifters_site_builder_blocks_order_confirmation_hooks['thankyou']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Other plugins' own hook output, as WooCommerce prints it.
		?>
	<?php endif; ?>
</div>
