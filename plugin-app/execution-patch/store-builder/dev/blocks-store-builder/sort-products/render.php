<?php
/**
 * Server-side render callback for the Sort Products block.
 *
 * The shop's sort orders (popularity, rating, latest, price low to high and
 * high to low, and the store's default), renamed, reordered or hidden as the
 * block says, as a dropdown or a row of buttons. Each order is WooCommerce's
 * own orderby parameter on this archive's address, keeping the filters in
 * use (ShopFilters), so the Product Catalog that shows the archive's products
 * follows it and the address can be shared.
 *
 * The buttons are plain links. The dropdown is a GET form with a Sort
 * button, which view.js hides and replaces by sorting as soon as an order is
 * picked. Only on the shop, product archives and product search; elsewhere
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

if ( ! function_exists( 'wc_get_product' ) || ! \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductArchiveQuery::is_archive() ) {
	return;
}

$uplifters_site_builder_blocks_sort_products_util    = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_sort_products_filters = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\FilterEnhance\ShopFilters::class;
$uplifters_site_builder_blocks_sort_products_prefix  = 'uplifters-site-builder-blocks-sort-products';

$uplifters_site_builder_blocks_sort_products_labels  = $uplifters_site_builder_blocks_sort_products_filters::sort_labels();
$uplifters_site_builder_blocks_sort_products_current = $uplifters_site_builder_blocks_sort_products_filters::current_sort();
$uplifters_site_builder_blocks_sort_products_display = $uplifters_site_builder_blocks_sort_products_util::choice( $attributes['display'] ?? 'dropdown', array( 'dropdown', 'buttons' ), 'dropdown' );

/*
 * The orders to offer, in the block's order. Rating only while the store
 * shows ratings, as WooCommerce's own sorting does.
 */
$uplifters_site_builder_blocks_sort_products_options = array();
$uplifters_site_builder_blocks_sort_products_saved   = isset( $attributes['options'] ) && is_array( $attributes['options'] ) ? $attributes['options'] : array();
$uplifters_site_builder_blocks_sort_products_listed  = array_column( $uplifters_site_builder_blocks_sort_products_saved, 'value' );

foreach ( $uplifters_site_builder_blocks_sort_products_filters::SORTS as $uplifters_site_builder_blocks_sort_products_value ) {
	if ( ! in_array( $uplifters_site_builder_blocks_sort_products_value, $uplifters_site_builder_blocks_sort_products_listed, true ) ) {
		$uplifters_site_builder_blocks_sort_products_saved[] = array( 'value' => $uplifters_site_builder_blocks_sort_products_value, 'show' => $uplifters_site_builder_blocks_sort_products_saved ? false : true );
	}
}

foreach ( $uplifters_site_builder_blocks_sort_products_saved as $uplifters_site_builder_blocks_sort_products_option ) {
	$uplifters_site_builder_blocks_sort_products_value = is_array( $uplifters_site_builder_blocks_sort_products_option ) ? (string) ( $uplifters_site_builder_blocks_sort_products_option['value'] ?? '' ) : '';

	if (
		! isset( $uplifters_site_builder_blocks_sort_products_labels[ $uplifters_site_builder_blocks_sort_products_value ] )
		|| isset( $uplifters_site_builder_blocks_sort_products_options[ $uplifters_site_builder_blocks_sort_products_value ] )
		|| ( isset( $uplifters_site_builder_blocks_sort_products_option['show'] ) && ! $uplifters_site_builder_blocks_sort_products_option['show'] )
		|| ( 'rating' === $uplifters_site_builder_blocks_sort_products_value && ! wc_review_ratings_enabled() )
	) {
		continue;
	}

	$uplifters_site_builder_blocks_sort_products_label = trim( (string) ( $uplifters_site_builder_blocks_sort_products_option['label'] ?? '' ) );

	$uplifters_site_builder_blocks_sort_products_options[ $uplifters_site_builder_blocks_sort_products_value ] = '' !== $uplifters_site_builder_blocks_sort_products_label ? $uplifters_site_builder_blocks_sort_products_label : $uplifters_site_builder_blocks_sort_products_labels[ $uplifters_site_builder_blocks_sort_products_value ];
}

if ( ! $uplifters_site_builder_blocks_sort_products_options ) {
	return;
}

// The order in use is always listed, so the dropdown shows what the products follow.
if ( ! isset( $uplifters_site_builder_blocks_sort_products_options[ $uplifters_site_builder_blocks_sort_products_current ] ) ) {
	$uplifters_site_builder_blocks_sort_products_options = array( $uplifters_site_builder_blocks_sort_products_current => $uplifters_site_builder_blocks_sort_products_labels[ $uplifters_site_builder_blocks_sort_products_current ] ) + $uplifters_site_builder_blocks_sort_products_options;
}

$uplifters_site_builder_blocks_sort_products_label_text = '' !== trim( (string) ( $attributes['label'] ?? '' ) ) ? trim( (string) $attributes['label'] ) : __( 'Sort by', 'uplifters-site-builder-blocks' );
$uplifters_site_builder_blocks_sort_products_show_label = ! isset( $attributes['showLabel'] ) || (bool) $attributes['showLabel'];

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_sort_products_values   = array();
$uplifters_site_builder_blocks_sort_products_previous = array(
	'align'        => 'right',
	'text'         => '#111827',
	'field_bg'     => '#ffffff',
	'field_border' => '#d1d5db',
	'active_bg'    => '#111827',
	'active_text'  => '#ffffff',
	'radius'       => 8,
	'gap'          => 8,
	'font_size'    => 14,
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_sort_products_device ) {
	$uplifters_site_builder_blocks_sort_products_fallback = $uplifters_site_builder_blocks_sort_products_previous;

	$uplifters_site_builder_blocks_sort_products_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_sort_products_util, $uplifters_site_builder_blocks_sort_products_device, $uplifters_site_builder_blocks_sort_products_fallback ) {
		return $uplifters_site_builder_blocks_sort_products_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_sort_products_device, $uplifters_site_builder_blocks_sort_products_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_sort_products_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_sort_products_util, $uplifters_site_builder_blocks_sort_products_get, $uplifters_site_builder_blocks_sort_products_fallback ): string {
		return $uplifters_site_builder_blocks_sort_products_util::color( $uplifters_site_builder_blocks_sort_products_get( $attribute_name, $key ), $uplifters_site_builder_blocks_sort_products_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_sort_products_values[ $uplifters_site_builder_blocks_sort_products_device ] = array(
		'align'        => $uplifters_site_builder_blocks_sort_products_util::choice( $uplifters_site_builder_blocks_sort_products_get( 'alignment', 'align' ), array_keys( $uplifters_site_builder_blocks_sort_products_util::JUSTIFY ), $uplifters_site_builder_blocks_sort_products_fallback['align'] ),
		'text'         => $uplifters_site_builder_blocks_sort_products_color( 'textColor', 'text' ),
		'field_bg'     => $uplifters_site_builder_blocks_sort_products_color( 'fieldBgColor', 'field_bg' ),
		'field_border' => $uplifters_site_builder_blocks_sort_products_color( 'fieldBorderColor', 'field_border' ),
		'active_bg'    => $uplifters_site_builder_blocks_sort_products_color( 'activeBgColor', 'active_bg' ),
		'active_text'  => $uplifters_site_builder_blocks_sort_products_color( 'activeTextColor', 'active_text' ),
		'radius'       => $uplifters_site_builder_blocks_sort_products_util::number( $uplifters_site_builder_blocks_sort_products_get( 'radius', 'radius' ), $uplifters_site_builder_blocks_sort_products_fallback['radius'], 0, 999 ),
		'gap'          => $uplifters_site_builder_blocks_sort_products_util::number( $uplifters_site_builder_blocks_sort_products_get( 'gap', 'gap' ), $uplifters_site_builder_blocks_sort_products_fallback['gap'], 0, 40 ),
		'font'         => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_sort_products_util::responsive_value( $attributes, 'fontFamily', $uplifters_site_builder_blocks_sort_products_device, 'inherit' )
		) ?: 'inherit',
		'font_size'    => $uplifters_site_builder_blocks_sort_products_util::number( $uplifters_site_builder_blocks_sort_products_get( 'fontSize', 'font_size' ), $uplifters_site_builder_blocks_sort_products_fallback['font_size'], 10, 30 ),
	);

	$uplifters_site_builder_blocks_sort_products_previous = $uplifters_site_builder_blocks_sort_products_values[ $uplifters_site_builder_blocks_sort_products_device ];
}

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_sort_products_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-sort-products-' );
$uplifters_site_builder_blocks_sort_products_s           = '#' . $uplifters_site_builder_blocks_sort_products_instance_id;
$uplifters_site_builder_blocks_sort_products_p           = $uplifters_site_builder_blocks_sort_products_s . ' .' . $uplifters_site_builder_blocks_sort_products_prefix . '__';

$uplifters_site_builder_blocks_sort_products_css  = $uplifters_site_builder_blocks_sort_products_s . '{display:flex;}';
$uplifters_site_builder_blocks_sort_products_css .= $uplifters_site_builder_blocks_sort_products_p . 'form,' . $uplifters_site_builder_blocks_sort_products_p . 'nav{display:flex;flex-wrap:wrap;align-items:center;margin:0;}';
$uplifters_site_builder_blocks_sort_products_css .= $uplifters_site_builder_blocks_sort_products_p . 'label{font-weight:600;line-height:1.3;}';
$uplifters_site_builder_blocks_sort_products_css .= $uplifters_site_builder_blocks_sort_products_p . 'label.is-hidden{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}';
$uplifters_site_builder_blocks_sort_products_css .= $uplifters_site_builder_blocks_sort_products_p . 'select{min-height:40px;margin:0;padding:6px 36px 6px 12px;border:1px solid;font:inherit;cursor:pointer;}';
$uplifters_site_builder_blocks_sort_products_css .= $uplifters_site_builder_blocks_sort_products_p . 'submit{min-height:40px;margin:0;padding:0 14px;border:1px solid;font:inherit;font-weight:600;cursor:pointer;}';
$uplifters_site_builder_blocks_sort_products_css .= $uplifters_site_builder_blocks_sort_products_s . '.is-ready .' . $uplifters_site_builder_blocks_sort_products_prefix . '__submit{display:none;}';
$uplifters_site_builder_blocks_sort_products_css .= $uplifters_site_builder_blocks_sort_products_p . 'buttons{display:flex;flex-wrap:wrap;margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_sort_products_css .= $uplifters_site_builder_blocks_sort_products_p . 'buttons li{margin:0;}';
$uplifters_site_builder_blocks_sort_products_css .= $uplifters_site_builder_blocks_sort_products_p . 'button{display:inline-flex;align-items:center;min-height:36px;padding:0 14px;border:1px solid;line-height:1.2;text-decoration:none;white-space:nowrap;}';
$uplifters_site_builder_blocks_sort_products_css .= $uplifters_site_builder_blocks_sort_products_p . 'button:focus-visible,' . $uplifters_site_builder_blocks_sort_products_p . 'select:focus-visible{outline:2px solid currentColor;outline-offset:2px;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_sort_products_device => $uplifters_site_builder_blocks_sort_products_media ) {
	$uplifters_site_builder_blocks_sort_products_v = $uplifters_site_builder_blocks_sort_products_values[ $uplifters_site_builder_blocks_sort_products_device ];
	$uplifters_site_builder_blocks_sort_products_j = $uplifters_site_builder_blocks_sort_products_util::JUSTIFY[ $uplifters_site_builder_blocks_sort_products_v['align'] ];

	$uplifters_site_builder_blocks_sort_products_css .= $uplifters_site_builder_blocks_sort_products_media;
	$uplifters_site_builder_blocks_sort_products_css .= $uplifters_site_builder_blocks_sort_products_s . '{justify-content:' . $uplifters_site_builder_blocks_sort_products_j . ';color:' . $uplifters_site_builder_blocks_sort_products_v['text'] . ';font-family:' . $uplifters_site_builder_blocks_sort_products_v['font'] . ';font-size:' . $uplifters_site_builder_blocks_sort_products_v['font_size'] . 'px;}';
	$uplifters_site_builder_blocks_sort_products_css .= $uplifters_site_builder_blocks_sort_products_p . 'form,' . $uplifters_site_builder_blocks_sort_products_p . 'buttons{gap:' . $uplifters_site_builder_blocks_sort_products_v['gap'] . 'px;justify-content:' . $uplifters_site_builder_blocks_sort_products_j . ';}';
	$uplifters_site_builder_blocks_sort_products_css .= $uplifters_site_builder_blocks_sort_products_p . 'select,' . $uplifters_site_builder_blocks_sort_products_p . 'submit,' . $uplifters_site_builder_blocks_sort_products_p . 'button{border-radius:' . $uplifters_site_builder_blocks_sort_products_v['radius'] . 'px;background-color:' . $uplifters_site_builder_blocks_sort_products_v['field_bg'] . ';border-color:' . $uplifters_site_builder_blocks_sort_products_v['field_border'] . ';color:' . $uplifters_site_builder_blocks_sort_products_v['text'] . ';font-size:' . $uplifters_site_builder_blocks_sort_products_v['font_size'] . 'px;}';
	$uplifters_site_builder_blocks_sort_products_css .= $uplifters_site_builder_blocks_sort_products_p . 'button[aria-current="true"]{background-color:' . $uplifters_site_builder_blocks_sort_products_v['active_bg'] . ';border-color:' . $uplifters_site_builder_blocks_sort_products_v['active_bg'] . ';color:' . $uplifters_site_builder_blocks_sort_products_v['active_text'] . ';}';
	$uplifters_site_builder_blocks_sort_products_css .= '' !== $uplifters_site_builder_blocks_sort_products_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_sort_products_css );

$uplifters_site_builder_blocks_sort_products_form = $uplifters_site_builder_blocks_sort_products_filters::form( array( 'orderby' ) );

$uplifters_site_builder_blocks_sort_products_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'                  => $uplifters_site_builder_blocks_sort_products_instance_id,
		'class'               => $uplifters_site_builder_blocks_sort_products_prefix . ' is-' . $uplifters_site_builder_blocks_sort_products_display,
		'data-wp-interactive' => 'uplifters-site-builder-blocks/sort-products',
		'data-wp-init'        => 'callbacks.start',
	)
);
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_sort_products_wrapper_attributes, array() );
	?>
>
	<?php if ( 'buttons' === $uplifters_site_builder_blocks_sort_products_display ) : ?>
		<nav class="uplifters-site-builder-blocks-sort-products__nav" aria-label="<?php echo esc_attr( $uplifters_site_builder_blocks_sort_products_label_text ); ?>">
			<?php if ( $uplifters_site_builder_blocks_sort_products_show_label ) : ?>
				<span class="uplifters-site-builder-blocks-sort-products__label" aria-hidden="true"><?php echo esc_html( $uplifters_site_builder_blocks_sort_products_label_text ); ?></span>
			<?php endif; ?>
			<ul class="uplifters-site-builder-blocks-sort-products__buttons">
				<?php foreach ( $uplifters_site_builder_blocks_sort_products_options as $uplifters_site_builder_blocks_sort_products_value => $uplifters_site_builder_blocks_sort_products_text ) : ?>
					<li>
						<a
							class="uplifters-site-builder-blocks-sort-products__button"
							href="<?php echo esc_url( $uplifters_site_builder_blocks_sort_products_filters::url_with( array( 'orderby' => (string) $uplifters_site_builder_blocks_sort_products_value ) ) ); ?>"
							rel="nofollow"
							<?php echo (string) $uplifters_site_builder_blocks_sort_products_value === $uplifters_site_builder_blocks_sort_products_current ? 'aria-current="true"' : ''; ?>
						><?php echo esc_html( $uplifters_site_builder_blocks_sort_products_text ); ?></a>
					</li>
				<?php endforeach; ?>
			</ul>
		</nav>
	<?php else : ?>
		<form class="uplifters-site-builder-blocks-sort-products__form" method="get" action="<?php echo esc_url( $uplifters_site_builder_blocks_sort_products_form['action'] ); ?>">
			<?php foreach ( $uplifters_site_builder_blocks_sort_products_form['hidden'] as $uplifters_site_builder_blocks_sort_products_key => $uplifters_site_builder_blocks_sort_products_value ) : ?>
				<input type="hidden" name="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_sort_products_key ); ?>" value="<?php echo esc_attr( $uplifters_site_builder_blocks_sort_products_value ); ?>">
			<?php endforeach; ?>

			<label class="uplifters-site-builder-blocks-sort-products__label<?php echo $uplifters_site_builder_blocks_sort_products_show_label ? '' : ' is-hidden'; ?>" for="<?php echo esc_attr( $uplifters_site_builder_blocks_sort_products_instance_id . '-select' ); ?>"><?php echo esc_html( $uplifters_site_builder_blocks_sort_products_label_text ); ?></label>

			<select id="<?php echo esc_attr( $uplifters_site_builder_blocks_sort_products_instance_id . '-select' ); ?>" class="uplifters-site-builder-blocks-sort-products__select" name="orderby">
				<?php foreach ( $uplifters_site_builder_blocks_sort_products_options as $uplifters_site_builder_blocks_sort_products_value => $uplifters_site_builder_blocks_sort_products_text ) : ?>
					<option value="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_sort_products_value ); ?>"<?php selected( $uplifters_site_builder_blocks_sort_products_current, (string) $uplifters_site_builder_blocks_sort_products_value ); ?>><?php echo esc_html( $uplifters_site_builder_blocks_sort_products_text ); ?></option>
				<?php endforeach; ?>
			</select>

			<button type="submit" class="uplifters-site-builder-blocks-sort-products__submit"><?php esc_html_e( 'Sort', 'uplifters-site-builder-blocks' ); ?></button>
		</form>
	<?php endif; ?>
</div>
