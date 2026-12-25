import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import { InspectorControls, useBlockProps } from '@wordpress/block-editor';
import {
	BaseControl,
	ExternalLink,
	PanelBody,
	RangeControl,
	SelectControl,
	TextControl,
	TextareaControl,
	ToggleControl,
} from '@wordpress/components';
import { useMemo, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';
import { ResponsiveFontFamilyControl, getFontFamilyCss } from '../../../../../dev-focal/editor-panel/inspector-panel/fonts-family/font-family-control';
import { useGlobalResponsiveDevice } from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/responsive-device-register';

/*
 * The Contact Form block in the editor: the form as visitors see it (its
 * fields do nothing here) and its settings. Messages are emailed to the
 * address in Contact channels and kept in Site & Store Builder → Messages
 * (FormMessages, form-messages.php); render.php draws the real form.
 */

const getResponsiveValue = (attributes, name, device, fallback = '') => {
	const value = attributes?.[name];

	if (null !== value && 'object' === typeof value && !Array.isArray(value)) {
		for (const key of ['desktop', 'tablet', 'mobile'].slice(0, ['desktop', 'tablet', 'mobile'].indexOf(device) + 1).reverse()) {
			if (undefined !== value[key] && null !== value[key] && '' !== value[key]) {
				return value[key];
			}
		}

		return fallback;
	}

	return undefined !== value && null !== value ? value : fallback;
};

const setResponsiveValue = (attributes, setAttributes, name, device, value) => {
	const current = attributes?.[name] && 'object' === typeof attributes[name] && !Array.isArray(attributes[name]) ? attributes[name] : {};

	setAttributes({ [name]: { ...current, [device]: value } });
};

const MARGINS = {
	left: { marginLeft: 0, marginRight: 'auto' },
	center: { marginLeft: 'auto', marginRight: 'auto' },
	right: { marginLeft: 'auto', marginRight: 0 },
};

const JUSTIFY = { left: 'flex-start', center: 'center', right: 'flex-end' };

// FormMessages::dashboard_url(): Apps → Site & Store Builder → Messages.
const MESSAGES_URL = 'admin.php?page=uplifters-site-builder-blocks-apps&app=site-builder&section=messages';
const CHANNELS_URL = 'admin.php?page=uplifters-site-builder-blocks-apps&app=site-builder&section=contact-channels';

const DEFAULTS = {
	name: __('Your name', 'uplifters-site-builder-blocks'),
	email: __('you@example.com', 'uplifters-site-builder-blocks'),
	phone: '+1 202 555 0143',
	message: __('How can we help?', 'uplifters-site-builder-blocks'),
	button: __('Send message', 'uplifters-site-builder-blocks'),
	success: __('Thank you! Your message is on its way, and we will get back to you soon.', 'uplifters-site-builder-blocks'),
	consent: __('I agree that my details are kept to answer my message.', 'uplifters-site-builder-blocks'),
};

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();
	const {
		formName = '',
		showPhone = true,
		requirePhone = false,
		showLabels = true,
		messageRows = 5,
		namePlaceholder = '',
		emailPlaceholder = '',
		phonePlaceholder = '',
		messagePlaceholder = '',
		buttonLabel = '',
		successMessage = '',
		showConsent = false,
		consentText = '',
		showPrivacyLink = true,
	} = attributes;

	const get = (name, fallback) => getResponsiveValue(attributes, name, device, fallback);
	const columns = Number(get('columns', 'mobile' === device ? 1 : 2));
	const alignment = get('alignment', 'left');
	const maxWidth = Number(get('maxWidth', 720));
	const gap = Number(get('gap', 16));
	const buttonWidth = get('buttonWidth', 'mobile' === device ? 'full' : 'auto');
	const fieldHeight = Number(get('fieldHeight', 48));
	const fieldBgColor = get('fieldBgColor', '#ffffff');
	const fieldTextColor = get('fieldTextColor', '#111827');
	const fieldBorderColor = get('fieldBorderColor', '#d1d5db');
	const fieldBorderWidth = Number(get('fieldBorderWidth', 1));
	const fieldFocusColor = get('fieldFocusColor', '#2563eb');
	const radius = Number(get('radius', 8));
	const labelColor = get('labelColor', '');
	const buttonBgColor = get('buttonBgColor', '#2563eb');
	const buttonTextColor = get('buttonTextColor', '#ffffff');
	const buttonHoverBgColor = get('buttonHoverBgColor', '#1d4ed8');
	const buttonFontWeight = String(get('buttonFontWeight', '600'));
	const successColor = get('successColor', '#16a34a');
	const errorColor = get('errorColor', '#dc2626');
	const fontFamily = get('fontFamily', 'inherit');
	const fontSize = Number(get('fontSize', 15)) || 15;
	const labelFontSize = Number(get('labelFontSize', 14)) || 14;
	const smallFontSize = Number(get('smallFontSize', 13)) || 13;

	const [openSettingsPanel, setOpenSettingsPanel] = useState(null);
	const [openStylesPanel, setOpenStylesPanel] = useState(null);
	const [hovered, setHovered] = useState(false);

	const toggleSettingsPanel = (name) => setOpenSettingsPanel((current) => (current === name ? null : name));
	const toggleStylesPanel = (name) => setOpenStylesPanel((current) => (current === name ? null : name));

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

	const blockProps = useBlockProps({
		className: 'uplifters-site-builder-blocks-contact-form uplifters-site-builder-blocks-contact-form--editor',
		style: {
			maxWidth: `${maxWidth}px`,
			...MARGINS[alignment],
			fontFamily: getFontFamilyCss(fontFamily),
			fontSize: `${fontSize}px`,
		},
	});

	const fieldStyle = {
		borderWidth: `${fieldBorderWidth}px`,
		borderColor: fieldBorderColor,
		borderRadius: `${radius}px`,
		backgroundColor: fieldBgColor,
		color: fieldTextColor,
	};

	const colorControl = (label, name, value, fallback, clearable = false) => (
		<BaseControl id={`uplifters-site-builder-blocks-contact-form-${name}`} label={label}>
			<ColorPalette colors={palette} value={value} onChange={(next) => setResponsiveValue(attributes, setAttributes, name, device, next || fallback)} enableAlpha clearable={clearable} />
		</BaseControl>
	);

	const rangeControl = (label, name, value, fallback, min, max) => (
		<RangeControl
			label={label}
			value={value}
			onChange={(next) => {
				const number = Number(next);

				setResponsiveValue(attributes, setAttributes, name, device, Number.isFinite(number) ? number : fallback);
			}}
			min={min}
			max={max}
			step={1}
		/>
	);

	const field = (kind, label, placeholder, optional = false, span = false) => (
		<div className={`uplifters-site-builder-blocks-contact-form__field is-${kind}`} style={span ? { gridColumn: '1 / -1' } : undefined}>
			<span className={`uplifters-site-builder-blocks-contact-form__label${showLabels ? '' : ' is-hidden'}`} style={{ fontSize: `${labelFontSize}px`, color: labelColor || undefined }}>
				{label}
				{optional ? <small> {__('(optional)', 'uplifters-site-builder-blocks')}</small> : null}
			</span>
			{'message' === kind ? (
				<span className="uplifters-site-builder-blocks-contact-form__input is-textarea" style={{ ...fieldStyle, minHeight: `${Math.max(2, Number(messageRows) || 5) * 1.5 + 1.5}em` }}>
					{placeholder}
				</span>
			) : (
				<span className="uplifters-site-builder-blocks-contact-form__input" style={{ ...fieldStyle, height: `${fieldHeight}px` }}>
					{placeholder}
				</span>
			)}
		</div>
	);

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody title={__('Fields and Button', 'uplifters-site-builder-blocks')} initialOpen={false} opened={'fieldsButton' === openSettingsPanel} onToggle={() => toggleSettingsPanel('fieldsButton')}>
					<ToggleControl
						label={__('Show Phone Field', 'uplifters-site-builder-blocks')}
						checked={Boolean(showPhone)}
						onChange={(value) => setAttributes({ showPhone: Boolean(value) })}
					/>
					{showPhone && (
						<ToggleControl
							label={__('Phone Required', 'uplifters-site-builder-blocks')}
							checked={Boolean(requirePhone)}
							onChange={(value) => setAttributes({ requirePhone: Boolean(value) })}
						/>
					)}
					<ToggleControl
						label={__('Show Labels', 'uplifters-site-builder-blocks')}
						help={__('Hidden labels are still read by screen readers.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showLabels)}
						onChange={(value) => setAttributes({ showLabels: Boolean(value) })}
					/>
					<TextControl label={__('Name Placeholder', 'uplifters-site-builder-blocks')} value={namePlaceholder} placeholder={DEFAULTS.name} onChange={(value) => setAttributes({ namePlaceholder: value })} />
					<TextControl label={__('Email Placeholder', 'uplifters-site-builder-blocks')} value={emailPlaceholder} placeholder={DEFAULTS.email} onChange={(value) => setAttributes({ emailPlaceholder: value })} />
					{showPhone && (
						<TextControl label={__('Phone Placeholder', 'uplifters-site-builder-blocks')} value={phonePlaceholder} placeholder={DEFAULTS.phone} onChange={(value) => setAttributes({ phonePlaceholder: value })} />
					)}
					<TextControl label={__('Message Placeholder', 'uplifters-site-builder-blocks')} value={messagePlaceholder} placeholder={DEFAULTS.message} onChange={(value) => setAttributes({ messagePlaceholder: value })} />
					<TextControl label={__('Button Label', 'uplifters-site-builder-blocks')} value={buttonLabel} placeholder={DEFAULTS.button} onChange={(value) => setAttributes({ buttonLabel: value })} />
				</PanelBody>

				<PanelBody title={__('Consent', 'uplifters-site-builder-blocks')} initialOpen={false} opened={'consent' === openSettingsPanel} onToggle={() => toggleSettingsPanel('consent')}>
					<ToggleControl
						label={__('Ask for Consent', 'uplifters-site-builder-blocks')}
						help={__('A box visitors tick before sending. What they agreed to is kept with the message.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showConsent)}
						onChange={(value) => setAttributes({ showConsent: Boolean(value) })}
					/>
					{showConsent && (
						<>
							<TextareaControl label={__('Consent Text', 'uplifters-site-builder-blocks')} value={consentText} placeholder={DEFAULTS.consent} onChange={(value) => setAttributes({ consentText: value })} />
							<ToggleControl
								label={__('Link to the Privacy Policy', 'uplifters-site-builder-blocks')}
								help={__('The page set in Settings → Privacy.', 'uplifters-site-builder-blocks')}
								checked={Boolean(showPrivacyLink)}
								onChange={(value) => setAttributes({ showPrivacyLink: Boolean(value) })}
							/>
						</>
					)}
				</PanelBody>

				<PanelBody title={__('After Sending', 'uplifters-site-builder-blocks')} initialOpen={false} opened={'after' === openSettingsPanel} onToggle={() => toggleSettingsPanel('after')}>
					<TextControl label={__('Success Message', 'uplifters-site-builder-blocks')} value={successMessage} placeholder={DEFAULTS.success} onChange={(value) => setAttributes({ successMessage: value })} />
					<TextControl
						label={__('Form Name', 'uplifters-site-builder-blocks')}
						help={__('Shown with each message, to tell your forms apart. Empty: the page\'s title.', 'uplifters-site-builder-blocks')}
						value={formName}
						onChange={(value) => setAttributes({ formName: value })}
					/>
					<p className="uplifters-site-builder-blocks-contact-form__where">
						{__('Each message is emailed to the address in Contact channels (or the site\'s admin email) and kept in Messages, with spam kept apart.', 'uplifters-site-builder-blocks')}
					</p>
					<p>
						<ExternalLink href={MESSAGES_URL}>{__('Messages', 'uplifters-site-builder-blocks')}</ExternalLink>
					</p>
					<p>
						<ExternalLink href={CHANNELS_URL}>{__('Contact channels', 'uplifters-site-builder-blocks')}</ExternalLink>
					</p>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody title={__('Layout', 'uplifters-site-builder-blocks')} initialOpen={false} opened={'layout' === openStylesPanel} onToggle={() => toggleStylesPanel('layout')}>
					<SelectControl
						label={__('Fields Across', 'uplifters-site-builder-blocks')}
						value={String(columns)}
						options={[
							{ label: __('One', 'uplifters-site-builder-blocks'), value: '1' },
							{ label: __('Two', 'uplifters-site-builder-blocks'), value: '2' },
							{ label: __('Three', 'uplifters-site-builder-blocks'), value: '3' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'columns', device, Number(value))}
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
					<SelectControl
						label={__('Button Width', 'uplifters-site-builder-blocks')}
						value={buttonWidth}
						options={[
							{ label: __('Its words', 'uplifters-site-builder-blocks'), value: 'auto' },
							{ label: __('Full width', 'uplifters-site-builder-blocks'), value: 'full' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'buttonWidth', device, value)}
					/>
					{rangeControl(__('Max Width (px)', 'uplifters-site-builder-blocks'), 'maxWidth', maxWidth, 720, 280, 1600)}
					{rangeControl(__('Gap (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 16, 0, 48)}
				</PanelBody>

				<PanelBody title={__('Fields', 'uplifters-site-builder-blocks')} initialOpen={false} opened={'fields' === openStylesPanel} onToggle={() => toggleStylesPanel('fields')}>
					{rangeControl(__('Height (px)', 'uplifters-site-builder-blocks'), 'fieldHeight', fieldHeight, 48, 32, 80)}

					<RangeControl
						label={__('Message Box Lines', 'uplifters-site-builder-blocks')}
						value={Number(messageRows) || 5}
						onChange={(value) => setAttributes({ messageRows: Number(value) || 5 })}
						min={2}
						max={16}
					/>
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'radius', radius, 8, 0, 40)}
					{rangeControl(__('Border Width (px)', 'uplifters-site-builder-blocks'), 'fieldBorderWidth', fieldBorderWidth, 1, 0, 6)}
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'fieldBgColor', fieldBgColor, '#ffffff')}
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'fieldTextColor', fieldTextColor, '#111827')}
					{colorControl(__('Border', 'uplifters-site-builder-blocks'), 'fieldBorderColor', fieldBorderColor, '#d1d5db')}
					{colorControl(__('Focus', 'uplifters-site-builder-blocks'), 'fieldFocusColor', fieldFocusColor, '#2563eb')}
				</PanelBody>

				<PanelBody title={__('Button', 'uplifters-site-builder-blocks')} initialOpen={false} opened={'button' === openStylesPanel} onToggle={() => toggleStylesPanel('button')}>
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

				<PanelBody title={__('Typography', 'uplifters-site-builder-blocks')} initialOpen={false} opened={'typography' === openStylesPanel} onToggle={() => toggleStylesPanel('typography')}>
					{colorControl(__('Labels (empty: inherited)', 'uplifters-site-builder-blocks'), 'labelColor', labelColor, '', true)}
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
					{rangeControl(__('Label Size (px)', 'uplifters-site-builder-blocks'), 'labelFontSize', labelFontSize, 14, 10, 28)}
					{rangeControl(__('Consent and Message Size (px)', 'uplifters-site-builder-blocks'), 'smallFontSize', smallFontSize, 13, 10, 24)}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				<div className="uplifters-site-builder-blocks-contact-form__form" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap: `${gap}px` }}>
					{field('name', __('Name', 'uplifters-site-builder-blocks'), namePlaceholder || DEFAULTS.name)}
					{field('email', __('Email', 'uplifters-site-builder-blocks'), emailPlaceholder || DEFAULTS.email)}
					{showPhone && field('phone', __('Phone', 'uplifters-site-builder-blocks'), phonePlaceholder || DEFAULTS.phone, !requirePhone, 2 === columns)}
					{field('message', __('Message', 'uplifters-site-builder-blocks'), messagePlaceholder || DEFAULTS.message, false, true)}

					{showConsent && (
						<span className="uplifters-site-builder-blocks-contact-form__consent" style={{ fontSize: `${smallFontSize}px` }}>
							<input type="checkbox" readOnly tabIndex={-1} style={{ accentColor: fieldFocusColor }} />
							<span>
								{consentText || DEFAULTS.consent}
								{showPrivacyLink && (
									<>
										{' '}
										<u>{__('Privacy policy', 'uplifters-site-builder-blocks')}</u>
									</>
								)}
							</span>
						</span>
					)}

					<div className="uplifters-site-builder-blocks-contact-form__actions" style={{ justifyContent: JUSTIFY[alignment] }}>
						<span
							className="uplifters-site-builder-blocks-contact-form__button"
							onMouseEnter={() => setHovered(true)}
							onMouseLeave={() => setHovered(false)}
							style={{
								height: `${fieldHeight}px`,
								borderRadius: `${radius}px`,
								backgroundColor: hovered ? buttonHoverBgColor : buttonBgColor,
								color: buttonTextColor,
								fontWeight: buttonFontWeight,
								width: 'full' === buttonWidth ? '100%' : 'auto',
							}}
						>
							{buttonLabel || DEFAULTS.button}
						</span>
					</div>

					<p className="uplifters-site-builder-blocks-contact-form__message" style={{ fontSize: `${smallFontSize}px`, color: successColor }}>
						{successMessage || DEFAULTS.success}
					</p>
				</div>
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="contact-form" /> : <Editor {...props} />;
}
