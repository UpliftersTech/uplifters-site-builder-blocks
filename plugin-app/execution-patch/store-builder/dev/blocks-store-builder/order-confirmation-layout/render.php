<?php
/**
 * Server-side render for Order Confirmation Layout, the frame of the Uplifters
 * Order Confirmation template (PageFrame).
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

\UpliftersSiteBuilderBlocks\CanvasPanel\PageFrame::render( $block, $attributes, $content );
