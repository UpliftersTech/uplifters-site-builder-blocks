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

const JUSTIFY = {
	left: 'flex-start',
	center: 'center',
	right: 'flex-end',
};

// Same path data ProductCard::WISHLIST_ICON and WISHLIST_ICON_FILL print.
const WISHLIST_ICON = 'm8 2.748-.717-.737C5.6.281 2.514.878 1.4 3.053c-.523 1.023-.641 2.5.314 4.385.92 1.815 2.834 3.989 6.286 6.357 3.452-2.368 5.365-4.542 6.286-6.357.955-1.886.838-3.362.314-4.385C13.486.878 10.4.28 8.717 2.01zM8 15C-7.333 4.868 3.279-3.04 7.824 1.143q.09.083.176.171a3 3 0 0 1 .176-.17C12.72-3.042 23.333 4.867 8 15';
const WISHLIST_ICON_FILL = 'M8 1.314C12.438-3.248 23.534 4.735 8 15-7.534 4.736 3.562-3.248 8 1.314';

function Editor({ attributes, setAttributes, context }) {
	const device = useGlobalResponsiveDevice();

	const {
		buttonStyle = 'icon-text',
		addText = '',
		savedText = '',
		showConfirmation = true,
	} = attributes;

	const alignment = getResponsiveValue(attributes, 'alignment', device, 'left');
	const iconSize = Number(getResponsiveValue(attributes, 'iconSize', device, 20)) || 20;
	const iconColor = getResponsiveValue(attributes, 'iconColor', device, '#111827');
	const savedColor = getResponsiveValue(attributes, 'savedColor', device, '#dc2626');
	const textColor = getResponsiveValue(attributes, 'textColor', device, '#111827');
	const bgColor = getResponsiveValue(attributes, 'bgColor', device, 'rgba(0,0,0,0)');
	const borderColor = getResponsiveValue(attributes, 'borderColor', device, '#d1d5db');
	const radius = Number(getResponsiveValue(attributes, 'radius', device, 999));
	const fontFamily = getResponsiveValue(attributes, 'fontFamily', device, 'inherit');
	const fontSize = Number(getResponsiveValue(attributes, 'fontSize', device, 15)) || 15;
	const fontWeight = String(getResponsiveValue(attributes, 'fontWeight', device, '600'));

	const [saved, setSaved] = useState(false);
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
			{ name: __('Gray 300', 'uplifters-site-builder-blocks'), color: '#d1d5db' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Red 600', 'uplifters-site-builder-blocks'), color: '#dc2626' },
			{ name: __('Pink 500', 'uplifters-site-builder-blocks'), color: '#ec4899' },
			{ name: __('Transparent', 'uplifters-site-builder-blocks'), color: 'rgba(0,0,0,0)' },
		],
		[]
	);

	const withText = buttonStyle === 'icon-text';

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-wishlist-button',
			'uplifters-site-builder-blocks-wishlist-button--editor',
			`uplifters-site-builder-blocks-wishlist-button--device-${device}`,
			`is-${buttonStyle}`,
		].join(' '),
		style: { alignItems: JUSTIFY[alignment], textAlign: alignment, color: textColor },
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

	const outsideProduct = context?.postType && context.postType !== 'product';

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Button', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'button'}
					onToggle={() => toggleSettingsPanel('button')}
				>
					{withText && (
						<>
							<TextControl
								label={__('Text', 'uplifters-site-builder-blocks')}
								value={addText}
								placeholder={__('Add to wishlist', 'uplifters-site-builder-blocks')}
								onChange={(value) => setAttributes({ addText: value })}
							/>

							<TextControl
								label={__('Text Once Saved', 'uplifters-site-builder-blocks')}
								value={savedText}
								placeholder={__('Saved to wishlist', 'uplifters-site-builder-blocks')}
								onChange={(value) => setAttributes({ savedText: value })}
							/>
						</>
					)}

					<ToggleControl
						label={__('Show Confirmation', 'uplifters-site-builder-blocks')}
						help={__('"Saved to your wishlist." under the button, with a link to the wishlist page once there is one.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showConfirmation)}
						onChange={(value) => setAttributes({ showConfirmation: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Preview Saved', 'uplifters-site-builder-blocks')}
						help={__('Editor only.', 'uplifters-site-builder-blocks')}
						checked={saved}
						onChange={(value) => setSaved(Boolean(value))}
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
						label={__('Style', 'uplifters-site-builder-blocks')}
						value={buttonStyle}
						options={[
							{ label: __('Heart only', 'uplifters-site-builder-blocks'), value: 'icon' },
							{ label: __('Heart and text', 'uplifters-site-builder-blocks'), value: 'icon-text' },
						]}
						onChange={(value) => setAttributes({ buttonStyle: value })}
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

					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'bgColor', bgColor, 'rgba(0,0,0,0)')}
					{colorControl(__('Border', 'uplifters-site-builder-blocks'), 'borderColor', borderColor, '#d1d5db')}
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'radius', radius, 999, 0, 999)}
				</PanelBody>

				<PanelBody
					title={__('Heart', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'heart'}
					onToggle={() => toggleStylesPanel('heart')}
				>
					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'iconSize', iconSize, 20, 12, 48)}
					{colorControl(__('Color', 'uplifters-site-builder-blocks'), 'iconColor', iconColor, '#111827')}
					{colorControl(__('Color Once Saved', 'uplifters-site-builder-blocks'), 'savedColor', savedColor, '#dc2626')}
				</PanelBody>

				{withText && (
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

						{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'fontSize', fontSize, 15, 10, 30)}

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
					</PanelBody>
				)}
			</InspectorControls>

			<div {...blockProps}>
				{outsideProduct && (
					<p className="uplifters-site-builder-blocks-wishlist-button__notice">
						{__('Shown on product pages and inside products only.', 'uplifters-site-builder-blocks')}
					</p>
				)}

				<span
					className="uplifters-site-builder-blocks-wishlist-button__toggle"
					aria-hidden="true"
					style={{
						...(withText ? { padding: '10px 18px' } : { width: '44px', height: '44px', padding: 0 }),
						backgroundColor: bgColor,
						borderColor: saved ? savedColor : borderColor,
						borderRadius: `${radius}px`,
						color: saved ? savedColor : iconColor,
						fontFamily: getFontFamilyCss(fontFamily),
						fontSize: `${fontSize}px`,
						fontWeight,
					}}
				>
					<svg viewBox="0 0 16 16" style={{ width: `${iconSize}px`, height: `${iconSize}px` }}>
						<path fillRule="evenodd" d={saved ? WISHLIST_ICON_FILL : WISHLIST_ICON} />
					</svg>

					{withText && (
						<span style={{ color: textColor }}>
							{saved
								? savedText || __('Saved to wishlist', 'uplifters-site-builder-blocks')
								: addText || __('Add to wishlist', 'uplifters-site-builder-blocks')}
						</span>
					)}
				</span>

				{showConfirmation && saved && (
					<p className="uplifters-site-builder-blocks-wishlist-button__confirm">
						{__('Saved to your wishlist.', 'uplifters-site-builder-blocks')} <u>{__('View wishlist', 'uplifters-site-builder-blocks')}</u>
					</p>
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="wishlist-button" /> : <Editor {...props} />;
}
