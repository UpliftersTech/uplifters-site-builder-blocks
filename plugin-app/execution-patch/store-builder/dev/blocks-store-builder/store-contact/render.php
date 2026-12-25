<?php
/**
 * Server-side render callback for the Store Contact block.
 *
 * The store's phone (a tel: link with only the digits and a leading +),
 * email (mailto:), address (a link that opens it on a map) and opening
 * hours (text), in the order set, each on or off, with an optional icon.
 * The address can be WooCommerce's own store address (WooCommerce →
 * Settings → General), so it stays right when that changes. Each link has
 * an accessible name that says what it does ("Call +1 555 0100").
 *
 * Inline or stacked on each device, with an optional separator between
 * items. No script.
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

$uplifters_site_builder_blocks_store_contact_util    = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_store_contact_contact = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\HeaderEnhance\StoreContact::class;
$uplifters_site_builder_blocks_store_contact_prefix  = 'uplifters-site-builder-blocks-store-contact';

$uplifters_site_builder_blocks_store_contact_icons_on = ! isset( $attributes['showIcons'] ) || (bool) $attributes['showIcons'];
$uplifters_site_builder_blocks_store_contact_store    = ! empty( $attributes['useStoreAddress'] ) ? $uplifters_site_builder_blocks_store_contact_contact::address() : '';

/*
 * The items to show, in order: each with its text, link and accessible name.
 */
$uplifters_site_builder_blocks_store_contact_items = array();

foreach ( isset( $attributes['items'] ) && is_array( $attributes['items'] ) ? $attributes['items'] : array() as $uplifters_site_builder_blocks_store_contact_item ) {
	$uplifters_site_builder_blocks_store_contact_type = is_array( $uplifters_site_builder_blocks_store_contact_item ) ? (string) ( $uplifters_site_builder_blocks_store_contact_item['type'] ?? '' ) : '';

	if ( ! in_array( $uplifters_site_builder_blocks_store_contact_type, $uplifters_site_builder_blocks_store_contact_contact::TYPES, true ) || empty( $uplifters_site_builder_blocks_store_contact_item['show'] ) ) {
		continue;
	}

	$uplifters_site_builder_blocks_store_contact_text = trim( (string) ( $uplifters_site_builder_blocks_store_contact_item['value'] ?? '' ) );

	if ( 'address' === $uplifters_site_builder_blocks_store_contact_type && '' !== $uplifters_site_builder_blocks_store_contact_store ) {
		$uplifters_site_builder_blocks_store_contact_text = $uplifters_site_builder_blocks_store_contact_store;
	}

	// A phone or email left empty is the site's, from Contact channels.
	if ( '' === $uplifters_site_builder_blocks_store_contact_text ) {
		$uplifters_site_builder_blocks_store_contact_text = $uplifters_site_builder_blocks_store_contact_contact::channel( $uplifters_site_builder_blocks_store_contact_type );
	}

	if ( '' === $uplifters_site_builder_blocks_store_contact_text ) {
		continue;
	}

	$uplifters_site_builder_blocks_store_contact_href = '';
	$uplifters_site_builder_blocks_store_contact_name = '';

	switch ( $uplifters_site_builder_blocks_store_contact_type ) {
		case 'phone':
			$uplifters_site_builder_blocks_store_contact_href = $uplifters_site_builder_blocks_store_contact_contact::phone_href( $uplifters_site_builder_blocks_store_contact_text );
			/* translators: %s: phone number. */
			$uplifters_site_builder_blocks_store_contact_name = sprintf( __( 'Call %s', 'uplifters-site-builder-blocks' ), $uplifters_site_builder_blocks_store_contact_text );
			break;
		case 'email':
			$uplifters_site_builder_blocks_store_contact_href = is_email( $uplifters_site_builder_blocks_store_contact_text ) ? 'mailto:' . $uplifters_site_builder_blocks_store_contact_text : '';
			/* translators: %s: email address. */
			$uplifters_site_builder_blocks_store_contact_name = sprintf( __( 'Email %s', 'uplifters-site-builder-blocks' ), $uplifters_site_builder_blocks_store_contact_text );
			break;
		case 'address':
			$uplifters_site_builder_blocks_store_contact_href = add_query_arg( array( 'api' => '1', 'query' => rawurlencode( $uplifters_site_builder_blocks_store_contact_text ) ), 'https://www.google.com/maps/search/' );
			/* translators: %s: the store's address. */
			$uplifters_site_builder_blocks_store_contact_name = sprintf( __( 'Show %s on a map', 'uplifters-site-builder-blocks' ), $uplifters_site_builder_blocks_store_contact_text );
			break;
	}

	$uplifters_site_builder_blocks_store_contact_items[] = array(
		'type' => $uplifters_site_builder_blocks_store_contact_type,
		'text' => $uplifters_site_builder_blocks_store_contact_text,
		'href' => $uplifters_site_builder_blocks_store_contact_href,
		'name' => $uplifters_site_builder_blocks_store_contact_name,
	);
}

if ( ! $uplifters_site_builder_blocks_store_contact_items ) {
	return;
}

$uplifters_site_builder_blocks_store_contact_separator = $uplifters_site_builder_blocks_store_contact_util::choice( $attributes['separator'] ?? 'none', array( 'none', 'dot', 'pipe', 'line' ), 'none' );

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_store_contact_spec = array(
	'layout'      => array( 'layout', 'layout', 'inline' ),
	'align'       => array( 'alignment', 'align', 'left' ),
	'gap'         => array( 'gap', 'number', 20, 0, 80 ),
	'icon_size'   => array( 'iconSize', 'number', 15, 10, 40 ),
	'icon'        => array( 'iconColor', 'optional', '' ),
	'text'        => array( 'textColor', 'color', '#111827' ),
	'hover'       => array( 'hoverColor', 'color', '#2563eb' ),
	'separator'   => array( 'separatorColor', 'color', '#d1d5db' ),
	'font'        => array( 'fontFamily', 'font', 'inherit' ),
	'font_size'   => array( 'fontSize', 'number', 14, 10, 30 ),
	'font_weight' => array( 'fontWeight', 'weight', '400' ),
);

$uplifters_site_builder_blocks_store_contact_values   = array();
$uplifters_site_builder_blocks_store_contact_previous = array();

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_store_contact_device ) {
	$uplifters_site_builder_blocks_store_contact_v = array();

	foreach ( $uplifters_site_builder_blocks_store_contact_spec as $uplifters_site_builder_blocks_store_contact_key => $uplifters_site_builder_blocks_store_contact_entry ) {
		$uplifters_site_builder_blocks_store_contact_fallback = $uplifters_site_builder_blocks_store_contact_previous[ $uplifters_site_builder_blocks_store_contact_key ] ?? $uplifters_site_builder_blocks_store_contact_entry[2];
		$uplifters_site_builder_blocks_store_contact_raw      = $uplifters_site_builder_blocks_store_contact_util::responsive_value( $attributes, $uplifters_site_builder_blocks_store_contact_entry[0], $uplifters_site_builder_blocks_store_contact_device, 'font' === $uplifters_site_builder_blocks_store_contact_entry[1] ? 'inherit' : $uplifters_site_builder_blocks_store_contact_fallback );

		switch ( $uplifters_site_builder_blocks_store_contact_entry[1] ) {
			case 'color':
				$uplifters_site_builder_blocks_store_contact_v[ $uplifters_site_builder_blocks_store_contact_key ] = $uplifters_site_builder_blocks_store_contact_util::color( $uplifters_site_builder_blocks_store_contact_raw, (string) $uplifters_site_builder_blocks_store_contact_fallback );
				break;
			case 'optional':
				$uplifters_site_builder_blocks_store_contact_v[ $uplifters_site_builder_blocks_store_contact_key ] = '' === trim( (string) $uplifters_site_builder_blocks_store_contact_raw ) ? '' : $uplifters_site_builder_blocks_store_contact_util::color( $uplifters_site_builder_blocks_store_contact_raw, '' );
				break;
			case 'number':
				$uplifters_site_builder_blocks_store_contact_v[ $uplifters_site_builder_blocks_store_contact_key ] = $uplifters_site_builder_blocks_store_contact_util::number( $uplifters_site_builder_blocks_store_contact_raw, (int) $uplifters_site_builder_blocks_store_contact_fallback, $uplifters_site_builder_blocks_store_contact_entry[3], $uplifters_site_builder_blocks_store_contact_entry[4] );
				break;
			case 'weight':
				$uplifters_site_builder_blocks_store_contact_v[ $uplifters_site_builder_blocks_store_contact_key ] = $uplifters_site_builder_blocks_store_contact_util::choice( (string) $uplifters_site_builder_blocks_store_contact_raw, array( '400', '500', '600', '700' ), (string) $uplifters_site_builder_blocks_store_contact_fallback );
				break;
			case 'layout':
				$uplifters_site_builder_blocks_store_contact_v[ $uplifters_site_builder_blocks_store_contact_key ] = $uplifters_site_builder_blocks_store_contact_util::choice( (string) $uplifters_site_builder_blocks_store_contact_raw, array( 'inline', 'stacked' ), (string) $uplifters_site_builder_blocks_store_contact_fallback );
				break;
			case 'align':
				$uplifters_site_builder_blocks_store_contact_v[ $uplifters_site_builder_blocks_store_contact_key ] = $uplifters_site_builder_blocks_store_contact_util::choice( (string) $uplifters_site_builder_blocks_store_contact_raw, array_keys( $uplifters_site_builder_blocks_store_contact_util::JUSTIFY ), (string) $uplifters_site_builder_blocks_store_contact_fallback );
				break;
			default:
				$uplifters_site_builder_blocks_store_contact_v[ $uplifters_site_builder_blocks_store_contact_key ] = \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack( $uplifters_site_builder_blocks_store_contact_raw ) ?: 'inherit';
		}
	}

	$uplifters_site_builder_blocks_store_contact_values[ $uplifters_site_builder_blocks_store_contact_device ] = $uplifters_site_builder_blocks_store_contact_v;
	$uplifters_site_builder_blocks_store_contact_previous                                                     = $uplifters_site_builder_blocks_store_contact_v;
}

$uplifters_site_builder_blocks_store_contact_instance_id = wp_unique_id( 'uplifters-site-builder-blocks-store-contact-' );
$uplifters_site_builder_blocks_store_contact_s           = '#' . $uplifters_site_builder_blocks_store_contact_instance_id;
$uplifters_site_builder_blocks_store_contact_p           = $uplifters_site_builder_blocks_store_contact_s . ' .' . $uplifters_site_builder_blocks_store_contact_prefix . '__';
$uplifters_site_builder_blocks_store_contact_marks       = array(
	'dot'  => '"\2022"',
	'pipe' => '"|"',
);

$uplifters_site_builder_blocks_store_contact_css  = $uplifters_site_builder_blocks_store_contact_s . '{margin:0;padding:0;list-style:none;line-height:1.4;}';
$uplifters_site_builder_blocks_store_contact_css .= $uplifters_site_builder_blocks_store_contact_p . 'item{position:relative;display:flex;align-items:center;gap:8px;margin:0;}';
$uplifters_site_builder_blocks_store_contact_css .= $uplifters_site_builder_blocks_store_contact_p . 'item svg{flex:none;fill:currentColor;}';
$uplifters_site_builder_blocks_store_contact_css .= $uplifters_site_builder_blocks_store_contact_p . 'link{display:inline-flex;align-items:center;gap:8px;color:inherit;text-decoration:none;transition:color .15s ease;}';
$uplifters_site_builder_blocks_store_contact_css .= $uplifters_site_builder_blocks_store_contact_p . 'link:focus-visible{outline:2px solid currentColor;outline-offset:2px;border-radius:3px;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_store_contact_device => $uplifters_site_builder_blocks_store_contact_media ) {
	$uplifters_site_builder_blocks_store_contact_v       = $uplifters_site_builder_blocks_store_contact_values[ $uplifters_site_builder_blocks_store_contact_device ];
	$uplifters_site_builder_blocks_store_contact_inline  = 'inline' === $uplifters_site_builder_blocks_store_contact_v['layout'];
	$uplifters_site_builder_blocks_store_contact_justify = $uplifters_site_builder_blocks_store_contact_util::JUSTIFY[ $uplifters_site_builder_blocks_store_contact_v['align'] ];

	$uplifters_site_builder_blocks_store_contact_css .= $uplifters_site_builder_blocks_store_contact_media;
	$uplifters_site_builder_blocks_store_contact_css .= $uplifters_site_builder_blocks_store_contact_s . '{display:flex;flex-direction:' . ( $uplifters_site_builder_blocks_store_contact_inline ? 'row' : 'column' ) . ';flex-wrap:wrap;' . ( $uplifters_site_builder_blocks_store_contact_inline ? 'align-items:center;justify-content:' . $uplifters_site_builder_blocks_store_contact_justify : 'align-items:' . $uplifters_site_builder_blocks_store_contact_justify ) . ';gap:' . ( $uplifters_site_builder_blocks_store_contact_inline ? '8px ' : '' ) . $uplifters_site_builder_blocks_store_contact_v['gap'] . 'px;color:' . $uplifters_site_builder_blocks_store_contact_v['text'] . ';font-family:' . $uplifters_site_builder_blocks_store_contact_v['font'] . ';font-size:' . $uplifters_site_builder_blocks_store_contact_v['font_size'] . 'px;font-weight:' . $uplifters_site_builder_blocks_store_contact_v['font_weight'] . ';}';
	$uplifters_site_builder_blocks_store_contact_css .= $uplifters_site_builder_blocks_store_contact_p . 'item svg{width:' . $uplifters_site_builder_blocks_store_contact_v['icon_size'] . 'px;height:' . $uplifters_site_builder_blocks_store_contact_v['icon_size'] . 'px;' . ( '' !== $uplifters_site_builder_blocks_store_contact_v['icon'] ? 'color:' . $uplifters_site_builder_blocks_store_contact_v['icon'] . ';' : '' ) . '}';
	$uplifters_site_builder_blocks_store_contact_css .= $uplifters_site_builder_blocks_store_contact_p . 'link:hover{color:' . $uplifters_site_builder_blocks_store_contact_v['hover'] . ';}';

	// Separators between items, only while they sit side by side.
	if ( 'none' !== $uplifters_site_builder_blocks_store_contact_separator ) {
		$uplifters_site_builder_blocks_store_contact_between = $uplifters_site_builder_blocks_store_contact_p . 'item+.' . $uplifters_site_builder_blocks_store_contact_prefix . '__item::before';

		if ( ! $uplifters_site_builder_blocks_store_contact_inline ) {
			$uplifters_site_builder_blocks_store_contact_css .= $uplifters_site_builder_blocks_store_contact_between . '{content:none;}';
		} elseif ( 'line' === $uplifters_site_builder_blocks_store_contact_separator ) {
			$uplifters_site_builder_blocks_store_contact_css .= $uplifters_site_builder_blocks_store_contact_between . '{content:"";position:absolute;left:' . ( -$uplifters_site_builder_blocks_store_contact_v['gap'] / 2 ) . 'px;top:15%;bottom:15%;width:1px;background-color:' . $uplifters_site_builder_blocks_store_contact_v['separator'] . ';}';
		} else {
			$uplifters_site_builder_blocks_store_contact_css .= $uplifters_site_builder_blocks_store_contact_between . '{content:' . $uplifters_site_builder_blocks_store_contact_marks[ $uplifters_site_builder_blocks_store_contact_separator ] . ';position:absolute;left:' . ( -$uplifters_site_builder_blocks_store_contact_v['gap'] / 2 ) . 'px;transform:translateX(-50%);color:' . $uplifters_site_builder_blocks_store_contact_v['separator'] . ';}';
		}
	}

	$uplifters_site_builder_blocks_store_contact_css .= '' !== $uplifters_site_builder_blocks_store_contact_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_store_contact_css );

$uplifters_site_builder_blocks_store_contact_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'id'    => $uplifters_site_builder_blocks_store_contact_instance_id,
		'class' => $uplifters_site_builder_blocks_store_contact_prefix,
	)
);
?>
<ul
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_store_contact_wrapper_attributes, array() );
	?>
>
	<?php foreach ( $uplifters_site_builder_blocks_store_contact_items as $uplifters_site_builder_blocks_store_contact_item ) : ?>
		<?php
		$uplifters_site_builder_blocks_store_contact_icon = $uplifters_site_builder_blocks_store_contact_icons_on
			? \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\AccountEnhance\AccountPage::svg( $uplifters_site_builder_blocks_store_contact_contact::ICONS[ $uplifters_site_builder_blocks_store_contact_item['type'] ] )
			: '';
		?>
		<li class="<?php echo esc_attr( 'uplifters-site-builder-blocks-store-contact__item is-' . $uplifters_site_builder_blocks_store_contact_item['type'] ); ?>">
			<?php if ( '' !== $uplifters_site_builder_blocks_store_contact_item['href'] ) : ?>
				<a class="uplifters-site-builder-blocks-store-contact__link" href="<?php echo esc_url( $uplifters_site_builder_blocks_store_contact_item['href'], array( 'tel', 'mailto', 'https' ) ); ?>" aria-label="<?php echo esc_attr( $uplifters_site_builder_blocks_store_contact_item['name'] ); ?>"<?php echo 'address' === $uplifters_site_builder_blocks_store_contact_item['type'] ? ' target="_blank" rel="noopener"' : ''; ?>>
					<?php echo $uplifters_site_builder_blocks_store_contact_icon; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Built from escaped path data. ?>
					<span><?php echo esc_html( $uplifters_site_builder_blocks_store_contact_item['text'] ); ?></span>
				</a>
			<?php else : ?>
				<?php echo $uplifters_site_builder_blocks_store_contact_icon; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Built from escaped path data. ?>
				<span><?php echo esc_html( $uplifters_site_builder_blocks_store_contact_item['text'] ); ?></span>
			<?php endif; ?>
		</li>
	<?php endforeach; ?>
</ul>
