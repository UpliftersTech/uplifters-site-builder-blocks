import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import {
	InnerBlocks,
	InspectorControls,
	useBlockProps,
	useInnerBlocksProps,
} from '@wordpress/block-editor';
import { getBlockType } from '@wordpress/blocks';
import { Placeholder } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import LayersPanel from '../../../../../dev-focal/editor-panel/editor-canvas/layers-panel/layers-panel';
import { HeadingLinePanel, headingLineStyle } from '../../blocks-section-heading-line/heading-line';

const PREFIX = 'uplifters-site-builder-blocks/';

const GROUP_LAYOUT = `${PREFIX}group-layout`;
const COLUMN_LAYOUT = `${PREFIX}column-layout`;
const ROW_LAYOUT = `${PREFIX}row-layout`;
const HEADING = `${PREFIX}heading-advance`;
const BUTTON = `${PREFIX}button-single`;
const FEATURED_PRODUCT = `${PREFIX}featured-product`;

// The layers come from the site module, which can be switched off on its own.
const REQUIRED_BLOCKS = [
	GROUP_LAYOUT,
	COLUMN_LAYOUT,
	ROW_LAYOUT,
	HEADING,
	BUTTON,
	FEATURED_PRODUCT,
];

const perDevice = (desktop, tablet = desktop, mobile = tablet) => ({ desktop, tablet, mobile });

/**
 * The block's layers, each one an ordinary block to edit or remove:
 *
 * Group Layout
 * ├ Column Layout: the Heading on the left, the View all Button on the right
 * └ Row Layout: Featured Product
 *
 * Built when the block is inserted, so window.UpliftersStoreFeaturedProductLayout
 * (FeaturedProduct::editor_data()) only gives the button's first address, the
 * shop's featured products. The layout's render.php keeps that address in step
 * with the Featured Product's Source setting.
 */
const getTemplate = () => [
	[
		GROUP_LAYOUT,
		{
			gap: perDevice(32, 28, 20),
			padding: perDevice(0),
		},
		[
			[
				COLUMN_LAYOUT,
				{
					sections: 2,
					gap: perDevice(16),
					columnWidths: perDevice([70, 30], [65, 35], [55, 45]),
				},
				[
					[
						HEADING,
						{
							content: perDevice(__('Featured Products', 'uplifters-site-builder-blocks')),
							textType: perDevice('h2'),
							textColor: perDevice('#111827'),
							fontSize: perDevice(32, 28, 24),
							lineHeight: perDevice(1.2),
							fontWeight: perDevice('700'),
							letterSpacing: perDevice(-0.5),
							margin: perDevice({ top: '0', bottom: '0' }),
						},
					],
					[
						BUTTON,
						{
							text: perDevice(__('View all →', 'uplifters-site-builder-blocks')),
							url: window.UpliftersStoreFeaturedProductLayout?.viewAllUrl || '#',
							alignment: perDevice('right'),
							width: perDevice('auto'),
							fontSize: perDevice('14px', '14px', '13px'),
							padding: perDevice('10px 20px', '10px 18px', '8px 14px'),
							borderRadius: perDevice('999px'),
						},
					],
				],
			],
			[
				ROW_LAYOUT,
				{
					padding: perDevice('0px'),
				},
				// Its width is the Row Layout's, not the page's wide size.
				[[FEATURED_PRODUCT, { align: '' }]],
			],
		],
	],
];

function Editor({ attributes, setAttributes, clientId }) {
	const hasLayers = useSelect(
		(select) => select('core/block-editor').getBlockCount(clientId) > 0,
		[clientId]
	);

	const blockProps = useBlockProps({
		className: 'uplifters-site-builder-blocks-featured-product-layout uplifters-site-builder-blocks-featured-product-layout--editor',
		style: headingLineStyle(attributes),
	});

	const innerBlocksProps = useInnerBlocksProps(blockProps, {
		allowedBlocks: [GROUP_LAYOUT],
		template: getTemplate(),
		templateLock: false,
		// With every layer removed, a way to start again.
		renderAppender: hasLayers ? false : InnerBlocks.ButtonBlockAppender,
	});

	return (
		<>
			<InspectorControls group="settings">
				<LayersPanel clientId={clientId}>
					{__('This section is built from ordinary blocks: a Group Layout holding a Column Layout (the heading and the View all button) and a Row Layout (the Featured Product block). Select any of them in the canvas or the List View to change it. The add, move and resize buttons of a Column or Row Layout show while it is selected.', 'uplifters-site-builder-blocks')}
				</LayersPanel>
			</InspectorControls>

			<InspectorControls group="styles">
				<HeadingLinePanel attributes={attributes} setAttributes={setAttributes} />
			</InspectorControls>

			<div {...innerBlocksProps} />
		</>
	);
}

function MissingBlocks() {
	return (
		<div {...useBlockProps()}>
			<Placeholder
				label={ __(
					'Featured Product Layout',
					'uplifters-site-builder-blocks'
				) }
				instructions={ __(
					'This section is built from Uplifters layout blocks (Group, Row and Column Layout), which this site does not have.',
					'uplifters-site-builder-blocks'
				) }
			/>
		</div>
	);
}

export default function Edit(props) {
	if (props.attributes.preview) {
		return <InserterPreview type="featured-product-layout" />;
	}

	return REQUIRED_BLOCKS.every((name) => getBlockType(name)) ? <Editor {...props} /> : <MissingBlocks />;
}
