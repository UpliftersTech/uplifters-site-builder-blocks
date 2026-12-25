/**
 * Frontend module for the Announcement Bar block (Interactivity API): runs
 * for each bar as the Interactivity API starts it (data-wp-init).
 *
 * Shows the close button (it is hidden in the markup, so without JavaScript
 * there is no button that does nothing), hides a bar the visitor already
 * dismissed, and remembers a new dismissal: in localStorage with an expiry,
 * or in sessionStorage when the bar is set to come back next session.
 *
 * It also checks the scheduled end (data-end, a Unix timestamp) in the
 * browser, so a page cached before the end still hides the bar on time,
 * including while the page stays open.
 *
 * Storage can be unavailable (private windows, blocked site data), so every
 * access is guarded; the bar then simply shows again next time.
 */

import { getElement, store } from '@wordpress/interactivity';

const DAY_MS = 86400000;

// setTimeout runs at once for delays above this (about 24.8 days).
const MAX_TIMEOUT = 2147483647;

function isDismissed( key ) {
	try {
		if ( '1' === window.sessionStorage.getItem( key ) ) {
			return true;
		}
	} catch {}

	try {
		const raw = window.localStorage.getItem( key );

		if ( ! raw ) {
			return false;
		}

		const stored = JSON.parse( raw );

		if ( stored && typeof stored.expires === 'number' && stored.expires > Date.now() ) {
			return true;
		}

		// Expired, or not ours to read: clear it.
		window.localStorage.removeItem( key );
	} catch {}

	return false;
}

function remember( key, days ) {
	try {
		if ( days > 0 ) {
			window.localStorage.setItem(
				key,
				JSON.stringify( { expires: Date.now() + days * DAY_MS } )
			);
		} else {
			window.sessionStorage.setItem( key, '1' );
		}
	} catch {}
}

// Slides the bar away.
function close( bar ) {
	bar.classList.add( 'is-closing' );

	window.setTimeout( function () {
		bar.hidden = true;
		bar.classList.remove( 'is-closing' );
	}, 260 );
}

// Hides a bar whose end has passed, and schedules the end of one that
// ends while the page is open. True when the bar is already over.
function watchEnd( bar ) {
	const end = parseInt( bar.getAttribute( 'data-end' ), 10 );

	if ( isNaN( end ) || end <= 0 ) {
		return false;
	}

	const left = end * 1000 - Date.now();

	if ( left <= 0 ) {
		bar.hidden = true;
		return true;
	}

	if ( left < MAX_TIMEOUT ) {
		window.setTimeout( function () {
			close( bar );
		}, left );
	}

	return false;
}

function mount( bar ) {
	if ( watchEnd( bar ) ) {
		return;
	}

	const key = bar.getAttribute( 'data-dismiss-key' );

	if ( ! key ) {
		return;
	}

	if ( isDismissed( key ) ) {
		bar.hidden = true;
		return;
	}

	const button = bar.querySelector(
		'.uplifters-site-builder-blocks-announcement-bar__dismiss'
	);

	if ( ! button ) {
		return;
	}

	let days = parseInt( bar.getAttribute( 'data-dismiss-days' ), 10 );

	if ( isNaN( days ) || days < 0 ) {
		days = 0;
	}

	button.hidden = false;

	button.addEventListener( 'click', function () {
		remember( key, days );
		close( bar );
	} );
}

store( 'uplifters-site-builder-blocks/announcement-bar', {
	callbacks: {
		start() {
			mount( getElement().ref );
		},
	},
} );
