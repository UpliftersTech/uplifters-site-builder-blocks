import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import { __ } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import { InspectorControls, useBlockProps } from '@wordpress/block-editor';
import {
	BaseControl,
	PanelBody,
	RangeControl,
	SelectControl,
	TextControl,
	ToggleControl,
} from '@wordpress/components';
import { store as coreStore } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { decodeEntities } from '@wordpress/html-entities';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';
import { FontFamilyControl, getFontFamilyCss } from '../../../../../dev-focal/editor-panel/inspector-panel/fonts-family/font-family-control';
import { useGlobalResponsiveDevice } from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/responsive-device-register';

const SAMPLE_TAGS = [
	__( 'Sample tag', 'uplifters-site-builder-blocks' ),
	__( 'Another tag', 'uplifters-site-builder-blocks' ),
	__( 'One more', 'uplifters-site-builder-blocks' ),
];

const POSITIONS = { start: 'flex-start', center: 'center', end: 'flex-end' };

const hasValue = ( value ) => value !== undefined && value !== null && value !== '';

function getResponsiveValue( value, device, fallback = '' ) {
	if ( value && typeof value === 'object' && ! Array.isArray( value ) ) {
		if ( hasValue( value[ device ] ) ) { return value[ device ]; }
		if ( hasValue( value.desktop ) ) { return value.desktop; }
		if ( hasValue( value.tablet ) ) { return value.tablet; }
		if ( hasValue( value.mobile ) ) { return value.mobile; }
		return fallback;
	}

	return hasValue( value ) ? value : fallback;
}

function DeviceBadge( { device } ) {
	const labels = {
		desktop: __( 'Desktop', 'uplifters-site-builder-blocks' ),
		tablet: __( 'Tablet', 'uplifters-site-builder-blocks' ),
		mobile: __( 'Mobile', 'uplifters-site-builder-blocks' ),
	};

	return <div className="uplifters-site-builder-blocks-post-tags-device-badge">{ labels[ device ] || labels.desktop }</div>;
}

/**
 * The tag names to show in the canvas. A template has no post, so it shows
 * samples; a post shows its own tags, including ones not saved yet.
 *
 * @param {number} postId   The post's ID; none in a template.
 * @param {string} postType The post's type.
 * @return {?string[]} Tag names, or null while they load.
 */
function useTagNames( postId, postType ) {
	const { hasPost, hasTags, records } = useSelect(
		( select ) => {
			const core = select( coreStore );
			const post = postId ? core.getEditedEntityRecord( 'postType', postType || 'post', postId ) : null;
			const tagIds = post?.tags;

			return {
				hasPost: !! post,
				hasTags: !! tagIds?.length,
				records: tagIds?.length
					? core.getEntityRecords( 'taxonomy', 'post_tag', {
						include: tagIds,
						per_page: tagIds.length,
						context: 'view',
					} )
					: null,
			};
		},
		[ postId, postType ]
	);

	if ( ! postId ) {
		return SAMPLE_TAGS;
	}

	// The post is still loading, so whether it has tags is not known yet.
	if ( ! hasPost ) {
		return null;
	}

	if ( ! hasTags ) {
		return [];
	}

	return records ? records.map( ( tag ) => decodeEntities( tag.name ) ) : null;
}

function Editor( { attributes, setAttributes, context } ) {
	const device = useGlobalResponsiveDevice();
	const [ openStylesPanel, setOpenStylesPanel ] = useState( null );
	const [ isContentOpen, setIsContentOpen ] = useState( false );

	const toggleStylesPanel = ( panel ) => {
		setOpenStylesPanel( ( current ) => ( current === panel ? null : panel ) );
	};

	const value = ( key, fallback ) => getResponsiveValue( attributes[ key ], device, fallback );

	const setValue = ( key, nextValue ) => {
		const current = attributes[ key ] && typeof attributes[ key ] === 'object' ? attributes[ key ] : {};

		setAttributes( { [ key ]: { ...current, [ device ]: nextValue } } );
	};

	const tagNames = useTagNames( context?.postId, context?.postType );

	const showLabel = !! getResponsiveValue( attributes.showLabel, device, true );
	const position = value( 'position', 'start' );
	const gap = Number( value( 'gap', 8 ) );
	const tagRadius = Number( value( 'tagRadius', 999 ) );
	const tagPaddingY = Number( value( 'tagPaddingY', 6 ) );
	const tagPaddingX = Number( value( 'tagPaddingX', 12 ) );
	const fontSize = Number( value( 'fontSize', 14 ) );
	const fontWeight = Number( value( 'fontWeight', 500 ) );
	const fontFamily = value( 'fontFamily', 'inherit' );
	const labelColor = value( 'labelColor', '#111827' );
	const textColor = value( 'textColor', '#374151' );
	const backgroundColor = value( 'backgroundColor', '#f3f4f6' );
	const borderColor = value( 'borderColor', '#e5e7eb' );
	const hoverTextColor = value( 'hoverTextColor', '#ffffff' );
	const hoverBackgroundColor = value( 'hoverBackgroundColor', '#111827' );
	const hoverBorderColor = value( 'hoverBorderColor', '#111827' );

	const blockProps = useBlockProps( {
		className: 'uplifters-site-builder-blocks-post-tags-editor',
		style: {
			gap: `${ gap }px`,
			justifyContent: POSITIONS[ position ] || POSITIONS.start,
			fontSize: `${ fontSize }px`,
			fontWeight,
			fontFamily: getFontFamilyCss( fontFamily ) || 'inherit',
			'--uplifters-site-builder-blocks-post-tags-radius': `${ tagRadius }px`,
			'--uplifters-site-builder-blocks-post-tags-padding-y': `${ tagPaddingY }px`,
			'--uplifters-site-builder-blocks-post-tags-padding-x': `${ tagPaddingX }px`,
			'--uplifters-site-builder-blocks-post-tags-text': textColor,
			'--uplifters-site-builder-blocks-post-tags-bg': backgroundColor,
			'--uplifters-site-builder-blocks-post-tags-border': borderColor,
			'--uplifters-site-builder-blocks-post-tags-hover-text': hoverTextColor,
			'--uplifters-site-builder-blocks-post-tags-hover-bg': hoverBackgroundColor,
			'--uplifters-site-builder-blocks-post-tags-hover-border': hoverBorderColor,
		},
	} );

	const colors = [
		[ 'labelColor', __( 'Label Color', 'uplifters-site-builder-blocks' ), labelColor, '#111827' ],
		[ 'textColor', __( 'Text Color', 'uplifters-site-builder-blocks' ), textColor, '#374151' ],
		[ 'backgroundColor', __( 'Background Color', 'uplifters-site-builder-blocks' ), backgroundColor, '#f3f4f6' ],
		[ 'borderColor', __( 'Border Color', 'uplifters-site-builder-blocks' ), borderColor, '#e5e7eb' ],
		[ 'hoverTextColor', __( 'Hover Text Color', 'uplifters-site-builder-blocks' ), hoverTextColor, '#ffffff' ],
		[ 'hoverBackgroundColor', __( 'Hover Background Color', 'uplifters-site-builder-blocks' ), hoverBackgroundColor, '#111827' ],
		[ 'hoverBorderColor', __( 'Hover Border Color', 'uplifters-site-builder-blocks' ), hoverBorderColor, '#111827' ],
	];

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={ __( 'Label', 'uplifters-site-builder-blocks' ) }
					initialOpen={ false }
					opened={ isContentOpen }
					onToggle={ () => setIsContentOpen( ( open ) => ! open ) }
				>
					<DeviceBadge device={ device } />

					<ToggleControl
						label={ __( 'Show label', 'uplifters-site-builder-blocks' ) }
						checked={ showLabel }
						onChange={ ( next ) => setValue( 'showLabel', !! next ) }
					/>

					<TextControl
						label={ __( 'Label', 'uplifters-site-builder-blocks' ) }
						value={ attributes.label }
						onChange={ ( next ) => setAttributes( { label: next } ) }
						help={ __( 'The text is shared by all devices.', 'uplifters-site-builder-blocks' ) }
					/>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={ __( 'Layout', 'uplifters-site-builder-blocks' ) }
					initialOpen={ false }
					opened={ openStylesPanel === 'layout' }
					onToggle={ () => toggleStylesPanel( 'layout' ) }
				>
					<DeviceBadge device={ device } />

					<SelectControl
						label={ __( 'Position', 'uplifters-site-builder-blocks' ) }
						value={ position }
						options={ [
							{ label: __( 'Start', 'uplifters-site-builder-blocks' ), value: 'start' },
							{ label: __( 'Center', 'uplifters-site-builder-blocks' ), value: 'center' },
							{ label: __( 'End', 'uplifters-site-builder-blocks' ), value: 'end' },
						] }
						onChange={ ( next ) => setValue( 'position', next ) }
					/>

					<RangeControl
						label={ __( 'Gap', 'uplifters-site-builder-blocks' ) }
						value={ gap }
						onChange={ ( next ) => setValue( 'gap', next ?? 8 ) }
						min={ 0 }
						max={ 60 }
					/>
				</PanelBody>

				<PanelBody
					title={ __( 'Spacing', 'uplifters-site-builder-blocks' ) }
					initialOpen={ false }
					opened={ openStylesPanel === 'spacing' }
					onToggle={ () => toggleStylesPanel( 'spacing' ) }
				>
					<DeviceBadge device={ device } />

					<RangeControl
						label={ __( 'Vertical Padding', 'uplifters-site-builder-blocks' ) }
						value={ tagPaddingY }
						onChange={ ( next ) => setValue( 'tagPaddingY', next ?? 6 ) }
						min={ 0 }
						max={ 40 }
					/>

					<RangeControl
						label={ __( 'Horizontal Padding', 'uplifters-site-builder-blocks' ) }
						value={ tagPaddingX }
						onChange={ ( next ) => setValue( 'tagPaddingX', next ?? 12 ) }
						min={ 0 }
						max={ 60 }
					/>
				</PanelBody>

				<PanelBody
					title={ __( 'Border', 'uplifters-site-builder-blocks' ) }
					initialOpen={ false }
					opened={ openStylesPanel === 'border' }
					onToggle={ () => toggleStylesPanel( 'border' ) }
				>
					<DeviceBadge device={ device } />

					<RangeControl
						label={ __( 'Border Radius', 'uplifters-site-builder-blocks' ) }
						value={ tagRadius }
						onChange={ ( next ) => setValue( 'tagRadius', next ?? 999 ) }
						min={ 0 }
						max={ 999 }
					/>
				</PanelBody>

				<PanelBody
					title={ __( 'Typography', 'uplifters-site-builder-blocks' ) }
					initialOpen={ false }
					opened={ openStylesPanel === 'typography' }
					onToggle={ () => toggleStylesPanel( 'typography' ) }
				>
					<DeviceBadge device={ device } />

					<FontFamilyControl
						label={ __( 'Font Family', 'uplifters-site-builder-blocks' ) }
						value={ fontFamily }
						onChange={ ( next ) => setValue( 'fontFamily', next ) }
					/>

					<RangeControl
						label={ __( 'Font Size', 'uplifters-site-builder-blocks' ) }
						value={ fontSize }
						onChange={ ( next ) => setValue( 'fontSize', next ?? 14 ) }
						min={ 8 }
						max={ 60 }
					/>

					<RangeControl
						label={ __( 'Font Weight', 'uplifters-site-builder-blocks' ) }
						value={ fontWeight }
						onChange={ ( next ) => setValue( 'fontWeight', next ?? 500 ) }
						min={ 100 }
						max={ 900 }
						step={ 100 }
					/>
				</PanelBody>

				<PanelBody
					title={ __( 'Colors', 'uplifters-site-builder-blocks' ) }
					initialOpen={ false }
					opened={ openStylesPanel === 'colors' }
					onToggle={ () => toggleStylesPanel( 'colors' ) }
				>
					<DeviceBadge device={ device } />

					{ colors.map( ( [ key, label, color, fallback ] ) => (
						<BaseControl key={ key }>
							<BaseControl.VisualLabel>{label}</BaseControl.VisualLabel>
							<ColorPalette
								aria-label={label}
								value={ color }
								onChange={ ( next ) => setValue( key, next || fallback ) }
								clearable={ false }
								enableAlpha
							/>
						</BaseControl>
					) ) }
				</PanelBody>
			</InspectorControls>

			{ /* Editor canvas preview only. Frontend output comes from render.php. */ }
			<div { ...blockProps }>
				{ showLabel && attributes.label && tagNames?.length > 0 && (
					<span style={ { color: labelColor } }>{ attributes.label }</span>
				) }

				{ tagNames?.map( ( name ) => (
					<span key={ name } className="uplifters-site-builder-blocks-post-tags-editor-tag">
						{ name }
					</span>
				) ) }

				{ tagNames?.length === 0 && (
					<span className="uplifters-site-builder-blocks-post-tags-editor-empty">
						{ __( 'This post has no tags, so nothing shows here on the site.', 'uplifters-site-builder-blocks' ) }
					</span>
				) }
			</div>
		</>
	);
}

export default function Edit( props ) {
	return props.attributes.preview ? <InserterPreview type="post-tags" /> : <Editor { ...props } />;
}
