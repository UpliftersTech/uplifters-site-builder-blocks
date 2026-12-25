import {
	InnerBlocks,
	InspectorControls,
	useBlockProps,
	useInnerBlocksProps,
} from '@wordpress/block-editor';
import { getBlockType } from '@wordpress/blocks';
import { PanelBody, Placeholder, RangeControl } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { ColorPalette } from '../../inspector-panel/brand-colors/color-palette';
import LayersPanel from '../layers-panel/layers-panel';
import { deviceValue } from '../responsive-device/device-value';
import { useGlobalResponsiveDevice } from '../responsive-device/responsive-device-register';
import DeviceBadge from '../responsive-device/device-badge';
import './page-frame.scss';

/*
 * The frame of a page template: Single Post Layout, Single Product Layout,
 * Product Catalog Layout, Search Results Layout, Cart Layout and Order
 * Confirmation Layout. It is the template's first layer in the List View, locked in place
 * by the template's markup and never offered by the inserter, and holds one
 * Group Layout with everything on the page.
 *
 * The frame has only what belongs to the page as a whole: its content width,
 * the space around it and its background. Columns, gaps, corners and the
 * colors of its parts are the Group Layout's, its Rows' and its Columns'.
 *
 * PageFrame (page-frame.php) prints the same on the site.
 */

const GROUP_LAYOUT = 'uplifters-site-builder-blocks/group-layout';

const FRAME = 'uplifters-site-builder-blocks-page-frame';

/** What an empty frame starts with: a Group Layout without padding. */
const TEMPLATE = [ [ GROUP_LAYOUT, { padding: { desktop: 0, tablet: 0, mobile: 0 } } ] ];

const DEVICE_LABELS = {
	desktop: __( 'Desktop', 'uplifters-site-builder-blocks' ),
	tablet: __( 'Tablet', 'uplifters-site-builder-blocks' ),
	mobile: __( 'Mobile', 'uplifters-site-builder-blocks' ),
};

/**
 * The page and its settings.
 *
 * @param {Object}   props               Block props.
 * @param {string}   props.name          The frame's block name.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Sets attributes.
 * @param {string}   props.clientId      The block.
 */
function Frame( { name, attributes, setAttributes, clientId } ) {
	const device = useGlobalResponsiveDevice();
	const deviceLabel = DEVICE_LABELS[ device ] || DEVICE_LABELS.desktop;
	const hasLayers = useSelect( ( select ) => select( 'core/block-editor' ).getBlockCount( clientId ) > 0, [ clientId ] );
	const contentWidth = attributes.contentWidth ?? getBlockType( name ).attributes.contentWidth.default;
	const ends = deviceValue( attributes.padding, device, 0 );
	const sides = deviceValue( attributes.sidePadding, device );
	const color = deviceValue( attributes.backgroundColor, device );
	const setForDevice = ( key, value ) => setAttributes( { [ key ]: { ...attributes[ key ], [ device ]: value ?? '' } } );

	const blockProps = useBlockProps( {
		className: `${ name.replace( '/', '-' ) } ${ FRAME }${ color ? ` ${ FRAME }--colored` : '' }`,
		style: {
			[ `--${ FRAME }-width` ]: `${ contentWidth }px`,
			paddingTop: `${ ends }px`,
			paddingBottom: `${ ends }px`,
			paddingLeft: '' === sides ? undefined : `${ sides }px`,
			paddingRight: '' === sides ? undefined : `${ sides }px`,
			backgroundColor: color || undefined,
		},
	} );

	const innerBlocksProps = useInnerBlocksProps( blockProps, {
		allowedBlocks: [ GROUP_LAYOUT ],
		template: TEMPLATE,
		templateLock: false,
		// With every layer removed, a way to start again.
		renderAppender: hasLayers ? false : InnerBlocks.ButtonBlockAppender,
	} );

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody title={ __( 'Content Width', 'uplifters-site-builder-blocks' ) } initialOpen>
					<RangeControl
						label={ __( 'Content Width (px)', 'uplifters-site-builder-blocks' ) }
						help={ __( 'The page stays centered at this width on large screens.', 'uplifters-site-builder-blocks' ) }
						value={ contentWidth }
						onChange={ ( value ) => setAttributes( { contentWidth: value } ) }
						min={ 480 }
						max={ 1920 }
						step={ 10 }
						allowReset
						__nextHasNoMarginBottom
					/>
				</PanelBody>
				<LayersPanel clientId={ clientId }>
					{ __( 'The page is built from ordinary blocks: a Group Layout holding Rows and Columns with everything on it. Select any of them in the canvas or the List View to change it.', 'uplifters-site-builder-blocks' ) }
				</LayersPanel>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={ __( 'Padding', 'uplifters-site-builder-blocks' ) }
					initialOpen
				>
					<DeviceBadge label={ deviceLabel } />
					<RangeControl
						label={ __( 'Top and bottom (px)', 'uplifters-site-builder-blocks' ) }
						value={ ends }
						onChange={ ( value ) => setForDevice( 'padding', value ) }
						min={ 0 }
						max={ 200 }
						step={ 1 }
						__nextHasNoMarginBottom
					/>
					<RangeControl
						label={ __( 'Sides (px)', 'uplifters-site-builder-blocks' ) }
						help={
							'desktop' === device
								? __( 'Reset for the space your theme leaves at the sides.', 'uplifters-site-builder-blocks' )
								: __( 'Reset for the same as on the larger screen.', 'uplifters-site-builder-blocks' )
						}
						value={ '' === sides ? undefined : sides }
						onChange={ ( value ) => setForDevice( 'sidePadding', value ) }
						min={ 0 }
						max={ 200 }
						step={ 1 }
						allowReset
						__nextHasNoMarginBottom
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Background Color', 'uplifters-site-builder-blocks' ) }
					initialOpen
				>
					<DeviceBadge label={ deviceLabel } />
					<ColorPalette value={ color } onChange={ ( value ) => setForDevice( 'backgroundColor', value ) } enableAlpha />
				</PanelBody>
				<p className="uplifters-site-builder-blocks-layout-frame-note">
					{ __( 'Columns, gaps, corners and the colors of the parts are set on the Group Layout inside, its Rows and its Columns.', 'uplifters-site-builder-blocks' ) }
				</p>
			</InspectorControls>

			<div { ...innerBlocksProps } />
		</>
	);
}

/**
 * In place of the page while the site module, which has the layout blocks, is off.
 *
 * @param {Object} props      Block props.
 * @param {string} props.name The frame's block name.
 */
function MissingBlocks( { name } ) {
	return (
		<div { ...useBlockProps() }>
			<Placeholder
				label={ getBlockType( name ).title }
				instructions={ __( 'This page is built from Uplifters layout blocks (Group, Row and Column Layout), which this site does not have.', 'uplifters-site-builder-blocks' ) }
			/>
		</div>
	);
}

export default function PageFrame( props ) {
	return getBlockType( GROUP_LAYOUT ) ? <Frame { ...props } /> : <MissingBlocks { ...props } />;
}
