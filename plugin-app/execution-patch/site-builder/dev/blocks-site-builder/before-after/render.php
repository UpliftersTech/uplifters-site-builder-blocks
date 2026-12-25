<?php
/**
 * Server-side render callback for the Before / After block.
 *
 * The after photo fills the frame and the before photo lies over it, cut
 * off at the handle: side by side (drag left and right) or top and bottom
 * (drag up and down). A photo not chosen yet shows a drawn scene, dull for
 * before and bright for after, so the block shows what it does from the
 * start.
 *
 * view.js moves the handle by pointer, finger or the keyboard: the frame
 * holds a range input, hidden from sight but not from the keyboard or
 * screen readers, which is the handle's real control.
 *
 * Everything runs inside one function, so nothing here is left global.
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

( static function ( array $attributes, $block ): void {
	$prefix = 'uplifters-site-builder-blocks-before-after';

	$text = static function ( string $name, string $fallback ) use ( $attributes ): string {
		$value = trim( (string) ( $attributes[ $name ] ?? '' ) );

		return '' !== $value ? $value : $fallback;
	};

	$up           = 'up' === ( $attributes['direction'] ?? 'side' );
	$start        = max( 0, min( 100, (int) round( (float) ( $attributes['start'] ?? 50 ) ) ) );
	$labels       = ! isset( $attributes['showLabels'] ) || (bool) $attributes['showLabels'];
	$before_label = $text( 'beforeLabel', __( 'Before', 'uplifters-site-builder-blocks' ) );
	$after_label  = $text( 'afterLabel', __( 'After', 'uplifters-site-builder-blocks' ) );

	/*
	 * A photo: the attachment's own, with its sizes, or the address stored.
	 */
	$photo = static function ( string $side ) use ( $attributes, $prefix ): array {
		$id  = (int) ( $attributes[ $side . 'Id' ] ?? 0 );
		$url = (string) ( $attributes[ $side . 'Url' ] ?? '' );
		$alt = (string) ( $attributes[ $side . 'Alt' ] ?? '' );

		if ( $id && wp_attachment_is_image( $id ) ) {
			$meta = wp_get_attachment_metadata( $id );

			return array(
				'html'  => wp_get_attachment_image(
					$id,
					'large',
					false,
					array(
						'class'    => $prefix . '__image',
						'alt'      => '' !== $alt ? $alt : (string) get_post_meta( $id, '_wp_attachment_image_alt', true ),
						'loading'  => 'lazy',
						'decoding' => 'async',
						'sizes'    => '(max-width: 960px) 100vw, 960px',
					)
				),
				'ratio' => is_array( $meta ) && ! empty( $meta['width'] ) && ! empty( $meta['height'] ) ? $meta['width'] . '/' . $meta['height'] : '',
			);
		}

		if ( '' !== $url ) {
			return array(
				'html'  => sprintf( '<img class="%1$s__image" src="%2$s" alt="%3$s" loading="lazy" decoding="async">', esc_attr( $prefix ), esc_url( $url ), esc_attr( $alt ) ),
				'ratio' => '',
			);
		}

		return array(
			'html'  => '',
			'ratio' => '',
		);
	};

	/*
	 * The drawn scene in place of a photo not chosen yet: the same hills and
	 * house, grey before and in color after.
	 */
	$scene = static function ( bool $after ) use ( $prefix ): string {
		$c = $after
			? array( '#7dd3fc', '#fbbf24', '#4ade80', '#16a34a', '#fef3c7', '#dc2626', '#92400e' )
			: array( '#e5e7eb', '#f3f4f6', '#9ca3af', '#6b7280', '#d1d5db', '#4b5563', '#374151' );

		return '<svg class="' . esc_attr( $prefix ) . '__image is-scene" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'
			. '<rect width="400" height="300" fill="' . $c[0] . '"/>'
			. '<circle cx="300" cy="80" r="34" fill="' . $c[1] . '"/>'
			. '<path d="M0 210C80 150 160 150 240 200S360 170 400 190V300H0Z" fill="' . $c[2] . '"/>'
			. '<path d="M0 250C100 200 220 230 300 250S380 240 400 245V300H0Z" fill="' . $c[3] . '"/>'
			. '<rect x="110" y="196" width="56" height="40" fill="' . $c[4] . '"/>'
			. '<path d="M104 198L138 170L172 198Z" fill="' . $c[5] . '"/>'
			. '<rect x="132" y="214" width="12" height="22" fill="' . $c[6] . '"/>'
			. '</svg>';
	};

	$before = $photo( 'before' );
	$after  = $photo( 'after' );
	$ratio  = (string) ( $attributes['aspectRatio'] ?? '4/3' );

	if ( 'auto' === $ratio ) {
		$ratio = '' !== $after['ratio'] ? $after['ratio'] : ( '' !== $before['ratio'] ? $before['ratio'] : '4/3' );
	}

	$ratio = preg_match( '#^\d{1,5}/\d{1,5}$#', $ratio ) ? $ratio : '4/3';

	/*
	 * Responsive values: a device with no stored value takes the one above it.
	 */
	$raw = static function ( string $name, string $device ) use ( $attributes ) {
		$value = $attributes[ $name ] ?? null;

		if ( is_array( $value ) ) {
			$devices = array( 'desktop', 'tablet', 'mobile' );
			$found   = null;

			foreach ( array_slice( $devices, 0, (int) array_search( $device, $devices, true ) + 1 ) as $step ) {
				if ( isset( $value[ $step ] ) && '' !== $value[ $step ] ) {
					$found = $value[ $step ];
				}
			}

			return $found;
		}

		return $value;
	};
	$color = static function ( $value, string $fallback ): string {
		$value = trim( (string) $value );

		return preg_match( '/^(#[0-9a-fA-F]{3,8}|rgba?\([0-9.,\s%]+\)|var\(--[a-zA-Z0-9-]+\)|transparent)$/', $value ) ? $value : $fallback;
	};
	$number = static function ( $value, int $fallback, int $min, int $max ): int {
		return is_numeric( $value ) ? max( $min, min( $max, (int) round( (float) $value ) ) ) : $fallback;
	};

	$values = array();

	foreach ( array( 'desktop', 'tablet', 'mobile' ) as $device ) {
		$font              = (string) ( $raw( 'fontFamily', $device ) ?? 'inherit' );
		$align             = (string) $raw( 'alignment', $device );
		$values[ $device ] = array(
			'max_width'   => $number( $raw( 'maxWidth', $device ), 960, 200, 2400 ),
			'align'       => in_array( $align, array( 'left', 'center', 'right' ), true ) ? $align : 'center',
			'radius'      => $number( $raw( 'radius', $device ), 12, 0, 80 ),
			'line'        => $color( $raw( 'lineColor', $device ), '#ffffff' ),
			'line_width'  => $number( $raw( 'lineWidth', $device ), 3, 1, 12 ),
			'handle'      => $number( $raw( 'handleSize', $device ), 44, 24, 96 ),
			'handle_bg'   => $color( $raw( 'handleBgColor', $device ), '#ffffff' ),
			'handle_icon' => $color( $raw( 'handleIconColor', $device ), '#111827' ),
			'label_bg'    => $color( $raw( 'labelBgColor', $device ), 'rgba(17,24,39,0.72)' ),
			'label_text'  => $color( $raw( 'labelTextColor', $device ), '#ffffff' ),
			'label_size'  => $number( $raw( 'labelFontSize', $device ), 13, 9, 28 ),
			'font'        => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack( $font ) ?: 'inherit',
		);
	}

	$id      = wp_unique_id( $prefix . '-' );
	$s       = '#' . $id;
	$p       = $s . ' .' . $prefix . '__';
	$margins = array(
		'left'   => 'margin-left:0;margin-right:auto;',
		'center' => 'margin-left:auto;margin-right:auto;',
		'right'  => 'margin-left:auto;margin-right:0;',
	);

	$css  = $s . '{box-sizing:border-box;width:100%;}';
	$css .= $p . 'frame{position:relative;overflow:hidden;aspect-ratio:' . $ratio . ';user-select:none;-webkit-user-select:none;touch-action:' . ( $up ? 'pan-x' : 'pan-y' ) . ';cursor:' . ( $up ? 'row-resize' : 'col-resize' ) . ';background:#e5e7eb;}';
	$css .= $p . 'after,' . $p . 'before{position:absolute;inset:0;}';
	$css .= $p . 'before{clip-path:' . ( $up ? 'inset(0 0 calc(100% - var(--uplifters-site-builder-blocks-before-after-at)) 0)' : 'inset(0 calc(100% - var(--uplifters-site-builder-blocks-before-after-at)) 0 0)' ) . ';}';
	$css .= $p . 'image{display:block;width:100%;height:100%;max-width:none;margin:0;object-fit:cover;pointer-events:none;}';
	$css .= $p . 'label{position:absolute;z-index:2;padding:5px 10px;border-radius:999px;font-weight:600;line-height:1.2;pointer-events:none;}';
	$css .= $p . 'label.is-before{top:12px;left:12px;}';
	$css .= $p . 'label.is-after{' . ( $up ? 'bottom:12px;left:12px;' : 'top:12px;right:12px;' ) . '}';
	$css .= $p . 'divider{position:absolute;z-index:3;pointer-events:none;' . ( $up ? 'left:0;right:0;top:var(--uplifters-site-builder-blocks-before-after-at);' : 'top:0;bottom:0;left:var(--uplifters-site-builder-blocks-before-after-at);' ) . '}';
	$css .= $p . 'handle{position:absolute;top:50%;left:50%;display:flex;align-items:center;justify-content:center;border-radius:50%;box-shadow:0 4px 14px rgba(0,0,0,.25);transform:translate(-50%,-50%);transition:transform .15s ease;}';
	$css .= $p . 'handle svg{width:55%;height:55%;fill:currentColor;' . ( $up ? 'transform:rotate(90deg);' : '' ) . '}';
	$css .= $s . '.is-dragging .' . $prefix . '__handle{transform:translate(-50%,-50%) scale(1.08);}';
	$css .= $p . 'range{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;opacity:0;}';

	foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $device => $media ) {
		$v = $values[ $device ];

		$css .= $media;
		$css .= $s . '{max-width:' . $v['max_width'] . 'px;' . $margins[ $v['align'] ] . 'font-family:' . $v['font'] . ';}';
		$css .= $p . 'frame{border-radius:' . $v['radius'] . 'px;}';
		$css .= $p . 'label{background:' . $v['label_bg'] . ';color:' . $v['label_text'] . ';font-size:' . $v['label_size'] . 'px;}';
		$css .= $p . 'divider{background:' . $v['line'] . ';' . ( $up ? 'height:' . $v['line_width'] . 'px;margin-top:-' . ( $v['line_width'] / 2 ) . 'px;' : 'width:' . $v['line_width'] . 'px;margin-left:-' . ( $v['line_width'] / 2 ) . 'px;' ) . '}';
		$css .= $p . 'handle{width:' . $v['handle'] . 'px;height:' . $v['handle'] . 'px;background:' . $v['handle_bg'] . ';color:' . $v['handle_icon'] . ';}';
		$css .= $p . 'range:focus-visible~.' . $prefix . '__divider .' . $prefix . '__handle{outline:3px solid ' . $v['handle_icon'] . ';outline-offset:3px;}';
		$css .= '' !== $media ? '}' : '';
	}

	\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $css );

	$wrapper = get_block_wrapper_attributes(
		array(
			'id'                  => $id,
			'class'               => $prefix . ( $up ? ' is-up' : ' is-side' ),
			'style'               => '--uplifters-site-builder-blocks-before-after-at:' . $start . '%;',
			'data-wp-interactive' => 'uplifters-site-builder-blocks/before-after',
			'data-wp-init'        => 'callbacks.start',
		)
	);
	?>
	<div
		<?php
		// get_block_wrapper_attributes() already escapes every value with
		// esc_attr() before returning. wp_kses() with an empty allowlist
		// leaves that string unchanged and satisfies static analysis.
		echo wp_kses( $wrapper, array() );
		?>
	>
		<div class="<?php echo esc_attr( $prefix ); ?>__frame">
			<div class="<?php echo esc_attr( $prefix ); ?>__after">
				<?php echo '' !== $after['html'] ? $after['html'] : $scene( true ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image(), an escaped tag, or the plugin's own drawing. ?>
			</div>
			<div class="<?php echo esc_attr( $prefix ); ?>__before">
				<?php echo '' !== $before['html'] ? $before['html'] : $scene( false ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image(), an escaped tag, or the plugin's own drawing. ?>
			</div>
			<?php if ( $labels ) : ?>
				<span class="<?php echo esc_attr( $prefix ); ?>__label is-before"><?php echo esc_html( $before_label ); ?></span>
				<span class="<?php echo esc_attr( $prefix ); ?>__label is-after"><?php echo esc_html( $after_label ); ?></span>
			<?php endif; ?>
			<input
				class="<?php echo esc_attr( $prefix ); ?>__range"
				type="range"
				min="0"
				max="100"
				step="1"
				value="<?php echo esc_attr( (string) $start ); ?>"
				aria-orientation="<?php echo esc_attr( $up ? 'vertical' : 'horizontal' ); ?>"
				aria-label="<?php echo esc_attr( sprintf( /* translators: 1: "Before"; 2: "After". */ __( '%1$s and %2$s: how much of each to show', 'uplifters-site-builder-blocks' ), $before_label, $after_label ) ); ?>"
			>
			<div class="<?php echo esc_attr( $prefix ); ?>__divider" aria-hidden="true">
				<span class="<?php echo esc_attr( $prefix ); ?>__handle">
					<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" focusable="false"><path d="M9.5 6.5 4 12l5.5 5.5 1.4-1.4L6.8 12l4.1-4.1zm5 0-1.4 1.4 4.1 4.1-4.1 4.1 1.4 1.4L20 12z"/></svg>
				</span>
			</div>
		</div>
	</div>
	<?php
} )( (array) $attributes, $block );
