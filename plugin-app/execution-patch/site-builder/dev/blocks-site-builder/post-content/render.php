<?php
/**
 * Server-side render callback for the Post Content block: the body of the post
 * being viewed, as WordPress's own Post Content block prints it. For a
 * password-protected post, get_the_content() returns the password form. The
 * font and the colors are the theme's until the block has its own.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Saved block content.
 * @var WP_Block $block      Block instance.
 *
 * @package UpliftersSiteBuilderBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/*
 * Inside a post's own content this block would print that content, which holds
 * this block, without end.
 */
if ( empty( $block->context['postId'] ) || doing_filter( 'the_content' ) ) {
	return '';
}

// No post argument, so that the_preview applies to the post in the main loop.
$uplifters_site_builder_blocks_post_content_body = get_the_content();

if ( ( $attributes['showPageLinks'] ?? true ) && has_block( 'core/nextpage' ) ) {
	$uplifters_site_builder_blocks_post_content_body .= wp_link_pages( array( 'echo' => 0 ) );
}

// phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WordPress's own filter.
$uplifters_site_builder_blocks_post_content_body = apply_filters( 'the_content', str_replace( ']]>', ']]&gt;', $uplifters_site_builder_blocks_post_content_body ) );

if ( '' === trim( $uplifters_site_builder_blocks_post_content_body ) ) {
	return '';
}

$uplifters_site_builder_blocks_post_content_class = wp_unique_id( 'uplifters-site-builder-blocks-post-content-' );
$uplifters_site_builder_blocks_post_content_css   = '';

foreach ( array( 'desktop' => '', 'tablet' => '@media (max-width:1024px)', 'mobile' => '@media (max-width:767px)' ) as $uplifters_site_builder_blocks_device => $uplifters_site_builder_blocks_media ) {
	$uplifters_site_builder_blocks_own    = static fn( string $key ) => is_array( $attributes[ $key ] ?? null ) ? ( $attributes[ $key ][ $uplifters_site_builder_blocks_device ] ?? '' ) : '';
	$uplifters_site_builder_blocks_font   = $uplifters_site_builder_blocks_own( 'fontFamily' );
	$uplifters_site_builder_blocks_stack  = '' === $uplifters_site_builder_blocks_font ? '' : \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack( $uplifters_site_builder_blocks_font );
	$uplifters_site_builder_blocks_size   = \UpliftersSiteBuilderBlocks\BlocksRoute\BlockValues::number( $uplifters_site_builder_blocks_own( 'fontSize' ), 0, 12, 40 );
	$uplifters_site_builder_blocks_height = $uplifters_site_builder_blocks_own( 'lineHeight' );
	$uplifters_site_builder_blocks_text   = \UpliftersSiteBuilderBlocks\BlocksRoute\BlockValues::color( $uplifters_site_builder_blocks_own( 'textColor' ), '' );
	$uplifters_site_builder_blocks_link   = \UpliftersSiteBuilderBlocks\BlocksRoute\BlockValues::color( $uplifters_site_builder_blocks_own( 'linkColor' ), '' );

	if ( '' !== $uplifters_site_builder_blocks_stack ) {
		\UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::enqueue_for_family( $uplifters_site_builder_blocks_font );
	}

	$uplifters_site_builder_blocks_body  = '' === $uplifters_site_builder_blocks_stack ? '' : 'font-family:' . $uplifters_site_builder_blocks_stack . ';';
	$uplifters_site_builder_blocks_body .= $uplifters_site_builder_blocks_size ? 'font-size:' . $uplifters_site_builder_blocks_size . 'px;' : '';
	$uplifters_site_builder_blocks_body .= is_numeric( $uplifters_site_builder_blocks_height ) ? 'line-height:' . max( 1, min( 3, (float) $uplifters_site_builder_blocks_height ) ) . ';' : '';
	$uplifters_site_builder_blocks_body .= '' === $uplifters_site_builder_blocks_text ? '' : 'color:' . $uplifters_site_builder_blocks_text . ';';

	// Links in the text only: buttons and other blocks' links have a class of their own.
	$uplifters_site_builder_blocks_rules  = '' === $uplifters_site_builder_blocks_body ? '' : '.' . $uplifters_site_builder_blocks_post_content_class . '{' . $uplifters_site_builder_blocks_body . '}';
	$uplifters_site_builder_blocks_rules .= '' === $uplifters_site_builder_blocks_link ? '' : '.' . $uplifters_site_builder_blocks_post_content_class . ' a:not([class]){color:' . $uplifters_site_builder_blocks_link . ';}';

	if ( '' !== $uplifters_site_builder_blocks_rules ) {
		$uplifters_site_builder_blocks_post_content_css .= '' === $uplifters_site_builder_blocks_media ? $uplifters_site_builder_blocks_rules : $uplifters_site_builder_blocks_media . '{' . $uplifters_site_builder_blocks_rules . '}';
	}
}

if ( '' !== $uplifters_site_builder_blocks_post_content_css ) {
	\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_post_content_css );
}

$uplifters_site_builder_blocks_post_content_wrapper = get_block_wrapper_attributes(
	array(
		'class' => 'entry-content uplifters-site-builder-blocks-post-content' . ( '' === $uplifters_site_builder_blocks_post_content_css ? '' : ' ' . $uplifters_site_builder_blocks_post_content_class ),
	)
);
?>
<div <?php echo wp_kses( $uplifters_site_builder_blocks_post_content_wrapper, array() ); // get_block_wrapper_attributes() has already escaped every value. ?>>
	<?php echo $uplifters_site_builder_blocks_post_content_body; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Already filtered by the_content, as in WordPress's own Post Content block. ?>
</div>
