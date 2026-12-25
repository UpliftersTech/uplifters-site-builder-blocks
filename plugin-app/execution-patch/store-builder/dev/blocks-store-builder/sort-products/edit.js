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
	Button,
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

// ShopFilters::sort_labels(), WooCommerce's own names.
const LABELS = {
	menu_order: __('Default sorting', 'uplifters-site-builder-blocks'),
	popularity: __('Sort by popularity', 'uplifters-site-builder-blocks'),
	rating: __('Sort by average rating', 'uplifters-site-builder-blocks'),
	date: __('Sort by latest', 'uplifters-site-builder-blocks'),
	price: __('Sort by price: low to high', 'uplifters-site-builder-blocks'),
	'price-desc': __('Sort by price: high to low', 'uplifters-site-builder-blocks'),
};

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		display = 'dropdown',
		label = '',
		showLabel = true,
	} = attributes;

	const options = useMemo(() => {
		const saved = Array.isArray(attributes.options) ? attributes.options.filter((option) => LABELS[option?.value]) : [];
		const listed = saved.map((option) => option.value);

		return [...saved, ...Object.keys(LABELS).filter((value) => !listed.includes(value)).map((value) => ({ value, label: '', show: false }))];
	}, [attributes.options]);

	const alignment = getResponsiveValue(attributes, 'alignment', device, 'right');
	const textColor = getResponsiveValue(attributes, 'textColor', device, '#111827');
	const fieldBgColor = getResponsiveValue(attributes, 'fieldBgColor', device, '#ffffff');
	const fieldBorderColor = getResponsiveValue(attributes, 'fieldBorderColor', device, '#d1d5db');
	const activeBgColor = getResponsiveValue(attributes, 'activeBgColor', device, '#111827');
	const activeTextColor = getResponsiveValue(attributes, 'activeTextColor', device, '#ffffff');
	const radius = Number(getResponsiveValue(attributes, 'radius', device, 8));
	const gap = Number(getResponsiveValue(attributes, 'gap', device, 8));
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
			{ name: __('Gray 300', 'uplifters-site-builder-blocks'), color: '#d1d5db' },
			{ name: __('Gray 100', 'uplifters-site-builder-blocks'), color: '#f3f4f6' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-sort-products',
			'uplifters-site-builder-blocks-sort-products--editor',
			`uplifters-site-builder-blocks-sort-products--device-${device}`,
		].join(' '),
		style: { justifyContent: JUSTIFY[alignment], color: textColor, fontFamily: getFontFamilyCss(fontFamily), fontSize: `${fontSize}px` },
	});

	const updateOption = (index, changes) => {
		setAttributes({ options: options.map((option, position) => (position === index ? { ...option, ...changes } : option)) });
	};

	const moveOption = (index, direction) => {
		const target = index + direction;

		if (target < 0 || target >= options.length) {
			return;
		}

		const next = options.slice();
		[next[index], next[target]] = [next[target], next[index]];
		setAttributes({ options: next });
	};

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

	const shown = options.filter((option) => option.show);
	const field = { borderRadius: `${radius}px`, backgroundColor: fieldBgColor, borderColor: fieldBorderColor, color: textColor };
	const labelText = label || __('Sort by', 'uplifters-site-builder-blocks');

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Label', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'label'}
					onToggle={() => toggleSettingsPanel('label')}
				>
					<TextControl
						label={__('Label', 'uplifters-site-builder-blocks')}
						value={label}
						placeholder={__('Sort by', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ label: value })}
					/>

					<ToggleControl
						label={__('Show Label', 'uplifters-site-builder-blocks')}
						help={__('Hidden, screen readers still announce it.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showLabel)}
						onChange={(value) => setAttributes({ showLabel: Boolean(value) })}
					/>
				</PanelBody>

				<PanelBody
					title={__('Sort Options', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'sortOptions'}
					onToggle={() => toggleSettingsPanel('sortOptions')}
				>
					{options.map((option, index) => (
						<div key={option.value} className="uplifters-site-builder-blocks-sort-products__option-control">
							<ToggleControl
								label={LABELS[option.value]}
								checked={Boolean(option.show)}
								onChange={(value) => updateOption(index, { show: Boolean(value) })}
							/>

							{option.show && (
								<TextControl
									label={__('Shown As', 'uplifters-site-builder-blocks')}
									value={option.label || ''}
									placeholder={LABELS[option.value]}
									onChange={(value) => updateOption(index, { label: value })}
								/>
							)}

							<div className="uplifters-site-builder-blocks-sort-products__option-move">
								<Button size="small" variant="tertiary" disabled={index === 0} onClick={() => moveOption(index, -1)}>
									{__('Move up', 'uplifters-site-builder-blocks')}
								</Button>
								<Button size="small" variant="tertiary" disabled={index === options.length - 1} onClick={() => moveOption(index, 1)}>
									{__('Move down', 'uplifters-site-builder-blocks')}
								</Button>
							</div>
						</div>
					))}

					<p className="uplifters-site-builder-blocks-sort-products__panel-help">
						{__('"Sort by average rating" shows only while the store shows ratings.', 'uplifters-site-builder-blocks')}
					</p>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Field and Buttons', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'field'}
					onToggle={() => toggleStylesPanel('field')}
				>
					<SelectControl
						label={__('Display', 'uplifters-site-builder-blocks')}
						value={display}
						options={[
							{ label: __('Dropdown', 'uplifters-site-builder-blocks'), value: 'dropdown' },
							{ label: __('Buttons', 'uplifters-site-builder-blocks'), value: 'buttons' },
						]}
						onChange={(value) => setAttributes({ display: value })}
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

					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'textColor', textColor, '#111827')}
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'fieldBgColor', fieldBgColor, '#ffffff')}
					{colorControl(__('Border', 'uplifters-site-builder-blocks'), 'fieldBorderColor', fieldBorderColor, '#d1d5db')}
					{display === 'buttons' && colorControl(__('Chosen Order', 'uplifters-site-builder-blocks'), 'activeBgColor', activeBgColor, '#111827')}
					{display === 'buttons' && colorControl(__('Chosen Order Text', 'uplifters-site-builder-blocks'), 'activeTextColor', activeTextColor, '#ffffff')}
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'radius', radius, 8, 0, 60)}
					{rangeControl(__('Gap (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 8, 0, 40)}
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
				<div className="uplifters-site-builder-blocks-sort-products__row" style={{ gap: `${gap}px`, justifyContent: JUSTIFY[alignment] }}>
					{showLabel && <span className="uplifters-site-builder-blocks-sort-products__label">{labelText}</span>}

					{display === 'dropdown' ? (
						<span className="uplifters-site-builder-blocks-sort-products__select" style={field}>
							{shown[0] ? shown[0].label || LABELS[shown[0].value] : __('No orders shown', 'uplifters-site-builder-blocks')}
							<span aria-hidden="true">▾</span>
						</span>
					) : (
						shown.map((option, index) => (
							<span
								key={option.value}
								className="uplifters-site-builder-blocks-sort-products__button"
								style={index === 0 ? { ...field, backgroundColor: activeBgColor, borderColor: activeBgColor, color: activeTextColor } : field}
							>
								{option.label || LABELS[option.value]}
							</span>
						))
					)}
				</div>
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="sort-products" /> : <Editor {...props} />;
}
