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

import { __, sprintf } from '@wordpress/i18n';
import {
	useMemo,
	useState,
} from '@wordpress/element';

import { formatStorePrice } from '../../api-requests';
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

const TRUCK =
	'M0 3.5A1.5 1.5 0 0 1 1.5 2h9A1.5 1.5 0 0 1 12 3.5V5h1.02a1.5 1.5 0 0 1 1.17.563l1.481 1.85a1.5 1.5 0 0 1 .329.938V10.5a1.5 1.5 0 0 1-1.5 1.5H14a2 2 0 1 1-4 0H5a2 2 0 1 1-3.998-.085A1.5 1.5 0 0 1 0 10.5zm1.294 7.456A2 2 0 0 1 4.732 11h5.536a2 2 0 0 1 .732-.732V3.5a.5.5 0 0 0-.5-.5h-9a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .294.456M12 10a2 2 0 0 1 1.732 1h.768a.5.5 0 0 0 .5-.5V8.35a.5.5 0 0 0-.11-.312l-1.48-1.85A.5.5 0 0 0 13.02 6H12zm-9 1a1 1 0 1 0 0 2 1 1 0 0 0 0-2m9 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2';

// The message with {remaining} and {threshold} as bold amounts, as
// render.php prints it.
const fillTemplate = (template, amounts) =>
	String(template || '')
		.split(/(\{remaining\}|\{threshold\})/)
		.filter((part) => part !== '')
		.map((part, index) =>
			amounts[part] !== undefined ? <strong key={index}>{amounts[part]}</strong> : <span key={index}>{part}</span>
		);

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		source = 'woocommerce',
		message = '',
		successMessage = '',
		showIcon = true,
	} = attributes;

	const manualThreshold = Math.max(0, Number(attributes.manualThreshold) || 0);

	const textAlign = getResponsiveValue(attributes, 'textAlign', device, 'center');
	const barHeight = Number(getResponsiveValue(attributes, 'barHeight', device, 8)) || 8;
	const barColor = getResponsiveValue(attributes, 'barColor', device, '#16a34a');
	const trackColor = getResponsiveValue(attributes, 'trackColor', device, '#e5e7eb');
	const successColor = getResponsiveValue(attributes, 'successColor', device, '#15803d');
	const bgColor = getResponsiveValue(attributes, 'bgColor', device, 'rgba(0,0,0,0)');
	const borderColor = getResponsiveValue(attributes, 'borderColor', device, 'rgba(0,0,0,0)');
	const radius = Number(getResponsiveValue(attributes, 'radius', device, 10));
	const padding = Number(getResponsiveValue(attributes, 'padding', device, 0));
	const textColor = getResponsiveValue(attributes, 'textColor', device, '#111827');
	const iconColor = getResponsiveValue(attributes, 'iconColor', device, '#16a34a');
	const iconSize = Number(getResponsiveValue(attributes, 'iconSize', device, 20)) || 20;
	const fontFamily = getResponsiveValue(attributes, 'fontFamily', device, 'inherit');
	const fontSize = Number(getResponsiveValue(attributes, 'fontSize', device, 15)) || 15;
	const fontWeight = String(getResponsiveValue(attributes, 'fontWeight', device, '500'));

	const [previewState, setPreviewState] = useState('progress');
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

	// The store's own minimum and currency (FreeShippingThreshold).
	const store = window.UpliftersStoreFreeShipping || {};
	const currency = store.currency || {};
	const minorUnit = Number.isFinite(currency.currency_minor_unit) ? currency.currency_minor_unit : 2;
	const storeThreshold = Number(store.thresholdMinor) || 0;
	const threshold = source === 'manual' ? Math.round(manualThreshold * 10 ** minorUnit) : storeThreshold;
	const money = (minor) => formatStorePrice({ ...currency, price: minor });

	// A sample cart at 60% of the way.
	const qualified = previewState === 'reached';
	const amount = qualified ? threshold : Math.round(threshold * 0.6);
	const percent = threshold > 0 ? Math.min(100, (amount / threshold) * 100) : 0;

	const defaultMessage = __('Spend {remaining} more to get free shipping!', 'uplifters-site-builder-blocks');
	const defaultSuccess = __('You\'ve unlocked free shipping!', 'uplifters-site-builder-blocks');

	const palette = useMemo(
		() => [
			{ name: __('Green 600', 'uplifters-site-builder-blocks'), color: '#16a34a' },
			{ name: __('Green 700', 'uplifters-site-builder-blocks'), color: '#15803d' },
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 200', 'uplifters-site-builder-blocks'), color: '#e5e7eb' },
			{ name: __('Green 50', 'uplifters-site-builder-blocks'), color: '#f0fdf4' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Transparent', 'uplifters-site-builder-blocks'), color: 'rgba(0,0,0,0)' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-free-shipping-bar',
			'uplifters-site-builder-blocks-free-shipping-bar--editor',
			`uplifters-site-builder-blocks-free-shipping-bar--device-${device}`,
			qualified ? 'is-qualified' : '',
		].filter(Boolean).join(' '),
		style: {
			padding: `${padding}px`,
			borderRadius: `${radius}px`,
			backgroundColor: bgColor,
			borderColor,
			color: textColor,
			textAlign,
		},
	});

	const colorControl = (label, attributeName, value, fallback) => (
		<BaseControl>
			<BaseControl.VisualLabel>{label}</BaseControl.VisualLabel>
			<ColorPalette
				aria-label={label}
				colors={palette}
				value={value}
				onChange={(next) =>
					setResponsiveValue(attributes, setAttributes, attributeName, device, next || fallback)
				}
				enableAlpha
			/>
		</BaseControl>
	);

	const rangeControl = (label, attributeName, value, fallback, min, max) => (
		<RangeControl
			label={label}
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

	// The Source help: where the amount comes from, with the store's lowest minimum when it has one.
	let sourceHelp = __('Use this when free shipping comes from somewhere other than a WooCommerce Free shipping method. Coupons count against it.', 'uplifters-site-builder-blocks');
	if (source === 'woocommerce') {
		sourceHelp = storeThreshold
			? sprintf(
				/* translators: %s: the lowest free shipping minimum amount. */
				__('From the Free shipping method of the customer\'s shipping zone, counted before or after coupons as that method says. Lowest minimum now: %s.', 'uplifters-site-builder-blocks'),
				money(storeThreshold)
			)
			: __('No Free shipping method with a minimum order amount was found (WooCommerce → Settings → Shipping), so the bar stays hidden.', 'uplifters-site-builder-blocks');
	}

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Free Shipping Minimum', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'threshold'}
					onToggle={() => toggleSettingsPanel('threshold')}
				>
					<SelectControl
						label={__('Minimum From', 'uplifters-site-builder-blocks')}
						value={source}
						options={[
							{ label: __('WooCommerce free shipping', 'uplifters-site-builder-blocks'), value: 'woocommerce' },
							{ label: __('An amount typed here', 'uplifters-site-builder-blocks'), value: 'manual' },
						]}
						help={sourceHelp}
						onChange={(value) => setAttributes({ source: value })}
					/>

					{source === 'manual' && (
						<TextControl
							type="number"
							min={0}
							step="any"
							label={__('Minimum Amount', 'uplifters-site-builder-blocks')}
							value={String(manualThreshold)}
							onChange={(value) => setAttributes({ manualThreshold: Math.max(0, Number(value) || 0) })}
						/>
					)}
				</PanelBody>

				<PanelBody
					title={__('Messages', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'messages'}
					onToggle={() => toggleSettingsPanel('messages')}
				>
					<TextControl
						label={__('Message', 'uplifters-site-builder-blocks')}
						value={message}
						placeholder={defaultMessage}
						help={__('{remaining} becomes the amount still needed, {threshold} the minimum.', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ message: value })}
					/>

					<TextControl
						label={__('Success Message', 'uplifters-site-builder-blocks')}
						value={successMessage}
						placeholder={defaultSuccess}
						onChange={(value) => setAttributes({ successMessage: value })}
					/>

					<ToggleControl
						label={__('Show Icon', 'uplifters-site-builder-blocks')}
						checked={Boolean(showIcon)}
						onChange={(value) => setAttributes({ showIcon: Boolean(value) })}
					/>

					<SelectControl
						label={__('Preview', 'uplifters-site-builder-blocks')}
						value={previewState}
						options={[
							{ label: __('On the way', 'uplifters-site-builder-blocks'), value: 'progress' },
							{ label: __('Free shipping reached', 'uplifters-site-builder-blocks'), value: 'reached' },
						]}
						help={__('Editor only: the site shows where each shopper\'s cart is.', 'uplifters-site-builder-blocks')}
						onChange={setPreviewState}
					/>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Bar', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'bar'}
					onToggle={() => toggleStylesPanel('bar')}
				>
					{rangeControl(__('Height (px)', 'uplifters-site-builder-blocks'), 'barHeight', barHeight, 8, 2, 32)}
					{colorControl(__('Fill', 'uplifters-site-builder-blocks'), 'barColor', barColor, '#16a34a')}
					{colorControl(__('Track', 'uplifters-site-builder-blocks'), 'trackColor', trackColor, '#e5e7eb')}
				</PanelBody>

				<PanelBody
					title={__('Box', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'box'}
					onToggle={() => toggleStylesPanel('box')}
				>
					<SelectControl
						label={__('Alignment', 'uplifters-site-builder-blocks')}
						value={textAlign}
						options={[
							{ label: __('Left', 'uplifters-site-builder-blocks'), value: 'left' },
							{ label: __('Center', 'uplifters-site-builder-blocks'), value: 'center' },
							{ label: __('Right', 'uplifters-site-builder-blocks'), value: 'right' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'textAlign', device, value)}
					/>

					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'bgColor', bgColor, 'rgba(0,0,0,0)')}
					{colorControl(__('Border', 'uplifters-site-builder-blocks'), 'borderColor', borderColor, 'rgba(0,0,0,0)')}
					{rangeControl(__('Padding (px)', 'uplifters-site-builder-blocks'), 'padding', padding, 0, 0, 80)}
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'radius', radius, 10, 0, 60)}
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

					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'fontSize', fontSize, 15, 10, 32)}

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

					{colorControl(__('Color', 'uplifters-site-builder-blocks'), 'textColor', textColor, '#111827')}
					{colorControl(__('Success Color', 'uplifters-site-builder-blocks'), 'successColor', successColor, '#15803d')}
				</PanelBody>

				{showIcon && (
					<PanelBody
						title={__('Icon', 'uplifters-site-builder-blocks')}
						initialOpen={false}
						opened={openStylesPanel === 'icon'}
						onToggle={() => toggleStylesPanel('icon')}
					>
						{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'iconSize', iconSize, 20, 12, 48)}
						{colorControl(__('Color', 'uplifters-site-builder-blocks'), 'iconColor', iconColor, '#16a34a')}
					</PanelBody>
				)}
			</InspectorControls>

			<div {...blockProps}>
				{threshold <= 0 ? (
					<p className="uplifters-site-builder-blocks-free-shipping-bar__notice">
						{source === 'manual'
							? __('Type the minimum amount in the block settings.', 'uplifters-site-builder-blocks')
							: __('No WooCommerce free shipping minimum yet, so the bar stays hidden on the site.', 'uplifters-site-builder-blocks')}
					</p>
				) : (
					<>
						<div className="uplifters-site-builder-blocks-free-shipping-bar__line" style={{ justifyContent: JUSTIFY[textAlign] }}>
							{showIcon && (
								<svg
									className="uplifters-site-builder-blocks-free-shipping-bar__icon"
									viewBox="0 0 16 16"
									aria-hidden="true"
									style={{ width: `${iconSize}px`, height: `${iconSize}px`, color: qualified ? successColor : iconColor }}
								>
									<path d={TRUCK} />
								</svg>
							)}

							<p
								className="uplifters-site-builder-blocks-free-shipping-bar__text"
								style={{ fontFamily: getFontFamilyCss(fontFamily), fontSize: `${fontSize}px`, fontWeight, color: qualified ? successColor : textColor }}
							>
								{fillTemplate(qualified ? successMessage || defaultSuccess : message || defaultMessage, {
									'{remaining}': money(Math.max(0, threshold - amount)),
									'{threshold}': money(threshold),
								})}
							</p>
						</div>

						{!qualified && (
							<div className="uplifters-site-builder-blocks-free-shipping-bar__track" style={{ height: `${barHeight}px`, backgroundColor: trackColor }}>
								<div className="uplifters-site-builder-blocks-free-shipping-bar__fill" style={{ width: `${percent}%`, backgroundColor: barColor }} />
							</div>
						)}
					</>
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="free-shipping-bar" /> : <Editor {...props} />;
}
