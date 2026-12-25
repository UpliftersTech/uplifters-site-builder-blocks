<?php
/**
 * Server-side render callback for the Trust Badges block.
 *
 * Trust badges (an icon and a short text, such as "Secure checkout") and
 * payment icons, all bundled as inline SVG so nothing loads from elsewhere.
 * The payment icons are the ones picked (Manual) or those of the payment
 * gateways switched on in WooCommerce, read on each request (Match enabled
 * gateways, TrustBadges::gateway_icons()). Each payment icon has the
 * brand's name as its accessible name; a badge's icon is decorative, since
 * its text says the same.
 *
 * In brand color mode the marks keep the brands' own colors; in single
 * color mode they take one color on a plain chip. In a row the badges and
 * the icons flow side by side; in a grid the badges sit in columns with the
 * icons below. No script.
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

$uplifters_site_builder_blocks_trust_badges_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_trust_badges_trust  = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\FooterEnhance\TrustBadges::class;
$uplifters_site_builder_blocks_trust_badges_prefix = 'uplifters-site-builder-blocks-trust-badges';

$uplifters_site_builder_blocks_trust_badges_brand = 'single' !== ( $attributes['colorMode'] ?? 'brand' );

/*
 * The badges to show, in order, each with its text.
 */
$uplifters_site_builder_blocks_trust_badges_badges = array();

if ( ! isset( $attributes['showBadges'] ) || $attributes['showBadges'] ) {
	$uplifters_site_builder_blocks_trust_badges_texts = $uplifters_site_builder_blocks_trust_badges_trust::badge_texts();

	foreach ( isset( $attributes['badges'] ) && is_array( $attributes['badges'] ) ? $attributes['badges'] : array() as $uplifters_site_builder_blocks_trust_badges_badge ) {
		$uplifters_site_builder_blocks_trust_badges_icon = is_array( $uplifters_site_builder_blocks_trust_badges_badge ) ? (string) ( $uplifters_site_builder_blocks_trust_badges_badge['icon'] ?? '' ) : '';

		if ( ! isset( $uplifters_site_builder_blocks_trust_badges_trust::BADGE_ICONS[ $uplifters_site_builder_blocks_trust_badges_icon ] ) || ( isset( $uplifters_site_builder_blocks_trust_badges_badge['show'] ) && ! $uplifters_site_builder_blocks_trust_badges_badge['show'] ) ) {
			continue;
		}

		$uplifters_site_builder_blocks_trust_badges_text = trim( (string) ( $uplifters_site_builder_blocks_trust_badges_badge['text'] ?? '' ) );

		$uplifters_site_builder_blocks_trust_badges_badges[] = array(
			'icon' => $uplifters_site_builder_blocks_trust_badges_icon,
			'text' => '' !== $uplifters_site_builder_blocks_trust_badges_text ? $uplifters_site_builder_blocks_trust_badges_text : $uplifters_site_builder_blocks_trust_badges_texts[ $uplifters_site_builder_blocks_trust_badges_icon ],
		);
	}
}

/*
 * The payment icons: the ones picked, in their order, or those the enabled
 * gateways give.
 */
$uplifters_site_builder_blocks_trust_badges_payments = array();

if ( ! isset( $attributes['showPayments'] ) || $attributes['showPayments'] ) {
	$uplifters_site_builder_blocks_trust_badges_payments = 'auto' === ( $attributes['mode'] ?? 'manual' )
		? $uplifters_site_builder_blocks_trust_badges_trust::gateway_icons()
		: array_values( array_unique( array_intersect( array_map( 'strval', isset( $attributes['icons'] ) && is_array( $attributes['icons'] ) ? $attributes['icons'] : array() ), array_keys( $uplifters_site_builder_blocks_trust_badges_trust::PAYMENTS ) ) ) );
}

if ( ! $uplifters_site_builder_blocks_trust_badges_badges && ! $uplifters_site_builder_blocks_trust_badges_payments ) {
	return;
}

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_trust_badges_spec = array(
	'layout'          => array( 'layout', 'layout', 'row' ),
	'columns'         => array( 'columns', 'number', 4, 1, 6 ),
	'align'           => array( 'alignment', 'align', 'center' ),
	'icon_size'       => array( 'iconSize', 'number', 30, 16, 72 ),
	'icon'            => array( 'iconColor', 'color', '#4b5563' ),
	'icon_bg'         => array( 'iconBgColor', 'color', '#f3f4f6' ),
	'gap'             => array( 'gap', 'number', 12, 0, 60 ),
	'badge_gap'       => array( 'badgeGap', 'number', 24, 0, 80 ),
	'badge_icon_size' => array( 'badgeIconSize', 'number', 22, 12, 60 ),
	'badge_icon'      => array( 'badgeIconColor', 'color', '#111827' ),
	'badge_text'      => array( 'badgeTextColor', 'color', '#374151' ),
	'font'            => array( 'fontFamily', 'font', 'inherit' ),
	'font_size'       => array( 'fontSize', 'number', 14, 10, 30 ),
	'font_weight'     => array( 'fontWeight', 'weight', '500' ),
);

$uplifters_site_builder_blocks_trust_badges_values   = array();
$uplifters_site_builder_blocks_trust_badges_previous = array();

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_trust_badges_device ) {
	$uplifters_site_builder_blocks_trust_badges_v = array();

	foreach ( $uplifters_site_builder_blocks_trust_badges_spec as $uplifters_site_builder_blocks_trust_badges_key => $uplifters_site_builder_blocks_trust_badges_entry ) {
		$uplifters_site_builder_blocks_trust_badges_fallback = $uplifters_site_builder_blocks_trust_badges_previous[ $uplifters_site_builder_blocks_trust_badges_key ] ?? $uplifters_site_builder_blocks_trust_badges_entry[2];
		$uplifters_site_builder_blocks_trust_badges_raw      = $uplifters_site_builder_blocks_trust_badges_util::responsive_value( $attributes, $uplifters_site_builder_blocks_trust_badges_entry[0], $uplifters_site_builder_blocks_trust_badges_device, 'font' === $uplifters_site_builder_blocks_trust_badges_entry[1] ? 'inherit' : $uplifters_site_builder_blocks_trust_badges_fallback );

		switch ( $uplifters_site_builder_blocks_trust_badges_entry[1] ) {
			case 'color':
				$uplifters_site_builder_blocks_trust_badges_v[ $uplifters_site_builder_blocks_trust_badges_key ] = $uplifters_site_builder_blocks_trust_badges_util::color( $uplifters_site_builder_blocks_trust_badges_raw, (string) $uplifters_site_builder_blocks_trust_badges_fallback );
				break;
			case 'number':
				$uplifters_site_builder_blocks_trust_badges_v[ $uplifters_site_builder_blocks_trust_badges_key ] = $uplifters_site_builder_blocks_trust_badges_util::number( $uplifters_site_builder_blocks_trust_badges_raw, (int) $uplifters_site_builder_blocks_trust_badges_fallback, $uplifters_site_builder_blocks_trust_badges_entry[3], $uplifters_site_builder_blocks_trust_badges_entry[4] );
				break;
			case 'weight':
				$uplifters_site_builder_blocks_trust_badges_v[ $uplifters_site_builder_blocks_trust_badges_key ] = $uplifters_site_builder_blocks_trust_badges_util::choice( (string) $uplifters_site_builder_blocks_trust_badges_raw, array( '400', '500', '600', '700' ), (string) $uplifters_site_builder_blocks_trust_badges_fallback );
				break;
			case 'layout':
				$uplifters_site_builder_blocks_trust_badges_v[ $uplifters_site_builder_blocks_trust_badges_key ] = $uplifters_site_builder_blocks_trust_badges_util::choice( (string) $uplifters_site_builder_blocks_trust_badges_raw, array( 'row', 'grid' ), (string) $uplifters_site_builder_blocks_trust_badges_fallback );
				break;
			case 'align':
				$uplifters_site_builder_blocks_trust_badges_v[ $uplifters_site_builder_blocks_trust_badges_key ] = $uplifters_site_builder_blocks_trust_badges_util::choice( (string) $uplifters_site_builder_blocks_trust_badges_raw, array_keys( $uplifters_site_builder_blocks_trust_badges_util::JUSTIFY ), (string) $uplifters_site_builder_blocks_trust_badges_fallback );
				break;
			default:
				$uplifters_site_builder_blocks_trust_badges_v[ $uplifters_site_builder_blocks_trust_badges_key ] = \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack( $uplifters_site_builder_blocks_trust_badges_raw ) ?: 'inherit';
		}
	}

	$uplifters_site_builder_blocks_trust_badges_values[ $uplifters_site_builder_blocks_trust_badges_device ] = $uplifters_site_builder_blocks_trust_badges_v;
	$uplifters_site_builder_blocks_trust_badges_previous                                                    = $uplifters_site_builder_blocks_trust_badges_v;
}

$uplifters_site_builder_blocks_trust_badges_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-trust-badges-' );
$uplifters_site_builder_blocks_trust_badges_s           = '#' . $uplifters_site_builder_blocks_trust_badges_instance_id;
$uplifters_site_builder_blocks_trust_badges_p           = $uplifters_site_builder_blocks_trust_badges_s . ' .' . $uplifters_site_builder_blocks_trust_badges_prefix . '__';

$uplifters_site_builder_blocks_trust_badges_css  = $uplifters_site_builder_blocks_trust_badges_p . 'badges,' . $uplifters_site_builder_blocks_trust_badges_p . 'payments{margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_trust_badges_css .= $uplifters_site_builder_blocks_trust_badges_p . 'badge{display:flex;align-items:center;gap:8px;margin:0;line-height:1.3;}';
$uplifters_site_builder_blocks_trust_badges_css .= $uplifters_site_builder_blocks_trust_badges_p . 'badge svg{flex:none;fill:currentColor;}';
$uplifters_site_builder_blocks_trust_badges_css .= $uplifters_site_builder_blocks_trust_badges_p . 'payments-wrap{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;}';
$uplifters_site_builder_blocks_trust_badges_css .= $uplifters_site_builder_blocks_trust_badges_p . 'payments{display:flex;flex-wrap:wrap;align-items:center;}';
$uplifters_site_builder_blocks_trust_badges_css .= $uplifters_site_builder_blocks_trust_badges_p . 'payment{display:flex;margin:0;}';
$uplifters_site_builder_blocks_trust_badges_css .= $uplifters_site_builder_blocks_trust_badges_p . 'payment svg{display:block;height:auto;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_trust_badges_device => $uplifters_site_builder_blocks_trust_badges_media ) {
	$uplifters_site_builder_blocks_trust_badges_v       = $uplifters_site_builder_blocks_trust_badges_values[ $uplifters_site_builder_blocks_trust_badges_device ];
	$uplifters_site_builder_blocks_trust_badges_row     = 'row' === $uplifters_site_builder_blocks_trust_badges_v['layout'];
	$uplifters_site_builder_blocks_trust_badges_justify = $uplifters_site_builder_blocks_trust_badges_util::JUSTIFY[ $uplifters_site_builder_blocks_trust_badges_v['align'] ];

	$uplifters_site_builder_blocks_trust_badges_css .= $uplifters_site_builder_blocks_trust_badges_media;
	$uplifters_site_builder_blocks_trust_badges_css .= $uplifters_site_builder_blocks_trust_badges_s . '{display:flex;flex-direction:' . ( $uplifters_site_builder_blocks_trust_badges_row ? 'row;flex-wrap:wrap;align-items:center;justify-content:' . $uplifters_site_builder_blocks_trust_badges_justify : 'column;align-items:stretch' ) . ';gap:' . $uplifters_site_builder_blocks_trust_badges_v['badge_gap'] . 'px;font-family:' . $uplifters_site_builder_blocks_trust_badges_v['font'] . ';}';
	$uplifters_site_builder_blocks_trust_badges_css .= $uplifters_site_builder_blocks_trust_badges_p . 'badges{' . ( $uplifters_site_builder_blocks_trust_badges_row ? 'display:flex;flex-wrap:wrap;align-items:center;justify-content:' . $uplifters_site_builder_blocks_trust_badges_justify : 'display:grid;grid-template-columns:repeat(' . $uplifters_site_builder_blocks_trust_badges_v['columns'] . ',minmax(0,1fr))' ) . ';gap:12px ' . $uplifters_site_builder_blocks_trust_badges_v['badge_gap'] . 'px;color:' . $uplifters_site_builder_blocks_trust_badges_v['badge_text'] . ';font-size:' . $uplifters_site_builder_blocks_trust_badges_v['font_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_trust_badges_v['font_weight'] . ';}';
	$uplifters_site_builder_blocks_trust_badges_css .= $uplifters_site_builder_blocks_trust_badges_p . 'badge{justify-content:' . ( $uplifters_site_builder_blocks_trust_badges_row ? 'flex-start' : $uplifters_site_builder_blocks_trust_badges_justify ) . ';}';
	$uplifters_site_builder_blocks_trust_badges_css .= $uplifters_site_builder_blocks_trust_badges_p . 'badge svg{width:' . $uplifters_site_builder_blocks_trust_badges_v['badge_icon_size'] . 'px;height:' . $uplifters_site_builder_blocks_trust_badges_v['badge_icon_size'] . 'px;color:' . $uplifters_site_builder_blocks_trust_badges_v['badge_icon'] . ';}';
	$uplifters_site_builder_blocks_trust_badges_css .= $uplifters_site_builder_blocks_trust_badges_p . 'payments-wrap{justify-content:' . $uplifters_site_builder_blocks_trust_badges_justify . ';color:' . $uplifters_site_builder_blocks_trust_badges_v['badge_text'] . ';font-size:' . $uplifters_site_builder_blocks_trust_badges_v['font_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_trust_badges_v['font_weight'] . ';}';
	$uplifters_site_builder_blocks_trust_badges_css .= $uplifters_site_builder_blocks_trust_badges_p . 'payments{justify-content:' . $uplifters_site_builder_blocks_trust_badges_justify . ';gap:' . $uplifters_site_builder_blocks_trust_badges_v['gap'] . 'px;}';
	$uplifters_site_builder_blocks_trust_badges_css .= $uplifters_site_builder_blocks_trust_badges_p . 'payment svg{width:' . round( $uplifters_site_builder_blocks_trust_badges_v['icon_size'] * 38 / 24, 2 ) . 'px;}';

	// Single color: one chip color and one mark color. Brand marks keep the
	// fill they carry.
	if ( ! $uplifters_site_builder_blocks_trust_badges_brand ) {
		$uplifters_site_builder_blocks_trust_badges_css .= $uplifters_site_builder_blocks_trust_badges_p . 'payment rect{fill:' . $uplifters_site_builder_blocks_trust_badges_v['icon_bg'] . ';}';
		$uplifters_site_builder_blocks_trust_badges_css .= $uplifters_site_builder_blocks_trust_badges_p . 'payment path{fill:' . $uplifters_site_builder_blocks_trust_badges_v['icon'] . ';}';
	}

	$uplifters_site_builder_blocks_trust_badges_css .= '' !== $uplifters_site_builder_blocks_trust_badges_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_trust_badges_css );

$uplifters_site_builder_blocks_trust_badges_label    = trim( (string) ( $attributes['paymentsLabel'] ?? '' ) );
$uplifters_site_builder_blocks_trust_badges_label_id = $uplifters_site_builder_blocks_trust_badges_instance_id . '-label';

$uplifters_site_builder_blocks_trust_badges_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'    => $uplifters_site_builder_blocks_trust_badges_instance_id,
		'class' => $uplifters_site_builder_blocks_trust_badges_prefix . ( $uplifters_site_builder_blocks_trust_badges_brand ? ' is-brand' : ' is-single' ),
	)
);
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_trust_badges_wrapper_attributes, array() );
	?>
>
	<?php if ( $uplifters_site_builder_blocks_trust_badges_badges ) : ?>
		<ul class="uplifters-site-builder-blocks-trust-badges__badges">
			<?php foreach ( $uplifters_site_builder_blocks_trust_badges_badges as $uplifters_site_builder_blocks_trust_badges_badge ) : ?>
				<li class="<?php echo esc_attr( 'uplifters-site-builder-blocks-trust-badges__badge is-' . $uplifters_site_builder_blocks_trust_badges_badge['icon'] ); ?>">
					<?php echo \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\AccountEnhance\AccountPage::svg( $uplifters_site_builder_blocks_trust_badges_trust::BADGE_ICONS[ $uplifters_site_builder_blocks_trust_badges_badge['icon'] ] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Built from escaped path data. ?>
					<span><?php echo esc_html( $uplifters_site_builder_blocks_trust_badges_badge['text'] ); ?></span>
				</li>
			<?php endforeach; ?>
		</ul>
	<?php endif; ?>

	<?php if ( $uplifters_site_builder_blocks_trust_badges_payments ) : ?>
		<div class="uplifters-site-builder-blocks-trust-badges__payments-wrap">
			<?php if ( '' !== $uplifters_site_builder_blocks_trust_badges_label ) : ?>
				<span id="<?php echo esc_attr( $uplifters_site_builder_blocks_trust_badges_label_id ); ?>" class="uplifters-site-builder-blocks-trust-badges__label"><?php echo esc_html( $uplifters_site_builder_blocks_trust_badges_label ); ?></span>
			<?php endif; ?>
			<ul class="uplifters-site-builder-blocks-trust-badges__payments"
				<?php if ( '' !== $uplifters_site_builder_blocks_trust_badges_label ) : ?>
					aria-labelledby="<?php echo esc_attr( $uplifters_site_builder_blocks_trust_badges_label_id ); ?>"
				<?php else : ?>
					aria-label="<?php esc_attr_e( 'Accepted payment methods', 'uplifters-site-builder-blocks' ); ?>"
				<?php endif; ?>
			>
				<?php foreach ( $uplifters_site_builder_blocks_trust_badges_payments as $uplifters_site_builder_blocks_trust_badges_payment ) : ?>
					<li class="<?php echo esc_attr( 'uplifters-site-builder-blocks-trust-badges__payment is-' . $uplifters_site_builder_blocks_trust_badges_payment ); ?>">
						<?php echo $uplifters_site_builder_blocks_trust_badges_trust::payment_svg( $uplifters_site_builder_blocks_trust_badges_payment, $uplifters_site_builder_blocks_trust_badges_brand ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Built from escaped path data. ?>
					</li>
				<?php endforeach; ?>
			</ul>
		</div>
	<?php endif; ?>
</div>
