<?php
/**
 * Server-side render callback for the Account Icon block.
 *
 * A link to the My Account page, shown as an icon only: no name, no label and
 * no dropdown. The link's text for screen readers is "My account".
 *
 * Settings go through the extension filter every split block offers; its
 * link_attributes are added to the link (data attributes, say).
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

if ( ! function_exists( 'wc_get_page_permalink' ) ) {
	return;
}

$uplifters_site_builder_blocks_account_icon_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_account_icon_prefix = 'uplifters-site-builder-blocks-account-icon';

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_account_icon_args = (array) apply_filters(
	'uplifters_site_builder_blocks_account_icon_render_args',
	array(
		'label'           => __( 'My account', 'uplifters-site-builder-blocks' ),
		'url'             => (string) wc_get_page_permalink( 'myaccount' ),
		'link_attributes' => array(),
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_account_icon_icons = array(
	'person'        => array( 'M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6m2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0m4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4m-1-.004c-.001-.246-.154-.986-.832-1.664C11.516 10.68 10.289 10 8 10s-3.516.68-4.168 1.332c-.678.678-.83 1.418-.832 1.664z' ),
	'person-circle' => array( 'M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0', 'M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1' ),
	'person-badge'  => array( 'M6.5 2a.5.5 0 0 0 0 1h3a.5.5 0 0 0 0-1zM11 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0', 'M4.5 0A2.5 2.5 0 0 0 2 2.5V14a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V2.5A2.5 2.5 0 0 0 11.5 0zM3 2.5A1.5 1.5 0 0 1 4.5 1h7A1.5 1.5 0 0 1 13 2.5v10.795a4.2 4.2 0 0 0-.776-.492C11.392 12.387 10.063 12 8 12s-3.392.387-4.224.803a4.2 4.2 0 0 0-.776.492z' ),
	'person-square' => array( 'M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0', 'M2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2zm12 1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1v-1c0-1-1-4-6-4s-6 3-6 4v1a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z' ),
);
$uplifters_site_builder_blocks_account_icon_icon  = $uplifters_site_builder_blocks_account_icon_icons[ $uplifters_site_builder_blocks_account_icon_util::choice( $attributes['icon'] ?? 'person', array_keys( $uplifters_site_builder_blocks_account_icon_icons ), 'person' ) ];

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_account_icon_spec = array(
	'icon_size' => array( 'iconSize', 'number', 22, 12, 64 ),
	'icon'      => array( 'iconColor', 'color', '#111827' ),
	'hover'     => array( 'hoverColor', 'color', '#2563eb' ),
);

$uplifters_site_builder_blocks_account_icon_values   = array();
$uplifters_site_builder_blocks_account_icon_previous = array();

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_account_icon_device ) {
	$uplifters_site_builder_blocks_account_icon_v = array();

	foreach ( $uplifters_site_builder_blocks_account_icon_spec as $uplifters_site_builder_blocks_account_icon_key => $uplifters_site_builder_blocks_account_icon_entry ) {
		$uplifters_site_builder_blocks_account_icon_fallback = $uplifters_site_builder_blocks_account_icon_previous[ $uplifters_site_builder_blocks_account_icon_key ] ?? $uplifters_site_builder_blocks_account_icon_entry[2];
		$uplifters_site_builder_blocks_account_icon_raw      = $uplifters_site_builder_blocks_account_icon_util::responsive_value( $attributes, $uplifters_site_builder_blocks_account_icon_entry[0], $uplifters_site_builder_blocks_account_icon_device, $uplifters_site_builder_blocks_account_icon_fallback );

		if ( 'color' === $uplifters_site_builder_blocks_account_icon_entry[1] ) {
			$uplifters_site_builder_blocks_account_icon_v[ $uplifters_site_builder_blocks_account_icon_key ] = $uplifters_site_builder_blocks_account_icon_util::color( $uplifters_site_builder_blocks_account_icon_raw, (string) $uplifters_site_builder_blocks_account_icon_fallback );
		} else {
			$uplifters_site_builder_blocks_account_icon_v[ $uplifters_site_builder_blocks_account_icon_key ] = $uplifters_site_builder_blocks_account_icon_util::number( $uplifters_site_builder_blocks_account_icon_raw, (int) $uplifters_site_builder_blocks_account_icon_fallback, $uplifters_site_builder_blocks_account_icon_entry[3], $uplifters_site_builder_blocks_account_icon_entry[4] );
		}
	}

	$uplifters_site_builder_blocks_account_icon_values[ $uplifters_site_builder_blocks_account_icon_device ] = $uplifters_site_builder_blocks_account_icon_v;
	$uplifters_site_builder_blocks_account_icon_previous                                                     = $uplifters_site_builder_blocks_account_icon_v;
}

$uplifters_site_builder_blocks_account_icon_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-account-icon-' );
$uplifters_site_builder_blocks_account_icon_s           = '#' . $uplifters_site_builder_blocks_account_icon_instance_id;
$uplifters_site_builder_blocks_account_icon_p           = $uplifters_site_builder_blocks_account_icon_s . ' .' . $uplifters_site_builder_blocks_account_icon_prefix . '__';

$uplifters_site_builder_blocks_account_icon_css  = $uplifters_site_builder_blocks_account_icon_s . '{position:relative;display:inline-flex;align-items:center;line-height:1;}';
$uplifters_site_builder_blocks_account_icon_css .= $uplifters_site_builder_blocks_account_icon_p . 'link{display:inline-flex;align-items:center;min-height:40px;text-decoration:none;transition:color .15s ease;}';
$uplifters_site_builder_blocks_account_icon_css .= $uplifters_site_builder_blocks_account_icon_p . 'link svg{flex:none;fill:currentColor;}';
$uplifters_site_builder_blocks_account_icon_css .= $uplifters_site_builder_blocks_account_icon_p . 'sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}';
$uplifters_site_builder_blocks_account_icon_css .= $uplifters_site_builder_blocks_account_icon_s . ' a:focus-visible{outline:2px solid currentColor;outline-offset:2px;border-radius:4px;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_account_icon_device => $uplifters_site_builder_blocks_account_icon_media ) {
	$uplifters_site_builder_blocks_account_icon_v = $uplifters_site_builder_blocks_account_icon_values[ $uplifters_site_builder_blocks_account_icon_device ];

	$uplifters_site_builder_blocks_account_icon_css .= $uplifters_site_builder_blocks_account_icon_media;
	$uplifters_site_builder_blocks_account_icon_css .= $uplifters_site_builder_blocks_account_icon_p . 'link{color:' . $uplifters_site_builder_blocks_account_icon_v['icon'] . ';}';
	$uplifters_site_builder_blocks_account_icon_css .= $uplifters_site_builder_blocks_account_icon_p . 'link svg{width:' . $uplifters_site_builder_blocks_account_icon_v['icon_size'] . 'px;height:' . $uplifters_site_builder_blocks_account_icon_v['icon_size'] . 'px;}';
	$uplifters_site_builder_blocks_account_icon_css .= $uplifters_site_builder_blocks_account_icon_p . 'link:hover{color:' . $uplifters_site_builder_blocks_account_icon_v['hover'] . ';}';
	$uplifters_site_builder_blocks_account_icon_css .= '' !== $uplifters_site_builder_blocks_account_icon_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_account_icon_css );

// The link's own attributes, and those the extension filter adds.
$uplifters_site_builder_blocks_account_icon_link_attributes = '';

foreach ( (array) $uplifters_site_builder_blocks_account_icon_args['link_attributes'] as $uplifters_site_builder_blocks_account_icon_name_attr => $uplifters_site_builder_blocks_account_icon_value_attr ) {
	if ( is_string( $uplifters_site_builder_blocks_account_icon_name_attr ) && preg_match( '/^(data|aria)-[a-z0-9-]+$/', $uplifters_site_builder_blocks_account_icon_name_attr ) ) {
		$uplifters_site_builder_blocks_account_icon_link_attributes .= ' ' . $uplifters_site_builder_blocks_account_icon_name_attr . '="' . esc_attr( (string) $uplifters_site_builder_blocks_account_icon_value_attr ) . '"';
	}
}

$uplifters_site_builder_blocks_account_icon_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'    => $uplifters_site_builder_blocks_account_icon_instance_id,
		'class' => $uplifters_site_builder_blocks_account_icon_prefix,
	)
);
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_account_icon_wrapper_attributes, array() );
	?>
>
	<a class="uplifters-site-builder-blocks-account-icon__link" href="<?php echo esc_url( (string) $uplifters_site_builder_blocks_account_icon_args['url'] ); ?>"<?php echo $uplifters_site_builder_blocks_account_icon_link_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Names checked and values escaped above. ?>>
		<?php echo \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\AccountEnhance\AccountPage::svg( $uplifters_site_builder_blocks_account_icon_icon ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Built from escaped path data. ?>
		<span class="uplifters-site-builder-blocks-account-icon__sr"><?php echo esc_html( (string) $uplifters_site_builder_blocks_account_icon_args['label'] ); ?></span>
	</a>
</div>
