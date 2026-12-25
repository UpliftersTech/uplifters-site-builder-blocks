<?php
/**
 * Server-side render callback for Uplifters Site & Store Builder PostsFeaturedImage block.
 *
 * In a template it prints the featured image of the post being viewed, in a
 * Query Loop that of each of its posts, with the style set in the block, or
 * nothing for a post without one.
 *
 * In a post's own content it is only a style controller (PostOwnContent).
 * edit.js saves the image style into the post's meta, the theme prints the
 * image, and nothing renders here.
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

$uplifters_site_builder_blocks_posts_image_id   = \UpliftersSiteBuilderBlocks\BlocksHelper\PostsEnhance\PostOwnContent::printed_post( $block );
$uplifters_site_builder_blocks_posts_image_html = $uplifters_site_builder_blocks_posts_image_id ? get_the_post_thumbnail( $uplifters_site_builder_blocks_posts_image_id, 'full' ) : '';

if ( '' === $uplifters_site_builder_blocks_posts_image_html ) {
	return '';
}

$uplifters_site_builder_blocks_posts_image_number = static function ( $value, $min, $max, $fallback ) {
	return is_numeric( $value ) ? max( $min, min( $max, (float) $value ) ) : $fallback;
};

// A hex color, rgb() or hsl() value, a palette variable or a color name.
$uplifters_site_builder_blocks_posts_image_bg = trim( (string) ( $attributes['imageBackgroundColor'] ?? '' ) );
$uplifters_site_builder_blocks_posts_image_bg = preg_match( '/^(#[a-fA-F0-9]{3,8}|(rgb|rgba|hsl|hsla)\([0-9\s.,%\/+-]+\)|var\(--[a-zA-Z0-9_-]+\)|[a-zA-Z]+)$/', $uplifters_site_builder_blocks_posts_image_bg ) ? $uplifters_site_builder_blocks_posts_image_bg : 'transparent';

$uplifters_site_builder_blocks_posts_image_class = wp_unique_id( 'uplifters-site-builder-blocks-posts-featured-image-' );

// Empty keeps the image's own shape.
$uplifters_site_builder_blocks_posts_image_ratio = (string) ( $attributes['imageAspectRatio'] ?? '' );
$uplifters_site_builder_blocks_posts_image_ratio = in_array( $uplifters_site_builder_blocks_posts_image_ratio, array( '16/9', '3/2', '4/3', '1/1' ), true )
	? '.' . $uplifters_site_builder_blocks_posts_image_class . ' img{aspect-ratio:' . $uplifters_site_builder_blocks_posts_image_ratio . ';object-fit:cover;}'
	: '';

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue(
	$block,
	$uplifters_site_builder_blocks_posts_image_ratio
	. '.' . $uplifters_site_builder_blocks_posts_image_class . '{'
	. 'background-color:' . $uplifters_site_builder_blocks_posts_image_bg . ';'
	. 'border-radius:' . $uplifters_site_builder_blocks_posts_image_number( $attributes['imageBorderRadius'] ?? 12, 0, 200, 12 ) . 'px;'
	. 'box-shadow:'
	. $uplifters_site_builder_blocks_posts_image_number( $attributes['imageShadowX'] ?? 0, -100, 100, 0 ) . 'px '
	. $uplifters_site_builder_blocks_posts_image_number( $attributes['imageShadowY'] ?? 10, -100, 100, 10 ) . 'px '
	. $uplifters_site_builder_blocks_posts_image_number( $attributes['imageShadowBlur'] ?? 30, 0, 200, 30 ) . 'px '
	. $uplifters_site_builder_blocks_posts_image_number( $attributes['imageShadowSpread'] ?? 0, -100, 100, 0 ) . 'px '
	. 'rgba(0,0,0,' . $uplifters_site_builder_blocks_posts_image_number( $attributes['imageShadowOpacity'] ?? 0.18, 0, 1, 0.18 ) . ');'
	. '}'
);

$uplifters_site_builder_blocks_posts_image_wrapper = get_block_wrapper_attributes(
	array(
		'class' => 'uplifters-site-builder-blocks-posts-featured-image ' . $uplifters_site_builder_blocks_posts_image_class,
	)
);
?>
<figure <?php echo wp_kses( $uplifters_site_builder_blocks_posts_image_wrapper, array() ); // get_block_wrapper_attributes() has already escaped every value. ?>>
	<?php echo wp_kses( $uplifters_site_builder_blocks_posts_image_html, \UpliftersSiteBuilderBlocks\SecurityLayer\SecuritySanitizer::rendered_block_allowed_html() ); ?>
</figure>
