import './editor.scss';
import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import {
	InspectorControls,
	useBlockProps,
} from '@wordpress/block-editor';

import {
	PanelBody,
	ToggleControl,
	RangeControl,
	BaseControl,
	SelectControl,
	TextControl,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { __ } from '@wordpress/i18n';
import {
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

const JUSTIFY = {
	left: 'flex-start',
	center: 'center',
	right: 'flex-end',
};

// Sample chips; on the site they are the filters the shop page uses.
const SAMPLE = [
	__('Color: Blue', 'uplifters-site-builder-blocks'),
	__('Size: M', 'uplifters-site-builder-blocks'),
	__('Price: $20 – $80', 'uplifters-site-builder-blocks'),
	__('In stock', 'uplifters-site-builder-blocks'),
];

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		label = '',
		showClearAll = true,
		chipStyle = 'pill',
	} = attributes;

	const alignment = getResponsiveValue(attributes, 'alignment', device, 'left');
	const gap = Number(getResponsiveValue(attributes, 'gap', device, 8));
	const chipBgColor = getResponsiveValue(attributes, 'chipBgColor', device, '#f3f4f6');
	const chipTextColor = getResponsiveValue(attributes, 'chipTextColor', device, '#111827');
	const chipBorderColor = getResponsiveValue(attributes, 'chipBorderColor', device, '#d1d5db');
	const clearColor = getResponsiveValue(attributes, 'clearColor', device, '#111827');
	const labelColor = getResponsiveValue(attributes, 'labelColor', device, '#6b7280');
	const fontFamily = getResponsiveValue(attributes, 'fontFamily', device, 'inherit');
	const fontSize = Number(getResponsiveValue(attributes, 'fontSize', device, 14)) || 14;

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
			{ name: __('Gray 300', 'uplifters-site-builder-blocks'), color: '#d1d5db' },
			{ name: __('Gray 100', 'uplifters-site-builder-blocks'), color: '#f3f4f6' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-selected-filters',
			'uplifters-site-builder-blocks-selected-filters--editor',
			`uplifters-site-builder-blocks-selected-filters--device-${device}`,
			`is-${chipStyle}`,
		].join(' '),
		style: {
			justifyContent: JUSTIFY[alignment],
			gap: `${gap}px`,
			fontFamily: getFontFamilyCss(fontFamily),
			fontSize: `${fontSize}px`,
		},
	});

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

	const chip = {
		pill: { backgroundColor: chipBgColor, color: chipTextColor, borderRadius: '999px' },
		outline: { backgroundColor: 'transparent', borderColor: chipBorderColor, color: chipTextColor, borderRadius: '999px' },
		minimal: { backgroundColor: 'transparent', color: chipTextColor, borderRadius: '4px', paddingLeft: '4px', paddingRight: '4px' },
	}[chipStyle];

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Label and Clear All', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'labelClearAll'}
					onToggle={() => toggleSettingsPanel('labelClearAll')}
				>
					<TextControl
						label={__('Label', 'uplifters-site-builder-blocks')}
						help={__('Shown before the chips. Leave empty for none.', 'uplifters-site-builder-blocks')}
						value={label}
						placeholder={__('Filtered by:', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ label: value })}
					/>

					<ToggleControl
						label={__('Show "Clear all"', 'uplifters-site-builder-blocks')}
						checked={Boolean(showClearAll)}
						onChange={(value) => setAttributes({ showClearAll: Boolean(value) })}
					/>

					<p className="uplifters-site-builder-blocks-selected-filters__panel-help">
						{__('Shows only while filters are in use on the shop, a product archive or search.', 'uplifters-site-builder-blocks')}
					</p>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Chips', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'chips'}
					onToggle={() => toggleStylesPanel('chips')}
				>
					<SelectControl
						label={__('Style', 'uplifters-site-builder-blocks')}
						value={chipStyle}
						options={[
							{ label: __('Pill', 'uplifters-site-builder-blocks'), value: 'pill' },
							{ label: __('Outline', 'uplifters-site-builder-blocks'), value: 'outline' },
							{ label: __('Minimal', 'uplifters-site-builder-blocks'), value: 'minimal' },
						]}
						onChange={(value) => setAttributes({ chipStyle: value })}
					/>

					<SelectControl
						label={__('Alignment', 'uplifters-site-builder-blocks')}
						value={alignment}
						options={[
							{ label: __('Left', 'uplifters-site-builder-blocks'), value: 'left' },
							{ label: __('Center', 'uplifters-site-builder-blocks'), value: 'center' },
							{ label: __('Right', 'uplifters-site-builder-blocks'), value: 'right' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'alignment', device, value)}
					/>

					{rangeControl(__('Gap (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 8, 0, 40)}
				</PanelBody>

				<PanelBody
					title={__('Colors', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'colors'}
					onToggle={() => toggleStylesPanel('colors')}
				>
					{chipStyle === 'pill' && colorControl(__('Chip Background', 'uplifters-site-builder-blocks'), 'chipBgColor', chipBgColor, '#f3f4f6')}
					{chipStyle === 'outline' && colorControl(__('Chip Border', 'uplifters-site-builder-blocks'), 'chipBorderColor', chipBorderColor, '#d1d5db')}
					{colorControl(__('Chip Text', 'uplifters-site-builder-blocks'), 'chipTextColor', chipTextColor, '#111827')}
					{showClearAll && colorControl(__('Clear All', 'uplifters-site-builder-blocks'), 'clearColor', clearColor, '#111827')}
					{label && colorControl(__('Label', 'uplifters-site-builder-blocks'), 'labelColor', labelColor, '#6b7280')}
				</PanelBody>

				<PanelBody
					title={__('Typography', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'typography'}
					onToggle={() => toggleStylesPanel('typography')}
				>
					<ResponsiveFontFamilyControl
						label={__('Font Family', 'uplifters-site-builder-blocks')}
						device={device}
						attributes={attributes}
						setAttributes={setAttributes}
						attributeName="fontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>

					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'fontSize', fontSize, 14, 10, 30)}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				{label && (
					<p className="uplifters-site-builder-blocks-selected-filters__label" style={{ color: labelColor }}>
						{label}
					</p>
				)}

				<ul className="uplifters-site-builder-blocks-selected-filters__list" style={{ gap: `${gap}px` }}>
					{SAMPLE.map((text) => (
						<li key={text}>
							<span className="uplifters-site-builder-blocks-selected-filters__chip" style={chip}>
								<span>{text}</span>
								<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
									<path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
								</svg>
							</span>
						</li>
					))}
				</ul>

				{showClearAll && (
					<span className="uplifters-site-builder-blocks-selected-filters__clear" style={{ color: clearColor }}>
						{__('Clear all', 'uplifters-site-builder-blocks')}
					</span>
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="selected-filters" /> : <Editor {...props} />;
}
