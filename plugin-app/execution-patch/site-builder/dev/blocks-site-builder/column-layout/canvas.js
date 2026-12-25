/*
 * The Column Layout's canvas: the hooks that mark, measure and pick its
 * columns, the three-dot buttons' pixel snapping, the layout's own tab (drag
 * and delete) and the empty columns.
 */
import { __ } from '@wordpress/i18n';
/* eslint-disable @wordpress/no-unsafe-wp-apis -- the drop zone is the block editor's own, still experimental */
import {
	__experimentalUseDropZone as useDropZone,
	useRefEffect,
} from '@wordpress/compose';
import { useSelect, useDispatch } from '@wordpress/data';
/* eslint-enable @wordpress/no-unsafe-wp-apis */
import { Inserter } from '@wordpress/block-editor';
import { Button, Draggable, Path, SVG } from '@wordpress/components';
import { close, plus } from '@wordpress/icons';
import { useEffect, useRef, useState } from '@wordpress/element';
import { SLOT_ATTRIBUTE } from './helpers';

// The filled columns: a block, or the plain wrapper a block puts around itself
// when its props are on an inner element.
const getBlockColumns = ( container ) =>
	Array.from( container.children ).filter(
		( element ) =>
			element.hasAttribute( 'data-block' ) ||
			!! element.querySelector( ':scope > [data-block]' )
	);

// Every filled column gets its slot (SLOT_ATTRIBUTE), for the stylesheet, the
// frames and the three-dot buttons; put back as blocks come, go and re-mount.
export function useColumnSlotMarks() {
	return useRefEffect( ( container ) => {
		const view = container.ownerDocument.defaultView;
		const apply = () =>
			getBlockColumns( container ).forEach( ( element, index ) => {
				if (
					element.getAttribute( SLOT_ATTRIBUTE ) !== `${ index + 1 }`
				) {
					element.setAttribute( SLOT_ATTRIBUTE, `${ index + 1 }` );
				}
			} );

		apply();

		if ( ! view || ! view.MutationObserver ) {
			return undefined;
		}

		const observer = new view.MutationObserver( apply );

		observer.observe( container, { childList: true } );

		return () => {
			observer.disconnect();
			getBlockColumns( container ).forEach( ( element ) =>
				element.removeAttribute( SLOT_ATTRIBUTE )
			);
		};
	}, [] );
}

// Every column's height in slot order ("84,120,96"), for an Auto column's
// Height slider; only while `isActive` (Column Height on show).
export function useColumnMeasurements( isActive, onMeasure ) {
	const onMeasureRef = useRef( onMeasure );

	onMeasureRef.current = onMeasure;

	return useRefEffect(
		( container ) => {
			const view = container.ownerDocument.defaultView;

			if ( ! isActive || ! view || ! view.ResizeObserver ) {
				return undefined;
			}

			const getColumns = () => [
				...getBlockColumns( container ),
				...container.querySelectorAll(
					':scope > .column-layout__empty-column'
				),
			];
			const measure = () =>
				onMeasureRef.current(
					getColumns()
						.map( ( element ) => element.offsetHeight )
						.join( ',' )
				);
			const resizeObserver = new view.ResizeObserver( measure );
			const observeColumns = () => {
				resizeObserver.disconnect();
				getColumns().forEach( ( element ) =>
					resizeObserver.observe( element )
				);
				measure();
			};
			const mutationObserver = new view.MutationObserver(
				observeColumns
			);

			mutationObserver.observe( container, { childList: true } );
			observeColumns();

			return () => {
				mutationObserver.disconnect();
				resizeObserver.disconnect();
			};
		},
		[ isActive ]
	);
}

// Kept working while picking: an empty column's plus. Left to another layout
// inside a column: its own controls.
const CANVAS_PICK_PASS = '.column-layout__empty-column-add';
const CANVAS_PICK_IGNORE =
	'[class*="-layout__layout-controls"], [class*="-layout__column-menu"], [class*="-layout__row-menu"], [class*="-layout__empty-column-add"], [class*="-layout__empty-row-add"]';

/*
 * While a column panel is on show, a click on an empty column picks it and
 * the layout stays selected; a click on a block is left to core. Capture-phase
 * listeners on the layout, which carries data-column-layout-picking meanwhile.
 */
export function useCanvasColumnPicking( isActive, onPick ) {
	const onPickRef = useRef( onPick );

	onPickRef.current = onPick;

	return useRefEffect(
		( container ) => {
			if ( ! isActive ) {
				return undefined;
			}

			// The slot of the empty column the target is in, or 0.
			const getSlot = ( target ) => {
				let element =
					target && 1 === target.nodeType
						? target
						: target && target.parentElement;
				const ignored =
					element &&
					element.closest &&
					element.closest( CANVAS_PICK_IGNORE );

				if ( ignored && container.contains( ignored ) ) {
					return 0;
				}

				while (
					element &&
					element !== container &&
					element.parentElement !== container
				) {
					element = element.parentElement;
				}

				const slot =
					element &&
					element !== container &&
					element.classList.contains( 'column-layout__empty-column' )
						? Number( element.getAttribute( SLOT_ATTRIBUTE ) )
						: 0;

				return slot > 0 ? slot : 0;
			};
			const isPassedOn = ( target ) =>
				!! target?.closest?.( CANVAS_PICK_PASS );
			const onMouseDown = ( event ) => {
				const slot = 0 === event.button ? getSlot( event.target ) : 0;

				if ( ! slot ) {
					return;
				}

				onPickRef.current( slot );

				if ( ! isPassedOn( event.target ) ) {
					event.preventDefault();
					event.stopPropagation();
				}
			};
			const onClick = ( event ) => {
				if ( getSlot( event.target ) && ! isPassedOn( event.target ) ) {
					event.preventDefault();
					event.stopPropagation();
				}
			};

			container.addEventListener( 'mousedown', onMouseDown, true );
			container.addEventListener( 'click', onClick, true );
			container.setAttribute( 'data-column-layout-picking', '' );

			return () => {
				container.removeEventListener( 'mousedown', onMouseDown, true );
				container.removeEventListener( 'click', onClick, true );
				container.removeAttribute( 'data-column-layout-picking' );
			};
		},
		[ isActive ]
	);
}

// How far a point lies past whole device pixels on the screen, frames
// around the canvas iframe included.
const getPixelRemainder = ( element, x, y ) => {
	let left = x;
	let top = y;
	let view = element.ownerDocument.defaultView;

	try {
		while ( view && view.frameElement ) {
			const frame = view.frameElement;
			const frameRect = frame.getBoundingClientRect();

			left += frameRect.left + frame.clientLeft;
			top += frameRect.top + frame.clientTop;
			view = frame.ownerDocument.defaultView;
		}
	} catch {
		// A frame of another origin: its offset is unknown.
	}

	const ratio = ( view && view.devicePixelRatio ) || 1;
	const fraction = ( value ) => {
		const rest = value * ratio - Math.floor( value * ratio );

		return rest < 0.01 || rest > 0.99 ? 0 : rest / ratio;
	};

	return { x: fraction( left ), y: fraction( top ), ratio };
};

// Moves every three-dot button onto whole device pixels (up and right), so a
// track that ends between pixels does not blur it.
export const snapColumnMenus = ( container ) => {
	if ( ! container ) {
		return;
	}

	container
		.querySelectorAll( ':scope > .column-layout__column-menu' )
		.forEach( ( menu ) => {
			menu.style.removeProperty( '--column-layout-menu-shift' );
			menu.style.removeProperty( '--column-layout-menu-nudge' );

			const button = menu.firstElementChild;

			if ( ! button ) {
				return;
			}

			const rect = button.getBoundingClientRect();
			const rest = getPixelRemainder( button, rect.right, rect.top );

			if ( rest.x > 0 ) {
				menu.style.setProperty(
					'--column-layout-menu-shift',
					`${ ( -( 1 / rest.ratio - rest.x ) ).toFixed( 3 ) }px`
				);
			}

			if ( rest.y > 0 ) {
				menu.style.setProperty(
					'--column-layout-menu-nudge',
					`${ ( -rest.y ).toFixed( 3 ) }px`
				);
			}
		} );
};

// Six dots in two rows of three, drawn 1:1 on whole pixels.
const dragHandleHorizontal = (
	<SVG
		xmlns="http://www.w3.org/2000/svg"
		width="14"
		height="8"
		viewBox="0 0 14 8"
	>
		<Path d="M0 0h2v2H0V0zm6 0h2v2H6V0zm6 0h2v2h-2V0zM0 6h2v2H0V6zm6 0h2v2H6V6zm6 0h2v2h-2V6z" />
	</SVG>
);

// A column's three-dot button: three 3px dots one above another (rows have
// them side by side), crisp at the button's own 21 × 23.
export const columnMenuDots = (
	<SVG
		xmlns="http://www.w3.org/2000/svg"
		width="21"
		height="23"
		viewBox="0 0 21 23"
		shapeRendering="crispEdges"
		aria-hidden="true"
		focusable="false"
	>
		<Path d="M9 4h3v3H9zM9 10h3v3H9zM9 16h3v3H9z" />
	</SVG>
);

/*
 * The drag handle. A block cancels every drag that did not begin on its own
 * element, so the drag listeners are native ones on the button that keep the
 * events from the layout and call Draggable's handlers. A click hands the
 * focus on to the layout, so the button's tooltip does not linger.
 */
function DragHandle( { onDraggableStart, onDraggableEnd, onMouseDown } ) {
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
			className="column-layout__drag"
			icon={ dragHandleHorizontal }
			label={ __(
				'Drag to move up or down',
				'uplifters-site-builder-blocks'
			) }
			tabIndex={ -1 }
			draggable
			onMouseDown={ onMouseDown }
			onClick={ ( event ) =>
				event.currentTarget
					.closest( '[data-block]' )
					?.focus( { preventScroll: true } )
			}
		/>
	);
}

/*
 * The layout's own tab above its top border: drag (core's "wp-blocks" payload
 * and dragging flag) and delete, each only if the lock allows. Out of the tab
 * order (a new block focuses its first tabbable element). A press makes the
 * layout the block being edited (onActivate).
 */
export function LayoutControls( { clientId, onActivate, isActive } ) {
	const { canMove, canRemove, rootClientId } = useSelect(
		( select ) => {
			const blockEditor = select( 'core/block-editor' );

			return {
				canMove: blockEditor.canMoveBlock( clientId ),
				canRemove: blockEditor.canRemoveBlock( clientId ),
				rootClientId: blockEditor.getBlockRootClientId( clientId ),
			};
		},
		[ clientId ]
	);
	const { removeBlock, startDraggingBlocks, stopDraggingBlocks } =
		useDispatch( 'core/block-editor' );
	const isDraggingRef = useRef( false );

	// A drag cut short by the block going away must not stay in the store.
	useEffect( () => {
		return () => {
			if ( isDraggingRef.current ) {
				stopDraggingBlocks();
			}
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [] );

	if ( ! canMove && ! canRemove ) {
		return null;
	}

	const onPress = ( event ) => {
		if ( 0 === event.button ) {
			onActivate();
		}
	};

	return (
		<div
			className={
				'column-layout__layout-controls' +
				( isActive ? ' is-active' : '' )
			}
		>
			{ canMove && (
				<Draggable
					transferData={ {
						type: 'block',
						srcClientIds: [ clientId ],
						srcRootClientId: rootClientId,
					} }
					__experimentalTransferDataType="wp-blocks"
					__experimentalDragComponent={
						<div className="column-layout__drag-chip">
							{ __(
								'Column Layout',
								'uplifters-site-builder-blocks'
							) }
						</div>
					}
					onDragStart={ () => {
						// After the browser has taken its drag image.
						window.requestAnimationFrame( () => {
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
							onDraggableStart={ onDraggableStart }
							onDraggableEnd={ onDraggableEnd }
							onMouseDown={ onPress }
						/>
					) }
				</Draggable>
			) }

			{ canRemove && (
				<Button
					className="column-layout__remove"
					icon={ close }
					label={ __(
						'Delete Column Layout',
						'uplifters-site-builder-blocks'
					) }
					tabIndex={ -1 }
					onMouseDown={ onPress }
					onClick={ () => removeBlock( clientId ) }
				/>
			) }
		</div>
	);
}

/*
 * A column with no block yet: its plus opens the inserter for it, and it is a
 * drop zone of its own (the nearest zone wins), so a block dropped on it goes
 * into it. `height` is the px height the block that fills it will get.
 */
export function EmptyColumn( {
	slot,
	order,
	height,
	clientId,
	onClaim,
	onRelease,
	onDropBlock,
} ) {
	const [ isDropTarget, setIsDropTarget ] = useState( false );
	const dropZoneRef = useDropZone( {
		onDrop( event ) {
			setIsDropTarget( false );
			onDropBlock( slot, event );
		},
		onDragEnter: () => setIsDropTarget( true ),
		onDragLeave: () => setIsDropTarget( false ),
		onDragEnd: () => setIsDropTarget( false ),
	} );

	return (
		<div
			ref={ dropZoneRef }
			className={
				'column-layout__empty-column' +
				( isDropTarget ? ' is-drop-target' : '' ) +
				( height === null ? '' : ' has-custom-height' )
			}
			{ ...{ [ SLOT_ATTRIBUTE ]: slot } }
			style={ {
				order,
				height: height === null ? undefined : `${ height }px`,
			} }
		>
			<Inserter
				rootClientId={ clientId }
				isAppender
				onSelectOrClose={ () => onRelease( slot ) }
				renderToggle={ ( { onToggle, disabled } ) => (
					<Button
						className="column-layout__empty-column-add"
						icon={ plus }
						label={ __(
							'Add block',
							'uplifters-site-builder-blocks'
						) }
						onClick={ () => {
							// Into this column, not the first empty one.
							onClaim( slot );
							onToggle();
						} }
						disabled={ disabled }
					/>
				) }
			/>
		</div>
	);
}
