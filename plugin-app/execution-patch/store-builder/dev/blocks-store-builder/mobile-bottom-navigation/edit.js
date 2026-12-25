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

// MobileBottomNavigation::ICONS.
const ICONS = {
	"home": [
		"M8.707 1.5a1 1 0 0 0-1.414 0L.646 8.146a.5.5 0 0 0 .708.708L2 8.207V13.5A1.5 1.5 0 0 0 3.5 15h9a1.5 1.5 0 0 0 1.5-1.5V8.207l.646.647a.5.5 0 0 0 .708-.708L13 5.793V2.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v1.293zM13 7.207V13.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V7.207l5-5z"
	],
	"shop": [
		"M2.97 1.35A1 1 0 0 1 3.73 1h8.54a1 1 0 0 1 .76.35l2.609 3.044A1.5 1.5 0 0 1 16 5.37v.255a2.375 2.375 0 0 1-4.25 1.458A2.37 2.37 0 0 1 9.875 8 2.37 2.37 0 0 1 8 7.083 2.37 2.37 0 0 1 6.125 8a2.37 2.37 0 0 1-1.875-.917A2.375 2.375 0 0 1 0 5.625V5.37a1.5 1.5 0 0 1 .361-.976zm1.78 4.275a1.375 1.375 0 0 0 2.75 0 .5.5 0 0 1 1 0 1.375 1.375 0 0 0 2.75 0 .5.5 0 0 1 1 0 1.375 1.375 0 1 0 2.75 0V5.37a.5.5 0 0 0-.12-.325L12.27 2H3.73L1.12 5.045A.5.5 0 0 0 1 5.37v.255a1.375 1.375 0 0 0 2.75 0 .5.5 0 0 1 1 0M1.5 8.5A.5.5 0 0 1 2 9v6h1v-5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v5h6V9a.5.5 0 0 1 1 0v6h.5a.5.5 0 0 1 0 1H.5a.5.5 0 0 1 0-1H1V9a.5.5 0 0 1 .5-.5M4 15h3v-5H4zm5-5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1zm3 0h-2v3h2z"
	],
	"search": [
		"M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0"
	],
	"cart": [
		"M0 1.5A.5.5 0 0 1 .5 1H2a.5.5 0 0 1 .485.379L2.89 3H14.5a.5.5 0 0 1 .49.598l-1 5a.5.5 0 0 1-.465.401l-9.397.472L4.415 11H13a.5.5 0 0 1 0 1H4a.5.5 0 0 1-.491-.408L2.01 3.607 1.61 2H.5a.5.5 0 0 1-.5-.5M3.102 4l.84 4.479 9.144-.459L13.89 4zM5 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4m7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4m-7 1a1 1 0 1 1 0 2 1 1 0 0 1 0-2m7 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2"
	],
	"account": [
		"M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6m2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0m4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4m-1-.004c-.001-.246-.154-.986-.832-1.664C11.516 10.68 10.289 10 8 10s-3.516.68-4.168 1.332c-.678.678-.83 1.418-.832 1.664z"
	],
	"heart": [
		"m8 2.748-.717-.737C5.6.281 2.514.878 1.4 3.053c-.523 1.023-.641 2.5.314 4.385.92 1.815 2.834 3.989 6.286 6.357 3.452-2.368 5.365-4.542 6.286-6.357.955-1.886.838-3.362.314-4.385C13.486.878 10.4.28 8.717 2.01zM8 15C-7.333 4.868 3.279-3.04 7.824 1.143q.09.083.176.171a3 3 0 0 1 .176-.17C12.72-3.042 23.333 4.867 8 15"
	],
	"tag": [
		"M6 4.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0m-1 0a.5.5 0 1 0-1 0 .5.5 0 0 0 1 0",
		"M2 1h4.586a1 1 0 0 1 .707.293l7 7a1 1 0 0 1 0 1.414l-4.586 4.586a1 1 0 0 1-1.414 0l-7-7A1 1 0 0 1 1 6.586V2a1 1 0 0 1 1-1m0 5.586 7 7L13.586 9l-7-7H2z"
	],
	"chat": [
		"M5 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0m4 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0m3 1a1 1 0 1 0 0-2 1 1 0 0 0 0 2",
		"m2.165 15.803.02-.004c1.83-.363 2.948-.842 3.468-1.105A9 9 0 0 0 8 15c4.418 0 8-3.134 8-7s-3.582-7-8-7-8 3.134-8 7c0 1.76.743 3.37 1.97 4.6a10.4 10.4 0 0 1-.524 2.318l-.003.011a11 11 0 0 1-.244.637c-.079.186.074.394.273.362a22 22 0 0 0 .693-.125m.8-3.108a1 1 0 0 0-.287-.801C1.618 10.83 1 9.468 1 8c0-3.192 3.004-6 7-6s7 2.808 7 6-3.004 6-7 6a8 8 0 0 1-2.088-.272 1 1 0 0 0-.711.074c-.387.196-1.24.57-2.634.893a11 11 0 0 0 .398-2"
	],
	"grid": [
		"M1 2.5A1.5 1.5 0 0 1 2.5 1h3A1.5 1.5 0 0 1 7 2.5v3A1.5 1.5 0 0 1 5.5 7h-3A1.5 1.5 0 0 1 1 5.5zM2.5 2a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5zm6.5.5A1.5 1.5 0 0 1 10.5 1h3A1.5 1.5 0 0 1 15 2.5v3A1.5 1.5 0 0 1 13.5 7h-3A1.5 1.5 0 0 1 9 5.5zm1.5-.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5zM1 10.5A1.5 1.5 0 0 1 2.5 9h3A1.5 1.5 0 0 1 7 10.5v3A1.5 1.5 0 0 1 5.5 15h-3A1.5 1.5 0 0 1 1 13.5zm1.5-.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5zm6.5.5A1.5 1.5 0 0 1 10.5 9h3a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 13.5zm1.5-.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5z"
	]
};

const TYPE_LABELS = {
	home: __('Home', 'uplifters-site-builder-blocks'),
	shop: __('Shop', 'uplifters-site-builder-blocks'),
	search: __('Search', 'uplifters-site-builder-blocks'),
	cart: __('Cart', 'uplifters-site-builder-blocks'),
	account: __('Account', 'uplifters-site-builder-blocks'),
	custom: __('Custom link', 'uplifters-site-builder-blocks'),
};

const ICON_LABELS = {
	grid: __('Grid', 'uplifters-site-builder-blocks'),
	heart: __('Heart', 'uplifters-site-builder-blocks'),
	tag: __('Tag', 'uplifters-site-builder-blocks'),
	chat: __('Chat', 'uplifters-site-builder-blocks'),
	home: __('Home', 'uplifters-site-builder-blocks'),
	shop: __('Shop', 'uplifters-site-builder-blocks'),
	search: __('Search', 'uplifters-site-builder-blocks'),
	cart: __('Cart', 'uplifters-site-builder-blocks'),
	account: __('Account', 'uplifters-site-builder-blocks'),
};

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const { showLabels = true, showOn = 'phone', shadow = 'soft' } = attributes;
	const items = Array.isArray(attributes.items) ? attributes.items.filter((item) => item && TYPE_LABELS[item.type]) : [];

	const height = Number(getResponsiveValue(attributes, 'height', device, 60));
	const bgColor = getResponsiveValue(attributes, 'bgColor', device, '#ffffff');
	const borderColor = getResponsiveValue(attributes, 'borderColor', device, '#e5e7eb');
	const iconSize = Number(getResponsiveValue(attributes, 'iconSize', device, 22));
	const iconColor = getResponsiveValue(attributes, 'iconColor', device, '#6b7280');
	const labelColor = getResponsiveValue(attributes, 'labelColor', device, '#6b7280');
	const activeColor = getResponsiveValue(attributes, 'activeColor', device, '#111827');
	const badgeBgColor = getResponsiveValue(attributes, 'badgeBgColor', device, '#dc2626');
	const badgeTextColor = getResponsiveValue(attributes, 'badgeTextColor', device, '#ffffff');
	const fontFamily = getResponsiveValue(attributes, 'fontFamily', device, 'inherit');
	const fontSize = Number(getResponsiveValue(attributes, 'fontSize', device, 11)) || 11;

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
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Red 600', 'uplifters-site-builder-blocks'), color: '#dc2626' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: ['uplifters-site-builder-blocks-mobile-bottom-navigation', 'uplifters-site-builder-blocks-mobile-bottom-navigation--editor'].join(' '),
	});

	const setItems = (next) => setAttributes({ items: next });
	const updateItem = (index, changes) => setItems(items.map((item, position) => (position === index ? { ...item, ...changes } : item)));
	const moveItem = (index, direction) => {
		const target = index + direction;

		if (target < 0 || target >= items.length) {
			return;
		}

		const next = items.slice();
		[next[index], next[target]] = [next[target], next[index]];
		setItems(next);
	};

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
					title={__('Items', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'items'}
					onToggle={() => toggleSettingsPanel('items')}
				>
					{items.map((item, index) => (
						<div key={index} className="uplifters-site-builder-blocks-mobile-bottom-navigation__item-control">
							<SelectControl
								label={__('Item', 'uplifters-site-builder-blocks')}
								value={item.type}
								options={Object.entries(TYPE_LABELS).map(([value, label]) => ({ value, label }))}
								onChange={(value) => updateItem(index, { type: value })}
							/>
							<TextControl
								label={__('Label', 'uplifters-site-builder-blocks')}
								value={item.label || ''}
								placeholder={item.type === 'custom' ? __('Link', 'uplifters-site-builder-blocks') : TYPE_LABELS[item.type]}
								onChange={(value) => updateItem(index, { label: value })}
							/>
							{item.type === 'custom' && (
								<>
									<TextControl
										label={__('URL', 'uplifters-site-builder-blocks')}
										type="url"
										value={item.url || ''}
										onChange={(value) => updateItem(index, { url: value })}
									/>
									<SelectControl
										label={__('Icon', 'uplifters-site-builder-blocks')}
										value={item.icon || 'grid'}
										options={Object.entries(ICON_LABELS).map(([value, label]) => ({ value, label }))}
										onChange={(value) => updateItem(index, { icon: value })}
									/>
								</>
							)}
							<div className="uplifters-site-builder-blocks-mobile-bottom-navigation__item-move">
								<Button size="small" variant="tertiary" disabled={index === 0} onClick={() => moveItem(index, -1)}>
									{__('Move up', 'uplifters-site-builder-blocks')}
								</Button>
								<Button size="small" variant="tertiary" disabled={index === items.length - 1} onClick={() => moveItem(index, 1)}>
									{__('Move down', 'uplifters-site-builder-blocks')}
								</Button>
								<Button size="small" variant="tertiary" isDestructive disabled={items.length <= 1} onClick={() => setItems(items.filter((entry, position) => position !== index))}>
									{__('Remove', 'uplifters-site-builder-blocks')}
								</Button>
							</div>
						</div>
					))}

					{items.length < 5 && (
						<Button variant="secondary" onClick={() => setItems([...items, { type: 'custom', label: '', icon: 'grid', url: '' }])}>
							{__('Add Item', 'uplifters-site-builder-blocks')}
						</Button>
					)}
				</PanelBody>

				<PanelBody
					title={__('Show or Hide', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'showHide'}
					onToggle={() => toggleSettingsPanel('showHide')}
				>
					<ToggleControl
						label={__('Show Labels', 'uplifters-site-builder-blocks')}
						checked={Boolean(showLabels)}
						onChange={(value) => setAttributes({ showLabels: Boolean(value) })}
					/>

					<SelectControl
						label={__('Show On', 'uplifters-site-builder-blocks')}
						value={showOn}
						options={[
							{ label: __('Phones', 'uplifters-site-builder-blocks'), value: 'phone' },
							{ label: __('Phones and tablets', 'uplifters-site-builder-blocks'), value: 'phone-tablet' },
						]}
						onChange={(value) => setAttributes({ showOn: value })}
					/>

					<p className="uplifters-site-builder-blocks-mobile-bottom-navigation__panel-help">
						{__('Put it in the footer template part so every page has it once. The Search item opens the header\'s Product Search when it is set to "Icon + overlay".', 'uplifters-site-builder-blocks')}
					</p>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Bar', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'bar'}
					onToggle={() => toggleStylesPanel('bar')}
				>
					{rangeControl(__('Height (px)', 'uplifters-site-builder-blocks'), 'height', height, 60, 44, 96)}
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'bgColor', bgColor, '#ffffff')}
					{colorControl(__('Top Border', 'uplifters-site-builder-blocks'), 'borderColor', borderColor, '#e5e7eb')}

					<SelectControl
						label={__('Shadow', 'uplifters-site-builder-blocks')}
						value={shadow}
						options={[
							{ label: __('None', 'uplifters-site-builder-blocks'), value: 'none' },
							{ label: __('Soft', 'uplifters-site-builder-blocks'), value: 'soft' },
						]}
						onChange={(value) => setAttributes({ shadow: value })}
					/>
				</PanelBody>

				<PanelBody
					title={__('Icons and Labels', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'icons'}
					onToggle={() => toggleStylesPanel('icons')}
				>
					{rangeControl(__('Icon Size (px)', 'uplifters-site-builder-blocks'), 'iconSize', iconSize, 22, 14, 40)}
					{colorControl(__('Icon', 'uplifters-site-builder-blocks'), 'iconColor', iconColor, '#6b7280')}
					{colorControl(__('Label', 'uplifters-site-builder-blocks'), 'labelColor', labelColor, '#6b7280')}
					{colorControl(__('Current Page', 'uplifters-site-builder-blocks'), 'activeColor', activeColor, '#111827')}
					{colorControl(__('Badge', 'uplifters-site-builder-blocks'), 'badgeBgColor', badgeBgColor, '#dc2626')}
					{colorControl(__('Badge Text', 'uplifters-site-builder-blocks'), 'badgeTextColor', badgeTextColor, '#ffffff')}

					<ResponsiveFontFamilyControl
						label={__('Font Family', 'uplifters-site-builder-blocks')}
						device={device}
						attributes={attributes}
						setAttributes={setAttributes}
						attributeName="fontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>

					{rangeControl(__('Label Size (px)', 'uplifters-site-builder-blocks'), 'fontSize', fontSize, 11, 9, 18)}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				<p className="uplifters-site-builder-blocks-mobile-bottom-navigation__note">
					{showOn === 'phone' ? __('Shown fixed to the bottom of the screen on phones.', 'uplifters-site-builder-blocks') : __('Shown fixed to the bottom of the screen on phones and tablets.', 'uplifters-site-builder-blocks')}
				</p>
				<div className="uplifters-site-builder-blocks-mobile-bottom-navigation__bar" style={{ backgroundColor: bgColor, borderTopColor: borderColor, boxShadow: shadow === 'none' ? 'none' : '0 -4px 14px rgba(17,24,39,.08)', fontFamily: getFontFamilyCss(fontFamily), fontSize: `${fontSize}px` }}>
					<ul className="uplifters-site-builder-blocks-mobile-bottom-navigation__list" style={{ height: `${height}px` }}>
						{items.map((item, index) => {
							const icon = ICONS[item.type === 'custom' ? item.icon || 'grid' : item.type] || ICONS.grid;
							const current = index === 0;

							return (
								<li key={index} className="uplifters-site-builder-blocks-mobile-bottom-navigation__item">
									<span className="uplifters-site-builder-blocks-mobile-bottom-navigation__link" style={{ color: current ? activeColor : labelColor, fontWeight: current ? 600 : 400 }}>
										<span className="uplifters-site-builder-blocks-mobile-bottom-navigation__icon" style={{ width: `${iconSize}px`, height: `${iconSize}px`, color: current ? activeColor : iconColor }}>
											<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
												{icon.map((d) => (
													<path key={d} d={d} fillRule={icon === ICONS.heart ? 'evenodd' : undefined} />
												))}
											</svg>
											{item.type === 'cart' && (
												<span className="uplifters-site-builder-blocks-mobile-bottom-navigation__badge" style={{ backgroundColor: badgeBgColor, color: badgeTextColor }}>2</span>
											)}
										</span>
										{showLabels && <span className="uplifters-site-builder-blocks-mobile-bottom-navigation__label">{item.label || (item.type === 'custom' ? __('Link', 'uplifters-site-builder-blocks') : TYPE_LABELS[item.type])}</span>}
									</span>
								</li>
							);
						})}
					</ul>
				</div>
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="mobile-bottom-navigation" /> : <Editor {...props} />;
}
