<?php
/**
 * Server-side render callback for the Mobile Bottom Navigation block.
 *
 * An app-style bar fixed to the bottom of the screen on phones (or phones
 * and tablets): up to five items, Home, Shop, Search, Cart and Account by
 * default, each of which can be a custom link instead (MobileBottomNavigation).
 * The item for the page being shown is marked with aria-current. The bar
 * keeps clear of the iPhone's home indicator (env(safe-area-inset-bottom))
 * and is hidden on wider screens.
 *
 * The page gets bottom padding so the bar never covers its end: the bar's
 * height before view.js runs, then the shared bottom offset
 * (--uplifters-site-builder-blocks-bottom-offset), which view.js keeps
 * current through the shared overlay store, where every fixed bottom bar
 * registers so they stack instead of overlapping.
 *
 * view.js also keeps the Cart item's count in step with the shared cart
 * store, and makes the Search item open the page's Product Search
 * overlay when there is one (otherwise it goes to the product search page).
 *
 * Settings go through the extension filter every split block offers: the
 * Cart item's target ("cart_target", default "cart-page") and its extra
 * classes ("cart_class").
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

if ( ! function_exists( 'wc_get_cart_url' ) ) {
	return;
}

$uplifters_site_builder_blocks_mobile_bottom_navigation_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_mobile_bottom_navigation_nav    = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\HeaderEnhance\MobileBottomNavigation::class;
$uplifters_site_builder_blocks_mobile_bottom_navigation_prefix = 'uplifters-site-builder-blocks-mobile-bottom-navigation';

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_mobile_bottom_navigation_args = (array) apply_filters(
	'uplifters_site_builder_blocks_mobile_bottom_navigation_render_args',
	array(
		'items'       => $uplifters_site_builder_blocks_mobile_bottom_navigation_nav::items( isset( $attributes['items'] ) && is_array( $attributes['items'] ) ? $attributes['items'] : array() ),
		'cart_target' => 'cart-page',
		'cart_class'  => '',
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_mobile_bottom_navigation_items = (array) $uplifters_site_builder_blocks_mobile_bottom_navigation_args['items'];

if ( ! $uplifters_site_builder_blocks_mobile_bottom_navigation_items ) {
	return;
}

$uplifters_site_builder_blocks_mobile_bottom_navigation_labels_on = ! isset( $attributes['showLabels'] ) || (bool) $attributes['showLabels'];
$uplifters_site_builder_blocks_mobile_bottom_navigation_up_to     = 'phone-tablet' === ( $attributes['showOn'] ?? 'phone' ) ? 1024 : 767;
$uplifters_site_builder_blocks_mobile_bottom_navigation_shadow    = $uplifters_site_builder_blocks_mobile_bottom_navigation_util::SHADOWS[ $uplifters_site_builder_blocks_mobile_bottom_navigation_util::choice( $attributes['shadow'] ?? 'soft', array_keys( $uplifters_site_builder_blocks_mobile_bottom_navigation_util::SHADOWS ), 'soft' ) ];

// The cart count only for logged-in customers, whose pages are not cached.
$uplifters_site_builder_blocks_mobile_bottom_navigation_count = is_user_logged_in() && function_exists( 'WC' ) && WC()->cart instanceof WC_Cart ? (int) WC()->cart->get_cart_contents_count() : null;

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_mobile_bottom_navigation_spec = array(
	'height'     => array( 'height', 'number', 60, 44, 96 ),
	'bg'         => array( 'bgColor', 'color', '#ffffff' ),
	'border'     => array( 'borderColor', 'color', '#e5e7eb' ),
	'icon_size'  => array( 'iconSize', 'number', 22, 14, 40 ),
	'icon'       => array( 'iconColor', 'color', '#6b7280' ),
	'label'      => array( 'labelColor', 'color', '#6b7280' ),
	'active'     => array( 'activeColor', 'color', '#111827' ),
	'badge_bg'   => array( 'badgeBgColor', 'color', '#dc2626' ),
	'badge_text' => array( 'badgeTextColor', 'color', '#ffffff' ),
	'font'       => array( 'fontFamily', 'font', 'inherit' ),
	'font_size'  => array( 'fontSize', 'number', 11, 9, 18 ),
);

$uplifters_site_builder_blocks_mobile_bottom_navigation_values   = array();
$uplifters_site_builder_blocks_mobile_bottom_navigation_previous = array();

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_mobile_bottom_navigation_device ) {
	$uplifters_site_builder_blocks_mobile_bottom_navigation_v = array();

	foreach ( $uplifters_site_builder_blocks_mobile_bottom_navigation_spec as $uplifters_site_builder_blocks_mobile_bottom_navigation_key => $uplifters_site_builder_blocks_mobile_bottom_navigation_entry ) {
		$uplifters_site_builder_blocks_mobile_bottom_navigation_fallback = $uplifters_site_builder_blocks_mobile_bottom_navigation_previous[ $uplifters_site_builder_blocks_mobile_bottom_navigation_key ] ?? $uplifters_site_builder_blocks_mobile_bottom_navigation_entry[2];
		$uplifters_site_builder_blocks_mobile_bottom_navigation_raw      = $uplifters_site_builder_blocks_mobile_bottom_navigation_util::responsive_value( $attributes, $uplifters_site_builder_blocks_mobile_bottom_navigation_entry[0], $uplifters_site_builder_blocks_mobile_bottom_navigation_device, 'font' === $uplifters_site_builder_blocks_mobile_bottom_navigation_entry[1] ? 'inherit' : $uplifters_site_builder_blocks_mobile_bottom_navigation_fallback );

		switch ( $uplifters_site_builder_blocks_mobile_bottom_navigation_entry[1] ) {
			case 'color':
				$uplifters_site_builder_blocks_mobile_bottom_navigation_v[ $uplifters_site_builder_blocks_mobile_bottom_navigation_key ] = $uplifters_site_builder_blocks_mobile_bottom_navigation_util::color( $uplifters_site_builder_blocks_mobile_bottom_navigation_raw, (string) $uplifters_site_builder_blocks_mobile_bottom_navigation_fallback );
				break;
			case 'number':
				$uplifters_site_builder_blocks_mobile_bottom_navigation_v[ $uplifters_site_builder_blocks_mobile_bottom_navigation_key ] = $uplifters_site_builder_blocks_mobile_bottom_navigation_util::number( $uplifters_site_builder_blocks_mobile_bottom_navigation_raw, (int) $uplifters_site_builder_blocks_mobile_bottom_navigation_fallback, $uplifters_site_builder_blocks_mobile_bottom_navigation_entry[3], $uplifters_site_builder_blocks_mobile_bottom_navigation_entry[4] );
				break;
			default:
				$uplifters_site_builder_blocks_mobile_bottom_navigation_v[ $uplifters_site_builder_blocks_mobile_bottom_navigation_key ] = \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack( $uplifters_site_builder_blocks_mobile_bottom_navigation_raw ) ?: 'inherit';
		}
	}

	$uplifters_site_builder_blocks_mobile_bottom_navigation_values[ $uplifters_site_builder_blocks_mobile_bottom_navigation_device ] = $uplifters_site_builder_blocks_mobile_bottom_navigation_v;
	$uplifters_site_builder_blocks_mobile_bottom_navigation_previous                                                           = $uplifters_site_builder_blocks_mobile_bottom_navigation_v;
}

/*
 * CSS, scoped to this instance. Shown only up to the breakpoint.
 */
$uplifters_site_builder_blocks_mobile_bottom_navigation_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-mobile-bottom-navigation-' );
$uplifters_site_builder_blocks_mobile_bottom_navigation_s           = '#' . $uplifters_site_builder_blocks_mobile_bottom_navigation_instance_id;
$uplifters_site_builder_blocks_mobile_bottom_navigation_p           = $uplifters_site_builder_blocks_mobile_bottom_navigation_s . ' .' . $uplifters_site_builder_blocks_mobile_bottom_navigation_prefix . '__';
$uplifters_site_builder_blocks_mobile_bottom_navigation_shown       = '@media(max-width:' . $uplifters_site_builder_blocks_mobile_bottom_navigation_up_to . 'px){';

$uplifters_site_builder_blocks_mobile_bottom_navigation_css  = $uplifters_site_builder_blocks_mobile_bottom_navigation_s . '{display:none;}';
$uplifters_site_builder_blocks_mobile_bottom_navigation_css .= $uplifters_site_builder_blocks_mobile_bottom_navigation_shown;
$uplifters_site_builder_blocks_mobile_bottom_navigation_css .= $uplifters_site_builder_blocks_mobile_bottom_navigation_s . '{position:fixed;left:0;right:0;bottom:var(--uplifters-site-builder-blocks-bottom-below,0px);z-index:9990;display:block;box-sizing:border-box;max-width:none;margin:0;padding:0 0 env(safe-area-inset-bottom,0px);border-top:1px solid;box-shadow:' . ( 'none' === $uplifters_site_builder_blocks_mobile_bottom_navigation_shadow ? 'none' : '0 -4px 14px rgba(17,24,39,.08)' ) . ';}';
$uplifters_site_builder_blocks_mobile_bottom_navigation_css .= '}';
$uplifters_site_builder_blocks_mobile_bottom_navigation_css .= $uplifters_site_builder_blocks_mobile_bottom_navigation_p . 'list{display:flex;align-items:stretch;justify-content:space-around;margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_mobile_bottom_navigation_css .= $uplifters_site_builder_blocks_mobile_bottom_navigation_p . 'item{flex:1 1 0;min-width:0;margin:0;}';
$uplifters_site_builder_blocks_mobile_bottom_navigation_css .= $uplifters_site_builder_blocks_mobile_bottom_navigation_p . 'link{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;height:100%;padding:6px 2px;text-decoration:none;line-height:1.1;}';
$uplifters_site_builder_blocks_mobile_bottom_navigation_css .= $uplifters_site_builder_blocks_mobile_bottom_navigation_p . 'link:focus-visible{outline:2px solid currentColor;outline-offset:-4px;border-radius:8px;}';
$uplifters_site_builder_blocks_mobile_bottom_navigation_css .= $uplifters_site_builder_blocks_mobile_bottom_navigation_p . 'icon{position:relative;display:inline-flex;}';
$uplifters_site_builder_blocks_mobile_bottom_navigation_css .= $uplifters_site_builder_blocks_mobile_bottom_navigation_p . 'icon svg{display:block;width:100%;height:100%;fill:currentColor;}';
$uplifters_site_builder_blocks_mobile_bottom_navigation_css .= $uplifters_site_builder_blocks_mobile_bottom_navigation_p . 'label{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}';
$uplifters_site_builder_blocks_mobile_bottom_navigation_css .= $uplifters_site_builder_blocks_mobile_bottom_navigation_p . 'badge{position:absolute;top:-6px;right:-10px;display:inline-flex;align-items:center;justify-content:center;min-width:17px;height:17px;padding:0 4px;box-sizing:border-box;border-radius:999px;font-size:10px;font-weight:700;line-height:1;}';
$uplifters_site_builder_blocks_mobile_bottom_navigation_css .= $uplifters_site_builder_blocks_mobile_bottom_navigation_p . 'badge:is([data-count=""],[data-count="0"]){display:none;}';
$uplifters_site_builder_blocks_mobile_bottom_navigation_css .= $uplifters_site_builder_blocks_mobile_bottom_navigation_p . 'sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_mobile_bottom_navigation_device => $uplifters_site_builder_blocks_mobile_bottom_navigation_media ) {
	$uplifters_site_builder_blocks_mobile_bottom_navigation_v = $uplifters_site_builder_blocks_mobile_bottom_navigation_values[ $uplifters_site_builder_blocks_mobile_bottom_navigation_device ];

	$uplifters_site_builder_blocks_mobile_bottom_navigation_css .= $uplifters_site_builder_blocks_mobile_bottom_navigation_media;
	$uplifters_site_builder_blocks_mobile_bottom_navigation_css .= $uplifters_site_builder_blocks_mobile_bottom_navigation_s . '{background-color:' . $uplifters_site_builder_blocks_mobile_bottom_navigation_v['bg'] . ';border-top-color:' . $uplifters_site_builder_blocks_mobile_bottom_navigation_v['border'] . ';font-family:' . $uplifters_site_builder_blocks_mobile_bottom_navigation_v['font'] . ';font-size:' . $uplifters_site_builder_blocks_mobile_bottom_navigation_v['font_size'] . 'px;}';
	$uplifters_site_builder_blocks_mobile_bottom_navigation_css .= $uplifters_site_builder_blocks_mobile_bottom_navigation_p . 'list{height:' . $uplifters_site_builder_blocks_mobile_bottom_navigation_v['height'] . 'px;}';
	$uplifters_site_builder_blocks_mobile_bottom_navigation_css .= $uplifters_site_builder_blocks_mobile_bottom_navigation_p . 'link{color:' . $uplifters_site_builder_blocks_mobile_bottom_navigation_v['label'] . ';}';
	$uplifters_site_builder_blocks_mobile_bottom_navigation_css .= $uplifters_site_builder_blocks_mobile_bottom_navigation_p . 'icon{width:' . $uplifters_site_builder_blocks_mobile_bottom_navigation_v['icon_size'] . 'px;height:' . $uplifters_site_builder_blocks_mobile_bottom_navigation_v['icon_size'] . 'px;color:' . $uplifters_site_builder_blocks_mobile_bottom_navigation_v['icon'] . ';}';
	$uplifters_site_builder_blocks_mobile_bottom_navigation_css .= $uplifters_site_builder_blocks_mobile_bottom_navigation_p . 'link[aria-current="page"],' . $uplifters_site_builder_blocks_mobile_bottom_navigation_p . 'link[aria-current="page"] .' . $uplifters_site_builder_blocks_mobile_bottom_navigation_prefix . '__icon{color:' . $uplifters_site_builder_blocks_mobile_bottom_navigation_v['active'] . ';font-weight:600;}';
	$uplifters_site_builder_blocks_mobile_bottom_navigation_css .= $uplifters_site_builder_blocks_mobile_bottom_navigation_p . 'badge{background-color:' . $uplifters_site_builder_blocks_mobile_bottom_navigation_v['badge_bg'] . ';color:' . $uplifters_site_builder_blocks_mobile_bottom_navigation_v['badge_text'] . ';}';
	$uplifters_site_builder_blocks_mobile_bottom_navigation_css .= '' !== $uplifters_site_builder_blocks_mobile_bottom_navigation_media ? '}' : '';
}

// The page keeps clear of the bar: its own height until the offset is known.
$uplifters_site_builder_blocks_mobile_bottom_navigation_height = $uplifters_site_builder_blocks_mobile_bottom_navigation_values['mobile']['height'];
$uplifters_site_builder_blocks_mobile_bottom_navigation_css   .= $uplifters_site_builder_blocks_mobile_bottom_navigation_shown . 'body{padding-bottom:var(--uplifters-site-builder-blocks-bottom-offset,calc(' . ( $uplifters_site_builder_blocks_mobile_bottom_navigation_height + 1 ) . 'px + env(safe-area-inset-bottom,0px)));}}';

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_mobile_bottom_navigation_css );

$uplifters_site_builder_blocks_mobile_bottom_navigation_heart = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\HeaderEnhance\MobileBottomNavigation::ICONS['heart'];

$uplifters_site_builder_blocks_mobile_bottom_navigation_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'          => $uplifters_site_builder_blocks_mobile_bottom_navigation_instance_id,
		'class'       => $uplifters_site_builder_blocks_mobile_bottom_navigation_prefix,
		'aria-label'  => __( 'Shop navigation', 'uplifters-site-builder-blocks' ),
		'data-up-to'  => (string) $uplifters_site_builder_blocks_mobile_bottom_navigation_up_to,
		'data-labels' => (string) wp_json_encode(
			array(
				/* translators: %d: number of items in the cart. */
				'cartOne'             => __( 'Cart, %d item', 'uplifters-site-builder-blocks' ),
				/* translators: %d: number of items in the cart. */
				'cartMany'            => __( 'Cart, %d items', 'uplifters-site-builder-blocks' ),
			)
		),
		'data-wp-interactive' => 'uplifters-site-builder-blocks/mobile-bottom-navigation',
		'data-wp-init'        => 'callbacks.start',
	)
);

// The cart store's address (the Store API).
\UpliftersSiteBuilderBlocks\Modules\StoreBuilder\StoreEnhance\FrontModules::seed_cart();
?>
<nav
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_mobile_bottom_navigation_wrapper_attributes, array() );
	?>
>
	<ul class="uplifters-site-builder-blocks-mobile-bottom-navigation__list">
		<?php foreach ( $uplifters_site_builder_blocks_mobile_bottom_navigation_items as $uplifters_site_builder_blocks_mobile_bottom_navigation_item ) : ?>
			<?php
			$uplifters_site_builder_blocks_mobile_bottom_navigation_is_cart = 'cart' === $uplifters_site_builder_blocks_mobile_bottom_navigation_item['type'];
			$uplifters_site_builder_blocks_mobile_bottom_navigation_classes = 'uplifters-site-builder-blocks-mobile-bottom-navigation__link is-' . $uplifters_site_builder_blocks_mobile_bottom_navigation_item['type'];

			if ( $uplifters_site_builder_blocks_mobile_bottom_navigation_is_cart && '' !== (string) $uplifters_site_builder_blocks_mobile_bottom_navigation_args['cart_class'] ) {
				$uplifters_site_builder_blocks_mobile_bottom_navigation_classes .= ' ' . implode( ' ', array_map( 'sanitize_html_class', preg_split( '/\s+/', (string) $uplifters_site_builder_blocks_mobile_bottom_navigation_args['cart_class'] ) ) );
			}
			?>
			<li class="uplifters-site-builder-blocks-mobile-bottom-navigation__item">
				<a
					class="<?php echo esc_attr( trim( $uplifters_site_builder_blocks_mobile_bottom_navigation_classes ) ); ?>"
					href="<?php echo esc_url( $uplifters_site_builder_blocks_mobile_bottom_navigation_item['url'] ); ?>"
					<?php echo $uplifters_site_builder_blocks_mobile_bottom_navigation_item['current'] ? 'aria-current="page"' : ''; ?>
					<?php echo $uplifters_site_builder_blocks_mobile_bottom_navigation_is_cart ? 'data-target="' . esc_attr( sanitize_key( (string) $uplifters_site_builder_blocks_mobile_bottom_navigation_args['cart_target'] ) ) . '"' : ''; ?>
					<?php echo $uplifters_site_builder_blocks_mobile_bottom_navigation_labels_on ? '' : 'aria-label="' . esc_attr( $uplifters_site_builder_blocks_mobile_bottom_navigation_item['label'] ) . '"'; ?>
				>
					<span class="uplifters-site-builder-blocks-mobile-bottom-navigation__icon" aria-hidden="true">
						<svg viewBox="0 0 16 16" focusable="false">
							<?php foreach ( $uplifters_site_builder_blocks_mobile_bottom_navigation_item['icon'] as $uplifters_site_builder_blocks_mobile_bottom_navigation_path ) : ?>
								<path<?php echo $uplifters_site_builder_blocks_mobile_bottom_navigation_item['icon'] === $uplifters_site_builder_blocks_mobile_bottom_navigation_heart ? ' fill-rule="evenodd"' : ''; ?> d="<?php echo esc_attr( $uplifters_site_builder_blocks_mobile_bottom_navigation_path ); ?>"></path>
							<?php endforeach; ?>
						</svg>
						<?php if ( $uplifters_site_builder_blocks_mobile_bottom_navigation_is_cart ) : ?>
							<span class="uplifters-site-builder-blocks-mobile-bottom-navigation__badge" data-count="<?php echo null === $uplifters_site_builder_blocks_mobile_bottom_navigation_count ? '' : esc_attr( (string) $uplifters_site_builder_blocks_mobile_bottom_navigation_count ); ?>"><?php echo null === $uplifters_site_builder_blocks_mobile_bottom_navigation_count ? '' : esc_html( number_format_i18n( $uplifters_site_builder_blocks_mobile_bottom_navigation_count ) ); ?></span>
						<?php endif; ?>
					</span>
					<?php if ( $uplifters_site_builder_blocks_mobile_bottom_navigation_labels_on ) : ?>
						<span class="uplifters-site-builder-blocks-mobile-bottom-navigation__label"><?php echo esc_html( $uplifters_site_builder_blocks_mobile_bottom_navigation_item['label'] ); ?></span>
					<?php endif; ?>
				</a>
			</li>
		<?php endforeach; ?>
	</ul>
</nav>
