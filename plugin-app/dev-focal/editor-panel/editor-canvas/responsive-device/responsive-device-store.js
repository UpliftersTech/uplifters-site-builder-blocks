/**
 * The plugin's single source of truth for "which device is being previewed".
 *
 * Every block's edit.js needs this to pick the right slice out of a responsive
 * attribute ({ desktop, tablet, mobile }).
 *
 * This module is plain (non-React) on purpose so it can live in one shared
 * bundle and be published on a global. Blocks consume it through
 * `responsive-device-register.js`, which wraps it in useSyncExternalStore.
 */

const STORE_KEY = 'upliftersSiteBuilderBlocksResponsiveDevice';
const EVENT_KEY = 'uplifters-site-builder-blocks-responsive-device-change';
const DEVICES = [ 'desktop', 'tablet', 'mobile' ];
const DEFAULT_DEVICE = 'desktop';

/**
 * @param {*} raw Any candidate device value.
 * @return {?string} One of DEVICES, or null when unrecognised.
 */
export function normalizeDevice( raw ) {
	if ( ! raw || typeof raw !== 'string' ) {
		return null;
	}

	const lower = raw.toLowerCase();

	return DEVICES.includes( lower ) ? lower : null;
}

/**
 * The Uplifters floating toolbar's own choice. This is what
 * plugin-app/src-pivot/editor-panel/editor-canvas/responsive-toolbar/responsive-controller.js
 * writes, and it wins: it is the switch the user actually clicked.
 *
 * Reading localStorage can throw when site data is blocked, so it is guarded.
 */
function fromToolbar() {
	try {
		return normalizeDevice( window.localStorage.getItem( STORE_KEY ) );
	} catch {
		return null;
	}
}

/**
 * WordPress's own preview device, used when the toolbar has no stored choice
 * so that the native preview dropdown still drives the blocks.
 */
function fromEditor() {
	const data = window.wp && window.wp.data;

	if ( ! data ) {
		return null;
	}

	const editor = data.select( 'core/editor' );

	return editor && editor.getDeviceType
		? normalizeDevice( editor.getDeviceType() )
		: null;
}

function read() {
	return fromToolbar() || fromEditor() || DEFAULT_DEVICE;
}

let current = read();
let started = false;
let scheduled = false;
const listeners = new Set();

/*
 * Coalesced into one animation frame: wp.data.subscribe fires on every editor
 * state change, and without this a burst of unrelated store updates would each
 * re-read and re-notify.
 */
function notify() {
	if ( scheduled ) {
		return;
	}

	scheduled = true;

	window.requestAnimationFrame( () => {
		scheduled = false;

		const next = read();

		if ( next === current ) {
			return;
		}

		current = next;
		listeners.forEach( ( listener ) => listener() );
	} );
}

function start() {
	if ( started ) {
		return;
	}

	started = true;

	// The toolbar writes localStorage and then dispatches this.
	window.addEventListener( EVENT_KEY, notify );
	// Another tab changing the stored device.
	window.addEventListener( 'storage', notify );

	if ( window.wp && window.wp.data ) {
		window.wp.data.subscribe( notify );
	}
}

/** @return {string} The current device: 'desktop', 'tablet' or 'mobile'. */
export function getDevice() {
	return current;
}

/**
 * @param {Function} listener Called when the device changes.
 * @return {Function} Unsubscribe.
 */
export function subscribe( listener ) {
	start();
	listeners.add( listener );

	return () => {
		listeners.delete( listener );
	};
}
