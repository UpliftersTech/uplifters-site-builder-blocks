<?php
/**
 * Server-side render for Product Catalog Layout, the frame of the Uplifters
 * Product Catalog template (PageFrame).
 *
 * It stands where WooCommerce's own blocks do in WooCommerce's template, so
 * when the shop is the front page it also gives the site's structured data,
 * which WooCommerce builds on woocommerce_before_main_content, fired only by
 * its own blocks. The breadcrumb's data comes with the Shop Banner's trail.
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

if (
	is_shop()
	&& is_front_page()
	&& ! did_action( 'woocommerce_before_main_content' )
	&& isset( WC()->structured_data )
) {
	WC()->structured_data->generate_website_data();
}

\UpliftersSiteBuilderBlocks\CanvasPanel\PageFrame::render( $block, $attributes, $content );
