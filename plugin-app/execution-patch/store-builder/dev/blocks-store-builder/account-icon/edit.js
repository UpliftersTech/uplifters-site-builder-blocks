import './editor.scss';
import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import { InspectorControls, useBlockProps } from '@wordpress/block-editor';

import {
	PanelBody,
	RangeControl,
	BaseControl,
	SelectControl,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { __ } from '@wordpress/i18n';
import { useMemo, useState } from '@wordpress/element';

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

// render.php's icons.
const ICONS = {
	person: ['M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6m2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0m4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4m-1-.004c-.001-.246-.154-.986-.832-1.664C11.516 10.68 10.289 10 8 10s-3.516.68-4.168 1.332c-.678.678-.83 1.418-.832 1.664z'],
	'person-circle': ['M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0', 'M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1'],
	'person-badge': ['M6.5 2a.5.5 0 0 0 0 1h3a.5.5 0 0 0 0-1zM11 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0', 'M4.5 0A2.5 2.5 0 0 0 2 2.5V14a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V2.5A2.5 2.5 0 0 0 11.5 0zM3 2.5A1.5 1.5 0 0 1 4.5 1h7A1.5 1.5 0 0 1 13 2.5v10.795a4.2 4.2 0 0 0-.776-.492C11.392 12.387 10.063 12 8 12s-3.392.387-4.224.803a4.2 4.2 0 0 0-.776.492z'],
	'person-square': ['M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0', 'M2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2zm12 1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1v-1c0-1-1-4-6-4s-6 3-6 4v1a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z'],
};

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const { icon = 'person' } = attributes;

	const iconSize = Number(getResponsiveValue(attributes, 'iconSize', device, 22));
	const iconColor = getResponsiveValue(attributes, 'iconColor', device, '#111827');
	const hoverColor = getResponsiveValue(attributes, 'hoverColor', device, '#2563eb');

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
			{ name: __('Gray 700', 'uplifters-site-builder-blocks'), color: '#374151' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-account-icon',
			'uplifters-site-builder-blocks-account-icon--editor',
		].join(' '),
	});

	const colorControl = (text, attributeName, value, fallback) => (
		<BaseControl>
			<BaseControl.VisualLabel>{text}</BaseControl.VisualLabel>
			<ColorPalette
				aria-label={text}
				colors={palette}
				value={value}
				onChange={(next) => setResponsiveValue(attributes, setAttributes, attributeName, device, next || fallback)}
				enableAlpha
			/>
		</BaseControl>
	);

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Icon', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'icon'}
					onToggle={() => toggleSettingsPanel('icon')}
				>
					<SelectControl
						label={__('Icon', 'uplifters-site-builder-blocks')}
						value={icon}
						options={[
							{ label: __('Person', 'uplifters-site-builder-blocks'), value: 'person' },
							{ label: __('Person in a circle', 'uplifters-site-builder-blocks'), value: 'person-circle' },
							{ label: __('Badge', 'uplifters-site-builder-blocks'), value: 'person-badge' },
							{ label: __('Person in a square', 'uplifters-site-builder-blocks'), value: 'person-square' },
						]}
						onChange={(value) => setAttributes({ icon: value })}
					/>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Icon', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'icon'}
					onToggle={() => toggleStylesPanel('icon')}
				>
					<RangeControl
						label={__('Icon Size (px)', 'uplifters-site-builder-blocks')}
						value={iconSize}
						onChange={(next) => {
							const number = Number(next);

							setResponsiveValue(attributes, setAttributes, 'iconSize', device, Number.isFinite(number) ? number : 22);
						}}
						min={12}
						max={64}
						step={1}
					/>
					{colorControl(__('Icon', 'uplifters-site-builder-blocks'), 'iconColor', iconColor, '#111827')}
					{colorControl(__('Hover', 'uplifters-site-builder-blocks'), 'hoverColor', hoverColor, '#2563eb')}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				<span className="uplifters-site-builder-blocks-account-icon__link">
					<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false" style={{ width: `${iconSize}px`, height: `${iconSize}px`, color: iconColor }}>
						{(ICONS[icon] || ICONS.person).map((d) => (
							<path key={d} d={d} />
						))}
					</svg>
				</span>
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="account-icon" /> : <Editor {...props} />;
}
