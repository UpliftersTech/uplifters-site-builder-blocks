<?php
/**
 * Server-side render callback for the Chat Buttons block.
 *
 * Buttons that open a chat with the site's owner on the channels chosen
 * (WhatsApp, Messenger, Instagram, Telegram, Viber, LINE, KakaoTalk), or
 * call, text or email them, the message already written where the channel
 * takes one (WhatsApp, Messenger, SMS, email). Each channel uses the site's
 * value from Contact channels (ContactChannels), or the block's own.
 *
 * - Floating in the bottom left or right corner, or inline where the block
 *   is placed. Floating with one channel, the button is that channel's link;
 *   with several, it opens a small list of them. The list is a native popover
 *   (the popover attribute), so it opens, closes on Escape or a click
 *   outside, and keeps its place in the tab order with no script at all.
 *   Inline, every channel is a button of its own.
 * - An optional label ("Chat with us") and note ("Usually replies within an
 *   hour") sit beside a round button or inside a pill.
 * - One floating block per page: the first floating block rendered claims it
 *   (ContactChannels::claim_floating()); later floating ones print nothing.
 * - The floating button rises above the bars fixed at the bottom of the
 *   screen (the store module's Mobile Bottom Navigation) through
 *   --uplifters-site-builder-blocks-bottom-offset, which the store module's
 *   overlay store keeps (0 without it), and above Scroll To Top when that
 *   sits in the same corner. Its z-index is under the drawers and dialogs,
 *   so they cover it.
 * - Each device can hide it.
 *
 * Links are real hrefs and nothing loads from any of the services until a
 * visitor clicks. Nothing is printed while no chosen channel has a usable
 * value.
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

if ( ! function_exists( 'uplifters_site_builder_blocks_chat_buttons_responsive_value' ) ) {
	/**
	 * A device's value of a responsive attribute: that device's, else the
	 * first one stored; a plain value as it is.
	 *
	 * @param array  $attributes     Block attributes.
	 * @param string $attribute_name Attribute.
	 * @param string $device         desktop, tablet or mobile.
	 * @param mixed  $fallback       When the attribute has none.
	 * @return mixed
	 */
	function uplifters_site_builder_blocks_chat_buttons_responsive_value( array $attributes, string $attribute_name, string $device, $fallback = '' ) {
		if ( ! array_key_exists( $attribute_name, $attributes ) ) {
			return $fallback;
		}

		$value = $attributes[ $attribute_name ];

		if ( ! is_array( $value ) ) {
			return $value;
		}

		foreach ( array( $device, 'desktop', 'tablet', 'mobile' ) as $key ) {
			if ( array_key_exists( $key, $value ) ) {
				return $value[ $key ];
			}
		}

		return $fallback;
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_chat_buttons_color' ) ) {
	/**
	 * A hex, rgb(a) or hsl(a) color, or the fallback.
	 *
	 * @param mixed  $value    Color.
	 * @param string $fallback Fallback color.
	 */
	function uplifters_site_builder_blocks_chat_buttons_color( $value, string $fallback ): string {
		$color    = is_string( $value ) ? trim( $value ) : '';
		$is_valid = preg_match( '/^#[a-fA-F0-9]{3,8}$/', $color )
			|| preg_match( '/^rgba?\([0-9.,\s%]+\)$/', $color )
			|| preg_match( '/^hsla?\([0-9.,\s%deg]+\)$/', $color );

		return $is_valid ? $color : $fallback;
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_chat_buttons_number' ) ) {
	/**
	 * A whole number between the bounds, or the fallback.
	 *
	 * @param mixed $value    Number.
	 * @param int   $fallback Fallback.
	 * @param int   $minimum  Minimum.
	 * @param int   $maximum  Maximum.
	 */
	function uplifters_site_builder_blocks_chat_buttons_number( $value, int $fallback, int $minimum, int $maximum ): int {
		if ( ! is_numeric( $value ) ) {
			return $fallback;
		}

		return max( $minimum, min( $maximum, absint( $value ) ) );
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_chat_buttons_choice' ) ) {
	/**
	 * One of the allowed values, or the fallback.
	 *
	 * @param mixed  $value    Value.
	 * @param array  $allowed  Allowed values.
	 * @param string $fallback Fallback.
	 */
	function uplifters_site_builder_blocks_chat_buttons_choice( $value, array $allowed, string $fallback ): string {
		$value = is_string( $value ) ? $value : '';

		return in_array( $value, $allowed, true ) ? $value : $fallback;
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_chat_buttons_icon' ) ) {
	/**
	 * A channel's glyph (or the chat or close glyph) as inline SVG.
	 *
	 * @param string $name Key of ContactChannels::ICONS.
	 */
	function uplifters_site_builder_blocks_chat_buttons_icon( string $name ): string {
		$path = \UpliftersSiteBuilderBlocks\Modules\SiteBuilder\ContactChannels::ICONS[ $name ] ?? '';

		return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' . esc_attr( $path ) . '"></path></svg>';
	}
}

$uplifters_site_builder_blocks_chat_buttons_cc     = \UpliftersSiteBuilderBlocks\Modules\SiteBuilder\ContactChannels::class;
$uplifters_site_builder_blocks_chat_buttons_prefix = 'uplifters-site-builder-blocks-chat-buttons';
$uplifters_site_builder_blocks_chat_buttons_own    = $uplifters_site_builder_blocks_chat_buttons_cc::message( $attributes['message'] ?? '' );
$uplifters_site_builder_blocks_chat_buttons_show   = is_array( $attributes['showOn'] ?? null ) ? $attributes['showOn'] : array();
$uplifters_site_builder_blocks_chat_buttons_known  = $uplifters_site_builder_blocks_chat_buttons_cc::channels();

// The chosen channels, each once, in the block's order.
$uplifters_site_builder_blocks_chat_buttons_chosen = array();

foreach ( (array) ( $attributes['channels'] ?? array() ) as $uplifters_site_builder_blocks_chat_buttons_row ) {
	$uplifters_site_builder_blocks_chat_buttons_type = is_array( $uplifters_site_builder_blocks_chat_buttons_row ) ? (string) ( $uplifters_site_builder_blocks_chat_buttons_row['type'] ?? '' ) : '';

	if ( isset( $uplifters_site_builder_blocks_chat_buttons_known[ $uplifters_site_builder_blocks_chat_buttons_type ] ) && ! isset( $uplifters_site_builder_blocks_chat_buttons_chosen[ $uplifters_site_builder_blocks_chat_buttons_type ] ) ) {
		$uplifters_site_builder_blocks_chat_buttons_chosen[ $uplifters_site_builder_blocks_chat_buttons_type ] = trim( sanitize_text_field( (string) ( $uplifters_site_builder_blocks_chat_buttons_row['value'] ?? '' ) ) );
	}
}

/*
 * Settings, passed through an extension filter (Pro adds agents, opening
 * hours, display rules and a greeting through it). `channels` is type =>
 * the block's own value ('' for the site's).
 */
$uplifters_site_builder_blocks_chat_buttons_args = (array) apply_filters(
	'uplifters_site_builder_blocks_chat_buttons_render_args',
	array(
		'channels'      => $uplifters_site_builder_blocks_chat_buttons_chosen,
		'template'      => '' !== $uplifters_site_builder_blocks_chat_buttons_own ? $uplifters_site_builder_blocks_chat_buttons_own : $uplifters_site_builder_blocks_chat_buttons_cc::values()['chat_message'],
		'position'      => uplifters_site_builder_blocks_chat_buttons_choice( $attributes['position'] ?? 'floating-right', array( 'floating-right', 'floating-left', 'inline' ), 'floating-right' ),
		'label'         => trim( sanitize_text_field( (string) ( $attributes['label'] ?? '' ) ) ),
		'note'          => trim( sanitize_text_field( (string) ( $attributes['note'] ?? '' ) ) ),
		'panel_title'   => trim( sanitize_text_field( (string) ( $attributes['panelTitle'] ?? '' ) ) ),
		'show_names'    => ! isset( $attributes['showNames'] ) || (bool) $attributes['showNames'],
		'shape'         => uplifters_site_builder_blocks_chat_buttons_choice( $attributes['shape'] ?? 'circle', array( 'circle', 'pill' ), 'circle' ),
		'custom_colors' => 'custom' === ( $attributes['colorScheme'] ?? 'brand' ),
		'show'          => array(
			'desktop' => ! isset( $uplifters_site_builder_blocks_chat_buttons_show['desktop'] ) || (bool) $uplifters_site_builder_blocks_chat_buttons_show['desktop'],
			'tablet'  => ! isset( $uplifters_site_builder_blocks_chat_buttons_show['tablet'] ) || (bool) $uplifters_site_builder_blocks_chat_buttons_show['tablet'],
			'mobile'  => ! isset( $uplifters_site_builder_blocks_chat_buttons_show['mobile'] ) || (bool) $uplifters_site_builder_blocks_chat_buttons_show['mobile'],
		),
	),
	$attributes,
	$block
);

/*
 * Each channel's link. The values came through a filter too, so each is
 * checked again (ContactChannels::link() cleans it); a channel with no
 * usable value, its own or the site's, is left out.
 */
$uplifters_site_builder_blocks_chat_buttons_message = $uplifters_site_builder_blocks_chat_buttons_cc::fill(
	$uplifters_site_builder_blocks_chat_buttons_cc::message( $uplifters_site_builder_blocks_chat_buttons_args['template'] ?? '' ),
	$uplifters_site_builder_blocks_chat_buttons_cc::page_values()
);
$uplifters_site_builder_blocks_chat_buttons_site    = $uplifters_site_builder_blocks_chat_buttons_cc::values();
$uplifters_site_builder_blocks_chat_buttons_links   = array();

$uplifters_site_builder_blocks_chat_buttons_actions = array(
	'whatsapp'  => __( 'Chat on WhatsApp', 'uplifters-site-builder-blocks' ),
	'messenger' => __( 'Chat on Messenger', 'uplifters-site-builder-blocks' ),
	'instagram' => __( 'Message us on Instagram', 'uplifters-site-builder-blocks' ),
	'telegram'  => __( 'Chat on Telegram', 'uplifters-site-builder-blocks' ),
	'viber'     => __( 'Chat on Viber', 'uplifters-site-builder-blocks' ),
	'line'      => __( 'Chat on LINE', 'uplifters-site-builder-blocks' ),
	'kakaotalk' => __( 'Chat on KakaoTalk', 'uplifters-site-builder-blocks' ),
	'phone'     => __( 'Call us', 'uplifters-site-builder-blocks' ),
	'sms'       => __( 'Send us a text message', 'uplifters-site-builder-blocks' ),
	'email'     => __( 'Email us', 'uplifters-site-builder-blocks' ),
);

foreach ( (array) ( $uplifters_site_builder_blocks_chat_buttons_args['channels'] ?? array() ) as $uplifters_site_builder_blocks_chat_buttons_type => $uplifters_site_builder_blocks_chat_buttons_value ) {
	$uplifters_site_builder_blocks_chat_buttons_type = (string) $uplifters_site_builder_blocks_chat_buttons_type;

	if ( ! isset( $uplifters_site_builder_blocks_chat_buttons_known[ $uplifters_site_builder_blocks_chat_buttons_type ] ) ) {
		continue;
	}

	$uplifters_site_builder_blocks_chat_buttons_value = '' !== trim( (string) $uplifters_site_builder_blocks_chat_buttons_value ) ? (string) $uplifters_site_builder_blocks_chat_buttons_value : $uplifters_site_builder_blocks_chat_buttons_site[ $uplifters_site_builder_blocks_chat_buttons_type ];
	$uplifters_site_builder_blocks_chat_buttons_href  = $uplifters_site_builder_blocks_chat_buttons_cc::link(
		$uplifters_site_builder_blocks_chat_buttons_type,
		$uplifters_site_builder_blocks_chat_buttons_value,
		in_array( $uplifters_site_builder_blocks_chat_buttons_type, array( 'whatsapp', 'messenger', 'sms', 'email' ), true ) ? $uplifters_site_builder_blocks_chat_buttons_message : ''
	);

	if ( '' !== $uplifters_site_builder_blocks_chat_buttons_href ) {
		$uplifters_site_builder_blocks_chat_buttons_links[ $uplifters_site_builder_blocks_chat_buttons_type ] = array(
			'href'   => $uplifters_site_builder_blocks_chat_buttons_href,
			'name'   => $uplifters_site_builder_blocks_chat_buttons_known[ $uplifters_site_builder_blocks_chat_buttons_type ]['name'],
			'action' => $uplifters_site_builder_blocks_chat_buttons_actions[ $uplifters_site_builder_blocks_chat_buttons_type ],
			'tab'    => $uplifters_site_builder_blocks_chat_buttons_cc::opens_tab( $uplifters_site_builder_blocks_chat_buttons_type ),
		);
	}
}

$uplifters_site_builder_blocks_chat_buttons_shown = array_filter( (array) ( $uplifters_site_builder_blocks_chat_buttons_args['show'] ?? array() ) );

if ( ! $uplifters_site_builder_blocks_chat_buttons_links || ! $uplifters_site_builder_blocks_chat_buttons_shown ) {
	return;
}

$uplifters_site_builder_blocks_chat_buttons_position = (string) $uplifters_site_builder_blocks_chat_buttons_args['position'];
$uplifters_site_builder_blocks_chat_buttons_floating = 'inline' !== $uplifters_site_builder_blocks_chat_buttons_position;

// The page's one floating block is taken.
if ( $uplifters_site_builder_blocks_chat_buttons_floating && ! $uplifters_site_builder_blocks_chat_buttons_cc::claim_floating() ) {
	return;
}

$uplifters_site_builder_blocks_chat_buttons_single = 1 === count( $uplifters_site_builder_blocks_chat_buttons_links );
$uplifters_site_builder_blocks_chat_buttons_first  = (string) array_key_first( $uplifters_site_builder_blocks_chat_buttons_links );
$uplifters_site_builder_blocks_chat_buttons_label  = (string) $uplifters_site_builder_blocks_chat_buttons_args['label'];
$uplifters_site_builder_blocks_chat_buttons_note   = (string) $uplifters_site_builder_blocks_chat_buttons_args['note'];
$uplifters_site_builder_blocks_chat_buttons_pill   = 'pill' === $uplifters_site_builder_blocks_chat_buttons_args['shape'];
// The note goes under the label, so it shows only with one.
$uplifters_site_builder_blocks_chat_buttons_texts = '' !== $uplifters_site_builder_blocks_chat_buttons_label;
// The main button is a channel of its own (one channel), or opens the list.
$uplifters_site_builder_blocks_chat_buttons_menu = $uplifters_site_builder_blocks_chat_buttons_floating && ! $uplifters_site_builder_blocks_chat_buttons_single;
// Inline with several channels: each is a button of its own.
$uplifters_site_builder_blocks_chat_buttons_row_list = ! $uplifters_site_builder_blocks_chat_buttons_floating && ! $uplifters_site_builder_blocks_chat_buttons_single;

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it. The main button takes its channel's colours with one channel,
 * and the block's own (dark by default) when it opens the list; custom
 * colours replace both.
 */
$uplifters_site_builder_blocks_chat_buttons_brand    = $uplifters_site_builder_blocks_chat_buttons_cc::COLORS[ $uplifters_site_builder_blocks_chat_buttons_first ];
$uplifters_site_builder_blocks_chat_buttons_values   = array();
$uplifters_site_builder_blocks_chat_buttons_previous = array(
	'size'        => 56,
	'x'           => 24,
	'y'           => 24,
	'bg'          => '#111827',
	'icon'        => '#ffffff',
	'label'       => '#111827',
	'label_bg'    => '#ffffff',
	'font_size'   => 15,
	'font_weight' => '600',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_chat_buttons_device ) {
	$uplifters_site_builder_blocks_chat_buttons_fallback = $uplifters_site_builder_blocks_chat_buttons_previous;

	$uplifters_site_builder_blocks_chat_buttons_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_chat_buttons_device, $uplifters_site_builder_blocks_chat_buttons_fallback ) {
		return uplifters_site_builder_blocks_chat_buttons_responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_chat_buttons_device, $uplifters_site_builder_blocks_chat_buttons_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_chat_buttons_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_chat_buttons_get, $uplifters_site_builder_blocks_chat_buttons_fallback ): string {
		return uplifters_site_builder_blocks_chat_buttons_color( $uplifters_site_builder_blocks_chat_buttons_get( $attribute_name, $key ), $uplifters_site_builder_blocks_chat_buttons_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_chat_buttons_custom = ! empty( $uplifters_site_builder_blocks_chat_buttons_args['custom_colors'] );

	if ( $uplifters_site_builder_blocks_chat_buttons_custom ) {
		$uplifters_site_builder_blocks_chat_buttons_bg   = $uplifters_site_builder_blocks_chat_buttons_color( 'bgColor', 'bg' );
		$uplifters_site_builder_blocks_chat_buttons_icon = $uplifters_site_builder_blocks_chat_buttons_color( 'iconColor', 'icon' );
	} elseif ( $uplifters_site_builder_blocks_chat_buttons_menu ) {
		$uplifters_site_builder_blocks_chat_buttons_bg   = '#111827';
		$uplifters_site_builder_blocks_chat_buttons_icon = '#ffffff';
	} else {
		$uplifters_site_builder_blocks_chat_buttons_bg   = $uplifters_site_builder_blocks_chat_buttons_brand[0];
		$uplifters_site_builder_blocks_chat_buttons_icon = $uplifters_site_builder_blocks_chat_buttons_brand[1];
	}

	$uplifters_site_builder_blocks_chat_buttons_values[ $uplifters_site_builder_blocks_chat_buttons_device ] = array(
		'size'        => uplifters_site_builder_blocks_chat_buttons_number( $uplifters_site_builder_blocks_chat_buttons_get( 'buttonSize', 'size' ), $uplifters_site_builder_blocks_chat_buttons_fallback['size'], 40, 80 ),
		'x'           => uplifters_site_builder_blocks_chat_buttons_number( $uplifters_site_builder_blocks_chat_buttons_get( 'offsetX', 'x' ), $uplifters_site_builder_blocks_chat_buttons_fallback['x'], 0, 120 ),
		'y'           => uplifters_site_builder_blocks_chat_buttons_number( $uplifters_site_builder_blocks_chat_buttons_get( 'offsetY', 'y' ), $uplifters_site_builder_blocks_chat_buttons_fallback['y'], 0, 240 ),
		'bg'          => $uplifters_site_builder_blocks_chat_buttons_bg,
		'icon'        => $uplifters_site_builder_blocks_chat_buttons_icon,
		'label'       => $uplifters_site_builder_blocks_chat_buttons_color( 'labelColor', 'label' ),
		'label_bg'    => $uplifters_site_builder_blocks_chat_buttons_color( 'labelBgColor', 'label_bg' ),
		'font'        => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			uplifters_site_builder_blocks_chat_buttons_responsive_value( $attributes, 'labelFontFamily', $uplifters_site_builder_blocks_chat_buttons_device, 'inherit' )
		) ?: 'inherit',
		'font_size'   => uplifters_site_builder_blocks_chat_buttons_number( $uplifters_site_builder_blocks_chat_buttons_get( 'labelFontSize', 'font_size' ), $uplifters_site_builder_blocks_chat_buttons_fallback['font_size'], 10, 24 ),
		'font_weight' => uplifters_site_builder_blocks_chat_buttons_choice( (string) $uplifters_site_builder_blocks_chat_buttons_get( 'labelFontWeight', 'font_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_chat_buttons_fallback['font_weight'] ),
	);

	$uplifters_site_builder_blocks_chat_buttons_previous = $uplifters_site_builder_blocks_chat_buttons_values[ $uplifters_site_builder_blocks_chat_buttons_device ];
}

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_chat_buttons_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-chat-buttons-' );
$uplifters_site_builder_blocks_chat_buttons_panel_id    = $uplifters_site_builder_blocks_chat_buttons_instance_id . '-list';
$uplifters_site_builder_blocks_chat_buttons_s           = '#' . $uplifters_site_builder_blocks_chat_buttons_instance_id;
$uplifters_site_builder_blocks_chat_buttons_ps          = '#' . $uplifters_site_builder_blocks_chat_buttons_panel_id;
$uplifters_site_builder_blocks_chat_buttons_p           = $uplifters_site_builder_blocks_chat_buttons_s . ' .' . $uplifters_site_builder_blocks_chat_buttons_prefix . '__';
$uplifters_site_builder_blocks_chat_buttons_lp          = $uplifters_site_builder_blocks_chat_buttons_ps . ' .' . $uplifters_site_builder_blocks_chat_buttons_prefix . '__';
$uplifters_site_builder_blocks_chat_buttons_side        = 'floating-left' === $uplifters_site_builder_blocks_chat_buttons_position ? 'left' : 'right';

// Scroll To Top in the same corner: rise above it (its default 64px button,
// 32px from the edge, and a gap).
$uplifters_site_builder_blocks_chat_buttons_scroll_top = 'body:has(.uplifters-site-builder-blocks-scroll-to-top-wrapper--bottom-' . $uplifters_site_builder_blocks_chat_buttons_side . ') ';

$uplifters_site_builder_blocks_chat_buttons_css = '';

if ( $uplifters_site_builder_blocks_chat_buttons_floating ) {
	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_s . '{position:fixed;z-index:9980;margin:0;max-width:calc(100vw - 32px);}';
} else {
	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_s . '{display:flex;}';
}

$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_p . 'button{display:inline-flex;align-items:center;gap:10px;max-width:100%;margin:0;padding:0;border:0;background:transparent;color:inherit;font:inherit;text-align:start;text-decoration:none;cursor:pointer;transition:transform .2s ease;}';
$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_p . 'button:hover{transform:translateY(-2px);}';
$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_p . 'button:focus-visible{outline:2px solid currentColor;outline-offset:3px;border-radius:999px;}';
$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_p . 'icon{display:inline-flex;flex:none;align-items:center;justify-content:center;border-radius:50%;}';
$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_p . 'icon svg{display:block;width:55%;height:55%;fill:currentColor;}';
$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_p . 'text{display:flex;flex-direction:column;min-width:0;line-height:1.3;}';
$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_p . 'note{font-size:.8em;font-weight:400;opacity:.8;}';
$uplifters_site_builder_blocks_chat_buttons_css .= '.' . $uplifters_site_builder_blocks_chat_buttons_prefix . '__sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}';

if ( $uplifters_site_builder_blocks_chat_buttons_pill ) {
	// The whole button is the pill; the label and note sit inside it.
	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_p . 'button{gap:4px;padding-inline-end:' . ( $uplifters_site_builder_blocks_chat_buttons_texts ? '20px' : '0' ) . ';border-radius:999px;box-shadow:0 6px 18px rgba(17,24,39,.2);}';
} else {
	// A round button, the label and note in a card beside it.
	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_p . 'button>.' . $uplifters_site_builder_blocks_chat_buttons_prefix . '__icon{box-shadow:0 6px 18px rgba(17,24,39,.2);}';
	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_p . 'text{max-width:240px;padding:8px 12px;border-radius:12px;box-shadow:0 4px 14px rgba(17,24,39,.14);}';

	if ( 'right' === $uplifters_site_builder_blocks_chat_buttons_side && $uplifters_site_builder_blocks_chat_buttons_floating ) {
		$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_p . 'button{flex-direction:row-reverse;}';
	}
}

/*
 * The channel list: in the popover (floating, several channels), or in the
 * page (inline, several channels). The popover's own display is left to the
 * browser, which hides it while it is closed; its layout is on the list
 * inside it.
 */
$uplifters_site_builder_blocks_chat_buttons_list_css  = '{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_chat_buttons_item_css  = '{display:inline-flex;align-items:center;gap:10px;min-height:44px;box-sizing:border-box;padding:4px 14px 4px 4px;border-radius:999px;color:#111827;font-weight:600;line-height:1.2;text-decoration:none;}';
$uplifters_site_builder_blocks_chat_buttons_dot_css   = '{display:inline-flex;flex:none;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;}';
$uplifters_site_builder_blocks_chat_buttons_dot_svg   = '{display:block;width:20px;height:20px;fill:currentColor;}';

if ( $uplifters_site_builder_blocks_chat_buttons_menu ) {
	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_ps . '{position:fixed;inset:auto;' . $uplifters_site_builder_blocks_chat_buttons_side . ':24px;bottom:96px;box-sizing:border-box;width:min(300px,calc(100vw - 32px));max-height:calc(100vh - 140px);overflow:auto;margin:0;padding:16px;border:0;border-radius:16px;background:#ffffff;color:#111827;box-shadow:0 12px 40px rgba(17,24,39,.22);}';
	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_lp . 'head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 12px;}';
	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_lp . 'title{margin:0;font-size:16px;font-weight:700;line-height:1.3;}';
	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_lp . 'close{display:inline-flex;flex:none;align-items:center;justify-content:center;width:36px;height:36px;margin:0;padding:0;border:0;border-radius:50%;background:transparent;color:inherit;cursor:pointer;}';
	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_lp . 'close:hover{background:rgba(17,24,39,.06);}';
	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_lp . 'close svg{width:20px;height:20px;fill:currentColor;}';
	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_lp . 'list' . str_replace( 'flex-wrap:wrap;', 'flex-direction:column;', $uplifters_site_builder_blocks_chat_buttons_list_css );
	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_lp . 'channel' . $uplifters_site_builder_blocks_chat_buttons_item_css;
	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_lp . 'channel:hover,' . $uplifters_site_builder_blocks_chat_buttons_lp . 'channel:focus-visible{background:rgba(17,24,39,.06);}';
	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_lp . 'dot' . $uplifters_site_builder_blocks_chat_buttons_dot_css;
	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_lp . 'dot svg' . $uplifters_site_builder_blocks_chat_buttons_dot_svg;
} elseif ( $uplifters_site_builder_blocks_chat_buttons_row_list ) {
	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_p . 'list' . $uplifters_site_builder_blocks_chat_buttons_list_css;
	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_p . 'channel' . str_replace( 'color:#111827;', 'color:inherit;background:rgba(17,24,39,.05);', $uplifters_site_builder_blocks_chat_buttons_item_css );
	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_p . 'channel:hover{background:rgba(17,24,39,.1);}';
	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_p . 'channel:focus-visible{outline:2px solid currentColor;outline-offset:2px;}';
	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_p . 'channel.is-icon-only{padding:4px;}';
	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_p . 'dot' . $uplifters_site_builder_blocks_chat_buttons_dot_css;
	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_p . 'dot svg' . $uplifters_site_builder_blocks_chat_buttons_dot_svg;
}

// Each channel's dot in its brand's colours.
foreach ( array_keys( $uplifters_site_builder_blocks_chat_buttons_links ) as $uplifters_site_builder_blocks_chat_buttons_type ) {
	$uplifters_site_builder_blocks_chat_buttons_c    = $uplifters_site_builder_blocks_chat_buttons_cc::COLORS[ $uplifters_site_builder_blocks_chat_buttons_type ];
	$uplifters_site_builder_blocks_chat_buttons_css .= '.' . $uplifters_site_builder_blocks_chat_buttons_prefix . '__dot.is-' . $uplifters_site_builder_blocks_chat_buttons_type . '{background-color:' . $uplifters_site_builder_blocks_chat_buttons_c[0] . ';color:' . $uplifters_site_builder_blocks_chat_buttons_c[1] . ';}';
}


foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_chat_buttons_device => $uplifters_site_builder_blocks_chat_buttons_media ) {
	$uplifters_site_builder_blocks_chat_buttons_v = $uplifters_site_builder_blocks_chat_buttons_values[ $uplifters_site_builder_blocks_chat_buttons_device ];

	// Tablet and mobile ranges only, so hiding on one device leaves the others.
	$uplifters_site_builder_blocks_chat_buttons_range = array(
		'desktop' => '@media(min-width:1025px){',
		'tablet'  => '@media(min-width:768px) and (max-width:1024px){',
		'mobile'  => '@media(max-width:767px){',
	)[ $uplifters_site_builder_blocks_chat_buttons_device ];

	if ( empty( $uplifters_site_builder_blocks_chat_buttons_args['show'][ $uplifters_site_builder_blocks_chat_buttons_device ] ) ) {
		$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_range . $uplifters_site_builder_blocks_chat_buttons_s . ',' . $uplifters_site_builder_blocks_chat_buttons_ps . '{display:none;}}';
	}

	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_media;

	if ( $uplifters_site_builder_blocks_chat_buttons_floating ) {
		$uplifters_site_builder_blocks_chat_buttons_offset = 'var(--uplifters-site-builder-blocks-bottom-offset, 0px)';
		$uplifters_site_builder_blocks_chat_buttons_lift   = $uplifters_site_builder_blocks_chat_buttons_v['y'] + 88;

		$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_s . '{' . $uplifters_site_builder_blocks_chat_buttons_side . ':' . $uplifters_site_builder_blocks_chat_buttons_v['x'] . 'px;bottom:calc(' . $uplifters_site_builder_blocks_chat_buttons_offset . ' + ' . $uplifters_site_builder_blocks_chat_buttons_v['y'] . 'px);}';
		$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_scroll_top . $uplifters_site_builder_blocks_chat_buttons_s . '{bottom:calc(' . $uplifters_site_builder_blocks_chat_buttons_offset . ' + ' . $uplifters_site_builder_blocks_chat_buttons_lift . 'px);}';

		if ( $uplifters_site_builder_blocks_chat_buttons_menu ) {
			// The list opens just above the button.
			$uplifters_site_builder_blocks_chat_buttons_above = $uplifters_site_builder_blocks_chat_buttons_v['size'] + 12;

			$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_ps . '{' . $uplifters_site_builder_blocks_chat_buttons_side . ':' . $uplifters_site_builder_blocks_chat_buttons_v['x'] . 'px;bottom:calc(' . $uplifters_site_builder_blocks_chat_buttons_offset . ' + ' . ( $uplifters_site_builder_blocks_chat_buttons_v['y'] + $uplifters_site_builder_blocks_chat_buttons_above ) . 'px);}';
			$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_scroll_top . $uplifters_site_builder_blocks_chat_buttons_ps . '{bottom:calc(' . $uplifters_site_builder_blocks_chat_buttons_offset . ' + ' . ( $uplifters_site_builder_blocks_chat_buttons_lift + $uplifters_site_builder_blocks_chat_buttons_above ) . 'px);}';
		}
	}

	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_p . 'button>.' . $uplifters_site_builder_blocks_chat_buttons_prefix . '__icon{width:' . $uplifters_site_builder_blocks_chat_buttons_v['size'] . 'px;height:' . $uplifters_site_builder_blocks_chat_buttons_v['size'] . 'px;color:' . $uplifters_site_builder_blocks_chat_buttons_v['icon'] . ';' . ( $uplifters_site_builder_blocks_chat_buttons_pill ? '' : 'background-color:' . $uplifters_site_builder_blocks_chat_buttons_v['bg'] . ';' ) . '}';
	$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_p . 'text{font-family:' . $uplifters_site_builder_blocks_chat_buttons_v['font'] . ';font-size:' . $uplifters_site_builder_blocks_chat_buttons_v['font_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_chat_buttons_v['font_weight'] . ';' . ( $uplifters_site_builder_blocks_chat_buttons_pill ? 'color:' . $uplifters_site_builder_blocks_chat_buttons_v['icon'] . ';' : 'color:' . $uplifters_site_builder_blocks_chat_buttons_v['label'] . ';background-color:' . $uplifters_site_builder_blocks_chat_buttons_v['label_bg'] . ';' ) . '}';

	if ( $uplifters_site_builder_blocks_chat_buttons_pill ) {
		$uplifters_site_builder_blocks_chat_buttons_css .= $uplifters_site_builder_blocks_chat_buttons_p . 'button{background-color:' . $uplifters_site_builder_blocks_chat_buttons_v['bg'] . ';}';
	}

	$uplifters_site_builder_blocks_chat_buttons_css .= '' !== $uplifters_site_builder_blocks_chat_buttons_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_chat_buttons_css );

$uplifters_site_builder_blocks_chat_buttons_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'    => $uplifters_site_builder_blocks_chat_buttons_instance_id,
		'class' => $uplifters_site_builder_blocks_chat_buttons_prefix . ' is-' . $uplifters_site_builder_blocks_chat_buttons_position . ' is-' . $uplifters_site_builder_blocks_chat_buttons_args['shape'] . ( $uplifters_site_builder_blocks_chat_buttons_single ? ' is-single' : ' is-several' ),
	)
);

/*
 * The main button's content: its icon (the channel's, or the chat glyph when
 * it opens the list) and, with a label, the label and note. Without a label
 * the name is set with aria-label. With one, the name starts with the
 * visible label, then the channel ("Chat with us (WhatsApp)"), so speech
 * users can say what they see.
 */
$uplifters_site_builder_blocks_chat_buttons_main_icon = $uplifters_site_builder_blocks_chat_buttons_menu ? 'chat' : $uplifters_site_builder_blocks_chat_buttons_first;
$uplifters_site_builder_blocks_chat_buttons_main_name = $uplifters_site_builder_blocks_chat_buttons_menu ? __( 'Contact us', 'uplifters-site-builder-blocks' ) : $uplifters_site_builder_blocks_chat_buttons_links[ $uplifters_site_builder_blocks_chat_buttons_first ]['action'];

$uplifters_site_builder_blocks_chat_buttons_inner = static function () use ( $uplifters_site_builder_blocks_chat_buttons_main_icon, $uplifters_site_builder_blocks_chat_buttons_texts, $uplifters_site_builder_blocks_chat_buttons_label, $uplifters_site_builder_blocks_chat_buttons_note, $uplifters_site_builder_blocks_chat_buttons_menu, $uplifters_site_builder_blocks_chat_buttons_links, $uplifters_site_builder_blocks_chat_buttons_first ): void {
	?>
	<span class="uplifters-site-builder-blocks-chat-buttons__icon">
		<?php echo uplifters_site_builder_blocks_chat_buttons_icon( $uplifters_site_builder_blocks_chat_buttons_main_icon ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed markup; the path data is escaped. ?>
	</span>
	<?php if ( $uplifters_site_builder_blocks_chat_buttons_texts ) : ?>
		<span class="uplifters-site-builder-blocks-chat-buttons__text">
			<span class="uplifters-site-builder-blocks-chat-buttons__label">
				<?php echo esc_html( $uplifters_site_builder_blocks_chat_buttons_label ); ?>
				<?php if ( ! $uplifters_site_builder_blocks_chat_buttons_menu ) : ?>
					<span class="uplifters-site-builder-blocks-chat-buttons__sr"><?php echo esc_html( '(' . $uplifters_site_builder_blocks_chat_buttons_links[ $uplifters_site_builder_blocks_chat_buttons_first ]['name'] . ')' ); ?></span>
				<?php endif; ?>
			</span>
			<?php if ( '' !== $uplifters_site_builder_blocks_chat_buttons_note ) : ?>
				<span class="uplifters-site-builder-blocks-chat-buttons__note"><?php echo esc_html( $uplifters_site_builder_blocks_chat_buttons_note ); ?></span>
			<?php endif; ?>
		</span>
	<?php endif; ?>
	<?php
};

// One channel link of a list.
$uplifters_site_builder_blocks_chat_buttons_item = static function ( string $type, array $link, bool $names ): void {
	?>
	<li>
		<a
			class="uplifters-site-builder-blocks-chat-buttons__channel<?php echo $names ? '' : ' is-icon-only'; ?>"
			href="<?php echo esc_attr( $link['href'] ); // Not esc_url(): it drops the message's line breaks (%0A) and the viber: scheme; see ContactChannels::link(). ?>"
			<?php if ( $link['tab'] ) : ?>
				target="_blank"
				rel="noopener noreferrer nofollow"
			<?php endif; ?>
			<?php if ( ! $names ) : ?>
				aria-label="<?php echo esc_attr( $link['action'] ); ?>"
			<?php endif; ?>
		>
			<span class="uplifters-site-builder-blocks-chat-buttons__dot is-<?php echo esc_attr( $type ); ?>">
				<?php echo uplifters_site_builder_blocks_chat_buttons_icon( $type ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed markup; the path data is escaped. ?>
			</span>
			<?php if ( $names ) : ?>
				<span><?php echo esc_html( $link['name'] ); ?></span>
			<?php endif; ?>
		</a>
	</li>
	<?php
};
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_chat_buttons_wrapper_attributes, array() );
	?>
>
	<?php if ( $uplifters_site_builder_blocks_chat_buttons_row_list ) : ?>
		<ul class="uplifters-site-builder-blocks-chat-buttons__list" aria-label="<?php echo esc_attr( '' !== $uplifters_site_builder_blocks_chat_buttons_label ? $uplifters_site_builder_blocks_chat_buttons_label : __( 'Contact us', 'uplifters-site-builder-blocks' ) ); ?>">
			<?php
			foreach ( $uplifters_site_builder_blocks_chat_buttons_links as $uplifters_site_builder_blocks_chat_buttons_type => $uplifters_site_builder_blocks_chat_buttons_link ) {
				$uplifters_site_builder_blocks_chat_buttons_item( $uplifters_site_builder_blocks_chat_buttons_type, $uplifters_site_builder_blocks_chat_buttons_link, (bool) $uplifters_site_builder_blocks_chat_buttons_args['show_names'] );
			}
			?>
		</ul>
	<?php elseif ( $uplifters_site_builder_blocks_chat_buttons_menu ) : ?>
		<button
			type="button"
			class="uplifters-site-builder-blocks-chat-buttons__button"
			popovertarget="<?php echo esc_attr( $uplifters_site_builder_blocks_chat_buttons_panel_id ); ?>"
			<?php if ( ! $uplifters_site_builder_blocks_chat_buttons_texts ) : ?>
				aria-label="<?php echo esc_attr( $uplifters_site_builder_blocks_chat_buttons_main_name ); ?>"
			<?php endif; ?>
		>
			<?php $uplifters_site_builder_blocks_chat_buttons_inner(); ?>
		</button>
	<?php else : ?>
		<?php $uplifters_site_builder_blocks_chat_buttons_only = $uplifters_site_builder_blocks_chat_buttons_links[ $uplifters_site_builder_blocks_chat_buttons_first ]; ?>
		<a
			class="uplifters-site-builder-blocks-chat-buttons__button"
			href="<?php echo esc_attr( $uplifters_site_builder_blocks_chat_buttons_only['href'] ); // Not esc_url(): it drops the message's line breaks (%0A) and the viber: scheme; see ContactChannels::link(). ?>"
			<?php if ( $uplifters_site_builder_blocks_chat_buttons_only['tab'] ) : ?>
				target="_blank"
				rel="noopener noreferrer nofollow"
			<?php endif; ?>
			<?php if ( ! $uplifters_site_builder_blocks_chat_buttons_texts ) : ?>
				aria-label="<?php echo esc_attr( $uplifters_site_builder_blocks_chat_buttons_main_name ); ?>"
			<?php endif; ?>
		>
			<?php $uplifters_site_builder_blocks_chat_buttons_inner(); ?>
		</a>
	<?php endif; ?>
</div>
<?php if ( $uplifters_site_builder_blocks_chat_buttons_menu ) : ?>
	<?php
	// Outside the floating wrapper: an open popover sits in the top layer
	// either way, and a closed one must not take space in the corner.
	?>
	<div id="<?php echo esc_attr( $uplifters_site_builder_blocks_chat_buttons_panel_id ); ?>" class="uplifters-site-builder-blocks-chat-buttons__panel" popover aria-labelledby="<?php echo esc_attr( $uplifters_site_builder_blocks_chat_buttons_panel_id ); ?>-title">
		<div class="uplifters-site-builder-blocks-chat-buttons__head">
			<p class="uplifters-site-builder-blocks-chat-buttons__title" id="<?php echo esc_attr( $uplifters_site_builder_blocks_chat_buttons_panel_id ); ?>-title"><?php echo esc_html( '' !== $uplifters_site_builder_blocks_chat_buttons_args['panel_title'] ? $uplifters_site_builder_blocks_chat_buttons_args['panel_title'] : __( 'How would you like to reach us?', 'uplifters-site-builder-blocks' ) ); ?></p>
			<button type="button" class="uplifters-site-builder-blocks-chat-buttons__close" popovertarget="<?php echo esc_attr( $uplifters_site_builder_blocks_chat_buttons_panel_id ); ?>" popovertargetaction="hide" aria-label="<?php esc_attr_e( 'Close', 'uplifters-site-builder-blocks' ); ?>">
				<?php echo uplifters_site_builder_blocks_chat_buttons_icon( 'close' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed markup. ?>
			</button>
		</div>
		<ul class="uplifters-site-builder-blocks-chat-buttons__list">
			<?php
			foreach ( $uplifters_site_builder_blocks_chat_buttons_links as $uplifters_site_builder_blocks_chat_buttons_type => $uplifters_site_builder_blocks_chat_buttons_link ) {
				$uplifters_site_builder_blocks_chat_buttons_item( $uplifters_site_builder_blocks_chat_buttons_type, $uplifters_site_builder_blocks_chat_buttons_link, true );
			}
			?>
		</ul>
	</div>
<?php endif; ?>
