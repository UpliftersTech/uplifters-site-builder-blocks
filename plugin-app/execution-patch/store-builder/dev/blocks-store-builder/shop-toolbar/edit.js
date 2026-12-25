import './editor.scss';
import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import {
	InspectorControls,
	useBlockProps,
	useInnerBlocksProps,
} from '@wordpress/block-editor';

import {
	PanelBody,
	ToggleControl,
	RangeControl,
	BaseControl,
	SelectControl,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { __ } from '@wordpress/i18n';
import {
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

const TEMPLATE = [
	['uplifters-site-builder-blocks/results-summary', {}],
	['uplifters-site-builder-blocks/sort-products', {}],
];

const GRID_ICON = 'M1 2.5A1.5 1.5 0 0 1 2.5 1h3A1.5 1.5 0 0 1 7 2.5v3A1.5 1.5 0 0 1 5.5 7h-3A1.5 1.5 0 0 1 1 5.5zm8 0A1.5 1.5 0 0 1 10.5 1h3A1.5 1.5 0 0 1 15 2.5v3A1.5 1.5 0 0 1 13.5 7h-3A1.5 1.5 0 0 1 9 5.5zm-8 8A1.5 1.5 0 0 1 2.5 9h3A1.5 1.5 0 0 1 7 10.5v3A1.5 1.5 0 0 1 5.5 15h-3A1.5 1.5 0 0 1 1 13.5zm8 0A1.5 1.5 0 0 1 10.5 9h3a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 13.5z';
const LIST_ICON = 'M0 2.5A1.5 1.5 0 0 1 1.5 1h3A1.5 1.5 0 0 1 6 2.5v3A1.5 1.5 0 0 1 4.5 7h-3A1.5 1.5 0 0 1 0 5.5zm0 8A1.5 1.5 0 0 1 1.5 9h3A1.5 1.5 0 0 1 6 10.5v3A1.5 1.5 0 0 1 4.5 15h-3A1.5 1.5 0 0 1 0 13.5zM8 3.25a.75.75 0 0 1 .75-.75h6.5a.75.75 0 0 1 0 1.5h-6.5A.75.75 0 0 1 8 3.25m0 3a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5A.75.75 0 0 1 8 6.25m0 5a.75.75 0 0 1 .75-.75h6.5a.75.75 0 0 1 0 1.5h-6.5a.75.75 0 0 1-.75-.75m0 3a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1-.75-.75';

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		showToggle = true,
		defaultView = 'grid',
	} = attributes;

	const bgColor = getResponsiveValue(attributes, 'bgColor', device, 'rgba(0,0,0,0)');
	const borderColor = getResponsiveValue(attributes, 'borderColor', device, '#e5e7eb');
	const borderWidth = Number(getResponsiveValue(attributes, 'borderWidth', device, 1));
	const radius = Number(getResponsiveValue(attributes, 'radius', device, 10));
	const padding = Number(getResponsiveValue(attributes, 'padding', device, 12));
	const gap = Number(getResponsiveValue(attributes, 'gap', device, 16));
	const iconColor = getResponsiveValue(attributes, 'iconColor', device, '#6b7280');
	const activeColor = getResponsiveValue(attributes, 'activeColor', device, '#111827');
	const activeBgColor = getResponsiveValue(attributes, 'activeBgColor', device, '#f3f4f6');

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

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 500', 'uplifters-site-builder-blocks'), color: '#6b7280' },
			{ name: __('Gray 200', 'uplifters-site-builder-blocks'), color: '#e5e7eb' },
			{ name: __('Gray 100', 'uplifters-site-builder-blocks'), color: '#f3f4f6' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-shop-toolbar',
			'uplifters-site-builder-blocks-shop-toolbar--editor',
			`uplifters-site-builder-blocks-shop-toolbar--device-${device}`,
		].join(' '),
		style: {
			gap: `${gap}px`,
			padding: `${padding}px`,
			backgroundColor: bgColor,
			borderColor,
			borderWidth: `${borderWidth}px`,
			borderRadius: `${radius}px`,
		},
	});

	const innerBlocksProps = useInnerBlocksProps(
		{
			className: 'uplifters-site-builder-blocks-shop-toolbar__content',
			style: { gap: `${gap}px` },
		},
		{
			template: TEMPLATE,
			templateLock: false,
			orientation: 'horizontal',
		}
	);

	const colorControl = (text, attributeName, value, fallback) => (
		<BaseControl>
			<BaseControl.VisualLabel>{text}</BaseControl.VisualLabel>
			<ColorPalette
				aria-label={text}
				colors={palette}
				value={value}
				onChange={(next) =>
					setResponsiveValue(attributes, setAttributes, attributeName, device, next || fallback)
				}
				enableAlpha
			/>
		</BaseControl>
	);

	const rangeControl = (text, attributeName, value, fallback, min, max) => (
		<RangeControl
			label={text}
			value={value}
			onChange={(next) => {
				const number = Number(next);

				setResponsiveValue(
					attributes,
					setAttributes,
					attributeName,
					device,
					Number.isFinite(number) ? number : fallback
				);
			}}
			min={min}
			max={max}
			step={1}
		/>
	);

	const view = (name, path, label) => (
		<span
			className="uplifters-site-builder-blocks-shop-toolbar__view"
			title={label}
			style={defaultView === name ? { color: activeColor, backgroundColor: activeBgColor } : { color: iconColor }}
		>
			<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
				<path d={path} />
			</svg>
		</span>
	);

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('View Switch', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'view'}
					onToggle={() => toggleSettingsPanel('view')}
				>
					<ToggleControl
						label={__('Show Grid/List Switch', 'uplifters-site-builder-blocks')}
						help={__('Switches the first Product Catalog on the page between grid and list cards. Shoppers keep their choice on the next pages.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showToggle)}
						onChange={(value) => setAttributes({ showToggle: Boolean(value) })}
					/>

					{showToggle && (
						<SelectControl
							label={__('Default View', 'uplifters-site-builder-blocks')}
							value={defaultView}
							options={[
								{ label: __('Grid', 'uplifters-site-builder-blocks'), value: 'grid' },
								{ label: __('List', 'uplifters-site-builder-blocks'), value: 'list' },
							]}
							onChange={(value) => setAttributes({ defaultView: value })}
						/>
					)}
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Bar', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'bar'}
					onToggle={() => toggleStylesPanel('bar')}
				>
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'bgColor', bgColor, 'rgba(0,0,0,0)')}
					{colorControl(__('Border', 'uplifters-site-builder-blocks'), 'borderColor', borderColor, '#e5e7eb')}
					{rangeControl(__('Border Width (px)', 'uplifters-site-builder-blocks'), 'borderWidth', borderWidth, 1, 0, 10)}
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'radius', radius, 10, 0, 60)}
					{rangeControl(__('Padding (px)', 'uplifters-site-builder-blocks'), 'padding', padding, 12, 0, 60)}
					{rangeControl(__('Gap (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 16, 0, 60)}
				</PanelBody>

				{showToggle && (
					<PanelBody
						title={__('View Switch', 'uplifters-site-builder-blocks')}
						initialOpen={false}
						opened={openStylesPanel === 'view'}
						onToggle={() => toggleStylesPanel('view')}
					>
						{colorControl(__('Icon', 'uplifters-site-builder-blocks'), 'iconColor', iconColor, '#6b7280')}
						{colorControl(__('Chosen Icon', 'uplifters-site-builder-blocks'), 'activeColor', activeColor, '#111827')}
						{colorControl(__('Chosen Background', 'uplifters-site-builder-blocks'), 'activeBgColor', activeBgColor, '#f3f4f6')}
					</PanelBody>
				)}
			</InspectorControls>

			<div {...blockProps}>
				<div {...innerBlocksProps} />

				{showToggle && (
					<div className="uplifters-site-builder-blocks-shop-toolbar__views" aria-hidden="true">
						{view('grid', GRID_ICON, __('Grid view', 'uplifters-site-builder-blocks'))}
						{view('list', LIST_ICON, __('List view', 'uplifters-site-builder-blocks'))}
					</div>
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="shop-toolbar" /> : <Editor {...props} />;
}
