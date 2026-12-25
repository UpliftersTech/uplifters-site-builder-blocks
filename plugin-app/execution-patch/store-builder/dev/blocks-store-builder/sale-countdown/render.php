<?php
/**
 * Server-side render callback for the Sale Countdown block.
 *
 * A countdown to the end of the product's scheduled sale (Sale price dates →
 * To; ProductSale), as DD:HH:MM:SS boxes or as text ("Sale ends in 2 days
 * 4 hours"). A product with no sale end shows nothing; there is no made-up
 * or resetting timer.
 *
 * The end is a UTC timestamp, so the countdown ends at the same moment
 * everywhere, in the store's time. render.php prints the time left as the
 * page is built; view.js then counts every countdown on the page with one
 * shared clock and hides each at zero, so a page cached earlier still shows
 * the real time left. A variable product follows the variation chosen in its
 * Buy Box (the product store, uplifters-site-builder-blocks/product, which
 * the block's Interactivity module follows) and, before a choice, shows the earliest
 * end among its variations on sale.
 *
 * Screen readers are not told every second: the ticking numbers are hidden
 * from them, and a quiet line says when the sale ends instead.
 *
 * The product is the one the block is placed with (ProductContext). The
 * CSS is keyed by the attributes and attached once (ProductBlocksStyle).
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

$uplifters_site_builder_blocks_sale_countdown_product = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductContext::product( $block );

if ( ! $uplifters_site_builder_blocks_sale_countdown_product ) {
	return;
}

$uplifters_site_builder_blocks_sale_countdown_ends = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductSale::ends( $uplifters_site_builder_blocks_sale_countdown_product );

// No sale end before or after any choice: nothing to count down to.
if ( ! array_filter( $uplifters_site_builder_blocks_sale_countdown_ends ) ) {
	return;
}

$uplifters_site_builder_blocks_sale_countdown_util   = \UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductCard::class;
$uplifters_site_builder_blocks_sale_countdown_prefix = 'uplifters-site-builder-blocks-sale-countdown';

/*
 * Settings, passed through the extension filter every split block offers.
 */
$uplifters_site_builder_blocks_sale_countdown_label = trim( sanitize_text_field( (string) ( $attributes['label'] ?? '' ) ) );

$uplifters_site_builder_blocks_sale_countdown_args = (array) apply_filters(
	'uplifters_site_builder_blocks_sale_countdown_render_args',
	array(
		'format'      => $uplifters_site_builder_blocks_sale_countdown_util::choice( $attributes['format'] ?? 'boxes', array( 'boxes', 'text' ), 'boxes' ),
		'label'       => '' !== $uplifters_site_builder_blocks_sale_countdown_label ? $uplifters_site_builder_blocks_sale_countdown_label : __( 'Sale ends in', 'uplifters-site-builder-blocks' ),
		// 0: shown however far away the end is.
		'hide_beyond' => $uplifters_site_builder_blocks_sale_countdown_util::number( $attributes['hideBeyondDays'] ?? 0, 0, 0, 365 ) * DAY_IN_SECONDS,
	),
	$attributes,
	$block
);

$uplifters_site_builder_blocks_sale_countdown_boxes = 'text' !== ( $uplifters_site_builder_blocks_sale_countdown_args['format'] ?? 'boxes' );

// When each end is, in the store's own date and time format, for screen readers.
$uplifters_site_builder_blocks_sale_countdown_end_texts = array();

foreach ( $uplifters_site_builder_blocks_sale_countdown_ends as $uplifters_site_builder_blocks_sale_countdown_key => $uplifters_site_builder_blocks_sale_countdown_end ) {
	$uplifters_site_builder_blocks_sale_countdown_end_texts[ (string) $uplifters_site_builder_blocks_sale_countdown_key ] = $uplifters_site_builder_blocks_sale_countdown_end
		? wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), $uplifters_site_builder_blocks_sale_countdown_end )
		: '';
}

/*
 * The words view.js puts together ("2 days 4 hours"), one form for 1 and one
 * for more, and the quiet line for screen readers ("%s" is the date).
 */
$uplifters_site_builder_blocks_sale_countdown_labels = array(
	/* translators: %s: date and time the sale ends. */
	'srTemplate' => __( 'Sale ends on %s', 'uplifters-site-builder-blocks' ),
	'words'      => array(
		/* translators: %d: number of days. */
		'day'    => array( _n( '%d day', '%d days', 1, 'uplifters-site-builder-blocks' ), _n( '%d day', '%d days', 2, 'uplifters-site-builder-blocks' ) ),
		/* translators: %d: number of hours. */
		'hour'   => array( _n( '%d hour', '%d hours', 1, 'uplifters-site-builder-blocks' ), _n( '%d hour', '%d hours', 2, 'uplifters-site-builder-blocks' ) ),
		/* translators: %d: number of minutes. */
		'minute' => array( _n( '%d minute', '%d minutes', 1, 'uplifters-site-builder-blocks' ), _n( '%d minute', '%d minutes', 2, 'uplifters-site-builder-blocks' ) ),
		/* translators: %d: number of seconds. */
		'second' => array( _n( '%d second', '%d seconds', 1, 'uplifters-site-builder-blocks' ), _n( '%d second', '%d seconds', 2, 'uplifters-site-builder-blocks' ) ),
	),
);

/*
 * The countdown as the page starts, for the product's own end ('0'). view.js
 * takes over with the visitor's clock and the variation chosen in Buy Box.
 */
$uplifters_site_builder_blocks_sale_countdown_end         = (int) ( $uplifters_site_builder_blocks_sale_countdown_ends['0'] ?? 0 );
$uplifters_site_builder_blocks_sale_countdown_left        = $uplifters_site_builder_blocks_sale_countdown_end > 0 ? max( 0, $uplifters_site_builder_blocks_sale_countdown_end - time() ) : 0;
$uplifters_site_builder_blocks_sale_countdown_hide_beyond = (int) ( $uplifters_site_builder_blocks_sale_countdown_args['hide_beyond'] ?? 0 );
$uplifters_site_builder_blocks_sale_countdown_visible     = $uplifters_site_builder_blocks_sale_countdown_left > 0
	&& ( 0 === $uplifters_site_builder_blocks_sale_countdown_hide_beyond || $uplifters_site_builder_blocks_sale_countdown_left <= $uplifters_site_builder_blocks_sale_countdown_hide_beyond );

$uplifters_site_builder_blocks_sale_countdown_numbers = array(
	'days'    => (string) intdiv( $uplifters_site_builder_blocks_sale_countdown_left, DAY_IN_SECONDS ),
	'hours'   => str_pad( (string) intdiv( $uplifters_site_builder_blocks_sale_countdown_left % DAY_IN_SECONDS, HOUR_IN_SECONDS ), 2, '0', STR_PAD_LEFT ),
	'minutes' => str_pad( (string) intdiv( $uplifters_site_builder_blocks_sale_countdown_left % HOUR_IN_SECONDS, MINUTE_IN_SECONDS ), 2, '0', STR_PAD_LEFT ),
	'seconds' => str_pad( (string) ( $uplifters_site_builder_blocks_sale_countdown_left % MINUTE_IN_SECONDS ), 2, '0', STR_PAD_LEFT ),
);

/**
 * The two largest units left, e.g. "2 days 4 hours", as view.js words them.
 */
$uplifters_site_builder_blocks_sale_countdown_text_of = static function ( int $left, array $words ): string {
	$parts = array(
		'day'    => intdiv( $left, DAY_IN_SECONDS ),
		'hour'   => intdiv( $left % DAY_IN_SECONDS, HOUR_IN_SECONDS ),
		'minute' => intdiv( $left % HOUR_IN_SECONDS, MINUTE_IN_SECONDS ),
		'second' => $left % MINUTE_IN_SECONDS,
	);
	$keys  = array_keys( $parts );
	$first = 0;

	while ( $first < 3 && 0 === $parts[ $keys[ $first ] ] ) {
		++$first;
	}

	$text = array();

	foreach ( array_slice( $keys, $first, 2 ) as $key ) {
		$forms  = $words[ $key ] ?? array( '%d', '%d' );
		$text[] = sprintf( 1 === $parts[ $key ] ? $forms[0] : $forms[1], $parts[ $key ] );
	}

	return implode( ' ', $text );
};

$uplifters_site_builder_blocks_sale_countdown_text    = $uplifters_site_builder_blocks_sale_countdown_text_of( $uplifters_site_builder_blocks_sale_countdown_left, $uplifters_site_builder_blocks_sale_countdown_labels['words'] );
$uplifters_site_builder_blocks_sale_countdown_sr_text = '' !== $uplifters_site_builder_blocks_sale_countdown_end_texts['0']
	? sprintf( $uplifters_site_builder_blocks_sale_countdown_labels['srTemplate'], $uplifters_site_builder_blocks_sale_countdown_end_texts['0'] )
	: '';

/*
 * Responsive values. A device with no stored value falls back to the one
 * above it, as in ProductCard::values().
 */
$uplifters_site_builder_blocks_sale_countdown_values   = array();
$uplifters_site_builder_blocks_sale_countdown_previous = array(
	'box_bg'        => '#fef2f2',
	'radius'        => 8,
	'number_size'   => 22,
	'number_weight' => '700',
	'label_size'    => 14,
	'unit_size'     => 11,
	'label'         => '#dc2626',
	'number'        => '#111827',
	'unit'          => '#6b7280',
);

foreach ( array( 'desktop', 'tablet', 'mobile' ) as $uplifters_site_builder_blocks_sale_countdown_device ) {
	$uplifters_site_builder_blocks_sale_countdown_fallback = $uplifters_site_builder_blocks_sale_countdown_previous;

	$uplifters_site_builder_blocks_sale_countdown_get = static function ( string $attribute_name, string $key ) use ( $attributes, $uplifters_site_builder_blocks_sale_countdown_util, $uplifters_site_builder_blocks_sale_countdown_device, $uplifters_site_builder_blocks_sale_countdown_fallback ) {
		return $uplifters_site_builder_blocks_sale_countdown_util::responsive_value( $attributes, $attribute_name, $uplifters_site_builder_blocks_sale_countdown_device, $uplifters_site_builder_blocks_sale_countdown_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_sale_countdown_number = static function ( string $attribute_name, string $key, int $minimum, int $maximum ) use ( $uplifters_site_builder_blocks_sale_countdown_get, $uplifters_site_builder_blocks_sale_countdown_util, $uplifters_site_builder_blocks_sale_countdown_fallback ): int {
		return $uplifters_site_builder_blocks_sale_countdown_util::number( $uplifters_site_builder_blocks_sale_countdown_get( $attribute_name, $key ), $uplifters_site_builder_blocks_sale_countdown_fallback[ $key ], $minimum, $maximum );
	};

	$uplifters_site_builder_blocks_sale_countdown_color = static function ( string $attribute_name, string $key ) use ( $uplifters_site_builder_blocks_sale_countdown_get, $uplifters_site_builder_blocks_sale_countdown_util, $uplifters_site_builder_blocks_sale_countdown_fallback ): string {
		return $uplifters_site_builder_blocks_sale_countdown_util::color( $uplifters_site_builder_blocks_sale_countdown_get( $attribute_name, $key ), $uplifters_site_builder_blocks_sale_countdown_fallback[ $key ] );
	};

	$uplifters_site_builder_blocks_sale_countdown_values[ $uplifters_site_builder_blocks_sale_countdown_device ] = array(
		'box_bg'        => $uplifters_site_builder_blocks_sale_countdown_color( 'boxBgColor', 'box_bg' ),
		'radius'        => $uplifters_site_builder_blocks_sale_countdown_number( 'boxRadius', 'radius', 0, 40 ),
		'number_font'   => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack(
			$uplifters_site_builder_blocks_sale_countdown_util::responsive_value( $attributes, 'numberFontFamily', $uplifters_site_builder_blocks_sale_countdown_device, 'inherit' )
		) ?: 'inherit',
		'number_size'   => $uplifters_site_builder_blocks_sale_countdown_number( 'numberFontSize', 'number_size', 10, 64 ),
		'number_weight' => $uplifters_site_builder_blocks_sale_countdown_util::choice( (string) $uplifters_site_builder_blocks_sale_countdown_get( 'numberFontWeight', 'number_weight' ), array( '400', '500', '600', '700', '800' ), $uplifters_site_builder_blocks_sale_countdown_fallback['number_weight'] ),
		'label_size'    => $uplifters_site_builder_blocks_sale_countdown_number( 'labelFontSize', 'label_size', 10, 32 ),
		'unit_size'     => $uplifters_site_builder_blocks_sale_countdown_number( 'unitFontSize', 'unit_size', 8, 20 ),
		'label'         => $uplifters_site_builder_blocks_sale_countdown_color( 'labelColor', 'label' ),
		'number'        => $uplifters_site_builder_blocks_sale_countdown_color( 'numberColor', 'number' ),
		'unit'          => $uplifters_site_builder_blocks_sale_countdown_color( 'unitColor', 'unit' ),
	);

	$uplifters_site_builder_blocks_sale_countdown_previous = $uplifters_site_builder_blocks_sale_countdown_values[ $uplifters_site_builder_blocks_sale_countdown_device ];
}

/*
 * CSS, keyed by the attributes.
 */
$uplifters_site_builder_blocks_sale_countdown_style_attributes = $attributes;
unset( $uplifters_site_builder_blocks_sale_countdown_style_attributes['preview'], $uplifters_site_builder_blocks_sale_countdown_style_attributes['label'], $uplifters_site_builder_blocks_sale_countdown_style_attributes['hideBeyondDays'] );

$uplifters_site_builder_blocks_sale_countdown_class = $uplifters_site_builder_blocks_sale_countdown_prefix . '-' . substr( md5( (string) wp_json_encode( $uplifters_site_builder_blocks_sale_countdown_style_attributes ) ), 0, 10 );
$uplifters_site_builder_blocks_sale_countdown_s     = '.' . $uplifters_site_builder_blocks_sale_countdown_class;
$uplifters_site_builder_blocks_sale_countdown_p     = $uplifters_site_builder_blocks_sale_countdown_s . ' .' . $uplifters_site_builder_blocks_sale_countdown_prefix . '__';

$uplifters_site_builder_blocks_sale_countdown_css  = $uplifters_site_builder_blocks_sale_countdown_s . ',' . $uplifters_site_builder_blocks_sale_countdown_s . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_sale_countdown_css .= $uplifters_site_builder_blocks_sale_countdown_s . '{display:flex;flex-direction:column;gap:8px;}';
$uplifters_site_builder_blocks_sale_countdown_css .= $uplifters_site_builder_blocks_sale_countdown_s . '[hidden]{display:none;}';
$uplifters_site_builder_blocks_sale_countdown_css .= $uplifters_site_builder_blocks_sale_countdown_p . 'label{margin:0;font-weight:600;line-height:1.4;}';
$uplifters_site_builder_blocks_sale_countdown_css .= $uplifters_site_builder_blocks_sale_countdown_p . 'units{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_sale_countdown_css .= $uplifters_site_builder_blocks_sale_countdown_p . 'unit{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:3.4em;margin:0;padding:.5em .4em;text-align:center;}';
$uplifters_site_builder_blocks_sale_countdown_css .= $uplifters_site_builder_blocks_sale_countdown_p . 'number{line-height:1.1;font-variant-numeric:tabular-nums;}';
$uplifters_site_builder_blocks_sale_countdown_css .= $uplifters_site_builder_blocks_sale_countdown_p . 'name{margin-top:2px;letter-spacing:.04em;text-transform:uppercase;}';
$uplifters_site_builder_blocks_sale_countdown_css .= $uplifters_site_builder_blocks_sale_countdown_p . 'text{margin:0;font-variant-numeric:tabular-nums;}';
$uplifters_site_builder_blocks_sale_countdown_css .= $uplifters_site_builder_blocks_sale_countdown_s . ' .screen-reader-text{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}';

foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $uplifters_site_builder_blocks_sale_countdown_device => $uplifters_site_builder_blocks_sale_countdown_media ) {
	$uplifters_site_builder_blocks_sale_countdown_v = $uplifters_site_builder_blocks_sale_countdown_values[ $uplifters_site_builder_blocks_sale_countdown_device ];

	$uplifters_site_builder_blocks_sale_countdown_css .= $uplifters_site_builder_blocks_sale_countdown_media;
	$uplifters_site_builder_blocks_sale_countdown_css .= $uplifters_site_builder_blocks_sale_countdown_p . 'label{color:' . $uplifters_site_builder_blocks_sale_countdown_v['label'] . ';font-size:' . $uplifters_site_builder_blocks_sale_countdown_v['label_size'] . 'px;}';
	$uplifters_site_builder_blocks_sale_countdown_css .= $uplifters_site_builder_blocks_sale_countdown_p . 'unit{border-radius:' . $uplifters_site_builder_blocks_sale_countdown_v['radius'] . 'px;background-color:' . $uplifters_site_builder_blocks_sale_countdown_v['box_bg'] . ';}';
	$uplifters_site_builder_blocks_sale_countdown_css .= $uplifters_site_builder_blocks_sale_countdown_p . 'number,' . $uplifters_site_builder_blocks_sale_countdown_p . 'text{color:' . $uplifters_site_builder_blocks_sale_countdown_v['number'] . ';font-family:' . $uplifters_site_builder_blocks_sale_countdown_v['number_font'] . ';font-weight:' . $uplifters_site_builder_blocks_sale_countdown_v['number_weight'] . ';}';
	$uplifters_site_builder_blocks_sale_countdown_css .= $uplifters_site_builder_blocks_sale_countdown_p . 'number{font-size:' . $uplifters_site_builder_blocks_sale_countdown_v['number_size'] . 'px;}';
	$uplifters_site_builder_blocks_sale_countdown_css .= $uplifters_site_builder_blocks_sale_countdown_p . 'text{font-size:' . $uplifters_site_builder_blocks_sale_countdown_v['label_size'] . 'px;}';
	$uplifters_site_builder_blocks_sale_countdown_css .= $uplifters_site_builder_blocks_sale_countdown_p . 'name{color:' . $uplifters_site_builder_blocks_sale_countdown_v['unit'] . ';font-size:' . $uplifters_site_builder_blocks_sale_countdown_v['unit_size'] . 'px;}';
	$uplifters_site_builder_blocks_sale_countdown_css .= '' !== $uplifters_site_builder_blocks_sale_countdown_media ? '}' : '';
}

\UpliftersSiteBuilderBlocks\Modules\StoreBuilder\ProductEnhance\ProductBlocksStyle::enqueue_once(
	$block,
	$uplifters_site_builder_blocks_sale_countdown_class,
	$uplifters_site_builder_blocks_sale_countdown_css
);

/*
 * The block's Interactivity context (view.js): the product, every end ('0'
 * for before a choice, then one per variation id) with its date in words,
 * how far ahead the countdown stays hidden, and the words it puts together.
 */
$uplifters_site_builder_blocks_sale_countdown_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class'               => $uplifters_site_builder_blocks_sale_countdown_prefix . ' ' . $uplifters_site_builder_blocks_sale_countdown_class . ' is-format-' . ( $uplifters_site_builder_blocks_sale_countdown_boxes ? 'boxes' : 'text' ),
		'data-wp-interactive' => 'uplifters-site-builder-blocks/sale-countdown',
		'data-wp-context'     => (string) wp_json_encode(
			array(
				'productId'  => $uplifters_site_builder_blocks_sale_countdown_product->is_type( 'variation' ) ? $uplifters_site_builder_blocks_sale_countdown_product->get_parent_id() : $uplifters_site_builder_blocks_sale_countdown_product->get_id(),
				'ends'       => (object) $uplifters_site_builder_blocks_sale_countdown_ends,
				'endTexts'   => (object) $uplifters_site_builder_blocks_sale_countdown_end_texts,
				'hideBeyond' => (int) $uplifters_site_builder_blocks_sale_countdown_hide_beyond,
				'labels'     => $uplifters_site_builder_blocks_sale_countdown_labels,
			)
		),
		'data-wp-init'        => 'callbacks.start',
		'data-wp-watch'       => 'callbacks.follow',
	)
);

\UpliftersSiteBuilderBlocks\Modules\StoreBuilder\StoreEnhance\FrontModules::seed_product( $uplifters_site_builder_blocks_sale_countdown_product );

$uplifters_site_builder_blocks_sale_countdown_units = array(
	'days'    => __( 'Days', 'uplifters-site-builder-blocks' ),
	'hours'   => __( 'Hours', 'uplifters-site-builder-blocks' ),
	'minutes' => __( 'Minutes', 'uplifters-site-builder-blocks' ),
	'seconds' => __( 'Seconds', 'uplifters-site-builder-blocks' ),
);
?>
<div
	<?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_sale_countdown_wrapper_attributes, array() );
	?>
	<?php echo $uplifters_site_builder_blocks_sale_countdown_visible ? '' : 'hidden'; ?>
>
	<?php if ( $uplifters_site_builder_blocks_sale_countdown_boxes ) : ?>
		<p class="uplifters-site-builder-blocks-sale-countdown__label" aria-hidden="true"><?php echo esc_html( (string) $uplifters_site_builder_blocks_sale_countdown_args['label'] ); ?></p>
		<ul class="uplifters-site-builder-blocks-sale-countdown__units" aria-hidden="true">
			<?php foreach ( $uplifters_site_builder_blocks_sale_countdown_units as $uplifters_site_builder_blocks_sale_countdown_unit => $uplifters_site_builder_blocks_sale_countdown_name ) : ?>
				<li class="uplifters-site-builder-blocks-sale-countdown__unit is-<?php echo esc_attr( $uplifters_site_builder_blocks_sale_countdown_unit ); ?>">
					<span class="uplifters-site-builder-blocks-sale-countdown__number" data-unit="<?php echo esc_attr( $uplifters_site_builder_blocks_sale_countdown_unit ); ?>"><?php echo esc_html( $uplifters_site_builder_blocks_sale_countdown_numbers[ $uplifters_site_builder_blocks_sale_countdown_unit ] ); ?></span>
					<span class="uplifters-site-builder-blocks-sale-countdown__name"><?php echo esc_html( $uplifters_site_builder_blocks_sale_countdown_name ); ?></span>
				</li>
			<?php endforeach; ?>
		</ul>
	<?php else : ?>
		<p class="uplifters-site-builder-blocks-sale-countdown__text" aria-hidden="true">
			<span class="uplifters-site-builder-blocks-sale-countdown__label"><?php echo esc_html( (string) $uplifters_site_builder_blocks_sale_countdown_args['label'] ); ?></span>
			<span class="uplifters-site-builder-blocks-sale-countdown__time"><?php echo esc_html( $uplifters_site_builder_blocks_sale_countdown_text ); ?></span>
		</p>
	<?php endif; ?>

	<span class="uplifters-site-builder-blocks-sale-countdown__sr screen-reader-text"><?php echo esc_html( $uplifters_site_builder_blocks_sale_countdown_sr_text ); ?></span>
</div>
