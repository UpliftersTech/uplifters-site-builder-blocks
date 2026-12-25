<?php
/**
 * Server-side render for the Post Tags block: the tags of the post being
 * viewed, each one a link to its tag page. A post without tags prints nothing,
 * so the block leaves no empty row in a layout.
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

if ( ! function_exists( 'uplifters_site_builder_blocks_post_tags_responsive_value' ) ) {
	function uplifters_site_builder_blocks_post_tags_responsive_value( $value, string $device, $fallback = '' ) {
		if ( is_array( $value ) ) {
			foreach ( array( $device, 'desktop', 'tablet', 'mobile' ) as $candidate ) {
				if ( array_key_exists( $candidate, $value ) && '' !== $value[ $candidate ] && null !== $value[ $candidate ] ) {
					return $value[ $candidate ];
				}
			}

			return $fallback;
		}

		return ( null !== $value && '' !== $value ) ? $value : $fallback;
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_post_tags_color' ) ) {
	function uplifters_site_builder_blocks_post_tags_color( $value, string $fallback ): string {
		$value = is_string( $value ) ? trim( $value ) : '';

		// A hex color, rgb() or hsl() value, a palette variable or a color name.
		return preg_match( '/^(#[a-fA-F0-9]{3,8}|(rgb|rgba|hsl|hsla)\([0-9\s.,%\/+-]+\)|var\(--[a-zA-Z0-9_-]+\)|[a-zA-Z]+)$/', $value ) ? $value : $fallback;
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_post_tags_device_css' ) ) {
	function uplifters_site_builder_blocks_post_tags_device_css( string $selector, array $attributes, string $device ): string {
		$value = static function ( string $key, $fallback ) use ( $attributes, $device ) {
			return uplifters_site_builder_blocks_post_tags_responsive_value( $attributes[ $key ] ?? null, $device, $fallback );
		};
		$px    = static function ( string $key, float $fallback ) use ( $value ): string {
			return max( 0, (float) $value( $key, $fallback ) ) . 'px';
		};
		$color = static function ( string $key, string $fallback ) use ( $value ): string {
			return uplifters_site_builder_blocks_post_tags_color( $value( $key, $fallback ), $fallback );
		};

		$positions = array(
			'start'  => 'flex-start',
			'center' => 'center',
			'end'    => 'flex-end',
		);
		$position  = $positions[ $value( 'position', 'start' ) ] ?? 'flex-start';
		$weight    = min( 900, max( 100, (int) ( round( (int) $value( 'fontWeight', 500 ) / 100 ) * 100 ) ) );
		$font      = \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack( $value( 'fontFamily', 'inherit' ) ) ?: 'inherit';

		$css  = $selector . '{gap:' . $px( 'gap', 8 ) . ';justify-content:' . $position . ';font-size:' . $px( 'fontSize', 14 ) . ';font-weight:' . $weight . ';font-family:' . $font . ';}';
		$css .= $selector . ' .uplifters-site-builder-blocks-post-tags-label{display:' . ( $value( 'showLabel', true ) ? 'inline' : 'none' ) . ';color:' . $color( 'labelColor', '#111827' ) . ';}';
		$css .= $selector . ' .uplifters-site-builder-blocks-post-tags-link{';
		$css .= 'border-color:' . $color( 'borderColor', '#e5e7eb' ) . ';';
		$css .= 'border-radius:' . $px( 'tagRadius', 999 ) . ';';
		$css .= 'padding:' . $px( 'tagPaddingY', 6 ) . ' ' . $px( 'tagPaddingX', 12 ) . ';';
		$css .= 'background-color:' . $color( 'backgroundColor', '#f3f4f6' ) . ';';
		$css .= 'color:' . $color( 'textColor', '#374151' ) . ';';
		$css .= '}';
		$css .= $selector . ' .uplifters-site-builder-blocks-post-tags-link:hover,' . $selector . ' .uplifters-site-builder-blocks-post-tags-link:focus-visible{';
		$css .= 'border-color:' . $color( 'hoverBorderColor', '#111827' ) . ';';
		$css .= 'background-color:' . $color( 'hoverBackgroundColor', '#111827' ) . ';';
		$css .= 'color:' . $color( 'hoverTextColor', '#ffffff' ) . ';';
		$css .= '}';

		return $css;
	}
}

$uplifters_site_builder_blocks_post_tags_post_id = (int) ( $block->context['postId'] ?? get_the_ID() );
$uplifters_site_builder_blocks_post_tags_terms   = $uplifters_site_builder_blocks_post_tags_post_id ? get_the_terms( $uplifters_site_builder_blocks_post_tags_post_id, 'post_tag' ) : false;

if ( empty( $uplifters_site_builder_blocks_post_tags_terms ) || is_wp_error( $uplifters_site_builder_blocks_post_tags_terms ) ) {
	return '';
}

$uplifters_site_builder_blocks_post_tags_id = wp_unique_id( 'uplifters-site-builder-blocks-post-tags-' );
$uplifters_site_builder_blocks_post_tags_s  = '#' . $uplifters_site_builder_blocks_post_tags_id;

$uplifters_site_builder_blocks_post_tags_css  = $uplifters_site_builder_blocks_post_tags_s . '{display:flex;flex-wrap:wrap;align-items:center;box-sizing:border-box;}';
$uplifters_site_builder_blocks_post_tags_css .= $uplifters_site_builder_blocks_post_tags_s . ' .uplifters-site-builder-blocks-post-tags-list{display:flex;flex-wrap:wrap;gap:inherit;justify-content:inherit;margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_post_tags_css .= $uplifters_site_builder_blocks_post_tags_s . ' .uplifters-site-builder-blocks-post-tags-list li{margin:0;}';
$uplifters_site_builder_blocks_post_tags_css .= $uplifters_site_builder_blocks_post_tags_s . ' .uplifters-site-builder-blocks-post-tags-link{display:inline-block;box-sizing:border-box;border-width:1px;border-style:solid;line-height:1.2;text-decoration:none;overflow-wrap:anywhere;transition:color .18s ease,background-color .18s ease,border-color .18s ease;}';
$uplifters_site_builder_blocks_post_tags_css .= uplifters_site_builder_blocks_post_tags_device_css( $uplifters_site_builder_blocks_post_tags_s, $attributes, 'desktop' );
$uplifters_site_builder_blocks_post_tags_css .= '@media(max-width:1024px){' . uplifters_site_builder_blocks_post_tags_device_css( $uplifters_site_builder_blocks_post_tags_s, $attributes, 'tablet' ) . '}';
$uplifters_site_builder_blocks_post_tags_css .= '@media(max-width:767px){' . uplifters_site_builder_blocks_post_tags_device_css( $uplifters_site_builder_blocks_post_tags_s, $attributes, 'mobile' ) . '}';

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_post_tags_css );

$uplifters_site_builder_blocks_post_tags_label = trim( (string) ( $attributes['label'] ?? '' ) );

$uplifters_site_builder_blocks_post_tags_wrapper = get_block_wrapper_attributes(
	array(
		'id'    => $uplifters_site_builder_blocks_post_tags_id,
		'class' => 'uplifters-site-builder-blocks-post-tags',
	)
);
?>
<div <?php echo wp_kses( $uplifters_site_builder_blocks_post_tags_wrapper, array() ); // get_block_wrapper_attributes() has already escaped every value. ?>>
	<?php if ( '' !== $uplifters_site_builder_blocks_post_tags_label ) : ?>
		<span class="uplifters-site-builder-blocks-post-tags-label"><?php echo esc_html( $uplifters_site_builder_blocks_post_tags_label ); ?></span>
	<?php endif; ?>
	<ul class="uplifters-site-builder-blocks-post-tags-list" aria-label="<?php esc_attr_e( 'Post tags', 'uplifters-site-builder-blocks' ); ?>">
		<?php foreach ( $uplifters_site_builder_blocks_post_tags_terms as $uplifters_site_builder_blocks_post_tags_term ) : ?>
			<?php $uplifters_site_builder_blocks_post_tags_link = get_term_link( $uplifters_site_builder_blocks_post_tags_term ); ?>
			<?php if ( ! is_wp_error( $uplifters_site_builder_blocks_post_tags_link ) ) : ?>
				<li><a class="uplifters-site-builder-blocks-post-tags-link" href="<?php echo esc_url( $uplifters_site_builder_blocks_post_tags_link ); ?>" rel="tag"><?php echo esc_html( $uplifters_site_builder_blocks_post_tags_term->name ); ?></a></li>
			<?php endif; ?>
		<?php endforeach; ?>
	</ul>
</div>
