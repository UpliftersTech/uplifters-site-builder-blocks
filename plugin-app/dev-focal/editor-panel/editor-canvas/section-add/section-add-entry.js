/**
 * Entry of build/section-add/section-add.js (webpack.config.js), enqueued
 * in the post editor and the Site Editor by TemplatesSections
 * (templates-sections.php) when Templates → Sections' Add to… opens one of
 * them, with the design to add (window.upliftersSiteBuilderBlocksSectionAdd).
 *
 * The design goes in at the top or the bottom of what is open, selected and
 * ready to change: in a page or post, its content; in a template, its main
 * area, or between its header and footer when it has none. Nothing is saved
 * until the person saves. The address loses the design's name, and the
 * design is added once per Add to…, so reloading does not add it again.
 */
import { store as blockEditorStore } from '@wordpress/block-editor';
import { parse } from '@wordpress/blocks';
import { dispatch, select } from '@wordpress/data';
import { store as editorStore } from '@wordpress/editor';
import { __, sprintf } from '@wordpress/i18n';
import { store as noticesStore } from '@wordpress/notices';
import { removeQueryArgs } from '@wordpress/url';

const TEMPLATES = [ 'wp_template', 'wp_template_part' ];

/** How long to wait for the editor, and how often to look. */
const WAIT = 20000;
const EVERY = 250;

/** Blocks whose insides belong to something else: a part, a page. */
const OTHERS = [ 'core/template-part', 'core/post-content', 'core/block' ];

/**
 * The first block, inside the given ones, that passes the test. Parts and
 * the page's own content are not looked into.
 *
 * @param {Array}    blocks Blocks, with their inner blocks.
 * @param {Function} test   The test.
 * @return {Object|null} The block.
 */
function findBlock( blocks, test ) {
	for ( const block of blocks ) {
		if ( test( block ) ) {
			return block;
		}

		if ( ! OTHERS.includes( block.name ) ) {
			const found = findBlock( block.innerBlocks || [], test );

			if ( found ) {
				return found;
			}
		}
	}

	return null;
}

/**
 * Whether a block is the template's header or footer part.
 *
 * @param {Object} block Block.
 * @param {string} area  header or footer.
 * @return {boolean} Whether it is.
 */
function isPart( block, area ) {
	const { area: partArea, tagName, slug } = block.attributes || {};

	return (
		'core/template-part' === block.name &&
		( area === partArea ||
			area === tagName ||
			String( slug || '' ).includes( area ) )
	);
}

/**
 * Where the design goes in a template: inside its main area; else after its
 * header (top) or before its footer (bottom).
 *
 * @param {string} where top or bottom.
 * @return {{root: string, index: number}} The place.
 */
function templateSpot( where ) {
	const editor = select( blockEditorStore );
	const blocks = editor.getBlocks();
	const main = findBlock(
		blocks,
		( block ) =>
			'main' === block.attributes?.tagName &&
			! OTHERS.includes( block.name )
	);

	if ( main ) {
		return {
			root: main.clientId,
			index:
				'top' === where
					? 0
					: editor.getBlockOrder( main.clientId ).length,
		};
	}

	if ( 'top' === where ) {
		return {
			root: '',
			index:
				blocks.findIndex( ( block ) => isPart( block, 'header' ) ) + 1,
		};
	}

	const footer = blocks.findLastIndex( ( block ) =>
		isPart( block, 'footer' )
	);

	return { root: '', index: -1 === footer ? blocks.length : footer };
}

/**
 * The place for the design once the editor has what is open, or null while
 * it does not yet.
 *
 * @param {string} where top or bottom.
 * @return {{root: string, index: number}|null} The place.
 */
function spot( where ) {
	const editor = select( editorStore );

	if (
		! editor.__unstableIsEditorReady() ||
		! document.querySelector(
			'iframe[name="editor-canvas"], .editor-styles-wrapper'
		)
	) {
		return null;
	}

	const blockEditor = select( blockEditorStore );
	const own = editor.getEditorBlocks().length;

	if ( TEMPLATES.includes( editor.getCurrentPostType() ) ) {
		return own && own === blockEditor.getBlockOrder().length
			? templateSpot( where )
			: null;
	}

	// Shown in its template, the page's content is inside the Content block.
	const [ content ] =
		'post-only' === editor.getRenderingMode()
			? []
			: blockEditor.getBlocksByName( 'core/post-content' );

	if ( 'post-only' !== editor.getRenderingMode() && ! content ) {
		return null;
	}

	const root = content || '';
	const order = blockEditor.getBlockOrder( root );

	if ( own !== order.length ) {
		return null;
	}

	return { root, index: 'top' === where ? 0 : order.length };
}

/**
 * @param {Object} data From PHP: title, content, where, at, args.
 */
function add( data ) {
	const done = `uplifters-site-builder-blocks-added-${ data.at }`;

	window.history.replaceState(
		window.history.state,
		'',
		removeQueryArgs( window.location.href, ...data.args )
	);

	try {
		if ( data.at && window.sessionStorage.getItem( done ) ) {
			return;
		}
	} catch {
		// Without storage, the address alone keeps it from coming twice.
	}

	const started = Date.now();
	let ready = 0;

	const look = () => {
		const place = spot( data.where );

		// Twice in a row, so the editor has settled.
		ready = place ? ready + 1 : 0;

		if ( 2 > ready ) {
			if ( Date.now() - started < WAIT ) {
				window.setTimeout( look, EVERY );
			} else {
				dispatch( noticesStore ).createWarningNotice(
					__(
						'The section could not be added here. Find it in the inserter, under Patterns.',
						'uplifters-site-builder-blocks'
					),
					{ id: 'uplifters-site-builder-blocks-section-add' }
				);
			}

			return;
		}

		const blocks = parse( data.content );

		if ( ! blocks.length ) {
			return;
		}

		dispatch( blockEditorStore ).insertBlocks(
			blocks,
			place.index,
			place.root || undefined,
			true
		);

		try {
			window.sessionStorage.setItem( done, '1' );
		} catch {
			// Nothing to keep it in.
		}

		dispatch( noticesStore ).createSuccessNotice(
			data.title
				? sprintf(
						/* translators: %s: a section's name. */
						__(
							'"%s" added. Change it as you like, then save.',
							'uplifters-site-builder-blocks'
						),
						data.title
					)
				: __(
						'Section added. Change it as you like, then save.',
						'uplifters-site-builder-blocks'
					),
			{
				type: 'snackbar',
				id: 'uplifters-site-builder-blocks-section-add',
			}
		);
	};

	look();
}

const data = window.upliftersSiteBuilderBlocksSectionAdd;

if ( data?.content ) {
	add( data );
}
