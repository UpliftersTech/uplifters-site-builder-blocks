<?php
/**
 * Server-side render callback for the Best Sellers Layout block.
 *
 * The block is a template of ordinary blocks, each of which renders itself:
 * Group Layout, holding a Column Layout (Advanced Heading and Button) and a Row
 * Layout (Best Sellers, without the heading and link it has of its own). This
 * only wraps them and sets the header row apart: its two columns centered
 * against each other, with a line under them.
 *
 * The View all button is put together with the shop's Best Sellers address
 * (?best_sellers=1, see ProductBestSellers) when the block is inserted.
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

$uplifters_site_builder_blocks_best_sellers_layout_id     = wp_unique_id( 'uplifters-site-builder-blocks-best-sellers-layout-' );
$uplifters_site_builder_blocks_best_sellers_layout_header = '#' . $uplifters_site_builder_blocks_best_sellers_layout_id . '>.uplifters-site-builder-blocks-group-layout>.column-layout';

$uplifters_site_builder_blocks_best_sellers_layout_css  = '#' . $uplifters_site_builder_blocks_best_sellers_layout_id . '{box-sizing:border-box;}';
$uplifters_site_builder_blocks_best_sellers_layout_css .= '#' . $uplifters_site_builder_blocks_best_sellers_layout_id . '.alignfull{padding-left:var(--wp--style--root--padding-left,0px);padding-right:var(--wp--style--root--padding-right,0px);}';
$uplifters_site_builder_blocks_best_sellers_layout_css .= \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductHeadingLine::css( $uplifters_site_builder_blocks_best_sellers_layout_header, $attributes );

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_best_sellers_layout_css );

$uplifters_site_builder_blocks_best_sellers_layout_wrapper = get_block_wrapper_attributes(
	array(
		'id'    => $uplifters_site_builder_blocks_best_sellers_layout_id,
		'class' => 'uplifters-site-builder-blocks-best-sellers-layout',
	)
);
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_best_sellers_layout_wrapper, array() );
	?>
>
	<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Already-rendered inner block markup. ?>
</div>
