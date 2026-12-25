/**
 * Blocks Frame Drag: the hover frame and the move / delete tab of every standalone
 * Uplifters block in the editor canvas, in one place for all of them.
 *
 * While the pointer is over one of the plugin's blocks, the block gets a frame
 * round its edge and, standing on the middle of its top border, a small tab
 * with a six-dot drag handle and a delete (X) button — the same tab the Site
 * Builder layouts have (column-layout/edit.js, LayoutControls). The selected
 * block keeps both while it is selected. The innermost such block under the
 * pointer is the one framed, so a block inside another shows its own.
 *
 * Nothing is added to the blocks themselves: one overlay, in the canvas's own
 * document (the editor's iframe, or the page when there is none), draws the
 * frames and tabs over the blocks, following them every frame while they show.
 * So no block's markup, CSS or layout changes, and no block needs code of its
 * own for it. The look is in blocks-frame-drag.scss, loaded into the canvas
 * (BlocksFrameDragRegister).
 *
 * Left out: the layouts that draw their own frame and tab (Group Layout with
 * its Rows and Columns, Column Layout, Row Layout), and blocks that only live
 * inside a parent (`parent` in block.json). Inside one of those layouts the
 * layout's own chrome takes over, so an outer block is not framed around it.
 *
 * The handle drags the block the way core's own block drag handle does (the
 * same "wp-blocks" payload and dragging flag, so the block lists take the
 * drop); a block locked against moving or removing gets no handle or no X.
 * Frames and tabs stand aside while blocks are dragged or text is typed.
 */

import {
	createPortal,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from '@wordpress/element';
import { useDispatch, useSelect } from '@wordpress/data';
import { getBlockType } from '@wordpress/blocks';
import { Button, Draggable } from '@wordpress/components';
import { Path, SVG } from '@wordpress/primitives';
import { close } from '@wordpress/icons';
import { __, sprintf } from '@wordpress/i18n';

const PREFIX = 'uplifters-site-builder-blocks/';

// The class every part of the overlay is named from (blocks-frame-drag.scss).
export const FRAME_CLASS = 'uplifters-site-builder-blocks-blocks-frame-drag';

// The layouts that have a frame and a tab of their own.
const OWN_CHROME = new Set(
	[
		'group-layout',
		'group-layout-row',
		'group-layout-column',
		'column-layout',
		'row-layout',
	].map( ( slug ) => PREFIX + slug )
);

// How long a frame stays once the pointer has left its block, so the pointer
// can travel to the tab standing above it.
const LINGER_MS = 300;

// Above this distance from the top of the canvas the tab stands outside the
// block; nearer, it would be cut off, so it hangs inside instead.
const TAB_HEIGHT = 26;

/**
 * Whether a block gets the frame and the tab.
 * @param {string} name Block name.
 * @return {boolean} One of the plugin's standalone blocks without chrome of its own.
 */
export const isFramedBlock = ( name ) =>
	typeof name === 'string' &&
	name.startsWith( PREFIX ) &&
	! OWN_CHROME.has( name ) &&
	! getBlockType( name )?.parent;

/**
 * The canvas's document: the editor's iframe, or the page itself when the
 * editor has no iframe; null until the blocks are there.
 * @return {Document|null} The document the blocks are in.
 */
const getCanvasDocument = () => {
	const iframe = document.querySelector( 'iframe[name="editor-canvas"]' );

	if ( iframe ) {
		const doc = iframe.contentDocument;

		return doc?.body && doc.querySelector( '.is-root-container' )
			? doc
			: null;
	}

	return document.querySelector( '.is-root-container' ) ? document : null;
};

/**
 * The canvas's document, followed as the editor replaces its iframe (a device
 * preview, a template being opened).
 * @return {Document|null} The document the blocks are in.
 */
function useCanvasDocument() {
	const [ doc, setDoc ] = useState( getCanvasDocument );

	useEffect( () => {
		const timer = window.setInterval( () => {
			const next = getCanvasDocument();

			setDoc( ( current ) => ( current === next ? current : next ) );
		}, 500 );

		return () => window.clearInterval( timer );
	}, [] );

	return doc;
}

/**
 * The framed block under the pointer: the innermost of the plugin's
 * standalone blocks round the element the pointer is over, none inside a
 * layout with chrome of its own. The pointer on a tab keeps its block.
 * @param {Document|null} doc The canvas's document.
 * @return {string|null} The block's client ID.
 */
function useHoveredBlock( doc ) {
	const [ hovered, setHovered ] = useState( null );

	useEffect( () => {
		if ( ! doc ) {
			return undefined;
		}

		let timer;

		const resolve = ( target ) => {
			let element = target?.closest?.( '[data-block]' );

			while ( element ) {
				const name = element.getAttribute( 'data-type' );

				if ( OWN_CHROME.has( name ) ) {
					return null;
				}

				if ( isFramedBlock( name ) ) {
					return element.getAttribute( 'data-block' );
				}

				element = element.parentElement?.closest( '[data-block]' );
			}

			return null;
		};

		const onOver = ( event ) => {
			window.clearTimeout( timer );

			if ( event.target?.closest?.( `.${ FRAME_CLASS }__tab` ) ) {
				return;
			}

			const id = resolve( event.target );

			if ( id ) {
				setHovered( id );
			} else {
				timer = window.setTimeout( () => setHovered( null ), LINGER_MS );
			}
		};

		const onLeave = () => {
			window.clearTimeout( timer );
			timer = window.setTimeout( () => setHovered( null ), LINGER_MS );
		};

		doc.addEventListener( 'mouseover', onOver );
		doc.documentElement.addEventListener( 'mouseleave', onLeave );

		return () => {
			window.clearTimeout( timer );
			doc.removeEventListener( 'mouseover', onOver );
			doc.documentElement.removeEventListener( 'mouseleave', onLeave );
			setHovered( null );
		};
	}, [ doc ] );

	return hovered;
}

// Six dots in two rows of three, the handle every site-module layout uses,
// drawn 1:1 (14 × 8, 2px squares 6px apart) so the dots land on whole pixels.
const dragHandleDots = (
	<SVG
		xmlns="http://www.w3.org/2000/svg"
		width="14"
		height="8"
		viewBox="0 0 14 8"
	>
		<Path d="M0 0h2v2H0V0zm6 0h2v2H6V0zm6 0h2v2h-2V0zM0 6h2v2H0V6zm6 0h2v2H6V6zm6 0h2v2h-2V6z" />
	</SVG>
);

/**
 * The drag handle's button, its drag events handled natively and kept from
 * going further, as on the layouts' handle (column-layout/edit.js,
 * DragHandle). A click that drags nothing hands the focus to the block, so the
 * button's tooltip does not stay up.
 * @param {Object}   props
 * @param {string}   props.clientId         The block.
 * @param {Function} props.onDraggableStart Draggable's handler for dragstart.
 * @param {Function} props.onDraggableEnd   Draggable's handler for dragend.
 * @param {Function} props.onMouseDown      Called when the button is pressed.
 */
function DragHandle( {
	clientId,
	onDraggableStart,
	onDraggableEnd,
	onMouseDown,
} ) {
	const buttonRef = useRef( null );
	const handlersRef = useRef( {} );

	handlersRef.current = { onDraggableStart, onDraggableEnd };

	useEffect( () => {
		const button = buttonRef.current;

		if ( ! button ) {
			return undefined;
		}

		const onStart = ( event ) => {
			event.stopPropagation();
			handlersRef.current.onDraggableStart( event );
		};
		const onEnd = ( event ) => {
			event.stopPropagation();
			handlersRef.current.onDraggableEnd( event );
		};

		button.addEventListener( 'dragstart', onStart );
		button.addEventListener( 'dragend', onEnd );

		return () => {
			button.removeEventListener( 'dragstart', onStart );
			button.removeEventListener( 'dragend', onEnd );
		};
	}, [] );

	return (
		<Button
			ref={ buttonRef }
			className={ `${ FRAME_CLASS }__drag` }
			icon={ dragHandleDots }
			label={ __( 'Drag to move', 'uplifters-site-builder-blocks' ) }
			tabIndex={ -1 }
			draggable
			onMouseDown={ onMouseDown }
			onClick={ ( event ) => {
				event.currentTarget.ownerDocument
					.getElementById( `block-${ clientId }` )
					?.focus( { preventScroll: true } );
			} }
		/>
	);
}

/**
 * One block's frame and tab, kept over the block every frame while shown.
 * @param {Object}   props
 * @param {Document} props.doc      The canvas's document.
 * @param {string}   props.clientId The block.
 * @param {boolean}  props.isActive The block is selected.
 */
function BlocksFrameDragItem( { doc, clientId, isActive } ) {
	const boxRef = useRef( null );

	const { canMove, canRemove, rootClientId, title } = useSelect(
		( select ) => {
			const blockEditor = select( 'core/block-editor' );
			const name = blockEditor.getBlockName( clientId );

			return {
				canMove: blockEditor.canMoveBlock( clientId ),
				canRemove: blockEditor.canRemoveBlock( clientId ),
				rootClientId: blockEditor.getBlockRootClientId( clientId ),
				title: getBlockType( name )?.title || '',
			};
		},
		[ clientId ]
	);
	const { removeBlock, selectBlock, startDraggingBlocks, stopDraggingBlocks } =
		useDispatch( 'core/block-editor' );
	const isDraggingRef = useRef( false );

	// Over the block every frame: blocks move, grow and scroll without telling.
	useLayoutEffect( () => {
		const view = doc.defaultView;
		let frame;

		const update = () => {
			const box = boxRef.current;
			const element = doc.getElementById( `block-${ clientId }` );

			if ( box ) {
				const rect = element?.getBoundingClientRect();

				if ( ! rect || ( ! rect.width && ! rect.height ) ) {
					box.style.display = 'none';
				} else {
					box.style.display = '';
					box.style.transform = `translate(${ rect.left }px, ${ rect.top }px)`;
					box.style.width = `${ rect.width }px`;
					box.style.height = `${ rect.height }px`;
					box.toggleAttribute( 'data-tab-inside', rect.top < TAB_HEIGHT );
				}
			}

			frame = view.requestAnimationFrame( update );
		};

		update();

		return () => view.cancelAnimationFrame( frame );
	}, [ doc, clientId ] );

	// A drag cut short by the block going away must not leave the store
	// believing something is still being dragged.
	useEffect( () => {
		return () => {
			if ( isDraggingRef.current ) {
				stopDraggingBlocks();
			}
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [] );

	// A press on the tab makes the block the one being edited.
	const onPress = ( event ) => {
		if ( 0 === event.button && ! isActive ) {
			selectBlock( clientId );
		}
	};

	return (
		<div
			ref={ boxRef }
			className={ FRAME_CLASS + ( isActive ? ' is-active' : '' ) }
			style={ { display: 'none' } }
		>
			{ ( canMove || canRemove ) && (
				<div className={ `${ FRAME_CLASS }__tab` }>
					{ canMove && (
						<Draggable
							transferData={ {
								type: 'block',
								srcClientIds: [ clientId ],
								srcRootClientId: rootClientId,
							} }
							__experimentalTransferDataType="wp-blocks"
							__experimentalDragComponent={
								<div className={ `${ FRAME_CLASS }__drag-chip` }>
									{ title }
								</div>
							}
							onDragStart={ () => {
								// After the browser has taken its drag image:
								// changing the page before that can end the drag.
								doc.defaultView.requestAnimationFrame( () => {
									startDraggingBlocks( [ clientId ] );
									isDraggingRef.current = true;
								} );
							} }
							onDragEnd={ () => {
								stopDraggingBlocks();
								isDraggingRef.current = false;
							} }
						>
							{ ( { onDraggableStart, onDraggableEnd } ) => (
								<DragHandle
									clientId={ clientId }
									onDraggableStart={ onDraggableStart }
									onDraggableEnd={ onDraggableEnd }
									onMouseDown={ onPress }
								/>
							) }
						</Draggable>
					) }

					{ canRemove && (
						<Button
							className={ `${ FRAME_CLASS }__remove` }
							icon={ close }
							label={
								title
									? sprintf(
											/* translators: %s: the block's name, e.g. "Site Logo". */
											__( 'Delete %s', 'uplifters-site-builder-blocks' ),
											title
									  )
									: __( 'Delete', 'uplifters-site-builder-blocks' )
							}
							tabIndex={ -1 }
							onMouseDown={ onPress }
							onClick={ () => removeBlock( clientId ) }
						/>
					) }
				</div>
			) }
		</div>
	);
}

/**
 * The overlay: the selected block's frame and tab, and the hovered one's.
 */
export default function BlocksFrameDrag() {
	const doc = useCanvasDocument();
	const hovered = useHoveredBlock( doc );

	const { selected, standAside } = useSelect( ( select ) => {
		const blockEditor = select( 'core/block-editor' );
		const id = blockEditor.getSelectedBlockClientId();

		return {
			selected:
				id && isFramedBlock( blockEditor.getBlockName( id ) ) ? id : null,
			standAside: blockEditor.isDraggingBlocks() || blockEditor.isTyping(),
		};
	}, [] );

	// A hovered block that has just been deleted is gone from the store first.
	const hoveredExists = useSelect(
		( select ) =>
			!! hovered && !! select( 'core/block-editor' ).getBlockName( hovered ),
		[ hovered ]
	);

	if ( ! doc || standAside ) {
		return null;
	}

	const ids = [ ...new Set( [ selected, hoveredExists ? hovered : null ] ) ].filter(
		Boolean
	);

	if ( ! ids.length ) {
		return null;
	}

	return createPortal(
		<div className={ `${ FRAME_CLASS }-root` }>
			{ ids.map( ( id ) => (
				<BlocksFrameDragItem
					key={ id }
					doc={ doc }
					clientId={ id }
					isActive={ id === selected }
				/>
			) ) }
		</div>,
		doc.body
	);
}
