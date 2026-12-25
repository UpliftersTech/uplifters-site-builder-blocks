/*
 * The Row Layout's Settings tab: Row Count, Row Order, and the picked
 * row's Row Width and Row Height on the device being edited.
 */
import { __ } from '@wordpress/i18n';
import { InspectorControls } from '@wordpress/block-editor';
import { PanelBody, RangeControl, ToggleControl } from '@wordpress/components';
import { trash } from '@wordpress/icons';
import ResponsiveOrderControl from '../../blocks-section-responsive-order/responsive-order';
import {
	FALLBACK_ROW_HEIGHT,
	FULL_ROW_WIDTH,
	MAX_ROW_HEIGHT,
	MIN_ROWS,
	MIN_ROW_WIDTH,
	compactRowLists,
	hasValue,
	toRowHeight,
	toRowWidth,
} from './helpers';
import { PickedAction, RowPanelHead } from './sidebar';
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
	device,
	deviceLabel,
	settingsPanel,
	head,
	rowCount,
	maxRows,
	pendingCount,
	setPendingCount,
	removeSlots,
	rowHeightsObject,
	rowWidthsObject,
	orderSequence,
	rowLabels,
	setOrderForDevice,
	widthShownRef,
	heightShownRef,
	activeSlot,
	measuredKey,
} ) {
	// The picked row's height (null: Auto) or width (100: full) on the device.
	const setRowEntry = ( key, lists, toValue ) => ( value ) => {
		const list = [ ...lists[ device ] ];

		list[ activeSlot - 1 ] = toValue( value );
		setAttributes( {
			[ key ]: compactRowLists( { ...lists, [ device ]: list }, toValue ),
		} );
	};
	const setRowHeight = setRowEntry(
		'rowHeights',
		rowHeightsObject,
		toRowHeight
	);
	const setRowWidth = setRowEntry( 'rowWidths', rowWidthsObject, toRowWidth );

	// An Auto row's slider starts from the height it has now (measured), so
	// moving it does not make the row jump.
	const measuredHeights = measuredKey
		? measuredKey.split( ',' ).map( Number )
		: [];
	const activeHeight = rowHeightsObject[ device ][ activeSlot - 1 ] ?? null;
	const isHeightAuto = activeHeight === null;
	const sliderHeight = isHeightAuto
		? ( measuredHeights[ activeSlot - 1 ] ?? FALLBACK_ROW_HEIGHT )
		: activeHeight;
	const activeWidth = rowWidthsObject[ device ][ activeSlot - 1 ] ?? null;

	// The count slider let go (on its way it passes every smaller count, which
	// would delete rows): new rows join at the end of every order; fewer drops
	// the last rows, the empty ones first.
	const commitRowCount = () => {
		if ( pendingCount === null ) {
			return;
		}

		const next = Math.min(
			maxRows,
			Math.max(
				MIN_ROWS,
				Math.round( Number( pendingCount ) ) || MIN_ROWS
			)
		);

		setPendingCount( null );

		if ( next > rowCount ) {
			setAttributes( { rows: next } );
		} else if ( next < rowCount ) {
			removeSlots(
				Array.from(
					{ length: rowCount - next },
					( ignored, index ) => next + index + 1
				)
			);
		}
	};

	const heightLabel = __( 'Height (px)', 'uplifters-site-builder-blocks' );
	const pickNote = __(
		'Pick a row with its three-dot button.',
		'uplifters-site-builder-blocks'
	);
	const deleteRowButton = (
		<PickedAction
			label={ __( 'Delete row', 'uplifters-site-builder-blocks' ) }
			icon={ trash }
			isDestructive
			disabled={ rowCount <= MIN_ROWS }
			onClick={ () => removeSlots( [ activeSlot ] ) }
		/>
	);

	return (
		<InspectorControls group="settings">
			<PanelBody
				title={ __( 'Row Count', 'uplifters-site-builder-blocks' ) }
				{ ...settingsPanel( 'count' ) }
			>
				<div
					className="row-layout-panel__count"
					role="presentation"
					onPointerUp={ commitRowCount }
					onKeyUp={ commitRowCount }
					onBlur={ commitRowCount }
				>
					<RangeControl
						label={ __( 'Rows', 'uplifters-site-builder-blocks' ) }
						value={ pendingCount ?? rowCount }
						onChange={ ( value ) => {
							const count = Math.round( Number( value ) );

							if (
								hasValue( value ) &&
								Number.isFinite( count )
							) {
								setPendingCount(
									Math.min(
										maxRows,
										Math.max( MIN_ROWS, count )
									)
								);
							}
						} }
						min={ MIN_ROWS }
						max={ maxRows }
						step={ 1 }
						help={ __(
							'Lowering it removes the last rows, empty ones first.',
							'uplifters-site-builder-blocks'
						) }
						__nextHasNoMarginBottom
					/>
				</div>
			</PanelBody>

			<PanelBody
				title={ __( 'Row Order', 'uplifters-site-builder-blocks' ) }
				{ ...settingsPanel( 'rowOrder' ) }
			>
				<DeviceBadge label={ deviceLabel } />

				{ rowCount > 1 ? (
					<ResponsiveOrderControl
						sequence={ orderSequence }
						labels={ rowLabels }
						deviceLabel={ deviceLabel }
						onChange={ setOrderForDevice }
						showLabel={ false }
						help={ __(
							'Move a row up or down. Each device keeps its own order.',
							'uplifters-site-builder-blocks'
						) }
					/>
				) : (
					<p className="row-layout-panel__note">
						{ __(
							'Add a second row to arrange them.',
							'uplifters-site-builder-blocks'
						) }
					</p>
				) }

				<p className="row-layout-panel__note row-layout-panel__note--after">
					{ __(
						'Width, height and styles are set per row.',
						'uplifters-site-builder-blocks'
					) }
				</p>
			</PanelBody>

			<PanelBody
				className="row-layout-row-width"
				title={ __( 'Row Width', 'uplifters-site-builder-blocks' ) }
				{ ...settingsPanel( 'width' ) }
			>
				<DeviceBadge label={ deviceLabel } />

				<RowPanelHead
					{ ...head }
					shownRef={ widthShownRef }
					note={ pickNote }
					actions={ deleteRowButton }
				/>

				<RangeControl
					label={ __( 'Width (%)', 'uplifters-site-builder-blocks' ) }
					value={ activeWidth ?? FULL_ROW_WIDTH }
					onChange={ ifNumber( setRowWidth ) }
					min={ MIN_ROW_WIDTH }
					max={ FULL_ROW_WIDTH }
					step={ 1 }
					help={ __(
						'100% is full width. A narrower row is centred.',
						'uplifters-site-builder-blocks'
					) }
					__nextHasNoMarginBottom
				/>
			</PanelBody>

			<PanelBody
				className="row-layout-row-height"
				title={ __( 'Row Height', 'uplifters-site-builder-blocks' ) }
				{ ...settingsPanel( 'height' ) }
			>
				<DeviceBadge label={ deviceLabel } />

				<RowPanelHead
					{ ...head }
					shownRef={ heightShownRef }
					note={ pickNote }
					actions={ deleteRowButton }
				/>

				{ /* Turning Auto off keeps the row where it is now. */ }
				<div className="row-layout-panel__head">
					<span className="row-layout-panel__head-name">
						{ heightLabel }
					</span>
					<ToggleControl
						className="row-layout-panel__head-toggle"
						label={ __( 'Auto', 'uplifters-site-builder-blocks' ) }
						checked={ isHeightAuto }
						onChange={ ( auto ) =>
							setRowHeight( auto ? null : sliderHeight )
						}
						__nextHasNoMarginBottom
					/>
				</div>

				<RangeControl
					className={
						'row-layout-panel__height' +
						( isHeightAuto ? ' is-auto' : '' )
					}
					label={ heightLabel }
					hideLabelFromVision
					value={ sliderHeight }
					onChange={ ifNumber( setRowHeight ) }
					min={ 0 }
					max={ Math.max(
						MAX_ROW_HEIGHT,
						Math.ceil( sliderHeight )
					) }
					step={ 1 }
					__nextHasNoMarginBottom
				/>

				<p className="row-layout-panel__note row-layout-panel__note--after">
					{ __(
						'Auto fits the content. Taller text scrolls; images shrink to fit.',
						'uplifters-site-builder-blocks'
					) }
				</p>
			</PanelBody>
		</InspectorControls>
	);
}
