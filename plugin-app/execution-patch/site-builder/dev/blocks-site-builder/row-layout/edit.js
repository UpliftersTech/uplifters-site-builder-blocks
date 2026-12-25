/*
 * The Row Layout: blocks one under another, every inner block one row, with
 * the Group Layout's canvas (a tab above the top border, a line and a three-dot
 * button per row; the active control kept up, the others faded) and its
 * sidebar: Settings → Row Count, Row Order, Row Width, Row Height; Styles →
 * Row Styles, Layout Spacing, Layout Border, Layout Colors.
 *
 * No child blocks: what the Group Layout keeps on a Row block is kept here per
 * row by slot, and the sidebar shows the picked row. The block's parts sit
 * beside this file: helpers.js (data), slot-sync.js (following the blocks),
 * canvas.js, sidebar.js, settings-panels.js and styles-panels.js — this
 * block's own, as every block stands on its own.
 */
import { __, sprintf } from '@wordpress/i18n';

import { useMergeRefs } from '@wordpress/compose';
import { cloneBlock } from '@wordpress/blocks';
import { useSelect, useDispatch, useRegistry } from '@wordpress/data';
import {
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import { useBlockProps, useInnerBlocksProps } from '@wordpress/block-editor';
import { Button } from '@wordpress/components';
import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import {
	getDocumentMove,
	getSlotOrder,
	isNaturalOrder,
	resolveOrder,
	useChildOrder,
	useListViewOrder,
	withSlotRemoved,
} from '../../blocks-section-responsive-order/responsive-order';
import { useGlobalResponsiveDevice } from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/responsive-device-register';
import {
	DEFAULT_DIVIDER_GAP,
	DEFAULT_PADDING,
	DEVICE_LABELS,
	MAX_ROWS,
	MIN_ROWS,
	STYLES_TAB_SETTLE_FRAMES,
	compactRowLists,
	compactRowStyles,
	getResponsiveValue,
	getRowSheet,
	parseDropEvent,
	resolveRowLists,
	resolveRowStyles,
	toRowHeight,
	toRowWidth,
	withRowEntryRemoved,
	withoutSlot,
} from './helpers';
import { useSlotSync } from './slot-sync';
import {
	EmptyRow,
	LayoutControls,
	rowMenuDots,
	snapRowMenus,
	useCanvasRowPicking,
	useRowMeasurements,
	useRowSlotMarks,
} from './canvas';
import {
	findInspectorTab,
	isTabSelected,
	openBlockSidebar,
	showInspectorTab,
	useShownInSidebar,
} from './sidebar';
import SettingsPanels from './settings-panels';
import StylesPanels from './styles-panels';

// useMemo keyed on the JSON of `deps`: an equal new value keeps the result.
function useJsonMemo( factory, deps ) {
	// eslint-disable-next-line react-hooks/exhaustive-deps
	return useMemo( factory, [ JSON.stringify( deps ) ] );
}

// Props of an accordion in a tab that keeps one open at a time.
const accordionOf = ( open, setOpen ) => ( key ) => ( {
	opened: open === key,
	onToggle: () => setOpen( ( current ) => ( current === key ? null : key ) ),
} );

function Editor( { attributes, setAttributes, clientId, isSelected } ) {
	const device = useGlobalResponsiveDevice();
	const deviceLabel = DEVICE_LABELS[ device ] || DEVICE_LABELS.desktop;

	// Settings opens on Row Count, Styles on Row Styles, which has the
	// Shadow accordion inside.
	const [ openSettingsPanel, setOpenSettingsPanel ] = useState( 'count' );
	const [ openStylesPanel, setOpenStylesPanel ] = useState( 'rowStyles' );
	const [ isShadowOpen, setIsShadowOpen ] = useState( false );

	// The Row Count slider's number until it is let go.
	const [ pendingCount, setPendingCount ] = useState( null );

	const rowClientIds = useSelect(
		( select ) => select( 'core/block-editor' ).getBlockOrder( clientId ),
		[ clientId ]
	);

	// The rows' block titles, joined so the value compares by value.
	const rowLabelKey = useSelect(
		( select ) => {
			const { getBlockOrder, getBlockName } =
				select( 'core/block-editor' );
			const { getBlockType } = select( 'core/blocks' );

			return getBlockOrder( clientId )
				.map(
					( rowClientId ) =>
						getBlockType( getBlockName( rowClientId ) )?.title || ''
				)
				.join( '\n' );
		},
		[ clientId ]
	);

	const {
		insertBlocks,
		removeBlock,
		moveBlocksToPosition,
		selectBlock,
		__unstableMarkNextChangeAsNotPersistent,
	} = useDispatch( 'core/block-editor' );
	const registry = useRegistry();

	/*
	 * Every inner block is one row; the count can run ahead of them with empty
	 * rows (editor-only placeholders). Kept in the `rows` attribute (the Row
	 * Count slider, survives a reload) and in this state, which also keeps the
	 * row a removed block left until the post is closed. Opening a post writes
	 * nothing, so an untouched layout is not marked as edited.
	 */
	const [ rowTotal, setRowTotal ] = useState( 0 );

	const savedRows = Number( attributes.rows ) || 0;
	const filledCount = rowClientIds.length;
	const rowCount = Math.max( rowTotal, savedRows, filledCount, MIN_ROWS );
	const emptyCount = rowCount - filledCount;
	const maxRows = Math.max( MAX_ROWS, rowCount );

	// A block removed from the toolbar or the list view leaves an empty row.
	useEffect( () => {
		if ( rowTotal !== rowCount ) {
			setRowTotal( rowCount );
		}
	}, [ rowTotal, rowCount ] );

	// One slot per row, the filled ones first, so an empty one keeps a place.
	const orderObject = useJsonMemo(
		() => resolveOrder( attributes.childOrder, rowCount ),
		[ attributes.childOrder, rowCount ]
	);
	const orderSequence = orderObject[ device ];
	const rowHeightsObject = useJsonMemo(
		() => resolveRowLists( attributes.rowHeights, rowCount, toRowHeight ),
		[ attributes.rowHeights, rowCount ]
	);
	const rowWidthsObject = useJsonMemo(
		() => resolveRowLists( attributes.rowWidths, rowCount, toRowWidth ),
		[ attributes.rowWidths, rowCount ]
	);
	const styleList = useJsonMemo(
		() => resolveRowStyles( attributes.rowStyles ),
		attributes.rowStyles
	);
	const rowLabels = useMemo(
		() => [
			...( filledCount === 0 ? [] : rowLabelKey.split( '\n' ) ),
			...Array.from( { length: emptyCount }, () =>
				__( 'Empty row', 'uplifters-site-builder-blocks' )
			),
		],
		[ rowLabelKey, filledCount, emptyCount ]
	);

	// ── The picked row ────────────────────────────────────────────────────────
	// The row the row panels show: picked with its three-dot button, an empty
	// row's click, the panels' picker, or by selecting a block in it.

	const [ pickedSlot, setPickedSlot ] = useState( null );

	const selectedRowSlot = useSelect(
		( select ) => {
			const { getSelectedBlockClientId, getBlockParents, getBlockOrder } =
				select( 'core/block-editor' );
			const selected = getSelectedBlockClientId();

			if ( ! selected || selected === clientId ) {
				return 0;
			}

			// From the top down: the layout, then the row the selection is in.
			const path = [ ...getBlockParents( selected ), selected ];
			const at = path.indexOf( clientId );

			return -1 === at
				? 0
				: getBlockOrder( clientId ).indexOf( path[ at + 1 ] ) + 1;
		},
		[ clientId ]
	);

	useEffect( () => {
		if ( selectedRowSlot > 0 ) {
			setPickedSlot( selectedRowSlot );
		}
	}, [ selectedRowSlot ] );

	const activeSlot =
		pickedSlot >= 1 && pickedSlot <= rowCount
			? pickedSlot
			: orderSequence[ 0 ] || 1;
	const activePosition = Math.max( 0, orderSequence.indexOf( activeSlot ) );
	const activeName = sprintf(
		/* translators: %d: the row's place in the stack. */
		__( 'Row %d', 'uplifters-site-builder-blocks' ),
		activePosition + 1
	);

	// Which row panels can be seen: a click in the canvas then picks.
	const [ isWidthShown, setIsWidthShown ] = useState( false );
	const [ isHeightShown, setIsHeightShown ] = useState( false );
	const [ isStylesShown, setIsStylesShown ] = useState( false );
	const widthShownRef = useShownInSidebar( setIsWidthShown );
	const heightShownRef = useShownInSidebar( setIsHeightShown );
	const stylesShownRef = useShownInSidebar( setIsStylesShown );
	const isPickingInCanvas =
		isSelected && ( isWidthShown || isHeightShown || isStylesShown );
	const isStylesShownRef = useRef( false );
	isStylesShownRef.current = isStylesShown;

	// From a three-dot button the Styles tab shows Row Styles alone; from the
	// layout's own tab it leaves Row Styles out. Until it is let go.
	const [ isRowStylesOnly, setIsRowStylesOnly ] = useState( false );
	const [ isLayoutStylesOnly, setIsLayoutStylesOnly ] = useState( false );

	useEffect( () => {
		if ( ! isSelected ) {
			setIsRowStylesOnly( false );
			setIsLayoutStylesOnly( false );
		}
	}, [ isSelected ] );

	// Active and faded: while the layout is selected, the picked row's
	// controls are the active ones while a row is being edited (its three-dot
	// button, or an open row panel unless the layout was taken from its tab);
	// else the tab.
	const isRowMode =
		isSelected &&
		( isRowStylesOnly || ( isPickingInCanvas && ! isLayoutStylesOnly ) );
	const isRowActive = ( slot ) => isRowMode && slot === activeSlot;

	// Every device keeps its own order (CSS). While desktop shows the document
	// order, a desktop move between filled rows moves the blocks instead, so
	// the markup keeps matching it.
	const setOrderForDevice = ( nextSequence ) => {
		const move = getDocumentMove( orderSequence, nextSequence );

		if (
			'desktop' === device &&
			move &&
			isNaturalOrder( orderSequence ) &&
			move.from < filledCount &&
			move.to < filledCount
		) {
			moveBlocksToPosition(
				[ rowClientIds[ move.from ] ],
				clientId,
				clientId,
				move.to
			);

			return;
		}

		setAttributes( {
			childOrder: { ...orderObject, [ device ]: nextSequence },
		} );
	};

	const { documentOrderRef, pendingSlotRef } = useSlotSync( {
		clientId,
		device,
		rowClientIds,
		childOrder: attributes.childOrder,
		rows: attributes.rows,
		rowHeights: attributes.rowHeights,
		rowWidths: attributes.rowWidths,
		rowStyles: attributes.rowStyles,
		rowTotal,
		savedRows,
		pickedSlot,
		setPickedSlot,
		setAttributes,
		moveBlocksToPosition,
		markNextChangeAsNotPersistent: __unstableMarkNextChangeAsNotPersistent,
	} );

	// Drops the rows in `slots` (document places) in one go: their blocks,
	// heights, widths, styles and places in every device's order.
	const removeSlots = ( slots ) => {
		const removing = slots
			.filter( ( slot ) => slot >= 1 && slot <= rowCount )
			.sort( ( a, b ) => b - a );

		if ( ! removing.length || rowCount - removing.length < MIN_ROWS ) {
			return;
		}

		let count = rowCount;
		let order = orderObject;
		let heights = rowHeightsObject;
		let widths = rowWidthsObject;
		let styles = styleList;

		// Highest slot first, so the slots still to go keep their numbers.
		removing.forEach( ( slot ) => {
			order = withSlotRemoved( order, slot );
			heights = withRowEntryRemoved( heights, slot );
			widths = withRowEntryRemoved( widths, slot );
			styles = withoutSlot( styles, slot );
			count -= 1;
		} );

		// A filled row loses its block too; an empty one is editor-only.
		const removedBlockIds = removing
			.map( ( slot ) => rowClientIds[ slot - 1 ] )
			.filter( Boolean );

		if ( removedBlockIds.length ) {
			// Accounted for here, so the layout effect leaves it be.
			documentOrderRef.current = rowClientIds.filter(
				( id ) => ! removedBlockIds.includes( id )
			);
			removedBlockIds.forEach( ( id ) => removeBlock( id, false ) );
		}

		// The picked row follows the numbers, or goes back to the first.
		if ( pickedSlot ) {
			setPickedSlot(
				removing.includes( pickedSlot )
					? null
					: pickedSlot -
							removing.filter( ( slot ) => slot < pickedSlot )
								.length
			);
		}

		setRowTotal( count );
		setAttributes( {
			rows: count,
			childOrder: order,
			rowHeights: compactRowLists( heights, toRowHeight ),
			rowWidths: compactRowLists( widths, toRowWidth ),
			rowStyles: compactRowStyles( styles ),
		} );
	};

	// ── Selecting the layout ──────────────────────────────────────────────────

	const selectLayout = () => {
		if (
			registry
				.select( 'core/block-editor' )
				.getSelectedBlockClientId() !== clientId
		) {
			selectBlock( clientId );
		}

		openBlockSidebar( registry );
	};

	// A three-dot button: that row in Styles → Row Styles, alone.
	const openRowStyles = ( slot ) => {
		setPickedSlot( slot );
		setOpenStylesPanel( 'rowStyles' );
		setIsRowStylesOnly( true );
		setIsLayoutStylesOnly( false );
		selectLayout();
		showInspectorTab(
			registry,
			clientId,
			'styles',
			() => isStylesShownRef.current,
			STYLES_TAB_SETTLE_FRAMES
		);
	};

	// The layout's tab pressed, or its list-view row clicked while Row Styles
	// is on show alone: the layout's own sidebar, back on Settings.
	const activateLayout = () => {
		setIsRowStylesOnly( false );
		setIsLayoutStylesOnly( true );
		selectLayout();

		if ( isRowStylesOnly ) {
			showInspectorTab(
				registry,
				clientId,
				'settings',
				() => isTabSelected( findInspectorTab( 'settings' ) ),
				1
			);
		}
	};

	const activateLayoutRef = useRef( activateLayout );
	activateLayoutRef.current = activateLayout;

	// The list view is in the editor page, not in the canvas.
	useEffect( () => {
		if ( ! isRowStylesOnly ) {
			return undefined;
		}

		const onClick = ( event ) => {
			const listRow = event.target
				?.closest?.( '.block-editor-list-view-block-select-button' )
				?.closest( '.block-editor-list-view-leaf' );

			if (
				listRow &&
				listRow.getAttribute( 'data-block' ) === clientId
			) {
				activateLayoutRef.current();
			}
		};

		window.document.addEventListener( 'click', onClick, true );

		return () =>
			window.document.removeEventListener( 'click', onClick, true );
	}, [ isRowStylesOnly, clientId ] );

	// ── Empty rows ────────────────────────────────────────────────────────────

	// An inserter closed: the row's claim ends, after an insertion made by the
	// same click has reached the layout effect.
	const releasePendingSlot = ( slot ) => {
		window.setTimeout( () => {
			if ( pendingSlotRef.current === slot ) {
				pendingSlotRef.current = null;
			}
		} );
	};

	// The inserter hands the focus back to the plus, which selects the layout:
	// a block just added is selected again afterwards.
	const releaseEmptyRow = ( slot ) => {
		const blockEditor = registry.select( 'core/block-editor' );
		const added = blockEditor.getSelectedBlockClientId();
		const isAdded =
			!! added &&
			added !== clientId &&
			blockEditor.getBlockRootClientId( added ) === clientId;

		releasePendingSlot( slot );

		if ( isAdded ) {
			window.setTimeout( () => {
				const current = registry.select( 'core/block-editor' );

				if (
					current.getSelectedBlockClientId() === clientId &&
					current.getBlockRootClientId( added ) === clientId
				) {
					selectBlock( added );
				}
			} );
		}
	};

	/*
	 * A block dropped on an empty row takes it: a new one (the inserter,
	 * elsewhere in the page) is added and claimed by the row; one of this
	 * layout (only the first dragged) swaps places with it on this device.
	 */
	const dropIntoEmptyRow = ( slot, event ) => {
		const {
			type,
			blocks: dragged,
			srcClientIds,
			srcRootClientId,
		} = parseDropEvent( event );
		const blockEditor = registry.select( 'core/block-editor' );
		const claim = ( insert ) => {
			pendingSlotRef.current = slot;
			insert();
			releasePendingSlot( slot );
		};

		if (
			'inserter' === type &&
			Array.isArray( dragged ) &&
			dragged.length
		) {
			const toInsert = dragged.map( ( block ) => cloneBlock( block ) );

			if (
				toInsert.every( ( block ) =>
					blockEditor.canInsertBlockType( block.name, clientId )
				)
			) {
				claim( () =>
					insertBlocks( toInsert, filledCount, clientId, true, null )
				);
			}

			return;
		}

		if (
			'block' !== type ||
			! Array.isArray( srcClientIds ) ||
			! srcClientIds.length
		) {
			return;
		}

		if ( srcRootClientId === clientId ) {
			const blockSlot = rowClientIds.indexOf( srcClientIds[ 0 ] ) + 1;
			const from = orderSequence.indexOf( blockSlot );
			const to = orderSequence.indexOf( slot );

			if ( blockSlot >= 1 && from >= 0 && to >= 0 ) {
				const next = [ ...orderSequence ];

				next[ from ] = slot;
				next[ to ] = blockSlot;
				setOrderForDevice( next );
			}

			return;
		}

		// Not into itself, or into something inside itself.
		const parents = [
			clientId,
			...blockEditor.getBlockParents( clientId ),
		];

		if (
			! srcClientIds.some( ( id ) => parents.includes( id ) ) &&
			blockEditor.canInsertBlocks( srcClientIds, clientId )
		) {
			claim( () =>
				moveBlocksToPosition(
					srcClientIds,
					srcRootClientId,
					clientId,
					filledCount
				)
			);
		}
	};

	// ── Canvas ────────────────────────────────────────────────────────────────

	const padding =
		getResponsiveValue( attributes, 'padding', device ) || DEFAULT_PADDING;
	const margin = getResponsiveValue( attributes, 'margin', device );
	const borderRadius = getResponsiveValue(
		attributes,
		'borderRadius',
		device
	);
	const backgroundColor = getResponsiveValue(
		attributes,
		'backgroundColor',
		device
	);
	const dividerGap =
		getResponsiveValue( attributes, 'dividerGap', device ) ||
		DEFAULT_DIVIDER_GAP;

	// How far in a row's line is drawn (editor.scss): with under 3px of
	// padding it is pushed in until 1px is left inside the layout's frame.
	const paddingPx = /^\s*(-?\d+(?:\.\d+)?)px\s*$/.exec( padding || '' );
	const frameInset = paddingPx
		? Math.max( 0, 3 - Math.max( 0, Number( paddingPx[ 1 ] ) ) )
		: 0;

	// The device's order in the canvas, and in the list view.
	const orderRef = useChildOrder( orderSequence );
	useListViewOrder( clientId, rowClientIds, orderSequence );

	// How tall each row is now, for an Auto row's Height slider.
	const [ measuredKey, setMeasuredKey ] = useState( '' );
	const measureRef = useRowMeasurements(
		isSelected && isHeightShown,
		setMeasuredKey
	);

	const deviceRowHeights = rowHeightsObject[ device ];
	const rowCss = getRowSheet(
		`#block-${ clientId }`,
		rowClientIds,
		deviceRowHeights,
		rowWidthsObject[ device ],
		styleList,
		rowCount,
		device
	);

	// The rows may have moved a three-dot button off whole pixels; the pointer
	// coming in measures again (the canvas may resize).
	const containerRef = useRef( null );

	useLayoutEffect( () => {
		snapRowMenus( containerRef.current );
	} );

	const layoutRef = useMergeRefs( [
		orderRef,
		containerRef,
		measureRef,
		useRowSlotMarks(),
		useCanvasRowPicking( isPickingInCanvas, setPickedSlot ),
	] );

	// The empty rows replace the default appender.
	const { children: innerBlocksChildren, ...innerBlocksWrapperProps } =
		useInnerBlocksProps(
			useBlockProps( {
				ref: layoutRef,
				className:
					`row-layout row-layout--editor row-layout--${ device }` +
					( isSelected ? ' has-active-control' : '' ),
				onMouseEnter: ( event ) => snapRowMenus( event.currentTarget ),
				style: {
					padding: padding || undefined,
					margin: margin || undefined,
					borderRadius: borderRadius || undefined,
					backgroundColor: backgroundColor || undefined,
					gap: dividerGap || undefined,
					'--row-layout-frame-inset': `${ frameInset }px`,
				},
			} ),
			{ renderAppender: false, orientation: 'vertical' }
		);

	// A row's track in the canvas's one-column grid. Both lines: an
	// absolutely placed item's missing end line is the padding edge.
	const getTrackPlacement = ( position ) => ( {
		gridColumn: '1 / 2',
		gridRow: `${ position + 1 } / ${ position + 2 }`,
	} );

	// What every row panel's head shows: the picker and the picked row.
	const head = {
		sequence: orderSequence,
		styles: styleList,
		labels: rowLabels,
		device,
		activeSlot,
		onPick: setPickedSlot,
		name: activeName,
		label: rowLabels[ activeSlot - 1 ] || '',
	};

	return (
		<>
			<SettingsPanels
				setAttributes={ setAttributes }
				device={ device }
				deviceLabel={ deviceLabel }
				settingsPanel={ accordionOf(
					openSettingsPanel,
					setOpenSettingsPanel
				) }
				head={ head }
				rowCount={ rowCount }
				maxRows={ maxRows }
				pendingCount={ pendingCount }
				setPendingCount={ setPendingCount }
				removeSlots={ removeSlots }
				rowHeightsObject={ rowHeightsObject }
				rowWidthsObject={ rowWidthsObject }
				orderSequence={ orderSequence }
				rowLabels={ rowLabels }
				setOrderForDevice={ setOrderForDevice }
				widthShownRef={ widthShownRef }
				heightShownRef={ heightShownRef }
				activeSlot={ activeSlot }
				measuredKey={ measuredKey }
			/>

			<StylesPanels
				attributes={ attributes }
				setAttributes={ setAttributes }
				device={ device }
				deviceLabel={ deviceLabel }
				stylesPanel={ accordionOf(
					openStylesPanel,
					setOpenStylesPanel
				) }
				head={ head }
				stylesShownRef={ stylesShownRef }
				isLayoutStylesOnly={ isLayoutStylesOnly }
				isRowStylesOnly={ isRowStylesOnly }
				activeSlot={ activeSlot }
				styleList={ styleList }
				rowCount={ rowCount }
				isShadowOpen={ isShadowOpen }
				setIsShadowOpen={ setIsShadowOpen }
				padding={ padding }
				margin={ margin }
				borderRadius={ borderRadius }
				backgroundColor={ backgroundColor }
				dividerGap={ dividerGap }
			/>

			<div { ...innerBlocksWrapperProps }>
				{ innerBlocksChildren }

				{ rowCss && <style>{ rowCss }</style> }

				<LayoutControls
					clientId={ clientId }
					onActivate={ activateLayout }
					isActive={ isSelected && ! isRowMode }
				/>

				{ /* Every row's line, over the row in its track (never moved or
				     cut by a row that scrolls or clips); dashed while picked. */ }
				{ orderSequence.map( ( slot, position ) => (
					<div
						key={ `row-frame-${ slot }` }
						className={
							'row-layout__row-frame' +
							( isPickingInCanvas && slot === activeSlot
								? ' is-picked'
								: '' ) +
							( isRowActive( slot ) ? ' is-active' : '' )
						}
						data-slot={ slot }
						style={ getTrackPlacement( position ) }
						aria-hidden="true"
					/>
				) ) }

				{ /* Every row's three-dot button (Row Styles); the press keeps
				     the focus, so the block in it is not selected. */ }
				{ orderSequence.map( ( slot, position ) => (
					<div
						key={ `row-menu-${ slot }` }
						className={
							'row-layout__row-menu' +
							( isRowActive( slot ) ? ' is-active' : '' )
						}
						data-slot={ slot }
						style={ getTrackPlacement( position ) }
					>
						<Button
							className="row-layout__row-menu-button"
							showTooltip
							label={ sprintf(
								/* translators: %d: the row's place in the stack. */
								__(
									'Row %d styles',
									'uplifters-site-builder-blocks'
								),
								position + 1
							) }
							tabIndex={ -1 }
							onMouseDown={ ( event ) => event.preventDefault() }
							onClick={ ( event ) => {
								event.stopPropagation();
								openRowStyles( slot );
							} }
						>
							{ rowMenuDots }
						</Button>
					</div>
				) ) }

				{ /* The picked row's name while a row panel is open. */ }
				{ isPickingInCanvas && (
					<div
						className="row-layout__style-badge"
						data-slot={ activeSlot }
						style={ getTrackPlacement( activePosition ) }
						aria-hidden="true"
					>
						<span className="row-layout__style-badge-label">
							{ activeName }
						</span>
					</div>
				) }

				{ Array.from( { length: emptyCount }, ( ignored, index ) => {
					const slot = filledCount + index + 1;

					return (
						<EmptyRow
							key={ `empty-row-${ slot }` }
							slot={ slot }
							order={ getSlotOrder( orderSequence, slot ) }
							height={ deviceRowHeights[ slot - 1 ] ?? null }
							clientId={ clientId }
							onClaim={ ( claimed ) => {
								pendingSlotRef.current = claimed;
							} }
							onRelease={ releaseEmptyRow }
							onDropBlock={ dropIntoEmptyRow }
						/>
					);
				} ) }
			</div>
		</>
	);
}

export default function Edit( props ) {
	return props.attributes.preview ? (
		<InserterPreview type="row-layout" />
	) : (
		<Editor { ...props } />
	);
}
