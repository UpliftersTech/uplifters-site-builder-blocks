<?php
/**
 * Server-side render callback for the Category Grid block.
 *
 * Tiles of product categories (ProductCategoryTiles): top-level ones, the
 * children of a category, or hand-picked ones, each with its image, name and
 * optional product count, the name under the image or over it. A category
 * without an image shows WooCommerce's placeholder. Each tile is one link to
 * the category, named by the category's name. With no category to show the
 * block renders nothing.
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

if ( ! function_exists( 'wc_placeholder_img_src' ) ) {
	return;
}

$uplifters_site_builder_blocks_category_grid_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_category_grid_tiles  = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCategoryTiles::class;
$uplifters_site_builder_blocks_category_grid_prefix = 'uplifters-site-builder-blocks-category-grid';

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_category_grid_args = (array) apply_filters(
	'uplifters_site_builder_blocks_category_grid_render_args',
	array(
		'source'        => $uplifters_site_builder_blocks_category_grid_util::choice( $attributes['source'] ?? 'top', $uplifters_site_builder_blocks_category_grid_tiles::SOURCES, 'top' ),
		'parent'        => absint( $attributes['parentId'] ?? 0 ),
		'ids'           => array_values( array_filter( array_map( 'absint', (array) ( $attributes['selectedIds'] ?? array() ) ) ) ),
		'hide_empty'    => ! isset( $attributes['hideEmpty'] ) || (bool) $attributes['hideEmpty'],
		'order_by'      => $uplifters_site_builder_blocks_category_grid_util::choice( $attributes['orderBy'] ?? 'menu_order', $uplifters_site_builder_blocks_category_grid_tiles::ORDERS, 'menu_order' ),
		'number'        => $uplifters_site_builder_blocks_category_grid_util::number( $attributes['perPage'] ?? 8, 8, 1, 48 ),
		'show_count'    => ! isset( $attributes['showCount'] ) || (bool) $attributes['showCount'],
		'name_position' => $uplifters_site_builder_blocks_category_grid_util::choice( $attributes['namePosition'] ?? 'below', array( 'below', 'overlay' ), 'below' ),
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_category_grid_items = $uplifters_site_builder_blocks_category_grid_tiles::tiles( $uplifters_site_builder_blocks_category_grid_args );

if ( ! $uplifters_site_builder_blocks_category_grid_items ) {
	return;
}

$uplifters_site_builder_blocks_category_grid_overlay = 'overlay' === $uplifters_site_builder_blocks_category_grid_args['name_position'];

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_category_grid_values   = array();
$uplifters_site_builder_blocks_category_grid_previous = array(
	'columns'      => 4,
	'gap'          => 20,
	'ratio'        => '1/1',
	'align'        => 'center',
	'radius'       => 12,
	'bg'           => '#ffffff',
	'border'       => '#e5e7eb',
	'overlay'      => 'rgba(17,24,39,0.45)',
	'name_size'    => 17,
	'name_weight'  => '600',
	'name_color'   => '#111827',
	'overlay_text' => '#ffffff',
	'count_size'   => 13,
	'count_color'  => '#6b7280',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_category_grid_device ) {
	$uplifters_site_builder_blocks_category_grid_fallback = $uplifters_site_builder_blocks_category_grid_previous;

	$uplifters_site_builder_blocks_category_grid_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_category_grid_util, $uplifters_site_builder_blocks_category_grid_device, $uplifters_site_builder_blocks_category_grid_fallback ) {
		return $uplifters_site_builder_blocks_category_grid_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_category_grid_device, $uplifters_site_builder_blocks_category_grid_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_category_grid_values[ $uplifters_site_builder_blocks_category_grid_device ] = array(
		'columns'      => $uplifters_site_builder_blocks_category_grid_util::number( $uplifters_site_builder_blocks_category_grid_get( 'columns', 'columns' ), $uplifters_site_builder_blocks_category_grid_fallback['columns'], 1, 8 ),
		'gap'          => $uplifters_site_builder_blocks_category_grid_util::number( $uplifters_site_builder_blocks_category_grid_get( 'gap', 'gap' ), $uplifters_site_builder_blocks_category_grid_fallback['gap'], 0, 80 ),
		'ratio'        => $uplifters_site_builder_blocks_category_grid_util::choice( $uplifters_site_builder_blocks_category_grid_get( 'imageRatio', 'ratio' ), $uplifters_site_builder_blocks_category_grid_util::RATIOS, $uplifters_site_builder_blocks_category_grid_fallback['ratio'] ),
		'align'        => $uplifters_site_builder_blocks_category_grid_util::choice( $uplifters_site_builder_blocks_category_grid_get( 'contentAlign', 'align' ), array_keys( $uplifters_site_builder_blocks_category_grid_util::JUSTIFY ), $uplifters_site_builder_blocks_category_grid_fallback['align'] ),
		'radius'       => $uplifters_site_builder_blocks_category_grid_util::number( $uplifters_site_builder_blocks_category_grid_get( 'cardRadius', 'radius' ), $uplifters_site_builder_blocks_category_grid_fallback['radius'], 0, 60 ),
		'bg'           => $uplifters_site_builder_blocks_category_grid_util::color( $uplifters_site_builder_blocks_category_grid_get( 'cardBgColor', 'bg' ), $uplifters_site_builder_blocks_category_grid_fallback['bg'] ),
		'border'       => $uplifters_site_builder_blocks_category_grid_util::color( $uplifters_site_builder_blocks_category_grid_get( 'cardBorderColor', 'border' ), $uplifters_site_builder_blocks_category_grid_fallback['border'] ),
		'overlay'      => $uplifters_site_builder_blocks_category_grid_util::color( $uplifters_site_builder_blocks_category_grid_get( 'overlayColor', 'overlay' ), $uplifters_site_builder_blocks_category_grid_fallback['overlay'] ),
		'name_font'    => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_category_grid_util::responsive_value( $attributes, 'nameFontFamily', $uplifters_site_builder_blocks_category_grid_device, 'inherit' )
		) ?: 'inherit',
		'name_size'    => $uplifters_site_builder_blocks_category_grid_util::number( $uplifters_site_builder_blocks_category_grid_get( 'nameFontSize', 'name_size' ), $uplifters_site_builder_blocks_category_grid_fallback['name_size'], 10, 48 ),
		'name_weight'  => $uplifters_site_builder_blocks_category_grid_util::choice( (string) $uplifters_site_builder_blocks_category_grid_get( 'nameFontWeight', 'name_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_category_grid_fallback['name_weight'] ),
		'name_color'   => $uplifters_site_builder_blocks_category_grid_util::color( $uplifters_site_builder_blocks_category_grid_get( 'nameColor', 'name_color' ), $uplifters_site_builder_blocks_category_grid_fallback['name_color'] ),
		'overlay_text' => $uplifters_site_builder_blocks_category_grid_util::color( $uplifters_site_builder_blocks_category_grid_get( 'overlayTextColor', 'overlay_text' ), $uplifters_site_builder_blocks_category_grid_fallback['overlay_text'] ),
		'count_size'   => $uplifters_site_builder_blocks_category_grid_util::number( $uplifters_site_builder_blocks_category_grid_get( 'countFontSize', 'count_size' ), $uplifters_site_builder_blocks_category_grid_fallback['count_size'], 10, 30 ),
		'count_color'  => $uplifters_site_builder_blocks_category_grid_util::color( $uplifters_site_builder_blocks_category_grid_get( 'countColor', 'count_color' ), $uplifters_site_builder_blocks_category_grid_fallback['count_color'] ),
	);

	$uplifters_site_builder_blocks_category_grid_previous = $uplifters_site_builder_blocks_category_grid_values[ $uplifters_site_builder_blocks_category_grid_device ];
}

// Image sizes for the column count on each device.
$uplifters_site_builder_blocks_category_grid_sizes = sprintf(
	'(max-width: 767px) calc(100vw / %1$d), (max-width: 1024px) calc(100vw / %2$d), calc(1280px / %3$d)',
	$uplifters_site_builder_blocks_category_grid_values['mobile']['columns'],
	$uplifters_site_builder_blocks_category_grid_values['tablet']['columns'],
	$uplifters_site_builder_blocks_category_grid_values['desktop']['columns']
);

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_category_grid_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-category-grid-' );
$uplifters_site_builder_blocks_category_grid_selector    = '#' . $uplifters_site_builder_blocks_category_grid_instance_id;
$uplifters_site_builder_blocks_category_grid_p           = $uplifters_site_builder_blocks_category_grid_selector . ' .' . $uplifters_site_builder_blocks_category_grid_prefix . '__';

$uplifters_site_builder_blocks_category_grid_css  = $uplifters_site_builder_blocks_category_grid_selector . ',' . $uplifters_site_builder_blocks_category_grid_selector . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_category_grid_css .= $uplifters_site_builder_blocks_category_grid_selector . '.alignfull{padding-left:var(--wp--style--root--padding-left,0px);padding-right:var(--wp--style--root--padding-right,0px);}';
$uplifters_site_builder_blocks_category_grid_css .= $uplifters_site_builder_blocks_category_grid_p . 'list{display:grid;list-style:none;margin:0;padding:0;}';
$uplifters_site_builder_blocks_category_grid_css .= $uplifters_site_builder_blocks_category_grid_p . 'item{margin:0;min-width:0;}';
$uplifters_site_builder_blocks_category_grid_css .= $uplifters_site_builder_blocks_category_grid_p . 'tile{position:relative;display:flex;flex-direction:column;height:100%;overflow:hidden;border:1px solid;color:inherit;text-decoration:none;transition:box-shadow .2s ease,transform .2s ease;}';
$uplifters_site_builder_blocks_category_grid_css .= $uplifters_site_builder_blocks_category_grid_p . 'tile:hover,' . $uplifters_site_builder_blocks_category_grid_p . 'tile:focus-visible{box-shadow:0 10px 24px rgba(17,24,39,.12);}';
$uplifters_site_builder_blocks_category_grid_css .= $uplifters_site_builder_blocks_category_grid_p . 'tile:focus-visible{outline:2px solid currentColor;outline-offset:2px;}';
$uplifters_site_builder_blocks_category_grid_css .= $uplifters_site_builder_blocks_category_grid_p . 'image{position:relative;display:block;overflow:hidden;background:#f3f4f6;}';
$uplifters_site_builder_blocks_category_grid_css .= $uplifters_site_builder_blocks_category_grid_p . 'image img{display:block;width:100%;height:100%;margin:0;object-fit:cover;transition:transform .35s ease;}';
$uplifters_site_builder_blocks_category_grid_css .= $uplifters_site_builder_blocks_category_grid_p . 'tile:hover img{transform:scale(1.04);}';
$uplifters_site_builder_blocks_category_grid_css .= $uplifters_site_builder_blocks_category_grid_p . 'text{display:flex;flex-direction:column;gap:2px;padding:14px 16px;}';
$uplifters_site_builder_blocks_category_grid_css .= $uplifters_site_builder_blocks_category_grid_p . 'name{line-height:1.3;}';
$uplifters_site_builder_blocks_category_grid_css .= $uplifters_site_builder_blocks_category_grid_p . 'count{line-height:1.4;}';

if ( $uplifters_site_builder_blocks_category_grid_overlay ) {
	// The name over the image, on a shade that keeps it readable.
	$uplifters_site_builder_blocks_category_grid_css .= $uplifters_site_builder_blocks_category_grid_p . 'text{position:absolute;inset:0;justify-content:flex-end;padding:18px;}';
}

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_category_grid_device => $uplifters_site_builder_blocks_category_grid_media ) {
	$uplifters_site_builder_blocks_category_grid_v = $uplifters_site_builder_blocks_category_grid_values[ $uplifters_site_builder_blocks_category_grid_device ];

	$uplifters_site_builder_blocks_category_grid_css .= $uplifters_site_builder_blocks_category_grid_media;
	$uplifters_site_builder_blocks_category_grid_css .= $uplifters_site_builder_blocks_category_grid_p . 'list{grid-template-columns:repeat(' . $uplifters_site_builder_blocks_category_grid_v['columns'] . ',minmax(0,1fr));gap:' . $uplifters_site_builder_blocks_category_grid_v['gap'] . 'px;}';
	$uplifters_site_builder_blocks_category_grid_css .= $uplifters_site_builder_blocks_category_grid_p . 'tile{border-radius:' . $uplifters_site_builder_blocks_category_grid_v['radius'] . 'px;background-color:' . $uplifters_site_builder_blocks_category_grid_v['bg'] . ';border-color:' . $uplifters_site_builder_blocks_category_grid_v['border'] . ';text-align:' . $uplifters_site_builder_blocks_category_grid_v['align'] . ';}';
	$uplifters_site_builder_blocks_category_grid_css .= $uplifters_site_builder_blocks_category_grid_p . 'image{aspect-ratio:' . $uplifters_site_builder_blocks_category_grid_v['ratio'] . ';}';
	$uplifters_site_builder_blocks_category_grid_css .= $uplifters_site_builder_blocks_category_grid_p . 'text{align-items:' . $uplifters_site_builder_blocks_category_grid_util::JUSTIFY[ $uplifters_site_builder_blocks_category_grid_v['align'] ] . ';' . ( $uplifters_site_builder_blocks_category_grid_overlay ? 'background:linear-gradient(to top,' . $uplifters_site_builder_blocks_category_grid_v['overlay'] . ',rgba(0,0,0,0) 70%);' : '' ) . '}';
	$uplifters_site_builder_blocks_category_grid_css .= $uplifters_site_builder_blocks_category_grid_p . 'name{font-family:' . $uplifters_site_builder_blocks_category_grid_v['name_font'] . ';font-size:' . $uplifters_site_builder_blocks_category_grid_v['name_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_category_grid_v['name_weight'] . ';color:' . ( $uplifters_site_builder_blocks_category_grid_overlay ? $uplifters_site_builder_blocks_category_grid_v['overlay_text'] : $uplifters_site_builder_blocks_category_grid_v['name_color'] ) . ';}';
	$uplifters_site_builder_blocks_category_grid_css .= $uplifters_site_builder_blocks_category_grid_p . 'count{font-size:' . $uplifters_site_builder_blocks_category_grid_v['count_size'] . 'px;color:' . ( $uplifters_site_builder_blocks_category_grid_overlay ? $uplifters_site_builder_blocks_category_grid_v['overlay_text'] : $uplifters_site_builder_blocks_category_grid_v['count_color'] ) . ';}';
	$uplifters_site_builder_blocks_category_grid_css .= '' !== $uplifters_site_builder_blocks_category_grid_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_category_grid_css );

$uplifters_site_builder_blocks_category_grid_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'    => $uplifters_site_builder_blocks_category_grid_instance_id,
		'class' => $uplifters_site_builder_blocks_category_grid_prefix . ' is-name-' . $uplifters_site_builder_blocks_category_grid_args['name_position'],
	)
);

$uplifters_site_builder_blocks_category_grid_placeholder = wc_placeholder_img_src( 'woocommerce_thumbnail' );
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_category_grid_wrapper_attributes, array() );
	?>
>
	<ul class="uplifters-site-builder-blocks-category-grid__list">
		<?php foreach ( $uplifters_site_builder_blocks_category_grid_items as $uplifters_site_builder_blocks_category_grid_item ) : ?>
			<li class="uplifters-site-builder-blocks-category-grid__item">
				<a class="uplifters-site-builder-blocks-category-grid__tile" href="<?php echo esc_url( $uplifters_site_builder_blocks_category_grid_item['url'] ); ?>">
					<span class="uplifters-site-builder-blocks-category-grid__image">
						<?php
						// The name is the link's text, so the image says nothing more.
						if ( $uplifters_site_builder_blocks_category_grid_item['image_id'] && wp_attachment_is_image( $uplifters_site_builder_blocks_category_grid_item['image_id'] ) ) {
							echo wp_get_attachment_image(
								$uplifters_site_builder_blocks_category_grid_item['image_id'],
								'woocommerce_single',
								false,
								array(
									'alt'     => '',
									'loading' => 'lazy',
									'sizes'   => $uplifters_site_builder_blocks_category_grid_sizes,
								)
							);
						} else {
							echo '<img src="' . esc_url( $uplifters_site_builder_blocks_category_grid_placeholder ) . '" alt="" width="600" height="600" loading="lazy">';
						}
						?>
					</span>

					<span class="uplifters-site-builder-blocks-category-grid__text">
						<span class="uplifters-site-builder-blocks-category-grid__name"><?php echo esc_html( $uplifters_site_builder_blocks_category_grid_item['name'] ); ?></span>

						<?php if ( ! empty( $uplifters_site_builder_blocks_category_grid_args['show_count'] ) ) : ?>
							<span class="uplifters-site-builder-blocks-category-grid__count">
								<?php
								echo esc_html(
									sprintf(
										/* translators: %s: number of products in the category. */
										_n( '%s product', '%s products', $uplifters_site_builder_blocks_category_grid_item['count'], 'uplifters-site-builder-blocks' ),
										number_format_i18n( $uplifters_site_builder_blocks_category_grid_item['count'] )
									)
								);
								?>
							</span>
						<?php endif; ?>
					</span>
				</a>
			</li>
		<?php endforeach; ?>
	</ul>
</div>
