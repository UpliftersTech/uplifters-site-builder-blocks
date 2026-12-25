import { __, sprintf } from '@wordpress/i18n';

import {
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';

import { useSelect, useDispatch, useRegistry } from '@wordpress/data';
import { cloneBlock, createBlock } from '@wordpress/blocks';
import {
	InnerBlocks,
	InspectorControls,
	useBlockProps,
	useInnerBlocksProps,
} from '@wordpress/block-editor';

import {
	PanelBody,
	Button,
	Draggable,
	Path,
	RangeControl,
	SVG,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';
import { close } from '@wordpress/icons';

import './editor.scss';
import { ROW_BLOCK } from './row';
import { COLUMN_BLOCK } from './column';
import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import ResponsiveOrderControl, {
	RESPONSIVE_ORDER_DEVICES,
	getDocumentMove,
	getOrderAfterBlocksChanged,
	isNaturalOrder,
	resolveOrder,
	useChildOrder,
	useListViewOrder,
	withSlotMoved,
} from '../../blocks-section-responsive-order/responsive-order';
import { useGlobalResponsiveDevice } from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/responsive-device-register';
import DeviceBadge from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/device-badge';

/*
 * What the canvas gets the moment the block is added, with no form to fill in
 * first: one Row, with one Column in it. Rows are added from any Row's Row
 * Count (row/edit.js), Columns from any Column's Column Count (column/edit.js).
 *
 * Core applies a template only to a block that has no inner blocks yet, so a
 * saved layout keeps whatever it holds. Kept at module level, so it is the
 * same template on every render and core never re-applies it.
 *
 * There is no allowedBlocks: only Rows stay straight inside the layout, but any
 * block may be put there (see the layout effect, which moves it into a Row).
 * Limiting the layout to Rows made the inserter, with a Row selected, offer
 * nothing but the Row itself.
 */
const TEMPLATE = [ [ ROW_BLOCK, {}, [ [ COLUMN_BLOCK, {} ] ] ] ];

/*
 * While the selection is inside a Group Layout — a Row, or a block in one of its
 * columns — the editor page's <body> carries this class, and the stylesheet
 * hides the inserter's second part with it.
 *
 * Core's inserter lists, under what can go where the selection is, every block
 * that cannot go there but could go further up. Inside a Group Layout that is
 * only core's Page Break (allowed at the top level of a post only), so
 * clicking a Row made a "Design" category with Page Break turn up below the
 * list, gone again once the Group Layout itself was clicked. Hidden, the list
 * reads the same either way. The layouts that hold the selection are counted,
 * so a nested one letting go does not take the class away from its parent.
 */
const SELECTION_INSIDE_CLASS =
	'uplifters-site-builder-blocks-group-layout-has-selection-inside';
const layoutsWithSelectionInside = new Set();

const DEVICE_LABELS = {
	desktop: __( 'Desktop', 'uplifters-site-builder-blocks' ),
	tablet: __( 'Tablet', 'uplifters-site-builder-blocks' ),
	mobile: __( 'Mobile', 'uplifters-site-builder-blocks' ),
};

/**
 * A per-device number attribute (gap, padding, margin, radius) as numbers.
 * @param {*} raw Raw attribute, { desktop, tablet, mobile }.
 */
const resolveNumbers = ( raw ) => {
	if ( raw !== null && typeof raw === 'object' && ! Array.isArray( raw ) ) {
		return {
			desktop: Number( raw.desktop ) || 0,
			tablet: Number( raw.tablet ) || 0,
			mobile: Number( raw.mobile ) || 0,
		};
	}

	const value = Number( raw ) || 0;

	return { desktop: value, tablet: value, mobile: value };
};

/**
 * The per-device background colours.
 * @param {*} raw Raw attribute, { desktop, tablet, mobile }.
 */
const resolveBackgroundColor = ( raw ) => {
	if ( raw !== null && typeof raw === 'object' && ! Array.isArray( raw ) ) {
		return {
			desktop: raw.desktop || '',
			tablet: raw.tablet || '',
			mobile: raw.mobile || '',
		};
	}

	return { desktop: '', tablet: '', mobile: '' };
};

/**
 * The order as it is saved: a device that shows the document order saves an
 * empty list, so a layout nobody reordered keeps the attribute's default and
 * adds nothing to the markup.
 * @param {Object} order Per-device normalised sequences.
 */
const compactOrder = ( order ) =>
	RESPONSIVE_ORDER_DEVICES.reduce( ( result, device ) => {
		const sequence = order[ device ] || [];

		result[ device ] = isNaturalOrder( sequence ) ? [] : [ ...sequence ];

		return result;
	}, {} );

const isSameList = ( a, b ) =>
	a.length === b.length &&
	a.every( ( value, index ) => value === b[ index ] );

// ─── Move and delete for the layout as a whole ────────────────────────────────

// Six dots in two rows of three, the handle every site-module layout uses.
// The viewBox is cut to the dots themselves (14 × 8), each a 2px square 6px
// from the next, and the stylesheet draws it 1:1, so the dots land on whole
// pixels.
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

/**
 * The drag handle's button. A block listens for `dragstart` on its own element
 * and cancels every drag that did not begin on that element itself, so a drag
 * that starts on a button inside the layout never gets going if the event is
 * left to bubble. The listeners are therefore on the button, natively, and keep
 * the drag events from reaching the layout: Draggable's handlers are called
 * from here instead of through React, which only sees events at the root.
 *
 * A press focuses the button, and so selects the layout. A click that drags
 * nothing would leave the focus there, and the button's tooltip with it,
 * standing over whatever is above the layout until something else took the
 * focus; the focus goes on to the layout itself instead, which stays selected.
 * (The press itself is left alone: kept from focusing, it could keep the drag
 * from starting in some browsers.)
 * @param {Object}   props
 * @param {Function} props.onDraggableStart Draggable's handler for dragstart.
 * @param {Function} props.onDraggableEnd   Draggable's handler for dragend.
 */
function DragHandle( { onDraggableStart, onDraggableEnd } ) {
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
			className="group-layout__drag"
			icon={ dragHandleHorizontal }
			label={ __(
				'Drag to move up or down',
				'uplifters-site-builder-blocks'
			) }
			tabIndex={ -1 }
			draggable
			onClick={ ( event ) => {
				const block = event.currentTarget.closest( '[data-block]' );

				if ( block ) {
					block.focus( { preventScroll: true } );
				}
			} }
		/>
	);
}

/**
 * A drag handle and a delete button for the layout block itself, drawn as a
 * small tab hanging from the middle of its top border. The stylesheet keeps it
 * hidden until the pointer is over the layout — its padding, the gap between
 * its Rows or the Rows themselves, whose own tab (row/edit.js) then shows
 * beside it on the first Row — but not while it is over another layout placed
 * in one of the columns, which shows its own.
 *
 * The handle drags the whole layout the way core's own block drag handle does:
 * the same "wp-blocks" payload, so the block lists around it show their
 * insertion line and take the drop, and the same dragging flag in the store.
 * A layout that is locked against moving or removing gets no handle or no
 * button, as with any other block.
 *
 * The buttons are left out of the tab order: they are a mouse shortcut for what
 * the block toolbar already offers, and a block that has just been inserted
 * takes focus on its first tabbable element, which would otherwise be one of
 * these and leave the tab showing.
 *
 * While the layout is selected (a click on the tab selects it) the tab is the
 * active one: it stays up, lit, without the pointer (editor.scss, .is-active).
 * @param {Object}  props
 * @param {string}  props.clientId The layout block.
 * @param {boolean} props.isActive The layout is selected.
 */
function LayoutControls( { clientId, isActive } ) {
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

	// A drag that is cut short by the block going away must not leave the store
	// believing something is still being dragged.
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

	return (
		<div
			className={
				'group-layout__layout-controls' +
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
						<div className="group-layout__drag-chip">
							{ __(
								'Group Layout',
								'uplifters-site-builder-blocks'
							) }
						</div>
					}
					onDragStart={ () => {
						// After the browser has taken its drag image: changing the
						// page before that can end the drag on the spot.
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
						/>
					) }
				</Draggable>
			) }

			{ canRemove && (
				<Button
					className="group-layout__remove"
					icon={ close }
					label={ __(
						'Delete Group Layout',
						'uplifters-site-builder-blocks'
					) }
					tabIndex={ -1 }
					onClick={ () => removeBlock( clientId ) }
				/>
			) }
		</div>
	);
}

// ─── Edit Component ───────────────────────────────────────────────────────────

function Editor( { attributes, setAttributes, clientId, isSelected } ) {
	const device = useGlobalResponsiveDevice();
	const deviceLabel = DEVICE_LABELS[ device ] || DEVICE_LABELS.desktop;

	// Settings tab: Order, open to begin with, the only accordion there. The Row
	// Count is in every Row's own Settings (row/edit.js).
	const [ openSettingsPanel, setOpenSettingsPanel ] = useState( 'rowOrder' );
	const toggleSettingsPanel = ( panel ) => {
		setOpenSettingsPanel( ( currentPanel ) =>
			currentPanel === panel ? null : panel
		);
	};

	// Styles tab: one accordion open at a time.
	const [ openStylesPanel, setOpenStylesPanel ] = useState( null );
	const toggleStylesPanel = ( panel ) => {
		setOpenStylesPanel( ( currentPanel ) =>
			currentPanel === panel ? null : panel
		);
	};

	// Only changes when a block is added, removed or moved, not on every edit
	// inside one.
	const blockIds = useSelect(
		( select ) => select( 'core/block-editor' ).getBlockOrder( clientId ),
		[ clientId ]
	);

	/*
	 * Labels for the Order list: "Row 1", "Row 2"… by their place in the
	 * document, since every Row has the same title; any other block (one not
	 * moved into a Row yet) by its title. Joined into one string so the mapped
	 * value compares by value: an array would be a new reference on every store
	 * change and re-render the block each time.
	 */
	const labelKey = useSelect(
		( select ) => {
			const { getBlockOrder, getBlockName } =
				select( 'core/block-editor' );
			const { getBlockType } = select( 'core/blocks' );

			return getBlockOrder( clientId )
				.map( ( id, index ) => {
					const name = getBlockName( id );

					return name === ROW_BLOCK
						? sprintf(
								/* translators: %d: the Row's place in the layout, from the top. */
								__( 'Row %d', 'uplifters-site-builder-blocks' ),
								index + 1
							)
						: getBlockType( name )?.title || '';
				} )
				.join( '\n' );
		},
		[ clientId ]
	);

	const {
		replaceBlocks,
		moveBlocksToPosition,
		__unstableMarkNextChangeAsNotPersistent,
	} = useDispatch( 'core/block-editor' );

	const registry = useRegistry();

	// The selection is a block inside this layout (see SELECTION_INSIDE_CLASS).
	const isSelectionInside = useSelect(
		( select ) => {
			const { getSelectedBlockClientId, getBlockParents } =
				select( 'core/block-editor' );
			const selected = getSelectedBlockClientId();

			return (
				!! selected &&
				selected !== clientId &&
				getBlockParents( selected ).includes( clientId )
			);
		},
		[ clientId ]
	);

	/*
	 * The layout's own canvas controls are its tab (the layout), every Row's
	 * notch and every Column's three-dot button. While the selection is one of
	 * these blocks — of this layout, not of one placed in a column — its control
	 * is the active one and the others are shown faded (editor.scss and
	 * row/editor.scss, .has-active-control): the layout's tab here, the notch
	 * and the three-dot in row/edit.js.
	 */
	const hasActiveControl = useSelect(
		( select ) => {
			const {
				getSelectedBlockClientId,
				getBlockName,
				getBlockRootClientId,
			} = select( 'core/block-editor' );
			const selected = getSelectedBlockClientId();

			if ( ! selected ) {
				return false;
			}

			if ( selected === clientId ) {
				return true;
			}

			const name = getBlockName( selected );
			const parent = getBlockRootClientId( selected );

			if ( name === ROW_BLOCK ) {
				return parent === clientId;
			}

			return (
				name === COLUMN_BLOCK &&
				!! parent &&
				getBlockRootClientId( parent ) === clientId
			);
		},
		[ clientId ]
	);

	useEffect( () => {
		if ( ! isSelectionInside ) {
			return undefined;
		}

		// The editor page's own document, where the inserter is drawn, not the
		// canvas frame.
		const { body } = window.document;

		layoutsWithSelectionInside.add( clientId );
		body.classList.add( SELECTION_INSIDE_CLASS );

		return () => {
			layoutsWithSelectionInside.delete( clientId );

			if ( ! layoutsWithSelectionInside.size ) {
				body.classList.remove( SELECTION_INSIDE_CLASS );
			}
		};
	}, [ isSelectionInside, clientId ] );

	/*
	 * How many Rows: set from any Row's Row Count (row/edit.js), which adds a
	 * new one at the end of the document with one empty column, like the first,
	 * and removes the last ones. Either way the layout effect below renumbers
	 * the order.
	 */
	const count = blockIds.length;

	const labels = useMemo(
		() => ( count === 0 ? [] : labelKey.split( '\n' ) ),
		[ labelKey, count ]
	);

	/*
	 * Every inner block is one slot, in document order. Every device keeps an
	 * order of its own (childOrder), applied with CSS, so the Row on top can go
	 * to the bottom on one device and stay on top on another.
	 */
	const childOrderKey = JSON.stringify( attributes.childOrder );

	const orderObject = useMemo(
		() => resolveOrder( attributes.childOrder, count ),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[ childOrderKey, count ]
	);

	const orderSequence = orderObject[ device ] || [];

	/*
	 * Desktop shows the document order, so a desktop move moves the blocks
	 * themselves and the markup keeps matching what desktop visitors see; the
	 * layout effect below then renumbers the other devices so they keep
	 * showing what they showed. Tablet and mobile only change their own order.
	 */
	const setOrderForDevice = ( nextSequence ) => {
		const move = getDocumentMove( orderSequence, nextSequence );

		if ( 'desktop' === device && move && isNaturalOrder( orderSequence ) ) {
			moveBlocksToPosition(
				[ blockIds[ move.from ] ],
				clientId,
				clientId,
				move.to
			);

			return;
		}

		setAttributes( {
			childOrder: compactOrder( {
				...orderObject,
				[ device ]: nextSequence,
			} ),
		} );
	};

	/*
	 * Keeps every device's order in step with the blocks, however they changed:
	 * the list view, the block toolbar's arrows, drag-and-drop, a paste, a
	 * transform, a removal.
	 *
	 * A layout effect, so the renumbered order is in place before the browser
	 * paints rather than a block flashing up in the wrong place first.
	 */
	const documentOrderRef = useRef( null );
	const committedOrderKeyRef = useRef( childOrderKey );

	useLayoutEffect( () => {
		const previousIds = documentOrderRef.current;

		documentOrderRef.current = blockIds;

		if ( ! previousIds || isSameList( previousIds, blockIds ) ) {
			return;
		}

		const markNotPersistent = () => {
			if (
				typeof __unstableMarkNextChangeAsNotPersistent === 'function'
			) {
				__unstableMarkNextChangeAsNotPersistent();
			}
		};

		/*
		 * Only Rows stay straight inside the layout. Any other block that just
		 * landed here — from the inserter while a Row was selected (it inserts
		 * next to the selection), the in-between inserter, a paste, a drop on
		 * the layout's own padding — goes into the Row above it, or the first
		 * Row when it landed on top, where it takes the first empty column (or
		 * a new one). A layout with no Row left gets one around it.
		 *
		 * Blocks that were already here when the layout loaded are left alone.
		 * Part of the same step as the insertion, so one undo takes back both.
		 */
		const blockEditor = registry.select( 'core/block-editor' );
		const strays = blockIds.filter(
			( id ) =>
				! previousIds.includes( id ) &&
				blockEditor.getBlockName( id ) !== ROW_BLOCK
		);

		if ( strays.length ) {
			const rowIds = blockIds.filter(
				( id ) =>
					! strays.includes( id ) &&
					blockEditor.getBlockName( id ) === ROW_BLOCK
			);

			documentOrderRef.current = blockIds.filter(
				( id ) => ! strays.includes( id )
			);

			if ( ! rowIds.length ) {
				markNotPersistent();
				replaceBlocks(
					strays,
					createBlock(
						ROW_BLOCK,
						{},
						strays.map( ( id ) =>
							createBlock( COLUMN_BLOCK, {}, [
								cloneBlock( blockEditor.getBlock( id ) ),
							] )
						)
					)
				);

				return;
			}

			strays.forEach( ( id ) => {
				const index = blockIds.indexOf( id );
				const target =
					blockIds
						.slice( 0, index )
						.reverse()
						.find( ( other ) => rowIds.includes( other ) ) ||
					blockIds
						.slice( index + 1 )
						.find( ( other ) => rowIds.includes( other ) );

				markNotPersistent();
				moveBlocksToPosition(
					[ id ],
					clientId,
					target,
					registry
						.select( 'core/block-editor' )
						.getBlockOrder( target ).length
				);
			} );

			return;
		}

		// The order changed together with the blocks — an undo, a redo, or this
		// block's own Order control — so the order that goes with them is
		// already there.
		if ( committedOrderKeyRef.current !== childOrderKey ) {
			return;
		}

		const previousCount = previousIds.length;
		const previousOrder = resolveOrder(
			attributes.childOrder,
			previousCount
		);
		const move = getDocumentMove( previousIds, blockIds );

		const clampPosition = ( sequence, position ) =>
			Math.max( 0, Math.min( sequence.length - 1, position ) );

		/*
		 * The block toolbar's arrows, drag-and-drop and the list view only know
		 * the document order. On tablet and mobile the document stays put, so
		 * it keeps matching desktop: the move is undone and the same step is
		 * taken through this device's own order instead.
		 */
		if ( move && 'desktop' !== device ) {
			const sequence = previousOrder[ device ];
			const position = sequence.indexOf( move.from + 1 );
			const target = clampPosition(
				sequence,
				position + ( move.to - move.from )
			);

			documentOrderRef.current = previousIds;

			markNotPersistent();
			moveBlocksToPosition(
				[ move.clientId ],
				clientId,
				clientId,
				move.from
			);

			markNotPersistent();
			setAttributes( {
				childOrder: compactOrder( {
					...previousOrder,
					[ device ]: withSlotMoved( sequence, position, target ),
				} ),
			} );

			return;
		}

		// Every slot follows its block: a removed block's slot goes, a new
		// block gets a slot at the end of every device's order.
		const { order } = getOrderAfterBlocksChanged(
			previousOrder,
			previousIds,
			blockIds,
			previousCount,
			null
		);

		// A desktop move: every device has been renumbered to keep showing what
		// it showed, and desktop now shows the move.
		if ( move ) {
			const sequence = order.desktop;
			const position = sequence.indexOf( move.to + 1 );
			const target = clampPosition(
				sequence,
				position + ( move.to - move.from )
			);

			order.desktop = withSlotMoved( sequence, position, target );
		}

		const nextOrder = compactOrder(
			resolveOrder( order, blockIds.length )
		);

		// Nothing actually renumbered: writing anyway would leave a stray change
		// on top of whatever the person just did, an undo included.
		if (
			JSON.stringify( nextOrder ) ===
			JSON.stringify( compactOrder( previousOrder ) )
		) {
			return;
		}

		markNotPersistent();
		setAttributes( { childOrder: nextOrder } );
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ blockIds ] );

	// After the effect above, so that one compares against the previous commit.
	useLayoutEffect( () => {
		committedOrderKeyRef.current = childOrderKey;
	} );

	// ── Styles ───────────────────────────────────────────────────────────────

	const gapObj = resolveNumbers( attributes.gap );
	const paddingObj = resolveNumbers( attributes.padding );
	const marginObj = resolveNumbers( attributes.margin );
	const borderRadiusObj = resolveNumbers( attributes.borderRadius );
	const backgroundColorObj = resolveBackgroundColor(
		attributes.backgroundColor
	);

	const currentGap = gapObj[ device ] ?? 0;
	const currentPadding = paddingObj[ device ] ?? 0;
	const currentMargin = marginObj[ device ] ?? 0;
	const currentBorderRadius = borderRadiusObj[ device ] ?? 0;
	const currentBackgroundColor = backgroundColorObj[ device ] ?? '';

	const setNumberForDevice = ( key, values, value ) => {
		setAttributes( {
			[ key ]: { ...values, [ device ]: Number( value ) || 0 },
		} );
	};

	// ── Block props ───────────────────────────────────────────────────────────

	// Previews the active device's order in the canvas…
	const orderRef = useChildOrder( orderSequence );

	// …and in the list view, which on its own lists the blocks in document
	// order.
	useListViewOrder( clientId, blockIds, orderSequence );

	/*
	 * Margin is top and bottom only, so a wide or full aligned layout keeps the
	 * side margins its alignment centres it with.
	 */
	const blockProps = useBlockProps( {
		ref: orderRef,
		className:
			'uplifters-site-builder-blocks-group-layout uplifters-site-builder-blocks-group-layout--editor' +
			( hasActiveControl ? ' has-active-control' : '' ),
		style: {
			gap: `${ currentGap }px`,
			padding: `${ currentPadding }px`,
			marginTop: `${ currentMargin }px`,
			marginBottom: `${ currentMargin }px`,
			borderRadius: `${ currentBorderRadius }px`,
			backgroundColor: currentBackgroundColor || undefined,
		},
	} );

	/*
	 * The first Row is there from the start, so there is no appender below the
	 * Rows; a Row's Row Count adds them. Only a layout that has lost all of
	 * its blocks gets one, or it could not be filled again: whatever it adds
	 * gets a Row around it (see the layout effect).
	 */
	const innerBlocksProps = useInnerBlocksProps( blockProps, {
		template: TEMPLATE,
		orientation: 'vertical',
		renderAppender: count ? false : InnerBlocks.ButtonBlockAppender,
	} );

	const { children: innerBlocksChildren, ...innerBlocksWrapperProps } =
		innerBlocksProps;

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={ __( 'Row Order', 'uplifters-site-builder-blocks' ) }
					opened={ openSettingsPanel === 'rowOrder' }
					onToggle={ () => toggleSettingsPanel( 'rowOrder' ) }
				>
					<DeviceBadge label={ deviceLabel } />

					{ count > 1 ? (
						<ResponsiveOrderControl
							sequence={ orderSequence }
							labels={ labels }
							deviceLabel={ deviceLabel }
							onChange={ setOrderForDevice }
							showLabel={ false }
							help={ __(
								'Move a Row up or down. Each device keeps its own order.',
								'uplifters-site-builder-blocks'
							) }
						/>
					) : (
						<p className="group-layout-panel__help">
							{ __(
								'Add a second Row to arrange them.',
								'uplifters-site-builder-blocks'
							) }
						</p>
					) }

					<p className="group-layout-panel__help group-layout-panel__help--after">
						{ __(
							'Row Count is on each Row; Column Count on each Column.',
							'uplifters-site-builder-blocks'
						) }
					</p>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={ __( 'Spacing', 'uplifters-site-builder-blocks' ) }
					initialOpen={ false }
					opened={ openStylesPanel === 'spacing' }
					onToggle={ () => toggleStylesPanel( 'spacing' ) }
				>
					<DeviceBadge label={ deviceLabel } />

					<RangeControl
						label={ __(
							'Padding',
							'uplifters-site-builder-blocks'
						) }
						value={ currentPadding }
						onChange={ ( value ) =>
							setNumberForDevice( 'padding', paddingObj, value )
						}
						min={ 0 }
						max={ 200 }
						help={ __(
							'Space inside the layout.',
							'uplifters-site-builder-blocks'
						) }
					/>

					<RangeControl
						label={ __( 'Gap', 'uplifters-site-builder-blocks' ) }
						value={ currentGap }
						onChange={ ( value ) =>
							setNumberForDevice( 'gap', gapObj, value )
						}
						min={ 0 }
						max={ 120 }
						help={ __(
							'Space between Rows.',
							'uplifters-site-builder-blocks'
						) }
					/>

					<RangeControl
						label={ __(
							'Vertical Margin',
							'uplifters-site-builder-blocks'
						) }
						value={ currentMargin }
						onChange={ ( value ) =>
							setNumberForDevice( 'margin', marginObj, value )
						}
						min={ 0 }
						max={ 200 }
						help={ __(
							'Space above and below the layout.',
							'uplifters-site-builder-blocks'
						) }
					/>
				</PanelBody>

				<PanelBody
					title={ __( 'Border', 'uplifters-site-builder-blocks' ) }
					initialOpen={ false }
					opened={ openStylesPanel === 'border' }
					onToggle={ () => toggleStylesPanel( 'border' ) }
				>
					<DeviceBadge label={ deviceLabel } />

					<RangeControl
						label={ __(
							'Border Radius',
							'uplifters-site-builder-blocks'
						) }
						value={ currentBorderRadius }
						onChange={ ( value ) =>
							setNumberForDevice(
								'borderRadius',
								borderRadiusObj,
								value
							)
						}
						min={ 0 }
						max={ 100 }
						help={ __(
							'Corner rounding.',
							'uplifters-site-builder-blocks'
						) }
					/>
				</PanelBody>

				<PanelBody
					title={ __( 'Colors', 'uplifters-site-builder-blocks' ) }
					initialOpen={ false }
					opened={ openStylesPanel === 'colors' }
					onToggle={ () => toggleStylesPanel( 'colors' ) }
				>
					<DeviceBadge label={ deviceLabel } />

					<p>
						{ __(
							'Background Color',
							'uplifters-site-builder-blocks'
						) }
					</p>

					<ColorPalette
						value={ currentBackgroundColor }
						onChange={ ( color ) =>
							setAttributes( {
								backgroundColor: {
									...backgroundColorObj,
									[ device ]: color || '',
								},
							} )
						}
						enableAlpha
					/>
				</PanelBody>
			</InspectorControls>

			<div { ...innerBlocksWrapperProps }>
				{ innerBlocksChildren }

				{ /* Move and delete for the layout itself, on its top border,
				     shown on hover, and kept up while the layout is selected.
				     Every Row inside has its own as well. */ }
				<LayoutControls clientId={ clientId } isActive={ isSelected } />
			</div>
		</>
	);
}

export default function Edit( props ) {
	return props.attributes.preview ? (
		<InserterPreview type="group-layout" />
	) : (
		<Editor { ...props } />
	);
}
