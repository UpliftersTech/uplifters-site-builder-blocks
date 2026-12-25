<?php
/**
 * Server-side render callback for the Store Stats block.
 *
 * Real numbers about the store, each with its label: orders delivered,
 * customers, products, the average rating, reviews and years in business,
 * in the order and with the words the merchant chose. They come from the
 * daily count StoreStats keeps, rounded down only ("12,400+"), and a stat
 * shows only once it reaches the minimum set for it (and is above zero).
 * With nothing to show the block renders nothing.
 *
 * The final number is in the HTML, so it shows without JavaScript and screen
 * readers read it once; view.js only counts the visible copy up from zero
 * when it scrolls into view.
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

$uplifters_site_builder_blocks_store_stats_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_store_stats_stats  = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\StoreEnhance\StoreStats::class;
$uplifters_site_builder_blocks_store_stats_prefix = 'uplifters-site-builder-blocks-store-stats';

$uplifters_site_builder_blocks_store_stats_values = $uplifters_site_builder_blocks_store_stats_stats::values();
$uplifters_site_builder_blocks_store_stats_round  = $uplifters_site_builder_blocks_store_stats_util::choice( (string) ( $attributes['roundTo'] ?? '100' ), $uplifters_site_builder_blocks_store_stats_stats::ROUNDING, '100' );
$uplifters_site_builder_blocks_store_stats_labels = $uplifters_site_builder_blocks_store_stats_stats::labels();

/*
 * The stats to show, in their order.
 */
$uplifters_site_builder_blocks_store_stats_items = array();
$uplifters_site_builder_blocks_store_stats_seen  = array();

foreach ( (array) ( $attributes['stats'] ?? array() ) as $uplifters_site_builder_blocks_store_stats_stat ) {
	$uplifters_site_builder_blocks_store_stats_type = is_array( $uplifters_site_builder_blocks_store_stats_stat ) ? (string) ( $uplifters_site_builder_blocks_store_stats_stat['type'] ?? '' ) : '';

	if ( ! in_array( $uplifters_site_builder_blocks_store_stats_type, $uplifters_site_builder_blocks_store_stats_stats::TYPES, true ) || isset( $uplifters_site_builder_blocks_store_stats_seen[ $uplifters_site_builder_blocks_store_stats_type ] ) || empty( $uplifters_site_builder_blocks_store_stats_stat['show'] ) ) {
		continue;
	}

	$uplifters_site_builder_blocks_store_stats_seen[ $uplifters_site_builder_blocks_store_stats_type ] = true;

	$uplifters_site_builder_blocks_store_stats_real = 'years' === $uplifters_site_builder_blocks_store_stats_type
		? $uplifters_site_builder_blocks_store_stats_stats::years_since( (string) ( $attributes['startDate'] ?? '' ) )
		: ( $uplifters_site_builder_blocks_store_stats_values[ $uplifters_site_builder_blocks_store_stats_type ] ?? null );

	if ( null === $uplifters_site_builder_blocks_store_stats_real || (float) $uplifters_site_builder_blocks_store_stats_real <= 0 || (float) $uplifters_site_builder_blocks_store_stats_real < (float) ( $uplifters_site_builder_blocks_store_stats_stat['minimum'] ?? 0 ) ) {
		continue;
	}

	// A rating needs reviews behind it.
	if ( 'rating' === $uplifters_site_builder_blocks_store_stats_type && (int) ( $uplifters_site_builder_blocks_store_stats_values['reviews'] ?? 0 ) <= 0 ) {
		continue;
	}

	$uplifters_site_builder_blocks_store_stats_label = trim( (string) ( $uplifters_site_builder_blocks_store_stats_stat['label'] ?? '' ) );

	$uplifters_site_builder_blocks_store_stats_items[] = array_merge(
		$uplifters_site_builder_blocks_store_stats_stats::format( $uplifters_site_builder_blocks_store_stats_type, $uplifters_site_builder_blocks_store_stats_real, $uplifters_site_builder_blocks_store_stats_round ),
		array(
			'type'  => $uplifters_site_builder_blocks_store_stats_type,
			'label' => '' !== $uplifters_site_builder_blocks_store_stats_label ? $uplifters_site_builder_blocks_store_stats_label : $uplifters_site_builder_blocks_store_stats_labels[ $uplifters_site_builder_blocks_store_stats_type ],
		)
	);
}

if ( ! $uplifters_site_builder_blocks_store_stats_items ) {
	return;
}

$uplifters_site_builder_blocks_store_stats_layout   = $uplifters_site_builder_blocks_store_stats_util::choice( $attributes['layout'] ?? 'row', array( 'row', 'grid' ), 'row' );
$uplifters_site_builder_blocks_store_stats_dividers = 'row' === $uplifters_site_builder_blocks_store_stats_layout && ( ! isset( $attributes['showDividers'] ) || $attributes['showDividers'] );
$uplifters_site_builder_blocks_store_stats_count    = count( $uplifters_site_builder_blocks_store_stats_items );

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_store_stats_v_all    = array();
$uplifters_site_builder_blocks_store_stats_previous = array(
	'columns'       => 3,
	'gap'           => 32,
	'align'         => 'center',
	'bg'            => 'rgba(0,0,0,0)',
	'item_bg'       => 'rgba(0,0,0,0)',
	'divider'       => '#e5e7eb',
	'item_padding'  => 16,
	'item_radius'   => 12,
	'number_size'   => 44,
	'number_weight' => '800',
	'number_color'  => '#111827',
	'label_size'    => 15,
	'label_color'   => '#6b7280',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_store_stats_device ) {
	$uplifters_site_builder_blocks_store_stats_fallback = $uplifters_site_builder_blocks_store_stats_previous;

	$uplifters_site_builder_blocks_store_stats_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_store_stats_util, $uplifters_site_builder_blocks_store_stats_device, $uplifters_site_builder_blocks_store_stats_fallback ) {
		return $uplifters_site_builder_blocks_store_stats_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_store_stats_device, $uplifters_site_builder_blocks_store_stats_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_store_stats_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_store_stats_util, $uplifters_site_builder_blocks_store_stats_get, $uplifters_site_builder_blocks_store_stats_fallback ): string {
		return $uplifters_site_builder_blocks_store_stats_util::color( $uplifters_site_builder_blocks_store_stats_get( $attribute_name, $key ), $uplifters_site_builder_blocks_store_stats_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_store_stats_v_all[ $uplifters_site_builder_blocks_store_stats_device ] = array(
		'columns'       => $uplifters_site_builder_blocks_store_stats_util::number( $uplifters_site_builder_blocks_store_stats_get( 'columns', 'columns' ), $uplifters_site_builder_blocks_store_stats_fallback['columns'], 1, 6 ),
		'gap'           => $uplifters_site_builder_blocks_store_stats_util::number( $uplifters_site_builder_blocks_store_stats_get( 'gap', 'gap' ), $uplifters_site_builder_blocks_store_stats_fallback['gap'], 0, 80 ),
		'align'         => $uplifters_site_builder_blocks_store_stats_util::choice( $uplifters_site_builder_blocks_store_stats_get( 'textAlign', 'align' ), array_keys( $uplifters_site_builder_blocks_store_stats_util::JUSTIFY ), $uplifters_site_builder_blocks_store_stats_fallback['align'] ),
		'bg'            => $uplifters_site_builder_blocks_store_stats_color( 'bgColor', 'bg' ),
		'item_bg'       => $uplifters_site_builder_blocks_store_stats_color( 'itemBgColor', 'item_bg' ),
		'divider'       => $uplifters_site_builder_blocks_store_stats_color( 'dividerColor', 'divider' ),
		'item_padding'  => $uplifters_site_builder_blocks_store_stats_util::number( $uplifters_site_builder_blocks_store_stats_get( 'itemPadding', 'item_padding' ), $uplifters_site_builder_blocks_store_stats_fallback['item_padding'], 0, 80 ),
		'item_radius'   => $uplifters_site_builder_blocks_store_stats_util::number( $uplifters_site_builder_blocks_store_stats_get( 'itemRadius', 'item_radius' ), $uplifters_site_builder_blocks_store_stats_fallback['item_radius'], 0, 60 ),
		'number_font'   => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_store_stats_util::responsive_value( $attributes, 'numberFontFamily', $uplifters_site_builder_blocks_store_stats_device, 'inherit' )
		) ?: 'inherit',
		'number_size'   => $uplifters_site_builder_blocks_store_stats_util::number( $uplifters_site_builder_blocks_store_stats_get( 'numberFontSize', 'number_size' ), $uplifters_site_builder_blocks_store_stats_fallback['number_size'], 14, 120 ),
		'number_weight' => $uplifters_site_builder_blocks_store_stats_util::choice( (string) $uplifters_site_builder_blocks_store_stats_get( 'numberFontWeight', 'number_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_store_stats_fallback['number_weight'] ),
		'number_color'  => $uplifters_site_builder_blocks_store_stats_color( 'numberColor', 'number_color' ),
		'label_size'    => $uplifters_site_builder_blocks_store_stats_util::number( $uplifters_site_builder_blocks_store_stats_get( 'labelFontSize', 'label_size' ), $uplifters_site_builder_blocks_store_stats_fallback['label_size'], 10, 40 ),
		'label_color'   => $uplifters_site_builder_blocks_store_stats_color( 'labelColor', 'label_color' ),
	);

	$uplifters_site_builder_blocks_store_stats_previous = $uplifters_site_builder_blocks_store_stats_v_all[ $uplifters_site_builder_blocks_store_stats_device ];
}

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_store_stats_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-store-stats-' );
$uplifters_site_builder_blocks_store_stats_s           = '#' . $uplifters_site_builder_blocks_store_stats_instance_id;
$uplifters_site_builder_blocks_store_stats_p           = $uplifters_site_builder_blocks_store_stats_s . ' .' . $uplifters_site_builder_blocks_store_stats_prefix . '__';

$uplifters_site_builder_blocks_store_stats_css  = $uplifters_site_builder_blocks_store_stats_s . ',' . $uplifters_site_builder_blocks_store_stats_s . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_store_stats_css .= $uplifters_site_builder_blocks_store_stats_s . '.alignfull{padding-left:var(--wp--style--root--padding-left,0px);padding-right:var(--wp--style--root--padding-right,0px);}';
$uplifters_site_builder_blocks_store_stats_css .= $uplifters_site_builder_blocks_store_stats_p . 'list{display:grid;margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_store_stats_css .= $uplifters_site_builder_blocks_store_stats_p . 'item{display:flex;flex-direction:column;gap:6px;min-width:0;margin:0;}';
$uplifters_site_builder_blocks_store_stats_css .= $uplifters_site_builder_blocks_store_stats_p . 'number{display:block;line-height:1.1;font-variant-numeric:tabular-nums;}';
$uplifters_site_builder_blocks_store_stats_css .= $uplifters_site_builder_blocks_store_stats_p . 'label{display:block;line-height:1.4;}';
$uplifters_site_builder_blocks_store_stats_css .= $uplifters_site_builder_blocks_store_stats_p . 'sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_store_stats_device => $uplifters_site_builder_blocks_store_stats_media ) {
	$uplifters_site_builder_blocks_store_stats_v       = $uplifters_site_builder_blocks_store_stats_v_all[ $uplifters_site_builder_blocks_store_stats_device ];
	$uplifters_site_builder_blocks_store_stats_columns = min( $uplifters_site_builder_blocks_store_stats_v['columns'], $uplifters_site_builder_blocks_store_stats_count );

	$uplifters_site_builder_blocks_store_stats_css .= $uplifters_site_builder_blocks_store_stats_media;
	$uplifters_site_builder_blocks_store_stats_css .= $uplifters_site_builder_blocks_store_stats_s . '{background-color:' . $uplifters_site_builder_blocks_store_stats_v['bg'] . ';text-align:' . $uplifters_site_builder_blocks_store_stats_v['align'] . ';}';
	$uplifters_site_builder_blocks_store_stats_css .= $uplifters_site_builder_blocks_store_stats_p . 'list{grid-template-columns:repeat(' . $uplifters_site_builder_blocks_store_stats_columns . ',minmax(0,1fr));gap:' . $uplifters_site_builder_blocks_store_stats_v['gap'] . 'px;}';
	$uplifters_site_builder_blocks_store_stats_css .= $uplifters_site_builder_blocks_store_stats_p . 'item{align-items:' . $uplifters_site_builder_blocks_store_stats_util::JUSTIFY[ $uplifters_site_builder_blocks_store_stats_v['align'] ] . ';padding:' . $uplifters_site_builder_blocks_store_stats_v['item_padding'] . 'px;background-color:' . $uplifters_site_builder_blocks_store_stats_v['item_bg'] . ';border-radius:' . $uplifters_site_builder_blocks_store_stats_v['item_radius'] . 'px;border:0;}';

	// Lines between the stats: down the row while every stat fits on it,
	// across when they stack one per line; none in a wrapped grid.
	if ( $uplifters_site_builder_blocks_store_stats_dividers && $uplifters_site_builder_blocks_store_stats_columns >= $uplifters_site_builder_blocks_store_stats_count ) {
		$uplifters_site_builder_blocks_store_stats_css .= $uplifters_site_builder_blocks_store_stats_p . 'item+.' . $uplifters_site_builder_blocks_store_stats_prefix . '__item{border-inline-start:1px solid ' . $uplifters_site_builder_blocks_store_stats_v['divider'] . ';}';
	} elseif ( $uplifters_site_builder_blocks_store_stats_dividers && 1 === $uplifters_site_builder_blocks_store_stats_columns ) {
		$uplifters_site_builder_blocks_store_stats_css .= $uplifters_site_builder_blocks_store_stats_p . 'item+.' . $uplifters_site_builder_blocks_store_stats_prefix . '__item{border-top:1px solid ' . $uplifters_site_builder_blocks_store_stats_v['divider'] . ';}';
	}

	$uplifters_site_builder_blocks_store_stats_css .= $uplifters_site_builder_blocks_store_stats_p . 'number{font-family:' . $uplifters_site_builder_blocks_store_stats_v['number_font'] . ';font-size:' . $uplifters_site_builder_blocks_store_stats_v['number_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_store_stats_v['number_weight'] . ';color:' . $uplifters_site_builder_blocks_store_stats_v['number_color'] . ';}';
	$uplifters_site_builder_blocks_store_stats_css .= $uplifters_site_builder_blocks_store_stats_p . 'label{font-size:' . $uplifters_site_builder_blocks_store_stats_v['label_size'] . 'px;color:' . $uplifters_site_builder_blocks_store_stats_v['label_color'] . ';}';
	$uplifters_site_builder_blocks_store_stats_css .= '' !== $uplifters_site_builder_blocks_store_stats_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_store_stats_css );

global $wp_locale;

$uplifters_site_builder_blocks_store_stats_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'                  => $uplifters_site_builder_blocks_store_stats_instance_id,
		'class'               => $uplifters_site_builder_blocks_store_stats_prefix . ' is-' . $uplifters_site_builder_blocks_store_stats_layout,
		'data-animate'        => ( ! isset( $attributes['animate'] ) || $attributes['animate'] ) ? '1' : '0',
		'data-thousands'      => isset( $wp_locale ) ? (string) $wp_locale->number_format['thousands_sep'] : ',',
		'data-decimal'        => isset( $wp_locale ) ? (string) $wp_locale->number_format['decimal_point'] : '.',
		'data-wp-interactive' => 'uplifters-site-builder-blocks/store-stats',
		'data-wp-init'        => 'callbacks.start',
	)
);
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_store_stats_wrapper_attributes, array() );
	?>
>
	<ul class="uplifters-site-builder-blocks-store-stats__list">
		<?php foreach ( $uplifters_site_builder_blocks_store_stats_items as $uplifters_site_builder_blocks_store_stats_item ) : ?>
			<li class="uplifters-site-builder-blocks-store-stats__item is-<?php echo esc_attr( $uplifters_site_builder_blocks_store_stats_item['type'] ); ?>">
				<?php // The visible number may count up; screen readers get the final one, once. ?>
				<span
					class="uplifters-site-builder-blocks-store-stats__number"
					aria-hidden="true"
					data-value="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_store_stats_item['value'] ); ?>"
					data-decimals="<?php echo esc_attr( (string) $uplifters_site_builder_blocks_store_stats_item['decimals'] ); ?>"
					data-suffix="<?php echo esc_attr( $uplifters_site_builder_blocks_store_stats_item['suffix'] ); ?>"
				><?php echo esc_html( $uplifters_site_builder_blocks_store_stats_item['text'] ); ?></span>
				<span class="uplifters-site-builder-blocks-store-stats__sr"><?php echo esc_html( $uplifters_site_builder_blocks_store_stats_item['text'] ); ?></span>
				<span class="uplifters-site-builder-blocks-store-stats__label"><?php echo esc_html( $uplifters_site_builder_blocks_store_stats_item['label'] ); ?></span>
			</li>
		<?php endforeach; ?>
	</ul>
</div>
