<?php
/**
 * Server-side render callback for the Shop Banner block.
 *
 * A simple header for the shop and its archives (ShopArchive): on a product
 * category, tag or brand page, that term's name and description; on the shop
 * page, the shop page's title; on a product search, the words searched. The
 * title is the page's <h1>. WooCommerce's
 * breadcrumb trail and the number of products can show with it. Anywhere else
 * the block renders nothing.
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

if ( ! function_exists( 'is_shop' ) ) {
	return;
}

$uplifters_site_builder_blocks_shop_banner_archive = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\StoreEnhance\ShopArchive::current();

if ( null === $uplifters_site_builder_blocks_shop_banner_archive ) {
	return;
}

$uplifters_site_builder_blocks_shop_banner_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_shop_banner_prefix = 'uplifters-site-builder-blocks-shop-banner';

/*
 * Settings.
 */
$uplifters_site_builder_blocks_shop_banner_show_text  = ! isset( $attributes['showDescription'] ) || (bool) $attributes['showDescription'];
$uplifters_site_builder_blocks_shop_banner_show_trail = ! empty( $attributes['showBreadcrumb'] );
$uplifters_site_builder_blocks_shop_banner_show_count = ! empty( $attributes['showCount'] );

$uplifters_site_builder_blocks_shop_banner_description = $uplifters_site_builder_blocks_shop_banner_show_text ? trim( (string) $uplifters_site_builder_blocks_shop_banner_archive['description'] ) : '';

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_shop_banner_values   = array();
$uplifters_site_builder_blocks_shop_banner_previous = array(
	'bg'           => '#f3f4f6',
	'text'         => '#111827',
	'align'        => 'left',
	'padding'      => 24,
	'title_size'   => 28,
	'title_weight' => '700',
	'text_size'    => 15,
	'meta_size'    => 13,
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_shop_banner_device ) {
	$uplifters_site_builder_blocks_shop_banner_fallback = $uplifters_site_builder_blocks_shop_banner_previous;

	$uplifters_site_builder_blocks_shop_banner_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_shop_banner_util, $uplifters_site_builder_blocks_shop_banner_device, $uplifters_site_builder_blocks_shop_banner_fallback ) {
		return $uplifters_site_builder_blocks_shop_banner_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_shop_banner_device, $uplifters_site_builder_blocks_shop_banner_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_shop_banner_values[ $uplifters_site_builder_blocks_shop_banner_device ] = array(
		'bg'           => $uplifters_site_builder_blocks_shop_banner_util::color( $uplifters_site_builder_blocks_shop_banner_get( 'bgColor', 'bg' ), $uplifters_site_builder_blocks_shop_banner_fallback['bg'] ),
		'text'         => $uplifters_site_builder_blocks_shop_banner_util::color( $uplifters_site_builder_blocks_shop_banner_get( 'textColor', 'text' ), $uplifters_site_builder_blocks_shop_banner_fallback['text'] ),
		'align'        => $uplifters_site_builder_blocks_shop_banner_util::choice( $uplifters_site_builder_blocks_shop_banner_get( 'contentAlign', 'align' ), array_keys( $uplifters_site_builder_blocks_shop_banner_util::JUSTIFY ), $uplifters_site_builder_blocks_shop_banner_fallback['align'] ),
		'padding'      => $uplifters_site_builder_blocks_shop_banner_util::number( $uplifters_site_builder_blocks_shop_banner_get( 'padding', 'padding' ), $uplifters_site_builder_blocks_shop_banner_fallback['padding'], 0, 160 ),
		'title_font'   => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_shop_banner_util::responsive_value( $attributes, 'titleFontFamily', $uplifters_site_builder_blocks_shop_banner_device, 'inherit' )
		) ?: 'inherit',
		'title_size'   => $uplifters_site_builder_blocks_shop_banner_util::number( $uplifters_site_builder_blocks_shop_banner_get( 'titleFontSize', 'title_size' ), $uplifters_site_builder_blocks_shop_banner_fallback['title_size'], 16, 96 ),
		'title_weight' => $uplifters_site_builder_blocks_shop_banner_util::choice( (string) $uplifters_site_builder_blocks_shop_banner_get( 'titleFontWeight', 'title_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_shop_banner_fallback['title_weight'] ),
		'text_size'    => $uplifters_site_builder_blocks_shop_banner_util::number( $uplifters_site_builder_blocks_shop_banner_get( 'descriptionFontSize', 'text_size' ), $uplifters_site_builder_blocks_shop_banner_fallback['text_size'], 10, 40 ),
		'meta_size'    => $uplifters_site_builder_blocks_shop_banner_util::number( $uplifters_site_builder_blocks_shop_banner_get( 'metaFontSize', 'meta_size' ), $uplifters_site_builder_blocks_shop_banner_fallback['meta_size'], 10, 30 ),
	);

	$uplifters_site_builder_blocks_shop_banner_previous = $uplifters_site_builder_blocks_shop_banner_values[ $uplifters_site_builder_blocks_shop_banner_device ];
}

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_shop_banner_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-shop-banner-' );
$uplifters_site_builder_blocks_shop_banner_selector    = '#' . $uplifters_site_builder_blocks_shop_banner_instance_id;
$uplifters_site_builder_blocks_shop_banner_p           = $uplifters_site_builder_blocks_shop_banner_selector . ' .' . $uplifters_site_builder_blocks_shop_banner_prefix . '__';

$uplifters_site_builder_blocks_shop_banner_css  = $uplifters_site_builder_blocks_shop_banner_selector . '{box-sizing:border-box;display:flex;flex-direction:column;gap:4px;border-radius:10px;}';
$uplifters_site_builder_blocks_shop_banner_css .= $uplifters_site_builder_blocks_shop_banner_selector . '.alignfull{border-radius:0;}';
$uplifters_site_builder_blocks_shop_banner_css .= $uplifters_site_builder_blocks_shop_banner_p . 'title{margin:0;line-height:1.2;color:inherit;}';
$uplifters_site_builder_blocks_shop_banner_css .= $uplifters_site_builder_blocks_shop_banner_p . 'description{max-width:720px;line-height:1.6;}';
$uplifters_site_builder_blocks_shop_banner_css .= $uplifters_site_builder_blocks_shop_banner_p . 'description>:first-child{margin-top:0;}';
$uplifters_site_builder_blocks_shop_banner_css .= $uplifters_site_builder_blocks_shop_banner_p . 'description>:last-child{margin-bottom:0;}';
$uplifters_site_builder_blocks_shop_banner_css .= $uplifters_site_builder_blocks_shop_banner_p . 'description a,' . $uplifters_site_builder_blocks_shop_banner_p . 'breadcrumb a{color:inherit;}';
$uplifters_site_builder_blocks_shop_banner_css .= $uplifters_site_builder_blocks_shop_banner_p . 'breadcrumb{opacity:.75;}';
$uplifters_site_builder_blocks_shop_banner_css .= $uplifters_site_builder_blocks_shop_banner_p . 'separator{margin:0 .5em;}';
$uplifters_site_builder_blocks_shop_banner_css .= $uplifters_site_builder_blocks_shop_banner_p . 'count{margin:0;opacity:.75;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_shop_banner_device => $uplifters_site_builder_blocks_shop_banner_media ) {
	$uplifters_site_builder_blocks_shop_banner_v = $uplifters_site_builder_blocks_shop_banner_values[ $uplifters_site_builder_blocks_shop_banner_device ];

	$uplifters_site_builder_blocks_shop_banner_css .= $uplifters_site_builder_blocks_shop_banner_media;
	$uplifters_site_builder_blocks_shop_banner_css .= $uplifters_site_builder_blocks_shop_banner_selector . '{padding:' . $uplifters_site_builder_blocks_shop_banner_v['padding'] . 'px;background-color:' . $uplifters_site_builder_blocks_shop_banner_v['bg'] . ';color:' . $uplifters_site_builder_blocks_shop_banner_v['text'] . ';text-align:' . $uplifters_site_builder_blocks_shop_banner_v['align'] . ';align-items:' . $uplifters_site_builder_blocks_shop_banner_util::JUSTIFY[ $uplifters_site_builder_blocks_shop_banner_v['align'] ] . ';}';
	$uplifters_site_builder_blocks_shop_banner_css .= $uplifters_site_builder_blocks_shop_banner_p . 'title{font-family:' . $uplifters_site_builder_blocks_shop_banner_v['title_font'] . ';font-size:' . $uplifters_site_builder_blocks_shop_banner_v['title_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_shop_banner_v['title_weight'] . ';}';
	$uplifters_site_builder_blocks_shop_banner_css .= $uplifters_site_builder_blocks_shop_banner_p . 'description{font-size:' . $uplifters_site_builder_blocks_shop_banner_v['text_size'] . 'px;}';
	$uplifters_site_builder_blocks_shop_banner_css .= $uplifters_site_builder_blocks_shop_banner_p . 'breadcrumb,' . $uplifters_site_builder_blocks_shop_banner_p . 'count{font-size:' . $uplifters_site_builder_blocks_shop_banner_v['meta_size'] . 'px;}';
	$uplifters_site_builder_blocks_shop_banner_css .= '' !== $uplifters_site_builder_blocks_shop_banner_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_shop_banner_css );

/*
 * WooCommerce's breadcrumb trail, in the banner's own markup.
 */
$uplifters_site_builder_blocks_shop_banner_trail = '';

if ( $uplifters_site_builder_blocks_shop_banner_show_trail && function_exists( 'woocommerce_breadcrumb' ) ) {
	ob_start();
	woocommerce_breadcrumb(
		array(
			'delimiter'   => '<span class="' . $uplifters_site_builder_blocks_shop_banner_prefix . '__separator" aria-hidden="true">/</span>',
			'wrap_before' => '<nav class="' . $uplifters_site_builder_blocks_shop_banner_prefix . '__breadcrumb" aria-label="' . esc_attr__( 'Breadcrumb', 'uplifters-site-builder-blocks' ) . '">',
			'wrap_after'  => '</nav>',
			'before'      => '',
			'after'       => '',
			'home'        => _x( 'Home', 'breadcrumb', 'uplifters-site-builder-blocks' ),
		)
	);
	$uplifters_site_builder_blocks_shop_banner_trail = (string) ob_get_clean();
}

$uplifters_site_builder_blocks_shop_banner_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'    => $uplifters_site_builder_blocks_shop_banner_instance_id,
		'class' => $uplifters_site_builder_blocks_shop_banner_prefix,
	)
);
?>
<header
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_shop_banner_wrapper_attributes, array() );
	?>
>
	<?php echo wp_kses_post( $uplifters_site_builder_blocks_shop_banner_trail ); ?>

	<h1 class="uplifters-site-builder-blocks-shop-banner__title"><?php echo esc_html( $uplifters_site_builder_blocks_shop_banner_archive['title'] ); ?></h1>

	<?php if ( '' !== $uplifters_site_builder_blocks_shop_banner_description ) : ?>
		<div class="uplifters-site-builder-blocks-shop-banner__description"><?php echo wp_kses_post( $uplifters_site_builder_blocks_shop_banner_description ); ?></div>
	<?php endif; ?>

	<?php if ( $uplifters_site_builder_blocks_shop_banner_show_count ) : ?>
		<p class="uplifters-site-builder-blocks-shop-banner__count">
			<?php
			echo esc_html(
				sprintf(
					/* translators: %s: number of products on the page's archive. */
					_n( '%s product', '%s products', (int) $uplifters_site_builder_blocks_shop_banner_archive['count'], 'uplifters-site-builder-blocks' ),
					number_format_i18n( (int) $uplifters_site_builder_blocks_shop_banner_archive['count'] )
				)
			);
			?>
		</p>
	<?php endif; ?>
</header>
