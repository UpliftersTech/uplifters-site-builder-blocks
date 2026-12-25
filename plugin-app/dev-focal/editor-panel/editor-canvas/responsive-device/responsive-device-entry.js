/**
 * Webpack entry for the shared responsive-device store.
 *
 * `@wordpress/scripts` gives every block its own webpack entry, and webpack
 * cannot share a module between entries — so importing the store directly
 * from 46 block bundles would put 46 private copies (and 46 sets of event
 * listeners) into the editor. Building it once here and publishing it on a
 * global means one store, one set of listeners, for the whole page.
 *
 * device-colors.js is in this bundle too: one color rule for every block, and
 * it must be there before the first block is shown.
 *
 * Blocks never import this file; they import
 * `responsive-device/responsive-device-register.js`, which reads the global.
 *
 * The matching PHP handle is registered by
 * `\UpliftersSiteBuilderBlocks\CanvasPanel\ResponsiveDeviceRegister`, which
 * also makes this script a dependency of every block's editor script so the
 * global exists before any block renders.
 */

import { getDevice, subscribe, normalizeDevice } from './responsive-device-store';
import './device-colors';

window.UpliftersSiteBuilderBlocksResponsiveDevice = {
	get: getDevice,
	subscribe,
	normalize: normalizeDevice,
};
