import { __, _x, sprintf } from '@wordpress/i18n';
import { Button } from '@wordpress/components';
import { dispatch, useDispatch, useSelect } from '@wordpress/data';
import { PluginMoreMenuItem } from '@wordpress/editor';
import { createPortal, useCallback, useEffect, useLayoutEffect, useRef, useState } from '@wordpress/element';
import { info } from '@wordpress/icons';
import { store as preferencesStore } from '@wordpress/preferences';

/*
 * The Uplifters editor tour: a walk through the editor itself, step by step.
 * Each step opens the real part of the editor it is about (the block
 * library, its patterns, the template, List View, the block's Settings and
 * Styles, the screen-size switcher, Save) and points at it with a lit frame
 * and a card beside it. A part that cannot be found is told about in a card
 * in the middle instead.
 *
 * It opens by itself the first time someone opens the post or Site Editor,
 * unless WordPress's own welcome guide is due that time (it waits for the
 * next visit then), and whenever the address carries
 * ?uplifters-site-builder-blocks-guide=1 (the dashboard's "Take the editor
 * tour" step). The editor's ⋮ menu starts it again. Whether it was seen is a
 * user preference, kept by WordPress with the editor's own.
 */

export const SCOPE = 'uplifters-site-builder-blocks';
export const SEEN = 'welcomeGuideSeen';
const QUERY_FLAG = 'uplifters-site-builder-blocks-guide';
const CARD_WIDTH = 340;
const GAP = 14;

/**
 * The editors the tour belongs in: posts and pages, and the Site Editor.
 *
 * @return {string} 'post', 'site' or '' anywhere else (the widgets screen).
 */
function editorKind() {
	const body = document.body.classList;

	if ( body.contains( 'site-editor-php' ) ) {
		return 'site';
	}

	return body.contains( 'block-editor-page' ) ? 'post' : '';
}

/**
 * What a step opens. Each call is guarded: a store or action an older or
 * newer WordPress lacks is skipped, and the step still shows its card.
 */
const ui = {
	inserter( value ) {
		dispatch( 'core/editor' )?.setIsInserterOpened?.( value );
	},
	listView( open ) {
		dispatch( 'core/editor' )?.setIsListViewOpened?.( open );
	},
	sidebar( id ) {
		dispatch( 'core/interface' )?.enableComplementaryArea?.( 'core', id );
	},
};

/**
 * The first element a list of finders turns up: CSS selectors, or
 * functions returning an element.
 *
 * @param {Array} finders Selectors or functions.
 * @return {Element|null} The element.
 */
function findTarget( finders = [] ) {
	for ( const finder of finders ) {
		const node = 'function' === typeof finder ? finder() : document.querySelector( finder );

		if ( node && node.getClientRects().length ) {
			return node;
		}
	}

	return null;
}

/** The Template row of the document sidebar, in the post editor. */
const templateRow = () => [ ...document.querySelectorAll( '.editor-post-panel__row-label' ) ]
	.find( ( label ) => /template/i.test( label.textContent ) )
	?.closest( '.editor-post-panel__row' );

/**
 * The tour's steps, for the editor it runs in.
 *
 * @param {string} kind 'post' or 'site'.
 * @return {Array} Steps as { id, title, text, setup, target }.
 */
function steps( kind ) {
	const inserterPanel = [ '.editor-inserter-sidebar', '.block-editor-inserter__menu' ];
	const mac = /Mac|iPhone|iPad/.test( window.navigator.platform || '' );

	return [
		{
			id: 'blocks',
			title: __( 'The block library', 'uplifters-site-builder-blocks' ),
			text: __( 'Every block is here, opened with + at the top left. The Uplifters blocks are grouped by what you are making: Layout, Text & Buttons, Media, Header & Footer, Business & Contact, Popups & Effects and Blog, and with WooCommerce the Store groups. Search by name, then click a block to add it where you are, or drag it to an exact spot.', 'uplifters-site-builder-blocks' ),
			setup: () => {
				ui.listView( false );
				ui.inserter( true );
			},
			target: inserterPanel,
		},
		{
			id: 'patterns',
			title: __( 'Patterns: ready-made sections', 'uplifters-site-builder-blocks' ),
			text: __( 'The Patterns tab holds sections built from blocks: Uplifters Site Sections and Pages, Uplifters Store Sections, and your own under My patterns. Drop one in and every part of it can be changed; it is a copy, so the original stays as it was.', 'uplifters-site-builder-blocks' ),
			setup: () => ui.inserter( { tab: 'patterns' } ),
			target: inserterPanel,
		},
		{
			id: 'templates',
			title: __( 'Templates and template parts', 'uplifters-site-builder-blocks' ),
			text: 'site' === kind
				? __( 'Here you edit the site\'s frames. A template sets the layout of one kind of page (pages, posts, archives, the shop), and template parts are the pieces templates share, such as the header and footer. Find them in the Site Editor\'s menu, under Templates and under Patterns → Template parts. A change reaches every page that uses them.', 'uplifters-site-builder-blocks' )
				: __( 'This page\'s content sits inside a template: the frame with the header, the footer and the layout around it. This row shows which template it uses; switch it, or edit the template itself. The header and footer are template parts, shared by every template, edited once under Appearance → Editor → Patterns → Template parts.', 'uplifters-site-builder-blocks' ),
			setup: () => {
				ui.inserter( false );
				ui.sidebar( 'edit-post/document' );
			},
			target: [ templateRow, '.editor-post-card-panel', '.interface-complementary-area' ],
		},
		{
			id: 'layers',
			title: __( 'List View: every layer', 'uplifters-site-builder-blocks' ),
			text: __( 'List View (the stacked lines at the top left) shows how the page is built, each layer inside its parent. Select layers here that are hard to click on the page, drag them to reorder, and see what holds what. A lock marks a layer that stays in place, such as the Header Layout at the top of a header.', 'uplifters-site-builder-blocks' ),
			setup: () => ui.listView( true ),
			target: [ '.editor-list-view-sidebar' ],
		},
		{
			id: 'inspector',
			title: __( 'Settings and Styles', 'uplifters-site-builder-blocks' ),
			text: __( 'Select a block and its options open on the right. Settings (the cog) is what the block does: its content, layout and behaviour. Styles (the half circle) is how it looks: colours, fonts, spacing and borders. Uplifters blocks group them in accordions, so you open only what you need.', 'uplifters-site-builder-blocks' ),
			setup: () => {
				ui.listView( false );
				ui.sidebar( 'edit-post/block' );
			},
			target: [ '.interface-complementary-area' ],
		},
		{
			id: 'screens',
			title: __( 'Desktop, tablet and phone', 'uplifters-site-builder-blocks' ),
			text: __( 'Pick a screen here and the page takes its size. While Tablet or Mobile is picked, what you change in an Uplifters block applies to that screen only, so each screen can have its own sizes, spacing, columns and order. Changes made on Desktop reach every screen that has none of its own.', 'uplifters-site-builder-blocks' ),
			setup: () => {},
			target: [ '#uplifters-site-builder-blocks-responsive-floating-root' ],
		},
		{
			id: 'save',
			title: __( 'Save, then see it live', 'uplifters-site-builder-blocks' ),
			text: 'site' === kind
				? __( 'Nothing reaches visitors until you save. In the Site Editor, Save lists every template, template part and style you changed, so you can check them before they go live.', 'uplifters-site-builder-blocks' )
				: __( 'Nothing reaches visitors until you save or publish. Preview opens the page as visitors will see it, in a new tab, before it goes live.', 'uplifters-site-builder-blocks' ),
			setup: () => {},
			target: [ '.editor-header__settings', '.edit-post-header__settings' ],
		},
		{
			id: 'shortcuts',
			title: __( 'Three shortcuts worth knowing', 'uplifters-site-builder-blocks' ),
			text: sprintf(
				/* translators: 1: the command palette's shortcut, 2: the undo shortcut. */
				__( '%1$s opens the command palette: jump to any page, template or setting by typing its name. Type / on an empty line to add a block by name. %2$s undoes any change. This tour is in the ⋮ menu at the top right whenever you want it again.', 'uplifters-site-builder-blocks' ),
				mac ? _x( '⌘ K', 'keyboard shortcut', 'uplifters-site-builder-blocks' ) : _x( 'Ctrl + K', 'keyboard shortcut', 'uplifters-site-builder-blocks' ),
				mac ? _x( '⌘ Z', 'keyboard shortcut', 'uplifters-site-builder-blocks' ) : _x( 'Ctrl + Z', 'keyboard shortcut', 'uplifters-site-builder-blocks' )
			),
			setup: () => {},
			target: [],
		},
	];
}

/**
 * Where the card goes beside the lit part: to its right, else its left,
 * else under or over it, always inside the window. Without a part, in the
 * middle.
 *
 * @param {DOMRect|null} rect   The lit part.
 * @param {number}       height The card's height.
 * @return {{top: number, left: number}} The card's place.
 */
function cardPlace( rect, height ) {
	const width = Math.min( CARD_WIDTH, window.innerWidth - 2 * GAP );
	const clampTop = ( top ) => Math.max( GAP, Math.min( top, window.innerHeight - height - GAP ) );
	const clampLeft = ( left ) => Math.max( GAP, Math.min( left, window.innerWidth - width - GAP ) );

	if ( ! rect ) {
		return { top: clampTop( ( window.innerHeight - height ) / 2 ), left: clampLeft( ( window.innerWidth - width ) / 2 ) };
	}

	if ( rect.right + GAP + width <= window.innerWidth - GAP ) {
		return { top: clampTop( rect.top ), left: rect.right + GAP };
	}

	if ( rect.left - GAP - width >= GAP ) {
		return { top: clampTop( rect.top ), left: rect.left - GAP - width };
	}

	const below = rect.bottom + GAP + height <= window.innerHeight - GAP;

	return { top: below ? rect.bottom + GAP : clampTop( rect.top - GAP - height ), left: clampLeft( rect.left ) };
}

/**
 * The running tour: the lit frame and the card.
 *
 * @param {Object}   props
 * @param {string}   props.kind    'post' or 'site'.
 * @param {Function} props.onClose Ends the tour.
 */
function Tour( { kind, onClose } ) {
	const list = useRef( steps( kind ) ).current;
	const [ index, setIndex ] = useState( 0 );
	const [ rect, setRect ] = useState( null );
	const [ cardHeight, setCardHeight ] = useState( 240 );
	const card = useRef( null );
	const step = list[ index ];
	const last = index === list.length - 1;

	// Open what the step is about, then keep the frame on it while panels slide and the window changes.
	useEffect( () => {
		step.setup();
		setRect( null );

		const measure = () => {
			const node = findTarget( step.target );

			setRect( node ? node.getBoundingClientRect() : null );
		};
		const timer = window.setInterval( measure, 250 );
		const first = window.setTimeout( measure, 120 );

		window.addEventListener( 'resize', measure );

		return () => {
			window.clearInterval( timer );
			window.clearTimeout( first );
			window.removeEventListener( 'resize', measure );
		};
	}, [ step ] );

	useLayoutEffect( () => {
		if ( card.current ) {
			setCardHeight( card.current.offsetHeight );
		}
	}, [ index, rect ] );

	useEffect( () => {
		card.current?.focus();
	}, [ index ] );

	// Escape ends the tour wherever focus is: the editor catches the key
	// itself before the card would see it.
	useEffect( () => {
		const onEscape = ( event ) => {
			if ( 'Escape' === event.key ) {
				event.stopPropagation();
				onClose();
			}
		};

		document.addEventListener( 'keydown', onEscape, true );

		return () => document.removeEventListener( 'keydown', onEscape, true );
	}, [ onClose ] );

	const onKeyDown = ( event ) => {
		if ( 'ArrowRight' === event.key && ! last ) {
			setIndex( index + 1 );
		} else if ( 'ArrowLeft' === event.key && index > 0 ) {
			setIndex( index - 1 );
		}
	};

	const place = cardPlace( rect, cardHeight );
	const pad = 6;

	return createPortal(
		<div className="uplifters-site-builder-blocks-tour">
			{ rect ? (
				<div
					className="uplifters-site-builder-blocks-tour-light"
					style={ { top: rect.top - pad, left: rect.left - pad, width: rect.width + 2 * pad, height: rect.height + 2 * pad } }
				/>
			) : (
				<div className="uplifters-site-builder-blocks-tour-dim" />
			) }
			{ /* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- The tour's dialog takes the arrow keys to step back and forth, as WordPress's own Guide does. */ }
			<div
				ref={ card }
				className="uplifters-site-builder-blocks-tour-card"
				role="dialog"
				aria-modal="false"
				aria-labelledby="uplifters-site-builder-blocks-tour-title"
				tabIndex={ -1 }
				onKeyDown={ onKeyDown }
				style={ { top: place.top, left: place.left, width: Math.min( CARD_WIDTH, window.innerWidth - 2 * GAP ) } }
			>
				<p className="uplifters-site-builder-blocks-tour-count">
					{ sprintf(
						/* translators: 1: this step's number, 2: how many steps. */
						__( 'Editor tour · %1$d of %2$d', 'uplifters-site-builder-blocks' ),
						index + 1,
						list.length
					) }
				</p>
				<h2 id="uplifters-site-builder-blocks-tour-title">{ step.title }</h2>
				<p>{ step.text }</p>
				<div className="uplifters-site-builder-blocks-tour-actions">
					<Button variant="tertiary" onClick={ onClose }>
						{ last ? __( 'Close', 'uplifters-site-builder-blocks' ) : __( 'Skip the tour', 'uplifters-site-builder-blocks' ) }
					</Button>
					<span>
						{ index > 0 ? (
							<Button variant="secondary" onClick={ () => setIndex( index - 1 ) }>
								{ __( 'Back', 'uplifters-site-builder-blocks' ) }
							</Button>
						) : null }
						<Button variant="primary" onClick={ () => ( last ? onClose() : setIndex( index + 1 ) ) }>
							{ last ? __( 'Start building', 'uplifters-site-builder-blocks' ) : __( 'Next', 'uplifters-site-builder-blocks' ) }
						</Button>
					</span>
				</div>
			</div>
		</div>,
		document.body
	);
}

export default function WelcomeGuide() {
	const kind = editorKind();
	const [ open, setOpen ] = useState( false );
	const { set } = useDispatch( preferencesStore );
	const { seen, coreGuideDue } = useSelect(
		( select ) => {
			const prefs = select( preferencesStore );

			return {
				seen: Boolean( prefs.get( SCOPE, SEEN ) ),
				coreGuideDue: Boolean( prefs.get( 'site' === kind ? 'core/edit-site' : 'core/edit-post', 'welcomeGuide' ) ),
			};
		},
		[ kind ]
	);

	useEffect( () => {
		if ( ! kind ) {
			return undefined;
		}

		// Told by PHP too: the post editor drops the argument from its address as it loads.
		const asked = Boolean( window.upliftersSiteBuilderBlocksTourAsked ) || new URLSearchParams( window.location.search ).has( QUERY_FLAG );

		if ( ! asked && ( seen || coreGuideDue ) ) {
			return undefined;
		}

		// The tour is about the editor itself, so it waits until the editor is
		// open (the Site Editor first shows its browsing screen), has drawn its
		// panels, and WordPress's own one-time popups (such as "Editing a
		// page") are closed.
		let delay = 0;
		const poll = window.setInterval( () => {
			if ( ! document.querySelector( '.editor-header' ) || document.querySelector( '.components-modal__screen-overlay' ) ) {
				return;
			}

			window.clearInterval( poll );
			delay = window.setTimeout( () => setOpen( true ), 1200 );
		}, 400 );

		return () => {
			window.clearInterval( poll );
			window.clearTimeout( delay );
		};
		// Only on load: ending the tour must not start it again.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [] );

	const close = useCallback( () => {
		setOpen( false );
		set( SCOPE, SEEN, true );
		ui.inserter( false );
		ui.listView( false );
	}, [ set ] );

	if ( ! kind ) {
		return null;
	}

	return (
		<>
			<PluginMoreMenuItem icon={ info } onClick={ () => setOpen( true ) }>
				{ __( 'Uplifters editor tour', 'uplifters-site-builder-blocks' ) }
			</PluginMoreMenuItem>

			{ open ? <Tour kind={ kind } onClose={ close } /> : null }
		</>
	);
}
