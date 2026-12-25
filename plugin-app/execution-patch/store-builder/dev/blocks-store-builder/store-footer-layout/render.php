<?php
/**
 * Server-side render callback for the Store Footer Layout block.
 *
 * The footer is a Group Layout (class __inner) holding a Row of link columns
 * (class __columns, a Column each, holding a Row Layout with an Advanced
 * Heading and an Icon List or other blocks) and, under it, the bottom bar
 * (class __bottom): a Row for the copyright notice, trust badges or social
 * icons. Each of them renders itself; this block gives the footer its
 * background, text, border, content width and padding, the colors
 * of its links, and the bottom bar its space above, padding, border and
 * background.
 *
 * The group and its Rows set their padding, margin and background
 * themselves, hence the !important on what the footer decides.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Rendered content group.
 * @var WP_Block $block      Block instance.
 *
 * @package UpliftersSiteBuilderBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$uplifters_site_builder_blocks_store_footer_layout_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_store_footer_layout_prefix = 'uplifters-site-builder-blocks-store-footer-layout';

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_store_footer_layout_spec = array(
	'bg'             => array( 'backgroundColor', 'color', '#111827' ),
	'text'           => array( 'textColor', 'color', '#d1d5db' ),
	'border'         => array( 'borderColor', 'color', '#374151' ),
	'border_top'     => array( 'borderTopWidth', 'number', 0, 0, 20 ),
	'padding_y'      => array( 'paddingY', 'number', 64, 0, 200 ),
	'padding_x'      => array( 'paddingX', 'number', 24, 0, 120 ),
	'width'          => array( 'contentWidth', 'number', 1280, 600, 2400 ),
	'link'           => array( 'linkColor', 'color', '#d1d5db' ),
	'link_hover'     => array( 'linkHoverColor', 'color', '#ffffff' ),
	'font'           => array( 'fontFamily', 'font', 'inherit' ),
	'font_size'      => array( 'fontSize', 'number', 15, 10, 30 ),
	'bottom_bg'      => array( 'bottomBgColor', 'optional', '' ),
	'bottom_padding' => array( 'bottomPaddingY', 'number', 20, 0, 120 ),
	'bottom_border'  => array( 'bottomBorderWidth', 'number', 1, 0, 20 ),
	'bottom_space'   => array( 'bottomSpacing', 'number', 48, 0, 200 ),
);

$uplifters_site_builder_blocks_store_footer_layout_values   = array();
$uplifters_site_builder_blocks_store_footer_layout_previous = array();

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_store_footer_layout_device ) {
	$uplifters_site_builder_blocks_store_footer_layout_v = array();

	foreach ( $uplifters_site_builder_blocks_store_footer_layout_spec as $uplifters_site_builder_blocks_store_footer_layout_key => $uplifters_site_builder_blocks_store_footer_layout_entry ) {
		$uplifters_site_builder_blocks_store_footer_layout_fallback = $uplifters_site_builder_blocks_store_footer_layout_previous[ $uplifters_site_builder_blocks_store_footer_layout_key ] ?? $uplifters_site_builder_blocks_store_footer_layout_entry[2];
		$uplifters_site_builder_blocks_store_footer_layout_raw      = $uplifters_site_builder_blocks_store_footer_layout_util::responsive_value( $attributes, $uplifters_site_builder_blocks_store_footer_layout_entry[0], $uplifters_site_builder_blocks_store_footer_layout_device, 'font' === $uplifters_site_builder_blocks_store_footer_layout_entry[1] ? 'inherit' : $uplifters_site_builder_blocks_store_footer_layout_fallback );

		switch ( $uplifters_site_builder_blocks_store_footer_layout_entry[1] ) {
			case 'color':
				$uplifters_site_builder_blocks_store_footer_layout_v[ $uplifters_site_builder_blocks_store_footer_layout_key ] = $uplifters_site_builder_blocks_store_footer_layout_util::color( $uplifters_site_builder_blocks_store_footer_layout_raw, (string) $uplifters_site_builder_blocks_store_footer_layout_fallback );
				break;
			case 'optional':
				$uplifters_site_builder_blocks_store_footer_layout_v[ $uplifters_site_builder_blocks_store_footer_layout_key ] = '' === trim( (string) $uplifters_site_builder_blocks_store_footer_layout_raw ) ? '' : $uplifters_site_builder_blocks_store_footer_layout_util::color( $uplifters_site_builder_blocks_store_footer_layout_raw, '' );
				break;
			case 'number':
				$uplifters_site_builder_blocks_store_footer_layout_v[ $uplifters_site_builder_blocks_store_footer_layout_key ] = $uplifters_site_builder_blocks_store_footer_layout_util::number( $uplifters_site_builder_blocks_store_footer_layout_raw, (int) $uplifters_site_builder_blocks_store_footer_layout_fallback, $uplifters_site_builder_blocks_store_footer_layout_entry[3], $uplifters_site_builder_blocks_store_footer_layout_entry[4] );
				break;
			default:
				$uplifters_site_builder_blocks_store_footer_layout_v[ $uplifters_site_builder_blocks_store_footer_layout_key ] = \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack( $uplifters_site_builder_blocks_store_footer_layout_raw ) ?: 'inherit';
		}
	}

	$uplifters_site_builder_blocks_store_footer_layout_values[ $uplifters_site_builder_blocks_store_footer_layout_device ] = $uplifters_site_builder_blocks_store_footer_layout_v;
	$uplifters_site_builder_blocks_store_footer_layout_previous                                                    = $uplifters_site_builder_blocks_store_footer_layout_v;
}

$uplifters_site_builder_blocks_store_footer_layout_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-store-footer-layout-' );
$uplifters_site_builder_blocks_store_footer_layout_s           = '#' . $uplifters_site_builder_blocks_store_footer_layout_instance_id;
$uplifters_site_builder_blocks_store_footer_layout_inner_s     = $uplifters_site_builder_blocks_store_footer_layout_s . ' .' . $uplifters_site_builder_blocks_store_footer_layout_prefix . '__inner';
$uplifters_site_builder_blocks_store_footer_layout_bottom_s    = $uplifters_site_builder_blocks_store_footer_layout_s . ' .' . $uplifters_site_builder_blocks_store_footer_layout_prefix . '__bottom';

$uplifters_site_builder_blocks_store_footer_layout_css  = $uplifters_site_builder_blocks_store_footer_layout_s . '{box-sizing:border-box;border-top-style:solid;}';
$uplifters_site_builder_blocks_store_footer_layout_css .= $uplifters_site_builder_blocks_store_footer_layout_s . '.alignfull{margin-left:0;margin-right:0;}';
$uplifters_site_builder_blocks_store_footer_layout_css .= $uplifters_site_builder_blocks_store_footer_layout_inner_s . '{margin-left:auto;margin-right:auto;box-sizing:border-box;}';
$uplifters_site_builder_blocks_store_footer_layout_css .= $uplifters_site_builder_blocks_store_footer_layout_s . ' a{text-decoration:none;transition:color .15s ease;}';
$uplifters_site_builder_blocks_store_footer_layout_css .= $uplifters_site_builder_blocks_store_footer_layout_s . ' a:focus-visible{outline:2px solid currentColor;outline-offset:2px;border-radius:2px;}';
// The bar's blocks centered against each other.
$uplifters_site_builder_blocks_store_footer_layout_css .= $uplifters_site_builder_blocks_store_footer_layout_bottom_s . '{border-top-style:solid;}';
$uplifters_site_builder_blocks_store_footer_layout_css .= $uplifters_site_builder_blocks_store_footer_layout_bottom_s . '>*{align-self:center;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_store_footer_layout_device => $uplifters_site_builder_blocks_store_footer_layout_media ) {
	$uplifters_site_builder_blocks_store_footer_layout_v = $uplifters_site_builder_blocks_store_footer_layout_values[ $uplifters_site_builder_blocks_store_footer_layout_device ];

	$uplifters_site_builder_blocks_store_footer_layout_css .= $uplifters_site_builder_blocks_store_footer_layout_media;
	$uplifters_site_builder_blocks_store_footer_layout_css .= $uplifters_site_builder_blocks_store_footer_layout_s . '{background-color:' . $uplifters_site_builder_blocks_store_footer_layout_v['bg'] . ';color:' . $uplifters_site_builder_blocks_store_footer_layout_v['text'] . ';border-top-width:' . $uplifters_site_builder_blocks_store_footer_layout_v['border_top'] . 'px;border-top-color:' . $uplifters_site_builder_blocks_store_footer_layout_v['border'] . ';font-family:' . $uplifters_site_builder_blocks_store_footer_layout_v['font'] . ';font-size:' . $uplifters_site_builder_blocks_store_footer_layout_v['font_size'] . 'px;}';
	$uplifters_site_builder_blocks_store_footer_layout_css .= $uplifters_site_builder_blocks_store_footer_layout_inner_s . '{max-width:' . $uplifters_site_builder_blocks_store_footer_layout_v['width'] . 'px;padding:' . $uplifters_site_builder_blocks_store_footer_layout_v['padding_y'] . 'px ' . $uplifters_site_builder_blocks_store_footer_layout_v['padding_x'] . 'px;}';
	$uplifters_site_builder_blocks_store_footer_layout_css .= $uplifters_site_builder_blocks_store_footer_layout_s . ' a{color:' . $uplifters_site_builder_blocks_store_footer_layout_v['link'] . ';}';
	$uplifters_site_builder_blocks_store_footer_layout_css .= $uplifters_site_builder_blocks_store_footer_layout_s . ' a:hover{color:' . $uplifters_site_builder_blocks_store_footer_layout_v['link_hover'] . ';}';
	$uplifters_site_builder_blocks_store_footer_layout_css .= $uplifters_site_builder_blocks_store_footer_layout_bottom_s . '{margin-top:' . $uplifters_site_builder_blocks_store_footer_layout_v['bottom_space'] . 'px !important;padding-top:' . $uplifters_site_builder_blocks_store_footer_layout_v['bottom_padding'] . 'px !important;border-top-width:' . $uplifters_site_builder_blocks_store_footer_layout_v['bottom_border'] . 'px;border-top-color:' . $uplifters_site_builder_blocks_store_footer_layout_v['border'] . ';' . ( '' !== $uplifters_site_builder_blocks_store_footer_layout_v['bottom_bg'] ? 'background-color:' . $uplifters_site_builder_blocks_store_footer_layout_v['bottom_bg'] . ' !important;box-shadow:0 0 0 100vmax ' . $uplifters_site_builder_blocks_store_footer_layout_v['bottom_bg'] . ';clip-path:inset(0 -100vmax);padding-bottom:' . $uplifters_site_builder_blocks_store_footer_layout_v['bottom_padding'] . 'px !important;margin-bottom:-' . $uplifters_site_builder_blocks_store_footer_layout_v['padding_y'] . 'px !important;' : '' ) . '}';
	$uplifters_site_builder_blocks_store_footer_layout_css .= '' !== $uplifters_site_builder_blocks_store_footer_layout_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_store_footer_layout_css );

$uplifters_site_builder_blocks_store_footer_layout_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'    => $uplifters_site_builder_blocks_store_footer_layout_instance_id,
		'class' => $uplifters_site_builder_blocks_store_footer_layout_prefix,
	)
);
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_store_footer_layout_wrapper_attributes, array() );
	?>
>
	<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- The rendered content group. ?>
</div>
