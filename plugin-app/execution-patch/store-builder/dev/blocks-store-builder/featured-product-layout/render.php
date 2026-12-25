<?php
/**
 * Server-side render callback for the Featured Product Layout block.
 *
 * The block is a template of ordinary blocks, each of which renders itself:
 * Group Layout, holding a Column Layout (Advanced Heading and Button) and a Row
 * Layout (Featured Product). This only wraps them and sets the header row apart:
 * its two columns centered against each other, with a line under them.
 *
 * The View all button is put together with the shop's Featured Products
 * address (?featured_product=<featured|on-sale|ids>, see FeaturedProduct) when
 * the block is inserted. Its value is kept in step here with the Featured
 * Product block's own Source setting, so the page the button leads to lists
 * the products the block features, however that setting is changed later.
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
 * What the Featured Product block inside features, as the shop's
 * ?featured_product= value: 'featured' (also when it is not set), 'on-sale', or
 * the ids of the products it picked (as many as it shows), looked for through
 * the layers.
 */
$uplifters_site_builder_blocks_featured_product_layout_value_in = static function ( array $inner_blocks ) use ( &$uplifters_site_builder_blocks_featured_product_layout_value_in ): ?string {
	foreach ( $inner_blocks as $uplifters_site_builder_blocks_featured_product_layout_inner ) {
		if ( 'uplifters-site-builder-blocks/featured-product' === ( $uplifters_site_builder_blocks_featured_product_layout_inner['blockName'] ?? '' ) ) {
			$uplifters_site_builder_blocks_featured_product_layout_attrs  = (array) ( $uplifters_site_builder_blocks_featured_product_layout_inner['attrs'] ?? array() );
			$uplifters_site_builder_blocks_featured_product_layout_source = (string) ( $uplifters_site_builder_blocks_featured_product_layout_attrs['source'] ?? 'featured' );

			if ( 'on-sale' === $uplifters_site_builder_blocks_featured_product_layout_source ) {
				return 'on-sale';
			}

			if ( 'picked' !== $uplifters_site_builder_blocks_featured_product_layout_source ) {
				return 'featured';
			}

			$uplifters_site_builder_blocks_featured_product_layout_number = $uplifters_site_builder_blocks_featured_product_layout_attrs['number'] ?? 3;
			$uplifters_site_builder_blocks_featured_product_layout_number = max( 1, min( 12, is_numeric( $uplifters_site_builder_blocks_featured_product_layout_number ) ? absint( $uplifters_site_builder_blocks_featured_product_layout_number ) : 3 ) );
			$uplifters_site_builder_blocks_featured_product_layout_ids    = array_slice( array_values( array_unique( array_filter( array_map( 'absint', (array) ( $uplifters_site_builder_blocks_featured_product_layout_attrs['productIds'] ?? array() ) ) ) ) ), 0, $uplifters_site_builder_blocks_featured_product_layout_number );

			return $uplifters_site_builder_blocks_featured_product_layout_ids ? implode( ',', $uplifters_site_builder_blocks_featured_product_layout_ids ) : 'featured';
		}

		$uplifters_site_builder_blocks_featured_product_layout_found = $uplifters_site_builder_blocks_featured_product_layout_value_in( (array) ( $uplifters_site_builder_blocks_featured_product_layout_inner['innerBlocks'] ?? array() ) );

		if ( null !== $uplifters_site_builder_blocks_featured_product_layout_found ) {
			return $uplifters_site_builder_blocks_featured_product_layout_found;
		}
	}

	return null;
};

$uplifters_site_builder_blocks_featured_product_layout_value   = $uplifters_site_builder_blocks_featured_product_layout_value_in( (array) ( $block->parsed_block['innerBlocks'] ?? array() ) );
$uplifters_site_builder_blocks_featured_product_layout_content = (string) $content;

if ( null !== $uplifters_site_builder_blocks_featured_product_layout_value ) {
	// esc_url() has written the "&" before the parameter as &#038;. The value is
	// letters, digits, commas and hyphens only.
	$uplifters_site_builder_blocks_featured_product_layout_content = (string) preg_replace( '/((?:\?|&#038;|&amp;|&)featured_product=)[A-Za-z0-9,%\-]+/', '${1}' . $uplifters_site_builder_blocks_featured_product_layout_value, $uplifters_site_builder_blocks_featured_product_layout_content );
}

$uplifters_site_builder_blocks_featured_product_layout_id     = wp_unique_id( 'uplifters-site-builder-blocks-featured-product-layout-' );
$uplifters_site_builder_blocks_featured_product_layout_header = '#' . $uplifters_site_builder_blocks_featured_product_layout_id . '>.uplifters-site-builder-blocks-group-layout>.column-layout';

$uplifters_site_builder_blocks_featured_product_layout_css  = '#' . $uplifters_site_builder_blocks_featured_product_layout_id . '{box-sizing:border-box;}';
$uplifters_site_builder_blocks_featured_product_layout_css .= '#' . $uplifters_site_builder_blocks_featured_product_layout_id . '.alignfull{padding-left:var(--wp--style--root--padding-left,0px);padding-right:var(--wp--style--root--padding-right,0px);}';
$uplifters_site_builder_blocks_featured_product_layout_css .= \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductHeadingLine::css( $uplifters_site_builder_blocks_featured_product_layout_header, $attributes );

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_featured_product_layout_css );

$uplifters_site_builder_blocks_featured_product_layout_wrapper = get_block_wrapper_attributes(
	array(
		'id'    => $uplifters_site_builder_blocks_featured_product_layout_id,
		'class' => 'uplifters-site-builder-blocks-featured-product-layout',
	)
);
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_featured_product_layout_wrapper, array() );
	?>
>
	<?php echo $uplifters_site_builder_blocks_featured_product_layout_content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Already-rendered inner block markup. ?>
</div>
