/*
 * The Row Layout's Styles tab: the picked row's Row Styles (background,
 * corners, shadow per device), and the layout's own Layout Spacing,
 * Layout Border and Layout Colors. From a row's three-dot button Row Styles shows alone;
 * from the layout's own tab it is left out.
 */
import { __, sprintf } from '@wordpress/i18n';
import { InspectorControls } from '@wordpress/block-editor';
import { PanelBody, RangeControl, ToggleControl } from '@wordpress/components';
import { copy, trash } from '@wordpress/icons';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';
import {
	DEFAULT_SHADOW_COLOR,
	DEVICE_LABELS,
	EMPTY_SHADOW,
	MAX_ROW_RADIUS,
	ROW_STYLE_NONE,
	compactRowStyles,
	getPxNumber,
	getRowLook,
	getRowValue,
	hasValue,
	isEmptyRowStyle,
	isPlainObject,
	sanitizeRowColor,
	toShadow,
} from './helpers';
import { InheritNote, PickedAction, RowPanelHead } from './sidebar';
import DeviceBadge from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/device-badge';

export default function StylesPanels( {
	attributes,
	setAttributes,
	device,
	deviceLabel,
	stylesPanel,
	head,
	stylesShownRef,
	isLayoutStylesOnly,
	isRowStylesOnly,
	activeSlot,
	styleList,
	rowCount,
	isShadowOpen,
	setIsShadowOpen,
	padding,
	margin,
	borderRadius,
	backgroundColor,
	dividerGap,
} ) {
	const activeEntry = styleList[ activeSlot - 1 ] || null;
	const activeLook = getRowLook( activeEntry, device );

	const setForDevice = ( key, value ) =>
		setAttributes( {
			[ key ]: { ...( attributes[ key ] || {} ), [ device ]: value },
		} );

	const writeRowStyle = ( slot, entry ) => {
		const next = Array.from(
			{ length: Math.max( styleList.length, slot ) },
			( ignored, index ) => styleList[ index ] || null
		);

		next[ slot - 1 ] = entry;
		setAttributes( { rowStyles: compactRowStyles( next ) } );
	};

	// The picked row's value of `prop` on the device; undefined drops it, so
	// the device takes the larger device's again.
	const setRowStyleValue = ( prop, value ) => {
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

		writeRowStyle( activeSlot, entry );
	};

	// Nothing of `prop` on the device: "none" over a larger device's.
	const clearRowStyleValue = ( prop ) => {
		const inherited = getRowValue( activeEntry, prop, device, true ).value;

		setRowStyleValue(
			prop,
			hasValue( inherited ) && inherited !== ROW_STYLE_NONE
				? ROW_STYLE_NONE
				: undefined
		);
	};

	const setRowBackground = ( color ) => {
		const safe = sanitizeRowColor( color );

		if ( safe ) {
			setRowStyleValue( 'backgroundColor', safe );
		} else {
			clearRowStyleValue( 'backgroundColor' );
		}
	};

	// 0 is kept only where it takes away a larger device's corners.
	const setRowRadius = ( value ) => {
		const radius = Math.max( 0, Math.round( Number( value ) || 0 ) );
		const inherited = Number(
			getRowValue( activeEntry, 'borderRadius', device, true ).value
		);

		setRowStyleValue(
			'borderRadius',
			radius > 0 || inherited > 0 ? radius : undefined
		);
	};

	const setRowClip = ( clip ) => {
		const entry = isPlainObject( activeEntry ) ? { ...activeEntry } : {};

		if ( clip ) {
			delete entry.clip;
		} else {
			entry.clip = false;
		}

		writeRowStyle( activeSlot, entry );
	};

	// The Shadow sliders: all four back at 0 is no shadow on the device; a
	// color alone is kept for the next shadow.
	const shownShadow = activeLook.shadow || EMPTY_SHADOW;
	const setShadowPart = ( part, value ) => {
		const next = toShadow( {
			...shownShadow,
			[ part ]:
				'color' === part
					? sanitizeRowColor( value ) || DEFAULT_SHADOW_COLOR
					: Number( value ) || 0,
		} );

		if (
			'color' !== part &&
			! next.x &&
			! next.y &&
			! next.blur &&
			! next.spread
		) {
			clearRowStyleValue( 'shadow' );
		} else {
			setRowStyleValue( 'shadow', next );
		}
	};

	// The picked row's styles, every device, given to every row.
	const copyStyleToAllRows = () => {
		const entry = isEmptyRowStyle( activeEntry ) ? null : activeEntry;

		setAttributes( {
			rowStyles: compactRowStyles(
				Array.from( { length: rowCount }, () =>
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
			onReset={ () => setRowStyleValue( prop, undefined ) }
		/>
	);

	// A px slider of a per-device attribute (padding, gaps, radius).
	const pxRange = ( label, key, value, fallback, max, help ) => (
		<RangeControl
			label={ label }
			value={ getPxNumber( value, fallback ) }
			min={ 0 }
			max={ max }
			step={ 1 }
			onChange={ ( next ) => setForDevice( key, `${ next }px` ) }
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
					className="row-layout-row-styles"
					title={ __( 'Row Styles', 'uplifters-site-builder-blocks' ) }
					{ ...stylesPanel( 'rowStyles' ) }
				>
					<DeviceBadge label={ deviceLabel } />

					<RowPanelHead
						{ ...head }
						shownRef={ stylesShownRef }
						note={
							<>
								{ __(
									'Pick a row to style with its three-dot button.',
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
										'Give every row these styles',
										'uplifters-site-builder-blocks'
									) }
									icon={ copy }
									disabled={
										rowCount < 2 ||
										isEmptyRowStyle( activeEntry )
									}
									onClick={ copyStyleToAllRows }
								/>
								<PickedAction
									label={ __(
										"Remove this row's styles (every device)",
										'uplifters-site-builder-blocks'
									) }
									icon={ trash }
									isDestructive
									disabled={ isEmptyRowStyle( activeEntry ) }
									onClick={ () =>
										writeRowStyle( activeSlot, null )
									}
								/>
							</>
						}
					/>

					<div className="row-layout-panel__style-group">
						<p className="row-layout-panel__style-label">
							{ __(
								'Background Color',
								'uplifters-site-builder-blocks'
							) }
						</p>
						<ColorPalette
							value={ activeLook.backgroundColor }
							onChange={ setRowBackground }
							enableAlpha
						/>
						{ inheritNote( 'backgroundColor' ) }
					</div>

					<div className="row-layout-panel__style-group">
						<RangeControl
							label={ __(
								'Border Radius (px)',
								'uplifters-site-builder-blocks'
							) }
							value={ activeLook.borderRadius }
							onChange={ setRowRadius }
							min={ 0 }
							max={ Math.max(
								MAX_ROW_RADIUS,
								activeLook.borderRadius
							) }
							step={ 1 }
							withInputField
							__nextHasNoMarginBottom
						/>
						{ inheritNote( 'borderRadius' ) }
						{ hasAnyRadius && (
							<ToggleControl
								className="row-layout-panel__clip"
								label={ __(
									'Round the content too',
									'uplifters-site-builder-blocks'
								) }
								checked={ activeLook.clip }
								onChange={ setRowClip }
								help={ __(
									'Clips the content to the corners. Turn off if a dropdown gets cut.',
									'uplifters-site-builder-blocks'
								) }
								__nextHasNoMarginBottom
							/>
						) }
					</div>

					<div className="row-layout-panel__style-group row-layout-panel__style-group--shadow">
						<PanelBody
							className="row-layout-subpanel row-layout-subpanel--flush"
							title={ __( 'Shadow', 'uplifters-site-builder-blocks' ) }
							opened={ isShadowOpen }
							onToggle={ () => setIsShadowOpen( ! isShadowOpen ) }
						>
							{ /* Range bars only, at 0 without a shadow. */ }
							<div className="row-layout-panel__shadow">
								<p className="row-layout-panel__note">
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

								<p className="row-layout-panel__style-label">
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

			{ ! isRowStylesOnly && (
				<>
					<PanelBody
						title={ __( 'Layout Spacing', 'uplifters-site-builder-blocks' ) }
						{ ...stylesPanel( 'spacing' ) }
					>
						<DeviceBadge label={ deviceLabel } />

						{ pxRange(
							__( 'Padding', 'uplifters-site-builder-blocks' ),
							'padding',
							padding,
							5,
							120,
							__(
								'Space inside the layout.',
								'uplifters-site-builder-blocks'
							)
						) }

						{ pxRange(
							__(
								'Divider Gap',
								'uplifters-site-builder-blocks'
							),
							'dividerGap',
							dividerGap,
							5,
							120,
							__(
								'Space between rows.',
								'uplifters-site-builder-blocks'
							)
						) }

						{ pxRange(
							__( 'Margin', 'uplifters-site-builder-blocks' ),
							'margin',
							margin,
							0,
							120,
							__(
								'Space around the layout.',
								'uplifters-site-builder-blocks'
							)
						) }
					</PanelBody>

					<PanelBody
						title={ __( 'Layout Border', 'uplifters-site-builder-blocks' ) }
						{ ...stylesPanel( 'border' ) }
					>
						<DeviceBadge label={ deviceLabel } />

						{ pxRange(
							__(
								'Border Radius',
								'uplifters-site-builder-blocks'
							),
							'borderRadius',
							borderRadius,
							0,
							100,
							__(
								'Corner rounding.',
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
							value={ backgroundColor }
							onChange={ ( color ) =>
								setForDevice( 'backgroundColor', color || '' )
							}
							enableAlpha
						/>
					</PanelBody>
				</>
			) }
		</InspectorControls>
	);
}
