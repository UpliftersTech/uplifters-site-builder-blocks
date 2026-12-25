<?php
/**
 * Server-side render callback for the Wishlist Counter block.
 *
 * A heart (or bookmark or star) with the number of products on the
 * shopper's wishlist, linking to the wishlist page. Its accessible name says
 * the number ("Wishlist, 3 items").
 *
 * The count comes from the shared wishlist store, so it follows the
 * Wishlist Button, the hearts on product cards and the Wishlist Page at
 * once, also in the shopper's other tabs. A guest's list is in their
 * browser, so for guests the badge is printed empty and filled in by
 * view.js; that way a page cached for guests never shows one visitor's
 * count to another. A logged-in customer's count is printed here (those
 * pages are not cached) and kept current the same way.
 *
 * Settings go through the extension filter every split block offers.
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

$uplifters_site_builder_blocks_wishlist_counter_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_wishlist_counter_store  = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\WishlistEnhance\WishlistStore::class;
$uplifters_site_builder_blocks_wishlist_counter_prefix = 'uplifters-site-builder-blocks-wishlist-counter';

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_wishlist_counter_args = (array) apply_filters(
	'uplifters_site_builder_blocks_wishlist_counter_render_args',
	array(
		'url'        => \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\WishlistEnhance\WishlistPage::url(),
		'show_zero'  => ! empty( $attributes['showCountWhenZero'] ),
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_wishlist_counter_user  = get_current_user_id();
$uplifters_site_builder_blocks_wishlist_counter_count = $uplifters_site_builder_blocks_wishlist_counter_user > 0 ? count( $uplifters_site_builder_blocks_wishlist_counter_store::ids( $uplifters_site_builder_blocks_wishlist_counter_user ) ) : null;
$uplifters_site_builder_blocks_wishlist_counter_shape = $uplifters_site_builder_blocks_wishlist_counter_util::choice( $attributes['badgeShape'] ?? 'circle', array( 'circle', 'pill', 'dot' ), 'circle' );

$uplifters_site_builder_blocks_wishlist_counter_icons = array(
	'heart'      => array( \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::WISHLIST_ICON, 'evenodd' ),
	'heart-fill' => array( \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::WISHLIST_ICON_FILL, 'nonzero' ),
	'bookmark'   => array( 'M2 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v13.5a.5.5 0 0 1-.777.416L8 13.101l-5.223 2.815A.5.5 0 0 1 2 15.5zm2-1a1 1 0 0 0-1 1v12.566l4.723-2.482a.5.5 0 0 1 .554 0L13 14.566V2a1 1 0 0 0-1-1z', 'nonzero' ),
	'star'       => array( 'M2.866 14.85c-.078.444.36.791.746.593l4.39-2.256 4.389 2.256c.386.198.824-.149.746-.592l-.83-4.73 3.522-3.356c.33-.314.16-.888-.282-.95l-4.898-.696L8.465.792a.513.513 0 0 0-.927 0L5.354 5.12l-4.898.696c-.441.062-.612.636-.283.95l3.523 3.356-.83 4.73zm4.905-2.767-3.686 1.894.694-3.957a.56.56 0 0 0-.163-.505L1.71 6.745l4.052-.576a.53.53 0 0 0 .393-.288L8 2.223l1.847 3.658a.53.53 0 0 0 .393.288l4.052.575-2.906 2.77a.56.56 0 0 0-.163.506l.694 3.957-3.686-1.894a.5.5 0 0 0-.461 0z', 'nonzero' ),
);
$uplifters_site_builder_blocks_wishlist_counter_icon  = $uplifters_site_builder_blocks_wishlist_counter_icons[ $uplifters_site_builder_blocks_wishlist_counter_util::choice( $attributes['icon'] ?? 'heart', array_keys( $uplifters_site_builder_blocks_wishlist_counter_icons ), 'heart' ) ];

$uplifters_site_builder_blocks_wishlist_counter_values   = array();
$uplifters_site_builder_blocks_wishlist_counter_previous = array(
	'icon_size'  => 24,
	'icon'       => '#111827',
	'badge_bg'   => '#dc2626',
	'badge_text' => '#ffffff',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_wishlist_counter_device ) {
	$uplifters_site_builder_blocks_wishlist_counter_fallback = $uplifters_site_builder_blocks_wishlist_counter_previous;

	$uplifters_site_builder_blocks_wishlist_counter_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_wishlist_counter_util, $uplifters_site_builder_blocks_wishlist_counter_device, $uplifters_site_builder_blocks_wishlist_counter_fallback ) {
		return $uplifters_site_builder_blocks_wishlist_counter_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_wishlist_counter_device, $uplifters_site_builder_blocks_wishlist_counter_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_wishlist_counter_values[ $uplifters_site_builder_blocks_wishlist_counter_device ] = array(
		'icon_size'  => $uplifters_site_builder_blocks_wishlist_counter_util::number( $uplifters_site_builder_blocks_wishlist_counter_get( 'iconSize', 'icon_size' ), $uplifters_site_builder_blocks_wishlist_counter_fallback['icon_size'], 14, 64 ),
		'icon'       => $uplifters_site_builder_blocks_wishlist_counter_util::color( $uplifters_site_builder_blocks_wishlist_counter_get( 'iconColor', 'icon' ), $uplifters_site_builder_blocks_wishlist_counter_fallback['icon'] ),
		'badge_bg'   => $uplifters_site_builder_blocks_wishlist_counter_util::color( $uplifters_site_builder_blocks_wishlist_counter_get( 'badgeBgColor', 'badge_bg' ), $uplifters_site_builder_blocks_wishlist_counter_fallback['badge_bg'] ),
		'badge_text' => $uplifters_site_builder_blocks_wishlist_counter_util::color( $uplifters_site_builder_blocks_wishlist_counter_get( 'badgeTextColor', 'badge_text' ), $uplifters_site_builder_blocks_wishlist_counter_fallback['badge_text'] ),
	);

	$uplifters_site_builder_blocks_wishlist_counter_previous = $uplifters_site_builder_blocks_wishlist_counter_values[ $uplifters_site_builder_blocks_wishlist_counter_device ];
}

$uplifters_site_builder_blocks_wishlist_counter_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-wishlist-counter-' );
$uplifters_site_builder_blocks_wishlist_counter_s           = '#' . $uplifters_site_builder_blocks_wishlist_counter_instance_id;
$uplifters_site_builder_blocks_wishlist_counter_p           = $uplifters_site_builder_blocks_wishlist_counter_s . ' .' . $uplifters_site_builder_blocks_wishlist_counter_prefix . '__';

$uplifters_site_builder_blocks_wishlist_counter_css  = $uplifters_site_builder_blocks_wishlist_counter_s . '{display:inline-flex;align-items:center;}';
$uplifters_site_builder_blocks_wishlist_counter_css .= $uplifters_site_builder_blocks_wishlist_counter_p . 'link{display:inline-flex;align-items:center;justify-content:center;min-width:40px;min-height:40px;color:inherit;text-decoration:none;}';
$uplifters_site_builder_blocks_wishlist_counter_css .= $uplifters_site_builder_blocks_wishlist_counter_p . 'link:focus-visible{outline:2px solid currentColor;outline-offset:2px;border-radius:4px;}';
$uplifters_site_builder_blocks_wishlist_counter_css .= $uplifters_site_builder_blocks_wishlist_counter_p . 'icon{position:relative;display:inline-flex;}';
$uplifters_site_builder_blocks_wishlist_counter_css .= $uplifters_site_builder_blocks_wishlist_counter_p . 'icon svg{display:block;width:100%;height:100%;fill:currentColor;}';
$uplifters_site_builder_blocks_wishlist_counter_css .= $uplifters_site_builder_blocks_wishlist_counter_p . 'badge{position:absolute;top:-6px;right:-9px;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;font-size:11px;font-weight:700;line-height:1;}';
$uplifters_site_builder_blocks_wishlist_counter_css .= $uplifters_site_builder_blocks_wishlist_counter_p . 'badge.is-circle{min-width:18px;height:18px;padding:0 4px;border-radius:999px;}';
$uplifters_site_builder_blocks_wishlist_counter_css .= $uplifters_site_builder_blocks_wishlist_counter_p . 'badge.is-pill{right:-14px;min-width:24px;height:18px;padding:0 7px;border-radius:999px;}';
$uplifters_site_builder_blocks_wishlist_counter_css .= $uplifters_site_builder_blocks_wishlist_counter_p . 'badge.is-dot{top:-2px;right:-2px;width:10px;height:10px;padding:0;border-radius:50%;font-size:0;}';
$uplifters_site_builder_blocks_wishlist_counter_css .= $uplifters_site_builder_blocks_wishlist_counter_p . 'badge[data-count=""]{display:none;}';

if ( empty( $uplifters_site_builder_blocks_wishlist_counter_args['show_zero'] ) ) {
	$uplifters_site_builder_blocks_wishlist_counter_css .= $uplifters_site_builder_blocks_wishlist_counter_p . 'badge[data-count="0"]{display:none;}';
}

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_wishlist_counter_device => $uplifters_site_builder_blocks_wishlist_counter_media ) {
	$uplifters_site_builder_blocks_wishlist_counter_v = $uplifters_site_builder_blocks_wishlist_counter_values[ $uplifters_site_builder_blocks_wishlist_counter_device ];

	$uplifters_site_builder_blocks_wishlist_counter_css .= $uplifters_site_builder_blocks_wishlist_counter_media;
	$uplifters_site_builder_blocks_wishlist_counter_css .= $uplifters_site_builder_blocks_wishlist_counter_p . 'icon{width:' . $uplifters_site_builder_blocks_wishlist_counter_v['icon_size'] . 'px;height:' . $uplifters_site_builder_blocks_wishlist_counter_v['icon_size'] . 'px;color:' . $uplifters_site_builder_blocks_wishlist_counter_v['icon'] . ';}';
	$uplifters_site_builder_blocks_wishlist_counter_css .= $uplifters_site_builder_blocks_wishlist_counter_p . 'badge{background-color:' . $uplifters_site_builder_blocks_wishlist_counter_v['badge_bg'] . ';color:' . $uplifters_site_builder_blocks_wishlist_counter_v['badge_text'] . ';}';
	$uplifters_site_builder_blocks_wishlist_counter_css .= '' !== $uplifters_site_builder_blocks_wishlist_counter_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_wishlist_counter_css );

$uplifters_site_builder_blocks_wishlist_counter_labels = array(
	'none' => __( 'Wishlist', 'uplifters-site-builder-blocks' ),
	/* translators: %d: number of products on the wishlist. */
	'one'  => __( 'Wishlist, %d item', 'uplifters-site-builder-blocks' ),
	/* translators: %d: number of products on the wishlist. */
	'many' => __( 'Wishlist, %d items', 'uplifters-site-builder-blocks' ),
);

$uplifters_site_builder_blocks_wishlist_counter_name = null === $uplifters_site_builder_blocks_wishlist_counter_count
	? $uplifters_site_builder_blocks_wishlist_counter_labels['none']
	/* translators: %d: number of products on the wishlist. */
	: sprintf( _n( 'Wishlist, %d item', 'Wishlist, %d items', $uplifters_site_builder_blocks_wishlist_counter_count, 'uplifters-site-builder-blocks' ), $uplifters_site_builder_blocks_wishlist_counter_count );

$uplifters_site_builder_blocks_wishlist_counter_url = (string) $uplifters_site_builder_blocks_wishlist_counter_args['url'];

$uplifters_site_builder_blocks_wishlist_counter_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'                      => $uplifters_site_builder_blocks_wishlist_counter_instance_id,
		'class'                   => $uplifters_site_builder_blocks_wishlist_counter_prefix,
		'data-uplifters-wishlist' => $uplifters_site_builder_blocks_wishlist_counter_store::config(),
		'data-labels'             => (string) wp_json_encode( $uplifters_site_builder_blocks_wishlist_counter_labels ),
		'data-wp-interactive'     => 'uplifters-site-builder-blocks/wishlist-counter',
		'data-wp-init'            => 'callbacks.start',
	)
);

$uplifters_site_builder_blocks_wishlist_counter_tag = '' !== $uplifters_site_builder_blocks_wishlist_counter_url ? 'a' : 'span';
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_wishlist_counter_wrapper_attributes, array() );
	?>
>
	<<?php echo esc_html( $uplifters_site_builder_blocks_wishlist_counter_tag ); ?> class="uplifters-site-builder-blocks-wishlist-counter__link"<?php echo 'a' === $uplifters_site_builder_blocks_wishlist_counter_tag ? ' href="' . esc_url( $uplifters_site_builder_blocks_wishlist_counter_url ) . '"' : ' role="img"'; ?> aria-label="<?php echo esc_attr( $uplifters_site_builder_blocks_wishlist_counter_name ); ?>">
		<span class="uplifters-site-builder-blocks-wishlist-counter__icon" aria-hidden="true">
			<svg viewBox="0 0 16 16" focusable="false"><path fill-rule="<?php echo esc_attr( $uplifters_site_builder_blocks_wishlist_counter_icon[1] ); ?>" d="<?php echo esc_attr( $uplifters_site_builder_blocks_wishlist_counter_icon[0] ); ?>"></path></svg>
			<span class="<?php echo esc_attr( 'uplifters-site-builder-blocks-wishlist-counter__badge is-' . $uplifters_site_builder_blocks_wishlist_counter_shape ); ?>" data-count="<?php echo null === $uplifters_site_builder_blocks_wishlist_counter_count ? '' : esc_attr( (string) $uplifters_site_builder_blocks_wishlist_counter_count ); ?>"><?php echo null === $uplifters_site_builder_blocks_wishlist_counter_count || 'dot' === $uplifters_site_builder_blocks_wishlist_counter_shape ? '' : esc_html( number_format_i18n( $uplifters_site_builder_blocks_wishlist_counter_count ) ); ?></span>
		</span>
	</<?php echo esc_html( $uplifters_site_builder_blocks_wishlist_counter_tag ); ?>>
</div>
