<?php
/**
 * Server-side rendering for the BlockOnBackground block.
 *
 * @package UpliftersSiteBuilderBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner blocks content.
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! function_exists( 'uplifters_site_builder_blocks_block_on_background_number' ) ) {
	/**
	 * One device's own value of a number setting (height, width, a padding or
	 * the overlay), as a whole number.
	 *
	 * @param mixed  $value  The setting: { desktop, tablet, mobile }.
	 * @param string $device 'desktop' | 'tablet' | 'mobile'
	 * @param int    $min    The smallest value that counts.
	 * @param int    $max    The largest value that counts.
	 * @return int|null Null where the device has no value of its own.
	 */
	function uplifters_site_builder_blocks_block_on_background_number( $value, $device, $min, $max = PHP_INT_MAX ) {
		$raw = is_array( $value ) ? ( $value[ $device ] ?? null ) : null;

		// Numbers only, as the editor reads them (edit.js, ownValue()).
		return ( is_int( $raw ) || is_float( $raw ) ) && is_finite( (float) $raw ) && $raw >= $min && $raw <= $max ? (int) round( $raw ) : null;
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_block_on_background_text' ) ) {
	/**
	 * One device's own value of the background color or gradient.
	 *
	 * @param mixed  $value  The setting: { desktop, tablet, mobile }.
	 * @param string $device 'desktop' | 'tablet' | 'mobile'
	 * @return string|null '' for none, null where the device has no value of its own.
	 */
	function uplifters_site_builder_blocks_block_on_background_text( $value, $device ) {
		$raw = is_array( $value ) ? ( $value[ $device ] ?? null ) : null;

		return is_string( $raw ) ? trim( $raw ) : null;
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_block_on_background_color' ) ) {
	/**
	 * A background color fit for the block's style rule: a hex, rgb(), rgba(),
	 * hsl(), hsla() or named color, or a var().
	 *
	 * @param string $value The color.
	 * @return string The color, or '' for anything else.
	 */
	function uplifters_site_builder_blocks_block_on_background_color( string $value ): string {
		return preg_match( '/^(#[a-fA-F0-9]{3,8}|(rgba?|hsla?)\([a-zA-Z0-9.,%\/\s]+\)|var\(--[a-zA-Z0-9_-]+\)|[a-zA-Z]+)$/', $value ) ? $value : '';
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_block_on_background_gradient' ) ) {
	/**
	 * A gradient fit for the block's style rule.
	 *
	 * Every Block on Background on a page shares one style tag, so a value
	 * with brackets left open would run on into the others' rules: those are
	 * turned away as well.
	 *
	 * @param string $value The gradient.
	 * @return string The gradient, or '' for anything else.
	 */
	function uplifters_site_builder_blocks_block_on_background_gradient( string $value ): string {
		if ( ! preg_match( '/^[a-zA-Z0-9\s(),.%#\-]+$/', $value ) ) {
			return '';
		}

		$depth = 0;

		foreach ( str_split( $value ) as $character ) {
			$depth += '(' === $character ? 1 : ( ')' === $character ? -1 : 0 );

			if ( $depth < 0 ) {
				return '';
			}
		}

		return 0 === $depth ? $value : '';
	}
}

$uplifters_site_builder_blocks_bg_image_url = isset( $attributes['bgImageUrl'] ) && is_string( $attributes['bgImageUrl'] ) ? esc_url_raw( $attributes['bgImageUrl'] ) : '';

$uplifters_site_builder_blocks_inline_styles = array();

/*
 * Height, width and padding per device. Desktop always has a value (its own
 * or the default); tablet and mobile only where they have their own, in
 * --…-tablet / --…-mobile, and style.scss gives a device with none the next
 * larger device's. A height of 0 fits the content; a width needs at least
 * 1px, and one a person set wins over the page's (the has-width classes,
 * style.scss). All of it inline: numbers pass WordPress's check of a block's style
 * attribute.
 *
 * Setting => [ attribute, desktop default, smallest value ].
 */
$uplifters_site_builder_blocks_sizes = array(
	'height'         => array( 'blockHeight', 400, 0 ),
	'width'          => array( 'blockWidth', 1200, 1 ),
	'padding-top'    => array( 'paddingTop', 20, 0 ),
	'padding-bottom' => array( 'paddingBottom', 20, 0 ),
	'padding-left'   => array( 'paddingLeft', 20, 0 ),
	'padding-right'  => array( 'paddingRight', 20, 0 ),
);

foreach ( $uplifters_site_builder_blocks_sizes as $uplifters_site_builder_blocks_size_name => $uplifters_site_builder_blocks_size ) {
	// The value the device before showed; a device's own equal to it is left out.
	$uplifters_site_builder_blocks_shown = null;

	foreach ( array( 'desktop' => '', 'tablet' => '-tablet', 'mobile' => '-mobile' ) as $uplifters_site_builder_blocks_device => $uplifters_site_builder_blocks_suffix ) {
		$uplifters_site_builder_blocks_px = uplifters_site_builder_blocks_block_on_background_number( $attributes[ $uplifters_site_builder_blocks_size[0] ] ?? null, $uplifters_site_builder_blocks_device, $uplifters_site_builder_blocks_size[2] );

		if ( null === $uplifters_site_builder_blocks_px && 'desktop' === $uplifters_site_builder_blocks_device ) {
			$uplifters_site_builder_blocks_px = $uplifters_site_builder_blocks_size[1];
		}

		if ( null !== $uplifters_site_builder_blocks_px && $uplifters_site_builder_blocks_px !== $uplifters_site_builder_blocks_shown ) {
			$uplifters_site_builder_blocks_inline_styles[] = '--uplifters-site-builder-blocks-block-on-background-' . $uplifters_site_builder_blocks_size_name . $uplifters_site_builder_blocks_suffix . ': ' . $uplifters_site_builder_blocks_px . 'px';
			$uplifters_site_builder_blocks_shown           = $uplifters_site_builder_blocks_px;
		}
	}
}

/*
 * The devices with a width of their own, up to the widest the editor offers.
 * A ready-made section says more (3840) for "no limit", which leaves the
 * width to the page.
 */
$uplifters_site_builder_blocks_width_classes = array();

foreach ( array( 'desktop' => ' has-width', 'tablet' => ' has-width-tablet', 'mobile' => ' has-width-mobile' ) as $uplifters_site_builder_blocks_device => $uplifters_site_builder_blocks_class ) {
	if ( null !== uplifters_site_builder_blocks_block_on_background_number( $attributes['blockWidth'] ?? null, $uplifters_site_builder_blocks_device, 1, 1920 ) ) {
		$uplifters_site_builder_blocks_width_classes[] = $uplifters_site_builder_blocks_class;
	}
}

$uplifters_site_builder_blocks_inline_styles[] = '--uplifters-site-builder-blocks-block-on-background-bg-image: ' . ( '' !== $uplifters_site_builder_blocks_bg_image_url ? 'url(' . $uplifters_site_builder_blocks_bg_image_url . ')' : 'none' );

/*
 * Background color, gradient and overlay per device, read the same way: a
 * device with none of its own shows the next larger device's ('' is none).
 * They go into a style rule of this block's own, not its style attribute:
 * WordPress drops rgb(), rgba() and hsl() colors from a block's style
 * attribute (safecss_filter_attr()), and the overlay is one. A value equal to
 * what the device before showed is left out; desktop starts from
 * style.scss's values.
 */
$uplifters_site_builder_blocks_shown_look = array(
	'bg-color'    => 'transparent',
	'bg-gradient' => 'none',
	'overlay'     => 'rgba(0, 0, 0, 0)',
);
$uplifters_site_builder_blocks_look_rules = array();

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_device ) {
	$uplifters_site_builder_blocks_color    = uplifters_site_builder_blocks_block_on_background_text( $attributes['bgColor'] ?? null, $uplifters_site_builder_blocks_device );
	$uplifters_site_builder_blocks_gradient = uplifters_site_builder_blocks_block_on_background_text( $attributes['bgGradient'] ?? null, $uplifters_site_builder_blocks_device );
	$uplifters_site_builder_blocks_overlay  = uplifters_site_builder_blocks_block_on_background_number( $attributes['overlayOpacity'] ?? null, $uplifters_site_builder_blocks_device, 0, 100 );

	if ( 'desktop' === $uplifters_site_builder_blocks_device ) {
		$uplifters_site_builder_blocks_color    = $uplifters_site_builder_blocks_color ?? '';
		$uplifters_site_builder_blocks_gradient = $uplifters_site_builder_blocks_gradient ?? '';
		$uplifters_site_builder_blocks_overlay  = $uplifters_site_builder_blocks_overlay ?? 30;
	}

	$uplifters_site_builder_blocks_look = array(
		'bg-color'    => null === $uplifters_site_builder_blocks_color ? null : ( uplifters_site_builder_blocks_block_on_background_color( $uplifters_site_builder_blocks_color ) ?: 'transparent' ),
		// An image wins over a gradient, on every device.
		'bg-gradient' => null === $uplifters_site_builder_blocks_gradient ? null : ( '' === $uplifters_site_builder_blocks_bg_image_url ? ( uplifters_site_builder_blocks_block_on_background_gradient( $uplifters_site_builder_blocks_gradient ) ?: 'none' ) : 'none' ),
		'overlay'     => null === $uplifters_site_builder_blocks_overlay ? null : 'rgba(0, 0, 0, ' . ( $uplifters_site_builder_blocks_overlay / 100 ) . ')',
	);

	foreach ( $uplifters_site_builder_blocks_look as $uplifters_site_builder_blocks_look_name => $uplifters_site_builder_blocks_look_value ) {
		if ( null !== $uplifters_site_builder_blocks_look_value && $uplifters_site_builder_blocks_look_value !== $uplifters_site_builder_blocks_shown_look[ $uplifters_site_builder_blocks_look_name ] ) {
			$uplifters_site_builder_blocks_look_rules[ $uplifters_site_builder_blocks_device ][] = '--uplifters-site-builder-blocks-block-on-background-' . $uplifters_site_builder_blocks_look_name . ':' . $uplifters_site_builder_blocks_look_value;
			$uplifters_site_builder_blocks_shown_look[ $uplifters_site_builder_blocks_look_name ] = $uplifters_site_builder_blocks_look_value;
		}
	}
}

// The rule's own class, at the same widths as style.scss.
$uplifters_site_builder_blocks_look_class = '';

if ( $uplifters_site_builder_blocks_look_rules ) {
	$uplifters_site_builder_blocks_look_class = wp_unique_id( 'uplifters-site-builder-blocks-block-on-background-' );
	$uplifters_site_builder_blocks_look_css   = '';

	foreach ( array( 'desktop' => '', 'tablet' => '@media (max-width:1024px)', 'mobile' => '@media (max-width:767px)' ) as $uplifters_site_builder_blocks_device => $uplifters_site_builder_blocks_media ) {
		if ( empty( $uplifters_site_builder_blocks_look_rules[ $uplifters_site_builder_blocks_device ] ) ) {
			continue;
		}

		$uplifters_site_builder_blocks_rule = '.uplifters-site-builder-blocks-block-on-background.' . $uplifters_site_builder_blocks_look_class . '{' . implode( ';', $uplifters_site_builder_blocks_look_rules[ $uplifters_site_builder_blocks_device ] ) . '}';

		$uplifters_site_builder_blocks_look_css .= '' === $uplifters_site_builder_blocks_media ? $uplifters_site_builder_blocks_rule : $uplifters_site_builder_blocks_media . '{' . $uplifters_site_builder_blocks_rule . '}';
	}

	\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_look_css );
}

$uplifters_site_builder_blocks_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class' => trim( 'uplifters-site-builder-blocks-block-on-background ' . $uplifters_site_builder_blocks_look_class . implode( '', $uplifters_site_builder_blocks_width_classes ) ),
		'style' => implode( '; ', $uplifters_site_builder_blocks_inline_styles ) . ';',
	)
);
?>
<div <?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_wrapper_attributes, array() );
?>>
	<div
		class="uplifters-site-builder-blocks-block-on-background__overlay"
		aria-hidden="true"
	></div>

	<div class="uplifters-site-builder-blocks-block-on-background__content">
		<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Already-rendered inner block markup. ?>
	</div>
</div>
