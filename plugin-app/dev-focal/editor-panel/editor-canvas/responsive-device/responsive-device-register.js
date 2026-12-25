/**
 * What each block's `edit.js` imports to learn the current preview device.
 *
 * A thin stand-in for the real store, which lives in its own bundle (see
 * `responsive-device-entry.js`). Importing this file costs a block bundle a
 * few hundred bytes instead of its own copy of the store and its listeners.
 *
 * The global is read inside the subscribe/snapshot callbacks rather than at
 * module scope, so this file does not care whether the shared bundle happened
 * to execute first. In practice `ResponsiveDeviceRegister` makes the shared
 * script a formal dependency of every block editor script, so it always has.
 */

import { useSyncExternalStore } from '@wordpress/element';

const DEFAULT_DEVICE = 'desktop';

const store = () => window.UpliftersSiteBuilderBlocksResponsiveDevice;

function subscribeToStore( onStoreChange ) {
	const api = store();

	return api ? api.subscribe( onStoreChange ) : () => {};
}

function getSnapshot() {
	const api = store();

	return api ? api.get() : DEFAULT_DEVICE;
}

/**
 * The current preview device, re-rendering the block when it changes.
 *
 * @return {string} 'desktop', 'tablet' or 'mobile'.
 */
export function useGlobalResponsiveDevice() {
	return useSyncExternalStore( subscribeToStore, getSnapshot, getSnapshot );
}

/**
 * The current preview device, read once, outside React.
 *
 * @return {string} 'desktop', 'tablet' or 'mobile'.
 */
export function getGlobalResponsiveDevice() {
	return getSnapshot();
}

/**
 * @param {*} raw Any candidate device value.
 * @return {?string} A valid device, or null.
 */
export function normalizeResponsiveDevice( raw ) {
	const api = store();

	if ( api ) {
		return api.normalize( raw );
	}

	const lower = typeof raw === 'string' ? raw.toLowerCase() : '';

	return [ 'desktop', 'tablet', 'mobile' ].includes( lower ) ? lower : null;
}
