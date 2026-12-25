import { store as blockEditorStore } from '@wordpress/block-editor';
import { store as coreStore } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { store as editorStore } from '@wordpress/editor';

/** What the editor opens that is not a post of its own. */
const DESIGNS = [ 'wp_template', 'wp_template_part', 'wp_block', 'wp_navigation' ];

/**
 * The post whose title or featured image a block shows, for Post Title and
 * Post Featured Image.
 *
 * In a post's own content they only style the title and the image that the
 * theme prints: `printed` is false, and the post is the one being edited.
 * Anywhere else they print them: in a Query Loop those of each of its posts, in
 * a template those of the post being viewed. A template opened by itself has no
 * post, so `id` is 0 there.
 *
 * PostOwnContent (post-own-content.php) decides the same on the site.
 *
 * @param {string} clientId The block.
 * @param {Object} context  Its context: postId, postType and queryId.
 * @return {{printed: boolean, inLoop: boolean, id: number, title: string, link: string, mediaId: number, meta: Object}} What to show.
 */
export function useShownPost( clientId, context ) {
	const { postId, postType, queryId } = context || {};

	return useSelect(
		( select ) => {
			const editor = select( editorStore );
			const inLoop = Number.isFinite( queryId );
			const openType = editor.getCurrentPostType();
			const isPostOpen = !! editor.getCurrentPostId() && ! DESIGNS.includes( openType );
			const inContent =
				isPostOpen &&
				( 'post-only' === editor.getRenderingMode() ||
					select( blockEditorStore ).getBlockParentsByBlockName( clientId, 'core/post-content' ).length > 0 );

			let id = isPostOpen ? Number( editor.getCurrentPostId() ) : 0;
			let type = openType;

			if ( inLoop ) {
				id = Number( postId ) || 0;
				type = postType || 'post';
			}

			const post = ( id && select( coreStore ).getEditedEntityRecord( 'postType', type, id ) ) || {};

			return {
				printed: inLoop || ! inContent,
				inLoop,
				id,
				title: 'string' === typeof post.title ? post.title : '',
				link: post.link || '',
				mediaId: Number( post.featured_media ) || 0,
				meta: post.meta,
			};
		},
		[ clientId, postId, postType, queryId ]
	);
}
