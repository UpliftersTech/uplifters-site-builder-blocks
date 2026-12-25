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
	TextareaControl,
	Notice,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { __ } from '@wordpress/i18n';
import {
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import { fetchCouponBanner } from '../../api-requests';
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

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		couponCode = '',
		title = '',
		description = '',
		showDescription = true,
		showExpiry = true,
		copyText = '',
		layout = 'ticket',
		borderStyle = 'dashed',
		buttonStyle = 'filled',
	} = attributes;

	const textAlign = getResponsiveValue(attributes, 'textAlign', device, 'center');
	const bgColor = getResponsiveValue(attributes, 'bgColor', device, '#fff7ed');
	const borderColor = getResponsiveValue(attributes, 'borderColor', device, '#fb923c');
	const textColor = getResponsiveValue(attributes, 'textColor', device, '#111827');
	const mutedColor = getResponsiveValue(attributes, 'mutedColor', device, '#6b7280');
	const codeColor = getResponsiveValue(attributes, 'codeColor', device, '#c2410c');
	const codeBgColor = getResponsiveValue(attributes, 'codeBgColor', device, '#ffffff');
	const buttonBgColor = getResponsiveValue(attributes, 'buttonBgColor', device, '#ea580c');
	const buttonTextColor = getResponsiveValue(attributes, 'buttonTextColor', device, '#ffffff');
	const radius = Number(getResponsiveValue(attributes, 'radius', device, 14));
	const padding = Number(getResponsiveValue(attributes, 'padding', device, 28));
	const titleFontFamily = getResponsiveValue(attributes, 'titleFontFamily', device, 'inherit');
	const titleFontSize = Number(getResponsiveValue(attributes, 'titleFontSize', device, 22)) || 22;
	const titleFontWeight = String(getResponsiveValue(attributes, 'titleFontWeight', device, '700'));
	const textFontSize = Number(getResponsiveValue(attributes, 'textFontSize', device, 15)) || 15;
	const codeFontSize = Number(getResponsiveValue(attributes, 'codeFontSize', device, 22)) || 22;

	const [coupons, setCoupons] = useState([]);
	const [enabled, setEnabled] = useState(true);
	const [loading, setLoading] = useState(true);
	const [denied, setDenied] = useState(false);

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

	useEffect(() => {
		let alive = true;

		fetchCouponBanner()
			.then((data) => {
				if (alive) {
					setCoupons(data.coupons);
					setEnabled(data.enabled);
				}
			})
			.catch(() => {
				if (alive) {
					setDenied(true);
				}
			})
			.finally(() => {
				if (alive) {
					setLoading(false);
				}
			});

		return () => {
			alive = false;
		};
	}, []);

	const coupon = coupons.find((item) => item.code.toLowerCase() === couponCode.toLowerCase()) || null;

	const palette = useMemo(
		() => [
			{ name: __('Orange 600', 'uplifters-site-builder-blocks'), color: '#ea580c' },
			{ name: __('Orange 400', 'uplifters-site-builder-blocks'), color: '#fb923c' },
			{ name: __('Orange 50', 'uplifters-site-builder-blocks'), color: '#fff7ed' },
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 500', 'uplifters-site-builder-blocks'), color: '#6b7280' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Green 700', 'uplifters-site-builder-blocks'), color: '#15803d' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-coupon-banner',
			'uplifters-site-builder-blocks-coupon-banner--editor',
			`uplifters-site-builder-blocks-coupon-banner--device-${device}`,
			`is-${layout}`,
		].join(' '),
		style: {
			padding: `${padding}px`,
			borderRadius: `${radius}px`,
			backgroundColor: bgColor,
			border: borderStyle === 'none' ? '0' : `2px ${borderStyle} ${borderColor}`,
			color: textColor,
			textAlign,
			justifyContent: JUSTIFY[textAlign],
			'--uplifters-site-builder-blocks-coupon-banner-border': borderColor,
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

	const shownTitle = title || coupon?.title || '';
	const shownDescription = showDescription ? description || coupon?.description || '' : '';
	const shownExpiry = showExpiry ? coupon?.expiry || '' : '';
	const message = { margin: 0, color: mutedColor, textAlign: 'center', width: '100%' };

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Coupon', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'coupon'}
					onToggle={() => toggleSettingsPanel('coupon')}
				>
					{!enabled && (
						<Notice status="warning" isDismissible={false}>
							{__('Coupons are switched off in WooCommerce → Settings → General, so the banner shows nothing.', 'uplifters-site-builder-blocks')}
						</Notice>
					)}

					{denied ? (
						<TextControl
							label={__('Coupon Code', 'uplifters-site-builder-blocks')}
							value={couponCode}
							help={__('Only store managers can list the coupons; type the code instead.', 'uplifters-site-builder-blocks')}
							onChange={(value) => setAttributes({ couponCode: value.trim() })}
						/>
					) : (
						<SelectControl
							label={__('Coupon', 'uplifters-site-builder-blocks')}
							value={couponCode}
							options={[
								{ label: loading ? __('Loading coupons…', 'uplifters-site-builder-blocks') : __('Choose a coupon', 'uplifters-site-builder-blocks'), value: '' },
								...coupons.map((item) => ({
									label: item.usable
										? `${item.code.toUpperCase()}${item.title ? ` · ${item.title}` : ''}`
										: `${item.code.toUpperCase()} (${__('expired or used up', 'uplifters-site-builder-blocks')})`,
									value: item.code,
								})),
							]}
							help={__('The banner hides itself once the coupon expires or reaches its usage limit.', 'uplifters-site-builder-blocks')}
							onChange={(value) => setAttributes({ couponCode: value })}
						/>
					)}

					<TextControl
						label={__('Heading', 'uplifters-site-builder-blocks')}
						value={title}
						placeholder={coupon?.title || __('What the coupon gives, e.g. 10% off', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ title: value })}
					/>

					<ToggleControl
						label={__('Show Description', 'uplifters-site-builder-blocks')}
						checked={Boolean(showDescription)}
						onChange={(value) => setAttributes({ showDescription: Boolean(value) })}
					/>

					{showDescription && (
						<TextareaControl
							label={__('Description', 'uplifters-site-builder-blocks')}
							value={description}
							placeholder={coupon?.description || __('Leave empty to use the coupon\'s own description.', 'uplifters-site-builder-blocks')}
							onChange={(value) => setAttributes({ description: value })}
						/>
					)}

					<ToggleControl
						label={__('Show Expiry Date', 'uplifters-site-builder-blocks')}
						checked={Boolean(showExpiry)}
						onChange={(value) => setAttributes({ showExpiry: Boolean(value) })}
					/>

					<TextControl
						label={__('Copy Button Text', 'uplifters-site-builder-blocks')}
						value={copyText}
						placeholder={__('Copy code', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ copyText: value })}
					/>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Banner', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'banner'}
					onToggle={() => toggleStylesPanel('banner')}
				>
					<SelectControl
						label={__('Layout', 'uplifters-site-builder-blocks')}
						value={layout}
						options={[
							{ label: __('Ticket', 'uplifters-site-builder-blocks'), value: 'ticket' },
							{ label: __('Inline', 'uplifters-site-builder-blocks'), value: 'inline' },
						]}
						onChange={(value) => setAttributes({ layout: value })}
					/>

					<SelectControl
						label={__('Border Style', 'uplifters-site-builder-blocks')}
						value={borderStyle}
						options={[
							{ label: __('Dashed', 'uplifters-site-builder-blocks'), value: 'dashed' },
							{ label: __('Solid', 'uplifters-site-builder-blocks'), value: 'solid' },
							{ label: __('None', 'uplifters-site-builder-blocks'), value: 'none' },
						]}
						onChange={(value) => setAttributes({ borderStyle: value })}
					/>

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

					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'bgColor', bgColor, '#fff7ed')}
					{borderStyle !== 'none' && colorControl(__('Border', 'uplifters-site-builder-blocks'), 'borderColor', borderColor, '#fb923c')}
					{rangeControl(__('Padding (px)', 'uplifters-site-builder-blocks'), 'padding', padding, 28, 0, 80)}
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'radius', radius, 14, 0, 60)}
				</PanelBody>

				<PanelBody
					title={__('Typography', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'typography'}
					onToggle={() => toggleStylesPanel('typography')}
				>
					<ResponsiveFontFamilyControl
						label={__('Heading Font Family', 'uplifters-site-builder-blocks')}
						device={device}
						attributes={attributes}
						setAttributes={setAttributes}
						attributeName="titleFontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>

					{rangeControl(__('Heading Size (px)', 'uplifters-site-builder-blocks'), 'titleFontSize', titleFontSize, 22, 12, 60)}

					<SelectControl
						label={__('Heading Weight', 'uplifters-site-builder-blocks')}
						value={titleFontWeight}
						options={[
							{ label: __('Regular', 'uplifters-site-builder-blocks'), value: '400' },
							{ label: __('Medium', 'uplifters-site-builder-blocks'), value: '500' },
							{ label: __('Semi Bold', 'uplifters-site-builder-blocks'), value: '600' },
							{ label: __('Bold', 'uplifters-site-builder-blocks'), value: '700' },
							{ label: __('Extra Bold', 'uplifters-site-builder-blocks'), value: '800' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'titleFontWeight', device, value)}
					/>

					{rangeControl(__('Description Size (px)', 'uplifters-site-builder-blocks'), 'textFontSize', textFontSize, 15, 10, 30)}
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'textColor', textColor, '#111827')}
					{colorControl(__('Expiry Date', 'uplifters-site-builder-blocks'), 'mutedColor', mutedColor, '#6b7280')}
				</PanelBody>

				<PanelBody
					title={__('Code and Button', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'code'}
					onToggle={() => toggleStylesPanel('code')}
				>
					{rangeControl(__('Code Size (px)', 'uplifters-site-builder-blocks'), 'codeFontSize', codeFontSize, 22, 12, 48)}
					{colorControl(__('Code', 'uplifters-site-builder-blocks'), 'codeColor', codeColor, '#c2410c')}
					{colorControl(__('Code Background', 'uplifters-site-builder-blocks'), 'codeBgColor', codeBgColor, '#ffffff')}

					<SelectControl
						label={__('Button Style', 'uplifters-site-builder-blocks')}
						value={buttonStyle}
						options={[
							{ label: __('Filled', 'uplifters-site-builder-blocks'), value: 'filled' },
							{ label: __('Outline', 'uplifters-site-builder-blocks'), value: 'outline' },
						]}
						onChange={(value) => setAttributes({ buttonStyle: value })}
					/>

					{colorControl(__('Button', 'uplifters-site-builder-blocks'), 'buttonBgColor', buttonBgColor, '#ea580c')}
					{buttonStyle === 'filled' && colorControl(__('Button Text', 'uplifters-site-builder-blocks'), 'buttonTextColor', buttonTextColor, '#ffffff')}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				{!couponCode && <p style={message}>{__('Choose a coupon in the block settings.', 'uplifters-site-builder-blocks')}</p>}

				{couponCode && (
					<>
						<div className="uplifters-site-builder-blocks-coupon-banner__body" style={{ alignItems: JUSTIFY[textAlign] }}>
							{coupon && !coupon.usable && (
								<p className="uplifters-site-builder-blocks-coupon-banner__warning">
									{__('This coupon has expired or is used up, so the banner shows nothing on the site.', 'uplifters-site-builder-blocks')}
								</p>
							)}

							{shownTitle && (
								<p
									className="uplifters-site-builder-blocks-coupon-banner__title"
									style={{ fontFamily: getFontFamilyCss(titleFontFamily), fontSize: `${titleFontSize}px`, fontWeight: titleFontWeight }}
								>
									{shownTitle}
								</p>
							)}

							{shownDescription && (
								<p className="uplifters-site-builder-blocks-coupon-banner__description" style={{ fontSize: `${textFontSize}px` }}>
									{shownDescription}
								</p>
							)}

							{shownExpiry && (
								<p className="uplifters-site-builder-blocks-coupon-banner__expiry" style={{ color: mutedColor }}>
									{shownExpiry}
								</p>
							)}
						</div>

						<div className="uplifters-site-builder-blocks-coupon-banner__code-box">
							<span
								className="uplifters-site-builder-blocks-coupon-banner__code"
								style={{ fontSize: `${codeFontSize}px`, color: codeColor, borderColor: codeColor, backgroundColor: codeBgColor }}
							>
								{couponCode.toUpperCase()}
							</span>

							<span
								className="uplifters-site-builder-blocks-coupon-banner__copy"
								style={
									buttonStyle === 'outline'
										? { backgroundColor: 'transparent', borderColor: buttonBgColor, color: buttonBgColor }
										: { backgroundColor: buttonBgColor, color: buttonTextColor }
								}
							>
								{copyText || __('Copy code', 'uplifters-site-builder-blocks')}
							</span>
						</div>
					</>
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="coupon-banner" /> : <Editor {...props} />;
}
