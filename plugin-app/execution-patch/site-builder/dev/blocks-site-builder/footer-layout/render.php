<?php
/**
 * Server-side render for the Footer Layout frame: the first layer of the
 * Uplifters Site Footer template part (layout-frame.js). It saves only its
 * Group Layout; this wraps it and prints the shadow over the footer, the one
 * setting that belongs to the whole footer.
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

$uplifters_site_builder_blocks_footer_frame_class = wp_unique_id( 'uplifters-site-builder-blocks-footer-layout-' );
$uplifters_site_builder_blocks_footer_frame_s     = '.uplifters-site-builder-blocks-footer-layout.' . $uplifters_site_builder_blocks_footer_frame_class;
$uplifters_site_builder_blocks_footer_frame_css   = $uplifters_site_builder_blocks_footer_frame_s . '{box-sizing:border-box;min-width:0;position:relative;}';

// The shadow over the footer, for each device; a device without a value of its own takes the larger screen's.
$uplifters_site_builder_blocks_footer_frame_shadow = is_array( $attributes['shadow'] ?? null ) ? $attributes['shadow'] : array();
$uplifters_site_builder_blocks_footer_frame_last   = 0;

foreach ( array( 'desktop' => '', 'tablet' => '@media (max-width:1024px){', 'mobile' => '@media (max-width:767px){' ) as $uplifters_site_builder_blocks_footer_frame_device => $uplifters_site_builder_blocks_footer_frame_media ) {
	$uplifters_site_builder_blocks_footer_frame_value = $uplifters_site_builder_blocks_footer_frame_shadow[ $uplifters_site_builder_blocks_footer_frame_device ] ?? null;
	$uplifters_site_builder_blocks_footer_frame_value = is_numeric( $uplifters_site_builder_blocks_footer_frame_value ) ? max( 0, min( 60, (int) $uplifters_site_builder_blocks_footer_frame_value ) ) : $uplifters_site_builder_blocks_footer_frame_last;
	$uplifters_site_builder_blocks_footer_frame_last  = $uplifters_site_builder_blocks_footer_frame_value;
	$uplifters_site_builder_blocks_footer_frame_rule  = $uplifters_site_builder_blocks_footer_frame_value
		? 'box-shadow:0 -' . $uplifters_site_builder_blocks_footer_frame_value . 'px ' . ( $uplifters_site_builder_blocks_footer_frame_value * 3 ) . 'px rgba(0,0,0,0.18);'
		: 'box-shadow:none;';

	$uplifters_site_builder_blocks_footer_frame_css .= $uplifters_site_builder_blocks_footer_frame_media . $uplifters_site_builder_blocks_footer_frame_s . '{' . $uplifters_site_builder_blocks_footer_frame_rule . '}' . ( '' !== $uplifters_site_builder_blocks_footer_frame_media ? '}' : '' );
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_footer_frame_css );

$uplifters_site_builder_blocks_footer_frame_attributes = get_block_wrapper_attributes(
	array(
		'class' => 'uplifters-site-builder-blocks-footer-layout ' . $uplifters_site_builder_blocks_footer_frame_class,
	)
);
?>
<div <?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_footer_frame_attributes, array() );
?>>
	<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Already-rendered inner block markup. ?>
</div>
