<?php
/**
 * Server-side render callback for Uplifters Site & Store Builder PostsTitle block.
 *
 * In a template it prints the title of the post being viewed, in a Query Loop
 * the title of each of its posts, with the style set in the block.
 *
 * In a post's own content it is only a style controller (PostOwnContent).
 * edit.js saves the title style into the post's meta, the theme prints the
 * title, and nothing renders here.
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

$uplifters_site_builder_blocks_posts_title_id   = \UpliftersSiteBuilderBlocks\BlocksHelper\PostsEnhance\PostOwnContent::printed_post( $block );
$uplifters_site_builder_blocks_posts_title_text = $uplifters_site_builder_blocks_posts_title_id ? get_the_title( $uplifters_site_builder_blocks_posts_title_id ) : '';

if ( '' === $uplifters_site_builder_blocks_posts_title_text ) {
	return '';
}

$uplifters_site_builder_blocks_posts_title_device_css = static function ( string $device ) use ( $attributes ): string {
	$color = $attributes['titleColor'][ $device ] ?? '';
	$size  = $attributes['titleFontSize'][ $device ] ?? 0;
	$font  = $attributes['titleFontFamily'][ $device ] ?? 'inherit';

	// A hex color, rgb() or hsl() value, a palette variable or a color name.
	$is_safe_color = is_string( $color ) && preg_match( '/^(#[a-fA-F0-9]{3,8}|(rgb|rgba|hsl|hsla)\([0-9\s.,%\/+-]+\)|var\(--[a-zA-Z0-9_-]+\)|[a-zA-Z]+)$/', trim( $color ) );

	$css = $is_safe_color ? 'color:' . trim( $color ) . ';' : '';

	if ( is_numeric( $size ) && $size > 0 ) {
		$css .= 'font-size:' . (float) $size . 'px;';
	}

	$stack = \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack( $font );

	if ( $stack ) {
		$css .= 'font-family:' . $stack . ';';
		\UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::enqueue_for_family( $font );
	}

	return $css;
};

$uplifters_site_builder_blocks_posts_title_class = wp_unique_id( 'uplifters-site-builder-blocks-posts-title-' );
$uplifters_site_builder_blocks_posts_title_s     = '.' . $uplifters_site_builder_blocks_posts_title_class;

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue(
	$block,
	$uplifters_site_builder_blocks_posts_title_s . '{' . $uplifters_site_builder_blocks_posts_title_device_css( 'desktop' ) . '}'
	. '@media(max-width:1024px){' . $uplifters_site_builder_blocks_posts_title_s . '{' . $uplifters_site_builder_blocks_posts_title_device_css( 'tablet' ) . '}}'
	. '@media(max-width:767px){' . $uplifters_site_builder_blocks_posts_title_s . '{' . $uplifters_site_builder_blocks_posts_title_device_css( 'mobile' ) . '}}'
);

// The title of the page being viewed is its main heading; one in a loop is not.
$uplifters_site_builder_blocks_posts_title_tag = \UpliftersSiteBuilderBlocks\BlocksHelper\PostsEnhance\PostOwnContent::is_viewed_post( $uplifters_site_builder_blocks_posts_title_id ) ? 'h1' : 'h2';

$uplifters_site_builder_blocks_posts_title_wrapper = get_block_wrapper_attributes(
	array(
		'class' => 'uplifters-site-builder-blocks-posts-title ' . $uplifters_site_builder_blocks_posts_title_class,
	)
);
?>
<<?php echo esc_html( $uplifters_site_builder_blocks_posts_title_tag ); ?> <?php echo wp_kses( $uplifters_site_builder_blocks_posts_title_wrapper, array() ); // get_block_wrapper_attributes() has already escaped every value. ?>>
	<?php if ( ! empty( $attributes['linkTitle'] ) ) : ?>
		<a href="<?php echo esc_url( get_permalink( $uplifters_site_builder_blocks_posts_title_id ) ); ?>"><?php echo wp_kses_post( $uplifters_site_builder_blocks_posts_title_text ); ?></a>
	<?php else : ?>
		<?php echo wp_kses_post( $uplifters_site_builder_blocks_posts_title_text ); ?>
	<?php endif; ?>
</<?php echo esc_html( $uplifters_site_builder_blocks_posts_title_tag ); ?>>
