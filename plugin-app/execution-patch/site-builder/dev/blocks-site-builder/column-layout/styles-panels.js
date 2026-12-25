/*
 * The Column Layout's Styles tab: the picked column's Column Styles
 * (background, corners, shadow per device), and the layout's own Layout
 * Spacing and Layout Colors. From a column's three-dot button Column Styles
 * shows alone; from the layout's own tab it is left out.
 */
import { __, sprintf } from '@wordpress/i18n';
import { InspectorControls } from '@wordpress/block-editor';
import { PanelBody, RangeControl, ToggleControl } from '@wordpress/components';
import { copy, trash } from '@wordpress/icons';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';
import {
	COLUMN_STYLE_NONE,
	DEFAULT_SHADOW_COLOR,
	DEVICE_LABELS,
	EMPTY_SHADOW,
	MAX_COLUMN_RADIUS,
	compactColumnStyles,
	getColumnLook,
	getColumnValue,
	hasValue,
	isEmptyColumnStyle,
	isPlainObject,
	sanitizeColumnColor,
	toShadow,
} from './helpers';
import { ColumnPanelHead, InheritNote, PickedAction } from './sidebar';
import DeviceBadge from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/device-badge';

export default function StylesPanels( {
	setAttributes,
	device,
	deviceLabel,
	stylesPanel,
	head,
	stylesShownRef,
	isLayoutStylesOnly,
	isColumnStylesOnly,
	activeSlot,
	styleList,
	columnCount,
	isShadowOpen,
	setIsShadowOpen,
	paddingObj,
	gapObj,
	marginObj,
	backgroundColorObj,
	setForDevice,
} ) {
	const activeEntry = styleList[ activeSlot - 1 ] || null;
	const activeLook = getColumnLook( activeEntry, device );

	const writeColumnStyle = ( slot, entry ) => {
		const next = Array.from(
			{ length: Math.max( styleList.length, slot ) },
			( ignored, index ) => styleList[ index ] || null
		);

		next[ slot - 1 ] = entry;
		setAttributes( { columnStyles: compactColumnStyles( next ) } );
	};

	// The picked column's value of `prop` on the device; undefined drops it,
	// so the device takes the larger device's again.
	const setColumnStyleValue = ( prop, value ) => {
		const entry = {
			...( isPlainObject( activeEntry ) ? activeEntry : {} ),
		};
		const values = {
			...( isPlainObject( entry[ prop ] ) ? entry[ prop ] : {} ),
		};

		if ( value === undefined ) {
			delete values[ device ];
		} else {
			values[ device ] = value;
		}

		if ( Object.keys( values ).length ) {
			entry[ prop ] = values;
		} else {
			delete entry[ prop ];
		}

		writeColumnStyle( activeSlot, entry );
	};

	// Nothing of `prop` on the device: "none" over a larger device's.
	const clearColumnStyleValue = ( prop ) => {
		const inherited = getColumnValue(
			activeEntry,
			prop,
			device,
			true
		).value;

		setColumnStyleValue(
			prop,
			hasValue( inherited ) && inherited !== COLUMN_STYLE_NONE
				? COLUMN_STYLE_NONE
				: undefined
		);
	};

	const setColumnBackground = ( color ) => {
		const safe = sanitizeColumnColor( color );

		if ( safe ) {
			setColumnStyleValue( 'backgroundColor', safe );
		} else {
			clearColumnStyleValue( 'backgroundColor' );
		}
	};

	// 0 is kept only where it takes away a larger device's corners.
	const setColumnRadius = ( value ) => {
		const radius = Math.max( 0, Math.round( Number( value ) || 0 ) );
		const inherited = Number(
			getColumnValue( activeEntry, 'borderRadius', device, true ).value
		);

		setColumnStyleValue(
			'borderRadius',
			radius > 0 || inherited > 0 ? radius : undefined
		);
	};

	const setColumnClip = ( clip ) => {
		const entry = isPlainObject( activeEntry ) ? { ...activeEntry } : {};

		if ( clip ) {
			delete entry.clip;
		} else {
			entry.clip = false;
		}

		writeColumnStyle( activeSlot, entry );
	};

	// The Shadow sliders: all four back at 0 is no shadow on the device; a
	// color alone is kept for the next shadow.
	const shownShadow = activeLook.shadow || EMPTY_SHADOW;
	const setShadowPart = ( part, value ) => {
		const next = toShadow( {
			...shownShadow,
			[ part ]:
				'color' === part
					? sanitizeColumnColor( value ) || DEFAULT_SHADOW_COLOR
					: Number( value ) || 0,
		} );

		if (
			'color' !== part &&
			! next.x &&
			! next.y &&
			! next.blur &&
			! next.spread
		) {
			clearColumnStyleValue( 'shadow' );
		} else {
			setColumnStyleValue( 'shadow', next );
		}
	};

	// The picked column's styles, every device, given to every column.
	const copyStyleToAllColumns = () => {
		const entry = isEmptyColumnStyle( activeEntry ) ? null : activeEntry;

		setAttributes( {
			columnStyles: compactColumnStyles(
				Array.from( { length: columnCount }, () =>
					entry ? JSON.parse( JSON.stringify( entry ) ) : null
				)
			),
		} );
	};

	const hasAnyRadius =
		isPlainObject( activeEntry ) &&
		isPlainObject( activeEntry.borderRadius ) &&
		Object.values( activeEntry.borderRadius ).some(
			( value ) => Number( value ) > 0
		);

	const inheritNote = ( prop ) => (
		<InheritNote
			entry={ activeEntry }
			prop={ prop }
			device={ device }
			onReset={ () => setColumnStyleValue( prop, undefined ) }
		/>
	);

	// A slider of a per-device number attribute (padding, gap, margin).
	const numberRange = ( label, key, values, max, help ) => (
		<RangeControl
			label={ label }
			value={ values[ device ] }
			onChange={ ( value ) =>
				setForDevice( key, values, Number( value ) || 0 )
			}
			min={ 0 }
			max={ max }
			help={ help }
		/>
	);

	const shadowSliders = [
		[ 'x', __( 'Horizontal (px)', 'uplifters-site-builder-blocks' ), -50 ],
		[ 'y', __( 'Vertical (px)', 'uplifters-site-builder-blocks' ), -50 ],
		[ 'blur', __( 'Blur (px)', 'uplifters-site-builder-blocks' ), 0, 100 ],
		[ 'spread', __( 'Spread (px)', 'uplifters-site-builder-blocks' ), -50 ],
	];

	return (
		<InspectorControls group="styles">
			{ ! isLayoutStylesOnly && (
				<PanelBody
					className="column-layout-column-styles"
					title={ __( 'Column Styles', 'uplifters-site-builder-blocks' ) }
					{ ...stylesPanel( 'columnStyles' ) }
				>
					<DeviceBadge label={ deviceLabel } />

					<ColumnPanelHead
						{ ...head }
						shownRef={ stylesShownRef }
						note={
							<>
								{ __(
									'Pick a column to style with its three-dot button.',
									'uplifters-site-builder-blocks'
								) }{ ' ' }
								{ 'desktop' !== device &&
									sprintf(
										/* translators: 1: the device being edited, 2: the next larger device. */
										__(
											'%1$s uses %2$s styles until changed.',
											'uplifters-site-builder-blocks'
										),
										deviceLabel,
										'mobile' === device
											? DEVICE_LABELS.tablet
											: DEVICE_LABELS.desktop
									) }
							</>
						}
						actions={
							<>
								<PickedAction
									label={ __(
										'Give every column these styles',
										'uplifters-site-builder-blocks'
									) }
									icon={ copy }
									disabled={
										columnCount < 2 ||
										isEmptyColumnStyle( activeEntry )
									}
									onClick={ copyStyleToAllColumns }
								/>
								<PickedAction
									label={ __(
										"Remove this column's styles (every device)",
										'uplifters-site-builder-blocks'
									) }
									icon={ trash }
									isDestructive
									disabled={ isEmptyColumnStyle(
										activeEntry
									) }
									onClick={ () =>
										writeColumnStyle( activeSlot, null )
									}
								/>
							</>
						}
					/>

					<div className="column-layout-panel__style-group">
						<p className="column-layout-panel__style-label">
							{ __(
								'Background Color',
								'uplifters-site-builder-blocks'
							) }
						</p>
						<ColorPalette
							value={ activeLook.backgroundColor }
							onChange={ setColumnBackground }
							enableAlpha
						/>
						{ inheritNote( 'backgroundColor' ) }
					</div>

					<div className="column-layout-panel__style-group">
						<RangeControl
							label={ __(
								'Border Radius (px)',
								'uplifters-site-builder-blocks'
							) }
							value={ activeLook.borderRadius }
							onChange={ setColumnRadius }
							min={ 0 }
							max={ Math.max(
								MAX_COLUMN_RADIUS,
								activeLook.borderRadius
							) }
							step={ 1 }
							withInputField
							__nextHasNoMarginBottom
						/>
						{ inheritNote( 'borderRadius' ) }
						{ hasAnyRadius && (
							<ToggleControl
								className="column-layout-panel__clip"
								label={ __(
									'Round the content too',
									'uplifters-site-builder-blocks'
								) }
								checked={ activeLook.clip }
								onChange={ setColumnClip }
								help={ __(
									'Clips the content to the corners. Turn off if a dropdown gets cut.',
									'uplifters-site-builder-blocks'
								) }
								__nextHasNoMarginBottom
							/>
						) }
					</div>

					<div className="column-layout-panel__style-group column-layout-panel__style-group--shadow">
						<PanelBody
							className="column-layout-subpanel column-layout-subpanel--flush"
							title={ __( 'Shadow', 'uplifters-site-builder-blocks' ) }
							opened={ isShadowOpen }
							onToggle={ () => setIsShadowOpen( ! isShadowOpen ) }
						>
							{ /* Range bars only, at 0 without a shadow. */ }
							<div className="column-layout-panel__shadow">
								<p className="column-layout-panel__note">
									{ __(
										'Move a slider to add a shadow.',
										'uplifters-site-builder-blocks'
									) }
								</p>

								{ shadowSliders.map(
									( [ part, label, min, max = 50 ] ) => (
										<RangeControl
											key={ part }
											label={ label }
											value={ shownShadow[ part ] }
											onChange={ ( value ) =>
												setShadowPart( part, value )
											}
											min={ min }
											max={ max }
											step={ 1 }
											withInputField
											__nextHasNoMarginBottom
										/>
									)
								) }

								{ inheritNote( 'shadow' ) }

								<p className="column-layout-panel__style-label">
									{ __(
										'Shadow Color',
										'uplifters-site-builder-blocks'
									) }
								</p>
								<ColorPalette
									value={ shownShadow.color }
									onChange={ ( color ) =>
										setShadowPart( 'color', color )
									}
									enableAlpha
									clearable={ false }
								/>
							</div>
						</PanelBody>
					</div>
				</PanelBody>
			) }

			{ ! isColumnStylesOnly && (
				<>
					<PanelBody
						title={ __( 'Layout Spacing', 'uplifters-site-builder-blocks' ) }
						{ ...stylesPanel( 'spacing' ) }
					>
						<DeviceBadge label={ deviceLabel } />

						{ numberRange(
							__( 'Padding', 'uplifters-site-builder-blocks' ),
							'padding',
							paddingObj,
							200,
							__(
								'Space inside the layout.',
								'uplifters-site-builder-blocks'
							)
						) }

						{ numberRange(
							__( 'Gap', 'uplifters-site-builder-blocks' ),
							'gap',
							gapObj,
							100,
							__(
								'Space between columns.',
								'uplifters-site-builder-blocks'
							)
						) }

						{ numberRange(
							__( 'Margin', 'uplifters-site-builder-blocks' ),
							'margin',
							marginObj,
							200,
							__(
								'Space around the layout.',
								'uplifters-site-builder-blocks'
							)
						) }
					</PanelBody>

					<PanelBody
						title={ __( 'Layout Colors', 'uplifters-site-builder-blocks' ) }
						{ ...stylesPanel( 'colors' ) }
					>
						<DeviceBadge label={ deviceLabel } />

						<p>
							{ __(
								'Background Color',
								'uplifters-site-builder-blocks'
							) }
						</p>
						<ColorPalette
							value={ backgroundColorObj[ device ] }
							onChange={ ( value ) =>
								setForDevice(
									'backgroundColor',
									backgroundColorObj,
									value || ''
								)
							}
							enableAlpha
						/>
					</PanelBody>
				</>
			) }
		</InspectorControls>
	);
}
