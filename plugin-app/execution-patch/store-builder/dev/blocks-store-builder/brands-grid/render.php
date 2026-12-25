<?php
/**
 * Server-side render callback for the Brands Grid block.
 *
 * A grid of brand logos from WooCommerce's own Brands (the product_brand
 * taxonomy, WooCommerce 9.6 and later), each linking to its brand's
 * products: every brand, only brands with products a shopper can see, or
 * hand-picked ones. A brand without a logo shows its name instead, and the
 * names and product counts can show under the logos. Without Brands, or
 * with no brand to show, the block renders nothing (the editor says why).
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

if ( ! taxonomy_exists( 'product_brand' ) ) {
	return;
}

$uplifters_site_builder_blocks_brands_grid_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_brands_grid_prefix = 'uplifters-site-builder-blocks-brands-grid';

/*
 * Settings.
 */
$uplifters_site_builder_blocks_brands_grid_source   = $uplifters_site_builder_blocks_brands_grid_util::choice( $attributes['source'] ?? 'with-products', array( 'all', 'with-products', 'picked' ), 'with-products' );
$uplifters_site_builder_blocks_brands_grid_order_by = $uplifters_site_builder_blocks_brands_grid_util::choice( $attributes['orderBy'] ?? 'name', array( 'name', 'count' ), 'name' );
$uplifters_site_builder_blocks_brands_grid_number   = $uplifters_site_builder_blocks_brands_grid_util::number( $attributes['perPage'] ?? 12, 12, 1, 60 );
$uplifters_site_builder_blocks_brands_grid_ids      = array_values( array_filter( array_map( 'absint', (array) ( $attributes['selectedIds'] ?? array() ) ) ) );
$uplifters_site_builder_blocks_brands_grid_names    = ! empty( $attributes['showNames'] );
$uplifters_site_builder_blocks_brands_grid_counts   = ! empty( $attributes['showCounts'] );
$uplifters_site_builder_blocks_brands_grid_gray     = ! empty( $attributes['grayscale'] );

if ( 'picked' === $uplifters_site_builder_blocks_brands_grid_source && ! $uplifters_site_builder_blocks_brands_grid_ids ) {
	return;
}

/*
 * Brands. Counts are WooCommerce's visible products per brand, which it
 * puts in place of WordPress's own count on the site; "with products" goes
 * by that count.
 */
$uplifters_site_builder_blocks_brands_grid_query = array(
	'taxonomy'   => 'product_brand',
	'hide_empty' => false,
);

if ( 'picked' === $uplifters_site_builder_blocks_brands_grid_source ) {
	$uplifters_site_builder_blocks_brands_grid_query['include'] = $uplifters_site_builder_blocks_brands_grid_ids;
	$uplifters_site_builder_blocks_brands_grid_query['orderby'] = 'include';
} else {
	$uplifters_site_builder_blocks_brands_grid_query['orderby'] = 'name';
	$uplifters_site_builder_blocks_brands_grid_query['order']   = 'ASC';
}

$uplifters_site_builder_blocks_brands_grid_terms  = get_terms( $uplifters_site_builder_blocks_brands_grid_query );
$uplifters_site_builder_blocks_brands_grid_brands = array();

foreach ( is_array( $uplifters_site_builder_blocks_brands_grid_terms ) ? $uplifters_site_builder_blocks_brands_grid_terms : array() as $uplifters_site_builder_blocks_brands_grid_term ) {
	if ( ! $uplifters_site_builder_blocks_brands_grid_term instanceof WP_Term ) {
		continue;
	}

	if ( 'with-products' === $uplifters_site_builder_blocks_brands_grid_source && (int) $uplifters_site_builder_blocks_brands_grid_term->count <= 0 ) {
		continue;
	}

	$uplifters_site_builder_blocks_brands_grid_link = get_term_link( $uplifters_site_builder_blocks_brands_grid_term );

	$uplifters_site_builder_blocks_brands_grid_brands[] = array(
		'name'     => $uplifters_site_builder_blocks_brands_grid_term->name,
		'url'      => is_wp_error( $uplifters_site_builder_blocks_brands_grid_link ) ? '' : (string) $uplifters_site_builder_blocks_brands_grid_link,
		'count'    => (int) $uplifters_site_builder_blocks_brands_grid_term->count,
		'image_id' => absint( get_term_meta( $uplifters_site_builder_blocks_brands_grid_term->term_id, 'thumbnail_id', true ) ),
	);
}

if ( 'count' === $uplifters_site_builder_blocks_brands_grid_order_by && 'picked' !== $uplifters_site_builder_blocks_brands_grid_source ) {
	usort(
		$uplifters_site_builder_blocks_brands_grid_brands,
		static function ( array $a, array $b ): int {
			return $b['count'] <=> $a['count'] ?: strcasecmp( $a['name'], $b['name'] );
		}
	);
}

$uplifters_site_builder_blocks_brands_grid_brands = array_slice( $uplifters_site_builder_blocks_brands_grid_brands, 0, $uplifters_site_builder_blocks_brands_grid_number );

if ( ! $uplifters_site_builder_blocks_brands_grid_brands ) {
	return;
}

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_brands_grid_values   = array();
$uplifters_site_builder_blocks_brands_grid_previous = array(
	'columns'     => 6,
	'gap'         => 16,
	'logo_height' => 56,
	'bg'          => '#ffffff',
	'border'      => '#e5e7eb',
	'radius'      => 10,
	'padding'     => 20,
	'name_size'   => 15,
	'name_color'  => '#111827',
	'count_color' => '#6b7280',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_brands_grid_device ) {
	$uplifters_site_builder_blocks_brands_grid_fallback = $uplifters_site_builder_blocks_brands_grid_previous;

	$uplifters_site_builder_blocks_brands_grid_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_brands_grid_util, $uplifters_site_builder_blocks_brands_grid_device, $uplifters_site_builder_blocks_brands_grid_fallback ) {
		return $uplifters_site_builder_blocks_brands_grid_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_brands_grid_device, $uplifters_site_builder_blocks_brands_grid_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_brands_grid_values[ $uplifters_site_builder_blocks_brands_grid_device ] = array(
		'columns'     => $uplifters_site_builder_blocks_brands_grid_util::number( $uplifters_site_builder_blocks_brands_grid_get( 'columns', 'columns' ), $uplifters_site_builder_blocks_brands_grid_fallback['columns'], 1, 10 ),
		'gap'         => $uplifters_site_builder_blocks_brands_grid_util::number( $uplifters_site_builder_blocks_brands_grid_get( 'gap', 'gap' ), $uplifters_site_builder_blocks_brands_grid_fallback['gap'], 0, 80 ),
		'logo_height' => $uplifters_site_builder_blocks_brands_grid_util::number( $uplifters_site_builder_blocks_brands_grid_get( 'logoHeight', 'logo_height' ), $uplifters_site_builder_blocks_brands_grid_fallback['logo_height'], 20, 200 ),
		'bg'          => $uplifters_site_builder_blocks_brands_grid_util::color( $uplifters_site_builder_blocks_brands_grid_get( 'cardBgColor', 'bg' ), $uplifters_site_builder_blocks_brands_grid_fallback['bg'] ),
		'border'      => $uplifters_site_builder_blocks_brands_grid_util::color( $uplifters_site_builder_blocks_brands_grid_get( 'cardBorderColor', 'border' ), $uplifters_site_builder_blocks_brands_grid_fallback['border'] ),
		'radius'      => $uplifters_site_builder_blocks_brands_grid_util::number( $uplifters_site_builder_blocks_brands_grid_get( 'cardRadius', 'radius' ), $uplifters_site_builder_blocks_brands_grid_fallback['radius'], 0, 60 ),
		'padding'     => $uplifters_site_builder_blocks_brands_grid_util::number( $uplifters_site_builder_blocks_brands_grid_get( 'cardPadding', 'padding' ), $uplifters_site_builder_blocks_brands_grid_fallback['padding'], 0, 60 ),
		'name_size'   => $uplifters_site_builder_blocks_brands_grid_util::number( $uplifters_site_builder_blocks_brands_grid_get( 'nameFontSize', 'name_size' ), $uplifters_site_builder_blocks_brands_grid_fallback['name_size'], 10, 40 ),
		'name_color'  => $uplifters_site_builder_blocks_brands_grid_util::color( $uplifters_site_builder_blocks_brands_grid_get( 'nameColor', 'name_color' ), $uplifters_site_builder_blocks_brands_grid_fallback['name_color'] ),
		'count_color' => $uplifters_site_builder_blocks_brands_grid_util::color( $uplifters_site_builder_blocks_brands_grid_get( 'countColor', 'count_color' ), $uplifters_site_builder_blocks_brands_grid_fallback['count_color'] ),
	);

	$uplifters_site_builder_blocks_brands_grid_previous = $uplifters_site_builder_blocks_brands_grid_values[ $uplifters_site_builder_blocks_brands_grid_device ];
}

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_brands_grid_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-brands-grid-' );
$uplifters_site_builder_blocks_brands_grid_selector    = '#' . $uplifters_site_builder_blocks_brands_grid_instance_id;
$uplifters_site_builder_blocks_brands_grid_p           = $uplifters_site_builder_blocks_brands_grid_selector . ' .' . $uplifters_site_builder_blocks_brands_grid_prefix . '__';

$uplifters_site_builder_blocks_brands_grid_css  = $uplifters_site_builder_blocks_brands_grid_selector . ',' . $uplifters_site_builder_blocks_brands_grid_selector . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_brands_grid_css .= $uplifters_site_builder_blocks_brands_grid_selector . '.alignfull{padding-left:var(--wp--style--root--padding-left,0px);padding-right:var(--wp--style--root--padding-right,0px);}';
$uplifters_site_builder_blocks_brands_grid_css .= $uplifters_site_builder_blocks_brands_grid_p . 'list{display:grid;list-style:none;margin:0;padding:0;}';
$uplifters_site_builder_blocks_brands_grid_css .= $uplifters_site_builder_blocks_brands_grid_p . 'item{margin:0;min-width:0;}';
$uplifters_site_builder_blocks_brands_grid_css .= $uplifters_site_builder_blocks_brands_grid_p . 'link{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;height:100%;border:1px solid;color:inherit;text-align:center;text-decoration:none;transition:border-color .2s ease,box-shadow .2s ease;}';
$uplifters_site_builder_blocks_brands_grid_css .= $uplifters_site_builder_blocks_brands_grid_p . 'link:hover,' . $uplifters_site_builder_blocks_brands_grid_p . 'link:focus-visible{box-shadow:0 6px 18px rgba(17,24,39,.1);}';
$uplifters_site_builder_blocks_brands_grid_css .= $uplifters_site_builder_blocks_brands_grid_p . 'link:focus-visible{outline:2px solid currentColor;outline-offset:2px;}';
$uplifters_site_builder_blocks_brands_grid_css .= $uplifters_site_builder_blocks_brands_grid_p . 'logo{display:flex;align-items:center;justify-content:center;width:100%;}';
$uplifters_site_builder_blocks_brands_grid_css .= $uplifters_site_builder_blocks_brands_grid_p . 'logo img{display:block;width:auto;max-width:100%;height:100%;margin:0;object-fit:contain;transition:filter .25s ease,opacity .25s ease;}';
$uplifters_site_builder_blocks_brands_grid_css .= $uplifters_site_builder_blocks_brands_grid_p . 'fallback{font-weight:700;line-height:1.2;word-break:break-word;}';
$uplifters_site_builder_blocks_brands_grid_css .= $uplifters_site_builder_blocks_brands_grid_p . 'name{font-weight:600;line-height:1.3;}';
$uplifters_site_builder_blocks_brands_grid_css .= $uplifters_site_builder_blocks_brands_grid_p . 'count{font-size:12px;line-height:1.3;}';

if ( $uplifters_site_builder_blocks_brands_grid_gray ) {
	// Gray until pointed at or focused, then in color.
	$uplifters_site_builder_blocks_brands_grid_css .= $uplifters_site_builder_blocks_brands_grid_p . 'logo img{filter:grayscale(1);opacity:.75;}';
	$uplifters_site_builder_blocks_brands_grid_css .= $uplifters_site_builder_blocks_brands_grid_p . 'link:hover img,' . $uplifters_site_builder_blocks_brands_grid_p . 'link:focus-visible img{filter:none;opacity:1;}';
}


foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_brands_grid_device => $uplifters_site_builder_blocks_brands_grid_media ) {
	$uplifters_site_builder_blocks_brands_grid_v = $uplifters_site_builder_blocks_brands_grid_values[ $uplifters_site_builder_blocks_brands_grid_device ];

	$uplifters_site_builder_blocks_brands_grid_css .= $uplifters_site_builder_blocks_brands_grid_media;
	$uplifters_site_builder_blocks_brands_grid_css .= $uplifters_site_builder_blocks_brands_grid_p . 'list{grid-template-columns:repeat(' . $uplifters_site_builder_blocks_brands_grid_v['columns'] . ',minmax(0,1fr));gap:' . $uplifters_site_builder_blocks_brands_grid_v['gap'] . 'px;}';
	$uplifters_site_builder_blocks_brands_grid_css .= $uplifters_site_builder_blocks_brands_grid_p . 'link{padding:' . $uplifters_site_builder_blocks_brands_grid_v['padding'] . 'px;border-radius:' . $uplifters_site_builder_blocks_brands_grid_v['radius'] . 'px;background-color:' . $uplifters_site_builder_blocks_brands_grid_v['bg'] . ';border-color:' . $uplifters_site_builder_blocks_brands_grid_v['border'] . ';}';
	$uplifters_site_builder_blocks_brands_grid_css .= $uplifters_site_builder_blocks_brands_grid_p . 'logo{height:' . $uplifters_site_builder_blocks_brands_grid_v['logo_height'] . 'px;}';
	$uplifters_site_builder_blocks_brands_grid_css .= $uplifters_site_builder_blocks_brands_grid_p . 'fallback,' . $uplifters_site_builder_blocks_brands_grid_p . 'name{font-size:' . $uplifters_site_builder_blocks_brands_grid_v['name_size'] . 'px;color:' . $uplifters_site_builder_blocks_brands_grid_v['name_color'] . ';}';
	$uplifters_site_builder_blocks_brands_grid_css .= $uplifters_site_builder_blocks_brands_grid_p . 'count{color:' . $uplifters_site_builder_blocks_brands_grid_v['count_color'] . ';}';
	$uplifters_site_builder_blocks_brands_grid_css .= '' !== $uplifters_site_builder_blocks_brands_grid_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_brands_grid_css );

$uplifters_site_builder_blocks_brands_grid_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'    => $uplifters_site_builder_blocks_brands_grid_instance_id,
		'class' => $uplifters_site_builder_blocks_brands_grid_prefix,
	)
);
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_brands_grid_wrapper_attributes, array() );
	?>
>
	<ul class="uplifters-site-builder-blocks-brands-grid__list">
		<?php foreach ( $uplifters_site_builder_blocks_brands_grid_brands as $uplifters_site_builder_blocks_brands_grid_brand ) : ?>
			<?php $uplifters_site_builder_blocks_brands_grid_has_logo = $uplifters_site_builder_blocks_brands_grid_brand['image_id'] && wp_attachment_is_image( $uplifters_site_builder_blocks_brands_grid_brand['image_id'] ); ?>
			<li class="uplifters-site-builder-blocks-brands-grid__item">
				<a class="uplifters-site-builder-blocks-brands-grid__link" href="<?php echo esc_url( $uplifters_site_builder_blocks_brands_grid_brand['url'] ); ?>">
					<span class="uplifters-site-builder-blocks-brands-grid__logo">
						<?php if ( $uplifters_site_builder_blocks_brands_grid_has_logo ) : ?>
							<?php
							// The brand's name is the logo's alt text, so the link always has
							// a name.
							echo wp_get_attachment_image(
								$uplifters_site_builder_blocks_brands_grid_brand['image_id'],
								'medium',
								false,
								array(
									'alt'     => $uplifters_site_builder_blocks_brands_grid_brand['name'],
									'loading' => 'lazy',
								)
							);
							?>
						<?php else : ?>
							<span class="uplifters-site-builder-blocks-brands-grid__fallback"><?php echo esc_html( $uplifters_site_builder_blocks_brands_grid_brand['name'] ); ?></span>
						<?php endif; ?>
					</span>

					<?php if ( $uplifters_site_builder_blocks_brands_grid_names && $uplifters_site_builder_blocks_brands_grid_has_logo ) : ?>
						<span class="uplifters-site-builder-blocks-brands-grid__name"><?php echo esc_html( $uplifters_site_builder_blocks_brands_grid_brand['name'] ); ?></span>
					<?php endif; ?>

					<?php if ( $uplifters_site_builder_blocks_brands_grid_counts ) : ?>
						<span class="uplifters-site-builder-blocks-brands-grid__count">
							<?php
							echo esc_html(
								sprintf(
									/* translators: %s: number of products of the brand. */
									_n( '%s product', '%s products', $uplifters_site_builder_blocks_brands_grid_brand['count'], 'uplifters-site-builder-blocks' ),
									number_format_i18n( $uplifters_site_builder_blocks_brands_grid_brand['count'] )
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
