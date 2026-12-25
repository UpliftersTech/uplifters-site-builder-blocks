import { __ } from '@wordpress/i18n';
import {
	InspectorControls,
	useBlockProps,
	useInnerBlocksProps,
} from '@wordpress/block-editor';
import { PanelBody, RangeControl, ToggleControl } from '@wordpress/components';
import { deviceValue } from '../../../../dev-focal/editor-panel/editor-canvas/responsive-device/device-value';
import { useGlobalResponsiveDevice } from '../../../../dev-focal/editor-panel/editor-canvas/responsive-device/responsive-device-register';
import DeviceBadge from '../../../../dev-focal/editor-panel/editor-canvas/responsive-device/device-badge';
import LayersPanel from '../../../../dev-focal/editor-panel/editor-canvas/layers-panel/layers-panel';

/*
 * The frame of a site header or footer template part: Header Layout and
 * Footer Layout. It is the part's first layer in the List View, locked in
 * place by the part's markup and never offered by the inserter, and holds
 * one Group Layout with the part's rows and columns.
 *
 * The frame keeps only what the Group Layout has no setting for and what
 * belongs to the whole header or footer: staying on screen (the header)
 * and the shadow under or over it. Columns, widths, gaps, padding, margin,
 * corners and the background are the Group Layout's, its Rows' and its
 * Columns'.
 *
 * The render.php of each frame prints the same rules for the front end.
 */

const DEVICE_LABELS = {
	desktop: __( 'Desktop', 'uplifters-site-builder-blocks' ),
	tablet: __( 'Tablet', 'uplifters-site-builder-blocks' ),
	mobile: __( 'Mobile', 'uplifters-site-builder-blocks' ),
};

/** What a new frame starts with: a full-width Group Layout without padding. */
const TEMPLATE = [
	[
		'uplifters-site-builder-blocks/group-layout',
		{ align: 'full', padding: { desktop: 0, tablet: 0, mobile: 0 } },
	],
];

const ALLOWED = [ 'uplifters-site-builder-blocks/group-layout' ];

/**
 * @param {Object}   props
 * @param {string}   props.kind          'header' or 'footer'.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Sets attributes.
 * @param {string}   props.clientId      The block.
 */
export default function LayoutFrame( { kind, attributes, setAttributes, clientId } ) {
	const { stickyTop = false, stickyBottom = false, shadow } = attributes;
	const isHeader = 'header' === kind;
	const device = useGlobalResponsiveDevice();
	const deviceLabel = DEVICE_LABELS[ device ] || DEVICE_LABELS.desktop;
	const activeShadow = deviceValue( shadow, device, 0 );
	const prefix = `uplifters-site-builder-blocks-${ kind }-layout`;

	let stickyClass = '';

	if ( isHeader && stickyTop ) {
		stickyClass = 'is-uplifters-site-builder-blocks-sticky-top';
	} else if ( isHeader && stickyBottom ) {
		stickyClass = 'is-uplifters-site-builder-blocks-sticky-bottom';
	}

	const blockProps = useBlockProps( {
		className: [ prefix, `${ prefix }-editor`, stickyClass ].filter( Boolean ).join( ' ' ),
		style: {
			boxShadow: activeShadow
				? `0 ${ isHeader ? '' : '-' }${ activeShadow }px ${ activeShadow * 3 }px rgba(0,0,0,0.18)`
				: undefined,
		},
	} );

	const innerBlocksProps = useInnerBlocksProps( blockProps, {
		allowedBlocks: ALLOWED,
		template: TEMPLATE,
		templateLock: false,
		renderAppender: false,
	} );

	return (
		<>
			<InspectorControls group="settings">
				{ isHeader ? (
					<PanelBody title={ __( 'Stay on Screen', 'uplifters-site-builder-blocks' ) } initialOpen>
						<ToggleControl
							label={ __( 'At the top', 'uplifters-site-builder-blocks' ) }
							help={ __( 'The header stays at the top of the screen while the page scrolls under it.', 'uplifters-site-builder-blocks' ) }
							checked={ !! stickyTop }
							onChange={ ( value ) => setAttributes( { stickyTop: value, stickyBottom: value ? false : stickyBottom } ) }
							__nextHasNoMarginBottom
						/>
						<ToggleControl
							label={ __( 'At the bottom', 'uplifters-site-builder-blocks' ) }
							help={ __( 'The header stays at the bottom of the screen, like an app bar.', 'uplifters-site-builder-blocks' ) }
							checked={ !! stickyBottom }
							onChange={ ( value ) => setAttributes( { stickyBottom: value, stickyTop: value ? false : stickyTop } ) }
							__nextHasNoMarginBottom
						/>
					</PanelBody>
				) : null }
				<LayersPanel clientId={ clientId } initialOpen={ ! isHeader }>
					{ isHeader
						? __( 'The header is built from ordinary blocks: a Group Layout holding Rows and Columns with everything in it. Select any of them in the canvas or the List View to change it.', 'uplifters-site-builder-blocks' )
						: __( 'The footer is built from ordinary blocks: a Group Layout holding Rows and Columns with everything in it. Select any of them in the canvas or the List View to change it.', 'uplifters-site-builder-blocks' ) }
				</LayersPanel>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={ __( 'Shadow', 'uplifters-site-builder-blocks' ) }
					initialOpen
				>
					<DeviceBadge label={ deviceLabel } />
					<RangeControl
						label={ isHeader ? __( 'Shadow under the header', 'uplifters-site-builder-blocks' ) : __( 'Shadow over the footer', 'uplifters-site-builder-blocks' ) }
						value={ activeShadow }
						onChange={ ( value ) => setAttributes( { shadow: { ...( shadow || {} ), [ device ]: value || 0 } } ) }
						min={ 0 }
						max={ 60 }
						step={ 1 }
						__nextHasNoMarginBottom
					/>
				</PanelBody>
				<p className="uplifters-site-builder-blocks-layout-frame-note">
					{ __( 'Columns, widths, spacing, corners and colors are set on the Group Layout inside, its Rows and its Columns.', 'uplifters-site-builder-blocks' ) }
				</p>
			</InspectorControls>

			<div { ...innerBlocksProps } />
		</>
	);
}
