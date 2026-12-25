/*
 * The Column Layout: blocks side by side, every inner block one column, with
 * the Group Layout's canvas (a tab above the top border, a line and a three-dot
 * button per column, width badges; the active control kept up, the others
 * faded) and its sidebar: Settings → Column Count, Stacking and Order, Column
 * Width, Column Height; Styles → Column Styles, Layout Spacing, Layout Colors.
 *
 * No child blocks: what the Group Layout keeps on a Column block is kept here
 * per column by slot, and the sidebar shows the picked column. The block's
 * parts sit beside this file: helpers.js (data), slot-sync.js (following the
 * blocks), canvas.js, sidebar.js, settings-panels.js and styles-panels.js —
 * this block's own, as every block stands on its own.
 */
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

import { useMergeRefs } from '@wordpress/compose';
import { cloneBlock, getBlockType } from '@wordpress/blocks';
import { useSelect, useDispatch, useRegistry } from '@wordpress/data';
import { __, sprintf } from '@wordpress/i18n';
import { useBlockProps, useInnerBlocksProps } from '@wordpress/block-editor';
import { Button } from '@wordpress/components';
import {
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import { useGlobalResponsiveDevice } from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/responsive-device-register';
import {
	DEVICE_LABELS,
	MAX_COLUMNS,
	MIN_COLUMNS,
	STYLES_TAB_SETTLE_FRAMES,
	compactColumnHeights,
	compactColumnStyles,
	getColumnSheet,
	getGridTemplateColumns,
	getWidthLabel,
	normalizeWidths,
	parseDropEvent,
	perDevice,
	resolveBackgroundColor,
	resolveColumnHeights,
	resolveColumnStyles,
	resolveColumnWidths,
	resolveNumbers,
	withColumnHeightRemoved,
	withColumnRemoved,
	withDeviceOrder,
	withoutSlot,
} from './helpers';
import { useSlotSync } from './slot-sync';
import {
	EmptyColumn,
	LayoutControls,
	columnMenuDots,
	snapColumnMenus,
	useCanvasColumnPicking,
	useColumnMeasurements,
	useColumnSlotMarks,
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
	const {
		sections = 0,
		gap = { desktop: 5, tablet: 5, mobile: 5 },
		columnWidths = { desktop: [], tablet: [], mobile: [] },
		padding = { desktop: 5, tablet: 5, mobile: 5 },
		margin = { desktop: 0, tablet: 0, mobile: 0 },
		backgroundColor = { desktop: '', tablet: '', mobile: '' },
		childOrder = { desktop: [], tablet: [], mobile: [] },
		mobileStack = false,
		columnHeights = { desktop: [], tablet: [], mobile: [] },
		columnStyles = [],
	} = attributes;

	const device = useGlobalResponsiveDevice();
	const deviceLabel = DEVICE_LABELS[ device ] || DEVICE_LABELS.desktop;

	// Mobile Stack is previewed only while the canvas shows mobile.
	const isMobileStacked = mobileStack && 'mobile' === device;

	// Settings opens on Column Count, Styles on Column Styles; the Order and
	// Shadow accordions sit inside Stacking and Order and Column Styles.
	const [ openSettingsPanel, setOpenSettingsPanel ] = useState( 'count' );
	const [ openStylesPanel, setOpenStylesPanel ] = useState( 'columnStyles' );
	const [ isOrderOpen, setIsOrderOpen ] = useState( false );
	const [ isShadowOpen, setIsShadowOpen ] = useState( false );

	// The Column Count slider's number until it is let go.
	const [ pendingCount, setPendingCount ] = useState( null );

	// ── Columns ───────────────────────────────────────────────────────────────
	// Every inner block is one column; `sections` can run ahead of them with
	// empty columns.

	const innerBlocks = useSelect(
		( select ) => select( 'core/block-editor' ).getBlocks( clientId ),
		[ clientId ]
	);
	const blockIds = useSelect(
		( select ) => select( 'core/block-editor' ).getBlockOrder( clientId ),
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

	const filledCount = blockIds.length;
	const columnCount = Math.max(
		Number( sections ) || 0,
		filledCount,
		MIN_COLUMNS
	);
	const emptyCount = columnCount - filledCount;
	const maxColumns = Math.max( MAX_COLUMNS, columnCount );

	const gapObj = useJsonMemo( () => resolveNumbers( gap ), gap );
	const paddingObj = useJsonMemo( () => resolveNumbers( padding ), padding );
	const marginObj = useJsonMemo( () => resolveNumbers( margin ), margin );
	const backgroundColorObj = useJsonMemo(
		() => resolveBackgroundColor( backgroundColor ),
		backgroundColor
	);
	const columnWidthsObj = useJsonMemo(
		() => resolveColumnWidths( columnWidths, columnCount ),
		[ columnWidths, columnCount ]
	);
	// One slot per column, the filled ones first, so an empty one keeps a place.
	const orderObject = useJsonMemo(
		() => resolveOrder( childOrder, columnCount ),
		[ childOrder, columnCount ]
	);
	const orderSequence = orderObject[ device ];
	const columnHeightsObject = useJsonMemo(
		() => resolveColumnHeights( columnHeights, columnCount ),
		[ columnHeights, columnCount ]
	);
	const deviceColumnHeights = columnHeightsObject[ device ];
	const styleList = useJsonMemo(
		() => resolveColumnStyles( columnStyles ),
		columnStyles
	);
	const columnLabels = useMemo(
		() => [
			...innerBlocks.map(
				( block ) => getBlockType( block.name )?.title || ''
			),
			...Array.from( { length: emptyCount }, () =>
				__( 'Empty column', 'uplifters-site-builder-blocks' )
			),
		],
		[ innerBlocks, emptyCount ]
	);

	// ── The picked column ─────────────────────────────────────────────────────
	// The column the column panels show: picked with its three-dot button, an
	// empty column's click, the panels' picker, or by selecting a block in it.

	const [ pickedSlot, setPickedSlot ] = useState( null );

	const selectedColumnSlot = useSelect(
		( select ) => {
			const { getSelectedBlockClientId, getBlockParents, getBlockOrder } =
				select( 'core/block-editor' );
			const selected = getSelectedBlockClientId();

			if ( ! selected || selected === clientId ) {
				return 0;
			}

			// From the top down: the layout, then the column the selection is in.
			const path = [ ...getBlockParents( selected ), selected ];
			const at = path.indexOf( clientId );

			return -1 === at
				? 0
				: getBlockOrder( clientId ).indexOf( path[ at + 1 ] ) + 1;
		},
		[ clientId ]
	);

	useEffect( () => {
		if ( selectedColumnSlot > 0 ) {
			setPickedSlot( selectedColumnSlot );
		}
	}, [ selectedColumnSlot ] );

	const activeSlot =
		pickedSlot >= 1 && pickedSlot <= columnCount
			? pickedSlot
			: orderSequence[ 0 ] || 1;
	const activePosition = Math.max( 0, orderSequence.indexOf( activeSlot ) );
	const activeName = sprintf(
		/* translators: %d: the column's place in the row. */
		__( 'Column %d', 'uplifters-site-builder-blocks' ),
		activePosition + 1
	);

	// Which column panels can be seen: a click in the canvas then picks.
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

	// From a three-dot button the Styles tab shows Column Styles alone; from
	// the layout's own tab it leaves Column Styles out. Until it is let go.
	const [ isColumnStylesOnly, setIsColumnStylesOnly ] = useState( false );
	const [ isLayoutStylesOnly, setIsLayoutStylesOnly ] = useState( false );

	useEffect( () => {
		if ( ! isSelected ) {
			setIsColumnStylesOnly( false );
			setIsLayoutStylesOnly( false );
		}
	}, [ isSelected ] );

	// Active and faded: while the layout is selected, the picked column's
	// controls are the active ones while a column is being edited (its
	// three-dot button, or an open column panel unless the layout was taken
	// from its tab); else the tab.
	const isColumnMode =
		isSelected &&
		( isColumnStylesOnly || ( isPickingInCanvas && ! isLayoutStylesOnly ) );
	const isColumnActive = ( slot ) => isColumnMode && slot === activeSlot;

	// Every device keeps its own order (CSS). While desktop shows the document
	// order, a desktop move between filled columns moves the blocks instead,
	// so the markup keeps matching it.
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
				[ blockIds[ move.from ] ],
				clientId,
				clientId,
				move.to
			);

			return;
		}

		setAttributes(
			withDeviceOrder(
				device,
				orderObject,
				columnWidthsObj,
				orderSequence,
				nextSequence
			)
		);
	};

	const { documentOrderRef, pendingSlotRef } = useSlotSync( {
		clientId,
		device,
		blockIds,
		sections,
		childOrder,
		columnWidths,
		columnHeights,
		columnStyles,
		pickedSlot,
		setPickedSlot,
		setAttributes,
		moveBlocksToPosition,
		markNextChangeAsNotPersistent: __unstableMarkNextChangeAsNotPersistent,
	} );

	const normalizedWidths = useJsonMemo(
		() => normalizeWidths( columnWidthsObj[ device ], columnCount ),
		[ columnWidthsObj[ device ], columnCount ]
	);

	// The front end renders `sections` tracks: keep it in step.
	useEffect( () => {
		if ( ( Number( sections ) || 0 ) !== columnCount ) {
			setAttributes( { sections: columnCount } );
		}
	}, [ sections, columnCount, setAttributes ] );

	const setForDevice = ( key, values, value ) =>
		setAttributes( { [ key ]: { ...values, [ device ]: value } } );

	// Drops the columns in `slots` (document places) in one go: their blocks,
	// tracks, heights, styles and places in every device's order.
	const removeSlots = ( slots ) => {
		const removing = slots
			.filter( ( slot ) => slot >= 1 && slot <= columnCount )
			.sort( ( a, b ) => b - a );

		if (
			! removing.length ||
			columnCount - removing.length < MIN_COLUMNS
		) {
			return;
		}

		let count = columnCount;
		let widths = columnWidthsObj;
		let order = orderObject;
		let heights = columnHeightsObject;
		let styles = styleList;

		// Highest slot first, so the slots still to go keep their numbers.
		removing.forEach( ( slot ) => {
			widths = withColumnRemoved(
				widths,
				count,
				perDevice( ( key ) => order[ key ].indexOf( slot ) )
			);
			order = withSlotRemoved( order, slot );
			heights = withColumnHeightRemoved( heights, slot );
			styles = withoutSlot( styles, slot );
			count -= 1;
		} );

		// A filled column loses its block too; an empty one is only a track.
		const removedBlockIds = removing
			.map( ( slot ) => blockIds[ slot - 1 ] )
			.filter( Boolean );

		if ( removedBlockIds.length ) {
			// Accounted for here, so the layout effect leaves it be.
			documentOrderRef.current = blockIds.filter(
				( id ) => ! removedBlockIds.includes( id )
			);
			removedBlockIds.forEach( ( id ) => removeBlock( id, false ) );
		}

		// The picked column follows the numbers, or goes back to the first.
		if ( pickedSlot ) {
			setPickedSlot(
				removing.includes( pickedSlot )
					? null
					: pickedSlot -
							removing.filter( ( slot ) => slot < pickedSlot )
								.length
			);
		}

		setAttributes( {
			sections: count,
			columnWidths: widths,
			childOrder: order,
			columnHeights: compactColumnHeights( heights ),
			columnStyles: compactColumnStyles( styles ),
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

	// A three-dot button: that column in Styles → Column Styles, alone.
	const openColumnStyles = ( slot ) => {
		setPickedSlot( slot );
		setOpenStylesPanel( 'columnStyles' );
		setIsColumnStylesOnly( true );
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

	// The layout's tab pressed, or its list-view row clicked while Column
	// Styles is on show alone: the layout's own sidebar, back on Settings.
	const activateLayout = () => {
		setIsColumnStylesOnly( false );
		setIsLayoutStylesOnly( true );
		selectLayout();

		if ( isColumnStylesOnly ) {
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
		if ( ! isColumnStylesOnly ) {
			return undefined;
		}

		const onClick = ( event ) => {
			const row = event.target
				?.closest?.( '.block-editor-list-view-block-select-button' )
				?.closest( '.block-editor-list-view-leaf' );

			if ( row && row.getAttribute( 'data-block' ) === clientId ) {
				activateLayoutRef.current();
			}
		};

		window.document.addEventListener( 'click', onClick, true );

		return () =>
			window.document.removeEventListener( 'click', onClick, true );
	}, [ isColumnStylesOnly, clientId ] );

	// ── Empty columns ─────────────────────────────────────────────────────────

	// An inserter closed: the column's claim ends, after an insertion made by
	// the same click has reached the layout effect.
	const releasePendingSlot = ( slot ) => {
		window.setTimeout( () => {
			if ( pendingSlotRef.current === slot ) {
				pendingSlotRef.current = null;
			}
		} );
	};

	// The inserter hands the focus back to the plus, which selects the layout:
	// a block just added is selected again afterwards.
	const releaseEmptyColumn = ( slot ) => {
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
	 * A block dropped on an empty column takes it: a new one (the inserter,
	 * elsewhere in the page) is added and claimed by the column; one of this
	 * layout (only the first dragged) swaps places with it on this device.
	 */
	const dropIntoEmptyColumn = ( slot, event ) => {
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
			const blockSlot = blockIds.indexOf( srcClientIds[ 0 ] ) + 1;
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

	// The device's order in the canvas, and in the list view.
	const orderRef = useChildOrder( orderSequence );
	useListViewOrder( clientId, blockIds, orderSequence );

	// How tall each column is now, for an Auto column's Height slider.
	const [ measuredKey, setMeasuredKey ] = useState( '' );
	const measureRef = useColumnMeasurements(
		isSelected && isHeightShown,
		setMeasuredKey
	);

	const columnCss = getColumnSheet(
		`#block-${ clientId }`,
		blockIds,
		deviceColumnHeights,
		styleList,
		columnCount,
		device
	);

	// The widths or the count may have moved a three-dot button off whole
	// pixels; the pointer coming in measures again (the canvas may resize).
	const containerRef = useRef( null );

	useLayoutEffect( () => {
		snapColumnMenus( containerRef.current );
	} );

	const layoutRef = useMergeRefs( [
		orderRef,
		containerRef,
		measureRef,
		useColumnSlotMarks(),
		useCanvasColumnPicking( isPickingInCanvas, setPickedSlot ),
	] );

	const { children: innerBlocksChildren, ...innerBlocksWrapperProps } =
		useInnerBlocksProps(
			useBlockProps( {
				ref: layoutRef,
				className:
					'column-layout column-layout--editor' +
					( isSelected && isWidthShown ? ' is-showing-widths' : '' ) +
					( isSelected ? ' has-active-control' : '' ),
				onMouseEnter: ( event ) =>
					snapColumnMenus( event.currentTarget ),
				style: {
					gridTemplateColumns: isMobileStacked
						? 'minmax(0, 1fr)'
						: getGridTemplateColumns(
								normalizedWidths,
								columnCount
							),
					gap: `${ gapObj[ device ] }px`,
					padding: `${ paddingObj[ device ] }px`,
					margin: `${ marginObj[ device ] }px`,
					backgroundColor: backgroundColorObj[ device ] || undefined,
				},
			} ),
			{ renderAppender: false }
		);

	// A column's grid track (a row of it with Mobile Stack previewed). Both
	// lines: an absolutely placed item's missing end line is the padding edge.
	const getTrackPlacement = ( position ) => {
		const track = `${ position + 1 } / ${ position + 2 }`;

		return isMobileStacked
			? { gridColumn: '1 / 2', gridRow: track }
			: { gridColumn: track, gridRow: '1 / 2' };
	};

	// What every column panel's head shows: the picker and the picked column.
	const head = {
		sequence: orderSequence,
		styles: styleList,
		labels: columnLabels,
		device,
		activeSlot,
		onPick: setPickedSlot,
		name: activeName,
		label: columnLabels[ activeSlot - 1 ] || '',
	};

	return (
		<>
			<SettingsPanels
				setAttributes={ setAttributes }
				mobileStack={ mobileStack }
				device={ device }
				deviceLabel={ deviceLabel }
				settingsPanel={ accordionOf(
					openSettingsPanel,
					setOpenSettingsPanel
				) }
				head={ head }
				columnCount={ columnCount }
				maxColumns={ maxColumns }
				pendingCount={ pendingCount }
				setPendingCount={ setPendingCount }
				removeSlots={ removeSlots }
				columnWidthsObj={ columnWidthsObj }
				columnHeightsObject={ columnHeightsObject }
				isOrderOpen={ isOrderOpen }
				setIsOrderOpen={ setIsOrderOpen }
				orderSequence={ orderSequence }
				columnLabels={ columnLabels }
				setOrderForDevice={ setOrderForDevice }
				widthShownRef={ widthShownRef }
				heightShownRef={ heightShownRef }
				isMobileStacked={ isMobileStacked }
				normalizedWidths={ normalizedWidths }
				activePosition={ activePosition }
				activeSlot={ activeSlot }
				setPickedSlot={ setPickedSlot }
				measuredKey={ measuredKey }
			/>

			<StylesPanels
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
				isColumnStylesOnly={ isColumnStylesOnly }
				activeSlot={ activeSlot }
				styleList={ styleList }
				columnCount={ columnCount }
				isShadowOpen={ isShadowOpen }
				setIsShadowOpen={ setIsShadowOpen }
				paddingObj={ paddingObj }
				gapObj={ gapObj }
				marginObj={ marginObj }
				backgroundColorObj={ backgroundColorObj }
				setForDevice={ setForDevice }
			/>

			<div { ...innerBlocksWrapperProps }>
				{ innerBlocksChildren }

				{ columnCss && <style>{ columnCss }</style> }

				<LayoutControls
					clientId={ clientId }
					onActivate={ activateLayout }
					isActive={ isSelected && ! isColumnMode }
				/>

				{ /* Every column's line, over the column in its track (over an
				     image filling it; never moved or cut by a column that
				     scrolls or clips); dashed while picked. */ }
				{ orderSequence.map( ( slot, position ) => (
					<div
						key={ `column-frame-${ slot }` }
						className={
							'column-layout__column-frame' +
							( isPickingInCanvas && slot === activeSlot
								? ' is-picked'
								: '' ) +
							( isColumnActive( slot ) ? ' is-active' : '' )
						}
						data-slot={ slot }
						style={ getTrackPlacement( position ) }
						aria-hidden="true"
					/>
				) ) }

				{ /* Every column's three-dot button (Column Styles); the press
				     keeps the focus, so the block in it is not selected. */ }
				{ orderSequence.map( ( slot, position ) => (
					<div
						key={ `column-menu-${ slot }` }
						className={
							'column-layout__column-menu' +
							( isColumnActive( slot ) ? ' is-active' : '' )
						}
						data-slot={ slot }
						style={ getTrackPlacement( position ) }
					>
						<Button
							className="column-layout__column-menu-button"
							showTooltip
							label={ sprintf(
								/* translators: %d: the column's place in the row. */
								__(
									'Column %d styles',
									'uplifters-site-builder-blocks'
								),
								position + 1
							) }
							tabIndex={ -1 }
							onMouseDown={ ( event ) => event.preventDefault() }
							onClick={ ( event ) => {
								event.stopPropagation();
								openColumnStyles( slot );
							} }
						>
							{ columnMenuDots }
						</Button>
					</div>
				) ) }

				{ /* The picked column's name while a column panel is open (not
				     with Mobile Stack previewed: the dashed line marks it). */ }
				{ isPickingInCanvas && ! isMobileStacked && (
					<div
						className="column-layout__style-badge"
						style={ getTrackPlacement( activePosition ) }
						aria-hidden="true"
					>
						<span className="column-layout__style-badge-label">
							{ activeName }
						</span>
					</div>
				) }

				{ /* Every column's width in its track, shown on hover or with
				     Column Width open; none with Mobile Stack previewed. */ }
				{ ! isMobileStacked &&
					normalizedWidths.map( ( width, position ) => (
						<div
							key={ `width-badge-${ position }` }
							className={
								'column-layout__width-badge' +
								( isColumnActive( orderSequence[ position ] )
									? ' is-active'
									: '' )
							}
							data-slot={ orderSequence[ position ] }
							style={ getTrackPlacement( position ) }
							aria-hidden="true"
						>
							<span className="column-layout__width-badge-label">
								{ getWidthLabel( width ) }
							</span>
						</div>
					) ) }

				{ Array.from( { length: emptyCount }, ( ignored, index ) => {
					const slot = filledCount + index + 1;

					return (
						<EmptyColumn
							key={ `empty-column-${ slot }` }
							slot={ slot }
							order={ getSlotOrder( orderSequence, slot ) }
							height={ deviceColumnHeights[ slot - 1 ] ?? null }
							clientId={ clientId }
							onClaim={ ( claimed ) => {
								pendingSlotRef.current = claimed;
							} }
							onRelease={ releaseEmptyColumn }
							onDropBlock={ dropIntoEmptyColumn }
						/>
					);
				} ) }
			</div>
		</>
	);
}

export default function Edit( props ) {
	return props.attributes.preview ? (
		<InserterPreview type="column-layout" />
	) : (
		<Editor { ...props } />
	);
}
