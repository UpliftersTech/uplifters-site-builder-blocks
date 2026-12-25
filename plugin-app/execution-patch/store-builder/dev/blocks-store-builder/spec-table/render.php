<?php
/**
 * Server-side render callback for the Spec Table block.
 *
 * The product's weight and dimensions (each on or off, in the store's units)
 * and its visible attributes (ProductSpecs). A row with no value is left out,
 * and with no rows at all the block prints nothing.
 *
 * Layouts: Striped and Bordered are a real <table> with a <th scope="row">
 * label per row; Two-column cards and Plain list are a <dl>. The label column
 * takes the Label width set per device, and on phones every layout stacks
 * the label above its value. No script.
 *
 * The product is the one the block is placed with (ProductContext). The CSS
 * is keyed by the style attributes and attached once (ProductBlocksStyle).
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

if ( ! function_exists( 'wc_get_product' ) ) {
	return;
}

$uplifters_site_builder_blocks_spec_table_product = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductContext::product( $block );

if ( ! $uplifters_site_builder_blocks_spec_table_product ) {
	return;
}

$uplifters_site_builder_blocks_spec_table_rows = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductSpecs::rows(
	$uplifters_site_builder_blocks_spec_table_product,
	! isset( $attributes['showWeight'] ) || (bool) $attributes['showWeight'],
	! isset( $attributes['showDimensions'] ) || (bool) $attributes['showDimensions']
);

if ( ! $uplifters_site_builder_blocks_spec_table_rows ) {
	return;
}

$uplifters_site_builder_blocks_spec_table_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_spec_table_prefix = 'uplifters-site-builder-blocks-spec-table';
$uplifters_site_builder_blocks_spec_table_layout = $uplifters_site_builder_blocks_spec_table_util::choice( $attributes['layout'] ?? 'striped', array( 'striped', 'bordered', 'cards', 'list' ), 'striped' );
$uplifters_site_builder_blocks_spec_table_table  = in_array( $uplifters_site_builder_blocks_spec_table_layout, array( 'striped', 'bordered' ), true );

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_spec_table_values   = array();
$uplifters_site_builder_blocks_spec_table_previous = array(
	'stripe'       => '#f9fafb',
	'border'       => '#e5e7eb',
	'label_width'  => 35,
	'size'         => 15,
	'label_weight' => '600',
	'label'        => '#111827',
	'value'        => '#4b5563',
	'pad_y'        => 12,
	'pad_x'        => 16,
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_spec_table_device ) {
	$uplifters_site_builder_blocks_spec_table_fallback = $uplifters_site_builder_blocks_spec_table_previous;

	$uplifters_site_builder_blocks_spec_table_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_spec_table_util, $uplifters_site_builder_blocks_spec_table_device, $uplifters_site_builder_blocks_spec_table_fallback ) {
		return $uplifters_site_builder_blocks_spec_table_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_spec_table_device, $uplifters_site_builder_blocks_spec_table_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_spec_table_number = static function ( string $attribute_name, string $key, int $minimum, int $maximum ) use ( $uplifters_site_builder_blocks_spec_table_get, $uplifters_site_builder_blocks_spec_table_util, $uplifters_site_builder_blocks_spec_table_fallback ): int {
		return $uplifters_site_builder_blocks_spec_table_util::number( $uplifters_site_builder_blocks_spec_table_get( $attribute_name, $key ), $uplifters_site_builder_blocks_spec_table_fallback[ $key ], $minimum, $maximum );
	};

	$uplifters_site_builder_blocks_spec_table_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_spec_table_get, $uplifters_site_builder_blocks_spec_table_util, $uplifters_site_builder_blocks_spec_table_fallback ): string {
		return $uplifters_site_builder_blocks_spec_table_util::color( $uplifters_site_builder_blocks_spec_table_get( $attribute_name, $key ), $uplifters_site_builder_blocks_spec_table_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_spec_table_values[ $uplifters_site_builder_blocks_spec_table_device ] = array(
		'stripe'       => $uplifters_site_builder_blocks_spec_table_color( 'stripeColor', 'stripe' ),
		'border'       => $uplifters_site_builder_blocks_spec_table_color( 'borderColor', 'border' ),
		'label_width'  => $uplifters_site_builder_blocks_spec_table_number( 'labelWidth', 'label_width', 10, 100 ),
		'font'         => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_spec_table_util::responsive_value( $attributes, 'fontFamily', $uplifters_site_builder_blocks_spec_table_device, 'inherit' )
		) ?: 'inherit',
		'size'         => $uplifters_site_builder_blocks_spec_table_number( 'fontSize', 'size', 10, 28 ),
		'label_weight' => $uplifters_site_builder_blocks_spec_table_util::choice( (string) $uplifters_site_builder_blocks_spec_table_get( 'labelFontWeight', 'label_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_spec_table_fallback['label_weight'] ),
		'label'        => $uplifters_site_builder_blocks_spec_table_color( 'labelColor', 'label' ),
		'value'        => $uplifters_site_builder_blocks_spec_table_color( 'valueColor', 'value' ),
		'pad_y'        => $uplifters_site_builder_blocks_spec_table_number( 'cellPaddingY', 'pad_y', 0, 40 ),
		'pad_x'        => $uplifters_site_builder_blocks_spec_table_number( 'cellPaddingX', 'pad_x', 0, 40 ),
	);

	$uplifters_site_builder_blocks_spec_table_previous = $uplifters_site_builder_blocks_spec_table_values[ $uplifters_site_builder_blocks_spec_table_device ];
}

/*
 * CSS, keyed by the style attributes.
 */
$uplifters_site_builder_blocks_spec_table_style_attributes = $attributes;
unset( $uplifters_site_builder_blocks_spec_table_style_attributes['preview'], $uplifters_site_builder_blocks_spec_table_style_attributes['showWeight'], $uplifters_site_builder_blocks_spec_table_style_attributes['showDimensions'] );

$uplifters_site_builder_blocks_spec_table_class = $uplifters_site_builder_blocks_spec_table_prefix . '-' . substr( md5( (string) wp_json_encode( $uplifters_site_builder_blocks_spec_table_style_attributes ) ), 0, 10 );
$uplifters_site_builder_blocks_spec_table_s     = '.' . $uplifters_site_builder_blocks_spec_table_class;
$uplifters_site_builder_blocks_spec_table_p     = $uplifters_site_builder_blocks_spec_table_s . ' .' . $uplifters_site_builder_blocks_spec_table_prefix . '__';
$uplifters_site_builder_blocks_spec_table_cells = $uplifters_site_builder_blocks_spec_table_p . 'label,' . $uplifters_site_builder_blocks_spec_table_p . 'value';

$uplifters_site_builder_blocks_spec_table_css  = $uplifters_site_builder_blocks_spec_table_s . ',' . $uplifters_site_builder_blocks_spec_table_s . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_s . '{width:100%;margin:0;line-height:1.5;}';
$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_cells . '{margin:0;text-align:left;vertical-align:top;overflow-wrap:break-word;}';
$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_p . 'value p{margin:0;}';

switch ( $uplifters_site_builder_blocks_spec_table_layout ) {
	case 'striped':
	case 'bordered':
		$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_s . '{border-collapse:collapse;border:0;}';
		$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_cells . '{border:0;background:none;}';
		break;

	case 'cards':
		$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_s . '{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;padding:0;}';
		$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_p . 'row{display:flex;flex-direction:column;gap:2px;margin:0;border-radius:10px;}';
		break;

	default:
		$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_s . '{padding:0;}';
		$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_p . 'row{display:flex;gap:16px;margin:0;}';
		$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_p . 'value{flex:1 1 0;min-width:0;}';
}

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_spec_table_device => $uplifters_site_builder_blocks_spec_table_media ) {
	$uplifters_site_builder_blocks_spec_table_v   = $uplifters_site_builder_blocks_spec_table_values[ $uplifters_site_builder_blocks_spec_table_device ];
	$uplifters_site_builder_blocks_spec_table_pad = $uplifters_site_builder_blocks_spec_table_v['pad_y'] . 'px ' . $uplifters_site_builder_blocks_spec_table_v['pad_x'] . 'px';

	$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_media;
	$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_s . '{font-family:' . $uplifters_site_builder_blocks_spec_table_v['font'] . ';font-size:' . $uplifters_site_builder_blocks_spec_table_v['size'] . 'px;}';
	$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_p . 'label{color:' . $uplifters_site_builder_blocks_spec_table_v['label'] . ';font-weight:' . $uplifters_site_builder_blocks_spec_table_v['label_weight'] . ';}';
	$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_p . 'value{color:' . $uplifters_site_builder_blocks_spec_table_v['value'] . ';}';

	switch ( $uplifters_site_builder_blocks_spec_table_layout ) {
		case 'striped':
			$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_cells . '{padding:' . $uplifters_site_builder_blocks_spec_table_pad . ';}';
			$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_p . 'label{width:' . $uplifters_site_builder_blocks_spec_table_v['label_width'] . '%;}';
			$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_p . 'row:nth-child(odd)>*{background-color:' . $uplifters_site_builder_blocks_spec_table_v['stripe'] . ';}';
			$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_p . 'row{border-bottom:1px solid ' . $uplifters_site_builder_blocks_spec_table_v['border'] . ';}';
			break;

		case 'bordered':
			$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_cells . '{padding:' . $uplifters_site_builder_blocks_spec_table_pad . ';border:1px solid ' . $uplifters_site_builder_blocks_spec_table_v['border'] . ';}';
			$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_p . 'label{width:' . $uplifters_site_builder_blocks_spec_table_v['label_width'] . '%;background-color:' . $uplifters_site_builder_blocks_spec_table_v['stripe'] . ';}';
			break;

		case 'cards':
			$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_p . 'row{padding:' . $uplifters_site_builder_blocks_spec_table_pad . ';border:1px solid ' . $uplifters_site_builder_blocks_spec_table_v['border'] . ';background-color:' . $uplifters_site_builder_blocks_spec_table_v['stripe'] . ';}';
			break;

		default:
			$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_p . 'row{padding:' . $uplifters_site_builder_blocks_spec_table_v['pad_y'] . 'px 0;border-bottom:1px solid ' . $uplifters_site_builder_blocks_spec_table_v['border'] . ';}';
			$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_p . 'label{flex:0 0 ' . $uplifters_site_builder_blocks_spec_table_v['label_width'] . '%;}';
	}

	$uplifters_site_builder_blocks_spec_table_css .= '' !== $uplifters_site_builder_blocks_spec_table_media ? '}' : '';
}

// Phones: the label above its value, in every layout.
$uplifters_site_builder_blocks_spec_table_css .= '@media(max-width:767px){';
$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_table
	? $uplifters_site_builder_blocks_spec_table_p . 'row,' . $uplifters_site_builder_blocks_spec_table_cells . '{display:block;width:100%;}' . $uplifters_site_builder_blocks_spec_table_p . 'label{padding-bottom:0;}' . $uplifters_site_builder_blocks_spec_table_s . ' tbody{display:block;}'
	: $uplifters_site_builder_blocks_spec_table_p . 'row{flex-direction:column;gap:2px;}' . $uplifters_site_builder_blocks_spec_table_p . 'label{flex-basis:auto;}';

if ( 'cards' === $uplifters_site_builder_blocks_spec_table_layout ) {
	$uplifters_site_builder_blocks_spec_table_css .= $uplifters_site_builder_blocks_spec_table_s . '{grid-template-columns:minmax(0,1fr);}';
}

$uplifters_site_builder_blocks_spec_table_css .= '}';

\UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductBlocksStyle::enqueue_once(
	$block,
	$uplifters_site_builder_blocks_spec_table_class,
	$uplifters_site_builder_blocks_spec_table_css
);

$uplifters_site_builder_blocks_spec_table_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class' => $uplifters_site_builder_blocks_spec_table_prefix . ' ' . $uplifters_site_builder_blocks_spec_table_class . ' is-layout-' . $uplifters_site_builder_blocks_spec_table_layout,
	)
);
?>
<?php if ( $uplifters_site_builder_blocks_spec_table_table ) : ?>
	<table
		<?php
		// get_block_wrapper_attributes() already escapes every value with
		// esc_attr() before returning. wp_kses() with an empty allowlist
		// leaves that string unchanged and satisfies static analysis.
		echo wp_kses( $uplifters_site_builder_blocks_spec_table_wrapper_attributes, array() );
		?>
	>
		<tbody>
			<?php foreach ( $uplifters_site_builder_blocks_spec_table_rows as $uplifters_site_builder_blocks_spec_table_row ) : ?>
				<tr class="uplifters-site-builder-blocks-spec-table__row is-<?php echo esc_attr( sanitize_html_class( $uplifters_site_builder_blocks_spec_table_row['key'] ) ); ?>">
					<th class="uplifters-site-builder-blocks-spec-table__label" scope="row"><?php echo esc_html( $uplifters_site_builder_blocks_spec_table_row['label'] ); ?></th>
					<td class="uplifters-site-builder-blocks-spec-table__value"><?php echo wp_kses_post( $uplifters_site_builder_blocks_spec_table_row['value'] ); ?></td>
				</tr>
			<?php endforeach; ?>
		</tbody>
	</table>
<?php else : ?>
	<dl
		<?php
		// See above: escaped by get_block_wrapper_attributes().
		echo wp_kses( $uplifters_site_builder_blocks_spec_table_wrapper_attributes, array() );
		?>
	>
		<?php foreach ( $uplifters_site_builder_blocks_spec_table_rows as $uplifters_site_builder_blocks_spec_table_row ) : ?>
			<div class="uplifters-site-builder-blocks-spec-table__row is-<?php echo esc_attr( sanitize_html_class( $uplifters_site_builder_blocks_spec_table_row['key'] ) ); ?>">
				<dt class="uplifters-site-builder-blocks-spec-table__label"><?php echo esc_html( $uplifters_site_builder_blocks_spec_table_row['label'] ); ?></dt>
				<dd class="uplifters-site-builder-blocks-spec-table__value"><?php echo wp_kses_post( $uplifters_site_builder_blocks_spec_table_row['value'] ); ?></dd>
			</div>
		<?php endforeach; ?>
	</dl>
<?php endif; ?>
