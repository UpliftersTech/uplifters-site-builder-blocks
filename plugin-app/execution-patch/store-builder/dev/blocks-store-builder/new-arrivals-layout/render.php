<?php
/**
 * Server-side render callback for the New Arrivals Layout block.
 *
 * The block is a template of ordinary blocks, each of which renders itself:
 * Group Layout, holding a Column Layout (Advanced Heading and Button) and a Row
 * Layout (New Arrivals). This only wraps them and sets the header row apart:
 * its two columns centered against each other, with a line under them.
 *
 * The View all button is put together with the shop's New Arrivals page's
 * address (?new_arrivals=<days>, see ProductNewArrivals) when the block is
 * inserted. Its days are kept in step here with the New Arrivals block's own
 * "days" setting, so the page the button leads to lists the products the
 * block calls new, however that setting is changed later.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Rendered inner blocks.
 * @var WP_Block $block      Block instance.
 *
 * @package UpliftersSiteBuilderBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/*
 * The days the New Arrivals block inside counts a product as new (30 unless set),
 * looked for through the layers.
 */
$uplifters_site_builder_blocks_new_arrivals_layout_days_in = static function ( array $inner_blocks ) use ( &$uplifters_site_builder_blocks_new_arrivals_layout_days_in ): ?int {
	foreach ( $inner_blocks as $uplifters_site_builder_blocks_new_arrivals_layout_inner ) {
		if ( 'uplifters-site-builder-blocks/new-arrivals' === ( $uplifters_site_builder_blocks_new_arrivals_layout_inner['blockName'] ?? '' ) ) {
			$uplifters_site_builder_blocks_new_arrivals_layout_value = $uplifters_site_builder_blocks_new_arrivals_layout_inner['attrs']['days'] ?? 30;

			return max( 1, min( 365, is_numeric( $uplifters_site_builder_blocks_new_arrivals_layout_value ) ? absint( $uplifters_site_builder_blocks_new_arrivals_layout_value ) : 30 ) );
		}

		$uplifters_site_builder_blocks_new_arrivals_layout_found = $uplifters_site_builder_blocks_new_arrivals_layout_days_in( (array) ( $uplifters_site_builder_blocks_new_arrivals_layout_inner['innerBlocks'] ?? array() ) );

		if ( null !== $uplifters_site_builder_blocks_new_arrivals_layout_found ) {
			return $uplifters_site_builder_blocks_new_arrivals_layout_found;
		}
	}

	return null;
};

$uplifters_site_builder_blocks_new_arrivals_layout_days    = $uplifters_site_builder_blocks_new_arrivals_layout_days_in( (array) ( $block->parsed_block['innerBlocks'] ?? array() ) );
$uplifters_site_builder_blocks_new_arrivals_layout_content = (string) $content;

if ( null !== $uplifters_site_builder_blocks_new_arrivals_layout_days ) {
	// esc_url() has written the "&" before the parameter as &#038;.
	$uplifters_site_builder_blocks_new_arrivals_layout_content = (string) preg_replace( '/((?:\?|&#038;|&amp;|&)new_arrivals=)\d+/', '${1}' . $uplifters_site_builder_blocks_new_arrivals_layout_days, $uplifters_site_builder_blocks_new_arrivals_layout_content );
}

$uplifters_site_builder_blocks_new_arrivals_layout_id     = wp_unique_id( 'uplifters-site-builder-blocks-new-arrivals-layout-' );
$uplifters_site_builder_blocks_new_arrivals_layout_header = '#' . $uplifters_site_builder_blocks_new_arrivals_layout_id . '>.uplifters-site-builder-blocks-group-layout>.column-layout';

$uplifters_site_builder_blocks_new_arrivals_layout_css  = '#' . $uplifters_site_builder_blocks_new_arrivals_layout_id . '{box-sizing:border-box;}';
$uplifters_site_builder_blocks_new_arrivals_layout_css .= '#' . $uplifters_site_builder_blocks_new_arrivals_layout_id . '.alignfull{padding-left:var(--wp--style--root--padding-left,0px);padding-right:var(--wp--style--root--padding-right,0px);}';
$uplifters_site_builder_blocks_new_arrivals_layout_css .= \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductHeadingLine::css( $uplifters_site_builder_blocks_new_arrivals_layout_header, $attributes );

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_new_arrivals_layout_css );

$uplifters_site_builder_blocks_new_arrivals_layout_wrapper = get_block_wrapper_attributes(
	array(
		'id'    => $uplifters_site_builder_blocks_new_arrivals_layout_id,
		'class' => 'uplifters-site-builder-blocks-new-arrivals-layout',
	)
);
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_new_arrivals_layout_wrapper, array() );
	?>
>
	<?php echo $uplifters_site_builder_blocks_new_arrivals_layout_content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Already-rendered inner block markup. ?>
</div>
