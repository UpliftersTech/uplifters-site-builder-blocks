import './editor.scss';
import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import {
	InspectorControls,
	useBlockProps,
} from '@wordpress/block-editor';

import {
	PanelBody,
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

// A sample of what the shop shows; the real count comes from the archive.
const SAMPLE = {
	range: __('Showing 1–12 of 48 products', 'uplifters-site-builder-blocks'),
	count: __('48 products', 'uplifters-site-builder-blocks'),
	badge: __('48 products', 'uplifters-site-builder-blocks'),
};

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const { format = 'range' } = attributes;

	const alignment = getResponsiveValue(attributes, 'alignment', device, 'left');
	const textColor = getResponsiveValue(attributes, 'textColor', device, '#4b5563');
	const badgeBgColor = getResponsiveValue(attributes, 'badgeBgColor', device, '#f3f4f6');
	const badgeTextColor = getResponsiveValue(attributes, 'badgeTextColor', device, '#111827');
	const badgeRadius = Number(getResponsiveValue(attributes, 'badgeRadius', device, 999));
	const fontFamily = getResponsiveValue(attributes, 'fontFamily', device, 'inherit');
	const fontSize = Number(getResponsiveValue(attributes, 'fontSize', device, 14)) || 14;
	const fontWeight = String(getResponsiveValue(attributes, 'fontWeight', device, '500'));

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
			{ name: __('Gray 600', 'uplifters-site-builder-blocks'), color: '#4b5563' },
			{ name: __('Gray 100', 'uplifters-site-builder-blocks'), color: '#f3f4f6' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-results-summary',
			'uplifters-site-builder-blocks-results-summary--editor',
			`uplifters-site-builder-blocks-results-summary--device-${device}`,
			`is-${format}`,
		].join(' '),
		style: {
			textAlign: alignment,
			color: textColor,
			fontFamily: getFontFamilyCss(fontFamily),
			fontSize: `${fontSize}px`,
			fontWeight,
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

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Format', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'format'}
					onToggle={() => toggleSettingsPanel('format')}
				>
					<SelectControl
						label={__('Format', 'uplifters-site-builder-blocks')}
						value={format}
						options={[
							{ label: __('Range (Showing 1–12 of 48 products)', 'uplifters-site-builder-blocks'), value: 'range' },
							{ label: __('Count (48 products)', 'uplifters-site-builder-blocks'), value: 'count' },
							{ label: __('Badge', 'uplifters-site-builder-blocks'), value: 'badge' },
						]}
						onChange={(value) => setAttributes({ format: value })}
					/>

					<p className="uplifters-site-builder-blocks-results-summary__panel-help">
						{__('Counts the products of the shop, product archive or search the page shows, with its filters. Elsewhere it shows nothing.', 'uplifters-site-builder-blocks')}
					</p>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				{format === 'badge' && (
					<PanelBody
						title={__('Badge', 'uplifters-site-builder-blocks')}
						initialOpen={false}
						opened={openStylesPanel === 'badge'}
						onToggle={() => toggleStylesPanel('badge')}
					>
						{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'badgeBgColor', badgeBgColor, '#f3f4f6')}
						{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'badgeTextColor', badgeTextColor, '#111827')}
						{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'badgeRadius', Math.min(badgeRadius, 60), 999, 0, 60)}
					</PanelBody>
				)}

				<PanelBody
					title={__('Typography', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'typography'}
					onToggle={() => toggleStylesPanel('typography')}
				>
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

					{colorControl(__('Color', 'uplifters-site-builder-blocks'), 'textColor', textColor, '#4b5563')}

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

					<SelectControl
						label={__('Weight', 'uplifters-site-builder-blocks')}
						value={fontWeight}
						options={[
							{ label: __('Regular', 'uplifters-site-builder-blocks'), value: '400' },
							{ label: __('Medium', 'uplifters-site-builder-blocks'), value: '500' },
							{ label: __('Semi Bold', 'uplifters-site-builder-blocks'), value: '600' },
							{ label: __('Bold', 'uplifters-site-builder-blocks'), value: '700' },
							{ label: __('Extra Bold', 'uplifters-site-builder-blocks'), value: '800' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'fontWeight', device, value)}
					/>
				</PanelBody>
			</InspectorControls>

			<p {...blockProps}>
				{format === 'badge' ? (
					<span
						className="uplifters-site-builder-blocks-results-summary__badge"
						style={{ backgroundColor: badgeBgColor, color: badgeTextColor, borderRadius: `${badgeRadius}px` }}
					>
						{SAMPLE.badge}
					</span>
				) : (
					SAMPLE[format] || SAMPLE.range
				)}
			</p>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="results-summary" /> : <Editor {...props} />;
}
