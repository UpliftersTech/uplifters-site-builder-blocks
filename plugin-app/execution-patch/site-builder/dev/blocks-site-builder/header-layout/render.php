<?php
/**
 * Server-side render for the Header Layout frame: the first layer of the
 * Uplifters Site Header template part (layout-frame.js). It saves only its
 * Group Layout; this wraps it and prints what belongs to the whole header:
 * staying at the top or bottom of the screen, and the shadow under it.
 *
 * Staying on screen: the template part around the header is no taller than
 * the header, so position: sticky goes on the part (or the theme's header)
 * that holds it, found with :has(). On phones a header kept at the top
 * touches the top of the screen, with no admin-bar offset.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    The rendered Group Layout.
 * @var WP_Block $block      Block instance.
 *
 * @package UpliftersSiteBuilderBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$uplifters_site_builder_blocks_header_frame_top    = ! empty( $attributes['stickyTop'] );
$uplifters_site_builder_blocks_header_frame_bottom = ! $uplifters_site_builder_blocks_header_frame_top && ! empty( $attributes['stickyBottom'] );
$uplifters_site_builder_blocks_header_frame_class  = wp_unique_id( 'uplifters-site-builder-blocks-header-layout-' );
$uplifters_site_builder_blocks_header_frame_s      = '.uplifters-site-builder-blocks-header-layout.' . $uplifters_site_builder_blocks_header_frame_class;
$uplifters_site_builder_blocks_header_frame_part   = 'body :where(header,.wp-block-template-part,.wp-site-blocks>header):has(' . $uplifters_site_builder_blocks_header_frame_s . ')';
$uplifters_site_builder_blocks_header_frame_lock   = 'position:sticky !important;z-index:9999 !important;overflow:visible !important;transform:none !important;contain:none !important;isolation:isolate !important;';

$uplifters_site_builder_blocks_header_frame_css = $uplifters_site_builder_blocks_header_frame_s . '{box-sizing:border-box;min-width:0;position:relative;}';

if ( $uplifters_site_builder_blocks_header_frame_top ) {
	$uplifters_site_builder_blocks_header_frame_css .= $uplifters_site_builder_blocks_header_frame_part . '{' . $uplifters_site_builder_blocks_header_frame_lock . 'top:var(--wp-admin--admin-bar--height,0px) !important;}';
	$uplifters_site_builder_blocks_header_frame_css .= '@media (max-width:767px){' . $uplifters_site_builder_blocks_header_frame_part . '{top:0 !important;margin-top:0 !important;}}';
} elseif ( $uplifters_site_builder_blocks_header_frame_bottom ) {
	$uplifters_site_builder_blocks_header_frame_css .= $uplifters_site_builder_blocks_header_frame_part . '{' . $uplifters_site_builder_blocks_header_frame_lock . 'bottom:0 !important;}';
}

// The shadow under the header, for each device; a device without a value of its own takes the larger screen's.
$uplifters_site_builder_blocks_header_frame_shadow = is_array( $attributes['shadow'] ?? null ) ? $attributes['shadow'] : array();
$uplifters_site_builder_blocks_header_frame_last   = 0;

foreach ( array( 'desktop' => '', 'tablet' => '@media (max-width:1024px){', 'mobile' => '@media (max-width:767px){' ) as $uplifters_site_builder_blocks_header_frame_device => $uplifters_site_builder_blocks_header_frame_media ) {
	$uplifters_site_builder_blocks_header_frame_value = $uplifters_site_builder_blocks_header_frame_shadow[ $uplifters_site_builder_blocks_header_frame_device ] ?? null;
	$uplifters_site_builder_blocks_header_frame_value = is_numeric( $uplifters_site_builder_blocks_header_frame_value ) ? max( 0, min( 60, (int) $uplifters_site_builder_blocks_header_frame_value ) ) : $uplifters_site_builder_blocks_header_frame_last;
	$uplifters_site_builder_blocks_header_frame_last  = $uplifters_site_builder_blocks_header_frame_value;
	$uplifters_site_builder_blocks_header_frame_rule  = $uplifters_site_builder_blocks_header_frame_value
		? 'box-shadow:0 ' . $uplifters_site_builder_blocks_header_frame_value . 'px ' . ( $uplifters_site_builder_blocks_header_frame_value * 3 ) . 'px rgba(0,0,0,0.18);'
		: 'box-shadow:none;';

	$uplifters_site_builder_blocks_header_frame_css .= $uplifters_site_builder_blocks_header_frame_media . $uplifters_site_builder_blocks_header_frame_s . '{' . $uplifters_site_builder_blocks_header_frame_rule . '}' . ( '' !== $uplifters_site_builder_blocks_header_frame_media ? '}' : '' );
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_header_frame_css );

$uplifters_site_builder_blocks_header_frame_sticky_class = 'is-uplifters-site-builder-blocks-not-sticky';

if ( $uplifters_site_builder_blocks_header_frame_top ) {
	$uplifters_site_builder_blocks_header_frame_sticky_class = 'is-uplifters-site-builder-blocks-sticky-top';
} elseif ( $uplifters_site_builder_blocks_header_frame_bottom ) {
	$uplifters_site_builder_blocks_header_frame_sticky_class = 'is-uplifters-site-builder-blocks-sticky-bottom';
}

$uplifters_site_builder_blocks_header_frame_attributes = get_block_wrapper_attributes(
	array(
		'class' => 'uplifters-site-builder-blocks-header-layout ' . $uplifters_site_builder_blocks_header_frame_sticky_class . ' ' . $uplifters_site_builder_blocks_header_frame_class,
	)
);
?>
<div <?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_header_frame_attributes, array() );
?>>
	<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Already-rendered inner block markup. ?>
</div>
