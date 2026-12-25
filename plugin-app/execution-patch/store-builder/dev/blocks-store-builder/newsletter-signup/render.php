<?php
/**
 * Server-side render callback for the Newsletter Signup block.
 *
 * An email field (and a name field if set), a consent checkbox with a link
 * to the privacy policy, and a button. The form's settings travel in a
 * signed token (NewsletterSubscribers::token()), so what the visitor agreed
 * to is saved as shown. A honeypot field, hidden from people and screen
 * readers, catches bots.
 *
 * view.js sends the form to uplifters-site-builder-blocks/v1/subscribe and
 * says the answer in the form's live region. Without JavaScript the form
 * posts to admin-post.php and comes back to this page with the answer,
 * which this file prints. The browser's own checks keep an empty email or
 * an unticked required box from being sent.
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

$uplifters_site_builder_blocks_newsletter_signup_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_newsletter_signup_list   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\FooterEnhance\NewsletterSubscribers::class;
$uplifters_site_builder_blocks_newsletter_signup_prefix = 'uplifters-site-builder-blocks-newsletter-signup';

$uplifters_site_builder_blocks_newsletter_signup_show_name = ! empty( $attributes['showName'] );
$uplifters_site_builder_blocks_newsletter_signup_labels    = ! empty( $attributes['showLabels'] );
$uplifters_site_builder_blocks_newsletter_signup_require   = ! isset( $attributes['requireConsent'] ) || (bool) $attributes['requireConsent'];
$uplifters_site_builder_blocks_newsletter_signup_double    = ! empty( $attributes['doubleOptIn'] );

$uplifters_site_builder_blocks_newsletter_signup_text = static function ( string $attribute_name, string $fallback ) use ( $attributes ): string {
	$value = trim( (string) ( $attributes[ $attribute_name ] ?? '' ) );

	return '' !== $value ? $value : $fallback;
};

$uplifters_site_builder_blocks_newsletter_signup_consent = $uplifters_site_builder_blocks_newsletter_signup_text( 'consentText', __( 'Yes, send me emails about new products and offers. I can unsubscribe at any time.', 'uplifters-site-builder-blocks' ) );
$uplifters_site_builder_blocks_newsletter_signup_privacy = ( ! isset( $attributes['showPrivacyLink'] ) || $attributes['showPrivacyLink'] ) ? get_privacy_policy_url() : '';
$uplifters_site_builder_blocks_newsletter_signup_button  = $uplifters_site_builder_blocks_newsletter_signup_text( 'buttonLabel', __( 'Subscribe', 'uplifters-site-builder-blocks' ) );
$uplifters_site_builder_blocks_newsletter_signup_email_p = $uplifters_site_builder_blocks_newsletter_signup_text( 'emailPlaceholder', __( 'Your email address', 'uplifters-site-builder-blocks' ) );
$uplifters_site_builder_blocks_newsletter_signup_name_p  = $uplifters_site_builder_blocks_newsletter_signup_text( 'namePlaceholder', __( 'Your name', 'uplifters-site-builder-blocks' ) );

/*
 * Settings, passed through the extension filter every split block offers:
 * what the form signs into its token (what is saved as agreed to: the text,
 * and the policy it pointed to; consent required; the name field; double
 * opt-in; the success message) and "endpoint", where view.js sends it.
 */
$uplifters_site_builder_blocks_newsletter_signup_args = (array) apply_filters(
	'uplifters_site_builder_blocks_newsletter_signup_render_args',
	array(
		/* translators: %s: privacy policy address. */
		'consent'  => $uplifters_site_builder_blocks_newsletter_signup_consent . ( '' !== $uplifters_site_builder_blocks_newsletter_signup_privacy ? ' ' . sprintf( __( '(Privacy policy: %s)', 'uplifters-site-builder-blocks' ), $uplifters_site_builder_blocks_newsletter_signup_privacy ) : '' ),
		'require'  => $uplifters_site_builder_blocks_newsletter_signup_require,
		'name'     => $uplifters_site_builder_blocks_newsletter_signup_show_name,
		'double'   => $uplifters_site_builder_blocks_newsletter_signup_double,
		'success'  => trim( (string) ( $attributes['successMessage'] ?? '' ) ),
		'endpoint' => rest_url( 'uplifters-site-builder-blocks/v1/subscribe' ),
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_newsletter_signup_token = $uplifters_site_builder_blocks_newsletter_signup_list::token(
	array(
		'consent' => (string) ( $uplifters_site_builder_blocks_newsletter_signup_args['consent'] ?? '' ),
		'require' => ! empty( $uplifters_site_builder_blocks_newsletter_signup_args['require'] ),
		'name'    => ! empty( $uplifters_site_builder_blocks_newsletter_signup_args['name'] ),
		'double'  => ! empty( $uplifters_site_builder_blocks_newsletter_signup_args['double'] ),
		'success' => (string) ( $uplifters_site_builder_blocks_newsletter_signup_args['success'] ?? '' ),
	)
);

// The form shows what the token says.
$uplifters_site_builder_blocks_newsletter_signup_show_name = ! empty( $uplifters_site_builder_blocks_newsletter_signup_args['name'] );
$uplifters_site_builder_blocks_newsletter_signup_require   = ! empty( $uplifters_site_builder_blocks_newsletter_signup_args['require'] );

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_newsletter_signup_spec = array(
	'layout'        => array( 'layout', 'layout', 'inline' ),
	'max_width'     => array( 'maxWidth', 'number', 560, 200, 1600 ),
	'align'         => array( 'alignment', 'align', 'left' ),
	'gap'           => array( 'gap', 'number', 8, 0, 40 ),
	'height'        => array( 'fieldHeight', 'number', 46, 32, 80 ),
	'field_bg'      => array( 'fieldBgColor', 'color', '#ffffff' ),
	'field_text'    => array( 'fieldTextColor', 'color', '#111827' ),
	'field_border'  => array( 'fieldBorderColor', 'color', '#d1d5db' ),
	'border_width'  => array( 'fieldBorderWidth', 'number', 1, 0, 6 ),
	'focus'         => array( 'fieldFocusColor', 'color', '#2563eb' ),
	'radius'        => array( 'radius', 'number', 6, 0, 40 ),
	'button_bg'     => array( 'buttonBgColor', 'color', '#2563eb' ),
	'button_text'   => array( 'buttonTextColor', 'color', '#ffffff' ),
	'button_hover'  => array( 'buttonHoverBgColor', 'color', '#1d4ed8' ),
	'button_weight' => array( 'buttonFontWeight', 'weight', '600' ),
	'text'          => array( 'textColor', 'optional', '' ),
	'success'       => array( 'successColor', 'color', '#16a34a' ),
	'error'         => array( 'errorColor', 'color', '#dc2626' ),
	'font'          => array( 'fontFamily', 'font', 'inherit' ),
	'font_size'     => array( 'fontSize', 'number', 15, 10, 30 ),
	'small_size'    => array( 'smallFontSize', 'number', 13, 10, 24 ),
);

$uplifters_site_builder_blocks_newsletter_signup_values   = array();
$uplifters_site_builder_blocks_newsletter_signup_previous = array();

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_newsletter_signup_device ) {
	$uplifters_site_builder_blocks_newsletter_signup_v = array();

	foreach ( $uplifters_site_builder_blocks_newsletter_signup_spec as $uplifters_site_builder_blocks_newsletter_signup_key => $uplifters_site_builder_blocks_newsletter_signup_entry ) {
		$uplifters_site_builder_blocks_newsletter_signup_fallback = $uplifters_site_builder_blocks_newsletter_signup_previous[ $uplifters_site_builder_blocks_newsletter_signup_key ] ?? $uplifters_site_builder_blocks_newsletter_signup_entry[2];
		$uplifters_site_builder_blocks_newsletter_signup_raw      = $uplifters_site_builder_blocks_newsletter_signup_util::responsive_value( $attributes, $uplifters_site_builder_blocks_newsletter_signup_entry[0], $uplifters_site_builder_blocks_newsletter_signup_device, 'font' === $uplifters_site_builder_blocks_newsletter_signup_entry[1] ? 'inherit' : $uplifters_site_builder_blocks_newsletter_signup_fallback );

		switch ( $uplifters_site_builder_blocks_newsletter_signup_entry[1] ) {
			case 'color':
				$uplifters_site_builder_blocks_newsletter_signup_v[ $uplifters_site_builder_blocks_newsletter_signup_key ] = $uplifters_site_builder_blocks_newsletter_signup_util::color( $uplifters_site_builder_blocks_newsletter_signup_raw, (string) $uplifters_site_builder_blocks_newsletter_signup_fallback );
				break;
			case 'optional':
				$uplifters_site_builder_blocks_newsletter_signup_v[ $uplifters_site_builder_blocks_newsletter_signup_key ] = '' === trim( (string) $uplifters_site_builder_blocks_newsletter_signup_raw ) ? '' : $uplifters_site_builder_blocks_newsletter_signup_util::color( $uplifters_site_builder_blocks_newsletter_signup_raw, '' );
				break;
			case 'number':
				$uplifters_site_builder_blocks_newsletter_signup_v[ $uplifters_site_builder_blocks_newsletter_signup_key ] = $uplifters_site_builder_blocks_newsletter_signup_util::number( $uplifters_site_builder_blocks_newsletter_signup_raw, (int) $uplifters_site_builder_blocks_newsletter_signup_fallback, $uplifters_site_builder_blocks_newsletter_signup_entry[3], $uplifters_site_builder_blocks_newsletter_signup_entry[4] );
				break;
			case 'weight':
				$uplifters_site_builder_blocks_newsletter_signup_v[ $uplifters_site_builder_blocks_newsletter_signup_key ] = $uplifters_site_builder_blocks_newsletter_signup_util::choice( (string) $uplifters_site_builder_blocks_newsletter_signup_raw, array( '400', '500', '600', '700' ), (string) $uplifters_site_builder_blocks_newsletter_signup_fallback );
				break;
			case 'layout':
				$uplifters_site_builder_blocks_newsletter_signup_v[ $uplifters_site_builder_blocks_newsletter_signup_key ] = $uplifters_site_builder_blocks_newsletter_signup_util::choice( (string) $uplifters_site_builder_blocks_newsletter_signup_raw, array( 'inline', 'stacked' ), (string) $uplifters_site_builder_blocks_newsletter_signup_fallback );
				break;
			case 'align':
				$uplifters_site_builder_blocks_newsletter_signup_v[ $uplifters_site_builder_blocks_newsletter_signup_key ] = $uplifters_site_builder_blocks_newsletter_signup_util::choice( (string) $uplifters_site_builder_blocks_newsletter_signup_raw, array_keys( $uplifters_site_builder_blocks_newsletter_signup_util::JUSTIFY ), (string) $uplifters_site_builder_blocks_newsletter_signup_fallback );
				break;
			default:
				$uplifters_site_builder_blocks_newsletter_signup_v[ $uplifters_site_builder_blocks_newsletter_signup_key ] = \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack( $uplifters_site_builder_blocks_newsletter_signup_raw ) ?: 'inherit';
		}
	}

	$uplifters_site_builder_blocks_newsletter_signup_values[ $uplifters_site_builder_blocks_newsletter_signup_device ] = $uplifters_site_builder_blocks_newsletter_signup_v;
	$uplifters_site_builder_blocks_newsletter_signup_previous                                                       = $uplifters_site_builder_blocks_newsletter_signup_v;
}

$uplifters_site_builder_blocks_newsletter_signup_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-newsletter-signup-' );
$uplifters_site_builder_blocks_newsletter_signup_s           = '#' . $uplifters_site_builder_blocks_newsletter_signup_instance_id;
$uplifters_site_builder_blocks_newsletter_signup_p           = $uplifters_site_builder_blocks_newsletter_signup_s . ' .' . $uplifters_site_builder_blocks_newsletter_signup_prefix . '__';
$uplifters_site_builder_blocks_newsletter_signup_margins     = array(
	'left'   => 'margin-left:0;margin-right:auto;',
	'center' => 'margin-left:auto;margin-right:auto;',
	'right'  => 'margin-left:auto;margin-right:0;',
);

$uplifters_site_builder_blocks_newsletter_signup_css  = $uplifters_site_builder_blocks_newsletter_signup_s . '{box-sizing:border-box;}';
$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'form{display:flex;flex-direction:column;gap:10px;margin:0;}';
$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'fields{display:flex;}';
$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'field{display:flex;flex-direction:column;gap:4px;min-width:0;}';
$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'label{font-weight:500;}';
$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'label.is-hidden{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;}';
$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'input{box-sizing:border-box;width:100%;margin:0;padding:0 14px;border-style:solid;font:inherit;line-height:1.2;outline:none;transition:border-color .15s ease,box-shadow .15s ease;}';
$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'button{flex:none;box-sizing:border-box;margin:0;padding:0 22px;border:0;font:inherit;line-height:1.2;cursor:pointer;transition:background-color .15s ease;}';
$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'button[disabled]{opacity:.65;cursor:progress;}';
$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'consent{display:flex;align-items:flex-start;gap:8px;line-height:1.45;cursor:pointer;}';
$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'consent input{flex:none;width:16px;height:16px;margin:2px 0 0;padding:0;}';
$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'consent a{color:inherit;text-decoration:underline;}';
$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'hp{position:absolute !important;left:-9999px !important;width:1px;height:1px;overflow:hidden;}';
$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'message{margin:0;font-weight:500;}';
$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'message:empty{display:none;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_newsletter_signup_device => $uplifters_site_builder_blocks_newsletter_signup_media ) {
	$uplifters_site_builder_blocks_newsletter_signup_v      = $uplifters_site_builder_blocks_newsletter_signup_values[ $uplifters_site_builder_blocks_newsletter_signup_device ];
	$uplifters_site_builder_blocks_newsletter_signup_inline = 'inline' === $uplifters_site_builder_blocks_newsletter_signup_v['layout'];

	$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_media;
	$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_s . '{max-width:' . $uplifters_site_builder_blocks_newsletter_signup_v['max_width'] . 'px;' . $uplifters_site_builder_blocks_newsletter_signup_margins[ $uplifters_site_builder_blocks_newsletter_signup_v['align'] ] . 'font-family:' . $uplifters_site_builder_blocks_newsletter_signup_v['font'] . ';font-size:' . $uplifters_site_builder_blocks_newsletter_signup_v['font_size'] . 'px;' . ( '' !== $uplifters_site_builder_blocks_newsletter_signup_v['text'] ? 'color:' . $uplifters_site_builder_blocks_newsletter_signup_v['text'] . ';' : '' ) . '}';
	$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'fields{flex-direction:' . ( $uplifters_site_builder_blocks_newsletter_signup_inline ? 'row;align-items:flex-end' : 'column;align-items:stretch' ) . ';gap:' . $uplifters_site_builder_blocks_newsletter_signup_v['gap'] . 'px;}';
	$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'field{flex:' . ( $uplifters_site_builder_blocks_newsletter_signup_inline ? '1 1 0' : 'none' ) . ';}';
	$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'input{height:' . $uplifters_site_builder_blocks_newsletter_signup_v['height'] . 'px;border-width:' . $uplifters_site_builder_blocks_newsletter_signup_v['border_width'] . 'px;border-color:' . $uplifters_site_builder_blocks_newsletter_signup_v['field_border'] . ';border-radius:' . $uplifters_site_builder_blocks_newsletter_signup_v['radius'] . 'px;background-color:' . $uplifters_site_builder_blocks_newsletter_signup_v['field_bg'] . ';color:' . $uplifters_site_builder_blocks_newsletter_signup_v['field_text'] . ';}';
	$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'input:focus-visible{border-color:' . $uplifters_site_builder_blocks_newsletter_signup_v['focus'] . ';box-shadow:0 0 0 1px ' . $uplifters_site_builder_blocks_newsletter_signup_v['focus'] . ';}';
	$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'button{height:' . $uplifters_site_builder_blocks_newsletter_signup_v['height'] . 'px;border-radius:' . $uplifters_site_builder_blocks_newsletter_signup_v['radius'] . 'px;background-color:' . $uplifters_site_builder_blocks_newsletter_signup_v['button_bg'] . ';color:' . $uplifters_site_builder_blocks_newsletter_signup_v['button_text'] . ';font-weight:' . $uplifters_site_builder_blocks_newsletter_signup_v['button_weight'] . ';width:' . ( $uplifters_site_builder_blocks_newsletter_signup_inline ? 'auto' : '100%' ) . ';}';
	$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'button:hover{background-color:' . $uplifters_site_builder_blocks_newsletter_signup_v['button_hover'] . ';}';
	$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'button:focus-visible{outline:2px solid ' . $uplifters_site_builder_blocks_newsletter_signup_v['focus'] . ';outline-offset:2px;}';
	$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'consent,' . $uplifters_site_builder_blocks_newsletter_signup_p . 'message{font-size:' . $uplifters_site_builder_blocks_newsletter_signup_v['small_size'] . 'px;}';
	$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'consent input{accent-color:' . $uplifters_site_builder_blocks_newsletter_signup_v['focus'] . ';}';
	$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'message.is-success{color:' . $uplifters_site_builder_blocks_newsletter_signup_v['success'] . ';}';
	$uplifters_site_builder_blocks_newsletter_signup_css .= $uplifters_site_builder_blocks_newsletter_signup_p . 'message.is-error{color:' . $uplifters_site_builder_blocks_newsletter_signup_v['error'] . ';}';
	$uplifters_site_builder_blocks_newsletter_signup_css .= '' !== $uplifters_site_builder_blocks_newsletter_signup_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_newsletter_signup_css );

/*
 * The answer of a signup sent while JavaScript was off, for this form.
 */
// phpcs:disable WordPress.Security.NonceVerification.Recommended -- Shows a message only.
$uplifters_site_builder_blocks_newsletter_signup_code = isset( $_GET[ $uplifters_site_builder_blocks_newsletter_signup_list::RESULT_ARG ], $_GET[ $uplifters_site_builder_blocks_newsletter_signup_list::FORM_ARG ] )
	&& sanitize_key( wp_unslash( $_GET[ $uplifters_site_builder_blocks_newsletter_signup_list::FORM_ARG ] ) ) === $uplifters_site_builder_blocks_newsletter_signup_instance_id
	? sanitize_key( wp_unslash( $_GET[ $uplifters_site_builder_blocks_newsletter_signup_list::RESULT_ARG ] ) )
	: '';
// phpcs:enable

$uplifters_site_builder_blocks_newsletter_signup_messages = $uplifters_site_builder_blocks_newsletter_signup_list::messages();
$uplifters_site_builder_blocks_newsletter_signup_message  = $uplifters_site_builder_blocks_newsletter_signup_messages[ $uplifters_site_builder_blocks_newsletter_signup_code ] ?? '';
$uplifters_site_builder_blocks_newsletter_signup_ok       = in_array( $uplifters_site_builder_blocks_newsletter_signup_code, array( 'subscribed', 'pending' ), true );

if ( 'subscribed' === $uplifters_site_builder_blocks_newsletter_signup_code && '' !== trim( (string) ( $attributes['successMessage'] ?? '' ) ) ) {
	$uplifters_site_builder_blocks_newsletter_signup_message = trim( (string) $attributes['successMessage'] );
}

$uplifters_site_builder_blocks_newsletter_signup_source = isset( $_SERVER['HTTP_HOST'], $_SERVER['REQUEST_URI'] )
	? set_url_scheme( 'http://' . sanitize_text_field( wp_unslash( $_SERVER['HTTP_HOST'] ) ) . esc_url_raw( wp_unslash( $_SERVER['REQUEST_URI'] ) ) )
	: home_url( '/' );

$uplifters_site_builder_blocks_newsletter_signup_wrapper_attributes = get_block_wrapper_attributes(
	array_filter(
		array(
			'id'                  => $uplifters_site_builder_blocks_newsletter_signup_instance_id,
			'class'               => $uplifters_site_builder_blocks_newsletter_signup_prefix,
			'data-endpoint'       => esc_url_raw( (string) ( $uplifters_site_builder_blocks_newsletter_signup_args['endpoint'] ?? '' ) ),
			// Only a logged-in visitor's request needs the REST nonce, and
			// leaving it out for guests keeps cached pages working.
			'data-nonce'          => is_user_logged_in() ? wp_create_nonce( 'wp_rest' ) : '',
			'data-messages'       => wp_json_encode( array( 'error' => $uplifters_site_builder_blocks_newsletter_signup_messages['error'] ) ),
			'data-wp-interactive' => 'uplifters-site-builder-blocks/newsletter-signup',
			'data-wp-init'        => 'callbacks.start',
		)
	)
);

$uplifters_site_builder_blocks_newsletter_signup_id = static fn( string $part ): string => $uplifters_site_builder_blocks_newsletter_signup_instance_id . '-' . $part;
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_newsletter_signup_wrapper_attributes, array() );
	?>
>
	<form class="uplifters-site-builder-blocks-newsletter-signup__form" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" method="post">
		<input type="hidden" name="action" value="<?php echo esc_attr( $uplifters_site_builder_blocks_newsletter_signup_list::SUBSCRIBE_ACTION ); ?>">
		<input type="hidden" name="token" value="<?php echo esc_attr( $uplifters_site_builder_blocks_newsletter_signup_token ); ?>">
		<input type="hidden" name="form" value="<?php echo esc_attr( $uplifters_site_builder_blocks_newsletter_signup_instance_id ); ?>">
		<input type="hidden" name="source" value="<?php echo esc_url( $uplifters_site_builder_blocks_newsletter_signup_source ); ?>">

		<div class="uplifters-site-builder-blocks-newsletter-signup__fields">
			<?php if ( $uplifters_site_builder_blocks_newsletter_signup_show_name ) : ?>
				<div class="uplifters-site-builder-blocks-newsletter-signup__field is-name">
					<label class="uplifters-site-builder-blocks-newsletter-signup__label<?php echo $uplifters_site_builder_blocks_newsletter_signup_labels ? '' : ' is-hidden'; ?>" for="<?php echo esc_attr( $uplifters_site_builder_blocks_newsletter_signup_id( 'name' ) ); ?>"><?php esc_html_e( 'Name', 'uplifters-site-builder-blocks' ); ?></label>
					<input class="uplifters-site-builder-blocks-newsletter-signup__input" id="<?php echo esc_attr( $uplifters_site_builder_blocks_newsletter_signup_id( 'name' ) ); ?>" type="text" name="name" autocomplete="name" maxlength="191" placeholder="<?php echo esc_attr( $uplifters_site_builder_blocks_newsletter_signup_name_p ); ?>">
				</div>
			<?php endif; ?>
			<div class="uplifters-site-builder-blocks-newsletter-signup__field is-email">
				<label class="uplifters-site-builder-blocks-newsletter-signup__label<?php echo $uplifters_site_builder_blocks_newsletter_signup_labels ? '' : ' is-hidden'; ?>" for="<?php echo esc_attr( $uplifters_site_builder_blocks_newsletter_signup_id( 'email' ) ); ?>"><?php esc_html_e( 'Email address', 'uplifters-site-builder-blocks' ); ?></label>
				<input class="uplifters-site-builder-blocks-newsletter-signup__input" id="<?php echo esc_attr( $uplifters_site_builder_blocks_newsletter_signup_id( 'email' ) ); ?>" type="email" name="email" autocomplete="email" required maxlength="191" placeholder="<?php echo esc_attr( $uplifters_site_builder_blocks_newsletter_signup_email_p ); ?>" aria-describedby="<?php echo esc_attr( $uplifters_site_builder_blocks_newsletter_signup_id( 'message' ) ); ?>">
			</div>
			<button class="uplifters-site-builder-blocks-newsletter-signup__button" type="submit"><?php echo esc_html( $uplifters_site_builder_blocks_newsletter_signup_button ); ?></button>
		</div>

		<div class="uplifters-site-builder-blocks-newsletter-signup__hp" aria-hidden="true">
			<label for="<?php echo esc_attr( $uplifters_site_builder_blocks_newsletter_signup_id( 'hp' ) ); ?>"><?php esc_html_e( 'Leave this field empty', 'uplifters-site-builder-blocks' ); ?></label>
			<input id="<?php echo esc_attr( $uplifters_site_builder_blocks_newsletter_signup_id( 'hp' ) ); ?>" type="text" name="<?php echo esc_attr( $uplifters_site_builder_blocks_newsletter_signup_list::HONEYPOT ); ?>" value="" tabindex="-1" autocomplete="off">
		</div>

		<label class="uplifters-site-builder-blocks-newsletter-signup__consent">
			<input type="checkbox" name="consent" value="1"<?php echo $uplifters_site_builder_blocks_newsletter_signup_require ? ' required' : ''; ?>>
			<span>
				<?php echo esc_html( $uplifters_site_builder_blocks_newsletter_signup_consent ); ?>
				<?php if ( '' !== $uplifters_site_builder_blocks_newsletter_signup_privacy ) : ?>
					<a href="<?php echo esc_url( $uplifters_site_builder_blocks_newsletter_signup_privacy ); ?>" target="_blank" rel="noopener"><?php esc_html_e( 'Privacy policy', 'uplifters-site-builder-blocks' ); ?></a>
				<?php endif; ?>
			</span>
		</label>

		<p id="<?php echo esc_attr( $uplifters_site_builder_blocks_newsletter_signup_id( 'message' ) ); ?>" class="<?php echo esc_attr( 'uplifters-site-builder-blocks-newsletter-signup__message' . ( '' !== $uplifters_site_builder_blocks_newsletter_signup_message ? ( $uplifters_site_builder_blocks_newsletter_signup_ok ? ' is-success' : ' is-error' ) : '' ) ); ?>" role="status" aria-live="polite"><?php echo esc_html( $uplifters_site_builder_blocks_newsletter_signup_message ); ?></p>
	</form>
</div>
