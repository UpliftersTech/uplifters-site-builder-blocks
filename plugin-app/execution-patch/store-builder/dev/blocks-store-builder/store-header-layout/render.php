<?php
/**
 * Server-side render callback for the Store Header Layout block.
 *
 * The header's rows (the top bar, the main row and the bottom row, each a
 * Group Layout holding a Row of Columns, told apart by an is-top, is-main or
 * is-bottom class) inside one header, so a header with a sticky main row is
 * one block, with no settings on the template part around it. The rows'
 * content keeps to the content width.
 *
 * Sticky: the rows the setting keeps (the main row; the main and bottom
 * rows; or the whole header) stay on screen while the rest scrolls away.
 * position: sticky cannot do it, since the header template part around the
 * block is no taller than the block, so view.js fixes the kept rows once
 * they reach the top of the screen (below the admin bar) and leaves a
 * placeholder of their height, so nothing jumps. It also publishes, through
 * the shared overlay store, --uplifters-site-builder-blocks-header-height
 * (the kept rows' height; 0 without sticky) and the header's visible bottom
 * edge for the drawers.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Rendered rows.
 * @var WP_Block $block      Block instance.
 *
 * @package UpliftersSiteBuilderBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$uplifters_site_builder_blocks_store_header_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_store_header_prefix = 'uplifters-site-builder-blocks-store-header-layout';

$uplifters_site_builder_blocks_store_header_sticky = $uplifters_site_builder_blocks_store_header_util::choice( $attributes['sticky'] ?? 'off', array( 'off', 'main', 'main-bottom', 'all' ), 'off' );
$uplifters_site_builder_blocks_store_header_shadow = $uplifters_site_builder_blocks_store_header_util::SHADOWS[ $uplifters_site_builder_blocks_store_header_util::choice( $attributes['stuckShadow'] ?? 'soft', array_keys( $uplifters_site_builder_blocks_store_header_util::SHADOWS ), 'soft' ) ];

$uplifters_site_builder_blocks_store_header_values   = array();
$uplifters_site_builder_blocks_store_header_previous = array(
	'bg'        => '#ffffff',
	'padding_x' => 24,
	'width'     => 1280,
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_store_header_device ) {
	$uplifters_site_builder_blocks_store_header_fallback = $uplifters_site_builder_blocks_store_header_previous;

	$uplifters_site_builder_blocks_store_header_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_store_header_util, $uplifters_site_builder_blocks_store_header_device, $uplifters_site_builder_blocks_store_header_fallback ) {
		return $uplifters_site_builder_blocks_store_header_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_store_header_device, $uplifters_site_builder_blocks_store_header_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_store_header_values[ $uplifters_site_builder_blocks_store_header_device ] = array(
		'bg'        => $uplifters_site_builder_blocks_store_header_util::color( $uplifters_site_builder_blocks_store_header_get( 'backgroundColor', 'bg' ), $uplifters_site_builder_blocks_store_header_fallback['bg'] ),
		'padding_x' => $uplifters_site_builder_blocks_store_header_util::number( $uplifters_site_builder_blocks_store_header_get( 'paddingX', 'padding_x' ), $uplifters_site_builder_blocks_store_header_fallback['padding_x'], 0, 120 ),
		'width'     => $uplifters_site_builder_blocks_store_header_util::number( $uplifters_site_builder_blocks_store_header_get( 'contentWidth', 'width' ), $uplifters_site_builder_blocks_store_header_fallback['width'], 600, 2400 ),
	);

	$uplifters_site_builder_blocks_store_header_previous = $uplifters_site_builder_blocks_store_header_values[ $uplifters_site_builder_blocks_store_header_device ];
}

/*
 * CSS, scoped to this instance. A row without a background of its own shows
 * the header's; a fixed row carries the header's background with it.
 */
$uplifters_site_builder_blocks_store_header_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-store-header-layout-' );
$uplifters_site_builder_blocks_store_header_s           = '#' . $uplifters_site_builder_blocks_store_header_instance_id;
$uplifters_site_builder_blocks_store_header_row         = $uplifters_site_builder_blocks_store_header_s . ' .uplifters-site-builder-blocks-store-header-layout__row';
// A row's Row (its Group Layout's), which the header keeps to its content width.
// The Row sets its padding and margin itself, hence the !important. Full width:
// in the Group Layout's column, auto side margins would otherwise shrink it to
// its content.
$uplifters_site_builder_blocks_store_header_inner = $uplifters_site_builder_blocks_store_header_row . '>.uplifters-site-builder-blocks-group-layout__row';

$uplifters_site_builder_blocks_store_header_css  = $uplifters_site_builder_blocks_store_header_s . '{position:relative;z-index:1000;box-sizing:border-box;}';
$uplifters_site_builder_blocks_store_header_css .= $uplifters_site_builder_blocks_store_header_s . '.alignfull{margin-left:0;margin-right:0;}';
$uplifters_site_builder_blocks_store_header_css .= $uplifters_site_builder_blocks_store_header_inner . '{width:100%;margin-left:auto !important;margin-right:auto !important;box-sizing:border-box;}';
// The row's blocks (its Columns) centered against each other, and the icons against the end of the row.
$uplifters_site_builder_blocks_store_header_css .= $uplifters_site_builder_blocks_store_header_inner . '>*{align-self:center;}';
// A row whose Row has the __middle-below class (a logo, a wide search box and the icons) puts its middle
// Column on a line of its own under the other two on a phone, so the search box gets the whole width.
$uplifters_site_builder_blocks_store_header_below = $uplifters_site_builder_blocks_store_header_inner . '.uplifters-site-builder-blocks-store-header-layout__middle-below';

$uplifters_site_builder_blocks_store_header_css .= '@media(max-width:767px){' . $uplifters_site_builder_blocks_store_header_below . '{grid-template-columns:minmax(0,1fr) auto !important;row-gap:10px !important;}' . $uplifters_site_builder_blocks_store_header_below . '>*:nth-child(2){grid-column:1/-1 !important;grid-row:2;}' . $uplifters_site_builder_blocks_store_header_below . '>*:nth-child(3){grid-column:2 !important;grid-row:1;}}';
$uplifters_site_builder_blocks_store_header_css .= $uplifters_site_builder_blocks_store_header_s . ' .uplifters-site-builder-blocks-store-header-layout__cluster{justify-content:end;}';
// The line under the bottom row.
$uplifters_site_builder_blocks_store_header_css .= $uplifters_site_builder_blocks_store_header_row . '.is-bottom{border-bottom:1px solid #e5e7eb;}';
$uplifters_site_builder_blocks_store_header_css .= $uplifters_site_builder_blocks_store_header_row . '.is-fixed{position:fixed;left:0;right:0;z-index:1000;}';
$uplifters_site_builder_blocks_store_header_css .= $uplifters_site_builder_blocks_store_header_s . ' .uplifters-site-builder-blocks-store-header-layout__placeholder{display:block;}';
$uplifters_site_builder_blocks_store_header_css .= $uplifters_site_builder_blocks_store_header_s . ' .uplifters-site-builder-blocks-store-header-layout__placeholder[hidden]{display:none;}';
$uplifters_site_builder_blocks_store_header_css .= $uplifters_site_builder_blocks_store_header_row . '.is-fixed.is-last-kept{box-shadow:' . $uplifters_site_builder_blocks_store_header_shadow . ';}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_store_header_device => $uplifters_site_builder_blocks_store_header_media ) {
	$uplifters_site_builder_blocks_store_header_v = $uplifters_site_builder_blocks_store_header_values[ $uplifters_site_builder_blocks_store_header_device ];

	$uplifters_site_builder_blocks_store_header_css .= $uplifters_site_builder_blocks_store_header_media;
	$uplifters_site_builder_blocks_store_header_css .= $uplifters_site_builder_blocks_store_header_s . '{background-color:' . $uplifters_site_builder_blocks_store_header_v['bg'] . ';}';
	// :where() keeps this as weak as a rule can be, so a row with a background of its own keeps it.
	$uplifters_site_builder_blocks_store_header_css .= ':where(' . $uplifters_site_builder_blocks_store_header_row . '.is-fixed){background-color:' . $uplifters_site_builder_blocks_store_header_v['bg'] . ';}';
	$uplifters_site_builder_blocks_store_header_css .= $uplifters_site_builder_blocks_store_header_inner . '{max-width:' . $uplifters_site_builder_blocks_store_header_v['width'] . 'px !important;padding-left:' . $uplifters_site_builder_blocks_store_header_v['padding_x'] . 'px !important;padding-right:' . $uplifters_site_builder_blocks_store_header_v['padding_x'] . 'px !important;}';
	$uplifters_site_builder_blocks_store_header_css .= '' !== $uplifters_site_builder_blocks_store_header_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_store_header_css );

// The view module only loads for a header that sticks (StoreHeaderScript).
if ( 'off' !== $uplifters_site_builder_blocks_store_header_sticky ) {
	\UpliftersSiteBuilderBlocks\Modules\StoreBuilder\HeaderEnhance\StoreHeaderScript::enqueue();
}

// A header that sticks is an Interactivity region its module starts on.
$uplifters_site_builder_blocks_store_header_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'          => $uplifters_site_builder_blocks_store_header_instance_id,
		'class'       => $uplifters_site_builder_blocks_store_header_prefix . ' is-sticky-' . $uplifters_site_builder_blocks_store_header_sticky,
		'data-sticky' => $uplifters_site_builder_blocks_store_header_sticky,
	) + ( 'off' !== $uplifters_site_builder_blocks_store_header_sticky ? array(
		'data-wp-interactive' => 'uplifters-site-builder-blocks/store-header-layout',
		'data-wp-init'        => 'callbacks.start',
	) : array() )
);
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_store_header_wrapper_attributes, array() );
	?>
>
	<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- The rendered rows. ?>
</div>
