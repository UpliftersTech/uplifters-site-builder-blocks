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

// The icons render.php draws.
const ICONS = {
	success: 'M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0m-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z',
	error: 'M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0M8 4a.905.905 0 0 0-.9.995l.35 3.507a.552.552 0 0 0 1.1 0l.35-3.507A.905.905 0 0 0 8 4m.002 6a1 1 0 1 0 0 2 1 1 0 0 0 0-2',
	info: 'M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16m.93-9.412-1 4.705c-.07.34.029.533.304.533.194 0 .487-.07.686-.246l-.088.416c-.287.346-.92.598-1.465.598-.703 0-1.002-.422-.808-1.319l.738-3.468c.064-.293.006-.399-.287-.47l-.451-.081.082-.381 2.29-.287zM8 5.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2',
	close: 'M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708',
};

const TYPES = {
	success: {
		name: __('Success', 'uplifters-site-builder-blocks'),
		sample: __('“Classic T-shirt” has been added to your cart.', 'uplifters-site-builder-blocks'),
		colors: { Bg: '#f0fdf4', Text: '#14532d', Border: '#86efac', Icon: '#16a34a' },
	},
	error: {
		name: __('Error', 'uplifters-site-builder-blocks'),
		sample: __('Only 2 left in stock. Please lower the quantity.', 'uplifters-site-builder-blocks'),
		colors: { Bg: '#fef2f2', Text: '#7f1d1d', Border: '#fca5a5', Icon: '#dc2626' },
	},
	info: {
		name: __('Info', 'uplifters-site-builder-blocks'),
		sample: __('Have a coupon? Add it at checkout.', 'uplifters-site-builder-blocks'),
		colors: { Bg: '#eff6ff', Text: '#1e3a8a', Border: '#93c5fd', Icon: '#2563eb' },
	},
};

const PARTS = {
	Bg: __('Background', 'uplifters-site-builder-blocks'),
	Text: __('Text', 'uplifters-site-builder-blocks'),
	Border: __('Border', 'uplifters-site-builder-blocks'),
	Icon: __('Icon', 'uplifters-site-builder-blocks'),
};

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const { showIcons = true, showDismiss = true, autoHide = 0 } = attributes;

	const borderWidth = Number(getResponsiveValue(attributes, 'borderWidth', device, 1));
	const radius = Number(getResponsiveValue(attributes, 'radius', device, 8));
	const paddingY = Number(getResponsiveValue(attributes, 'paddingY', device, 14));
	const paddingX = Number(getResponsiveValue(attributes, 'paddingX', device, 16));
	const gap = Number(getResponsiveValue(attributes, 'gap', device, 10));
	const fontFamily = getResponsiveValue(attributes, 'fontFamily', device, 'inherit');
	const fontSize = Number(getResponsiveValue(attributes, 'fontSize', device, 15)) || 15;
	const fontWeight = String(getResponsiveValue(attributes, 'fontWeight', device, '400'));

	const color = (type, part) => getResponsiveValue(attributes, `${type}${part}Color`, device, TYPES[type].colors[part]);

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
			{ name: __('Green 50', 'uplifters-site-builder-blocks'), color: '#f0fdf4' },
			{ name: __('Green 600', 'uplifters-site-builder-blocks'), color: '#16a34a' },
			{ name: __('Red 50', 'uplifters-site-builder-blocks'), color: '#fef2f2' },
			{ name: __('Red 600', 'uplifters-site-builder-blocks'), color: '#dc2626' },
			{ name: __('Blue 50', 'uplifters-site-builder-blocks'), color: '#eff6ff' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: ['uplifters-site-builder-blocks-store-messages', 'uplifters-site-builder-blocks-store-messages--editor'].join(' '),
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
					title={__('Messages', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'messages'}
					onToggle={() => toggleSettingsPanel('messages')}
				>
					<ToggleControl
						label={__('Show Icons', 'uplifters-site-builder-blocks')}
						checked={Boolean(showIcons)}
						onChange={(value) => setAttributes({ showIcons: Boolean(value) })}
					/>
					<ToggleControl
						label={__('Dismiss Button on Success Messages', 'uplifters-site-builder-blocks')}
						checked={Boolean(showDismiss)}
						onChange={(value) => setAttributes({ showDismiss: Boolean(value) })}
					/>
					<RangeControl
						label={__('Hide Success Messages After (seconds)', 'uplifters-site-builder-blocks')}
						help={__('0 keeps them on screen. Errors always stay.', 'uplifters-site-builder-blocks')}
						value={Number(autoHide) || 0}
						onChange={(value) => setAttributes({ autoHide: Math.max(0, Math.min(60, Number(value) || 0)) })}
						min={0}
						max={60}
						step={1}
					/>
					<p className="uplifters-site-builder-blocks-store-messages__panel-help">
						{ __(
							"The messages below are examples. On the site this block shows WooCommerce's messages, and those of the store blocks, where it is placed.",
							'uplifters-site-builder-blocks'
						) }
					</p>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				{Object.keys(TYPES).map((type) => (
					<PanelBody
						key={type}
						title={TYPES[type].name}
						initialOpen={false}
						opened={openStylesPanel === type}
						onToggle={() => toggleStylesPanel(type)}
					>
						{Object.keys(PARTS).map((part) => (
							<BaseControl key={part}>
								<BaseControl.VisualLabel>{PARTS[part]}</BaseControl.VisualLabel>
								<ColorPalette
									aria-label={PARTS[part]}
									colors={palette}
									value={color(type, part)}
									onChange={(next) => setResponsiveValue(attributes, setAttributes, `${type}${part}Color`, device, next || TYPES[type].colors[part])}
									enableAlpha
									clearable={false}
								/>
							</BaseControl>
						))}
					</PanelBody>
				))}

				<PanelBody
					title={__('Box and Text', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'box'}
					onToggle={() => toggleStylesPanel('box')}
				>
					{rangeControl(__('Border Width (px)', 'uplifters-site-builder-blocks'), 'borderWidth', borderWidth, 1, 0, 8)}
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'radius', radius, 8, 0, 40)}
					{rangeControl(__('Padding Top and Bottom (px)', 'uplifters-site-builder-blocks'), 'paddingY', paddingY, 14, 0, 60)}
					{rangeControl(__('Padding Sides (px)', 'uplifters-site-builder-blocks'), 'paddingX', paddingX, 16, 0, 60)}
					{rangeControl(__('Space Between Messages (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 10, 0, 40)}

					<ResponsiveFontFamilyControl
						label={__('Font Family', 'uplifters-site-builder-blocks')}
						device={device}
						attributes={attributes}
						setAttributes={setAttributes}
						attributeName="fontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>

					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'fontSize', fontSize, 15, 10, 30)}

					<SelectControl
						label={__('Weight', 'uplifters-site-builder-blocks')}
						value={fontWeight}
						options={[
							{ label: __('Regular', 'uplifters-site-builder-blocks'), value: '400' },
							{ label: __('Medium', 'uplifters-site-builder-blocks'), value: '500' },
							{ label: __('Semi Bold', 'uplifters-site-builder-blocks'), value: '600' },
							{ label: __('Bold', 'uplifters-site-builder-blocks'), value: '700' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'fontWeight', device, value)}
					/>
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				<div className="uplifters-site-builder-blocks-store-messages__list" style={{ gap: `${gap}px` }}>
					{Object.keys(TYPES).map((type) => (
						<div
							key={type}
							className={`uplifters-site-builder-blocks-store-messages__message is-${type}`}
							style={{
								padding: `${paddingY}px ${paddingX}px`,
								borderWidth: `${borderWidth}px`,
								borderRadius: `${radius}px`,
								backgroundColor: color(type, 'Bg'),
								color: color(type, 'Text'),
								borderColor: color(type, 'Border'),
								fontFamily: getFontFamilyCss(fontFamily),
								fontSize: `${fontSize}px`,
								fontWeight,
							}}
						>
							{showIcons && (
								<svg className="uplifters-site-builder-blocks-store-messages__icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false" style={{ color: color(type, 'Icon') }}>
									<path d={ICONS[type]} />
								</svg>
							)}
							<div className="uplifters-site-builder-blocks-store-messages__text">{TYPES[type].sample}</div>
							{type === 'success' && showDismiss && (
								<span className="uplifters-site-builder-blocks-store-messages__dismiss" aria-hidden="true">
									<svg viewBox="0 0 16 16" focusable="false">
										<path d={ICONS.close} />
									</svg>
								</span>
							)}
						</div>
					))}
				</div>
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="store-messages" /> : <Editor {...props} />;
}
