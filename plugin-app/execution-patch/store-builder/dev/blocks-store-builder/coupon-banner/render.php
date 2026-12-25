<?php
/**
 * Server-side render callback for the Coupon Banner block.
 *
 * A coupon code with what it gives, a short description, its expiry date and
 * a button that copies the code (view.js). The coupon is checked here, on
 * every render (CartCoupons::usable()): the banner shows nothing once the
 * coupon is gone, expired or used up, so it never offers a code that fails
 * at checkout. Without JavaScript the code can still be selected and copied
 * by hand; the button appears once the script can do it.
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

if ( ! function_exists( 'wc_coupons_enabled' ) ) {
	return;
}

$uplifters_site_builder_blocks_coupon_banner_util    = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_coupon_banner_coupons = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\CartEnhance\CartCoupons::class;
$uplifters_site_builder_blocks_coupon_banner_prefix  = 'uplifters-site-builder-blocks-coupon-banner';

$uplifters_site_builder_blocks_coupon_banner_coupon = $uplifters_site_builder_blocks_coupon_banner_coupons::usable( (string) ( $attributes['couponCode'] ?? '' ) );

if ( ! $uplifters_site_builder_blocks_coupon_banner_coupon ) {
	return;
}

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_coupon_banner_args = (array) apply_filters(
	'uplifters_site_builder_blocks_coupon_banner_render_args',
	array(
		'code'         => $uplifters_site_builder_blocks_coupon_banner_coupon->get_code(),
		'title'        => '' !== trim( (string) ( $attributes['title'] ?? '' ) ) ? trim( (string) $attributes['title'] ) : $uplifters_site_builder_blocks_coupon_banner_coupons::title( $uplifters_site_builder_blocks_coupon_banner_coupon ),
		'description'  => ( ! isset( $attributes['showDescription'] ) || $attributes['showDescription'] )
			? ( '' !== trim( (string) ( $attributes['description'] ?? '' ) ) ? trim( (string) $attributes['description'] ) : $uplifters_site_builder_blocks_coupon_banner_coupons::description( $uplifters_site_builder_blocks_coupon_banner_coupon ) )
			: '',
		'expiry'       => ( ! isset( $attributes['showExpiry'] ) || $attributes['showExpiry'] ) ? $uplifters_site_builder_blocks_coupon_banner_coupons::expiry( $uplifters_site_builder_blocks_coupon_banner_coupon ) : '',
		'copy_text'    => '' !== trim( (string) ( $attributes['copyText'] ?? '' ) ) ? trim( (string) $attributes['copyText'] ) : __( 'Copy code', 'uplifters-site-builder-blocks' ),
		'layout'       => $uplifters_site_builder_blocks_coupon_banner_util::choice( $attributes['layout'] ?? 'ticket', array( 'ticket', 'inline' ), 'ticket' ),
		'border_style' => $uplifters_site_builder_blocks_coupon_banner_util::choice( $attributes['borderStyle'] ?? 'dashed', array( 'dashed', 'solid', 'none' ), 'dashed' ),
		'button_style' => $uplifters_site_builder_blocks_coupon_banner_util::choice( $attributes['buttonStyle'] ?? 'filled', array( 'filled', 'outline' ), 'filled' ),
	),
	$attributes,
	$block
);

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_coupon_banner_values   = array();
$uplifters_site_builder_blocks_coupon_banner_previous = array(
	'align'        => 'center',
	'bg'           => '#fff7ed',
	'border'       => '#fb923c',
	'text'         => '#111827',
	'muted'        => '#6b7280',
	'code'         => '#c2410c',
	'code_bg'      => '#ffffff',
	'button_bg'    => '#ea580c',
	'button_text'  => '#ffffff',
	'radius'       => 14,
	'padding'      => 28,
	'title_size'   => 22,
	'title_weight' => '700',
	'text_size'    => 15,
	'code_size'    => 22,
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_coupon_banner_device ) {
	$uplifters_site_builder_blocks_coupon_banner_fallback = $uplifters_site_builder_blocks_coupon_banner_previous;

	$uplifters_site_builder_blocks_coupon_banner_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_coupon_banner_util, $uplifters_site_builder_blocks_coupon_banner_device, $uplifters_site_builder_blocks_coupon_banner_fallback ) {
		return $uplifters_site_builder_blocks_coupon_banner_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_coupon_banner_device, $uplifters_site_builder_blocks_coupon_banner_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_coupon_banner_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_coupon_banner_util, $uplifters_site_builder_blocks_coupon_banner_get, $uplifters_site_builder_blocks_coupon_banner_fallback ): string {
		return $uplifters_site_builder_blocks_coupon_banner_util::color( $uplifters_site_builder_blocks_coupon_banner_get( $attribute_name, $key ), $uplifters_site_builder_blocks_coupon_banner_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_coupon_banner_values[ $uplifters_site_builder_blocks_coupon_banner_device ] = array(
		'align'        => $uplifters_site_builder_blocks_coupon_banner_util::choice( $uplifters_site_builder_blocks_coupon_banner_get( 'textAlign', 'align' ), array_keys( $uplifters_site_builder_blocks_coupon_banner_util::JUSTIFY ), $uplifters_site_builder_blocks_coupon_banner_fallback['align'] ),
		'bg'           => $uplifters_site_builder_blocks_coupon_banner_color( 'bgColor', 'bg' ),
		'border'       => $uplifters_site_builder_blocks_coupon_banner_color( 'borderColor', 'border' ),
		'text'         => $uplifters_site_builder_blocks_coupon_banner_color( 'textColor', 'text' ),
		'muted'        => $uplifters_site_builder_blocks_coupon_banner_color( 'mutedColor', 'muted' ),
		'code'         => $uplifters_site_builder_blocks_coupon_banner_color( 'codeColor', 'code' ),
		'code_bg'      => $uplifters_site_builder_blocks_coupon_banner_color( 'codeBgColor', 'code_bg' ),
		'button_bg'    => $uplifters_site_builder_blocks_coupon_banner_color( 'buttonBgColor', 'button_bg' ),
		'button_text'  => $uplifters_site_builder_blocks_coupon_banner_color( 'buttonTextColor', 'button_text' ),
		'radius'       => $uplifters_site_builder_blocks_coupon_banner_util::number( $uplifters_site_builder_blocks_coupon_banner_get( 'radius', 'radius' ), $uplifters_site_builder_blocks_coupon_banner_fallback['radius'], 0, 60 ),
		'padding'      => $uplifters_site_builder_blocks_coupon_banner_util::number( $uplifters_site_builder_blocks_coupon_banner_get( 'padding', 'padding' ), $uplifters_site_builder_blocks_coupon_banner_fallback['padding'], 0, 80 ),
		'title_font'   => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_coupon_banner_util::responsive_value( $attributes, 'titleFontFamily', $uplifters_site_builder_blocks_coupon_banner_device, 'inherit' )
		) ?: 'inherit',
		'title_size'   => $uplifters_site_builder_blocks_coupon_banner_util::number( $uplifters_site_builder_blocks_coupon_banner_get( 'titleFontSize', 'title_size' ), $uplifters_site_builder_blocks_coupon_banner_fallback['title_size'], 12, 60 ),
		'title_weight' => $uplifters_site_builder_blocks_coupon_banner_util::choice( (string) $uplifters_site_builder_blocks_coupon_banner_get( 'titleFontWeight', 'title_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_coupon_banner_fallback['title_weight'] ),
		'text_size'    => $uplifters_site_builder_blocks_coupon_banner_util::number( $uplifters_site_builder_blocks_coupon_banner_get( 'textFontSize', 'text_size' ), $uplifters_site_builder_blocks_coupon_banner_fallback['text_size'], 10, 30 ),
		'code_size'    => $uplifters_site_builder_blocks_coupon_banner_util::number( $uplifters_site_builder_blocks_coupon_banner_get( 'codeFontSize', 'code_size' ), $uplifters_site_builder_blocks_coupon_banner_fallback['code_size'], 12, 48 ),
	);

	$uplifters_site_builder_blocks_coupon_banner_previous = $uplifters_site_builder_blocks_coupon_banner_values[ $uplifters_site_builder_blocks_coupon_banner_device ];
}

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_coupon_banner_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-coupon-banner-' );
$uplifters_site_builder_blocks_coupon_banner_s           = '#' . $uplifters_site_builder_blocks_coupon_banner_instance_id;
$uplifters_site_builder_blocks_coupon_banner_p           = $uplifters_site_builder_blocks_coupon_banner_s . ' .' . $uplifters_site_builder_blocks_coupon_banner_prefix . '__';
$uplifters_site_builder_blocks_coupon_banner_ticket      = 'ticket' === $uplifters_site_builder_blocks_coupon_banner_args['layout'];
$uplifters_site_builder_blocks_coupon_banner_border      = 'none' === $uplifters_site_builder_blocks_coupon_banner_args['border_style'] ? '0' : '2px ' . $uplifters_site_builder_blocks_coupon_banner_args['border_style'];

$uplifters_site_builder_blocks_coupon_banner_css  = $uplifters_site_builder_blocks_coupon_banner_s . ',' . $uplifters_site_builder_blocks_coupon_banner_s . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_coupon_banner_css .= $uplifters_site_builder_blocks_coupon_banner_s . '{position:relative;display:flex;flex-wrap:wrap;align-items:center;gap:16px 28px;border:' . $uplifters_site_builder_blocks_coupon_banner_border . ';border-color:inherit;}';
$uplifters_site_builder_blocks_coupon_banner_css .= $uplifters_site_builder_blocks_coupon_banner_p . 'body{display:flex;flex:1 1 260px;flex-direction:column;gap:6px;min-width:0;}';
$uplifters_site_builder_blocks_coupon_banner_css .= $uplifters_site_builder_blocks_coupon_banner_p . 'title,' . $uplifters_site_builder_blocks_coupon_banner_p . 'description,' . $uplifters_site_builder_blocks_coupon_banner_p . 'expiry{margin:0;line-height:1.4;}';
$uplifters_site_builder_blocks_coupon_banner_css .= $uplifters_site_builder_blocks_coupon_banner_p . 'expiry{font-size:13px;}';
$uplifters_site_builder_blocks_coupon_banner_css .= $uplifters_site_builder_blocks_coupon_banner_p . 'code-box{display:flex;flex-wrap:wrap;align-items:center;gap:10px;}';
$uplifters_site_builder_blocks_coupon_banner_css .= $uplifters_site_builder_blocks_coupon_banner_p . 'code{padding:8px 16px;border:2px dashed;border-radius:8px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-weight:700;letter-spacing:.08em;line-height:1.3;user-select:all;-webkit-user-select:all;}';
$uplifters_site_builder_blocks_coupon_banner_css .= $uplifters_site_builder_blocks_coupon_banner_p . 'copy{display:inline-flex;align-items:center;justify-content:center;min-height:44px;margin:0;padding:0 18px;border:2px solid transparent;border-radius:8px;font:inherit;font-size:15px;font-weight:700;line-height:1;cursor:pointer;transition:opacity .2s ease;}';
$uplifters_site_builder_blocks_coupon_banner_css .= $uplifters_site_builder_blocks_coupon_banner_p . 'copy:hover,' . $uplifters_site_builder_blocks_coupon_banner_p . 'copy:focus-visible{opacity:.9;}';
$uplifters_site_builder_blocks_coupon_banner_css .= $uplifters_site_builder_blocks_coupon_banner_p . 'copy[hidden]{display:none;}';
$uplifters_site_builder_blocks_coupon_banner_css .= $uplifters_site_builder_blocks_coupon_banner_p . 'status{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}';

if ( $uplifters_site_builder_blocks_coupon_banner_ticket ) {
	// Two halves with a perforated line between them; one above the other on phones.
	$uplifters_site_builder_blocks_coupon_banner_css .= $uplifters_site_builder_blocks_coupon_banner_s . '{flex-wrap:nowrap;gap:0;}';
	$uplifters_site_builder_blocks_coupon_banner_css .= $uplifters_site_builder_blocks_coupon_banner_p . 'code-box{position:relative;flex:none;flex-direction:column;align-self:stretch;justify-content:center;padding-inline-start:28px;margin-inline-start:28px;border-inline-start:2px dashed;border-color:inherit;}';
	$uplifters_site_builder_blocks_coupon_banner_css .= '@media(max-width:600px){' . $uplifters_site_builder_blocks_coupon_banner_s . '{flex-wrap:wrap;}' . $uplifters_site_builder_blocks_coupon_banner_p . 'code-box{flex:1 1 100%;padding:20px 0 0;margin:20px 0 0;border-inline-start:0;border-top:2px dashed;border-color:inherit;}}';
} else {
	$uplifters_site_builder_blocks_coupon_banner_css .= $uplifters_site_builder_blocks_coupon_banner_p . 'code-box{flex:none;}';
}

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_coupon_banner_device => $uplifters_site_builder_blocks_coupon_banner_media ) {
	$uplifters_site_builder_blocks_coupon_banner_v = $uplifters_site_builder_blocks_coupon_banner_values[ $uplifters_site_builder_blocks_coupon_banner_device ];
	$uplifters_site_builder_blocks_coupon_banner_j = $uplifters_site_builder_blocks_coupon_banner_util::JUSTIFY[ $uplifters_site_builder_blocks_coupon_banner_v['align'] ];

	$uplifters_site_builder_blocks_coupon_banner_css .= $uplifters_site_builder_blocks_coupon_banner_media;
	$uplifters_site_builder_blocks_coupon_banner_css .= $uplifters_site_builder_blocks_coupon_banner_s . '{padding:' . $uplifters_site_builder_blocks_coupon_banner_v['padding'] . 'px;border-radius:' . $uplifters_site_builder_blocks_coupon_banner_v['radius'] . 'px;background-color:' . $uplifters_site_builder_blocks_coupon_banner_v['bg'] . ';border-color:' . $uplifters_site_builder_blocks_coupon_banner_v['border'] . ';color:' . $uplifters_site_builder_blocks_coupon_banner_v['text'] . ';text-align:' . $uplifters_site_builder_blocks_coupon_banner_v['align'] . ';justify-content:' . $uplifters_site_builder_blocks_coupon_banner_j . ';}';
	$uplifters_site_builder_blocks_coupon_banner_css .= $uplifters_site_builder_blocks_coupon_banner_p . 'body{align-items:' . $uplifters_site_builder_blocks_coupon_banner_j . ';}';
	$uplifters_site_builder_blocks_coupon_banner_css .= $uplifters_site_builder_blocks_coupon_banner_p . 'code-box{justify-content:' . $uplifters_site_builder_blocks_coupon_banner_j . ';align-items:' . ( $uplifters_site_builder_blocks_coupon_banner_ticket ? 'center' : $uplifters_site_builder_blocks_coupon_banner_j ) . ';}';
	$uplifters_site_builder_blocks_coupon_banner_css .= $uplifters_site_builder_blocks_coupon_banner_p . 'title{font-family:' . $uplifters_site_builder_blocks_coupon_banner_v['title_font'] . ';font-size:' . $uplifters_site_builder_blocks_coupon_banner_v['title_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_coupon_banner_v['title_weight'] . ';}';
	$uplifters_site_builder_blocks_coupon_banner_css .= $uplifters_site_builder_blocks_coupon_banner_p . 'description{font-size:' . $uplifters_site_builder_blocks_coupon_banner_v['text_size'] . 'px;}';
	$uplifters_site_builder_blocks_coupon_banner_css .= $uplifters_site_builder_blocks_coupon_banner_p . 'expiry{color:' . $uplifters_site_builder_blocks_coupon_banner_v['muted'] . ';}';
	$uplifters_site_builder_blocks_coupon_banner_css .= $uplifters_site_builder_blocks_coupon_banner_p . 'code{font-size:' . $uplifters_site_builder_blocks_coupon_banner_v['code_size'] . 'px;color:' . $uplifters_site_builder_blocks_coupon_banner_v['code'] . ';border-color:' . $uplifters_site_builder_blocks_coupon_banner_v['code'] . ';background-color:' . $uplifters_site_builder_blocks_coupon_banner_v['code_bg'] . ';}';
	$uplifters_site_builder_blocks_coupon_banner_css .= 'outline' === $uplifters_site_builder_blocks_coupon_banner_args['button_style']
		? $uplifters_site_builder_blocks_coupon_banner_p . 'copy{background-color:transparent;border-color:' . $uplifters_site_builder_blocks_coupon_banner_v['button_bg'] . ';color:' . $uplifters_site_builder_blocks_coupon_banner_v['button_bg'] . ';}'
		: $uplifters_site_builder_blocks_coupon_banner_p . 'copy{background-color:' . $uplifters_site_builder_blocks_coupon_banner_v['button_bg'] . ';color:' . $uplifters_site_builder_blocks_coupon_banner_v['button_text'] . ';}';
	$uplifters_site_builder_blocks_coupon_banner_css .= '' !== $uplifters_site_builder_blocks_coupon_banner_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_coupon_banner_css );

$uplifters_site_builder_blocks_coupon_banner_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'                  => $uplifters_site_builder_blocks_coupon_banner_instance_id,
		'class'               => $uplifters_site_builder_blocks_coupon_banner_prefix . ' is-' . $uplifters_site_builder_blocks_coupon_banner_args['layout'],
		'data-wp-interactive' => 'uplifters-site-builder-blocks/coupon-banner',
		'data-wp-init'        => 'callbacks.start',
	)
);

$uplifters_site_builder_blocks_coupon_banner_code = strtoupper( (string) $uplifters_site_builder_blocks_coupon_banner_args['code'] );
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_coupon_banner_wrapper_attributes, array() );
	?>
>
	<div class="uplifters-site-builder-blocks-coupon-banner__body">
		<?php if ( '' !== $uplifters_site_builder_blocks_coupon_banner_args['title'] ) : ?>
			<p class="uplifters-site-builder-blocks-coupon-banner__title"><?php echo esc_html( $uplifters_site_builder_blocks_coupon_banner_args['title'] ); ?></p>
		<?php endif; ?>

		<?php if ( '' !== $uplifters_site_builder_blocks_coupon_banner_args['description'] ) : ?>
			<p class="uplifters-site-builder-blocks-coupon-banner__description"><?php echo esc_html( $uplifters_site_builder_blocks_coupon_banner_args['description'] ); ?></p>
		<?php endif; ?>

		<?php if ( '' !== $uplifters_site_builder_blocks_coupon_banner_args['expiry'] ) : ?>
			<p class="uplifters-site-builder-blocks-coupon-banner__expiry"><?php echo esc_html( $uplifters_site_builder_blocks_coupon_banner_args['expiry'] ); ?></p>
		<?php endif; ?>
	</div>

	<div class="uplifters-site-builder-blocks-coupon-banner__code-box">
		<span class="uplifters-site-builder-blocks-coupon-banner__code"><?php echo esc_html( $uplifters_site_builder_blocks_coupon_banner_code ); ?></span>

		<?php // Shown by view.js, which does the copying. ?>
		<button
			type="button"
			class="uplifters-site-builder-blocks-coupon-banner__copy"
			data-code="<?php echo esc_attr( $uplifters_site_builder_blocks_coupon_banner_code ); ?>"
			data-copied="<?php esc_attr_e( 'Copied!', 'uplifters-site-builder-blocks' ); ?>"
			data-failed="<?php esc_attr_e( 'Select the code to copy it.', 'uplifters-site-builder-blocks' ); ?>"
			aria-label="<?php echo esc_attr( sprintf( /* translators: 1: button text, 2: coupon code. */ __( '%1$s %2$s', 'uplifters-site-builder-blocks' ), $uplifters_site_builder_blocks_coupon_banner_args['copy_text'], $uplifters_site_builder_blocks_coupon_banner_code ) ); ?>"
			hidden
		><?php echo esc_html( $uplifters_site_builder_blocks_coupon_banner_args['copy_text'] ); ?></button>

		<span class="uplifters-site-builder-blocks-coupon-banner__status" aria-live="polite"></span>
	</div>
</div>
