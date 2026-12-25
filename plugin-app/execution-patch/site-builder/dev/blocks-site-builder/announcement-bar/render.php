<?php
/**
 * Server-side render for the Announcement Bar block.
 *
 * The schedule is checked here, against the site's own clock and time zone,
 * so a bar outside its window is never sent at all. view.js checks the end
 * again in the browser, so a page cached before the end still hides the bar
 * on time, and it remembers a visitor's dismissal.
 *
 * Every style value is responsive ({desktop, tablet, mobile}). The CSS is
 * generated per instance and attached to the block's style handle.
 *
 * @param array    $attributes Block attributes.
 * @param string   $content    Block default content.
 * @param WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! function_exists( 'uplifters_site_builder_blocks_announcement_bar_responsive_value' ) ) {
	function uplifters_site_builder_blocks_announcement_bar_responsive_value( array $attributes, string $key, string $device, $fallback = '' ) {
		if ( ! isset( $attributes[ $key ] ) ) {
			return $fallback;
		}

		$value = $attributes[ $key ];

		if ( ! is_array( $value ) ) {
			return '' !== $value && null !== $value ? $value : $fallback;
		}

		foreach ( array( $device, 'desktop', 'tablet', 'mobile' ) as $candidate ) {
			if ( isset( $value[ $candidate ] ) && '' !== $value[ $candidate ] && null !== $value[ $candidate ] ) {
				return $value[ $candidate ];
			}
		}

		return $fallback;
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_announcement_bar_clamp_number' ) ) {
	function uplifters_site_builder_blocks_announcement_bar_clamp_number( $value, float $min, float $max, float $fallback ): float {
		$number = is_numeric( $value ) ? (float) $value : $fallback;

		return max( $min, min( $max, $number ) );
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_announcement_bar_sanitize_color' ) ) {
	function uplifters_site_builder_blocks_announcement_bar_sanitize_color( $value, string $fallback ): string {
		$value = is_string( $value ) ? trim( $value ) : '';

		if ( preg_match( '/^#[a-fA-F0-9]{3,8}$/', $value ) || preg_match( '/^rgba?\([0-9.,\s%]+\)$/', $value ) ) {
			return $value;
		}

		return $fallback;
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_announcement_bar_sanitize_choice' ) ) {
	function uplifters_site_builder_blocks_announcement_bar_sanitize_choice( $value, array $allowed, string $fallback ): string {
		$value = (string) $value;

		return in_array( $value, $allowed, true ) ? $value : $fallback;
	}
}

$uplifters_site_builder_blocks_announcement_bar_message     = isset( $attributes['message'] ) ? trim( (string) $attributes['message'] ) : '';
$uplifters_site_builder_blocks_announcement_bar_button_text = isset( $attributes['buttonText'] ) ? trim( (string) $attributes['buttonText'] ) : '';
$uplifters_site_builder_blocks_announcement_bar_button_url  = isset( $attributes['buttonUrl'] ) ? trim( (string) $attributes['buttonUrl'] ) : '';
$uplifters_site_builder_blocks_announcement_bar_has_text    = '' !== trim( wp_strip_all_tags( $uplifters_site_builder_blocks_announcement_bar_message ) );
$uplifters_site_builder_blocks_announcement_bar_has_button  = '' !== $uplifters_site_builder_blocks_announcement_bar_button_text && '' !== $uplifters_site_builder_blocks_announcement_bar_button_url;

if ( ! $uplifters_site_builder_blocks_announcement_bar_has_text && ! $uplifters_site_builder_blocks_announcement_bar_has_button ) {
	return;
}

/*
 * Schedule. Start and end are stored in site time, as the date picker shows
 * them.
 */
$uplifters_site_builder_blocks_announcement_bar_now = current_datetime();
$uplifters_site_builder_blocks_announcement_bar_end = 0;

foreach ( array( 'startDate', 'endDate' ) as $uplifters_site_builder_blocks_announcement_bar_key ) {
	$uplifters_site_builder_blocks_announcement_bar_raw = isset( $attributes[ $uplifters_site_builder_blocks_announcement_bar_key ] ) ? trim( (string) $attributes[ $uplifters_site_builder_blocks_announcement_bar_key ] ) : '';

	if ( '' === $uplifters_site_builder_blocks_announcement_bar_raw ) {
		continue;
	}

	try {
		$uplifters_site_builder_blocks_announcement_bar_moment = new DateTimeImmutable( $uplifters_site_builder_blocks_announcement_bar_raw, wp_timezone() );
	} catch ( Exception $uplifters_site_builder_blocks_announcement_bar_error ) {
		continue;
	}

	if ( 'startDate' === $uplifters_site_builder_blocks_announcement_bar_key && $uplifters_site_builder_blocks_announcement_bar_now < $uplifters_site_builder_blocks_announcement_bar_moment ) {
		return;
	}

	if ( 'endDate' === $uplifters_site_builder_blocks_announcement_bar_key ) {
		if ( $uplifters_site_builder_blocks_announcement_bar_now > $uplifters_site_builder_blocks_announcement_bar_moment ) {
			return;
		}

		$uplifters_site_builder_blocks_announcement_bar_end = $uplifters_site_builder_blocks_announcement_bar_moment->getTimestamp();
	}
}

/*
 * Settings.
 */
$uplifters_site_builder_blocks_announcement_bar_dismissible = ! isset( $attributes['dismissible'] ) || ! empty( $attributes['dismissible'] );
$uplifters_site_builder_blocks_announcement_bar_days        = isset( $attributes['dismissDays'] ) ? max( 0, min( 365, (int) $attributes['dismissDays'] ) ) : 7;
$uplifters_site_builder_blocks_announcement_bar_new_tab     = ! empty( $attributes['opensInNewTab'] );
$uplifters_site_builder_blocks_announcement_bar_sticky      = ! empty( $attributes['sticky'] );

/*
 * Responsive values. A device with no stored value falls back to desktop.
 */
$uplifters_site_builder_blocks_announcement_bar_devices = array(
	'desktop' => array(
		'gap'          => 16,
		'padding_v'    => 10,
		'padding_h'    => 16,
		'font_size'    => 15,
		'button_size'  => 14,
		'button_pad_v' => 6,
		'button_pad_h' => 14,
		'close_size'   => 18,
	),
	'tablet'  => array(
		'gap'          => 12,
		'padding_v'    => 10,
		'padding_h'    => 16,
		'font_size'    => 14,
		'button_size'  => 13,
		'button_pad_v' => 6,
		'button_pad_h' => 12,
		'close_size'   => 18,
	),
	'mobile'  => array(
		'gap'          => 10,
		'padding_v'    => 8,
		'padding_h'    => 12,
		'font_size'    => 13,
		'button_size'  => 12,
		'button_pad_v' => 5,
		'button_pad_h' => 10,
		'close_size'   => 16,
	),
);

$uplifters_site_builder_blocks_announcement_bar_styles = array();

foreach ( $uplifters_site_builder_blocks_announcement_bar_devices as $uplifters_site_builder_blocks_announcement_bar_device => $uplifters_site_builder_blocks_announcement_bar_fallbacks ) {
	$uplifters_site_builder_blocks_announcement_bar_get = static function ( string $key, $fallback ) use ( $attributes, $uplifters_site_builder_blocks_announcement_bar_device ) {
		return uplifters_site_builder_blocks_announcement_bar_responsive_value( $attributes, $key, $uplifters_site_builder_blocks_announcement_bar_device, $fallback );
	};

	$uplifters_site_builder_blocks_announcement_bar_styles[ $uplifters_site_builder_blocks_announcement_bar_device ] = array(
		'direction'     => uplifters_site_builder_blocks_announcement_bar_sanitize_choice( $uplifters_site_builder_blocks_announcement_bar_get( 'direction', 'row' ), array( 'row', 'column' ), 'row' ),
		'align'         => uplifters_site_builder_blocks_announcement_bar_sanitize_choice( $uplifters_site_builder_blocks_announcement_bar_get( 'contentAlign', 'center' ), array( 'left', 'center', 'right' ), 'center' ),
		'gap'           => uplifters_site_builder_blocks_announcement_bar_clamp_number( $uplifters_site_builder_blocks_announcement_bar_get( 'gap', $uplifters_site_builder_blocks_announcement_bar_fallbacks['gap'] ), 0, 80, $uplifters_site_builder_blocks_announcement_bar_fallbacks['gap'] ),
		'padding_v'     => uplifters_site_builder_blocks_announcement_bar_clamp_number( $uplifters_site_builder_blocks_announcement_bar_get( 'paddingVertical', $uplifters_site_builder_blocks_announcement_bar_fallbacks['padding_v'] ), 0, 80, $uplifters_site_builder_blocks_announcement_bar_fallbacks['padding_v'] ),
		'padding_h'     => uplifters_site_builder_blocks_announcement_bar_clamp_number( $uplifters_site_builder_blocks_announcement_bar_get( 'paddingHorizontal', $uplifters_site_builder_blocks_announcement_bar_fallbacks['padding_h'] ), 0, 120, $uplifters_site_builder_blocks_announcement_bar_fallbacks['padding_h'] ),
		'font_family'   => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack( $uplifters_site_builder_blocks_announcement_bar_get( 'fontFamily', 'inherit' ) ),
		'font_size'     => uplifters_site_builder_blocks_announcement_bar_clamp_number( $uplifters_site_builder_blocks_announcement_bar_get( 'fontSize', $uplifters_site_builder_blocks_announcement_bar_fallbacks['font_size'] ), 10, 40, $uplifters_site_builder_blocks_announcement_bar_fallbacks['font_size'] ),
		'font_weight'   => uplifters_site_builder_blocks_announcement_bar_sanitize_choice( $uplifters_site_builder_blocks_announcement_bar_get( 'fontWeight', '500' ), array( '300', '400', '500', '600', '700', '800' ), '500' ),
		'line_height'   => uplifters_site_builder_blocks_announcement_bar_clamp_number( $uplifters_site_builder_blocks_announcement_bar_get( 'lineHeight', 1.5 ), 1, 2.5, 1.5 ),
		'background'    => uplifters_site_builder_blocks_announcement_bar_sanitize_color( $uplifters_site_builder_blocks_announcement_bar_get( 'backgroundColor', '#1e1e1e' ), '#1e1e1e' ),
		'text'          => uplifters_site_builder_blocks_announcement_bar_sanitize_color( $uplifters_site_builder_blocks_announcement_bar_get( 'textColor', '#ffffff' ), '#ffffff' ),
		'link'          => uplifters_site_builder_blocks_announcement_bar_sanitize_color( $uplifters_site_builder_blocks_announcement_bar_get( 'linkColor', '#ffffff' ), '#ffffff' ),
		'button_size'   => uplifters_site_builder_blocks_announcement_bar_clamp_number( $uplifters_site_builder_blocks_announcement_bar_get( 'buttonFontSize', $uplifters_site_builder_blocks_announcement_bar_fallbacks['button_size'] ), 10, 32, $uplifters_site_builder_blocks_announcement_bar_fallbacks['button_size'] ),
		'button_radius' => uplifters_site_builder_blocks_announcement_bar_clamp_number( $uplifters_site_builder_blocks_announcement_bar_get( 'buttonRadius', 6 ), 0, 999, 6 ),
		'button_pad_v'  => uplifters_site_builder_blocks_announcement_bar_clamp_number( $uplifters_site_builder_blocks_announcement_bar_get( 'buttonPaddingVertical', $uplifters_site_builder_blocks_announcement_bar_fallbacks['button_pad_v'] ), 0, 40, $uplifters_site_builder_blocks_announcement_bar_fallbacks['button_pad_v'] ),
		'button_pad_h'  => uplifters_site_builder_blocks_announcement_bar_clamp_number( $uplifters_site_builder_blocks_announcement_bar_get( 'buttonPaddingHorizontal', $uplifters_site_builder_blocks_announcement_bar_fallbacks['button_pad_h'] ), 0, 60, $uplifters_site_builder_blocks_announcement_bar_fallbacks['button_pad_h'] ),
		'button_bg'     => uplifters_site_builder_blocks_announcement_bar_sanitize_color( $uplifters_site_builder_blocks_announcement_bar_get( 'buttonBgColor', '#ffffff' ), '#ffffff' ),
		'button_text'   => uplifters_site_builder_blocks_announcement_bar_sanitize_color( $uplifters_site_builder_blocks_announcement_bar_get( 'buttonTextColor', '#1e1e1e' ), '#1e1e1e' ),
		'close_size'    => uplifters_site_builder_blocks_announcement_bar_clamp_number( $uplifters_site_builder_blocks_announcement_bar_get( 'closeSize', $uplifters_site_builder_blocks_announcement_bar_fallbacks['close_size'] ), 10, 40, $uplifters_site_builder_blocks_announcement_bar_fallbacks['close_size'] ),
		'close_color'   => uplifters_site_builder_blocks_announcement_bar_sanitize_color( $uplifters_site_builder_blocks_announcement_bar_get( 'closeColor', '#ffffff' ), '#ffffff' ),
		'border_width'  => uplifters_site_builder_blocks_announcement_bar_clamp_number( $uplifters_site_builder_blocks_announcement_bar_get( 'borderWidth', 0 ), 0, 20, 0 ),
		'border_color'  => uplifters_site_builder_blocks_announcement_bar_sanitize_color( $uplifters_site_builder_blocks_announcement_bar_get( 'borderColor', '#000000' ), '#000000' ),
		'border_radius' => uplifters_site_builder_blocks_announcement_bar_clamp_number( $uplifters_site_builder_blocks_announcement_bar_get( 'borderRadius', 0 ), 0, 999, 0 ),
	);
}

/*
 * CSS, per instance.
 */
$uplifters_site_builder_blocks_announcement_bar_unique = wp_unique_id( 'uplifters-site-builder-blocks-announcement-bar-' );
$uplifters_site_builder_blocks_announcement_bar_s      = '.' . $uplifters_site_builder_blocks_announcement_bar_unique;
$uplifters_site_builder_blocks_announcement_bar_p      = $uplifters_site_builder_blocks_announcement_bar_s . ' .uplifters-site-builder-blocks-announcement-bar__';
$uplifters_site_builder_blocks_announcement_bar_justify = array(
	'left'   => 'flex-start',
	'center' => 'center',
	'right'  => 'flex-end',
);

$uplifters_site_builder_blocks_announcement_bar_css  = $uplifters_site_builder_blocks_announcement_bar_s . ',' . $uplifters_site_builder_blocks_announcement_bar_s . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_announcement_bar_css .= $uplifters_site_builder_blocks_announcement_bar_s . '{position:relative;display:flex;align-items:center;gap:12px;border-style:solid;transition:opacity .25s ease,transform .25s ease;}';
$uplifters_site_builder_blocks_announcement_bar_css .= $uplifters_site_builder_blocks_announcement_bar_s . '[hidden]{display:none!important;}';
$uplifters_site_builder_blocks_announcement_bar_css .= $uplifters_site_builder_blocks_announcement_bar_s . '.is-closing{opacity:0;transform:translateY(-100%);}';

if ( $uplifters_site_builder_blocks_announcement_bar_sticky ) {
	$uplifters_site_builder_blocks_announcement_bar_css .= $uplifters_site_builder_blocks_announcement_bar_s . '{position:sticky;top:var(--wp-admin--admin-bar--height,0px);z-index:100;}';
}

$uplifters_site_builder_blocks_announcement_bar_css .= $uplifters_site_builder_blocks_announcement_bar_p . 'inner{display:flex;flex:1 1 auto;flex-wrap:wrap;align-items:center;min-width:0;}';
$uplifters_site_builder_blocks_announcement_bar_css .= $uplifters_site_builder_blocks_announcement_bar_p . 'message{margin:0;min-width:0;overflow-wrap:anywhere;}';
$uplifters_site_builder_blocks_announcement_bar_css .= $uplifters_site_builder_blocks_announcement_bar_p . 'button{display:inline-block;flex:0 0 auto;border:0;line-height:1.3;font-weight:600;text-decoration:none;white-space:nowrap;}';
$uplifters_site_builder_blocks_announcement_bar_css .= $uplifters_site_builder_blocks_announcement_bar_p . 'button:hover,' . $uplifters_site_builder_blocks_announcement_bar_p . 'button:focus-visible{opacity:.88;}';
$uplifters_site_builder_blocks_announcement_bar_css .= $uplifters_site_builder_blocks_announcement_bar_p . 'dismiss{display:inline-flex;flex:0 0 auto;align-items:center;justify-content:center;width:2em;height:2em;margin:0;padding:0;border:0;border-radius:50%;background:transparent;cursor:pointer;line-height:1;}';
$uplifters_site_builder_blocks_announcement_bar_css .= $uplifters_site_builder_blocks_announcement_bar_p . 'dismiss:hover{background:rgba(127,127,127,.2);}';
$uplifters_site_builder_blocks_announcement_bar_css .= $uplifters_site_builder_blocks_announcement_bar_p . 'dismiss:focus-visible{outline:2px solid currentColor;outline-offset:2px;}';
// The hidden attribute alone loses to a theme rule that sets display on
// buttons, and a visible button that does nothing is what it is there to avoid.
$uplifters_site_builder_blocks_announcement_bar_css .= $uplifters_site_builder_blocks_announcement_bar_p . 'dismiss[hidden]{display:none!important;}';
$uplifters_site_builder_blocks_announcement_bar_css .= $uplifters_site_builder_blocks_announcement_bar_p . 'dismiss svg{display:block;width:1em;height:1em;}';

foreach ( array(
	'desktop' => '',
	'tablet'  => '@media (max-width:1024px){',
	'mobile'  => '@media (max-width:767px){',
) as $uplifters_site_builder_blocks_announcement_bar_device => $uplifters_site_builder_blocks_announcement_bar_media ) {
	$uplifters_site_builder_blocks_announcement_bar_v       = $uplifters_site_builder_blocks_announcement_bar_styles[ $uplifters_site_builder_blocks_announcement_bar_device ];
	$uplifters_site_builder_blocks_announcement_bar_is_row  = 'row' === $uplifters_site_builder_blocks_announcement_bar_v['direction'];
	$uplifters_site_builder_blocks_announcement_bar_justify_v = $uplifters_site_builder_blocks_announcement_bar_justify[ $uplifters_site_builder_blocks_announcement_bar_v['align'] ];

	$uplifters_site_builder_blocks_announcement_bar_css .= $uplifters_site_builder_blocks_announcement_bar_media;

	$uplifters_site_builder_blocks_announcement_bar_css .= $uplifters_site_builder_blocks_announcement_bar_s . '{';
	$uplifters_site_builder_blocks_announcement_bar_css .= 'padding:' . $uplifters_site_builder_blocks_announcement_bar_v['padding_v'] . 'px ' . $uplifters_site_builder_blocks_announcement_bar_v['padding_h'] . 'px;';
	$uplifters_site_builder_blocks_announcement_bar_css .= 'background-color:' . $uplifters_site_builder_blocks_announcement_bar_v['background'] . ';';
	$uplifters_site_builder_blocks_announcement_bar_css .= 'color:' . $uplifters_site_builder_blocks_announcement_bar_v['text'] . ';';
	$uplifters_site_builder_blocks_announcement_bar_css .= '' !== $uplifters_site_builder_blocks_announcement_bar_v['font_family'] ? 'font-family:' . $uplifters_site_builder_blocks_announcement_bar_v['font_family'] . ';' : '';
	$uplifters_site_builder_blocks_announcement_bar_css .= 'font-size:' . $uplifters_site_builder_blocks_announcement_bar_v['font_size'] . 'px;';
	$uplifters_site_builder_blocks_announcement_bar_css .= 'font-weight:' . $uplifters_site_builder_blocks_announcement_bar_v['font_weight'] . ';';
	$uplifters_site_builder_blocks_announcement_bar_css .= 'line-height:' . $uplifters_site_builder_blocks_announcement_bar_v['line_height'] . ';';
	$uplifters_site_builder_blocks_announcement_bar_css .= 'border-width:' . $uplifters_site_builder_blocks_announcement_bar_v['border_width'] . 'px;';
	$uplifters_site_builder_blocks_announcement_bar_css .= 'border-color:' . $uplifters_site_builder_blocks_announcement_bar_v['border_color'] . ';';
	$uplifters_site_builder_blocks_announcement_bar_css .= 'border-radius:' . $uplifters_site_builder_blocks_announcement_bar_v['border_radius'] . 'px;';
	$uplifters_site_builder_blocks_announcement_bar_css .= '}';

	$uplifters_site_builder_blocks_announcement_bar_css .= $uplifters_site_builder_blocks_announcement_bar_p . 'inner{';
	$uplifters_site_builder_blocks_announcement_bar_css .= 'flex-direction:' . $uplifters_site_builder_blocks_announcement_bar_v['direction'] . ';';
	$uplifters_site_builder_blocks_announcement_bar_css .= 'gap:' . ( $uplifters_site_builder_blocks_announcement_bar_is_row ? round( $uplifters_site_builder_blocks_announcement_bar_v['gap'] / 2 ) . 'px ' : '' ) . $uplifters_site_builder_blocks_announcement_bar_v['gap'] . 'px;';
	$uplifters_site_builder_blocks_announcement_bar_css .= ( $uplifters_site_builder_blocks_announcement_bar_is_row ? 'justify-content:' : 'align-items:' ) . $uplifters_site_builder_blocks_announcement_bar_justify_v . ';';
	$uplifters_site_builder_blocks_announcement_bar_css .= $uplifters_site_builder_blocks_announcement_bar_is_row ? 'align-items:center;' : 'justify-content:center;';
	$uplifters_site_builder_blocks_announcement_bar_css .= 'text-align:' . $uplifters_site_builder_blocks_announcement_bar_v['align'] . ';';
	$uplifters_site_builder_blocks_announcement_bar_css .= '}';

	$uplifters_site_builder_blocks_announcement_bar_css .= $uplifters_site_builder_blocks_announcement_bar_p . 'message a{color:' . $uplifters_site_builder_blocks_announcement_bar_v['link'] . ';}';

	$uplifters_site_builder_blocks_announcement_bar_css .= $uplifters_site_builder_blocks_announcement_bar_p . 'button,' . $uplifters_site_builder_blocks_announcement_bar_p . 'button:hover,' . $uplifters_site_builder_blocks_announcement_bar_p . 'button:visited{';
	$uplifters_site_builder_blocks_announcement_bar_css .= 'padding:' . $uplifters_site_builder_blocks_announcement_bar_v['button_pad_v'] . 'px ' . $uplifters_site_builder_blocks_announcement_bar_v['button_pad_h'] . 'px;';
	$uplifters_site_builder_blocks_announcement_bar_css .= 'border-radius:' . $uplifters_site_builder_blocks_announcement_bar_v['button_radius'] . 'px;';
	$uplifters_site_builder_blocks_announcement_bar_css .= 'background-color:' . $uplifters_site_builder_blocks_announcement_bar_v['button_bg'] . ';';
	$uplifters_site_builder_blocks_announcement_bar_css .= 'color:' . $uplifters_site_builder_blocks_announcement_bar_v['button_text'] . ';';
	$uplifters_site_builder_blocks_announcement_bar_css .= 'font-size:' . $uplifters_site_builder_blocks_announcement_bar_v['button_size'] . 'px;';
	$uplifters_site_builder_blocks_announcement_bar_css .= '}';

	$uplifters_site_builder_blocks_announcement_bar_css .= $uplifters_site_builder_blocks_announcement_bar_p . 'dismiss{color:' . $uplifters_site_builder_blocks_announcement_bar_v['close_color'] . ';font-size:' . $uplifters_site_builder_blocks_announcement_bar_v['close_size'] . 'px;}';

	$uplifters_site_builder_blocks_announcement_bar_css .= '' !== $uplifters_site_builder_blocks_announcement_bar_media ? '}' : '';
}

$uplifters_site_builder_blocks_announcement_bar_css = wp_strip_all_tags( $uplifters_site_builder_blocks_announcement_bar_css );
\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_announcement_bar_css );

$uplifters_site_builder_blocks_announcement_bar_extra = array(
	'class'               => 'uplifters-site-builder-blocks-announcement-bar ' . $uplifters_site_builder_blocks_announcement_bar_unique,
	'data-wp-interactive' => 'uplifters-site-builder-blocks/announcement-bar',
	'data-wp-init'        => 'callbacks.start',
	'role'                => 'region',
	'aria-label'          => __( 'Announcement', 'uplifters-site-builder-blocks' ),
);

if ( $uplifters_site_builder_blocks_announcement_bar_end ) {
	$uplifters_site_builder_blocks_announcement_bar_extra['data-end'] = (string) $uplifters_site_builder_blocks_announcement_bar_end;
}

if ( $uplifters_site_builder_blocks_announcement_bar_dismissible ) {
	// Tied to the content, so editing the message shows the bar again to
	// everyone who dismissed the old one.
	$uplifters_site_builder_blocks_announcement_bar_extra['data-dismiss-key']  = 'uplifters-site-builder-blocks-announcement-' . substr( md5( $uplifters_site_builder_blocks_announcement_bar_message . '|' . $uplifters_site_builder_blocks_announcement_bar_button_text . '|' . $uplifters_site_builder_blocks_announcement_bar_button_url ), 0, 12 );
	$uplifters_site_builder_blocks_announcement_bar_extra['data-dismiss-days'] = (string) $uplifters_site_builder_blocks_announcement_bar_days;
}

$uplifters_site_builder_blocks_announcement_bar_wrapper_attributes = get_block_wrapper_attributes( $uplifters_site_builder_blocks_announcement_bar_extra );
?>
<div <?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_announcement_bar_wrapper_attributes, array() );
?>>
	<div class="uplifters-site-builder-blocks-announcement-bar__inner">
		<?php if ( $uplifters_site_builder_blocks_announcement_bar_has_text ) : ?>
			<p class="uplifters-site-builder-blocks-announcement-bar__message"><?php echo wp_kses_post( $uplifters_site_builder_blocks_announcement_bar_message ); ?></p>
		<?php endif; ?>
		<?php if ( $uplifters_site_builder_blocks_announcement_bar_has_button ) : ?>
			<a
				class="uplifters-site-builder-blocks-announcement-bar__button"
				href="<?php echo esc_url( $uplifters_site_builder_blocks_announcement_bar_button_url ); ?>"
				<?php if ( $uplifters_site_builder_blocks_announcement_bar_new_tab ) : ?>
					target="_blank" rel="noopener"
				<?php endif; ?>
			><?php echo esc_html( $uplifters_site_builder_blocks_announcement_bar_button_text ); ?></a>
		<?php endif; ?>
	</div>
	<?php if ( $uplifters_site_builder_blocks_announcement_bar_dismissible ) : ?>
		<?php // Hidden until view.js runs, so there is never a button that does nothing. ?>
		<button type="button" class="uplifters-site-builder-blocks-announcement-bar__dismiss" hidden aria-label="<?php esc_attr_e( 'Dismiss announcement', 'uplifters-site-builder-blocks' ); ?>">
			<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4 17.6 5 12 10.6z" fill="currentColor"></path></svg>
		</button>
	<?php endif; ?>
</div>
