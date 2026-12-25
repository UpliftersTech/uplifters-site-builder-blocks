/**
 * Entry of build/template-page/template-page.js (webpack.config.js),
 * enqueued in the Site Editor by TemplatePage (template-page.php).
 *
 * A page template (Page, Checkout, a theme's Pages and the like) holds
 * WordPress's Content block, which shows each page's own content. Opened on
 * its own, that block only says what it is for, so the template looks empty
 * and as if it cannot be edited. Here the template is shown with a real page
 * of its kind instead (a page, the checkout, the newest post), as the site
 * shows it: the Content block holds the page's content, which can be edited
 * there (the Site Editor saves it to that page with the template), and Title
 * its title. A notice says which page it is.
 */
import apiFetch from '@wordpress/api-fetch';
import {
	BlockContextProvider,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import { createHigherOrderComponent } from '@wordpress/compose';
import {
	createReduxStore,
	dispatch,
	register,
	select,
	subscribe,
	useSelect,
} from '@wordpress/data';
import { store as editorStore } from '@wordpress/editor';
import { useMemo } from '@wordpress/element';
import { addFilter } from '@wordpress/hooks';
import { __, sprintf } from '@wordpress/i18n';
import { store as noticesStore } from '@wordpress/notices';
import { addQueryArgs } from '@wordpress/url';

const ROUTE = '/uplifters-site-builder-blocks/v1/templates/page';
const NOTICE = 'uplifters-site-builder-blocks-template-page';

/** Each template's page, by theme//slug, as GET /templates/page answers. */
const store = createReduxStore( 'uplifters-site-builder-blocks/template-page', {
	reducer( state = {}, action ) {
		return 'SET' === action.type
			? { ...state, [ action.id ]: action.page }
			: state;
	},
	actions: {
		set: ( id, page ) => ( { type: 'SET', id, page } ),
	},
	selectors: {
		get: ( state, id ) => state[ id ] ?? null,
	},
} );

register( store );

/** The template the notice is about, as theme//slug. */
let open = '';

/**
 * @param {Object} page What GET /templates/page answered.
 */
function notify( page ) {
	if ( ! page.postId ) {
		return;
	}

	dispatch( noticesStore ).createInfoNotice(
		sprintf(
			/* translators: 1: the title of a page or post. */
			__(
				'The middle of this template shows "%1$s", as your site does. What you change there is saved to "%1$s".',
				'uplifters-site-builder-blocks'
			),
			page.title || __( '(no title)', 'uplifters-site-builder-blocks' )
		),
		{ id: NOTICE, isDismissible: true }
	);
}

/**
 * @param {string} id theme//slug.
 */
async function read( id ) {
	let page = select( store ).get( id );

	if ( ! page ) {
		try {
			page = await apiFetch( { path: addQueryArgs( ROUTE, { id } ) } );
		} catch {
			return;
		}

		dispatch( store ).set( id, page );
	}

	if ( id === open ) {
		notify( page );
	}
}

subscribe( () => {
	const editor = select( editorStore );
	const id =
		'wp_template' === editor.getCurrentPostType()
			? String( editor.getCurrentPostId() || '' )
			: '';

	if ( id === open ) {
		return;
	}

	open = id;
	dispatch( noticesStore ).removeNotice( NOTICE );

	if ( id ) {
		read( id );
	}
}, editorStore );

/**
 * A top-level block of the open template, given the template's page as its
 * context and its inner blocks', as WordPress gives a page's own when the
 * page is open with its template: the Content block shows the page's
 * content and Title its title. A Query Loop inside still gives each post
 * its own.
 *
 * @param {Object} props           The block's edit props.
 * @param {Object} props.BlockEdit The block's edit.
 */
function WithPage( { BlockEdit, ...props } ) {
	const page = useSelect( ( choose ) => {
		const editor = choose( editorStore );
		const found =
			'wp_template' === editor.getCurrentPostType()
				? choose( store ).get( String( editor.getCurrentPostId() ) )
				: null;

		return found?.postId ? found : null;
	}, [] );
	const topLevel = useSelect(
		( choose ) =>
			! choose( blockEditorStore ).getBlockRootClientId( props.clientId ),
		[ props.clientId ]
	);
	const context = useMemo(
		() =>
			page ? { postType: page.postType, postId: page.postId } : null,
		[ page ]
	);

	if ( ! context || ! topLevel ) {
		return <BlockEdit { ...props } />;
	}

	return (
		<BlockContextProvider value={ context }>
			<BlockEdit
				{ ...props }
				context={ { ...props.context, ...context } }
			/>
		</BlockContextProvider>
	);
}

addFilter(
	'editor.BlockEdit',
	'uplifters-site-builder-blocks/template-page',
	createHigherOrderComponent(
		( BlockEdit ) => ( props ) =>
			props.context?.postId ? (
				<BlockEdit { ...props } />
			) : (
				<WithPage BlockEdit={ BlockEdit } { ...props } />
			),
		'withTemplatePage'
	)
);
