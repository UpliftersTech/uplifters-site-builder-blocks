/**
 * Entry of build/blocks-frame-drag/blocks-frame-drag.js (webpack.config.js): the frame and
 * the move / delete tab every standalone Uplifters block gets in the editor
 * canvas (blocks-frame-drag.js), mounted once for the whole editor as a plugin, so
 * no block carries code of its own for it. Its stylesheet, built next to it,
 * is loaded into the canvas by BlocksFrameDragRegister.
 */
import { registerPlugin } from '@wordpress/plugins';

import './blocks-frame-drag.scss';
import BlocksFrameDrag from './blocks-frame-drag';

registerPlugin( 'uplifters-site-builder-blocks-blocks-frame-drag', {
	render: BlocksFrameDrag,
} );
