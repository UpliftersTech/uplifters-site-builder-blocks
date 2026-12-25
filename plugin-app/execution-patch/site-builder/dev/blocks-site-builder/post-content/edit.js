import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import { InspectorControls, useBlockProps } from '@wordpress/block-editor';
import { BaseControl, PanelBody, RangeControl, ToggleControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';
import { FontFamilyControl, getFontFamilyCss } from '../../../../../dev-focal/editor-panel/inspector-panel/fonts-family/font-family-control';
import DeviceBadge from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/device-badge';
import { deviceValue } from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/device-value';
import { useGlobalResponsiveDevice } from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/responsive-device-register';

const DEVICE_LABELS = {
	desktop: __( 'Desktop', 'uplifters-site-builder-blocks' ),
	tablet: __( 'Tablet', 'uplifters-site-builder-blocks' ),
	mobile: __( 'Mobile', 'uplifters-site-builder-blocks' ),
};

/*
 * A template has no post to show, so the canvas holds the place of the body.
 * The real content comes from render.php. What is not set here is the theme's.
 */
function Editor( { attributes, setAttributes } ) {
	const device = useGlobalResponsiveDevice();
	const badge = <DeviceBadge label={ DEVICE_LABELS[ device ] || DEVICE_LABELS.desktop } />;
	const shown = ( key ) => deviceValue( attributes[ key ], device, undefined );
	const setForDevice = ( key, value ) => setAttributes( { [ key ]: { ...attributes[ key ], [ device ]: value ?? '' } } );

	const colorControl = ( label, key ) => (
		<BaseControl>
			<BaseControl.VisualLabel>{ label }</BaseControl.VisualLabel>
			<ColorPalette aria-label={ label } value={ shown( key ) } onChange={ ( value ) => setForDevice( key, value ) } enableAlpha />
		</BaseControl>
	);

	const blockProps = useBlockProps( {
		className: 'uplifters-site-builder-blocks-post-content-placeholder',
	} );

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody title={ __( 'Page Links', 'uplifters-site-builder-blocks' ) } initialOpen>
					<ToggleControl
						label={ __( 'Show page links', 'uplifters-site-builder-blocks' ) }
						help={ __( 'Links to the other pages, under a post split into pages with the Page Break block.', 'uplifters-site-builder-blocks' ) }
						checked={ attributes.showPageLinks }
						onChange={ ( value ) => setAttributes( { showPageLinks: value } ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody title={ __( 'Typography', 'uplifters-site-builder-blocks' ) } initialOpen={ false }>
					{ badge }
					<FontFamilyControl value={ shown( 'fontFamily' ) } onChange={ ( value ) => setForDevice( 'fontFamily', value ) } />
					<RangeControl
						label={ __( 'Font Size (px)', 'uplifters-site-builder-blocks' ) }
						help={ __( 'Empty is your theme\'s size.', 'uplifters-site-builder-blocks' ) }
						value={ shown( 'fontSize' ) }
						onChange={ ( value ) => setForDevice( 'fontSize', value ) }
						min={ 12 }
						max={ 40 }
						allowReset
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Line Height', 'uplifters-site-builder-blocks' ) }
						value={ shown( 'lineHeight' ) }
						onChange={ ( value ) => setForDevice( 'lineHeight', value ) }
						min={ 1 }
						max={ 3 }
						step={ 0.1 }
						allowReset
						__nextHasNoMarginBottom
					/>
				</PanelBody>
				<PanelBody title={ __( 'Colors', 'uplifters-site-builder-blocks' ) } initialOpen={ false }>
					{ badge }
					{ colorControl( __( 'Text', 'uplifters-site-builder-blocks' ), 'textColor' ) }
					{ colorControl( __( 'Links', 'uplifters-site-builder-blocks' ), 'linkColor' ) }
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				<p className="uplifters-site-builder-blocks-post-content-placeholder-label">
					{ __( 'Post Content', 'uplifters-site-builder-blocks' ) }
				</p>
				<p
					style={ {
						color: shown( 'textColor' ),
						fontFamily: getFontFamilyCss( shown( 'fontFamily' ) ),
						fontSize: shown( 'fontSize' ) ? `${ shown( 'fontSize' ) }px` : undefined,
						lineHeight: shown( 'lineHeight' ),
					} }
				>
					{ __( 'The body of the post being viewed shows here on the site.', 'uplifters-site-builder-blocks' ) }{ ' ' }
					{ shown( 'linkColor' ) ? (
						<span className="uplifters-site-builder-blocks-post-content-placeholder-link" style={ { color: shown( 'linkColor' ) } }>
							{ __( 'Links look like this.', 'uplifters-site-builder-blocks' ) }
						</span>
					) : null }
				</p>
				<span aria-hidden="true" />
				<span aria-hidden="true" />
				<span aria-hidden="true" />
			</div>
		</>
	);
}

export default function Edit( props ) {
	return props.attributes.preview ? <InserterPreview type="post-content" /> : <Editor { ...props } />;
}
