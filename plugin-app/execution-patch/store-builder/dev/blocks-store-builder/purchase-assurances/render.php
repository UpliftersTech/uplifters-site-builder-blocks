<?php
/**
 * Server-side render callback for the Purchase Assurances block.
 *
 * Two to four short promises for near the buy button, in the cart or in a
 * cart drawer (ProductAssurances): an icon, a title ("30-day free returns"),
 * and optionally a detail and a link to the policy page. A promise with a
 * detail is a native <details>: its title opens it, with no script. One with
 * only a link links its title. {return_days} and {warranty_months} are the
 * store's own values, so changing a policy changes every block.
 *
 * Layouts, per device: a list, a row, or compact chips. The icons are
 * decorative; the words carry the meaning.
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

$uplifters_site_builder_blocks_purchase_assurances_helper = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductAssurances::class;
$uplifters_site_builder_blocks_purchase_assurances_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_purchase_assurances_prefix = 'uplifters-site-builder-blocks-purchase-assurances';
$uplifters_site_builder_blocks_purchase_assurances_items  = $uplifters_site_builder_blocks_purchase_assurances_helper::items( $attributes['items'] ?? array(), ! isset( $attributes['autoCashOnDelivery'] ) || (bool) $attributes['autoCashOnDelivery'] );

if ( ! $uplifters_site_builder_blocks_purchase_assurances_items ) {
	return;
}

$uplifters_site_builder_blocks_purchase_assurances_icons = $uplifters_site_builder_blocks_purchase_assurances_helper::icons();

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_purchase_assurances_values   = array();
$uplifters_site_builder_blocks_purchase_assurances_previous = array(
	'layout'       => 'row',
	'icon_size'    => 20,
	'icon'         => '#16a34a',
	'title_size'   => 15,
	'title_weight' => '600',
	'title'        => '#111827',
	'detail_size'  => 14,
	'detail'       => '#4b5563',
	'bg'           => '#f9fafb',
	'border'       => 1,
	'border_color' => '#e5e7eb',
	'radius'       => 10,
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_purchase_assurances_device ) {
	$uplifters_site_builder_blocks_purchase_assurances_fallback = $uplifters_site_builder_blocks_purchase_assurances_previous;

	$uplifters_site_builder_blocks_purchase_assurances_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_purchase_assurances_util, $uplifters_site_builder_blocks_purchase_assurances_device, $uplifters_site_builder_blocks_purchase_assurances_fallback ) {
		return $uplifters_site_builder_blocks_purchase_assurances_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_purchase_assurances_device, $uplifters_site_builder_blocks_purchase_assurances_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_purchase_assurances_number = static function ( string $attribute_name, string $key, int $minimum, int $maximum ) use ( $uplifters_site_builder_blocks_purchase_assurances_get, $uplifters_site_builder_blocks_purchase_assurances_util, $uplifters_site_builder_blocks_purchase_assurances_fallback ): int {
		return $uplifters_site_builder_blocks_purchase_assurances_util::number( $uplifters_site_builder_blocks_purchase_assurances_get( $attribute_name, $key ), $uplifters_site_builder_blocks_purchase_assurances_fallback[ $key ], $minimum, $maximum );
	};

	$uplifters_site_builder_blocks_purchase_assurances_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_purchase_assurances_get, $uplifters_site_builder_blocks_purchase_assurances_util, $uplifters_site_builder_blocks_purchase_assurances_fallback ): string {
		return $uplifters_site_builder_blocks_purchase_assurances_util::color( $uplifters_site_builder_blocks_purchase_assurances_get( $attribute_name, $key ), $uplifters_site_builder_blocks_purchase_assurances_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_purchase_assurances_values[ $uplifters_site_builder_blocks_purchase_assurances_device ] = array(
		'layout'       => $uplifters_site_builder_blocks_purchase_assurances_util::choice( (string) $uplifters_site_builder_blocks_purchase_assurances_get( 'layout', 'layout' ), array( 'list', 'row', 'chips' ), $uplifters_site_builder_blocks_purchase_assurances_fallback['layout'] ),
		'icon_size'    => $uplifters_site_builder_blocks_purchase_assurances_number( 'iconSize', 'icon_size', 12, 48 ),
		'icon'         => $uplifters_site_builder_blocks_purchase_assurances_color( 'iconColor', 'icon' ),
		'title_font'   => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_purchase_assurances_util::responsive_value( $attributes, 'titleFontFamily', $uplifters_site_builder_blocks_purchase_assurances_device, 'inherit' )
		) ?: 'inherit',
		'title_size'   => $uplifters_site_builder_blocks_purchase_assurances_number( 'titleFontSize', 'title_size', 10, 28 ),
		'title_weight' => $uplifters_site_builder_blocks_purchase_assurances_util::choice( (string) $uplifters_site_builder_blocks_purchase_assurances_get( 'titleFontWeight', 'title_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_purchase_assurances_fallback['title_weight'] ),
		'title'        => $uplifters_site_builder_blocks_purchase_assurances_color( 'titleColor', 'title' ),
		'detail_size'  => $uplifters_site_builder_blocks_purchase_assurances_number( 'detailFontSize', 'detail_size', 10, 24 ),
		'detail'       => $uplifters_site_builder_blocks_purchase_assurances_color( 'detailColor', 'detail' ),
		'bg'           => $uplifters_site_builder_blocks_purchase_assurances_color( 'bgColor', 'bg' ),
		'border'       => $uplifters_site_builder_blocks_purchase_assurances_number( 'borderWidth', 'border', 0, 6 ),
		'border_color' => $uplifters_site_builder_blocks_purchase_assurances_color( 'borderColor', 'border_color' ),
		'radius'       => $uplifters_site_builder_blocks_purchase_assurances_number( 'radius', 'radius', 0, 40 ),
	);

	$uplifters_site_builder_blocks_purchase_assurances_previous = $uplifters_site_builder_blocks_purchase_assurances_values[ $uplifters_site_builder_blocks_purchase_assurances_device ];
}

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_purchase_assurances_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-purchase-assurances-' );
$uplifters_site_builder_blocks_purchase_assurances_selector    = '#' . $uplifters_site_builder_blocks_purchase_assurances_instance_id;
$uplifters_site_builder_blocks_purchase_assurances_p           = $uplifters_site_builder_blocks_purchase_assurances_selector . ' .' . $uplifters_site_builder_blocks_purchase_assurances_prefix . '__';
$uplifters_site_builder_blocks_purchase_assurances_title       = $uplifters_site_builder_blocks_purchase_assurances_p . 'title';

$uplifters_site_builder_blocks_purchase_assurances_css  = $uplifters_site_builder_blocks_purchase_assurances_selector . ',' . $uplifters_site_builder_blocks_purchase_assurances_selector . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_selector . '{display:flex;margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_p . 'item{min-width:0;margin:0;border-style:solid;line-height:1.4;}';
$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_p . 'head{display:flex;align-items:center;gap:10px;}';
$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_p . 'icon{display:block;flex:0 0 auto;fill:currentColor;}';
$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_title . ' a{color:inherit;text-decoration:underline;text-underline-offset:2px;}';
$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_p . 'details>summary{list-style:none;cursor:pointer;}';
$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_p . 'details>summary::-webkit-details-marker{display:none;}';
$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_p . 'details>summary::marker{content:"";}';
$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_p . 'details>summary:focus-visible{outline:2px solid currentColor;outline-offset:2px;}';
$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_p . 'details>summary::after{content:"";flex:0 0 auto;width:7px;height:7px;margin-left:auto;border-right:2px solid currentColor;border-bottom:2px solid currentColor;opacity:.5;transform:rotate(45deg);transition:transform .2s ease;}';
$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_p . 'details[open]>summary::after{transform:rotate(-135deg);}';
$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_p . 'detail{margin:6px 0 0;}';
$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_p . 'detail a{color:inherit;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_purchase_assurances_device => $uplifters_site_builder_blocks_purchase_assurances_media ) {
	$uplifters_site_builder_blocks_purchase_assurances_v = $uplifters_site_builder_blocks_purchase_assurances_values[ $uplifters_site_builder_blocks_purchase_assurances_device ];

	$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_media;

	switch ( $uplifters_site_builder_blocks_purchase_assurances_v['layout'] ) {
		case 'list':
			$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_selector . '{flex-direction:column;flex-wrap:nowrap;gap:8px;}';
			$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_p . 'item{flex:0 0 auto;padding:12px 14px;border-radius:' . $uplifters_site_builder_blocks_purchase_assurances_v['radius'] . 'px;}';
			break;
		case 'chips':
			$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_selector . '{flex-direction:row;flex-wrap:wrap;gap:8px;}';
			$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_p . 'item{flex:0 1 auto;padding:6px 12px;border-radius:999px;}';
			$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_p . 'head{gap:6px;}';
			break;
		default:
			$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_selector . '{flex-direction:row;flex-wrap:wrap;gap:12px;}';
			$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_p . 'item{flex:1 1 160px;padding:14px 16px;border-radius:' . $uplifters_site_builder_blocks_purchase_assurances_v['radius'] . 'px;}';
	}

	$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_p . 'item{background-color:' . $uplifters_site_builder_blocks_purchase_assurances_v['bg'] . ';border-width:' . $uplifters_site_builder_blocks_purchase_assurances_v['border'] . 'px;border-color:' . $uplifters_site_builder_blocks_purchase_assurances_v['border_color'] . ';}';
	$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_p . 'icon{width:' . $uplifters_site_builder_blocks_purchase_assurances_v['icon_size'] . 'px;height:' . $uplifters_site_builder_blocks_purchase_assurances_v['icon_size'] . 'px;color:' . $uplifters_site_builder_blocks_purchase_assurances_v['icon'] . ';}';
	$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_title . '{color:' . $uplifters_site_builder_blocks_purchase_assurances_v['title'] . ';font-family:' . $uplifters_site_builder_blocks_purchase_assurances_v['title_font'] . ';font-size:' . $uplifters_site_builder_blocks_purchase_assurances_v['title_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_purchase_assurances_v['title_weight'] . ';}';
	$uplifters_site_builder_blocks_purchase_assurances_css .= $uplifters_site_builder_blocks_purchase_assurances_p . 'detail{color:' . $uplifters_site_builder_blocks_purchase_assurances_v['detail'] . ';font-size:' . $uplifters_site_builder_blocks_purchase_assurances_v['detail_size'] . 'px;}';
	$uplifters_site_builder_blocks_purchase_assurances_css .= '' !== $uplifters_site_builder_blocks_purchase_assurances_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_purchase_assurances_css );

$uplifters_site_builder_blocks_purchase_assurances_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'    => $uplifters_site_builder_blocks_purchase_assurances_instance_id,
		'class' => $uplifters_site_builder_blocks_purchase_assurances_prefix,
	)
);

/**
 * A promise's decorative icon, or nothing.
 */
$uplifters_site_builder_blocks_purchase_assurances_icon_html = static function ( string $key ) use ( $uplifters_site_builder_blocks_purchase_assurances_icons ): string {
	if ( ! isset( $uplifters_site_builder_blocks_purchase_assurances_icons[ $key ] ) ) {
		return '';
	}

	// A fixed path from ProductAssurances::icons().
	return '<svg class="uplifters-site-builder-blocks-purchase-assurances__icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">' . $uplifters_site_builder_blocks_purchase_assurances_icons[ $key ] . '</svg>';
};
?>
<ul
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_purchase_assurances_wrapper_attributes, array() );
	?>
>
	<?php foreach ( $uplifters_site_builder_blocks_purchase_assurances_items as $uplifters_site_builder_blocks_purchase_assurances_item ) : ?>
		<li class="uplifters-site-builder-blocks-purchase-assurances__item">
			<?php if ( '' !== $uplifters_site_builder_blocks_purchase_assurances_item['detail'] ) : ?>
				<details class="uplifters-site-builder-blocks-purchase-assurances__details">
					<summary class="uplifters-site-builder-blocks-purchase-assurances__head">
						<?php echo $uplifters_site_builder_blocks_purchase_assurances_icon_html( $uplifters_site_builder_blocks_purchase_assurances_item['icon'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed markup. ?>
						<span class="uplifters-site-builder-blocks-purchase-assurances__title"><?php echo esc_html( $uplifters_site_builder_blocks_purchase_assurances_item['title'] ); ?></span>
					</summary>
					<p class="uplifters-site-builder-blocks-purchase-assurances__detail">
						<?php echo esc_html( $uplifters_site_builder_blocks_purchase_assurances_item['detail'] ); ?>
						<?php if ( '' !== $uplifters_site_builder_blocks_purchase_assurances_item['url'] ) : ?>
							<a href="<?php echo esc_url( $uplifters_site_builder_blocks_purchase_assurances_item['url'] ); ?>"><?php esc_html_e( 'Read the policy', 'uplifters-site-builder-blocks' ); ?></a>
						<?php endif; ?>
					</p>
				</details>
			<?php else : ?>
				<div class="uplifters-site-builder-blocks-purchase-assurances__head">
					<?php echo $uplifters_site_builder_blocks_purchase_assurances_icon_html( $uplifters_site_builder_blocks_purchase_assurances_item['icon'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed markup. ?>
					<span class="uplifters-site-builder-blocks-purchase-assurances__title">
						<?php if ( '' !== $uplifters_site_builder_blocks_purchase_assurances_item['url'] ) : ?>
							<a href="<?php echo esc_url( $uplifters_site_builder_blocks_purchase_assurances_item['url'] ); ?>"><?php echo esc_html( $uplifters_site_builder_blocks_purchase_assurances_item['title'] ); ?></a>
						<?php else : ?>
							<?php echo esc_html( $uplifters_site_builder_blocks_purchase_assurances_item['title'] ); ?>
						<?php endif; ?>
					</span>
				</div>
			<?php endif; ?>
		</li>
	<?php endforeach; ?>
</ul>
