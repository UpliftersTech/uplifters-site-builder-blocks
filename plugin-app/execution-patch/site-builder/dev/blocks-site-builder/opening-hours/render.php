<?php
/**
 * Server-side render callback for the Opening Hours block.
 *
 * The week, starting on the day Settings → General says, with days of the
 * same hours joined ("Monday – Friday"), today marked, and a line saying
 * whether the place is open now and until when, or when it opens next. A
 * day whose closing time is not after its opening time runs past midnight
 * (18:00 – 02:00); one that opens and closes at the same time is open all
 * day.
 *
 * "Now" is in the site's time zone (Settings → General), wherever the
 * visitor is. This file works it out for the page as sent; view.js works it
 * out again in the browser and every minute after, so a page kept in a
 * cache never shows yesterday.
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
	global $wp_locale;

	$prefix   = 'uplifters-site-builder-blocks-opening-hours';
	$defaults = array(
		array( '09:00', '18:00', false ),
		array( '09:00', '18:00', false ),
		array( '09:00', '18:00', false ),
		array( '09:00', '18:00', false ),
		array( '09:00', '18:00', false ),
		array( '10:00', '16:00', false ),
		array( '10:00', '16:00', true ),
	);
	$stored   = is_array( $attributes['days'] ?? null ) ? array_values( $attributes['days'] ) : array();
	$clock    = static fn( $value, string $fallback ): string => is_string( $value ) && preg_match( '/^([01]\d|2[0-3]):[0-5]\d$/', $value ) ? $value : $fallback;
	$minutes  = static fn( string $time ): int => (int) substr( $time, 0, 2 ) * 60 + (int) substr( $time, 3, 2 );

	// The days, Monday first: 0 is Monday, 6 is Sunday.
	$days = array();

	for ( $index = 0; $index < 7; $index++ ) {
		$day            = is_array( $stored[ $index ] ?? null ) ? $stored[ $index ] : array();
		$days[ $index ] = array(
			'open'   => $minutes( $clock( $day['open'] ?? '', $defaults[ $index ][0] ) ),
			'close'  => $minutes( $clock( $day['close'] ?? '', $defaults[ $index ][1] ) ),
			'closed' => isset( $day['closed'] ) ? (bool) $day['closed'] : $defaults[ $index ][2],
		);
	}

	$text = static function ( string $name, string $fallback ) use ( $attributes ): string {
		$value = trim( (string) ( $attributes[ $name ] ?? '' ) );

		return '' !== $value ? $value : $fallback;
	};

	$open_now   = $text( 'openNowText', __( 'Open now', 'uplifters-site-builder-blocks' ) );
	$closed_now = $text( 'closedNowText', __( 'Closed now', 'uplifters-site-builder-blocks' ) );
	$closed     = $text( 'closedText', __( 'Closed', 'uplifters-site-builder-blocks' ) );
	$note       = trim( (string) ( $attributes['note'] ?? '' ) );
	$group      = ! isset( $attributes['groupDays'] ) || (bool) $attributes['groupDays'];
	$status     = ! isset( $attributes['showStatus'] ) || (bool) $attributes['showStatus'];
	$mark_today = ! isset( $attributes['highlightToday'] ) || (bool) $attributes['highlightToday'];
	$texts      = array(
		/* translators: %s: a closing time, e.g. "6:00 pm". */
		'until'         => __( 'until %s', 'uplifters-site-builder-blocks' ),
		/* translators: %s: an opening time, e.g. "9:00 am". */
		'opensToday'    => __( 'opens at %s', 'uplifters-site-builder-blocks' ),
		/* translators: %s: an opening time, e.g. "9:00 am". */
		'opensTomorrow' => __( 'opens tomorrow at %s', 'uplifters-site-builder-blocks' ),
		/* translators: 1: a day, e.g. "Monday"; 2: an opening time, e.g. "9:00 am". */
		'opensDay'      => __( 'opens %1$s at %2$s', 'uplifters-site-builder-blocks' ),
	);

	switch ( (string) ( $attributes['timeFormat'] ?? 'site' ) ) {
		case '24':
			$format = 'H:i';
			break;
		case '12':
			$format = 'g:i a';
			break;
		default:
			$format = (string) get_option( 'time_format', 'g:i a' );
	}

	$time_label = static fn( int $minute ): string => wp_date( $format, ( $minute % 1440 ) * 60, new DateTimeZone( 'UTC' ) );
	$names      = array();
	$labels     = array();

	for ( $index = 0; $index < 7; $index++ ) {
		// WordPress names weekdays from Sunday, 0.
		$names[ $index ]  = $wp_locale instanceof WP_Locale ? $wp_locale->get_weekday( ( $index + 1 ) % 7 ) : gmdate( 'l', strtotime( 'Monday +' . $index . ' days' ) );
		$labels[ $index ] = array( $time_label( $days[ $index ]['open'] ), $time_label( $days[ $index ]['close'] ) );
	}

	$hours_of = static function ( int $index ) use ( $days, $labels, $closed ): string {
		if ( $days[ $index ]['closed'] ) {
			return $closed;
		}

		if ( $days[ $index ]['open'] === $days[ $index ]['close'] ) {
			return __( 'Open 24 hours', 'uplifters-site-builder-blocks' );
		}

		/* translators: 1: opening time; 2: closing time. */
		return sprintf( __( '%1$s – %2$s', 'uplifters-site-builder-blocks' ), $labels[ $index ][0], $labels[ $index ][1] );
	};

	// The rows, from the first day of the week, days of the same hours joined.
	$start = ( (int) get_option( 'start_of_week', 1 ) + 6 ) % 7;
	$rows  = array();

	for ( $step = 0; $step < 7; $step++ ) {
		$index = ( $start + $step ) % 7;
		$hours = $hours_of( $index );
		$last  = count( $rows ) - 1;

		if ( $group && $last >= 0 && $rows[ $last ]['hours'] === $hours ) {
			$rows[ $last ]['days'][] = $index;
			continue;
		}

		$rows[] = array(
			'days'   => array( $index ),
			'hours'  => $hours,
			'closed' => $days[ $index ]['closed'],
		);
	}

	// Now, in the site's time zone.
	$now    = new DateTimeImmutable( 'now', wp_timezone() );
	$today  = (int) $now->format( 'N' ) - 1;
	$minute = (int) $now->format( 'G' ) * 60 + (int) $now->format( 'i' );

	$span = static function ( int $index ) use ( $days ): ?array {
		if ( $days[ $index ]['closed'] ) {
			return null;
		}

		$open  = $days[ $index ]['open'];
		$close = $days[ $index ]['close'];

		return array( $open, $close <= $open ? $close + 1440 : $close );
	};

	$state     = array( 'open' => false );
	$this_day  = $span( $today );
	$yesterday = $span( ( $today + 6 ) % 7 );

	if ( null !== $this_day && $minute >= $this_day[0] && $minute < $this_day[1] ) {
		$state = array(
			'open'  => true,
			'until' => $labels[ $today ][1],
		);
	} elseif ( null !== $yesterday && $yesterday[1] > 1440 && $minute < $yesterday[1] - 1440 ) {
		$state = array(
			'open'  => true,
			'until' => $labels[ ( $today + 6 ) % 7 ][1],
		);
	} elseif ( null !== $this_day && $minute < $this_day[0] ) {
		$state['next'] = sprintf( $texts['opensToday'], $labels[ $today ][0] );
	} else {
		for ( $ahead = 1; $ahead <= 7; $ahead++ ) {
			$index = ( $today + $ahead ) % 7;

			if ( null !== $span( $index ) ) {
				$state['next'] = 1 === $ahead ? sprintf( $texts['opensTomorrow'], $labels[ $index ][0] ) : sprintf( $texts['opensDay'], $names[ $index ], $labels[ $index ][0] );
				break;
			}
		}
	}

	$next = $state['open'] ? sprintf( $texts['until'], $state['until'] ) : ( $state['next'] ?? '' );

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
			'max_width'   => $number( $raw( 'maxWidth', $device ), 560, 200, 1600 ),
			'align'       => in_array( $align, array( 'left', 'center', 'right' ), true ) ? $align : 'left',
			'padding'     => $number( $raw( 'rowPadding', $device ), 10, 0, 32 ),
			'radius'      => $number( $raw( 'radius', $device ), 8, 0, 32 ),
			'text'        => $color( $raw( 'textColor', $device ), '#111827' ),
			'muted'       => $color( $raw( 'mutedColor', $device ), '#6b7280' ),
			'divider'     => $color( $raw( 'dividerColor', $device ), '#e5e7eb' ),
			'today_bg'    => $color( $raw( 'todayBgColor', $device ), '#eff6ff' ),
			'today_text'  => $color( $raw( 'todayTextColor', $device ), '#1d4ed8' ),
			'open'        => $color( $raw( 'openColor', $device ), '#16a34a' ),
			'closed'      => $color( $raw( 'closedColor', $device ), '#dc2626' ),
			'font'        => \UpliftersSiteBuilderBlocks\InspectorPanel\FontsRegister::get_css_stack( $font ) ?: 'inherit',
			'font_size'   => $number( $raw( 'fontSize', $device ), 16, 10, 32 ),
			'status_size' => $number( $raw( 'statusFontSize', $device ), 15, 10, 32 ),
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

	$css  = $s . '{box-sizing:border-box;width:100%;line-height:1.4;}';
	$css .= $p . 'status{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;margin:0 0 10px;}';
	$css .= $p . 'dot{position:relative;flex:none;width:10px;height:10px;border-radius:50%;background:currentColor;}';
	$css .= $s . '.is-open ' . '.' . $prefix . '__dot::after{content:"";position:absolute;inset:0;border-radius:50%;background:currentColor;animation:' . $prefix . '-pulse 1.8s ease-out infinite;}';
	$css .= '@keyframes ' . $prefix . '-pulse{from{transform:scale(1);opacity:.6;}to{transform:scale(2.6);opacity:0;}}';
	$css .= $p . 'state{font-weight:700;}';
	$css .= $p . 'next:empty{display:none;}';
	$css .= $p . 'list{list-style:none;margin:0;padding:0;}';
	$css .= $p . 'row{display:flex;justify-content:space-between;align-items:baseline;gap:16px;margin:0;border-bottom:1px solid transparent;transition:background-color .2s ease;}';
	$css .= $p . 'row:last-child{border-bottom:0;}';
	$css .= $p . 'hours{text-align:right;font-variant-numeric:tabular-nums;}';
	$css .= $p . 'row.is-today{font-weight:700;border-bottom-color:transparent;}';
	$css .= $p . 'note{margin:10px 0 0;font-size:.875em;}';

	foreach ( array( 'desktop' => '', 'tablet' => '@media(max-width:1024px){', 'mobile' => '@media(max-width:767px){' ) as $device => $media ) {
		$v = $values[ $device ];

		$css .= $media;
		$css .= $s . '{max-width:' . $v['max_width'] . 'px;' . $margins[ $v['align'] ] . 'font-family:' . $v['font'] . ';font-size:' . $v['font_size'] . 'px;color:' . $v['text'] . ';}';
		$css .= $p . 'status{font-size:' . $v['status_size'] . 'px;}';
		$css .= $s . '.is-open .' . $prefix . '__status{color:' . $v['open'] . ';}';
		$css .= $s . '.is-closed .' . $prefix . '__status{color:' . $v['closed'] . ';}';
		$css .= $p . 'next{color:' . $v['muted'] . ';}';
		$css .= $p . 'row{padding:' . $v['padding'] . 'px 12px;border-bottom-color:' . $v['divider'] . ';border-radius:' . $v['radius'] . 'px;}';
		$css .= $p . 'row.is-closed .' . $prefix . '__hours{color:' . $v['muted'] . ';}';
		$css .= $p . 'row.is-today{background-color:' . $v['today_bg'] . ';color:' . $v['today_text'] . ';}';
		$css .= $p . 'row.is-today .' . $prefix . '__hours{color:inherit;}';
		$css .= $p . 'note{color:' . $v['muted'] . ';}';
		$css .= '' !== $media ? '}' : '';
	}

	\UpliftersSiteBuilderBlocks\BlocksRoute\BlocksDynamicStyleGenerator::enqueue( $block, $css );

	// The site's time zone, for view.js: a named one when Settings → General
	// has one, else the offset from UTC as it is now.
	$zone   = wp_timezone_string();
	$offset = (int) round( wp_timezone()->getOffset( new DateTime( 'now', new DateTimeZone( 'UTC' ) ) ) / 60 );

	$wrapper = get_block_wrapper_attributes(
		array(
			'id'                  => $id,
			'class'               => $prefix . ( $status ? ( $state['open'] ? ' is-open' : ' is-closed' ) : '' ),
			'data-schedule'       => wp_json_encode(
				array(
					'days'   => array_map( static fn( array $day ): array => array( $day['open'], $day['close'], $day['closed'] ), $days ),
					'labels' => $labels,
					'names'  => $names,
					'zone'   => str_contains( $zone, '/' ) || 'UTC' === $zone ? $zone : '',
					'offset' => $offset,
					'texts'  => $texts,
					'open'   => $open_now,
					'closed' => $closed_now,
					'today'  => $mark_today,
					'status' => $status,
				)
			),
			'data-wp-interactive' => 'uplifters-site-builder-blocks/opening-hours',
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
		<?php if ( $status ) : ?>
			<p class="<?php echo esc_attr( $prefix ); ?>__status">
				<span class="<?php echo esc_attr( $prefix ); ?>__dot" aria-hidden="true"></span>
				<span class="<?php echo esc_attr( $prefix ); ?>__state"><?php echo esc_html( $state['open'] ? $open_now : $closed_now ); ?></span>
				<span class="<?php echo esc_attr( $prefix ); ?>__next"><?php echo esc_html( $next ); ?></span>
			</p>
		<?php endif; ?>
		<ul class="<?php echo esc_attr( $prefix ); ?>__list">
			<?php foreach ( $rows as $row ) : ?>
				<?php
				$first   = $row['days'][0];
				$final   = end( $row['days'] );
				$classes = $prefix . '__row' . ( $row['closed'] ? ' is-closed' : '' ) . ( $mark_today && in_array( $today, $row['days'], true ) ? ' is-today' : '' );
				/* translators: 1: first day, e.g. "Monday"; 2: last day, e.g. "Friday". */
				$label = $first === $final ? $names[ $first ] : sprintf( __( '%1$s – %2$s', 'uplifters-site-builder-blocks' ), $names[ $first ], $names[ $final ] );
				?>
				<li class="<?php echo esc_attr( $classes ); ?>" data-days="<?php echo esc_attr( implode( ',', $row['days'] ) ); ?>">
					<span class="<?php echo esc_attr( $prefix ); ?>__day"><?php echo esc_html( $label ); ?></span>
					<span class="<?php echo esc_attr( $prefix ); ?>__hours"><?php echo esc_html( $row['hours'] ); ?></span>
				</li>
			<?php endforeach; ?>
		</ul>
		<?php if ( '' !== $note ) : ?>
			<p class="<?php echo esc_attr( $prefix ); ?>__note"><?php echo esc_html( $note ); ?></p>
		<?php endif; ?>
	</div>
	<?php
} )( (array) $attributes, $block );
