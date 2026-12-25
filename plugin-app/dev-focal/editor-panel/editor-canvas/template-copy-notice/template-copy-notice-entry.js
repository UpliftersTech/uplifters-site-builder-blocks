/**
 * Entry of build/template-copy-notice/template-copy-notice.js
 * (webpack.config.js), enqueued in the Site Editor by TemplateCopies
 * (template-copies.php).
 *
 * When a template or template part is open, a notice at the top of the
 * editor says what people otherwise cannot see:
 *
 * - A newer design is available: this is their own saved version, which an
 *   update does not change. See the new design, Use the new design (their
 *   version is kept, and Bring back my version shows next) or Keep mine.
 * - The site does not show what they are editing: one of the plugin's
 *   templates switched off, a theme's template that one of the plugin's
 *   takes the place of, or a header or footer whose templates are all off.
 *   Each with the way to what does show.
 *
 * The dashboard's cards say the same (your-copy.js).
 */
import apiFetch from '@wordpress/api-fetch';
import { dispatch, select, subscribe } from '@wordpress/data';
import { store as editorStore } from '@wordpress/editor';
import { __, sprintf } from '@wordpress/i18n';
import { store as noticesStore } from '@wordpress/notices';
import { addQueryArgs } from '@wordpress/url';

const ROUTE = '/uplifters-site-builder-blocks/v1/templates/copy';
const COPY_NOTICE = 'uplifters-site-builder-blocks-template-copy';
const USE_NOTICE = 'uplifters-site-builder-blocks-template-use';

/** Session key: the template whose original was just put back, as type|slug. */
const SWITCHED = 'uplifters-site-builder-blocks-template-switched';

const TYPES = [ 'wp_template', 'wp_template_part' ];

/** The template or part the notices are about, as type|id. */
let open = '';

const notices = () => dispatch( noticesStore );

function clear() {
	notices().removeNotice( COPY_NOTICE );
	notices().removeNotice( USE_NOTICE );
}

/**
 * Changes the saved copy, then loads the editor again for what shows now.
 *
 * @param {Object} copy   The copy's state.
 * @param {string} action original, bring-back or keep.
 */
async function change( copy, action ) {
	try {
		await apiFetch( {
			path: ROUTE,
			method: 'POST',
			data: { type: copy.type, slug: copy.slug, action },
		} );
	} catch ( error ) {
		notices().createErrorNotice(
			error?.message ||
				__(
					'Something went wrong. Please try again.',
					'uplifters-site-builder-blocks'
				),
			{ type: 'snackbar' }
		);

		return;
	}

	if ( 'keep' === action ) {
		notices().removeNotice( COPY_NOTICE );
		notices().createSuccessNotice(
			__( 'Kept your version.', 'uplifters-site-builder-blocks' ),
			{ type: 'snackbar' }
		);

		return;
	}

	if ( 'original' === action ) {
		window.sessionStorage.setItem(
			SWITCHED,
			`${ copy.type }|${ copy.slug }`
		);
	}

	window.location.reload();
}

/**
 * @param {Object} copy  The copy's state.
 * @param {string} title The template's or part's name.
 */
function showCopy( copy, title ) {
	const switched =
		window.sessionStorage.getItem( SWITCHED ) ===
		`${ copy.type }|${ copy.slug }`;

	if ( copy.own && copy.newer ) {
		const actions = [];

		if ( copy.originalUrl ) {
			actions.push( {
				label: __(
					'See the new design',
					'uplifters-site-builder-blocks'
				),
				onClick: () =>
					window.open( copy.originalUrl, '_blank', 'noopener' ),
			} );
		}

		actions.push(
			{
				label: __(
					'Use the new design',
					'uplifters-site-builder-blocks'
				),
				variant: 'primary',
				onClick: () => {
					const question = copy.days
						? sprintf(
								/* translators: 1: a template's or part's name, 2: a number of days. */
								__(
									'Show the new "%1$s" instead of your version? Your version is kept for %2$d days, and you can bring it back. Changes not saved yet are lost.',
									'uplifters-site-builder-blocks'
								),
								title,
								copy.days
							)
						: sprintf(
								/* translators: %s: a template's or part's name. */
								__(
									'Show the new "%s" instead of your version? Your version is removed for good.',
									'uplifters-site-builder-blocks'
								),
								title
							);

					// eslint-disable-next-line no-alert -- The browser's own confirm, as in the dashboard (dashboard-header.js confirmed()).
					if ( window.confirm( question ) ) {
						change( copy, 'original' );
					}
				},
			},
			{
				label: __( 'Keep mine', 'uplifters-site-builder-blocks' ),
				onClick: () => change( copy, 'keep' ),
			}
		);

		notices().createWarningNotice(
			sprintf(
				/* translators: %s: a template's or part's name. */
				__(
					'A newer design of "%s" is available. You are editing your own version, so the update did not change it.',
					'uplifters-site-builder-blocks'
				),
				title
			),
			{ id: COPY_NOTICE, isDismissible: true, actions }
		);

		return;
	}

	if ( ! copy.own && copy.kept && switched ) {
		window.sessionStorage.removeItem( SWITCHED );
		notices().createSuccessNotice(
			copy.keptUntil
				? sprintf(
						/* translators: 1: a template's or part's name, 2: a date. */
						__(
							'Now showing the new "%1$s". Your version is kept until %2$s.',
							'uplifters-site-builder-blocks'
						),
						title,
						copy.keptUntil
					)
				: sprintf(
						/* translators: %s: a template's or part's name. */
						__(
							'Now showing the new "%s".',
							'uplifters-site-builder-blocks'
						),
						title
					),
			{
				id: COPY_NOTICE,
				isDismissible: true,
				actions: [
					{
						label: __(
							'Bring back my version',
							'uplifters-site-builder-blocks'
						),
						onClick: () => change( copy, 'bring-back' ),
					},
				],
			}
		);
	}
}

/**
 * @param {Object} use   Why the site does not show it, or null.
 * @param {string} title The template's or part's name.
 */
function showUse( use, title ) {
	if ( ! use?.url ) {
		return;
	}

	const texts = {
		off: [
			sprintf(
				/* translators: %s: a template's name. */
				__(
					'Your site does not use "%s" yet: its switch is off, so your theme\'s template shows instead.',
					'uplifters-site-builder-blocks'
				),
				title
			),
			__( 'Switch it on', 'uplifters-site-builder-blocks' ),
		],
		replaced: [
			sprintf(
				/* translators: %s: the name of the template the site shows instead. */
				__(
					'Your site does not show this template while "%s" is switched on.',
					'uplifters-site-builder-blocks'
				),
				use.title
			),
			sprintf(
				/* translators: %s: the name of the template the site shows instead. */
				__( 'Edit %s instead', 'uplifters-site-builder-blocks' ),
				use.title
			),
		],
		unused: [
			sprintf(
				/* translators: %s: a header's or footer's name. */
				__(
					'No page shows "%s" yet: the page templates that use it are all switched off.',
					'uplifters-site-builder-blocks'
				),
				title
			),
			__( 'Switch them on', 'uplifters-site-builder-blocks' ),
		],
	}[ use.kind ];

	if ( texts ) {
		notices().createInfoNotice( texts[ 0 ], {
			id: USE_NOTICE,
			isDismissible: true,
			actions: [ { label: texts[ 1 ], url: use.url } ],
		} );
	}
}

/**
 * @param {string} type wp_template or wp_template_part.
 * @param {string} id   theme//slug.
 * @param {string} key  type|id, to tell a later template apart.
 */
async function read( type, id, key ) {
	let data;

	try {
		data = await apiFetch( { path: addQueryArgs( ROUTE, { type, id } ) } );
	} catch {
		return;
	}

	if ( key !== open ) {
		return;
	}

	if ( data.copy ) {
		showCopy( data.copy, data.title );
	}

	showUse( data.use, data.title );
}

subscribe( () => {
	const editor = select( editorStore );
	const type = editor.getCurrentPostType();
	const id = editor.getCurrentPostId();
	const key = TYPES.includes( type ) && id ? `${ type }|${ id }` : '';

	if ( key === open ) {
		return;
	}

	open = key;
	clear();

	if ( key ) {
		read( type, String( id ), key );
	}
}, editorStore );
