<?php
/**
 * Server-side render for the Breadcrumbs block.
 *
 * The trail comes from BreadcrumbTrail::items(), so the same list can be
 * filtered in one place and reused for the structured data
 * (BreadcrumbSchema). The separator is a real character with aria-hidden,
 * so screen readers announce the list and its items rather than the
 * punctuation between them.
 *
 * Every style value is responsive ({desktop, tablet, mobile}). The CSS is
 * generated per instance and attached to the block's style handle.
 *
 * @param array    $attributes Block attributes.
 * @param string   $content    Block default content.
 * @param WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! function_exists( 'uplifters_site_builder_blocks_breadcrumbs_responsive_value' ) ) {
	function uplifters_site_builder_blocks_breadcrumbs_responsive_value( array $attributes, string $key, string $device, $fallback = '' ) {
		if ( ! isset( $attributes[ $key ] ) ) {
			return $fallback;
		}

		$value = $attributes[ $key ];

		if ( ! is_array( $value ) ) {
			return null !== $value ? $value : $fallback;
		}

		foreach ( array( $device, 'desktop', 'tablet', 'mobile' ) as $candidate ) {
			if ( isset( $value[ $candidate ] ) && null !== $value[ $candidate ] ) {
				return $value[ $candidate ];
			}
		}

		return $fallback;
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_breadcrumbs_clamp_number' ) ) {
	function uplifters_site_builder_blocks_breadcrumbs_clamp_number( $value, float $min, float $max, float $fallback ): float {
		$number = is_numeric( $value ) ? (float) $value : $fallback;

		return max( $min, min( $max, $number ) );
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_breadcrumbs_sanitize_color' ) ) {
	function uplifters_site_builder_blocks_breadcrumbs_sanitize_color( $value, string $fallback ): string {
		$value = is_string( $value ) ? trim( $value ) : '';

		if ( preg_match( '/^#[a-fA-F0-9]{3,8}$/', $value ) || preg_match( '/^rgba?\([0-9.,\s%]+\)$/', $value ) ) {
			return $value;
		}

		return $fallback;
	}
}

if ( ! function_exists( 'uplifters_site_builder_blocks_breadcrumbs_sanitize_choice' ) ) {
	function uplifters_site_builder_blocks_breadcrumbs_sanitize_choice( $value, array $allowed, string $fallback ): string {
		$value = (string) $value;

		return in_array( $value, $allowed, true ) ? $value : $fallback;
	}
}

if ( ! empty( $attributes['hideOnFrontPage'] ) && is_front_page() ) {
	return;
}

$uplifters_site_builder_blocks_breadcrumbs_items = \UpliftersSiteBuilderBlocks\Modules\SiteBuilder\BreadcrumbTrail::items();

if ( empty( $uplifters_site_builder_blocks_breadcrumbs_items ) ) {
	return;
}

// The first item is always home; a custom label replaces its text only.
$uplifters_site_builder_blocks_breadcrumbs_home_label = isset( $attributes['homeLabel'] ) ? trim( sanitize_text_field( (string) $attributes['homeLabel'] ) ) : '';

if ( '' !== $uplifters_site_builder_blocks_breadcrumbs_home_label ) {
	$uplifters_site_builder_blocks_breadcrumbs_items[0]['label'] = $uplifters_site_builder_blocks_breadcrumbs_home_label;
}

// Structured data describes the whole trail, whatever this block shows.
if ( ! isset( $attributes['outputSchema'] ) || ! empty( $attributes['outputSchema'] ) ) {
	\UpliftersSiteBuilderBlocks\Modules\SiteBuilder\BreadcrumbSchema::add( $uplifters_site_builder_blocks_breadcrumbs_items );
}

$uplifters_site_builder_blocks_breadcrumbs_visible   = $uplifters_site_builder_blocks_breadcrumbs_items;
$uplifters_site_builder_blocks_breadcrumbs_home_shown = ! isset( $attributes['showHome'] ) || ! empty( $attributes['showHome'] );

if ( ! $uplifters_site_builder_blocks_breadcrumbs_home_shown ) {
	array_shift( $uplifters_site_builder_blocks_breadcrumbs_visible );
}

if ( isset( $attributes['showCurrent'] ) && ! $attributes['showCurrent'] ) {
	$uplifters_site_builder_blocks_breadcrumbs_last = end( $uplifters_site_builder_blocks_breadcrumbs_visible );

	if ( is_array( $uplifters_site_builder_blocks_breadcrumbs_last ) && '' === $uplifters_site_builder_blocks_breadcrumbs_last['url'] ) {
		array_pop( $uplifters_site_builder_blocks_breadcrumbs_visible );
	}
}

$uplifters_site_builder_blocks_breadcrumbs_visible = array_values( $uplifters_site_builder_blocks_breadcrumbs_visible );

if ( empty( $uplifters_site_builder_blocks_breadcrumbs_visible ) ) {
	return;
}

/*
 * Settings.
 */
$uplifters_site_builder_blocks_breadcrumbs_separators = array(
	'chevron' => '›',
	'slash'   => '/',
	'arrow'   => '→',
	'dot'     => '·',
	'pipe'    => '|',
);

$uplifters_site_builder_blocks_breadcrumbs_separator = $uplifters_site_builder_blocks_breadcrumbs_separators[ uplifters_site_builder_blocks_breadcrumbs_sanitize_choice( $attributes['separator'] ?? 'chevron', array_keys( $uplifters_site_builder_blocks_breadcrumbs_separators ), 'chevron' ) ];
$uplifters_site_builder_blocks_breadcrumbs_home_mode = uplifters_site_builder_blocks_breadcrumbs_sanitize_choice( $attributes['homeDisplay'] ?? 'text', array( 'text', 'icon', 'both' ), 'text' );
$uplifters_site_builder_blocks_breadcrumbs_underline = uplifters_site_builder_blocks_breadcrumbs_sanitize_choice( $attributes['underline'] ?? 'hover', array( 'none', 'hover', 'always' ), 'hover' );

/*
 * Responsive values. A device with no stored value falls back to desktop.
 */
$uplifters_site_builder_blocks_breadcrumbs_devices = array(
	'desktop' => array(
		'gap'       => 8,
		'max_width' => 0,
		'font_size' => 14,
	),
	'tablet'  => array(
		'gap'       => 8,
		'max_width' => 0,
		'font_size' => 14,
	),
	'mobile'  => array(
		'gap'       => 6,
		'max_width' => 180,
		'font_size' => 13,
	),
);

$uplifters_site_builder_blocks_breadcrumbs_styles = array();

foreach ( $uplifters_site_builder_blocks_breadcrumbs_devices as $uplifters_site_builder_blocks_breadcrumbs_device => $uplifters_site_builder_blocks_breadcrumbs_fallbacks ) {
	$uplifters_site_builder_blocks_breadcrumbs_get = static function ( string $key, $fallback ) use ( $attributes, $uplifters_site_builder_blocks_breadcrumbs_device ) {
		return uplifters_site_builder_blocks_breadcrumbs_responsive_value( $attributes, $key, $uplifters_site_builder_blocks_breadcrumbs_device, $fallback );
	};

	$uplifters_site_builder_blocks_breadcrumbs_styles[ $uplifters_site_builder_blocks_breadcrumbs_device ] = array(
		'align'          => uplifters_site_builder_blocks_breadcrumbs_sanitize_choice( $uplifters_site_builder_blocks_breadcrumbs_get( 'alignment', 'left' ), array( 'left', 'center', 'right' ), 'left' ),
		'gap'            => uplifters_site_builder_blocks_breadcrumbs_clamp_number( $uplifters_site_builder_blocks_breadcrumbs_get( 'gap', $uplifters_site_builder_blocks_breadcrumbs_fallbacks['gap'] ), 0, 40, $uplifters_site_builder_blocks_breadcrumbs_fallbacks['gap'] ),
		'max_width'      => uplifters_site_builder_blocks_breadcrumbs_clamp_number( $uplifters_site_builder_blocks_breadcrumbs_get( 'labelMaxWidth', $uplifters_site_builder_blocks_breadcrumbs_fallbacks['max_width'] ), 0, 600, $uplifters_site_builder_blocks_breadcrumbs_fallbacks['max_width'] ),
		'padding_v'      => uplifters_site_builder_blocks_breadcrumbs_clamp_number( $uplifters_site_builder_blocks_breadcrumbs_get( 'paddingVertical', 0 ), 0, 60, 0 ),
		'padding_h'      => uplifters_site_builder_blocks_breadcrumbs_clamp_number( $uplifters_site_builder_blocks_breadcrumbs_get( 'paddingHorizontal', 0 ), 0, 80, 0 ),
		'radius'         => uplifters_site_builder_blocks_breadcrumbs_clamp_number( $uplifters_site_builder_blocks_breadcrumbs_get( 'borderRadius', 0 ), 0, 999, 0 ),
		'font_family'    => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack( $uplifters_site_builder_blocks_breadcrumbs_get( 'fontFamily', 'inherit' ) ),
		'font_size'      => uplifters_site_builder_blocks_breadcrumbs_clamp_number( $uplifters_site_builder_blocks_breadcrumbs_get( 'fontSize', $uplifters_site_builder_blocks_breadcrumbs_fallbacks['font_size'] ), 10, 32, $uplifters_site_builder_blocks_breadcrumbs_fallbacks['font_size'] ),
		'font_weight'    => uplifters_site_builder_blocks_breadcrumbs_sanitize_choice( $uplifters_site_builder_blocks_breadcrumbs_get( 'fontWeight', '400' ), array( '300', '400', '500', '600', '700' ), '400' ),
		'current_weight' => uplifters_site_builder_blocks_breadcrumbs_sanitize_choice( $uplifters_site_builder_blocks_breadcrumbs_get( 'currentFontWeight', '600' ), array( '300', '400', '500', '600', '700' ), '600' ),
		'link'           => uplifters_site_builder_blocks_breadcrumbs_sanitize_color( $uplifters_site_builder_blocks_breadcrumbs_get( 'linkColor', '#2563eb' ), '#2563eb' ),
		'link_hover'     => uplifters_site_builder_blocks_breadcrumbs_sanitize_color( $uplifters_site_builder_blocks_breadcrumbs_get( 'linkHoverColor', '#1d4ed8' ), '#1d4ed8' ),
		'current'        => uplifters_site_builder_blocks_breadcrumbs_sanitize_color( $uplifters_site_builder_blocks_breadcrumbs_get( 'currentColor', '#0f172a' ), '#0f172a' ),
		'separator'      => uplifters_site_builder_blocks_breadcrumbs_sanitize_color( $uplifters_site_builder_blocks_breadcrumbs_get( 'separatorColor', '#94a3b8' ), '#94a3b8' ),
		// Empty means no background of its own.
		'background'     => uplifters_site_builder_blocks_breadcrumbs_sanitize_color( $uplifters_site_builder_blocks_breadcrumbs_get( 'backgroundColor', '' ), '' ),
	);
}

/*
 * CSS, per instance.
 */
$uplifters_site_builder_blocks_breadcrumbs_unique  = wp_unique_id( 'uplifters-site-builder-blocks-breadcrumbs-' );
$uplifters_site_builder_blocks_breadcrumbs_s       = '.' . $uplifters_site_builder_blocks_breadcrumbs_unique;
$uplifters_site_builder_blocks_breadcrumbs_p       = $uplifters_site_builder_blocks_breadcrumbs_s . ' .uplifters-site-builder-blocks-breadcrumbs__';
$uplifters_site_builder_blocks_breadcrumbs_justify = array(
	'left'   => 'flex-start',
	'center' => 'center',
	'right'  => 'flex-end',
);

$uplifters_site_builder_blocks_breadcrumbs_css  = $uplifters_site_builder_blocks_breadcrumbs_s . ',' . $uplifters_site_builder_blocks_breadcrumbs_s . ' *{box-sizing:border-box;}';
$uplifters_site_builder_blocks_breadcrumbs_css .= $uplifters_site_builder_blocks_breadcrumbs_p . 'list{display:flex;flex-wrap:wrap;align-items:center;margin:0;padding:0;list-style:none;}';
$uplifters_site_builder_blocks_breadcrumbs_css .= $uplifters_site_builder_blocks_breadcrumbs_p . 'item{display:inline-flex;align-items:center;min-width:0;margin:0;padding:0;}';
$uplifters_site_builder_blocks_breadcrumbs_css .= $uplifters_site_builder_blocks_breadcrumbs_p . 'separator{user-select:none;}';
$uplifters_site_builder_blocks_breadcrumbs_css .= $uplifters_site_builder_blocks_breadcrumbs_p . 'link,' . $uplifters_site_builder_blocks_breadcrumbs_p . 'current{display:inline-flex;align-items:center;gap:.35em;min-width:0;}';
$uplifters_site_builder_blocks_breadcrumbs_css .= $uplifters_site_builder_blocks_breadcrumbs_p . 'link{text-decoration:' . ( 'always' === $uplifters_site_builder_blocks_breadcrumbs_underline ? 'underline' : 'none' ) . ';text-underline-offset:.2em;}';

if ( 'hover' === $uplifters_site_builder_blocks_breadcrumbs_underline ) {
	$uplifters_site_builder_blocks_breadcrumbs_css .= $uplifters_site_builder_blocks_breadcrumbs_p . 'link:hover,' . $uplifters_site_builder_blocks_breadcrumbs_p . 'link:focus-visible{text-decoration:underline;}';
}

$uplifters_site_builder_blocks_breadcrumbs_css .= $uplifters_site_builder_blocks_breadcrumbs_p . 'home-icon{display:block;flex:0 0 auto;width:1em;height:1em;fill:currentColor;}';
$uplifters_site_builder_blocks_breadcrumbs_css .= $uplifters_site_builder_blocks_breadcrumbs_p . 'sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}';

foreach ( array(
	'desktop' => '',
	'tablet'  => '@media (max-width:1024px){',
	'mobile'  => '@media (max-width:767px){',
) as $uplifters_site_builder_blocks_breadcrumbs_device => $uplifters_site_builder_blocks_breadcrumbs_media ) {
	$uplifters_site_builder_blocks_breadcrumbs_v = $uplifters_site_builder_blocks_breadcrumbs_styles[ $uplifters_site_builder_blocks_breadcrumbs_device ];

	$uplifters_site_builder_blocks_breadcrumbs_css .= $uplifters_site_builder_blocks_breadcrumbs_media;

	$uplifters_site_builder_blocks_breadcrumbs_css .= $uplifters_site_builder_blocks_breadcrumbs_s . '{';
	$uplifters_site_builder_blocks_breadcrumbs_css .= 'padding:' . $uplifters_site_builder_blocks_breadcrumbs_v['padding_v'] . 'px ' . $uplifters_site_builder_blocks_breadcrumbs_v['padding_h'] . 'px;';
	$uplifters_site_builder_blocks_breadcrumbs_css .= 'border-radius:' . $uplifters_site_builder_blocks_breadcrumbs_v['radius'] . 'px;';
	$uplifters_site_builder_blocks_breadcrumbs_css .= 'background-color:' . ( '' !== $uplifters_site_builder_blocks_breadcrumbs_v['background'] ? $uplifters_site_builder_blocks_breadcrumbs_v['background'] : 'transparent' ) . ';';
	$uplifters_site_builder_blocks_breadcrumbs_css .= '' !== $uplifters_site_builder_blocks_breadcrumbs_v['font_family'] ? 'font-family:' . $uplifters_site_builder_blocks_breadcrumbs_v['font_family'] . ';' : '';
	$uplifters_site_builder_blocks_breadcrumbs_css .= 'font-size:' . $uplifters_site_builder_blocks_breadcrumbs_v['font_size'] . 'px;';
	$uplifters_site_builder_blocks_breadcrumbs_css .= 'font-weight:' . $uplifters_site_builder_blocks_breadcrumbs_v['font_weight'] . ';';
	$uplifters_site_builder_blocks_breadcrumbs_css .= 'line-height:1.5;';
	$uplifters_site_builder_blocks_breadcrumbs_css .= '}';

	$uplifters_site_builder_blocks_breadcrumbs_css .= $uplifters_site_builder_blocks_breadcrumbs_p . 'list{gap:' . round( $uplifters_site_builder_blocks_breadcrumbs_v['gap'] / 2 ) . 'px ' . $uplifters_site_builder_blocks_breadcrumbs_v['gap'] . 'px;justify-content:' . $uplifters_site_builder_blocks_breadcrumbs_justify[ $uplifters_site_builder_blocks_breadcrumbs_v['align'] ] . ';}';
	$uplifters_site_builder_blocks_breadcrumbs_css .= $uplifters_site_builder_blocks_breadcrumbs_p . 'item{gap:' . $uplifters_site_builder_blocks_breadcrumbs_v['gap'] . 'px;}';
	$uplifters_site_builder_blocks_breadcrumbs_css .= $uplifters_site_builder_blocks_breadcrumbs_p . 'separator{color:' . $uplifters_site_builder_blocks_breadcrumbs_v['separator'] . ';}';
	$uplifters_site_builder_blocks_breadcrumbs_css .= $uplifters_site_builder_blocks_breadcrumbs_p . 'link,' . $uplifters_site_builder_blocks_breadcrumbs_p . 'link:visited{color:' . $uplifters_site_builder_blocks_breadcrumbs_v['link'] . ';}';
	$uplifters_site_builder_blocks_breadcrumbs_css .= $uplifters_site_builder_blocks_breadcrumbs_p . 'link:hover,' . $uplifters_site_builder_blocks_breadcrumbs_p . 'link:focus-visible{color:' . $uplifters_site_builder_blocks_breadcrumbs_v['link_hover'] . ';}';
	$uplifters_site_builder_blocks_breadcrumbs_css .= $uplifters_site_builder_blocks_breadcrumbs_p . 'current{color:' . $uplifters_site_builder_blocks_breadcrumbs_v['current'] . ';font-weight:' . $uplifters_site_builder_blocks_breadcrumbs_v['current_weight'] . ';}';
	// 0 lets every label take the room it needs, wrapping if it must.
	$uplifters_site_builder_blocks_breadcrumbs_css .= $uplifters_site_builder_blocks_breadcrumbs_p . 'label{' . ( $uplifters_site_builder_blocks_breadcrumbs_v['max_width'] > 0 ? 'max-width:' . $uplifters_site_builder_blocks_breadcrumbs_v['max_width'] . 'px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;' : 'max-width:none;overflow:visible;white-space:normal;overflow-wrap:anywhere;' ) . '}';

	$uplifters_site_builder_blocks_breadcrumbs_css .= '' !== $uplifters_site_builder_blocks_breadcrumbs_media ? '}' : '';
}

$uplifters_site_builder_blocks_breadcrumbs_css = wp_strip_all_tags( $uplifters_site_builder_blocks_breadcrumbs_css );
\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $uplifters_site_builder_blocks_breadcrumbs_css );

$uplifters_site_builder_blocks_breadcrumbs_wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class'      => 'uplifters-site-builder-blocks-breadcrumbs ' . $uplifters_site_builder_blocks_breadcrumbs_unique,
		'aria-label' => __( 'Breadcrumb', 'uplifters-site-builder-blocks' ),
	)
);

$uplifters_site_builder_blocks_breadcrumbs_home_icon = '<svg class="uplifters-site-builder-blocks-breadcrumbs__home-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8.354 1.146a.5.5 0 0 0-.708 0l-6 6A.5.5 0 0 0 1.5 7.5v7a.5.5 0 0 0 .5.5h4.5a.5.5 0 0 0 .5-.5v-4h2v4a.5.5 0 0 0 .5.5H14a.5.5 0 0 0 .5-.5v-7a.5.5 0 0 0-.146-.354L13 5.793V2.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v1.293zM2.5 14V7.707l5.5-5.5 5.5 5.5V14H10v-4a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5v4z"></path></svg>';
$uplifters_site_builder_blocks_breadcrumbs_svg_allowed = array(
	'svg'  => array(
		'class'       => true,
		'viewbox'     => true,
		'aria-hidden' => true,
		'focusable'   => true,
	),
	'path' => array( 'd' => true ),
);
?>
<nav <?php
	// get_block_wrapper_attributes() already escapes every value with
	// esc_attr() before returning. wp_kses() with an empty allowlist
	// leaves that string unchanged and satisfies static analysis.
	echo wp_kses( $uplifters_site_builder_blocks_breadcrumbs_wrapper_attributes, array() );
?>>
	<ol class="uplifters-site-builder-blocks-breadcrumbs__list">
		<?php foreach ( $uplifters_site_builder_blocks_breadcrumbs_visible as $uplifters_site_builder_blocks_breadcrumbs_index => $uplifters_site_builder_blocks_breadcrumbs_item ) : ?>
			<?php
			$uplifters_site_builder_blocks_breadcrumbs_is_home  = 0 === $uplifters_site_builder_blocks_breadcrumbs_index && $uplifters_site_builder_blocks_breadcrumbs_home_shown;
			$uplifters_site_builder_blocks_breadcrumbs_with_icon = $uplifters_site_builder_blocks_breadcrumbs_is_home && 'text' !== $uplifters_site_builder_blocks_breadcrumbs_home_mode;
			// Icon only: the label stays for screen readers.
			$uplifters_site_builder_blocks_breadcrumbs_label_class = $uplifters_site_builder_blocks_breadcrumbs_is_home && 'icon' === $uplifters_site_builder_blocks_breadcrumbs_home_mode ? 'uplifters-site-builder-blocks-breadcrumbs__sr' : 'uplifters-site-builder-blocks-breadcrumbs__label';
			?>
			<li class="uplifters-site-builder-blocks-breadcrumbs__item">
				<?php if ( $uplifters_site_builder_blocks_breadcrumbs_index > 0 ) : ?>
					<span class="uplifters-site-builder-blocks-breadcrumbs__separator" aria-hidden="true"><?php echo esc_html( $uplifters_site_builder_blocks_breadcrumbs_separator ); ?></span>
				<?php endif; ?>
				<?php if ( '' !== $uplifters_site_builder_blocks_breadcrumbs_item['url'] ) : ?>
					<a class="uplifters-site-builder-blocks-breadcrumbs__link" href="<?php echo esc_url( $uplifters_site_builder_blocks_breadcrumbs_item['url'] ); ?>">
				<?php else : ?>
					<span class="uplifters-site-builder-blocks-breadcrumbs__current" aria-current="page">
				<?php endif; ?>
						<?php if ( $uplifters_site_builder_blocks_breadcrumbs_with_icon ) : ?>
							<?php echo wp_kses( $uplifters_site_builder_blocks_breadcrumbs_home_icon, $uplifters_site_builder_blocks_breadcrumbs_svg_allowed ); ?>
						<?php endif; ?>
						<span class="<?php echo esc_attr( $uplifters_site_builder_blocks_breadcrumbs_label_class ); ?>"><?php echo esc_html( $uplifters_site_builder_blocks_breadcrumbs_item['label'] ); ?></span>
				<?php if ( '' !== $uplifters_site_builder_blocks_breadcrumbs_item['url'] ) : ?>
					</a>
				<?php else : ?>
					</span>
				<?php endif; ?>
			</li>
		<?php endforeach; ?>
	</ol>
</nav>
