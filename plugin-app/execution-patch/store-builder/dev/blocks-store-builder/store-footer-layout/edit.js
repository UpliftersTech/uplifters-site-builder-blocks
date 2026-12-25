import './editor.scss';
import {
	InspectorControls,
	useBlockProps,
	useInnerBlocksProps,
	store as blockEditorStore,
} from '@wordpress/block-editor';

import {
	PanelBody,
	ToggleControl,
	RangeControl,
	BaseControl,
	Placeholder,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { createBlocksFromInnerBlocksTemplate, getBlockType } from '@wordpress/blocks';
import { useDispatch, useRegistry, useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import {
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import { ResponsiveFontFamilyControl, getFontFamilyCss } from '../../../../../dev-focal/editor-panel/inspector-panel/fonts-family/font-family-control';
import { useGlobalResponsiveDevice } from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/responsive-device-register';


const getResponsiveValue = (
	attributes,
	attributeName,
	device,
	fallback = ''
) => {
	const responsiveValue = attributes?.[attributeName];

	if (
		responsiveValue !== null &&
		typeof responsiveValue === 'object' &&
		!Array.isArray(responsiveValue)
	) {
		for (const key of [device, 'desktop', 'tablet', 'mobile']) {
			if (Object.prototype.hasOwnProperty.call(responsiveValue, key)) {
				return responsiveValue[key];
			}
		}
	}

	if (
		responsiveValue !== undefined &&
		responsiveValue !== null &&
		typeof responsiveValue !== 'object'
	) {
		return responsiveValue;
	}

	return fallback;
};

const setResponsiveValue = (
	attributes,
	setAttributes,
	attributeName,
	device,
	value
) => {
	const currentValue =
		attributes?.[attributeName] &&
		typeof attributes[attributeName] === 'object' &&
		!Array.isArray(attributes[attributeName])
			? attributes[attributeName]
			: {};

	setAttributes({
		[attributeName]: {
			...currentValue,
			[device]: value,
		},
	});
};

const NS = 'uplifters-site-builder-blocks/';
const GROUP_LAYOUT = `${NS}group-layout`;
// The Group Layout's own Row and Column, registered along with it.
const LAYOUT_ROW = `${NS}group-layout-row`;
const LAYOUT_COLUMN = `${NS}group-layout-column`;
const ROW_LAYOUT = `${NS}row-layout`;
const HEADING = `${NS}heading-advance`;
const TEXT_LIST = `${NS}text-list-icon`;
const LOCK = { move: true, remove: true };

// The layers, the column titles and the link lists come from the site module,
// which can be switched off on its own.
const REQUIRED_BLOCKS = [GROUP_LAYOUT, LAYOUT_ROW, LAYOUT_COLUMN, ROW_LAYOUT, HEADING, TEXT_LIST];

// render.php and editor.scss find the footer's parts by these classes.
const PREFIX = 'uplifters-site-builder-blocks-store-footer-layout';
const INNER_CLASS = `${PREFIX}__inner`;
const COLUMNS_CLASS = `${PREFIX}__columns`;
const BOTTOM_CLASS = `${PREFIX}__bottom`;

const perDevice = (desktop, tablet = desktop, mobile = tablet) => ({ desktop, tablet, mobile });

const hasClass = (block, name) => String(block.attributes.className || '').split(/\s+/).includes(name);

const link = (label, url) => `<a href="${url}">${label}</a>`;

/**
 * One link column: a Row Layout holding the column's title, an Advanced Heading,
 * and under it what the column has, a list of links or any blocks.
 *
 * @param {string} title  The column's title.
 * @param {Array}  blocks What it holds, as [name, attributes, inner blocks].
 */
const column = (title, blocks = []) => [
	ROW_LAYOUT,
	{
		padding: perDevice('0px'),
		margin: perDevice('0px'),
		dividerGap: perDevice('16px'),
	},
	[
		[
			HEADING,
			{
				content: perDevice(title),
				textType: perDevice('h2'),
				textColor: perDevice('#ffffff'),
				fontSize: perDevice(16, 16, 15),
				lineHeight: perDevice(1.3),
				fontWeight: perDevice('600'),
				margin: perDevice({ top: '0', bottom: '0' }),
			},
		],
		...blocks,
	],
];

// A list of links: Icon List takes them as text with a link in it.
const links = (items) => [
	TEXT_LIST,
	{
		items: items.map(([label, url]) => link(label, url)),
		marker: perDevice('arrow'),
		textColor: perDevice('#d1d5db'),
		markerColor: perDevice('#9ca3af'),
		fontSize: perDevice(15, 15, 14),
		itemGap: perDevice(10, 10, 12),
	},
];

// The first columns a new footer gets; later ones hold only their title.
const STARTER_COLUMNS = [
	column(__('Shop', 'uplifters-site-builder-blocks'), [
		links([
			[__('All products', 'uplifters-site-builder-blocks'), '/shop/'],
			[__('My account', 'uplifters-site-builder-blocks'), '/my-account/'],
			[__('Cart', 'uplifters-site-builder-blocks'), '/cart/'],
		]),
	]),
	column(__('Help', 'uplifters-site-builder-blocks'), [
		[`${NS}store-contact`, { layout: perDevice('stacked'), gap: perDevice(10), textColor: perDevice('#d1d5db'), hoverColor: perDevice('#ffffff') }],
	]),
	column(__('Company', 'uplifters-site-builder-blocks'), [
		links([
			[__('About us', 'uplifters-site-builder-blocks'), '/about/'],
			[__('Contact', 'uplifters-site-builder-blocks'), '/contact/'],
			[__('Privacy policy', 'uplifters-site-builder-blocks'), '/privacy-policy/'],
		]),
	]),
	column(__('Follow us', 'uplifters-site-builder-blocks'), [[`${NS}social-icon`, {}]]),
];

// A Column of the Group Layout's Row, holding one block.
const inColumn = (block) => [LAYOUT_COLUMN, {}, [block]];

// A footer column, in the Column it takes in the Row of columns.
const newColumn = (index) => inColumn(STARTER_COLUMNS[index] || column(__('Links', 'uplifters-site-builder-blocks')));

const equalWidths = (count) => perDevice(Array.from({ length: count }, () => 100 / count));

// The columns side by side, one under another on phones: a Row, a Column each.
const columns = (count, blocks) => [
	LAYOUT_ROW,
	{
		className: COLUMNS_CLASS,
		sections: count,
		columnWidths: equalWidths(count),
		gap: perDevice(40, 32, 24),
		padding: perDevice(0),
		margin: perDevice(0),
		mobileStack: true,
	},
	blocks.map(inColumn),
];

// The bar under the columns, a Row too: the copyright notice against the
// start, the payment icons against the end. Locked last, so only the toggle
// takes it away.
const BOTTOM = [
	LAYOUT_ROW,
	{
		className: BOTTOM_CLASS,
		sections: 2,
		columnWidths: perDevice([100, 0]),
		gap: perDevice(16),
		padding: perDevice(0),
		margin: perDevice(0),
		mobileStack: true,
		lock: LOCK,
	},
	[
		inColumn([`${NS}copyright-component-rearrange`, {}]),
		inColumn([`${NS}trust-badges`, { showBadges: false, iconSize: perDevice(26, 26, 24) }]),
	],
];

/**
 * The footer's layers, each one an ordinary block to edit or remove:
 *
 * Group Layout: the footer's content, kept to the content width
 * - Row: the link columns
 *   - Column per footer column, holding a Row Layout: its Advanced Heading and
 *     an Icon List or blocks
 * - Row: the bottom bar, a Column per block
 */
const INNER = [
	GROUP_LAYOUT,
	{
		className: INNER_CLASS,
		gap: perDevice(0),
		padding: perDevice(0),
		margin: perDevice(0),
	},
	[columns(STARTER_COLUMNS.length, STARTER_COLUMNS), BOTTOM],
];

export default function Edit( props ) {
	return REQUIRED_BLOCKS.every( ( name ) => getBlockType( name ) ) ? (
		<Editor { ...props } />
	) : (
		<MissingBlocks />
	);
}

function MissingBlocks() {
	return (
		<div {...useBlockProps()}>
			<Placeholder
				label={ __(
					'Store Footer Layout',
					'uplifters-site-builder-blocks'
				) }
				instructions={ __(
					'The footer is built from Uplifters layout blocks (Group, Row and Column Layout), which this site does not have.',
					'uplifters-site-builder-blocks'
				) }
			/>
		</div>
	);
}

function Editor({ attributes, setAttributes, clientId }) {
	const device = useGlobalResponsiveDevice();

	const {
		showBottomBar = true,
	} = attributes;

	const backgroundColor = getResponsiveValue(attributes, 'backgroundColor', device, '#111827');
	const textColor = getResponsiveValue(attributes, 'textColor', device, '#d1d5db');
	const borderColor = getResponsiveValue(attributes, 'borderColor', device, '#374151');
	const borderTopWidth = Number(getResponsiveValue(attributes, 'borderTopWidth', device, 0));
	const paddingY = Number(getResponsiveValue(attributes, 'paddingY', device, 64));
	const paddingX = Number(getResponsiveValue(attributes, 'paddingX', device, 24));
	const contentWidth = Number(getResponsiveValue(attributes, 'contentWidth', device, 1280));
	const linkColor = getResponsiveValue(attributes, 'linkColor', device, '#d1d5db');
	const linkHoverColor = getResponsiveValue(attributes, 'linkHoverColor', device, '#ffffff');
	const fontFamily = getResponsiveValue(attributes, 'fontFamily', device, 'inherit');
	const fontSize = Number(getResponsiveValue(attributes, 'fontSize', device, 15)) || 15;
	const bottomBgColor = getResponsiveValue(attributes, 'bottomBgColor', device, '');
	const bottomPaddingY = Number(getResponsiveValue(attributes, 'bottomPaddingY', device, 20));
	const bottomBorderWidth = Number(getResponsiveValue(attributes, 'bottomBorderWidth', device, 1));
	const bottomSpacing = Number(getResponsiveValue(attributes, 'bottomSpacing', device, 48));

	const [openSettingsPanel, setOpenSettingsPanel] = useState(null);
	const [openStylesPanel, setOpenStylesPanel] = useState(null);

	const toggleSettingsPanel = (panelName) => {
		setOpenSettingsPanel((currentPanel) =>
			currentPanel === panelName ? null : panelName
		);
	};

	const toggleStylesPanel = (panelName) => {
		setOpenStylesPanel((currentPanel) =>
			currentPanel === panelName ? null : panelName
		);
	};

	const registry = useRegistry();
	const children = useSelect((select) => select(blockEditorStore).getBlocks(clientId), [clientId]);
	const { replaceInnerBlocks, updateBlockAttributes } = useDispatch(blockEditorStore);

	// The content group, the Row of link columns and the bottom bar in it.
	const inner = children.find((block) => block.name === GROUP_LAYOUT);
	const columnsBlock = inner?.innerBlocks.find((block) => hasClass(block, COLUMNS_CLASS));
	const bottom = inner?.innerBlocks.find((block) => hasClass(block, BOTTOM_CLASS));

	// Every column is a block, or an empty column waiting for one.
	const columnCount = columnsBlock
		? Math.max(Number(columnsBlock.attributes.sections) || 0, columnsBlock.innerBlocks.length, 1)
		: 0;

	// The columns setting and the bottom bar toggle follow the blocks the
	// footer has.
	useEffect(() => {
		if (!inner) {
			return;
		}

		if ((columnsBlock && columnCount !== attributes.columns) || Boolean(bottom) !== showBottomBar) {
			setAttributes({ columns: columnsBlock ? columnCount : attributes.columns, showBottomBar: Boolean(bottom) });
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [Boolean(inner), columnCount, Boolean(bottom)]);

	// Fewer columns takes the last ones off with what they hold; more adds
	// columns after them, each in a Column of its own. The Row starts from
	// equal widths again. One step: the Row sees its blocks and its attributes
	// change together, so it leaves them as they are.
	const setColumns = (count) => {
		if (!columnsBlock) {
			return;
		}

		const next = columnsBlock.innerBlocks.slice(0, count);

		for (let index = next.length; index < count; index++) {
			next.push(createBlocksFromInnerBlocksTemplate([newColumn(index)])[0]);
		}

		registry.batch(() => {
			replaceInnerBlocks(columnsBlock.clientId, next, false);
			updateBlockAttributes(columnsBlock.clientId, {
				sections: count,
				columnWidths: equalWidths(count),
				childOrder: perDevice([]),
			});
		});
		setAttributes({ columns: count });
	};

	const setBottomBar = (on) => {
		if (!inner) {
			return;
		}

		if (on && !bottom) {
			replaceInnerBlocks(inner.clientId, [...inner.innerBlocks, createBlocksFromInnerBlocksTemplate([BOTTOM])[0]], false);
		} else if (!on && bottom) {
			replaceInnerBlocks(inner.clientId, inner.innerBlocks.filter((block) => block !== bottom), false);
		}

		setAttributes({ showBottomBar: on });
	};

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 700', 'uplifters-site-builder-blocks'), color: '#374151' },
			{ name: __('Gray 300', 'uplifters-site-builder-blocks'), color: '#d1d5db' },
			{ name: __('Gray 50', 'uplifters-site-builder-blocks'), color: '#f9fafb' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			PREFIX,
			`${PREFIX}--editor`,
			`${PREFIX}--device-${device}`,
		].join(' '),
		style: {
			backgroundColor,
			color: textColor,
			borderTop: borderTopWidth ? `${borderTopWidth}px solid ${borderColor}` : undefined,
			fontFamily: getFontFamilyCss(fontFamily),
			fontSize: `${fontSize}px`,
			[`--${PREFIX}-width`]: `${contentWidth}px`,
			[`--${PREFIX}-padding`]: `${paddingY}px ${paddingX}px`,
			[`--${PREFIX}-link`]: linkColor,
			[`--${PREFIX}-link-hover`]: linkHoverColor,
			[`--${PREFIX}-border`]: borderColor,
			[`--${PREFIX}-bottom-bg`]: bottomBgColor || 'transparent',
			[`--${PREFIX}-bottom-padding`]: `${bottomPaddingY}px`,
			[`--${PREFIX}-bottom-border`]: `${bottomBorderWidth}px`,
			[`--${PREFIX}-bottom-space`]: `${bottomSpacing}px`,
		},
	});

	const innerBlocksProps = useInnerBlocksProps(blockProps, {
		allowedBlocks: [GROUP_LAYOUT],
		template: [INNER],
		templateLock: false,
		renderAppender: false,
	});

	const colorControl = (text, attributeName, value, fallback, clearable = false) => (
		<BaseControl>
			<BaseControl.VisualLabel>{text}</BaseControl.VisualLabel>
			<ColorPalette
				aria-label={text}
				colors={palette}
				value={value}
				onChange={(next) => setResponsiveValue(attributes, setAttributes, attributeName, device, next || fallback)}
				enableAlpha
				clearable={clearable}
			/>
		</BaseControl>
	);

	const rangeControl = (text, attributeName, value, fallback, min, max) => (
		<RangeControl
			label={text}
			value={value}
			onChange={(next) => {
				const number = Number(next);

				setResponsiveValue(attributes, setAttributes, attributeName, device, Number.isFinite(number) ? number : fallback);
			}}
			min={min}
			max={max}
			step={1}
		/>
	);

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Columns and Bottom Bar', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'columnsBottomBar'}
					onToggle={() => toggleSettingsPanel('columnsBottomBar')}
				>
					<RangeControl
						label={__('Columns', 'uplifters-site-builder-blocks')}
						value={columnCount || 1}
						onChange={(value) => setColumns(Math.min(6, Math.max(1, Number(value) || 1)))}
						help={__('Fewer columns removes the last ones with what they hold.', 'uplifters-site-builder-blocks')}
						min={1}
						max={6}
						step={1}
						disabled={!columnsBlock}
					/>

					<ToggleControl
						label={__('Bottom Bar', 'uplifters-site-builder-blocks')}
						help={__('A row under the columns, for the copyright notice, payment icons or social icons.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showBottomBar)}
						onChange={(value) => setBottomBar(Boolean(value))}
						disabled={!inner}
					/>

					<p className="uplifters-site-builder-blocks-store-footer-layout__panel-help">
						{__('The columns are a Row of Columns, each holding a Row Layout with its title and links. Select the Row for the columns\' widths, gap and order on each device, or a column for its title and links.', 'uplifters-site-builder-blocks')}
					</p>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Footer', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'footer'}
					onToggle={() => toggleStylesPanel('footer')}
				>
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'backgroundColor', backgroundColor, '#111827')}
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'textColor', textColor, '#d1d5db')}
					{colorControl(__('Borders', 'uplifters-site-builder-blocks'), 'borderColor', borderColor, '#374151')}
					{rangeControl(__('Top Border (px)', 'uplifters-site-builder-blocks'), 'borderTopWidth', borderTopWidth, 0, 0, 20)}
					{rangeControl(__('Vertical Padding (px)', 'uplifters-site-builder-blocks'), 'paddingY', paddingY, 64, 0, 200)}
					{rangeControl(__('Side Padding (px)', 'uplifters-site-builder-blocks'), 'paddingX', paddingX, 24, 0, 120)}
					{rangeControl(__('Content Width (px)', 'uplifters-site-builder-blocks'), 'contentWidth', contentWidth, 1280, 600, 2400)}

					<ResponsiveFontFamilyControl
						label={__('Font Family', 'uplifters-site-builder-blocks')}
						device={device}
						attributes={attributes}
						setAttributes={setAttributes}
						attributeName="fontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>

					{rangeControl(__('Font Size (px)', 'uplifters-site-builder-blocks'), 'fontSize', fontSize, 15, 10, 30)}
				</PanelBody>

				<PanelBody
					title={__('Links', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'links'}
					onToggle={() => toggleStylesPanel('links')}
				>
					{colorControl(__('Link', 'uplifters-site-builder-blocks'), 'linkColor', linkColor, '#d1d5db')}
					{colorControl(__('Link Hover', 'uplifters-site-builder-blocks'), 'linkHoverColor', linkHoverColor, '#ffffff')}
				</PanelBody>

				{showBottomBar && (
					<PanelBody
						title={__('Bottom Bar', 'uplifters-site-builder-blocks')}
						initialOpen={false}
						opened={openStylesPanel === 'bottom'}
						onToggle={() => toggleStylesPanel('bottom')}
					>
						{colorControl(__('Background (empty: the footer\'s)', 'uplifters-site-builder-blocks'), 'bottomBgColor', bottomBgColor, '', true)}
						{rangeControl(__('Space Above (px)', 'uplifters-site-builder-blocks'), 'bottomSpacing', bottomSpacing, 48, 0, 200)}
						{rangeControl(__('Vertical Padding (px)', 'uplifters-site-builder-blocks'), 'bottomPaddingY', bottomPaddingY, 20, 0, 120)}
						{rangeControl(__('Top Border (px)', 'uplifters-site-builder-blocks'), 'bottomBorderWidth', bottomBorderWidth, 1, 0, 20)}
					</PanelBody>
				)}
			</InspectorControls>

			<div {...innerBlocksProps} />
		</>
	);
}
