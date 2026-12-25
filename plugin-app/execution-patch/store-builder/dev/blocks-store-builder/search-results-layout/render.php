<?php
/**
 * Server-side render for Search Results Layout, the frame of the Uplifters
 * Product Search Results template (PageFrame).
 *
 * It belongs to a product search: on any other page it renders nothing.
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

if ( ! is_search() || 'product' !== get_query_var( 'post_type' ) ) {
	return;
}

\UpliftersSiteBuilderBlocks\CanvasPanel\PageFrame::render( $block, $attributes, $content );
