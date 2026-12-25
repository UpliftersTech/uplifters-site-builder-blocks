<?php
/**
 * Server-side render callback for the Wishlist Page block.
 *
 * The products the shopper saved: a table with each product's image, name,
 * price, stock, an add-to-cart button and a remove button, or the shared
 * product cards with their hearts. A logged-in customer's list is on their
 * account, so it is drawn here (WishlistRows) and shows at once; a guest's
 * is in their browser, so view.js draws it from the Store API with the same
 * markup, and the page can be cached for guests. view.js also redraws the
 * list whenever it changes, here or anywhere else on the page, and shows the
 * empty message once nothing is left.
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

$uplifters_site_builder_blocks_wishlist_page_card   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_wishlist_page_store  = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\WishlistEnhance\WishlistStore::class;
$uplifters_site_builder_blocks_wishlist_page_rows   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\WishlistEnhance\WishlistRows::class;
$uplifters_site_builder_blocks_wishlist_page_prefix = 'uplifters-site-builder-blocks-wishlist-page';

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_wishlist_page_args = (array) apply_filters(
	'uplifters_site_builder_blocks_wishlist_page_render_args',
	array(
		'layout'        => $uplifters_site_builder_blocks_wishlist_page_card::choice( $attributes['layout'] ?? 'table', array( 'table', 'cards' ), 'table' ),
		'columns'       => array(
			'image' => ! isset( $attributes['showImage'] ) || (bool) $attributes['showImage'],
			'price' => ! isset( $attributes['showPrice'] ) || (bool) $attributes['showPrice'],
			'stock' => ! isset( $attributes['showStock'] ) || (bool) $attributes['showStock'],
			'cart'  => ! isset( $attributes['showAddToCart'] ) || (bool) $attributes['showAddToCart'],
		),
		'empty_message' => '' !== trim( (string) ( $attributes['emptyMessage'] ?? '' ) ) ? trim( (string) $attributes['emptyMessage'] ) : __( 'Your wishlist is empty. Tap the heart on any product to save it here.', 'uplifters-site-builder-blocks' ),
		'shop_link'     => ! isset( $attributes['showShopLink'] ) || (bool) $attributes['showShopLink'],
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_wishlist_page_cards   = 'cards' === $uplifters_site_builder_blocks_wishlist_page_args['layout'];
$uplifters_site_builder_blocks_wishlist_page_columns = (array) $uplifters_site_builder_blocks_wishlist_page_args['columns'];
$uplifters_site_builder_blocks_wishlist_page_user    = get_current_user_id();

// A logged-in customer's products are known here; a guest's only in the browser.
$uplifters_site_builder_blocks_wishlist_page_products = $uplifters_site_builder_blocks_wishlist_page_user > 0
	? $uplifters_site_builder_blocks_wishlist_page_rows::products( $uplifters_site_builder_blocks_wishlist_page_store::ids( $uplifters_site_builder_blocks_wishlist_page_user ) )
	: array();

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_wishlist_page_card_values = $uplifters_site_builder_blocks_wishlist_page_card::values( $attributes );
$uplifters_site_builder_blocks_wishlist_page_values      = array();
$uplifters_site_builder_blocks_wishlist_page_previous = array(
	'columns'       => 4,
	'gap'           => 24,
	'image_size'    => 72,
	'text'          => '#111827',
	'muted'         => '#6b7280',
	'border'        => '#e5e7eb',
	'row_bg'        => '#ffffff',
	'header_bg'     => '#f9fafb',
	'stock_in'      => '#15803d',
	'stock_out'     => '#b91c1c',
	'button_bg'     => '#111827',
	'button_text'   => '#ffffff',
	'button_radius' => 8,
	'name_size'     => 16,
	'name_weight'   => '600',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_wishlist_page_device ) {
	$uplifters_site_builder_blocks_wishlist_page_fallback = $uplifters_site_builder_blocks_wishlist_page_previous;

	$uplifters_site_builder_blocks_wishlist_page_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_wishlist_page_card, $uplifters_site_builder_blocks_wishlist_page_device, $uplifters_site_builder_blocks_wishlist_page_fallback ) {
		return $uplifters_site_builder_blocks_wishlist_page_card::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_wishlist_page_device, $uplifters_site_builder_blocks_wishlist_page_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_wishlist_page_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_wishlist_page_card, $uplifters_site_builder_blocks_wishlist_page_get, $uplifters_site_builder_blocks_wishlist_page_fallback ): string {
		return $uplifters_site_builder_blocks_wishlist_page_card::color( $uplifters_site_builder_blocks_wishlist_page_get( $attribute_name, $key ), $uplifters_site_builder_blocks_wishlist_page_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_wishlist_page_values[ $uplifters_site_builder_blocks_wishlist_page_device ] = array(
		'columns'       => $uplifters_site_builder_blocks_wishlist_page_card::number( $uplifters_site_builder_blocks_wishlist_page_get( 'columns', 'columns' ), $uplifters_site_builder_blocks_wishlist_page_fallback['columns'], 1, 6 ),
		'gap'           => $uplifters_site_builder_blocks_wishlist_page_card::number( $uplifters_site_builder_blocks_wishlist_page_get( 'gap', 'gap' ), $uplifters_site_builder_blocks_wishlist_page_fallback['gap'], 0, 80 ),
		'image_size'    => $uplifters_site_builder_blocks_wishlist_page_card::number( $uplifters_site_builder_blocks_wishlist_page_get( 'imageSize', 'image_size' ), $uplifters_site_builder_blocks_wishlist_page_fallback['image_size'], 32, 160 ),
		'text'          => $uplifters_site_builder_blocks_wishlist_page_color( 'textColor', 'text' ),
		'muted'         => $uplifters_site_builder_blocks_wishlist_page_color( 'mutedColor', 'muted' ),
		'border'        => $uplifters_site_builder_blocks_wishlist_page_color( 'borderColor', 'border' ),
		'row_bg'        => $uplifters_site_builder_blocks_wishlist_page_color( 'rowBgColor', 'row_bg' ),
		'header_bg'     => $uplifters_site_builder_blocks_wishlist_page_color( 'headerBgColor', 'header_bg' ),
		'stock_in'      => $uplifters_site_builder_blocks_wishlist_page_color( 'stockInColor', 'stock_in' ),
		'stock_out'     => $uplifters_site_builder_blocks_wishlist_page_color( 'stockOutColor', 'stock_out' ),
		'button_bg'     => $uplifters_site_builder_blocks_wishlist_page_color( 'buttonBgColor', 'button_bg' ),
		'button_text'   => $uplifters_site_builder_blocks_wishlist_page_color( 'buttonTextColor', 'button_text' ),
		'button_radius' => $uplifters_site_builder_blocks_wishlist_page_card::number( $uplifters_site_builder_blocks_wishlist_page_get( 'buttonRadius', 'button_radius' ), $uplifters_site_builder_blocks_wishlist_page_fallback['button_radius'], 0, 999 ),
		'name_font'     => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_wishlist_page_card::responsive_value( $attributes, 'nameFontFamily', $uplifters_site_builder_blocks_wishlist_page_device, 'inherit' )
		) ?: 'inherit',
		'name_size'     => $uplifters_site_builder_blocks_wishlist_page_card::number( $uplifters_site_builder_blocks_wishlist_page_get( 'nameFontSize', 'name_size' ), $uplifters_site_builder_blocks_wishlist_page_fallback['name_size'], 10, 40 ),
		'name_weight'   => $uplifters_site_builder_blocks_wishlist_page_card::choice( (string) $uplifters_site_builder_blocks_wishlist_page_get( 'nameFontWeight', 'name_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_wishlist_page_fallback['name_weight'] ),
	);

	$uplifters_site_builder_blocks_wishlist_page_previous = $uplifters_site_builder_blocks_wishlist_page_values[ $uplifters_site_builder_blocks_wishlist_page_device ];
}

/*
 * CSS, scoped to this instance.
 */
$uplifters_site_builder_blocks_wishlist_page_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-wishlist-page-' );
$uplifters_site_builder_blocks_wishlist_page_s           = '#' . $uplifters_site_builder_blocks_wishlist_page_instance_id;
$uplifters_site_builder_blocks_wishlist_page_p           = $uplifters_site_builder_blocks_wishlist_page_s . ' .' . $uplifters_site_builder_blocks_wishlist_page_prefix . '__';

$uplifters_site_builder_blocks_wishlist_page_css  = $uplifters_site_builder_blocks_wishlist_page_s . ',' . $uplifters_site_builder_blocks_wishlist_page_s . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_s . '.alignfull{padding-left:var(--wp--style--root--padding-left,0px);padding-right:var(--wp--style--root--padding-right,0px);}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_s . ' [hidden]{display:none !important;}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'loading,' . $uplifters_site_builder_blocks_wishlist_page_p . 'empty{padding:40px 0;text-align:center;}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'empty p{margin:0 0 14px;}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'shop{display:inline-flex;align-items:center;min-height:44px;padding:0 20px;font-weight:600;text-decoration:none;}';

// The table, one card per product on phones.
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'table{width:100%;margin:0;border-collapse:collapse;border:1px solid;}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'table th,' . $uplifters_site_builder_blocks_wishlist_page_p . 'table td{padding:14px 16px;border:0;border-bottom:1px solid;text-align:start;vertical-align:middle;}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'table th{font-size:13px;font-weight:600;letter-spacing:.02em;text-transform:uppercase;}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'product{display:flex;align-items:center;gap:14px;min-width:0;}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'image{flex:none;display:block;overflow:hidden;border-radius:8px;background:#f3f4f6;}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'image img{display:block;width:100%;height:100%;margin:0;object-fit:cover;}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'name{color:inherit;line-height:1.35;text-decoration:none;word-break:break-word;}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'name:hover{text-decoration:underline;}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'price{font-weight:600;white-space:nowrap;}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'price del{margin-inline-end:6px;font-weight:400;opacity:.6;}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'price ins{text-decoration:none;}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'stock{font-size:14px;font-weight:600;}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'actions{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:10px;}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'button{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:0 16px;border:0;font-size:14px;font-weight:600;line-height:1.2;text-decoration:none;white-space:nowrap;cursor:pointer;}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'button.loading{opacity:.6;pointer-events:none;}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_s . ' .added_to_cart{font-size:13px;}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'remove{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;margin:0;padding:0;border:0;border-radius:50%;background:transparent;color:inherit;cursor:pointer;opacity:.6;}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'remove:hover,' . $uplifters_site_builder_blocks_wishlist_page_p . 'remove:focus-visible{background:rgba(127,127,127,.15);opacity:1;}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'remove svg{width:18px;height:18px;fill:currentColor;}';
$uplifters_site_builder_blocks_wishlist_page_css .= '@media(max-width:767px){' . $uplifters_site_builder_blocks_wishlist_page_p . 'table thead{display:none;}' . $uplifters_site_builder_blocks_wishlist_page_p . 'table,' . $uplifters_site_builder_blocks_wishlist_page_p . 'table tbody,' . $uplifters_site_builder_blocks_wishlist_page_p . 'table tr,' . $uplifters_site_builder_blocks_wishlist_page_p . 'table td{display:block;width:100%;}' . $uplifters_site_builder_blocks_wishlist_page_p . 'table tr{padding:12px 0;border-bottom:1px solid;}' . $uplifters_site_builder_blocks_wishlist_page_p . 'table td{padding:4px 14px;border:0;}' . $uplifters_site_builder_blocks_wishlist_page_p . 'actions{justify-content:flex-start;}}';

// The cards: the shared product card, its heart taking it off the list.
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'list{display:grid;list-style:none;margin:0;padding:0;}';
$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_card::base_css( $uplifters_site_builder_blocks_wishlist_page_s, $uplifters_site_builder_blocks_wishlist_page_prefix );

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_wishlist_page_device => $uplifters_site_builder_blocks_wishlist_page_media ) {
	$uplifters_site_builder_blocks_wishlist_page_v = $uplifters_site_builder_blocks_wishlist_page_values[ $uplifters_site_builder_blocks_wishlist_page_device ];

	$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_media;
	$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_s . '{color:' . $uplifters_site_builder_blocks_wishlist_page_v['text'] . ';}';
	$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'table,' . $uplifters_site_builder_blocks_wishlist_page_p . 'table th,' . $uplifters_site_builder_blocks_wishlist_page_p . 'table td,' . $uplifters_site_builder_blocks_wishlist_page_p . 'table tr{border-color:' . $uplifters_site_builder_blocks_wishlist_page_v['border'] . ';}';
	$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'table tbody{background-color:' . $uplifters_site_builder_blocks_wishlist_page_v['row_bg'] . ';}';
	$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'table thead{background-color:' . $uplifters_site_builder_blocks_wishlist_page_v['header_bg'] . ';color:' . $uplifters_site_builder_blocks_wishlist_page_v['muted'] . ';}';
	$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'image{width:' . $uplifters_site_builder_blocks_wishlist_page_v['image_size'] . 'px;height:' . $uplifters_site_builder_blocks_wishlist_page_v['image_size'] . 'px;}';
	$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'name{font-family:' . $uplifters_site_builder_blocks_wishlist_page_v['name_font'] . ';font-size:' . $uplifters_site_builder_blocks_wishlist_page_v['name_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_wishlist_page_v['name_weight'] . ';}';
	$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'stock.is-in-stock{color:' . $uplifters_site_builder_blocks_wishlist_page_v['stock_in'] . ';}';
	$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'stock.is-out-of-stock{color:' . $uplifters_site_builder_blocks_wishlist_page_v['stock_out'] . ';}';
	$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'button,' . $uplifters_site_builder_blocks_wishlist_page_p . 'shop{background-color:' . $uplifters_site_builder_blocks_wishlist_page_v['button_bg'] . ';color:' . $uplifters_site_builder_blocks_wishlist_page_v['button_text'] . ';border-radius:' . $uplifters_site_builder_blocks_wishlist_page_v['button_radius'] . 'px;}';
	$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_p . 'list{grid-template-columns:repeat(' . $uplifters_site_builder_blocks_wishlist_page_v['columns'] . ',minmax(0,1fr));gap:' . $uplifters_site_builder_blocks_wishlist_page_v['gap'] . 'px;}';
	$uplifters_site_builder_blocks_wishlist_page_css .= $uplifters_site_builder_blocks_wishlist_page_card::device_css( $uplifters_site_builder_blocks_wishlist_page_s, $uplifters_site_builder_blocks_wishlist_page_prefix, $uplifters_site_builder_blocks_wishlist_page_card_values[ $uplifters_site_builder_blocks_wishlist_page_device ] );
	$uplifters_site_builder_blocks_wishlist_page_css .= '' !== $uplifters_site_builder_blocks_wishlist_page_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_wishlist_page_css );

$uplifters_site_builder_blocks_wishlist_page_card::enqueue_add_to_cart_script();

$uplifters_site_builder_blocks_wishlist_page_labels = array(
	'product'        => __( 'Product', 'uplifters-site-builder-blocks' ),
	'price'          => __( 'Price', 'uplifters-site-builder-blocks' ),
	'stock'          => __( 'Stock', 'uplifters-site-builder-blocks' ),
	'actions'        => __( 'Actions', 'uplifters-site-builder-blocks' ),
	'inStock'        => __( 'In stock', 'uplifters-site-builder-blocks' ),
	'outOfStock'     => __( 'Out of stock', 'uplifters-site-builder-blocks' ),
	'sale'           => __( 'Sale', 'uplifters-site-builder-blocks' ),
	/* translators: %s: average rating. */
	'rated'          => __( 'Rated %s out of 5', 'uplifters-site-builder-blocks' ),
	/* translators: %s: product name. */
	'wishlistAdd'    => __( 'Add %s to the wishlist', 'uplifters-site-builder-blocks' ),
	/* translators: %s: product name. */
	'wishlistRemove' => __( 'Remove %s from the wishlist', 'uplifters-site-builder-blocks' ),
	/* translators: %s: product name. */
	'removed'        => __( '%s was removed from your wishlist.', 'uplifters-site-builder-blocks' ),
	'error'          => __( 'Your wishlist could not be loaded. Please try again.', 'uplifters-site-builder-blocks' ),
);

$uplifters_site_builder_blocks_wishlist_page_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'                      => $uplifters_site_builder_blocks_wishlist_page_instance_id,
		'class'                   => $uplifters_site_builder_blocks_wishlist_page_prefix . ' is-' . $uplifters_site_builder_blocks_wishlist_page_args['layout'],
		'data-store-api'          => esc_url_raw( rest_url( 'wc/store/v1/' ) ),
		'data-uplifters-wishlist' => $uplifters_site_builder_blocks_wishlist_page_store::config(),
		'data-rendered'           => $uplifters_site_builder_blocks_wishlist_page_user > 0
			? implode(
				',',
				array_map(
					static function ( WC_Product $product ): int {
						return $product->get_id();
					},
					$uplifters_site_builder_blocks_wishlist_page_products
				)
			)
			: '-',
		'data-columns'            => (string) wp_json_encode( $uplifters_site_builder_blocks_wishlist_page_columns ),
		'data-ajax'               => 'yes' === get_option( 'woocommerce_enable_ajax_add_to_cart' ) ? '1' : '0',
		'data-ratings'            => wc_review_ratings_enabled() ? '1' : '0',
		'data-placeholder'        => esc_url_raw( wc_placeholder_img_src( 'woocommerce_thumbnail' ) ),
		'data-labels'             => (string) wp_json_encode( $uplifters_site_builder_blocks_wishlist_page_labels ),
		'data-wp-interactive'     => 'uplifters-site-builder-blocks/wishlist-page',
		'data-wp-init'            => 'callbacks.start',
	)
);

$uplifters_site_builder_blocks_wishlist_page_guest = $uplifters_site_builder_blocks_wishlist_page_user <= 0;
$uplifters_site_builder_blocks_wishlist_page_empty = ! $uplifters_site_builder_blocks_wishlist_page_guest && ! $uplifters_site_builder_blocks_wishlist_page_products;
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_wishlist_page_wrapper_attributes, array() );
	?>
>
	<?php if ( $uplifters_site_builder_blocks_wishlist_page_guest ) : ?>
		<p class="uplifters-site-builder-blocks-wishlist-page__loading"><?php esc_html_e( 'Loading your wishlist…', 'uplifters-site-builder-blocks' ); ?></p>
	<?php endif; ?>

	<div class="uplifters-site-builder-blocks-wishlist-page__content"<?php echo $uplifters_site_builder_blocks_wishlist_page_guest || $uplifters_site_builder_blocks_wishlist_page_empty ? ' hidden' : ''; ?>>
		<?php if ( $uplifters_site_builder_blocks_wishlist_page_cards ) : ?>
			<ul class="uplifters-site-builder-blocks-wishlist-page__list">
				<?php
				foreach ( $uplifters_site_builder_blocks_wishlist_page_products as $uplifters_site_builder_blocks_wishlist_page_product ) {
					$uplifters_site_builder_blocks_wishlist_page_card_html = $uplifters_site_builder_blocks_wishlist_page_card::render(
						$uplifters_site_builder_blocks_wishlist_page_product,
						$uplifters_site_builder_blocks_wishlist_page_prefix,
						$uplifters_site_builder_blocks_wishlist_page_card::badge_settings( array( 'badgeType' => 'auto' ) ),
						array(),
						array( 'wishlist' => true )
					);
					echo $uplifters_site_builder_blocks_wishlist_page_card_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- ProductCard::render() escapes everything it prints.
				}
				?>
			</ul>
		<?php else : ?>
			<table class="uplifters-site-builder-blocks-wishlist-page__table">
				<thead>
					<tr>
						<th scope="col" class="uplifters-site-builder-blocks-wishlist-page__col-product"><?php echo esc_html( $uplifters_site_builder_blocks_wishlist_page_labels['product'] ); ?></th>
						<?php if ( ! empty( $uplifters_site_builder_blocks_wishlist_page_columns['price'] ) ) : ?>
							<th scope="col" class="uplifters-site-builder-blocks-wishlist-page__col-price"><?php echo esc_html( $uplifters_site_builder_blocks_wishlist_page_labels['price'] ); ?></th>
						<?php endif; ?>
						<?php if ( ! empty( $uplifters_site_builder_blocks_wishlist_page_columns['stock'] ) ) : ?>
							<th scope="col" class="uplifters-site-builder-blocks-wishlist-page__col-stock"><?php echo esc_html( $uplifters_site_builder_blocks_wishlist_page_labels['stock'] ); ?></th>
						<?php endif; ?>
						<th scope="col" class="uplifters-site-builder-blocks-wishlist-page__col-actions"><span class="uplifters-site-builder-blocks-wishlist-page__sr"><?php echo esc_html( $uplifters_site_builder_blocks_wishlist_page_labels['actions'] ); ?></span></th>
					</tr>
				</thead>
				<tbody>
					<?php
					foreach ( $uplifters_site_builder_blocks_wishlist_page_products as $uplifters_site_builder_blocks_wishlist_page_product ) {
						echo $uplifters_site_builder_blocks_wishlist_page_rows::row( $uplifters_site_builder_blocks_wishlist_page_product, $uplifters_site_builder_blocks_wishlist_page_prefix, $uplifters_site_builder_blocks_wishlist_page_columns ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped in WishlistRows::row().
					}
					?>
				</tbody>
			</table>
		<?php endif; ?>
	</div>

	<div class="uplifters-site-builder-blocks-wishlist-page__empty"<?php echo $uplifters_site_builder_blocks_wishlist_page_empty ? '' : ' hidden'; ?>>
		<p><?php echo esc_html( $uplifters_site_builder_blocks_wishlist_page_args['empty_message'] ); ?></p>
		<?php if ( $uplifters_site_builder_blocks_wishlist_page_args['shop_link'] ) : ?>
			<a class="uplifters-site-builder-blocks-wishlist-page__shop" href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>"><?php esc_html_e( 'Continue shopping', 'uplifters-site-builder-blocks' ); ?></a>
		<?php endif; ?>
	</div>

	<p class="uplifters-site-builder-blocks-wishlist-page__sr" aria-live="polite"></p>
</div>
