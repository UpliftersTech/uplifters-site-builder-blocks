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
	Notice,
	TextareaControl,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { __, sprintf } from '@wordpress/i18n';
import { useMemo, useState } from '@wordpress/element';

import { formatStorePrice } from '../../api-requests';
import { CHANNEL_ICONS } from '../../../../site-builder/dev/api-requests/content-queries/contact-channels';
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

// render.php's steps when the block has none of its own.
const DEFAULT_STEPS = [
	{ title: __('Order received', 'uplifters-site-builder-blocks'), text: __('We have your order and sent the details to your email address.', 'uplifters-site-builder-blocks') },
	{ title: __('Packed', 'uplifters-site-builder-blocks'), text: __('We get your items ready and packed with care.', 'uplifters-site-builder-blocks') },
	{ title: __('Shipped', 'uplifters-site-builder-blocks'), text: __('You get an email with the tracking details as soon as it is on its way.', 'uplifters-site-builder-blocks') },
];

const CHECK = 'M13.854 3.646a.5.5 0 0 1 0 .708l-7 7a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L6.5 10.293l6.646-6.647a.5.5 0 0 1 .708 0';

// A placed order, for the preview only: the editor has none to show.
const SAMPLE_ITEMS = [
	{ name: __('Canvas Tote Bag', 'uplifters-site-builder-blocks'), quantity: 2, total: 4800, meta: __('Color: Natural', 'uplifters-site-builder-blocks') },
	{ name: __('Linen Shirt', 'uplifters-site-builder-blocks'), quantity: 1, total: 5900, meta: __('Size: M', 'uplifters-site-builder-blocks') },
];

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		layout = 'two',
		showSteps = true,
		showTracking = true,
		trackingUrl = '',
		supportEmail = '',
		supportPhone = '',
		supportText = '',
		stepsStyle = 'numbered',
		whatsAppConfirm = 'cod',
		whatsAppConfirmMessage = '',
	} = attributes;

	const ownSteps = Array.isArray(attributes.steps) ? attributes.steps : [];
	const steps = ownSteps.filter((step) => String(step?.title || '').trim()).length ? ownSteps.filter((step) => String(step?.title || '').trim()) : DEFAULT_STEPS;

	const accentColor = getResponsiveValue(attributes, 'accentColor', device, '#16a34a');
	const headingColor = getResponsiveValue(attributes, 'headingColor', device, '#111827');
	const textColor = getResponsiveValue(attributes, 'textColor', device, '#374151');
	const panelBgColor = getResponsiveValue(attributes, 'panelBgColor', device, '#ffffff');
	const panelBorderColor = getResponsiveValue(attributes, 'panelBorderColor', device, '#e5e7eb');
	const panelRadius = Number(getResponsiveValue(attributes, 'panelRadius', device, 12));
	const gap = Number(getResponsiveValue(attributes, 'gap', device, 24));
	const headingFontFamily = getResponsiveValue(attributes, 'headingFontFamily', device, 'inherit');
	const headingFontSize = Number(getResponsiveValue(attributes, 'headingFontSize', device, 28)) || 28;
	const textFontSize = Number(getResponsiveValue(attributes, 'textFontSize', device, 15)) || 15;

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

	// The store's currency (FreeShippingThreshold's editor data), as the Mini
	// Cart preview formats its prices.
	const money = (minor) => formatStorePrice({ ...(window.UpliftersStoreFreeShipping?.currency || {}), price: minor });
	const subtotal = SAMPLE_ITEMS.reduce((sum, item) => sum + item.total, 0);
	const shipping = 500;

	const palette = useMemo(
		() => [
			{ name: __('Green 600', 'uplifters-site-builder-blocks'), color: '#16a34a' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 700', 'uplifters-site-builder-blocks'), color: '#374151' },
			{ name: __('Gray 200', 'uplifters-site-builder-blocks'), color: '#e5e7eb' },
			{ name: __('Gray 50', 'uplifters-site-builder-blocks'), color: '#f9fafb' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-order-confirmation',
			'uplifters-site-builder-blocks-order-confirmation--editor',
			`uplifters-site-builder-blocks-order-confirmation--device-${device}`,
			`is-layout-${layout}`,
			`is-steps-${stepsStyle}`,
		].join(' '),
		style: { gap: `${gap}px`, color: textColor, fontSize: `${textFontSize}px` },
	});

	const updateStep = (index, changes) => {
		const base = ownSteps.length ? ownSteps : DEFAULT_STEPS;

		setAttributes({ steps: base.map((step, i) => (i === index ? { ...step, ...changes } : step)) });
	};

	const removeStep = (index) => {
		const base = ownSteps.length ? ownSteps : DEFAULT_STEPS;

		setAttributes({ steps: base.filter((step, i) => i !== index) });
	};

	const addStep = () => {
		const base = ownSteps.length ? ownSteps : DEFAULT_STEPS;

		setAttributes({ steps: [...base, { title: '', text: '' }] });
	};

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

	const panel = { backgroundColor: panelBgColor, borderColor: panelBorderColor, borderRadius: `${panelRadius}px` };
	const titleStyle = { fontFamily: getFontFamilyCss(headingFontFamily), color: headingColor };
	const editableSteps = ownSteps.length ? ownSteps : DEFAULT_STEPS;

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Next Steps', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'steps'}
					onToggle={() => toggleSettingsPanel('steps')}
				>
					<ToggleControl
						label={__('Show "What happens next"', 'uplifters-site-builder-blocks')}
						checked={Boolean(showSteps)}
						onChange={(value) => setAttributes({ showSteps: Boolean(value) })}
					/>

					{showSteps && (
						<>
							{editableSteps.map((step, index) => (
								<div key={index} className="uplifters-site-builder-blocks-order-confirmation__step-edit">
									<TextControl
										label={sprintf(
											/* translators: %d: step number. */
											__('Step %d', 'uplifters-site-builder-blocks'),
											index + 1
										)}
										value={String(step?.title || '')}
										onChange={(value) => updateStep(index, { title: value })}
									/>
									<TextControl
										label={__('Details', 'uplifters-site-builder-blocks')}
										value={String(step?.text || '')}
										onChange={(value) => updateStep(index, { text: value })}
									/>
									<Button variant="link" isDestructive onClick={() => removeStep(index)}>
										{__('Remove Step', 'uplifters-site-builder-blocks')}
									</Button>
								</div>
							))}

							<Button variant="secondary" onClick={addStep}>
								{__('Add Step', 'uplifters-site-builder-blocks')}
							</Button>
						</>
					)}
				</PanelBody>

				<PanelBody
					title={__('Tracking and Support', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'support'}
					onToggle={() => toggleSettingsPanel('support')}
				>
					<ToggleControl
						label={__('Show "Track your order"', 'uplifters-site-builder-blocks')}
						checked={Boolean(showTracking)}
						onChange={(value) => setAttributes({ showTracking: Boolean(value) })}
					/>

					{showTracking && (
						<TextControl
							type="url"
							label={__('Tracking Page Address', 'uplifters-site-builder-blocks')}
							help={__('Leave empty to link to the order in the customer\'s account (orders placed without an account then show no link).', 'uplifters-site-builder-blocks')}
							value={trackingUrl}
							onChange={(value) => setAttributes({ trackingUrl: value })}
						/>
					)}

					<TextControl
						type="email"
						label={__('Support Email', 'uplifters-site-builder-blocks')}
						value={supportEmail}
						onChange={(value) => setAttributes({ supportEmail: value })}
					/>

					<TextControl
						type="tel"
						label={__('Support Phone', 'uplifters-site-builder-blocks')}
						value={supportPhone}
						onChange={(value) => setAttributes({ supportPhone: value })}
					/>

					<SelectControl
						label={__('Confirm on WhatsApp', 'uplifters-site-builder-blocks')}
						value={whatsAppConfirm}
						options={[
							{ label: __('Cash on delivery orders', 'uplifters-site-builder-blocks'), value: 'cod' },
							{ label: __('Every order', 'uplifters-site-builder-blocks'), value: 'all' },
							{ label: __('Off', 'uplifters-site-builder-blocks'), value: 'off' },
						]}
						help={__('A "Confirm your order on WhatsApp" button under the thank-you message, the order already written. A confirmed order is a real one, so fewer cash on delivery parcels come back. Shown once the site has a WhatsApp number (Contact channels).', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ whatsAppConfirm: value })}
					/>

					{whatsAppConfirm !== 'off' && (
						<TextareaControl
							label={ __(
								'Confirmation Message',
								'uplifters-site-builder-blocks'
							) }
							value={ whatsAppConfirmMessage }
							help={ __(
								"Empty for the store's (Uplifters Builder → Apps → Site & Store Builder → WhatsApp). {order}, {items}, {total}, {payment}, {name}, {phone} and {site} become the order's values.",
								'uplifters-site-builder-blocks'
							) }
							onChange={ ( value ) =>
								setAttributes( {
									whatsAppConfirmMessage: value,
								} )
							}
							rows={ 5 }
						/>
					)}

					<TextControl
						label={__('Support Note', 'uplifters-site-builder-blocks')}
						placeholder={__('We answer within one working day.', 'uplifters-site-builder-blocks')}
						value={supportText}
						onChange={(value) => setAttributes({ supportText: value })}
					/>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Layout', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'layout'}
					onToggle={() => toggleStylesPanel('layout')}
				>
					<SelectControl
						label={__('Layout', 'uplifters-site-builder-blocks')}
						value={layout}
						options={[
							{ label: __('Two columns: the summary beside', 'uplifters-site-builder-blocks'), value: 'two' },
							{ label: __('One column', 'uplifters-site-builder-blocks'), value: 'one' },
						]}
						help={__('On phones it is always one column.', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ layout: value })}
					/>
				</PanelBody>

				<PanelBody
					title={__('Colors', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'colors'}
					onToggle={() => toggleStylesPanel('colors')}
				>
					{colorControl(__('Accent', 'uplifters-site-builder-blocks'), 'accentColor', accentColor, '#16a34a')}
					{colorControl(__('Headings', 'uplifters-site-builder-blocks'), 'headingColor', headingColor, '#111827')}
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'textColor', textColor, '#374151')}
					{colorControl(__('Panel Background', 'uplifters-site-builder-blocks'), 'panelBgColor', panelBgColor, '#ffffff')}
					{colorControl(__('Panel Border', 'uplifters-site-builder-blocks'), 'panelBorderColor', panelBorderColor, '#e5e7eb')}
				</PanelBody>

				<PanelBody
					title={__('Steps and Panels', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'panels'}
					onToggle={() => toggleStylesPanel('panels')}
				>
					<SelectControl
						label={__('Steps Style', 'uplifters-site-builder-blocks')}
						value={stepsStyle}
						options={[
							{ label: __('Numbered', 'uplifters-site-builder-blocks'), value: 'numbered' },
							{ label: __('Timeline', 'uplifters-site-builder-blocks'), value: 'timeline' },
						]}
						onChange={(value) => setAttributes({ stepsStyle: value })}
					/>

					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'panelRadius', panelRadius, 12, 0, 40)}
					{rangeControl(__('Gap (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 24, 0, 80)}
				</PanelBody>

				<PanelBody
					title={__('Typography', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'type'}
					onToggle={() => toggleStylesPanel('type')}
				>
					<ResponsiveFontFamilyControl
						label={__('Heading Font', 'uplifters-site-builder-blocks')}
						device={device}
						attributes={attributes}
						setAttributes={setAttributes}
						attributeName="headingFontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>

					{rangeControl(__('Heading Size (px)', 'uplifters-site-builder-blocks'), 'headingFontSize', headingFontSize, 28, 14, 64)}
					{rangeControl(__('Text Size (px)', 'uplifters-site-builder-blocks'), 'textFontSize', textFontSize, 15, 10, 28)}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				<Notice status="info" isDismissible={false} className="uplifters-site-builder-blocks-order-confirmation__notice">
					{__('A sample order. On the order confirmation page the customer sees their own order, and only they can.', 'uplifters-site-builder-blocks')}
				</Notice>

				<section className="uplifters-site-builder-blocks-order-confirmation__panel uplifters-site-builder-blocks-order-confirmation__status" style={panel}>
					<span className="uplifters-site-builder-blocks-order-confirmation__status-icon" style={{ backgroundColor: accentColor }}>
						<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d={CHECK} /></svg>
					</span>
					<h2 className="uplifters-site-builder-blocks-order-confirmation__heading" style={{ ...titleStyle, fontSize: `${headingFontSize}px` }}>
						{__('Thank you. Your order has been received.', 'uplifters-site-builder-blocks')}
					</h2>
					{whatsAppConfirm !== 'off' && (
						<div className="uplifters-site-builder-blocks-order-confirmation__confirm" style={{ marginTop: '14px' }}>
							<p style={{ margin: '0 0 8px' }}>{__('One tap confirms your order, so we can pack it sooner.', 'uplifters-site-builder-blocks')}</p>
							<span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 18px', borderRadius: '8px', background: '#25D366', color: '#ffffff', fontWeight: 600 }}>
								<svg viewBox="0 0 24 24" aria-hidden="true" style={{ width: '1.25em', height: '1.25em', fill: 'currentColor' }}><path d={CHANNEL_ICONS.whatsapp} /></svg>
								{__('Confirm your order on WhatsApp', 'uplifters-site-builder-blocks')}
							</span>
						</div>
					)}
				</section>

				<section className="uplifters-site-builder-blocks-order-confirmation__panel" style={panel}>
					<ul className="uplifters-site-builder-blocks-order-confirmation__overview">
						{[
							[__('Order number', 'uplifters-site-builder-blocks'), '1048'],
							[__('Date', 'uplifters-site-builder-blocks'), new Date().toLocaleDateString()],
							[__('Email', 'uplifters-site-builder-blocks'), 'customer@example.com'],
							[__('Total', 'uplifters-site-builder-blocks'), money(subtotal + shipping)],
							[__('Payment method', 'uplifters-site-builder-blocks'), __('Credit card', 'uplifters-site-builder-blocks')],
						].map(([label, value]) => (
							<li key={label}>
								<span className="uplifters-site-builder-blocks-order-confirmation__label">{label}</span>
								<span className="uplifters-site-builder-blocks-order-confirmation__value">{value}</span>
							</li>
						))}
					</ul>
				</section>

				<div
					className="uplifters-site-builder-blocks-order-confirmation__columns"
					style={{ gap: `${gap}px`, gridTemplateColumns: layout === 'two' && device !== 'mobile' ? 'minmax(0,3fr) minmax(0,2fr)' : 'minmax(0,1fr)' }}
				>
					<div className="uplifters-site-builder-blocks-order-confirmation__column" style={{ gap: `${gap}px` }}>
						{showSteps && (
							<section className="uplifters-site-builder-blocks-order-confirmation__panel" style={panel}>
								<h2 className="uplifters-site-builder-blocks-order-confirmation__panel-title" style={titleStyle}>
									{__('What happens next', 'uplifters-site-builder-blocks')}
								</h2>

								<ol className="uplifters-site-builder-blocks-order-confirmation__steps">
									{steps.map((step, index) => (
										<li key={index} className={`uplifters-site-builder-blocks-order-confirmation__step${index === 0 ? ' is-done' : ''}`}>
											<span
												className="uplifters-site-builder-blocks-order-confirmation__step-mark"
												style={{ borderColor: accentColor, color: index === 0 ? '#fff' : accentColor, backgroundColor: index === 0 ? accentColor : '#fff' }}
											>
												{index === 0 ? <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d={CHECK} /></svg> : index + 1}
											</span>
											<span>
												<span className="uplifters-site-builder-blocks-order-confirmation__step-title">{step.title}</span>
												{step.text && <span className="uplifters-site-builder-blocks-order-confirmation__step-text">{step.text}</span>}
											</span>
										</li>
									))}
								</ol>

								{showTracking && (
									<span className="uplifters-site-builder-blocks-order-confirmation__track" style={{ color: accentColor }}>
										{__('Track your order', 'uplifters-site-builder-blocks')} &rarr;
									</span>
								)}
							</section>
						)}

						<section className="uplifters-site-builder-blocks-order-confirmation__panel" style={panel}>
							<h2 className="uplifters-site-builder-blocks-order-confirmation__panel-title" style={titleStyle}>
								{__('Order details', 'uplifters-site-builder-blocks')}
							</h2>

							<ul className="uplifters-site-builder-blocks-order-confirmation__items">
								{SAMPLE_ITEMS.map((item) => (
									<li key={item.name} className="uplifters-site-builder-blocks-order-confirmation__item">
										<span>
											<span className="uplifters-site-builder-blocks-order-confirmation__item-name">{item.name} &times; {item.quantity}</span>
											<span className="uplifters-site-builder-blocks-order-confirmation__item-meta">{item.meta}</span>
										</span>
										<span className="uplifters-site-builder-blocks-order-confirmation__item-total">{money(item.total)}</span>
									</li>
								))}
							</ul>

							<table className="uplifters-site-builder-blocks-order-confirmation__totals">
								<tbody>
									<tr><th scope="row">{__('Subtotal', 'uplifters-site-builder-blocks')}</th><td>{money(subtotal)}</td></tr>
									<tr><th scope="row">{__('Shipping', 'uplifters-site-builder-blocks')}</th><td>{money(shipping)}</td></tr>
									<tr><th scope="row">{__('Total', 'uplifters-site-builder-blocks')}</th><td>{money(subtotal + shipping)}</td></tr>
								</tbody>
							</table>
						</section>
					</div>

					<div className="uplifters-site-builder-blocks-order-confirmation__column" style={{ gap: `${gap}px` }}>
						<section className="uplifters-site-builder-blocks-order-confirmation__panel" style={panel}>
							<h2 className="uplifters-site-builder-blocks-order-confirmation__panel-title" style={titleStyle}>
								{__('Addresses', 'uplifters-site-builder-blocks')}
							</h2>

							<div className="uplifters-site-builder-blocks-order-confirmation__addresses">
								<div>
									<span className="uplifters-site-builder-blocks-order-confirmation__label">{__('Billing', 'uplifters-site-builder-blocks')}</span>
									<address className="uplifters-site-builder-blocks-order-confirmation__address">
										Jane Doe<br />12 Market Street<br />Springfield 01234
									</address>
								</div>
								<div>
									<span className="uplifters-site-builder-blocks-order-confirmation__label">{__('Shipping', 'uplifters-site-builder-blocks')}</span>
									<address className="uplifters-site-builder-blocks-order-confirmation__address">
										Jane Doe<br />12 Market Street<br />Springfield 01234
									</address>
								</div>
							</div>
						</section>

						{(supportEmail || supportPhone || supportText) && (
							<section className="uplifters-site-builder-blocks-order-confirmation__panel" style={panel}>
								<h2 className="uplifters-site-builder-blocks-order-confirmation__panel-title" style={titleStyle}>
									{__('Need help?', 'uplifters-site-builder-blocks')}
								</h2>

								<ul className="uplifters-site-builder-blocks-order-confirmation__support">
									{supportText && <li>{supportText}</li>}
									{supportEmail && <li><span className="uplifters-site-builder-blocks-order-confirmation__link">{supportEmail}</span></li>}
									{supportPhone && <li><span className="uplifters-site-builder-blocks-order-confirmation__link">{supportPhone}</span></li>}
								</ul>
							</section>
						)}
					</div>
				</div>
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="order-confirmation" /> : <Editor {...props} />;
}
