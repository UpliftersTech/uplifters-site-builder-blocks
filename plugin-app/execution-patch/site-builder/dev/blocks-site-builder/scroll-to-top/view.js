/**
 * Frontend module for the ScrollToTop block (Interactivity API).
 *
 * Toggles the button's visibility based on how far the visitor has scrolled
 * and sends the page back to the top when the button is clicked. Each
 * button joins the page's one list as the Interactivity API starts it
 * (data-wp-init); one scroll listener serves them all.
 */

import { getElement, store } from '@wordpress/interactivity';

const instances = [];
let ticking = false;
let listening = false;

function getScrollTop() {
	const doc = document.documentElement;
	const body = document.body;

	return window.pageYOffset || doc.scrollTop || ( body ? body.scrollTop : 0 ) || 0;
}

function update() {
	ticking = false;

	const scrollTop = getScrollTop();

	instances.forEach( function ( instance ) {
		const shouldHide =
			instance.hideAtStart && scrollTop < instance.showAfter;

		if ( instance.hidden === shouldHide ) {
			return;
		}

		instance.hidden = shouldHide;

		if ( shouldHide ) {
			instance.wrapper.classList.add( 'is-hidden' );
		} else {
			instance.wrapper.classList.remove( 'is-hidden' );
		}
	} );
}

function requestUpdate() {
	if ( ticking ) {
		return;
	}

	ticking = true;
	window.requestAnimationFrame( update );
}

function mount( wrapper ) {
	const button = wrapper.querySelector( '.uplifters-site-builder-blocks-scroll-to-top' );

	if ( ! button ) {
		return;
	}

	button.addEventListener( 'click', function () {
		window.scrollTo( {
			top: 0,
			behavior: 'smooth',
		} );
	} );

	const showAfter = parseInt(
		wrapper.getAttribute( 'data-show-after' ),
		10
	);

	instances.push( {
		wrapper,
		hideAtStart:
			'true' === wrapper.getAttribute( 'data-hide-at-start' ),
		showAfter: isNaN( showAfter ) ? 300 : showAfter,
		hidden: null,
	} );

	if ( ! listening ) {
		listening = true;
		window.addEventListener( 'scroll', requestUpdate, { passive: true } );
		window.addEventListener( 'resize', requestUpdate, { passive: true } );
		window.addEventListener( 'load', requestUpdate );
	}

	update();
}

store( 'uplifters-site-builder-blocks/scroll-to-top', {
	callbacks: {
		start() {
			mount( getElement().ref );
		},
	},
} );
