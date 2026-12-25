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
	SelectControl,
	Placeholder,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { createBlocksFromInnerBlocksTemplate, getBlockType } from '@wordpress/blocks';
import { useDispatch, useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import {
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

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
const COLUMN_LAYOUT = `${NS}column-layout`;
const LOCK = { move: true, remove: true };

// The layers come from the site module, which can be switched off on its own.
const REQUIRED_BLOCKS = [
	GROUP_LAYOUT,
	LAYOUT_ROW,
	LAYOUT_COLUMN,
	COLUMN_LAYOUT,
];

// render.php, view.js and editor.scss find a row, and the icons' column
// that sits against the end of the row, by these classes.
const ROW_CLASS = 'uplifters-site-builder-blocks-store-header-layout__row';
const CLUSTER_CLASS = 'uplifters-site-builder-blocks-store-header-layout__cluster';

const perDevice = (desktop, tablet = desktop, mobile = tablet) => ({ desktop, tablet, mobile });

/**
 * One row of the header: a Group Layout, so the row's background spans the
 * screen, holding the Row the blocks sit in, one block to a Column, which the
 * header keeps to its content width. A Column with a width of 0 is as wide as
 * its block.
 *
 * Group Layout > Row > a Column each: the row's start, center and end.
 *
 * The group has no space of its own: a row's height is its Row's vertical
 * padding and what is in it.
 *
 * @param {string} kind       top, main or bottom.
 * @param {Object} groupAttrs The Group Layout's attributes.
 * @param {Object} rowAttrs   The Row's attributes.
 * @param {Array}  cells      The blocks for the start, center and end.
 */
const row = (kind, groupAttrs, rowAttrs, cells) => [
	GROUP_LAYOUT,
	{
		className: `${ROW_CLASS} is-${kind}`,
		gap: perDevice(0),
		padding: perDevice(0),
		margin: perDevice(0),
		lock: LOCK,
		...groupAttrs,
	},
	[
		[
			LAYOUT_ROW,
			{ sections: cells.length, gap: perDevice(16), margin: perDevice(0), ...rowAttrs },
			cells.map((cell) => [LAYOUT_COLUMN, {}, [cell]]),
		],
	],
];

// A new row of each kind, with what it usually holds. Start and end share the
// room the center leaves, so the center stays in the middle of the row.
const ROWS = {
	top: row(
		'top',
		{ backgroundColor: perDevice('#111827') },
		{ sections: 2, columnWidths: perDevice([100, 0]), padding: perDevice(0) },
		[
			[`${NS}store-contact`, { textColor: perDevice('#ffffff'), hoverColor: perDevice('#e5e7eb') }],
			// Its icons against the end of the row, also while the contact details
			// have nothing to show and the icons take the first column.
			[`${NS}social-icon`, { iconPosition: perDevice('end') }],
		]
	),
	main: row(
		'main',
		{},
		{ sections: 3, columnWidths: perDevice([50, 0, 50]), padding: perDevice(15, 12, 10) },
		[
			[`${NS}site-logo`, { position: perDevice('start') }],
			[`${NS}navigation-menu`, {}],
			[
				COLUMN_LAYOUT,
				{
					className: CLUSTER_CLASS,
					sections: 5,
					columnWidths: perDevice([0, 0, 0, 0, 0]),
					gap: perDevice(16, 12, 10),
					padding: perDevice(0),
					margin: perDevice(0),
				},
				// The drawer the menu opens has nothing to show, so its column is
				// first: an empty column at the end would keep a gap between the
				// last icon and the edge of the row.
				[
					[`${NS}off-canvas-menu`, { showToggle: false }],
					[`${NS}product-search`, { mode: 'icon-overlay' }],
					[`${NS}account-icon`, {}],
					[`${NS}wishlist-counter`, {}],
					[`${NS}cart-drawer`, {}],
				],
			],
		]
	),
	bottom: row(
		'bottom',
		{},
		{ sections: 1, columnWidths: perDevice([100]), padding: perDevice(4, 4, 2) },
		[[`${NS}all-categories-menu`, {}]]
	),
};

// The kind of a row is in its class, which the editor adds with the row.
const kindOf = (block) => (String(block.attributes.className || '').match(/\bis-(top|main|bottom)\b/) || [])[1] || null;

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
					'Store Header Layout',
					'uplifters-site-builder-blocks'
				) }
				instructions={ __(
					'The header is built from Uplifters layout blocks (Group, Row and Column Layout), which this site does not have.',
					'uplifters-site-builder-blocks'
				) }
			/>
		</div>
	);
}

function Editor({ attributes, setAttributes, clientId }) {
	const device = useGlobalResponsiveDevice();

	const {
		showTopBar = false,
		showBottomRow = false,
		sticky = 'off',
		stuckShadow = 'soft',
	} = attributes;

	const backgroundColor = getResponsiveValue(attributes, 'backgroundColor', device, '#ffffff');
	const paddingX = Number(getResponsiveValue(attributes, 'paddingX', device, 24));
	const contentWidth = Number(getResponsiveValue(attributes, 'contentWidth', device, 1280));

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

	const rows = useSelect((select) => select(blockEditorStore).getBlocks(clientId), [clientId]);
	const { replaceInnerBlocks } = useDispatch(blockEditorStore);

	const kinds = rows.map(kindOf);

	// The toggles follow the rows the header has.
	useEffect(() => {
		if (!rows.length) {
			return;
		}

		const hasTop = kinds.includes('top');
		const hasBottom = kinds.includes('bottom');

		if (hasTop !== showTopBar || hasBottom !== showBottomRow) {
			setAttributes({ showTopBar: hasTop, showBottomRow: hasBottom });
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [kinds.join(',')]);

	// Add or take away a row: the top bar goes first and the bottom row last,
	// with the main row, and any row added by hand, between them.
	const setRow = (kind, on) => {
		const existing = rows.find((block) => kindOf(block) === kind);
		let next = rows;

		if (on && !existing) {
			const created = createBlocksFromInnerBlocksTemplate([ROWS[kind]])[0];

			next = kind === 'top' ? [created, ...rows] : [...rows, created];
		} else if (!on && existing) {
			next = rows.filter((block) => block !== existing);
		}

		replaceInnerBlocks(clientId, next, false);
		setAttributes(kind === 'top' ? { showTopBar: on } : { showBottomRow: on });

		if (!on && kind === 'bottom' && sticky === 'main-bottom') {
			setAttributes({ sticky: 'main' });
		}
	};

	const palette = useMemo(
		() => [
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Gray 50', 'uplifters-site-builder-blocks'), color: '#f9fafb' },
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-store-header-layout',
			'uplifters-site-builder-blocks-store-header-layout--editor',
			`uplifters-site-builder-blocks-store-header-layout--device-${device}`,
		].join(' '),
		style: {
			backgroundColor,
			'--uplifters-site-builder-blocks-store-header-layout-width': `${contentWidth}px`,
			'--uplifters-site-builder-blocks-store-header-layout-padding': `${paddingX}px`,
		},
	});

	const innerBlocksProps = useInnerBlocksProps(blockProps, {
		allowedBlocks: [GROUP_LAYOUT],
		template: [ROWS.main],
		templateLock: false,
		renderAppender: false,
	});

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
					title={__('Rows', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'rows'}
					onToggle={() => toggleSettingsPanel('rows')}
				>
					<ToggleControl
						label={__('Top Bar', 'uplifters-site-builder-blocks')}
						help={__('A thin row above the main row, for contact details, a message or social icons.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showTopBar)}
						onChange={(value) => setRow('top', Boolean(value))}
					/>
					<ToggleControl
						label={__('Bottom Row', 'uplifters-site-builder-blocks')}
						help={__('A row under the main row, for a category menu or links.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showBottomRow)}
						onChange={(value) => setRow('bottom', Boolean(value))}
					/>
					<p className="uplifters-site-builder-blocks-store-header-layout__panel-help">
						{__('Each row is a Group Layout with a Row of Columns, one block in each. Select the row for its background, or its Row for the columns, widths and spacing.', 'uplifters-site-builder-blocks')}
					</p>
				</PanelBody>

				<PanelBody
					title={__('Stay on Screen', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'stayOnScreen'}
					onToggle={() => toggleSettingsPanel('stayOnScreen')}
				>
					<SelectControl
						label={__('Keep on Screen', 'uplifters-site-builder-blocks')}
						value={sticky}
						options={[
							{ label: __('Off', 'uplifters-site-builder-blocks'), value: 'off' },
							{ label: __('The main row', 'uplifters-site-builder-blocks'), value: 'main' },
							...(showBottomRow ? [{ label: __('The main and bottom rows', 'uplifters-site-builder-blocks'), value: 'main-bottom' }] : []),
							{ label: __('The whole header', 'uplifters-site-builder-blocks'), value: 'all' },
						]}
						help={__('Rows that are not kept, like the top bar, scroll away.', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ sticky: value })}
					/>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Header', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'header'}
					onToggle={() => toggleStylesPanel('header')}
				>
					<BaseControl>
						<BaseControl.VisualLabel>{__('Background', 'uplifters-site-builder-blocks')}</BaseControl.VisualLabel>
						<ColorPalette
							aria-label={__('Background', 'uplifters-site-builder-blocks')}
							colors={palette}
							value={backgroundColor}
							onChange={(next) => setResponsiveValue(attributes, setAttributes, 'backgroundColor', device, next || '#ffffff')}
							enableAlpha
						/>
					</BaseControl>

					{sticky !== 'off' && (
						<SelectControl
							label={__('Shadow When Stuck', 'uplifters-site-builder-blocks')}
							value={stuckShadow}
							options={[
								{ label: __('None', 'uplifters-site-builder-blocks'), value: 'none' },
								{ label: __('Soft', 'uplifters-site-builder-blocks'), value: 'soft' },
								{ label: __('Strong', 'uplifters-site-builder-blocks'), value: 'strong' },
							]}
							onChange={(value) => setAttributes({ stuckShadow: value })}
						/>
					)}

					{rangeControl(__('Side Padding (px)', 'uplifters-site-builder-blocks'), 'paddingX', paddingX, 24, 0, 120)}
					{rangeControl(__('Content Width (px)', 'uplifters-site-builder-blocks'), 'contentWidth', contentWidth, 1280, 600, 2400)}
				</PanelBody>
			</InspectorControls>

			<div {...innerBlocksProps} />
		</>
	);
}
