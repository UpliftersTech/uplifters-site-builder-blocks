<?php
/**
 * Server-side render for Cart Layout, the frame of the Uplifters Cart template
 * (PageFrame).
 *
 * It takes the place of WooCommerce's Cart Page wrapper. That wrapper's Store
 * Notices has no place here: the Full Cart block prints WooCommerce's queued
 * messages itself.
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
