<?php
/**
 * Server-side render for Single Product Layout, the frame of the Uplifters
 * Single Product template (PageFrame).
 *
 * It stands where WooCommerce's own blocks do in WooCommerce's template, so it
 * also does what they did:
 * - a password-protected product shows the password form in place of the page.
 *   WooCommerce swaps only its own blocks for the form
 *   (SingleProductTemplate::add_password_form());
 * - the product's structured data, which WooCommerce builds on
 *   woocommerce_single_product_summary, fired only by its own blocks.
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

$uplifters_site_builder_blocks_single_product_layout_product = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductContext::product( $block );

if ( $uplifters_site_builder_blocks_single_product_layout_product ) {
	$uplifters_site_builder_blocks_single_product_layout_id = $uplifters_site_builder_blocks_single_product_layout_product->get_id();

	if ( post_password_required( $uplifters_site_builder_blocks_single_product_layout_id ) ) {
		$content = get_the_password_form( $uplifters_site_builder_blocks_single_product_layout_id );
	} elseif (
		is_product()
		&& get_queried_object_id() === $uplifters_site_builder_blocks_single_product_layout_id
		&& ! did_action( 'woocommerce_single_product_summary' )
		&& isset( WC()->structured_data )
	) {
		WC()->structured_data->generate_product_data( $uplifters_site_builder_blocks_single_product_layout_product );
	}
}

\UpliftersSiteBuilderBlocks\CanvasPanel\PageFrame::render( $block, $attributes, $content );
