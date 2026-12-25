<?php
/**
 * Server-side render callback for the Shop by Price block.
 *
 * Price-range tiles ("Under $25", "$25 – $50", "$100+") that open the shop,
 * or a category, filtered to that range (ProductPriceRanges): the links
 * carry the min_price and max_price arguments WooCommerce's own price filter
 * reads, so the page shows exactly that range. The labels are in the store's
 * currency. A tile can show how many products the range holds, and have its
 * own background image or color.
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

if ( ! function_exists( 'wc_price' ) ) {
	return;
}

$uplifters_site_builder_blocks_shop_by_price_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_shop_by_price_ranges = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductPriceRanges::class;
$uplifters_site_builder_blocks_shop_by_price_prefix = 'uplifters-site-builder-blocks-shop-by-price';

/*
 * Settings.
 */
$uplifters_site_builder_blocks_shop_by_price_items    = $uplifters_site_builder_blocks_shop_by_price_ranges::ranges( (array) ( $attributes['ranges'] ?? array() ) );
$uplifters_site_builder_blocks_shop_by_price_counts   = ! empty( $attributes['showCounts'] );
$uplifters_site_builder_blocks_shop_by_price_category = 'category' === ( $attributes['linkTarget'] ?? 'shop' ) ? absint( $attributes['categoryId'] ?? 0 ) : 0;
$uplifters_site_builder_blocks_shop_by_price_hover    = $uplifters_site_builder_blocks_shop_by_price_util::choice( $attributes['hoverEffect'] ?? 'lift', array( 'lift', 'zoom', 'none' ), 'lift' );

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_shop_by_price_values   = array();
$uplifters_site_builder_blocks_shop_by_price_previous = array(
	'columns'      => 4,
	'gap'          => 16,
	'height'       => 140,
	'bg'           => '#f3f4f6',
	'border'       => '#e5e7eb',
	'radius'       => 12,
	'label_size'   => 20,
	'label_weight' => '700',
	'label_color'  => '#111827',
	'image_text'   => '#ffffff',
	'shade'        => 'rgba(17,24,39,0.45)',
	'count_size'   => 13,
	'count_color'  => '#4b5563',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_shop_by_price_device ) {
	$uplifters_site_builder_blocks_shop_by_price_fallback = $uplifters_site_builder_blocks_shop_by_price_previous;

	$uplifters_site_builder_blocks_shop_by_price_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_shop_by_price_util, $uplifters_site_builder_blocks_shop_by_price_device, $uplifters_site_builder_blocks_shop_by_price_fallback ) {
		return $uplifters_site_builder_blocks_shop_by_price_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_shop_by_price_device, $uplifters_site_builder_blocks_shop_by_price_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_shop_by_price_values[ $uplifters_site_builder_blocks_shop_by_price_device ] = array(
		'columns'      => $uplifters_site_builder_blocks_shop_by_price_util::number( $uplifters_site_builder_blocks_shop_by_price_get( 'columns', 'columns' ), $uplifters_site_builder_blocks_shop_by_price_fallback['columns'], 1, 6 ),
		'gap'          => $uplifters_site_builder_blocks_shop_by_price_util::number( $uplifters_site_builder_blocks_shop_by_price_get( 'gap', 'gap' ), $uplifters_site_builder_blocks_shop_by_price_fallback['gap'], 0, 80 ),
		'height'       => $uplifters_site_builder_blocks_shop_by_price_util::number( $uplifters_site_builder_blocks_shop_by_price_get( 'tileHeight', 'height' ), $uplifters_site_builder_blocks_shop_by_price_fallback['height'], 60, 600 ),
		'bg'           => $uplifters_site_builder_blocks_shop_by_price_util::color( $uplifters_site_builder_blocks_shop_by_price_get( 'tileBgColor', 'bg' ), $uplifters_site_builder_blocks_shop_by_price_fallback['bg'] ),
		'border'       => $uplifters_site_builder_blocks_shop_by_price_util::color( $uplifters_site_builder_blocks_shop_by_price_get( 'tileBorderColor', 'border' ), $uplifters_site_builder_blocks_shop_by_price_fallback['border'] ),
		'radius'       => $uplifters_site_builder_blocks_shop_by_price_util::number( $uplifters_site_builder_blocks_shop_by_price_get( 'tileRadius', 'radius' ), $uplifters_site_builder_blocks_shop_by_price_fallback['radius'], 0, 60 ),
		'label_font'   => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_shop_by_price_util::responsive_value( $attributes, 'labelFontFamily', $uplifters_site_builder_blocks_shop_by_price_device, 'inherit' )
		) ?: 'inherit',
		'label_size'   => $uplifters_site_builder_blocks_shop_by_price_util::number( $uplifters_site_builder_blocks_shop_by_price_get( 'labelFontSize', 'label_size' ), $uplifters_site_builder_blocks_shop_by_price_fallback['label_size'], 10, 56 ),
		'label_weight' => $uplifters_site_builder_blocks_shop_by_price_util::choice( (string) $uplifters_site_builder_blocks_shop_by_price_get( 'labelFontWeight', 'label_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_shop_by_price_fallback['label_weight'] ),
		'label_color'  => $uplifters_site_builder_blocks_shop_by_price_util::color( $uplifters_site_builder_blocks_shop_by_price_get( 'labelColor', 'label_color' ), $uplifters_site_builder_blocks_shop_by_price_fallback['label_color'] ),
		'image_text'   => $uplifters_site_builder_blocks_shop_by_price_util::color( $uplifters_site_builder_blocks_shop_by_price_get( 'imageTextColor', 'image_text' ), $uplifters_site_builder_blocks_shop_by_price_fallback['image_text'] ),
		'shade'        => $uplifters_site_builder_blocks_shop_by_price_util::color( $uplifters_site_builder_blocks_shop_by_price_get( 'shadeColor', 'shade' ), $uplifters_site_builder_blocks_shop_by_price_fallback['shade'] ),
		'count_size'   => $uplifters_site_builder_blocks_shop_by_price_util::number( $uplifters_site_builder_blocks_shop_by_price_get( 'countFontSize', 'count_size' ), $uplifters_site_builder_blocks_shop_by_price_fallback['count_size'], 10, 30 ),
		'count_color'  => $uplifters_site_builder_blocks_shop_by_price_util::color( $uplifters_site_builder_blocks_shop_by_price_get( 'countColor', 'count_color' ), $uplifters_site_builder_blocks_shop_by_price_fallback['count_color'] ),
	);

	$uplifters_site_builder_blocks_shop_by_price_previous = $uplifters_site_builder_blocks_shop_by_price_values[ $uplifters_site_builder_blocks_shop_by_price_device ];
}

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_shop_by_price_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-shop-by-price-' );
$uplifters_site_builder_blocks_shop_by_price_selector    = '#' . $uplifters_site_builder_blocks_shop_by_price_instance_id;
$uplifters_site_builder_blocks_shop_by_price_p           = $uplifters_site_builder_blocks_shop_by_price_selector . ' .' . $uplifters_site_builder_blocks_shop_by_price_prefix . '__';

$uplifters_site_builder_blocks_shop_by_price_css  = $uplifters_site_builder_blocks_shop_by_price_selector . ',' . $uplifters_site_builder_blocks_shop_by_price_selector . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_shop_by_price_css .= $uplifters_site_builder_blocks_shop_by_price_selector . '.alignfull{padding-left:var(--wp--style--root--padding-left,0px);padding-right:var(--wp--style--root--padding-right,0px);}';
$uplifters_site_builder_blocks_shop_by_price_css .= $uplifters_site_builder_blocks_shop_by_price_p . 'list{display:grid;list-style:none;margin:0;padding:0;}';
$uplifters_site_builder_blocks_shop_by_price_css .= $uplifters_site_builder_blocks_shop_by_price_p . 'item{margin:0;min-width:0;}';
$uplifters_site_builder_blocks_shop_by_price_css .= $uplifters_site_builder_blocks_shop_by_price_p . 'tile{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;height:100%;padding:16px;overflow:hidden;border:1px solid;text-align:center;text-decoration:none;isolation:isolate;transition:transform .2s ease,box-shadow .2s ease;}';
$uplifters_site_builder_blocks_shop_by_price_css .= $uplifters_site_builder_blocks_shop_by_price_p . 'tile:focus-visible{outline:2px solid currentColor;outline-offset:2px;}';
$uplifters_site_builder_blocks_shop_by_price_css .= $uplifters_site_builder_blocks_shop_by_price_p . 'image{position:absolute;inset:0;z-index:-2;}';
$uplifters_site_builder_blocks_shop_by_price_css .= $uplifters_site_builder_blocks_shop_by_price_p . 'image img{display:block;width:100%;height:100%;margin:0;object-fit:cover;transition:transform .35s ease;}';
$uplifters_site_builder_blocks_shop_by_price_css .= $uplifters_site_builder_blocks_shop_by_price_p . 'tile.has-image::before{content:"";position:absolute;inset:0;z-index:-1;}';
$uplifters_site_builder_blocks_shop_by_price_css .= $uplifters_site_builder_blocks_shop_by_price_p . 'label{line-height:1.2;}';
$uplifters_site_builder_blocks_shop_by_price_css .= $uplifters_site_builder_blocks_shop_by_price_p . 'count{line-height:1.4;}';

if ( 'lift' === $uplifters_site_builder_blocks_shop_by_price_hover ) {
	$uplifters_site_builder_blocks_shop_by_price_css .= $uplifters_site_builder_blocks_shop_by_price_p . 'tile:hover,' . $uplifters_site_builder_blocks_shop_by_price_p . 'tile:focus-visible{transform:translateY(-3px);box-shadow:0 10px 24px rgba(17,24,39,.12);}';
} elseif ( 'zoom' === $uplifters_site_builder_blocks_shop_by_price_hover ) {
	$uplifters_site_builder_blocks_shop_by_price_css .= $uplifters_site_builder_blocks_shop_by_price_p . 'tile:hover img,' . $uplifters_site_builder_blocks_shop_by_price_p . 'tile:focus-visible img{transform:scale(1.06);}';
}


foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_shop_by_price_device => $uplifters_site_builder_blocks_shop_by_price_media ) {
	$uplifters_site_builder_blocks_shop_by_price_v = $uplifters_site_builder_blocks_shop_by_price_values[ $uplifters_site_builder_blocks_shop_by_price_device ];

	$uplifters_site_builder_blocks_shop_by_price_css .= $uplifters_site_builder_blocks_shop_by_price_media;
	$uplifters_site_builder_blocks_shop_by_price_css .= $uplifters_site_builder_blocks_shop_by_price_p . 'list{grid-template-columns:repeat(' . $uplifters_site_builder_blocks_shop_by_price_v['columns'] . ',minmax(0,1fr));gap:' . $uplifters_site_builder_blocks_shop_by_price_v['gap'] . 'px;}';
	$uplifters_site_builder_blocks_shop_by_price_css .= $uplifters_site_builder_blocks_shop_by_price_p . 'tile{min-height:' . $uplifters_site_builder_blocks_shop_by_price_v['height'] . 'px;border-radius:' . $uplifters_site_builder_blocks_shop_by_price_v['radius'] . 'px;background-color:' . $uplifters_site_builder_blocks_shop_by_price_v['bg'] . ';border-color:' . $uplifters_site_builder_blocks_shop_by_price_v['border'] . ';color:' . $uplifters_site_builder_blocks_shop_by_price_v['label_color'] . ';}';
	$uplifters_site_builder_blocks_shop_by_price_css .= $uplifters_site_builder_blocks_shop_by_price_p . 'tile.has-image{color:' . $uplifters_site_builder_blocks_shop_by_price_v['image_text'] . ';}';
	$uplifters_site_builder_blocks_shop_by_price_css .= $uplifters_site_builder_blocks_shop_by_price_p . 'tile.has-image::before{background:' . $uplifters_site_builder_blocks_shop_by_price_v['shade'] . ';}';
	$uplifters_site_builder_blocks_shop_by_price_css .= $uplifters_site_builder_blocks_shop_by_price_p . 'label{font-family:' . $uplifters_site_builder_blocks_shop_by_price_v['label_font'] . ';font-size:' . $uplifters_site_builder_blocks_shop_by_price_v['label_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_shop_by_price_v['label_weight'] . ';}';
	$uplifters_site_builder_blocks_shop_by_price_css .= $uplifters_site_builder_blocks_shop_by_price_p . 'count{font-size:' . $uplifters_site_builder_blocks_shop_by_price_v['count_size'] . 'px;color:' . $uplifters_site_builder_blocks_shop_by_price_v['count_color'] . ';}';
	$uplifters_site_builder_blocks_shop_by_price_css .= $uplifters_site_builder_blocks_shop_by_price_p . 'tile.has-image .' . $uplifters_site_builder_blocks_shop_by_price_prefix . '__count{color:inherit;opacity:.9;}';
	$uplifters_site_builder_blocks_shop_by_price_css .= '' !== $uplifters_site_builder_blocks_shop_by_price_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_shop_by_price_css );

$uplifters_site_builder_blocks_shop_by_price_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'    => $uplifters_site_builder_blocks_shop_by_price_instance_id,
		'class' => $uplifters_site_builder_blocks_shop_by_price_prefix,
	)
);
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_shop_by_price_wrapper_attributes, array() );
	?>
>
	<ul class="uplifters-site-builder-blocks-shop-by-price__list">
		<?php foreach ( $uplifters_site_builder_blocks_shop_by_price_items as $uplifters_site_builder_blocks_shop_by_price_range ) : ?>
			<?php
			$uplifters_site_builder_blocks_shop_by_price_has_image = $uplifters_site_builder_blocks_shop_by_price_range['image_id'] && wp_attachment_is_image( $uplifters_site_builder_blocks_shop_by_price_range['image_id'] );
			$uplifters_site_builder_blocks_shop_by_price_style     = '' !== $uplifters_site_builder_blocks_shop_by_price_range['color'] && ! $uplifters_site_builder_blocks_shop_by_price_has_image ? 'background-color:' . $uplifters_site_builder_blocks_shop_by_price_range['color'] : '';
			?>
			<li class="uplifters-site-builder-blocks-shop-by-price__item">
				<a
					class="uplifters-site-builder-blocks-shop-by-price__tile<?php echo $uplifters_site_builder_blocks_shop_by_price_has_image ? ' has-image' : ''; ?>"
					href="<?php echo esc_url( $uplifters_site_builder_blocks_shop_by_price_ranges::url( $uplifters_site_builder_blocks_shop_by_price_range, $uplifters_site_builder_blocks_shop_by_price_category ) ); ?>"
					<?php echo '' !== $uplifters_site_builder_blocks_shop_by_price_style ? 'style="' . esc_attr( $uplifters_site_builder_blocks_shop_by_price_style ) . '"' : ''; ?>
				>
					<?php if ( $uplifters_site_builder_blocks_shop_by_price_has_image ) : ?>
						<span class="uplifters-site-builder-blocks-shop-by-price__image">
							<?php
							echo wp_get_attachment_image(
								$uplifters_site_builder_blocks_shop_by_price_range['image_id'],
								'medium_large',
								false,
								array(
									'alt'     => '',
									'loading' => 'lazy',
								)
							);
							?>
						</span>
					<?php endif; ?>

					<span class="uplifters-site-builder-blocks-shop-by-price__label"><?php echo esc_html( $uplifters_site_builder_blocks_shop_by_price_ranges::label( $uplifters_site_builder_blocks_shop_by_price_range ) ); ?></span>

					<?php if ( $uplifters_site_builder_blocks_shop_by_price_counts ) : ?>
						<?php $uplifters_site_builder_blocks_shop_by_price_count = $uplifters_site_builder_blocks_shop_by_price_ranges::count( $uplifters_site_builder_blocks_shop_by_price_range, $uplifters_site_builder_blocks_shop_by_price_category ); ?>
						<span class="uplifters-site-builder-blocks-shop-by-price__count">
							<?php
							echo esc_html(
								sprintf(
									/* translators: %s: number of products in the price range. */
									_n( '%s product', '%s products', $uplifters_site_builder_blocks_shop_by_price_count, 'uplifters-site-builder-blocks' ),
									number_format_i18n( $uplifters_site_builder_blocks_shop_by_price_count )
								)
							);
							?>
						</span>
					<?php endif; ?>
				</a>
			</li>
		<?php endforeach; ?>
	</ul>
</div>
