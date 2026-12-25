/**
 * Front end ticking for the Countdown with Message block, as an Interactivity
 * API module: each countdown starts as the Interactivity API starts it
 * (data-wp-init).
 */

import { getElement, store } from '@wordpress/interactivity';

function padValue( value ) {
	return String( value ).padStart( 2, '0' );
}

function getRemaining( target ) {
	const difference = target - Date.now();

	if ( difference <= 0 ) {
		return {
			expired: true,
			days: 0,
			hours: 0,
			minutes: 0,
			seconds: 0,
		};
	}

	const totalSeconds = Math.floor( difference / 1000 );

	return {
		expired: false,
		days: Math.floor( totalSeconds / 86400 ),
		hours: Math.floor( ( totalSeconds % 86400 ) / 3600 ),
		minutes: Math.floor( ( totalSeconds % 3600 ) / 60 ),
		seconds: totalSeconds % 60,
	};
}

function paint( element, remaining ) {
	const units = element.querySelectorAll(
		'[data-countdown-with-msg-unit]'
	);

	let index;
	let unit;
	let key;
	let number;

	for ( index = 0; index < units.length; index++ ) {
		unit = units[ index ];
		key = unit.getAttribute( 'data-countdown-with-msg-unit' );
		number = unit.querySelector(
			'.uplifters-site-builder-blocks-countdown-with-msg__number'
		);

		if ( number && remaining[ key ] !== undefined ) {
			number.textContent = padValue( remaining[ key ] );
		}
	}
}

function expire( element ) {
	const behaviour =
		element.getAttribute( 'data-expired-behaviour' ) ||
		'message';

	if ( 'zeros' === behaviour ) {
		return;
	}

	if ( 'hide' === behaviour ) {
		element.setAttribute( 'hidden', 'hidden' );
		return;
	}

	const units = element.querySelector(
		'.uplifters-site-builder-blocks-countdown-with-msg__units'
	);

	const message = element.querySelector(
		'.uplifters-site-builder-blocks-countdown-with-msg__expired'
	);

	if ( units ) {
		units.setAttribute( 'hidden', 'hidden' );
	}

	if ( message ) {
		message.removeAttribute( 'hidden' );
	}
}

function start( element ) {
	if ( element.dataset.countdownReady ) {
		return;
	}

	element.dataset.countdownReady = 'true';

	/**
	 * The stored value is a wall clock time with no zone,
	 * so parsing it here reads it on the local clock of
	 * whoever is looking at the page.
	 */
	const target = Date.parse(
		element.getAttribute( 'data-target' ) || ''
	);

	if ( isNaN( target ) ) {
		return;
	}

	const tick = function () {
		const remaining = getRemaining( target );

		paint( element, remaining );

		if ( remaining.expired ) {
			expire( element );

			if ( element.countdownTimer ) {
				window.clearInterval(
					element.countdownTimer
				);

				element.countdownTimer = null;
			}
		}
	};

	tick();

	element.countdownTimer = window.setInterval( tick, 1000 );
}

// The Interactivity API starts each countdown on the page, those added to
// it later included, so there is no page-wide watcher.
store( 'uplifters-site-builder-blocks/countdown-with-msg', {
	callbacks: {
		start() {
			start( getElement().ref );
		},
	},
} );
