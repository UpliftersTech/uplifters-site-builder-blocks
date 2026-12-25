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

import { __ } from '@wordpress/i18n';
import {
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import { ResponsiveFontFamilyControl, getFontFamilyCss } from '../../../../../dev-focal/editor-panel/inspector-panel/fonts-family/font-family-control';
import { useGlobalResponsiveDevice } from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/responsive-device-register';
import { fetchLoginRegisterFormPreview } from '../../api-requests';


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

const EYE = 'M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13 13 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5s3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5s-3.879-1.168-5.168-2.457A13 13 0 0 1 1.172 8zM8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0';

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		layout = 'side',
		redirect = 'account',
		redirectUrl = '',
		showPasswordToggle = true,
		loggedInView = 'greeting',
		cardShadow = 'soft',
	} = attributes;

	const maxWidth = Number(getResponsiveValue(attributes, 'maxWidth', device, 960));
	const gap = Number(getResponsiveValue(attributes, 'gap', device, 32));
	const cardBgColor = getResponsiveValue(attributes, 'cardBgColor', device, '#ffffff');
	const cardBorderColor = getResponsiveValue(attributes, 'cardBorderColor', device, '#e5e7eb');
	const cardBorderWidth = Number(getResponsiveValue(attributes, 'cardBorderWidth', device, 1));
	const cardRadius = Number(getResponsiveValue(attributes, 'cardRadius', device, 12));
	const cardPadding = Number(getResponsiveValue(attributes, 'cardPadding', device, 32));
	const headingColor = getResponsiveValue(attributes, 'headingColor', device, '#111827');
	const textColor = getResponsiveValue(attributes, 'textColor', device, '#374151');
	const linkColor = getResponsiveValue(attributes, 'linkColor', device, '#111827');
	const inputBgColor = getResponsiveValue(attributes, 'inputBgColor', device, '#ffffff');
	const inputTextColor = getResponsiveValue(attributes, 'inputTextColor', device, '#111827');
	const inputBorderColor = getResponsiveValue(attributes, 'inputBorderColor', device, '#d1d5db');
	const inputFocusColor = getResponsiveValue(attributes, 'inputFocusColor', device, '#111827');
	const inputRadius = Number(getResponsiveValue(attributes, 'inputRadius', device, 8));
	const buttonBgColor = getResponsiveValue(attributes, 'buttonBgColor', device, '#111827');
	const buttonTextColor = getResponsiveValue(attributes, 'buttonTextColor', device, '#ffffff');
	const buttonRadius = Number(getResponsiveValue(attributes, 'buttonRadius', device, 8));
	const tabTextColor = getResponsiveValue(attributes, 'tabTextColor', device, '#6b7280');
	const tabActiveColor = getResponsiveValue(attributes, 'tabActiveColor', device, '#111827');
	const headingFontFamily = getResponsiveValue(attributes, 'headingFontFamily', device, 'inherit');
	const headingFontSize = Number(getResponsiveValue(attributes, 'headingFontSize', device, 22)) || 22;
	const headingFontWeight = String(getResponsiveValue(attributes, 'headingFontWeight', device, '700'));
	const fontFamily = getResponsiveValue(attributes, 'fontFamily', device, 'inherit');
	const fontSize = Number(getResponsiveValue(attributes, 'fontSize', device, 15)) || 15;

	const [store, setStore] = useState(null);
	const [tab, setTab] = useState('login');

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
		let active = true;

		fetchLoginRegisterFormPreview()
			.then((data) => active && setStore(data))
			.catch(() => active && setStore({ registration: true, generateUsername: true, generatePassword: false, privacy: '' }));

		return () => {
			active = false;
		};
	}, []);

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 700', 'uplifters-site-builder-blocks'), color: '#374151' },
			{ name: __('Gray 500', 'uplifters-site-builder-blocks'), color: '#6b7280' },
			{ name: __('Gray 300', 'uplifters-site-builder-blocks'), color: '#d1d5db' },
			{ name: __('Gray 200', 'uplifters-site-builder-blocks'), color: '#e5e7eb' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
		],
		[]
	);

	const registration = store ? store.registration : true;
	const oneCard = !registration || layout === 'tabs';
	const sideBySide = layout === 'side' && device !== 'mobile';

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-login-register-form',
			'uplifters-site-builder-blocks-login-register-form--editor',
			`uplifters-site-builder-blocks-login-register-form--device-${device}`,
			`is-layout-${layout}`,
		].join(' '),
		style: {
			maxWidth: `${maxWidth}px`,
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

	const card = {
		padding: `${cardPadding}px`,
		backgroundColor: cardBgColor,
		borderStyle: 'solid',
		borderColor: cardBorderColor,
		borderWidth: `${cardBorderWidth}px`,
		borderRadius: `${cardRadius}px`,
		boxShadow: SHADOWS[cardShadow] || 'none',
	};

	const heading = {
		color: headingColor,
		fontFamily: getFontFamilyCss(headingFontFamily),
		fontSize: `${headingFontSize}px`,
		fontWeight: headingFontWeight,
	};

	const input = {
		backgroundColor: inputBgColor,
		color: inputTextColor,
		borderColor: inputBorderColor,
		borderRadius: `${inputRadius}px`,
	};

	const button = { backgroundColor: buttonBgColor, color: buttonTextColor, borderRadius: `${buttonRadius}px` };

	const field = (label, password = false, focused = false) => (
		<p className="uplifters-site-builder-blocks-login-register-form__row">
			<span className="uplifters-site-builder-blocks-login-register-form__label">
				{label}&nbsp;<span className="uplifters-site-builder-blocks-login-register-form__required">*</span>
			</span>
			<span className="uplifters-site-builder-blocks-login-register-form__input" style={focused ? { ...input, borderColor: inputFocusColor, outline: `2px solid ${inputFocusColor}`, outlineOffset: '2px' } : input}>
				{password ? '••••••••' : ''}
				{password && showPasswordToggle && (
					<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
						<path d={EYE} />
					</svg>
				)}
			</span>
		</p>
	);

	const loginForm = (
		<>
			{(!registration || layout !== 'tabs') && <h2 style={heading}>{__('Login', 'uplifters-site-builder-blocks')}</h2>}
			{field(__('Username or email address', 'uplifters-site-builder-blocks'), false, true)}
			{field(__('Password', 'uplifters-site-builder-blocks'), true)}
			<div className="uplifters-site-builder-blocks-login-register-form__submit">
				<span className="uplifters-site-builder-blocks-login-register-form__remember">
					<span className="uplifters-site-builder-blocks-login-register-form__checkbox" style={{ borderColor: inputBorderColor }} />
					{__('Remember me', 'uplifters-site-builder-blocks')}
				</span>
				<span className="uplifters-site-builder-blocks-login-register-form__button" style={button}>{__('Log in', 'uplifters-site-builder-blocks')}</span>
			</div>
			<p className="uplifters-site-builder-blocks-login-register-form__lost" style={{ color: linkColor }}>{__('Lost your password?', 'uplifters-site-builder-blocks')}</p>
		</>
	);

	const registerForm = (
		<>
			{layout !== 'tabs' && <h2 style={heading}>{__('Register', 'uplifters-site-builder-blocks')}</h2>}
			{store && !store.generateUsername && field(__('Username', 'uplifters-site-builder-blocks'))}
			{field(__('Email address', 'uplifters-site-builder-blocks'))}
			{store && !store.generatePassword
				? field(__('Password', 'uplifters-site-builder-blocks'), true)
				: <p className="uplifters-site-builder-blocks-login-register-form__text">{__('A link to set a new password will be sent to your email address.', 'uplifters-site-builder-blocks')}</p>}
			{store?.privacy && <p className="uplifters-site-builder-blocks-login-register-form__privacy">{store.privacy}</p>}
			<span className="uplifters-site-builder-blocks-login-register-form__button" style={button}>{__('Register', 'uplifters-site-builder-blocks')}</span>
		</>
	);

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Form', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'form'}
					onToggle={() => toggleSettingsPanel('form')}
				>
					<ToggleControl
						label={__('Show Password Toggle', 'uplifters-site-builder-blocks')}
						help={__('A button to show or hide what is typed in password fields.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showPasswordToggle)}
						onChange={(value) => setAttributes({ showPasswordToggle: Boolean(value) })}
					/>

					<SelectControl
						label={__('When Logged In', 'uplifters-site-builder-blocks')}
						value={loggedInView}
						options={[
							{ label: __('Say who is logged in', 'uplifters-site-builder-blocks'), value: 'greeting' },
							{ label: __('Show nothing', 'uplifters-site-builder-blocks'), value: 'hide' },
						]}
						onChange={(value) => setAttributes({ loggedInView: value })}
					/>

					<p className="uplifters-site-builder-blocks-login-register-form__panel-help">
						{store && !store.registration
							? __('Registration is off in WooCommerce → Settings → Accounts & Privacy, so only the login form shows.', 'uplifters-site-builder-blocks')
							: __('Registration follows WooCommerce → Settings → Accounts & Privacy.', 'uplifters-site-builder-blocks')}
					</p>
				</PanelBody>

				<PanelBody
					title={__('After Login', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'redirect'}
					onToggle={() => toggleSettingsPanel('redirect')}
				>
					<SelectControl
						label={__('Go To', 'uplifters-site-builder-blocks')}
						value={redirect}
						options={[
							{ label: __('My Account', 'uplifters-site-builder-blocks'), value: 'account' },
							{ label: __('Shop', 'uplifters-site-builder-blocks'), value: 'shop' },
							{ label: __('Custom URL', 'uplifters-site-builder-blocks'), value: 'custom' },
						]}
						onChange={(value) => setAttributes({ redirect: value })}
					/>

					{redirect === 'custom' && (
						<TextControl
							label={__('URL', 'uplifters-site-builder-blocks')}
							help={__('An address on this site. Others go to My Account.', 'uplifters-site-builder-blocks')}
							type="url"
							value={redirectUrl}
							onChange={(value) => setAttributes({ redirectUrl: value })}
						/>
					)}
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
							{ label: __('Side by side', 'uplifters-site-builder-blocks'), value: 'side' },
							{ label: __('Stacked', 'uplifters-site-builder-blocks'), value: 'stacked' },
							{ label: __('Tabs', 'uplifters-site-builder-blocks'), value: 'tabs' },
						]}
						onChange={(value) => setAttributes({ layout: value })}
					/>

					{rangeControl(__('Max Width (px)', 'uplifters-site-builder-blocks'), 'maxWidth', maxWidth, 960, 280, 1600)}
					{layout !== 'tabs' && registration && rangeControl(__('Gap Between Forms (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 32, 0, 120)}
				</PanelBody>

				<PanelBody
					title={__('Card', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'card'}
					onToggle={() => toggleStylesPanel('card')}
				>
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'cardBgColor', cardBgColor, '#ffffff')}
					{colorControl(__('Border', 'uplifters-site-builder-blocks'), 'cardBorderColor', cardBorderColor, '#e5e7eb')}
					{rangeControl(__('Border Width (px)', 'uplifters-site-builder-blocks'), 'cardBorderWidth', cardBorderWidth, 1, 0, 10)}
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'cardRadius', cardRadius, 12, 0, 60)}
					{rangeControl(__('Padding (px)', 'uplifters-site-builder-blocks'), 'cardPadding', cardPadding, 32, 0, 80)}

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
					title={__('Fields', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'fields'}
					onToggle={() => toggleStylesPanel('fields')}
				>
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'inputBgColor', inputBgColor, '#ffffff')}
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'inputTextColor', inputTextColor, '#111827')}
					{colorControl(__('Border', 'uplifters-site-builder-blocks'), 'inputBorderColor', inputBorderColor, '#d1d5db')}
					{colorControl(__('Focus', 'uplifters-site-builder-blocks'), 'inputFocusColor', inputFocusColor, '#111827')}
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'inputRadius', inputRadius, 8, 0, 30)}
				</PanelBody>

				<PanelBody
					title={__('Buttons and Links', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'buttons'}
					onToggle={() => toggleStylesPanel('buttons')}
				>
					{colorControl(__('Button', 'uplifters-site-builder-blocks'), 'buttonBgColor', buttonBgColor, '#111827')}
					{colorControl(__('Button Text', 'uplifters-site-builder-blocks'), 'buttonTextColor', buttonTextColor, '#ffffff')}
					{rangeControl(__('Button Corner Radius (px)', 'uplifters-site-builder-blocks'), 'buttonRadius', Math.min(buttonRadius, 60), 8, 0, 60)}
					{colorControl(__('Links', 'uplifters-site-builder-blocks'), 'linkColor', linkColor, '#111827')}
					{layout === 'tabs' && colorControl(__('Tab', 'uplifters-site-builder-blocks'), 'tabTextColor', tabTextColor, '#6b7280')}
					{layout === 'tabs' && colorControl(__('Chosen Tab', 'uplifters-site-builder-blocks'), 'tabActiveColor', tabActiveColor, '#111827')}
				</PanelBody>

				<PanelBody
					title={__('Typography', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'typography'}
					onToggle={() => toggleStylesPanel('typography')}
				>
					{colorControl(__('Heading', 'uplifters-site-builder-blocks'), 'headingColor', headingColor, '#111827')}
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'textColor', textColor, '#374151')}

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

			<div {...blockProps}>
				{oneCard ? (
					<div className="uplifters-site-builder-blocks-login-register-form__body" style={card}>
						{registration && layout === 'tabs' && (
							<div className="uplifters-site-builder-blocks-login-register-form__tabs" style={{ borderColor: cardBorderColor }}>
								{['login', 'register'].map((name) => (
									<button
										key={name}
										type="button"
										className="uplifters-site-builder-blocks-login-register-form__tab"
										aria-pressed={tab === name}
										onClick={() => setTab(name)}
										style={{
											color: tab === name ? tabActiveColor : tabTextColor,
											borderBottomColor: tab === name ? tabActiveColor : 'transparent',
											fontFamily: getFontFamilyCss(headingFontFamily),
										}}
									>
										{name === 'login' ? __('Login', 'uplifters-site-builder-blocks') : __('Register', 'uplifters-site-builder-blocks')}
									</button>
								))}
							</div>
						)}
						{registration && layout === 'tabs' && tab === 'register' ? registerForm : loginForm}
					</div>
				) : (
					<div className="uplifters-site-builder-blocks-login-register-form__columns" style={{ gap: `${gap}px`, gridTemplateColumns: sideBySide ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)' }}>
						<div style={card}>{loginForm}</div>
						<div style={card}>{registerForm}</div>
					</div>
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="login-register-form" /> : <Editor {...props} />;
}
