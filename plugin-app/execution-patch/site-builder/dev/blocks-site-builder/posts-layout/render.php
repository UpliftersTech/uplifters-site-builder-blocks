<?php
/**
 * Server-side render for Single Post Layout, the frame of the Uplifters Single
 * Post template (PageFrame).
 *
 * A password-protected post shows the password form in place of the page,
 * which would otherwise show its comments and related posts.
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

/*
 * A single view only: on the blog, an archive or a search there is no one
 * post to show. is_singular() rather than is_singular( 'post' ): a Single Posts
 * template also serves attachment pages and custom post types without a
 * template of their own.
 */
if ( ! is_singular() ) {
	return;
}

$uplifters_site_builder_blocks_posts_layout_id = (int) ( $block->context['postId'] ?? get_the_ID() );

\UpliftersSiteBuilderBlocks\CanvasPanel\PageFrame::render(
	$block,
	$attributes,
	post_password_required( $uplifters_site_builder_blocks_posts_layout_id ) ? get_the_password_form( $uplifters_site_builder_blocks_posts_layout_id ) : $content
);
