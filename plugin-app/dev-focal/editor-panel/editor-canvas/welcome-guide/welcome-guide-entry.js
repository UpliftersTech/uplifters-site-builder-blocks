/**
 * Entry of build/welcome-guide/welcome-guide.js (webpack.config.js): the
 * Uplifters editor tour in the post and Site Editor (welcome-guide.js),
 * mounted once as a plugin. Enqueued by WelcomeGuideRegister.
 */
import { registerPlugin } from '@wordpress/plugins';

import './welcome-guide.scss';
import WelcomeGuide from './welcome-guide';

registerPlugin( 'uplifters-site-builder-blocks-welcome-guide', {
	render: WelcomeGuide,
} );
