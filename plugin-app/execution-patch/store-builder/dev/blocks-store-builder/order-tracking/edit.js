import './editor.scss';
import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import {
	InspectorControls,
	BlockControls,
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
	ToolbarGroup,
	ToolbarButton,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { __, sprintf } from '@wordpress/i18n';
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

const SHADOWS = {
	none: 'none',
	soft: '0 4px 14px rgba(17,24,39,.08)',
	strong: '0 10px 30px rgba(17,24,39,.16)',
};

const MARGINS = {
	left: { marginLeft: 0, marginRight: 'auto' },
	center: { marginLeft: 'auto', marginRight: 'auto' },
	right: { marginLeft: 'auto', marginRight: 0 },
};

// A sample order: the preview never shows a real customer's order.
const SAMPLE = {
	number: '1024',
	date: __('October 20, 2026', 'uplifters-site-builder-blocks'),
	status: 'processing',
	items: [
		{ name: __('Linen Shirt', 'uplifters-site-builder-blocks'), meta: __('Size: M', 'uplifters-site-builder-blocks'), qty: 1, total: '$48.00' },
		{ name: __('Canvas Tote', 'uplifters-site-builder-blocks'), meta: '', qty: 2, total: '$30.00' },
	],
	totals: [
		[__('Subtotal:', 'uplifters-site-builder-blocks'), '$78.00'],
		[__('Shipping:', 'uplifters-site-builder-blocks'), '$6.00'],
		[__('Payment method:', 'uplifters-site-builder-blocks'), __('Credit card', 'uplifters-site-builder-blocks')],
		[__('Total:', 'uplifters-site-builder-blocks'), '$84.00'],
	],
};

const RECENT = [
	{ number: '1024', date: SAMPLE.date, total: '$84.00', status: 'processing' },
	{ number: '1011', date: __('September 2, 2026', 'uplifters-site-builder-blocks'), total: '$36.50', status: 'completed' },
	{ number: '0987', date: __('July 14, 2026', 'uplifters-site-builder-blocks'), total: '$120.00', status: 'cancelled' },
];

const STATUS_NAMES = {
	pending: __('Pending payment', 'uplifters-site-builder-blocks'),
	processing: __('Processing', 'uplifters-site-builder-blocks'),
	'on-hold': __('On hold', 'uplifters-site-builder-blocks'),
	completed: __('Completed', 'uplifters-site-builder-blocks'),
	cancelled: __('Cancelled', 'uplifters-site-builder-blocks'),
};

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		heading = '',
		intro = '',
		showItems = true,
		showTotals = true,
		recentOrders = true,
		recentCount = 5,
		cardShadow = 'none',
	} = attributes;

	const alignment = getResponsiveValue(attributes, 'alignment', device, 'center');
	const maxWidth = Number(getResponsiveValue(attributes, 'maxWidth', device, 640));
	const cardBgColor = getResponsiveValue(attributes, 'cardBgColor', device, '#ffffff');
	const cardBorderColor = getResponsiveValue(attributes, 'cardBorderColor', device, '#e5e7eb');
	const cardRadius = Number(getResponsiveValue(attributes, 'cardRadius', device, 12));
	const cardPadding = Number(getResponsiveValue(attributes, 'cardPadding', device, 28));
	const inputBgColor = getResponsiveValue(attributes, 'inputBgColor', device, '#ffffff');
	const inputBorderColor = getResponsiveValue(attributes, 'inputBorderColor', device, '#d1d5db');
	const inputFocusColor = getResponsiveValue(attributes, 'inputFocusColor', device, '#111827');
	const inputRadius = Number(getResponsiveValue(attributes, 'inputRadius', device, 8));
	const buttonBgColor = getResponsiveValue(attributes, 'buttonBgColor', device, '#111827');
	const buttonTextColor = getResponsiveValue(attributes, 'buttonTextColor', device, '#ffffff');
	const buttonRadius = Number(getResponsiveValue(attributes, 'buttonRadius', device, 8));
	const textColor = getResponsiveValue(attributes, 'textColor', device, '#111827');
	const mutedColor = getResponsiveValue(attributes, 'mutedColor', device, '#6b7280');
	const dividerColor = getResponsiveValue(attributes, 'dividerColor', device, '#e5e7eb');
	const errorColor = getResponsiveValue(attributes, 'errorColor', device, '#b91c1c');
	const statusColors = {
		pending: getResponsiveValue(attributes, 'statusPendingColor', device, '#b45309'),
		processing: getResponsiveValue(attributes, 'statusProcessingColor', device, '#1d4ed8'),
		'on-hold': getResponsiveValue(attributes, 'statusOnHoldColor', device, '#7c3aed'),
		completed: getResponsiveValue(attributes, 'statusCompletedColor', device, '#15803d'),
		cancelled: getResponsiveValue(attributes, 'statusCancelledColor', device, '#b91c1c'),
	};
	const headingFontFamily = getResponsiveValue(attributes, 'headingFontFamily', device, 'inherit');
	const headingFontSize = Number(getResponsiveValue(attributes, 'headingFontSize', device, 22)) || 22;
	const headingFontWeight = String(getResponsiveValue(attributes, 'headingFontWeight', device, '700'));
	const fontFamily = getResponsiveValue(attributes, 'fontFamily', device, 'inherit');
	const fontSize = Number(getResponsiveValue(attributes, 'fontSize', device, 15)) || 15;

	const [view, setView] = useState('form');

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
			{ name: __('Gray 200', 'uplifters-site-builder-blocks'), color: '#e5e7eb' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Blue 700', 'uplifters-site-builder-blocks'), color: '#1d4ed8' },
			{ name: __('Green 700', 'uplifters-site-builder-blocks'), color: '#15803d' },
			{ name: __('Red 700', 'uplifters-site-builder-blocks'), color: '#b91c1c' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-order-tracking',
			'uplifters-site-builder-blocks-order-tracking--editor',
			`uplifters-site-builder-blocks-order-tracking--device-${device}`,
		].join(' '),
		style: {
			...MARGINS[alignment],
			maxWidth: `${maxWidth}px`,
			padding: `${cardPadding}px`,
			backgroundColor: cardBgColor,
			borderColor: cardBorderColor,
			borderRadius: `${cardRadius}px`,
			boxShadow: SHADOWS[cardShadow] || 'none',
			color: textColor,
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

	const badge = (status) => (
		<span
			className="uplifters-site-builder-blocks-order-tracking__status"
			style={{ color: statusColors[status], backgroundColor: `color-mix(in srgb, ${statusColors[status]} 12%, transparent)` }}
		>
			{STATUS_NAMES[status]}
		</span>
	);

	const input = { backgroundColor: inputBgColor, borderColor: inputBorderColor, borderRadius: `${inputRadius}px` };
	const button = { backgroundColor: buttonBgColor, color: buttonTextColor, borderRadius: `${buttonRadius}px` };
	const headingText = heading || __('Track your order', 'uplifters-site-builder-blocks');
	const introText = intro || __('Enter your order number and the email address you used at checkout.', 'uplifters-site-builder-blocks');

	const form = (
		<>
			<p className="uplifters-site-builder-blocks-order-tracking__intro" style={{ color: mutedColor }}>{introText}</p>
			{view === 'message' && (
				<p className="uplifters-site-builder-blocks-order-tracking__message" style={{ color: errorColor, borderColor: errorColor, backgroundColor: `color-mix(in srgb, ${errorColor} 8%, transparent)` }}>
					{__('We could not find an order with those details. Please check them and try again.', 'uplifters-site-builder-blocks')}
				</p>
			)}
			<div className="uplifters-site-builder-blocks-order-tracking__form">
				<div className="uplifters-site-builder-blocks-order-tracking__fields" style={{ gridTemplateColumns: device === 'mobile' ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))' }}>
					{[
						[__('Order number', 'uplifters-site-builder-blocks'), __('Found in your order email', 'uplifters-site-builder-blocks')],
						[__('Billing email', 'uplifters-site-builder-blocks'), __('Email you used during checkout', 'uplifters-site-builder-blocks')],
					].map(([label, placeholder], index) => (
						<p key={label} className="uplifters-site-builder-blocks-order-tracking__field">
							<span className="uplifters-site-builder-blocks-order-tracking__label">{label}</span>
							<span
								className="uplifters-site-builder-blocks-order-tracking__input"
								style={index === 0 ? { ...input, borderColor: inputFocusColor, outline: `2px solid ${inputFocusColor}`, outlineOffset: '2px' } : input}
							>
								<span style={{ color: mutedColor }}>{placeholder}</span>
							</span>
						</p>
					))}
				</div>
				<span className="uplifters-site-builder-blocks-order-tracking__button" style={button}>{__('Track order', 'uplifters-site-builder-blocks')}</span>
			</div>
		</>
	);

	const result = (
		<div className="uplifters-site-builder-blocks-order-tracking__result">
			<div className="uplifters-site-builder-blocks-order-tracking__result-head">
				<h3 style={{ fontFamily: getFontFamilyCss(headingFontFamily) }}>
					{sprintf(
						/* translators: %s: order number. */
						__('Order #%s', 'uplifters-site-builder-blocks'),
						SAMPLE.number
					)}
				</h3>
				{badge(SAMPLE.status)}
			</div>
			<p className="uplifters-site-builder-blocks-order-tracking__meta" style={{ color: mutedColor }}>
				{sprintf(
					/* translators: %s: the date the order was placed. */
					__('Placed on %s', 'uplifters-site-builder-blocks'),
					SAMPLE.date
				)}
			</p>

			{showItems && (
				<>
					<h4 className="uplifters-site-builder-blocks-order-tracking__subheading" style={{ color: mutedColor }}>{__('Items', 'uplifters-site-builder-blocks')}</h4>
					<ul className="uplifters-site-builder-blocks-order-tracking__items">
						{SAMPLE.items.map((item) => (
							<li key={item.name} style={{ borderColor: dividerColor }}>
								<div>
									<span className="uplifters-site-builder-blocks-order-tracking__item-name">{item.name}</span> <span>× {item.qty}</span>
									{item.meta && <div className="uplifters-site-builder-blocks-order-tracking__item-meta" style={{ color: mutedColor }}>{item.meta}</div>}
								</div>
								<span>{item.total}</span>
							</li>
						))}
					</ul>
				</>
			)}

			{showTotals && (
				<table className="uplifters-site-builder-blocks-order-tracking__totals">
					<tbody>
						{SAMPLE.totals.map(([label, value], index) => (
							<tr key={label}>
								<th scope="row" style={index === SAMPLE.totals.length - 1 ? { borderColor: dividerColor } : undefined}>{label}</th>
								<td style={index === SAMPLE.totals.length - 1 ? { borderColor: dividerColor } : undefined}>{value}</td>
							</tr>
						))}
					</tbody>
				</table>
			)}

			<span className="uplifters-site-builder-blocks-order-tracking__again">{__('Track another order', 'uplifters-site-builder-blocks')}</span>
		</div>
	);

	const recent = (
		<>
			<p className="uplifters-site-builder-blocks-order-tracking__intro" style={{ color: mutedColor }}>{__('Your latest orders:', 'uplifters-site-builder-blocks')}</p>
			<ul className="uplifters-site-builder-blocks-order-tracking__orders">
				{RECENT.slice(0, Math.max(1, Number(recentCount) || 5)).map((order) => (
					<li key={order.number} style={{ borderColor: dividerColor }}>
						<span className="uplifters-site-builder-blocks-order-tracking__order-info" style={{ color: mutedColor }}>
							<span className="uplifters-site-builder-blocks-order-tracking__order-link" style={{ color: textColor }}>
								{sprintf(
									/* translators: %s: order number. */
									__('Order #%s', 'uplifters-site-builder-blocks'),
									order.number
								)}
							</span>
							<span>{order.date}</span>
							<span>{order.total}</span>
						</span>
						{badge(order.status)}
					</li>
				))}
			</ul>
			<span className="uplifters-site-builder-blocks-order-tracking__again">{__('All your orders', 'uplifters-site-builder-blocks')}</span>
		</>
	);

	const views = [
		['form', __('Form', 'uplifters-site-builder-blocks')],
		['message', __('Not found', 'uplifters-site-builder-blocks')],
		['result', __('Order', 'uplifters-site-builder-blocks')],
		...(recentOrders ? [['recent', __('Logged in', 'uplifters-site-builder-blocks')]] : []),
	];
	const shown = view === 'recent' && !recentOrders ? 'form' : view;

	return (
		<>
			<BlockControls>
				<ToolbarGroup>
					{views.map(([name, label]) => (
						<ToolbarButton key={name} isPressed={shown === name} onClick={() => setView(name)}>
							{label}
						</ToolbarButton>
					))}
				</ToolbarGroup>
			</BlockControls>

			<InspectorControls group="settings">
				<PanelBody
					title={__('Text', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'text'}
					onToggle={() => toggleSettingsPanel('text')}
				>
					<TextControl
						label={__('Heading', 'uplifters-site-builder-blocks')}
						value={heading}
						placeholder={__('Track your order', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ heading: value })}
					/>

					<TextareaControl
						label={__('Intro', 'uplifters-site-builder-blocks')}
						value={intro}
						placeholder={__('Enter your order number and the email address you used at checkout.', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ intro: value })}
					/>
				</PanelBody>

				<PanelBody
					title={__('Order Details', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'orderDetails'}
					onToggle={() => toggleSettingsPanel('orderDetails')}
				>
					<ToggleControl
						label={__('Show Items', 'uplifters-site-builder-blocks')}
						checked={Boolean(showItems)}
						onChange={(value) => setAttributes({ showItems: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Show Totals', 'uplifters-site-builder-blocks')}
						checked={Boolean(showTotals)}
						onChange={(value) => setAttributes({ showTotals: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Logged In: Show Recent Orders', 'uplifters-site-builder-blocks')}
						help={__('Customers who are logged in see their latest orders instead of the form.', 'uplifters-site-builder-blocks')}
						checked={Boolean(recentOrders)}
						onChange={(value) => setAttributes({ recentOrders: Boolean(value) })}
					/>

					{recentOrders && (
						<RangeControl
							label={__('Recent Orders', 'uplifters-site-builder-blocks')}
							value={Number(recentCount) || 5}
							onChange={(value) => setAttributes({ recentCount: Number(value) || 5 })}
							min={1}
							max={20}
							step={1}
						/>
					)}

					<p className="uplifters-site-builder-blocks-order-tracking__panel-help">
						{__('An order shows only when its number and billing email match. After five failed tries in ten minutes, a visitor has to wait before trying again. The preview uses a sample order.', 'uplifters-site-builder-blocks')}
					</p>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Card', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'card'}
					onToggle={() => toggleStylesPanel('card')}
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

					{rangeControl(__('Max Width (px)', 'uplifters-site-builder-blocks'), 'maxWidth', maxWidth, 640, 280, 1200)}
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'cardBgColor', cardBgColor, '#ffffff')}
					{colorControl(__('Border', 'uplifters-site-builder-blocks'), 'cardBorderColor', cardBorderColor, '#e5e7eb')}
					{colorControl(__('Dividers', 'uplifters-site-builder-blocks'), 'dividerColor', dividerColor, '#e5e7eb')}
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'cardRadius', cardRadius, 12, 0, 40)}
					{rangeControl(__('Padding (px)', 'uplifters-site-builder-blocks'), 'cardPadding', cardPadding, 28, 0, 80)}

					<SelectControl
						label={__('Shadow', 'uplifters-site-builder-blocks')}
						value={cardShadow}
						options={[
							{ label: __('None', 'uplifters-site-builder-blocks'), value: 'none' },
							{ label: __('Soft', 'uplifters-site-builder-blocks'), value: 'soft' },
							{ label: __('Strong', 'uplifters-site-builder-blocks'), value: 'strong' },
						]}
						onChange={(value) => setAttributes({ cardShadow: value })}
					/>
				</PanelBody>

				<PanelBody
					title={__('Form', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'form'}
					onToggle={() => toggleStylesPanel('form')}
				>
					{colorControl(__('Field Background', 'uplifters-site-builder-blocks'), 'inputBgColor', inputBgColor, '#ffffff')}
					{colorControl(__('Field Border', 'uplifters-site-builder-blocks'), 'inputBorderColor', inputBorderColor, '#d1d5db')}
					{colorControl(__('Field Focus', 'uplifters-site-builder-blocks'), 'inputFocusColor', inputFocusColor, '#111827')}
					{rangeControl(__('Field Corner Radius (px)', 'uplifters-site-builder-blocks'), 'inputRadius', inputRadius, 8, 0, 30)}
					{colorControl(__('Button', 'uplifters-site-builder-blocks'), 'buttonBgColor', buttonBgColor, '#111827')}
					{colorControl(__('Button Text', 'uplifters-site-builder-blocks'), 'buttonTextColor', buttonTextColor, '#ffffff')}
					{rangeControl(__('Button Corner Radius (px)', 'uplifters-site-builder-blocks'), 'buttonRadius', Math.min(buttonRadius, 60), 8, 0, 60)}
					{colorControl(__('Error Message', 'uplifters-site-builder-blocks'), 'errorColor', errorColor, '#b91c1c')}
				</PanelBody>

				<PanelBody
					title={__('Status Colors', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'status'}
					onToggle={() => toggleStylesPanel('status')}
				>
					{colorControl(STATUS_NAMES.pending, 'statusPendingColor', statusColors.pending, '#b45309')}
					{colorControl(STATUS_NAMES.processing, 'statusProcessingColor', statusColors.processing, '#1d4ed8')}
					{colorControl(STATUS_NAMES['on-hold'], 'statusOnHoldColor', statusColors['on-hold'], '#7c3aed')}
					{colorControl(STATUS_NAMES.completed, 'statusCompletedColor', statusColors.completed, '#15803d')}
					{colorControl(__('Cancelled, failed or refunded', 'uplifters-site-builder-blocks'), 'statusCancelledColor', statusColors.cancelled, '#b91c1c')}
				</PanelBody>

				<PanelBody
					title={__('Typography', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'typography'}
					onToggle={() => toggleStylesPanel('typography')}
				>
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'textColor', textColor, '#111827')}
					{colorControl(__('Muted Text', 'uplifters-site-builder-blocks'), 'mutedColor', mutedColor, '#6b7280')}

					<ResponsiveFontFamilyControl
						label={__('Heading Font Family', 'uplifters-site-builder-blocks')}
						device={device}
						attributes={attributes}
						setAttributes={setAttributes}
						attributeName="headingFontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>

					{rangeControl(__('Heading Size (px)', 'uplifters-site-builder-blocks'), 'headingFontSize', headingFontSize, 22, 12, 48)}

					<SelectControl
						label={__('Heading Weight', 'uplifters-site-builder-blocks')}
						value={headingFontWeight}
						options={[
							{ label: __('Regular', 'uplifters-site-builder-blocks'), value: '400' },
							{ label: __('Medium', 'uplifters-site-builder-blocks'), value: '500' },
							{ label: __('Semi Bold', 'uplifters-site-builder-blocks'), value: '600' },
							{ label: __('Bold', 'uplifters-site-builder-blocks'), value: '700' },
							{ label: __('Extra Bold', 'uplifters-site-builder-blocks'), value: '800' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'headingFontWeight', device, value)}
					/>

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
				</PanelBody>
			</InspectorControls>

			<section {...blockProps}>
				<h2
					className="uplifters-site-builder-blocks-order-tracking__heading"
					style={{ color: textColor, fontFamily: getFontFamilyCss(headingFontFamily), fontSize: `${headingFontSize}px`, fontWeight: headingFontWeight }}
				>
					{headingText}
				</h2>
				{shown === 'result' && result}
				{shown === 'recent' && recent}
				{(shown === 'form' || shown === 'message') && form}
			</section>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="order-tracking" /> : <Editor {...props} />;
}
