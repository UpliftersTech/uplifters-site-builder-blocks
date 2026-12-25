<?php
/**
 * Server-side render callback for the Contact Form block.
 *
 * Name, email, phone (if set) and message fields, an optional consent box
 * with a link to the privacy policy, and a button. The form's settings
 * travel in a signed token (FormMessages::token()), so a visitor cannot
 * change them, and a honeypot field, hidden from people and screen readers,
 * catches bots. Where messages are emailed is never in the page: FormMessages
 * looks it up when one is sent.
 *
 * view.js sends the form to uplifters-site-builder-blocks/v1/form-message
 * and says the answer in the form's live region. Without JavaScript the form
 * posts to admin-post.php and comes back to this page with the answer, which
 * this file prints. The browser's own checks keep required fields from
 * being sent empty.
 *
 * Everything runs inside one function, so nothing here is left global.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Saved block content.
 * @var WP_Block $block      Block instance.
 *
 * @package UpliftersSiteBuilderBlocks
 */

use UpliftersSiteBuilderBlocks\Modules\SiteBuilder\FormMessages;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

( static function ( array $attributes, $block ): void {
	$prefix = 'uplifters-site-builder-blocks-contact-form';

	$text = static function ( string $name, string $fallback ) use ( $attributes ): string {
		$value = trim( (string) ( $attributes[ $name ] ?? '' ) );

		return '' !== $value ? $value : $fallback;
	};

	$show_phone     = ! isset( $attributes['showPhone'] ) || (bool) $attributes['showPhone'];
	$require_phone  = $show_phone && ! empty( $attributes['requirePhone'] );
	$labels         = ! isset( $attributes['showLabels'] ) || (bool) $attributes['showLabels'];
	$show_consent   = ! empty( $attributes['showConsent'] );
	$consent_text   = $text( 'consentText', __( 'I agree that my details are kept to answer my message.', 'uplifters-site-builder-blocks' ) );
	$privacy        = $show_consent && ( ! isset( $attributes['showPrivacyLink'] ) || $attributes['showPrivacyLink'] ) ? get_privacy_policy_url() : '';
	$rows           = max( 2, min( 16, (int) ( $attributes['messageRows'] ?? 5 ) ) );
	$button         = $text( 'buttonLabel', __( 'Send message', 'uplifters-site-builder-blocks' ) );
	$page_title     = get_the_title();
	$form_name      = $text( 'formName', '' !== $page_title ? $page_title : __( 'Contact form', 'uplifters-site-builder-blocks' ) );
	$placeholders   = array(
		'name'    => $text( 'namePlaceholder', __( 'Your name', 'uplifters-site-builder-blocks' ) ),
		'email'   => $text( 'emailPlaceholder', __( 'you@example.com', 'uplifters-site-builder-blocks' ) ),
		'phone'   => $text( 'phonePlaceholder', '+1 202 555 0143' ),
		'message' => $text( 'messagePlaceholder', __( 'How can we help?', 'uplifters-site-builder-blocks' ) ),
	);
	$success_custom = trim( (string) ( $attributes['successMessage'] ?? '' ) );

	$token = FormMessages::token(
		array(
			'form'          => $form_name,
			'phone'         => $show_phone,
			'phoneRequired' => $require_phone,
			/* translators: %s: privacy policy address. */
			'consent'       => $show_consent ? $consent_text . ( '' !== $privacy ? ' ' . sprintf( __( '(Privacy policy: %s)', 'uplifters-site-builder-blocks' ), $privacy ) : '' ) : '',
			'success'       => $success_custom,
		)
	);

	/*
	 * Responsive values: a device with no stored value takes the one above it.
	 */
	$raw = static function ( string $name, string $device ) use ( $attributes ) {
		$value = $attributes[ $name ] ?? null;

		if ( is_array( $value ) ) {
			$devices = array( 'desktop', 'tablet', 'mobile' );
			$found   = null;

			foreach ( array_slice( $devices, 0, (int) array_search( $device, $devices, true ) + 1 ) as $step ) {
				if ( isset( $value[ $step ] ) && '' !== $value[ $step ] ) {
					$found = $value[ $step ];
				}
			}

			return $found;
		}

		return $value;
	};
	$color = static function ( $value, string $fallback ): string {
		$value = trim( (string) $value );

		return preg_match( '/^(#[0-9a-fA-F]{3,8}|rgba?\([0-9.,\s%]+\)|var\(--[a-zA-Z0-9-]+\))$/', $value ) ? $value : $fallback;
	};
	$number = static function ( $value, int $fallback, int $min, int $max ): int {
		return is_numeric( $value ) ? max( $min, min( $max, (int) round( (float) $value ) ) ) : $fallback;
	};
	$choice = static function ( $value, array $allowed, string $fallback ): string {
		return in_array( (string) $value, $allowed, true ) ? (string) $value : $fallback;
	};

	$values = array();

	foreach ( array( 'desktop', 'tablet', 'mobile' ) as $device ) {
		$font            = (string) ( $raw( 'fontFamily', $device ) ?? 'inherit' );
		$values[ $device ] = array(
			'columns'       => $number( $raw( 'columns', $device ), 'mobile' === $device ? 1 : 2, 1, 3 ),
			'align'         => $choice( $raw( 'alignment', $device ), array( 'left', 'center', 'right' ), 'left' ),
			'max_width'     => $number( $raw( 'maxWidth', $device ), 720, 280, 1600 ),
			'gap'           => $number( $raw( 'gap', $device ), 16, 0, 48 ),
			'button_width'  => $choice( $raw( 'buttonWidth', $device ), array( 'auto', 'full' ), 'auto' ),
			'height'        => $number( $raw( 'fieldHeight', $device ), 48, 32, 80 ),
			'field_bg'      => $color( $raw( 'fieldBgColor', $device ), '#ffffff' ),
			'field_text'    => $color( $raw( 'fieldTextColor', $device ), '#111827' ),
			'field_border'  => $color( $raw( 'fieldBorderColor', $device ), '#d1d5db' ),
			'border_width'  => $number( $raw( 'fieldBorderWidth', $device ), 1, 0, 6 ),
			'focus'         => $color( $raw( 'fieldFocusColor', $device ), '#2563eb' ),
			'radius'        => $number( $raw( 'radius', $device ), 8, 0, 40 ),
			'label'         => $color( $raw( 'labelColor', $device ), '' ),
			'button_bg'     => $color( $raw( 'buttonBgColor', $device ), '#2563eb' ),
			'button_text'   => $color( $raw( 'buttonTextColor', $device ), '#ffffff' ),
			'button_hover'  => $color( $raw( 'buttonHoverBgColor', $device ), '#1d4ed8' ),
			'button_weight' => $choice( $raw( 'buttonFontWeight', $device ), array( '400', '500', '600', '700' ), '600' ),
			'success'       => $color( $raw( 'successColor', $device ), '#16a34a' ),
			'error'         => $color( $raw( 'errorColor', $device ), '#dc2626' ),
			'font'          => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack( $font ) ?: 'inherit',
			'font_size'     => $number( $raw( 'fontSize', $device ), 15, 10, 30 ),
			'label_size'    => $number( $raw( 'labelFontSize', $device ), 14, 10, 28 ),
			'small_size'    => $number( $raw( 'smallFontSize', $device ), 13, 10, 24 ),
		);
	}

	$id      = wp_unique_id( $prefix . '-' );
	$s       = '#' . $id;
	$p       = $s . ' .' . $prefix . '__';
	$margins = array(
		'left'   => 'margin-left:0;margin-right:auto;',
		'center' => 'margin-left:auto;margin-right:auto;',
		'right'  => 'margin-left:auto;margin-right:0;',
	);

	$css  = $s . '{box-sizing:border-box;width:100%;}';
	$css .= $p . 'form{display:grid;margin:0;}';
	$css .= $p . 'field{display:flex;flex-direction:column;gap:6px;min-width:0;}';
	$css .= $p . 'field.is-message,' . $p . 'consent,' . $p . 'actions,' . $p . 'message{grid-column:1/-1;}';
	$css .= $p . 'label{font-weight:600;line-height:1.3;}';
	$css .= $p . 'label small{font-weight:400;opacity:.7;}';
	$css .= $p . 'label.is-hidden{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;}';
	$css .= $p . 'input,' . $p . 'textarea{box-sizing:border-box;width:100%;margin:0;padding:0 14px;border-style:solid;font:inherit;line-height:1.4;outline:none;transition:border-color .15s ease,box-shadow .15s ease;}';
	$css .= $p . 'textarea{padding-top:12px;padding-bottom:12px;resize:vertical;height:auto;}';
	$css .= $p . 'actions{display:flex;}';
	$css .= $p . 'button{box-sizing:border-box;margin:0;padding:0 26px;border:0;font:inherit;line-height:1.2;cursor:pointer;transition:background-color .15s ease,transform .15s ease;}';
	$css .= $p . 'button:active{transform:translateY(1px);}';
	$css .= $p . 'button[disabled]{opacity:.65;cursor:progress;}';
	$css .= $p . 'consent{display:flex;align-items:flex-start;gap:8px;line-height:1.45;cursor:pointer;}';
	$css .= $p . 'consent input{flex:none;width:16px;height:16px;margin:2px 0 0;padding:0;}';
	$css .= $p . 'consent a{color:inherit;text-decoration:underline;}';
	$css .= $p . 'hp{position:absolute !important;left:-9999px !important;width:1px;height:1px;overflow:hidden;}';
	$css .= $p . 'message{margin:0;font-weight:600;}';
	$css .= $p . 'message:empty{display:none;}';

	foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $device => $media ) {
		$v = $values[ $device ];

		$css .= $media;
		$css .= $s . '{max-width:' . $v['max_width'] . 'px;' . $margins[ $v['align'] ] . 'font-family:' . $v['font'] . ';font-size:' . $v['font_size'] . 'px;}';
		$css .= $p . 'form{grid-template-columns:repeat(' . $v['columns'] . ',minmax(0,1fr));gap:' . $v['gap'] . 'px;}';
		// Two across: name and email side by side, the phone on its own row.
		$css .= $p . 'field.is-phone{grid-column:' . ( 2 === $v['columns'] ? '1/-1' : 'auto' ) . ';}';
		$css .= $p . 'label{font-size:' . $v['label_size'] . 'px;' . ( '' !== $v['label'] ? 'color:' . $v['label'] . ';' : '' ) . '}';
		$css .= $p . 'input,' . $p . 'textarea{border-width:' . $v['border_width'] . 'px;border-color:' . $v['field_border'] . ';border-radius:' . $v['radius'] . 'px;background-color:' . $v['field_bg'] . ';color:' . $v['field_text'] . ';}';
		$css .= $p . 'input{height:' . $v['height'] . 'px;}';
		$css .= $p . 'input:focus-visible,' . $p . 'textarea:focus-visible{border-color:' . $v['focus'] . ';box-shadow:0 0 0 1px ' . $v['focus'] . ';}';
		$css .= $p . 'button{height:' . $v['height'] . 'px;border-radius:' . $v['radius'] . 'px;background-color:' . $v['button_bg'] . ';color:' . $v['button_text'] . ';font-weight:' . $v['button_weight'] . ';width:' . ( 'full' === $v['button_width'] ? '100%' : 'auto' ) . ';}';
		$css .= $p . 'actions{justify-content:' . array( 'left' => 'flex-start', 'center' => 'center', 'right' => 'flex-end' )[ $v['align'] ] . ';}';
		$css .= $p . 'button:hover{background-color:' . $v['button_hover'] . ';}';
		$css .= $p . 'button:focus-visible{outline:2px solid ' . $v['focus'] . ';outline-offset:2px;}';
		$css .= $p . 'consent,' . $p . 'message{font-size:' . $v['small_size'] . 'px;}';
		$css .= $p . 'consent input{accent-color:' . $v['focus'] . ';}';
		$css .= $p . 'message.is-success{color:' . $v['success'] . ';}';
		$css .= $p . 'message.is-error{color:' . $v['error'] . ';}';
		$css .= '' !== $media ? '}' : '';
	}

	\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $css );

	/*
	 * The answer of a message sent while JavaScript was off, for this form.
	 */
	// phpcs:disable WordPress.Security.NonceVerification.Recommended -- Shows a message only.
	$code = isset( $_GET[ FormMessages::RESULT_ARG ], $_GET[ FormMessages::FORM_ARG ] )
		&& sanitize_key( wp_unslash( $_GET[ FormMessages::FORM_ARG ] ) ) === $id
		? sanitize_key( wp_unslash( $_GET[ FormMessages::RESULT_ARG ] ) )
		: '';
	// phpcs:enable

	$messages = FormMessages::messages();
	$answer   = 'sent' === $code && '' !== $success_custom ? $success_custom : ( $messages[ $code ] ?? '' );
	$ok       = 'sent' === $code;

	$source = isset( $_SERVER['HTTP_HOST'], $_SERVER['REQUEST_URI'] )
		? set_url_scheme( 'http://' . sanitize_text_field( wp_unslash( $_SERVER['HTTP_HOST'] ) ) . esc_url_raw( wp_unslash( $_SERVER['REQUEST_URI'] ) ) )
		: home_url( '/' );

	$wrapper = get_block_wrapper_attributes(
		array_filter(
			array(
				'id'                  => $id,
				'class'               => $prefix,
				'data-endpoint'       => esc_url_raw( rest_url( 'uplifters-site-builder-blocks/v1/form-message' ) ),
				// Only a logged-in visitor's request needs the REST nonce, and
				// leaving it out for guests keeps cached pages working.
				'data-nonce'          => is_user_logged_in() ? wp_create_nonce( 'wp_rest' ) : '',
				'data-messages'       => wp_json_encode( array( 'error' => $messages['error'] ) ),
				'data-wp-interactive' => 'uplifters-site-builder-blocks/contact-form',
				'data-wp-init'        => 'callbacks.start',
			)
		)
	);

	$field_id = static fn( string $part ): string => $id . '-' . $part;
	$label    = static function ( string $for, string $words, bool $optional = false ) use ( $labels, $field_id, $prefix ): string {
		return sprintf(
			'<label class="%1$s__label%2$s" for="%3$s">%4$s%5$s</label>',
			esc_attr( $prefix ),
			$labels ? '' : ' is-hidden',
			esc_attr( $field_id( $for ) ),
			esc_html( $words ),
			$optional ? ' <small>' . esc_html__( '(optional)', 'uplifters-site-builder-blocks' ) . '</small>' : ''
		);
	};
	$describe = esc_attr( $field_id( 'message-answer' ) );
	?>
	<div
		<?php
		// get_block_wrapper_attributes() already escapes every value with
		// esc_attr() before returning. wp_kses() with an empty allowlist
		// leaves that string unchanged and satisfies static analysis.
		echo wp_kses( $wrapper, array() );
		?>
	>
		<form class="<?php echo esc_attr( $prefix ); ?>__form" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" method="post">
			<input type="hidden" name="action" value="<?php echo esc_attr( FormMessages::SEND_ACTION ); ?>">
			<input type="hidden" name="token" value="<?php echo esc_attr( $token ); ?>">
			<input type="hidden" name="form" value="<?php echo esc_attr( $id ); ?>">
			<input type="hidden" name="source" value="<?php echo esc_url( $source ); ?>">

			<div class="<?php echo esc_attr( $prefix ); ?>__field is-name">
				<?php echo $label( 'name', __( 'Name', 'uplifters-site-builder-blocks' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped in $label. ?>
				<input class="<?php echo esc_attr( $prefix ); ?>__input" id="<?php echo esc_attr( $field_id( 'name' ) ); ?>" type="text" name="name" autocomplete="name" required maxlength="191" placeholder="<?php echo esc_attr( $placeholders['name'] ); ?>">
			</div>
			<div class="<?php echo esc_attr( $prefix ); ?>__field is-email">
				<?php echo $label( 'email', __( 'Email', 'uplifters-site-builder-blocks' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped in $label. ?>
				<input class="<?php echo esc_attr( $prefix ); ?>__input" id="<?php echo esc_attr( $field_id( 'email' ) ); ?>" type="email" name="email" autocomplete="email" required maxlength="191" placeholder="<?php echo esc_attr( $placeholders['email'] ); ?>">
			</div>
			<?php if ( $show_phone ) : ?>
				<div class="<?php echo esc_attr( $prefix ); ?>__field is-phone">
					<?php echo $label( 'phone', __( 'Phone', 'uplifters-site-builder-blocks' ), ! $require_phone ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped in $label. ?>
					<input class="<?php echo esc_attr( $prefix ); ?>__input" id="<?php echo esc_attr( $field_id( 'phone' ) ); ?>" type="tel" name="phone" autocomplete="tel" maxlength="40"<?php echo $require_phone ? ' required' : ''; ?> placeholder="<?php echo esc_attr( $placeholders['phone'] ); ?>">
				</div>
			<?php endif; ?>
			<div class="<?php echo esc_attr( $prefix ); ?>__field is-message">
				<?php echo $label( 'message', __( 'Message', 'uplifters-site-builder-blocks' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped in $label. ?>
				<textarea class="<?php echo esc_attr( $prefix ); ?>__textarea" id="<?php echo esc_attr( $field_id( 'message' ) ); ?>" name="message" rows="<?php echo esc_attr( (string) $rows ); ?>" required maxlength="5000" placeholder="<?php echo esc_attr( $placeholders['message'] ); ?>" aria-describedby="<?php echo $describe; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped above. ?>"></textarea>
			</div>

			<div class="<?php echo esc_attr( $prefix ); ?>__hp" aria-hidden="true">
				<label for="<?php echo esc_attr( $field_id( 'hp' ) ); ?>"><?php esc_html_e( 'Leave this field empty', 'uplifters-site-builder-blocks' ); ?></label>
				<input id="<?php echo esc_attr( $field_id( 'hp' ) ); ?>" type="text" name="<?php echo esc_attr( FormMessages::HONEYPOT ); ?>" value="" tabindex="-1" autocomplete="off">
			</div>

			<?php if ( $show_consent ) : ?>
				<label class="<?php echo esc_attr( $prefix ); ?>__consent">
					<input type="checkbox" name="consent" value="1" required>
					<span>
						<?php echo esc_html( $consent_text ); ?>
						<?php if ( '' !== $privacy ) : ?>
							<a href="<?php echo esc_url( $privacy ); ?>" target="_blank" rel="noopener"><?php esc_html_e( 'Privacy policy', 'uplifters-site-builder-blocks' ); ?></a>
						<?php endif; ?>
					</span>
				</label>
			<?php endif; ?>

			<div class="<?php echo esc_attr( $prefix ); ?>__actions">
				<button class="<?php echo esc_attr( $prefix ); ?>__button" type="submit"><?php echo esc_html( $button ); ?></button>
			</div>

			<p id="<?php echo $describe; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped above. ?>" class="<?php echo esc_attr( $prefix . '__message' . ( '' !== $answer ? ( $ok ? ' is-success' : ' is-error' ) : '' ) ); ?>" role="status" aria-live="polite"><?php echo esc_html( $answer ); ?></p>
		</form>
	</div>
	<?php
} )( (array) $attributes, $block );
