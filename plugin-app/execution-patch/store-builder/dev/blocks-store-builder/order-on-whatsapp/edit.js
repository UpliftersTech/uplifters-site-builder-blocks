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
	ExternalLink,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { __, sprintf } from '@wordpress/i18n';
import {
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import { fetchContactChannels, cleanNumber, CHANNEL_ICONS, EXAMPLE_NUMBER } from '../../../../site-builder/dev/api-requests/content-queries/contact-channels';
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

// Same padding render.php gives each size.
const PADDING = {
	small: '8px 14px',
	medium: '12px 20px',
	large: '15px 26px',
};

const GREEN = '#25D366';

// WhatsApp's glyph, as ContactChannels::ICONS prints it.
const WHATSAPP_ICON = CHANNEL_ICONS.whatsapp;

function Editor({ attributes, setAttributes, context }) {
	const device = useGlobalResponsiveDevice();

	const {
		numberSource = 'site',
		number = '',
		message = '',
		buttonText = '',
		showIcon = true,
		iconPosition = 'before',
		buttonSize = 'medium',
		colorScheme = 'whatsapp',
	} = attributes;

	const width = getResponsiveValue(attributes, 'width', device, 'auto');
	const alignment = getResponsiveValue(attributes, 'alignment', device, 'left');
	const custom = colorScheme === 'custom';
	const bgColor = custom ? getResponsiveValue(attributes, 'bgColor', device, GREEN) : GREEN;
	const textColor = custom ? getResponsiveValue(attributes, 'textColor', device, '#ffffff') : '#ffffff';
	const hoverBgColor = getResponsiveValue(attributes, 'hoverBgColor', device, '#1ebe5b');
	const radius = Number(getResponsiveValue(attributes, 'radius', device, 8));
	const fontFamily = getResponsiveValue(attributes, 'fontFamily', device, 'inherit');
	const fontSize = Number(getResponsiveValue(attributes, 'fontSize', device, 16)) || 16;
	const fontWeight = String(getResponsiveValue(attributes, 'fontWeight', device, '600'));

	const [store, setStore] = useState(null);
	const [openSettingsPanel, setOpenSettingsPanel] = useState(null);
	const [openStylesPanel, setOpenStylesPanel] = useState(null);

	useEffect(() => {
		let active = true;

		fetchContactChannels()
			.then((data) => active && setStore(data))
			.catch(() => active && setStore({ channels: {}, messages: {}, settingsUrl: '' }));

		return () => {
			active = false;
		};
	}, []);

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
			{ name: __('WhatsApp Green', 'uplifters-site-builder-blocks'), color: GREEN },
			{ name: __('Dark Green', 'uplifters-site-builder-blocks'), color: '#128C7E' },
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Transparent', 'uplifters-site-builder-blocks'), color: 'rgba(0,0,0,0)' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-order-on-whatsapp',
			'uplifters-site-builder-blocks-order-on-whatsapp--editor',
			`uplifters-site-builder-blocks-order-on-whatsapp--device-${device}`,
		].join(' '),
		style: { display: 'flex', flexDirection: 'column', alignItems: JUSTIFY[alignment] },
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
				const nextNumber = Number(next);

				setResponsiveValue(
					attributes,
					setAttributes,
					attributeName,
					device,
					Number.isFinite(nextNumber) ? nextNumber : fallback
				);
			}}
			min={min}
			max={max}
			step={1}
		/>
	);

	const outsideProduct = context?.postType && context.postType !== 'product';
	const ownNumber = cleanNumber(number);
	const missingNumber = numberSource === 'custom' ? ownNumber === '' : store && !store.channels?.whatsapp;
	const text = buttonText.trim() || __('Order on WhatsApp', 'uplifters-site-builder-blocks');

	const icon = showIcon && (
		<svg viewBox="0 0 24 24" style={{ display: 'block', flex: 'none', width: '1.25em', height: '1.25em', fill: 'currentColor' }}>
			<path d={WHATSAPP_ICON} />
		</svg>
	);

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Number and Message', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'numberMessage'}
					onToggle={() => toggleSettingsPanel('numberMessage')}
				>
					<SelectControl
						label={__('Number', 'uplifters-site-builder-blocks')}
						value={numberSource}
						options={[
							{ label: __('The site\'s WhatsApp number', 'uplifters-site-builder-blocks'), value: 'site' },
							{ label: __('A number for this block', 'uplifters-site-builder-blocks'), value: 'custom' },
						]}
						onChange={(value) => setAttributes({ numberSource: value })}
						help={
							numberSource === 'site' && store?.settingsUrl ? (
								<ExternalLink href={store.settingsUrl}>{__('Set the site\'s contact channels', 'uplifters-site-builder-blocks')}</ExternalLink>
							) : undefined
						}
					/>

					{numberSource === 'custom' && (
						<TextControl
							label={__('WhatsApp Number', 'uplifters-site-builder-blocks')}
							value={number}
							placeholder={EXAMPLE_NUMBER}
							help={
								number && !ownNumber
									? sprintf(
										/* translators: %s: an example phone number in international format. */
										__('This is not an international number yet: start with a + and the country code, for example %s.', 'uplifters-site-builder-blocks'),
										EXAMPLE_NUMBER
									)
									: __('In international format: a + and the country code first. Spaces and dashes are fine.', 'uplifters-site-builder-blocks')
							}
							onChange={(value) => setAttributes({ number: value })}
						/>
					)}

					<TextareaControl
						label={__('Message', 'uplifters-site-builder-blocks')}
						value={message}
						placeholder={store?.messages?.order || ''}
						help={__('Empty for the store\'s order message. {product}, {options}, {quantity}, {price}, {sku}, {url} and {site} become the product\'s values, following the options and quantity chosen in Buy Box. A line whose values are all empty is left out.', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ message: value })}
						rows={6}
					/>
				</PanelBody>

				<PanelBody
					title={__('Button', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'button'}
					onToggle={() => toggleSettingsPanel('button')}
				>
					<TextControl
						label={__('Text', 'uplifters-site-builder-blocks')}
						value={buttonText}
						placeholder={__('Order on WhatsApp', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ buttonText: value })}
					/>

					<ToggleControl
						label={__('Show Icon', 'uplifters-site-builder-blocks')}
						checked={Boolean(showIcon)}
						onChange={(value) => setAttributes({ showIcon: Boolean(value) })}
					/>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Button', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'button'}
					onToggle={() => toggleStylesPanel('button')}
				>
					<SelectControl
						label={__('Size', 'uplifters-site-builder-blocks')}
						value={buttonSize}
						options={[
							{ label: __('Small', 'uplifters-site-builder-blocks'), value: 'small' },
							{ label: __('Medium', 'uplifters-site-builder-blocks'), value: 'medium' },
							{ label: __('Large', 'uplifters-site-builder-blocks'), value: 'large' },
						]}
						onChange={(value) => setAttributes({ buttonSize: value })}
					/>

					<SelectControl
						label={__('Width', 'uplifters-site-builder-blocks')}
						value={width}
						options={[
							{ label: __('Fit the text', 'uplifters-site-builder-blocks'), value: 'auto' },
							{ label: __('Full width', 'uplifters-site-builder-blocks'), value: 'full' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'width', device, value)}
					/>

					{width !== 'full' && (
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
					)}

					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'radius', radius, 8, 0, 999)}

					{showIcon && (
						<SelectControl
							label={__('Icon Position', 'uplifters-site-builder-blocks')}
							value={iconPosition}
							options={[
								{ label: __('Before the text', 'uplifters-site-builder-blocks'), value: 'before' },
								{ label: __('After the text', 'uplifters-site-builder-blocks'), value: 'after' },
							]}
							onChange={(value) => setAttributes({ iconPosition: value })}
						/>
					)}
				</PanelBody>

				<PanelBody
					title={__('Colors', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'colors'}
					onToggle={() => toggleStylesPanel('colors')}
				>
					<SelectControl
						label={__('Colors', 'uplifters-site-builder-blocks')}
						value={colorScheme}
						options={[
							{ label: __('WhatsApp green', 'uplifters-site-builder-blocks'), value: 'whatsapp' },
							{ label: __('Custom', 'uplifters-site-builder-blocks'), value: 'custom' },
						]}
						onChange={(value) => setAttributes({ colorScheme: value })}
					/>

					{custom && (
						<>
							{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'bgColor', bgColor, GREEN)}
							{colorControl(__('Background on Hover', 'uplifters-site-builder-blocks'), 'hoverBgColor', hoverBgColor, '#1ebe5b')}
							{colorControl(__('Text and Icon', 'uplifters-site-builder-blocks'), 'textColor', textColor, '#ffffff')}
						</>
					)}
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

					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'fontSize', fontSize, 16, 10, 30)}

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
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				{ missingNumber && (
					<Notice
						status="warning"
						isDismissible={ false }
						className="uplifters-site-builder-blocks-order-on-whatsapp__notice"
					>
						{ numberSource === 'custom'
							? __(
									'Shown once this block has a WhatsApp number in international format.',
									'uplifters-site-builder-blocks'
								)
							: __(
									"Shown once the site has a WhatsApp number: the plugin's dashboard, Apps → Site & Store Builder → Contact channels.",
									'uplifters-site-builder-blocks'
								) }
						{ numberSource === 'site' && store?.settingsUrl && (
							<>
								{' '}
								<ExternalLink href={store.settingsUrl}>{__('Open the setting', 'uplifters-site-builder-blocks')}</ExternalLink>
							</>
						)}
					</Notice>
				)}

				{outsideProduct && (
					<p className="uplifters-site-builder-blocks-order-on-whatsapp__notice">
						{__('Shown on product pages and inside products only.', 'uplifters-site-builder-blocks')}
					</p>
				)}

				<span
					className="uplifters-site-builder-blocks-order-on-whatsapp__button"
					aria-hidden="true"
					style={{
						display: 'inline-flex',
						alignItems: 'center',
						justifyContent: 'center',
						gap: '.5em',
						boxSizing: 'border-box',
						width: width === 'full' ? '100%' : 'auto',
						padding: PADDING[buttonSize] || PADDING.medium,
						backgroundColor: bgColor,
						color: textColor,
						borderRadius: `${radius}px`,
						fontFamily: getFontFamilyCss(fontFamily),
						fontSize: `${fontSize}px`,
						fontWeight,
						lineHeight: 1.2,
					}}
				>
					{iconPosition === 'before' && icon}
					<span>{text}</span>
					{iconPosition === 'after' && icon}
				</span>
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="order-on-whatsapp" /> : <Editor {...props} />;
}
