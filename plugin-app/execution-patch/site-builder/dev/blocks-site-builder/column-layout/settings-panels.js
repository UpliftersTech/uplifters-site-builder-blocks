/*
 * The Column Layout's Settings tab: Column Count, Stacking and Order (Mobile
 * Stack, Order), and the picked column's Column Width and Column Height on the
 * device being edited.
 */
import { __, sprintf } from '@wordpress/i18n';
import { InspectorControls } from '@wordpress/block-editor';
import { PanelBody, RangeControl, ToggleControl } from '@wordpress/components';
import { trash } from '@wordpress/icons';
import ResponsiveOrderControl from '../../blocks-section-responsive-order/responsive-order';
import {
	FALLBACK_COLUMN_HEIGHT,
	MAX_COLUMN_HEIGHT,
	MIN_COLUMNS,
	MIN_COLUMN_SHARE,
	compactColumnHeights,
	getWidthLabel,
	getWidthNeighbour,
	getWidthsWithFit,
	getWidthsWithShare,
	hasValue,
	normalizeWidths,
	toColumnHeight,
	withColumnAdded,
} from './helpers';
import { ColumnPanelHead, PickedAction } from './sidebar';
import DeviceBadge from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/device-badge';

// A RangeControl's onChange that lets only numbers through.
const ifNumber = ( fn ) => ( value ) => {
	if (
		value !== undefined &&
		value !== null &&
		Number.isFinite( Number( value ) )
	) {
		fn( value );
	}
};

export default function SettingsPanels( {
	setAttributes,
	mobileStack,
	device,
	deviceLabel,
	settingsPanel,
	head,
	columnCount,
	maxColumns,
	pendingCount,
	setPendingCount,
	removeSlots,
	columnWidthsObj,
	columnHeightsObject,
	isOrderOpen,
	setIsOrderOpen,
	orderSequence,
	columnLabels,
	setOrderForDevice,
	widthShownRef,
	heightShownRef,
	isMobileStacked,
	normalizedWidths,
	activePosition,
	activeSlot,
	setPickedSlot,
	measuredKey,
} ) {
	// Column Width: the picked column's place on the device; only its
	// neighbour changes with it.
	const activeWidth = normalizedWidths[ activePosition ] ?? 0;
	const widthNeighbour = getWidthNeighbour(
		normalizedWidths,
		activePosition
	);
	const widthMax =
		activeWidth > 0 && -1 !== widthNeighbour
			? Math.round(
					activeWidth +
						normalizedWidths[ widthNeighbour ] -
						MIN_COLUMN_SHARE
				)
			: 0;
	const canSlideWidth = widthMax > MIN_COLUMN_SHARE;

	const setActiveDeviceWidths = ( next ) => {
		if ( next ) {
			setAttributes( {
				columnWidths: {
					...columnWidthsObj,
					[ device ]: normalizeWidths( next, columnCount ),
				},
			} );
		}
	};

	// Column Height: an Auto column's slider starts from the height it has
	// now (measured), so moving it does not make the column jump.
	const deviceColumnHeights = columnHeightsObject[ device ];
	const measuredHeights = measuredKey
		? measuredKey.split( ',' ).map( Number )
		: [];
	const activeHeight = deviceColumnHeights[ activeSlot - 1 ] ?? null;
	const isHeightAuto = activeHeight === null;
	const sliderHeight = isHeightAuto
		? ( measuredHeights[ activeSlot - 1 ] ?? FALLBACK_COLUMN_HEIGHT )
		: activeHeight;

	// The picked column's height on the device; null is Auto.
	const setColumnHeight = ( value ) => {
		const deviceHeights = [ ...deviceColumnHeights ];

		deviceHeights[ activeSlot - 1 ] = toColumnHeight( value );
		setAttributes( {
			columnHeights: compactColumnHeights( {
				...columnHeightsObject,
				[ device ]: deviceHeights,
			} ),
		} );
	};

	// The count slider let go (on its way it passes every smaller count, which
	// would delete columns): new columns join at the end of every order and
	// take a share; fewer drops the last columns, the empty ones first.
	const commitColumnCount = () => {
		if ( pendingCount === null ) {
			return;
		}

		const next = Math.min(
			maxColumns,
			Math.max(
				MIN_COLUMNS,
				Math.round( Number( pendingCount ) ) || MIN_COLUMNS
			)
		);

		setPendingCount( null );

		if ( next > columnCount ) {
			let widths = columnWidthsObj;

			for ( let count = columnCount; count < next; count++ ) {
				widths = withColumnAdded( widths, count );
			}

			setAttributes( { sections: next, columnWidths: widths } );
		} else if ( next < columnCount ) {
			removeSlots(
				Array.from(
					{ length: columnCount - next },
					( ignored, index ) => next + index + 1
				)
			);
		}
	};

	let widthNote = sprintf(
		/* translators: %d: the neighbouring column's place in the row. */
		__(
			'Only Column %d changes with it.',
			'uplifters-site-builder-blocks'
		),
		widthNeighbour + 1
	);

	if ( 0 === activeWidth ) {
		widthNote = __( 'Fits its content.', 'uplifters-site-builder-blocks' );
	} else if ( ! canSlideWidth ) {
		widthNote = __(
			'Takes the rest of the row.',
			'uplifters-site-builder-blocks'
		);
	}

	const widthLabel = __( 'Width (%)', 'uplifters-site-builder-blocks' );
	const heightLabel = __( 'Height (px)', 'uplifters-site-builder-blocks' );
	const pickNote = __(
		'Pick a column with its three-dot button.',
		'uplifters-site-builder-blocks'
	);
	const deleteColumnButton = (
		<PickedAction
			label={ __( 'Delete column', 'uplifters-site-builder-blocks' ) }
			icon={ trash }
			isDestructive
			disabled={ columnCount <= MIN_COLUMNS }
			onClick={ () => removeSlots( [ activeSlot ] ) }
		/>
	);

	// The two-part head of the Width and Height sliders: a name and a toggle.
	const sliderHead = ( name, toggle ) => (
		<div className="column-layout-panel__head">
			<span className="column-layout-panel__head-name">{ name }</span>
			<ToggleControl
				className="column-layout-panel__head-toggle"
				__nextHasNoMarginBottom
				{ ...toggle }
			/>
		</div>
	);

	return (
		<InspectorControls group="settings">
			<PanelBody
				title={ __( 'Column Count', 'uplifters-site-builder-blocks' ) }
				{ ...settingsPanel( 'count' ) }
			>
				<div
					className="column-layout-panel__count"
					role="presentation"
					onPointerUp={ commitColumnCount }
					onKeyUp={ commitColumnCount }
					onBlur={ commitColumnCount }
				>
					<RangeControl
						label={ __(
							'Columns',
							'uplifters-site-builder-blocks'
						) }
						value={ pendingCount ?? columnCount }
						onChange={ ( value ) => {
							const count = Math.round( Number( value ) );

							if (
								hasValue( value ) &&
								Number.isFinite( count )
							) {
								setPendingCount(
									Math.min(
										maxColumns,
										Math.max( MIN_COLUMNS, count )
									)
								);
							}
						} }
						min={ MIN_COLUMNS }
						max={ maxColumns }
						step={ 1 }
						help={ __(
							'Lowering it removes the last columns, empty ones first.',
							'uplifters-site-builder-blocks'
						) }
						__nextHasNoMarginBottom
					/>
				</div>
			</PanelBody>

			<PanelBody
				title={ __( 'Stacking and Order', 'uplifters-site-builder-blocks' ) }
				{ ...settingsPanel( 'stackingOrder' ) }
			>
				<ToggleControl
					label={ __(
						'Mobile Stack',
						'uplifters-site-builder-blocks'
					) }
					checked={ !! mobileStack }
					onChange={ ( value ) =>
						setAttributes( { mobileStack: value } )
					}
					help={ __(
						'Columns stack on mobile.',
						'uplifters-site-builder-blocks'
					) }
					__nextHasNoMarginBottom
				/>

				{ columnCount > 1 && (
					<PanelBody
						className="column-layout-subpanel"
						title={ __( 'Order', 'uplifters-site-builder-blocks' ) }
						opened={ isOrderOpen }
						onToggle={ () => setIsOrderOpen( ! isOrderOpen ) }
					>
						<DeviceBadge label={ deviceLabel } />

						<ResponsiveOrderControl
							sequence={ orderSequence }
							labels={ columnLabels }
							deviceLabel={ deviceLabel }
							onChange={ setOrderForDevice }
							showLabel={ false }
							help={ __(
								'Move a column. Each device keeps its own order.',
								'uplifters-site-builder-blocks'
							) }
						/>
					</PanelBody>
				) }

				<p className="column-layout-panel__note column-layout-panel__note--after">
					{ __(
						'Width, height and styles are set per column.',
						'uplifters-site-builder-blocks'
					) }
				</p>
			</PanelBody>

			<PanelBody
				className="column-layout-column-width"
				title={ __( 'Column Width', 'uplifters-site-builder-blocks' ) }
				{ ...settingsPanel( 'width' ) }
			>
				<DeviceBadge label={ deviceLabel } />

				<ColumnPanelHead
					{ ...head }
					shownRef={ widthShownRef }
					note={ pickNote }
					actions={ deleteColumnButton }
				/>

				{ /* The row as it is now; a click on a segment picks. */ }
				{ ! isMobileStacked && (
					<div
						className="column-layout-panel__bar"
						aria-hidden="true"
					>
						{ normalizedWidths.map( ( value, position ) => (
							// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the picker above does the same for keyboards.
							<span
								key={ `bar-${ position }` }
								className={
									'column-layout-panel__bar-segment' +
									( position === activePosition
										? ' is-current'
										: '' )
								}
								style={ {
									flex:
										value > 0
											? `${ value } 1 0%`
											: '0 0 auto',
								} }
								onClick={ () =>
									setPickedSlot( orderSequence[ position ] )
								}
							>
								{ getWidthLabel( value ) }
							</span>
						) ) }
					</div>
				) }

				{ sliderHead( widthLabel, {
					label: __( 'Fit', 'uplifters-site-builder-blocks' ),
					checked: 0 === activeWidth,
					onChange: ( fit ) =>
						setActiveDeviceWidths(
							getWidthsWithFit(
								normalizedWidths,
								activePosition,
								!! fit
							)
						),
				} ) }

				{ activeWidth > 0 && canSlideWidth && (
					<RangeControl
						label={ widthLabel }
						hideLabelFromVision
						value={ Math.round( activeWidth ) }
						onChange={ ( value ) =>
							setActiveDeviceWidths(
								getWidthsWithShare(
									normalizedWidths,
									activePosition,
									value
								)
							)
						}
						min={ MIN_COLUMN_SHARE }
						max={ widthMax }
						step={ 1 }
						__nextHasNoMarginBottom
					/>
				) }

				<p className="column-layout-panel__note column-layout-panel__note--after">
					{ widthNote }
					{ isMobileStacked &&
						` ${ __(
							'Mobile Stack is on: columns are full width here.',
							'uplifters-site-builder-blocks'
						) }` }
				</p>
			</PanelBody>

			<PanelBody
				className="column-layout-column-height"
				title={ __( 'Column Height', 'uplifters-site-builder-blocks' ) }
				{ ...settingsPanel( 'height' ) }
			>
				<DeviceBadge label={ deviceLabel } />

				<ColumnPanelHead
					{ ...head }
					shownRef={ heightShownRef }
					note={ pickNote }
					actions={ deleteColumnButton }
				/>

				{ /* Turning Auto off keeps the column where it is now. */ }
				{ sliderHead( heightLabel, {
					label: __( 'Auto', 'uplifters-site-builder-blocks' ),
					checked: isHeightAuto,
					onChange: ( auto ) =>
						setColumnHeight( auto ? null : sliderHeight ),
				} ) }

				<RangeControl
					className={
						'column-layout-panel__height' +
						( isHeightAuto ? ' is-auto' : '' )
					}
					label={ heightLabel }
					hideLabelFromVision
					value={ sliderHeight }
					onChange={ ifNumber( setColumnHeight ) }
					min={ 0 }
					max={ Math.max(
						MAX_COLUMN_HEIGHT,
						Math.ceil( sliderHeight )
					) }
					step={ 1 }
					__nextHasNoMarginBottom
				/>

				<p className="column-layout-panel__note column-layout-panel__note--after">
					{ __(
						'Auto fits the row. Taller text scrolls; images shrink to fit.',
						'uplifters-site-builder-blocks'
					) }
				</p>
			</PanelBody>
		</InspectorControls>
	);
}
