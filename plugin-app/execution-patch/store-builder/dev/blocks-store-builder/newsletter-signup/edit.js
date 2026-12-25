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
	ExternalLink,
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

const MARGINS = {
	left: { marginLeft: 0, marginRight: 'auto' },
	center: { marginLeft: 'auto', marginRight: 'auto' },
	right: { marginLeft: 'auto', marginRight: 0 },
};

// NewsletterSubscribers::dashboard_data(), on Apps → Site & Store Builder →
// Store settings → Newsletter subscribers.
const SUBSCRIBERS_URL =
	'admin.php?page=uplifters-site-builder-blocks-apps&app=site-builder&section=newsletter';

const DEFAULTS = {
	consentText: __('Yes, send me emails about new products and offers. I can unsubscribe at any time.', 'uplifters-site-builder-blocks'),
	buttonLabel: __('Subscribe', 'uplifters-site-builder-blocks'),
	emailPlaceholder: __('Your email address', 'uplifters-site-builder-blocks'),
	namePlaceholder: __('Your name', 'uplifters-site-builder-blocks'),
	successMessage: __('Thanks for subscribing!', 'uplifters-site-builder-blocks'),
};

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		showName = false,
		showLabels = false,
		requireConsent = true,
		consentText = '',
		showPrivacyLink = true,
		doubleOptIn = false,
		successMessage = '',
		buttonLabel = '',
		emailPlaceholder = '',
		namePlaceholder = '',
	} = attributes;

	const layout = getResponsiveValue(attributes, 'layout', device, 'inline');
	const maxWidth = Number(getResponsiveValue(attributes, 'maxWidth', device, 560));
	const alignment = getResponsiveValue(attributes, 'alignment', device, 'left');
	const gap = Number(getResponsiveValue(attributes, 'gap', device, 8));
	const fieldHeight = Number(getResponsiveValue(attributes, 'fieldHeight', device, 46));
	const fieldBgColor = getResponsiveValue(attributes, 'fieldBgColor', device, '#ffffff');
	const fieldTextColor = getResponsiveValue(attributes, 'fieldTextColor', device, '#111827');
	const fieldBorderColor = getResponsiveValue(attributes, 'fieldBorderColor', device, '#d1d5db');
	const fieldBorderWidth = Number(getResponsiveValue(attributes, 'fieldBorderWidth', device, 1));
	const fieldFocusColor = getResponsiveValue(attributes, 'fieldFocusColor', device, '#2563eb');
	const radius = Number(getResponsiveValue(attributes, 'radius', device, 6));
	const buttonBgColor = getResponsiveValue(attributes, 'buttonBgColor', device, '#2563eb');
	const buttonTextColor = getResponsiveValue(attributes, 'buttonTextColor', device, '#ffffff');
	const buttonHoverBgColor = getResponsiveValue(attributes, 'buttonHoverBgColor', device, '#1d4ed8');
	const buttonFontWeight = String(getResponsiveValue(attributes, 'buttonFontWeight', device, '600'));
	const textColor = getResponsiveValue(attributes, 'textColor', device, '');
	const successColor = getResponsiveValue(attributes, 'successColor', device, '#16a34a');
	const errorColor = getResponsiveValue(attributes, 'errorColor', device, '#dc2626');
	const fontFamily = getResponsiveValue(attributes, 'fontFamily', device, 'inherit');
	const fontSize = Number(getResponsiveValue(attributes, 'fontSize', device, 15)) || 15;
	const smallFontSize = Number(getResponsiveValue(attributes, 'smallFontSize', device, 13)) || 13;

	const [openSettingsPanel, setOpenSettingsPanel] = useState(null);
	const [openStylesPanel, setOpenStylesPanel] = useState(null);
	const [hovered, setHovered] = useState(false);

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
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
			{ name: __('Green 600', 'uplifters-site-builder-blocks'), color: '#16a34a' },
			{ name: __('Red 600', 'uplifters-site-builder-blocks'), color: '#dc2626' },
		],
		[]
	);

	const inline = layout === 'inline';

	const blockProps = useBlockProps({
		className: ['uplifters-site-builder-blocks-newsletter-signup', 'uplifters-site-builder-blocks-newsletter-signup--editor'].join(' '),
		style: {
			maxWidth: `${maxWidth}px`,
			...MARGINS[alignment],
			fontFamily: getFontFamilyCss(fontFamily),
			fontSize: `${fontSize}px`,
			color: textColor || undefined,
		},
	});

	const inputStyle = {
		height: `${fieldHeight}px`,
		borderWidth: `${fieldBorderWidth}px`,
		borderColor: fieldBorderColor,
		borderRadius: `${radius}px`,
		backgroundColor: fieldBgColor,
		color: fieldTextColor,
	};

	const colorControl = (text, attributeName, value, fallback, clearable = false) => (
		<BaseControl>
			<BaseControl.VisualLabel>{text}</BaseControl.VisualLabel>
			<ColorPalette
				aria-label={text}
				colors={palette}
				value={value}
				onChange={(next) => setResponsiveValue(attributes, setAttributes, attributeName, device, next || fallback)}
				enableAlpha
				clearable={clearable}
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

	const field = (kind, label, placeholder) => (
		<div className={`uplifters-site-builder-blocks-newsletter-signup__field is-${kind}`} style={{ flex: inline ? '1 1 0' : 'none' }}>
			<span className={`uplifters-site-builder-blocks-newsletter-signup__label${showLabels ? '' : ' is-hidden'}`}>{label}</span>
			<input className="uplifters-site-builder-blocks-newsletter-signup__input" type="text" placeholder={placeholder} style={inputStyle} readOnly tabIndex={-1} />
		</div>
	);

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Fields and Button', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'fieldsButton'}
					onToggle={() => toggleSettingsPanel('fieldsButton')}
				>
					<ToggleControl
						label={__('Show Name Field', 'uplifters-site-builder-blocks')}
						checked={Boolean(showName)}
						onChange={(value) => setAttributes({ showName: Boolean(value) })}
					/>
					<ToggleControl
						label={__('Show Labels', 'uplifters-site-builder-blocks')}
						help={__('Hidden labels are still read by screen readers.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showLabels)}
						onChange={(value) => setAttributes({ showLabels: Boolean(value) })}
					/>
					{showName && (
						<TextControl
							label={__('Name Placeholder', 'uplifters-site-builder-blocks')}
							value={namePlaceholder}
							placeholder={DEFAULTS.namePlaceholder}
							onChange={(value) => setAttributes({ namePlaceholder: value })}
						/>
					)}
					<TextControl
						label={__('Email Placeholder', 'uplifters-site-builder-blocks')}
						value={emailPlaceholder}
						placeholder={DEFAULTS.emailPlaceholder}
						onChange={(value) => setAttributes({ emailPlaceholder: value })}
					/>
					<TextControl
						label={__('Button Label', 'uplifters-site-builder-blocks')}
						value={buttonLabel}
						placeholder={DEFAULTS.buttonLabel}
						onChange={(value) => setAttributes({ buttonLabel: value })}
					/>
				</PanelBody>

				<PanelBody
					title={__('Consent', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'consent'}
					onToggle={() => toggleSettingsPanel('consent')}
				>
					<TextareaControl
						label={__('Consent Text', 'uplifters-site-builder-blocks')}
						help={__('Saved with each subscriber, with the date they agreed.', 'uplifters-site-builder-blocks')}
						value={consentText}
						placeholder={DEFAULTS.consentText}
						onChange={(value) => setAttributes({ consentText: value })}
					/>
					<ToggleControl
						label={__('Consent Required', 'uplifters-site-builder-blocks')}
						help={__('The form cannot be sent until the box is ticked.', 'uplifters-site-builder-blocks')}
						checked={Boolean(requireConsent)}
						onChange={(value) => setAttributes({ requireConsent: Boolean(value) })}
					/>
					<ToggleControl
						label={__('Link to the Privacy Policy', 'uplifters-site-builder-blocks')}
						help={__('The page set in Settings → Privacy.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showPrivacyLink)}
						onChange={(value) => setAttributes({ showPrivacyLink: Boolean(value) })}
					/>
				</PanelBody>

				<PanelBody
					title={__('After Signup', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'after'}
					onToggle={() => toggleSettingsPanel('after')}
				>
					<ToggleControl
						label={__('Double Opt-in', 'uplifters-site-builder-blocks')}
						help={__('Sends an email with a link the subscriber opens to confirm.', 'uplifters-site-builder-blocks')}
						checked={Boolean(doubleOptIn)}
						onChange={(value) => setAttributes({ doubleOptIn: Boolean(value) })}
					/>
					<TextControl
						label={__('Success Message', 'uplifters-site-builder-blocks')}
						value={successMessage}
						placeholder={DEFAULTS.successMessage}
						onChange={(value) => setAttributes({ successMessage: value })}
					/>
					<ExternalLink href={SUBSCRIBERS_URL}>
						{__('Subscribers and CSV export', 'uplifters-site-builder-blocks')}
					</ExternalLink>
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
							{ label: __('Inline', 'uplifters-site-builder-blocks'), value: 'inline' },
							{ label: __('Stacked', 'uplifters-site-builder-blocks'), value: 'stacked' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'layout', device, value)}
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
					{rangeControl(__('Max Width (px)', 'uplifters-site-builder-blocks'), 'maxWidth', maxWidth, 560, 200, 1600)}
					{rangeControl(__('Gap (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 8, 0, 40)}
				</PanelBody>

				<PanelBody
					title={__('Fields', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'fields'}
					onToggle={() => toggleStylesPanel('fields')}
				>
					{rangeControl(__('Height (px)', 'uplifters-site-builder-blocks'), 'fieldHeight', fieldHeight, 46, 32, 80)}
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'radius', radius, 6, 0, 40)}
					{rangeControl(__('Border Width (px)', 'uplifters-site-builder-blocks'), 'fieldBorderWidth', fieldBorderWidth, 1, 0, 6)}
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'fieldBgColor', fieldBgColor, '#ffffff')}
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'fieldTextColor', fieldTextColor, '#111827')}
					{colorControl(__('Border', 'uplifters-site-builder-blocks'), 'fieldBorderColor', fieldBorderColor, '#d1d5db')}
					{colorControl(__('Focus', 'uplifters-site-builder-blocks'), 'fieldFocusColor', fieldFocusColor, '#2563eb')}
				</PanelBody>

				<PanelBody
					title={__('Button', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'button'}
					onToggle={() => toggleStylesPanel('button')}
				>
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'buttonBgColor', buttonBgColor, '#2563eb')}
					{colorControl(__('Background on Hover', 'uplifters-site-builder-blocks'), 'buttonHoverBgColor', buttonHoverBgColor, '#1d4ed8')}
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'buttonTextColor', buttonTextColor, '#ffffff')}
					<SelectControl
						label={__('Weight', 'uplifters-site-builder-blocks')}
						value={buttonFontWeight}
						options={[
							{ label: __('Regular', 'uplifters-site-builder-blocks'), value: '400' },
							{ label: __('Medium', 'uplifters-site-builder-blocks'), value: '500' },
							{ label: __('Semi Bold', 'uplifters-site-builder-blocks'), value: '600' },
							{ label: __('Bold', 'uplifters-site-builder-blocks'), value: '700' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'buttonFontWeight', device, value)}
					/>
				</PanelBody>

				<PanelBody
					title={__('Typography', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'typography'}
					onToggle={() => toggleStylesPanel('typography')}
				>
					{colorControl(__('Text (empty: inherited)', 'uplifters-site-builder-blocks'), 'textColor', textColor, '', true)}
					{colorControl(__('Success Message', 'uplifters-site-builder-blocks'), 'successColor', successColor, '#16a34a')}
					{colorControl(__('Error Message', 'uplifters-site-builder-blocks'), 'errorColor', errorColor, '#dc2626')}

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
					{rangeControl(__('Consent and Message Size (px)', 'uplifters-site-builder-blocks'), 'smallFontSize', smallFontSize, 13, 10, 24)}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				<div className="uplifters-site-builder-blocks-newsletter-signup__form">
					<div
						className="uplifters-site-builder-blocks-newsletter-signup__fields"
						style={{ flexDirection: inline ? 'row' : 'column', alignItems: inline ? 'flex-end' : 'stretch', gap: `${gap}px` }}
					>
						{showName && field('name', __('Name', 'uplifters-site-builder-blocks'), namePlaceholder || DEFAULTS.namePlaceholder)}
						{field('email', __('Email address', 'uplifters-site-builder-blocks'), emailPlaceholder || DEFAULTS.emailPlaceholder)}
						<span
							className="uplifters-site-builder-blocks-newsletter-signup__button"
							onMouseEnter={() => setHovered(true)}
							onMouseLeave={() => setHovered(false)}
							style={{
								height: `${fieldHeight}px`,
								borderRadius: `${radius}px`,
								backgroundColor: hovered ? buttonHoverBgColor : buttonBgColor,
								color: buttonTextColor,
								fontWeight: buttonFontWeight,
								width: inline ? 'auto' : '100%',
							}}
						>
							{buttonLabel || DEFAULTS.buttonLabel}
						</span>
					</div>

					<span className="uplifters-site-builder-blocks-newsletter-signup__consent" style={{ fontSize: `${smallFontSize}px` }}>
						<input type="checkbox" readOnly tabIndex={-1} style={{ accentColor: fieldFocusColor }} />
						<span>
							{consentText || DEFAULTS.consentText}
							{showPrivacyLink && <> <u>{__('Privacy policy', 'uplifters-site-builder-blocks')}</u></>}
						</span>
					</span>

					<p className="uplifters-site-builder-blocks-newsletter-signup__message is-success" style={{ fontSize: `${smallFontSize}px`, color: successColor }}>
						{doubleOptIn ? __('Almost done: check your inbox and confirm your subscription.', 'uplifters-site-builder-blocks') : successMessage || DEFAULTS.successMessage}
					</p>
				</div>
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="newsletter-signup" /> : <Editor {...props} />;
}
