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

const SHADOWS = {
	none: '0 0 0 1px rgba(17,24,39,.1)',
	soft: '0 4px 14px rgba(17,24,39,.08)',
	strong: '0 10px 30px rgba(17,24,39,.16)',
};

const SEARCH = 'M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0';

// Editor-only sample results; the site shows the store's products.
const SAMPLE = [
	{ name: __('Linen Shirt', 'uplifters-site-builder-blocks'), price: '$48.00', regular: '' },
	{ name: __('Linen Trousers', 'uplifters-site-builder-blocks'), price: '$56.00', regular: '$70.00' },
	{ name: __('Linen Scarf', 'uplifters-site-builder-blocks'), price: '$22.00', regular: '' },
];

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		mode = 'inline',
		placeholder = '',
		minChars = 2,
		maxResults = 6,
		searchTitle = true,
		searchDescription = true,
		searchTag = true,
		searchGeneral = true,
		searchCategory = true,
		showThumbnail = true,
		showPrice = true,
		buttonStyle = 'icon',
		resultsShadow = 'soft',
	} = attributes;

	const fieldWidth = Number(getResponsiveValue(attributes, 'fieldWidth', device, 360));
	const fieldHeight = Number(getResponsiveValue(attributes, 'fieldHeight', device, 44));
	const fieldRadius = Number(getResponsiveValue(attributes, 'fieldRadius', device, 999));
	const fieldBgColor = getResponsiveValue(attributes, 'fieldBgColor', device, '#ffffff');
	const fieldBorderColor = getResponsiveValue(attributes, 'fieldBorderColor', device, '#d1d5db');
	const fieldTextColor = getResponsiveValue(attributes, 'fieldTextColor', device, '#111827');
	const buttonBgColor = getResponsiveValue(attributes, 'buttonBgColor', device, '#111827');
	const buttonTextColor = getResponsiveValue(attributes, 'buttonTextColor', device, '#ffffff');
	const iconSize = Number(getResponsiveValue(attributes, 'iconSize', device, 22));
	const iconColor = getResponsiveValue(attributes, 'iconColor', device, '#111827');
	const resultsWidth = Number(getResponsiveValue(attributes, 'resultsWidth', device, 420));
	const resultsBgColor = getResponsiveValue(attributes, 'resultsBgColor', device, '#ffffff');
	const resultsTextColor = getResponsiveValue(attributes, 'resultsTextColor', device, '#111827');
	const resultsPriceColor = getResponsiveValue(attributes, 'resultsPriceColor', device, '#4b5563');
	const resultsHoverColor = getResponsiveValue(attributes, 'resultsHoverColor', device, '#f3f4f6');
	const fontFamily = getResponsiveValue(attributes, 'fontFamily', device, 'inherit');
	const fontSize = Number(getResponsiveValue(attributes, 'fontSize', device, 15)) || 15;

	const [showForm, setShowForm] = useState(false);
	const [showResults, setShowResults] = useState(false);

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
			{ name: __('Gray 100', 'uplifters-site-builder-blocks'), color: '#f3f4f6' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
		],
		[]
	);

	const radius = Math.min(fieldRadius, Math.floor(fieldHeight / 2));
	const formShown = mode === 'inline' || showForm;

	const blockProps = useBlockProps({
		className: ['uplifters-site-builder-blocks-product-search', 'uplifters-site-builder-blocks-product-search--editor', `is-mode-${mode}`].join(' '),
		style: { fontFamily: getFontFamilyCss(fontFamily), fontSize: `${fontSize}px` },
	});

	const colorControl = (text, attributeName, value, fallback) => (
		<BaseControl>
			<BaseControl.VisualLabel>{text}</BaseControl.VisualLabel>
			<ColorPalette
				aria-label={text}
				colors={palette}
				value={value}
				onChange={(next) => setResponsiveValue(attributes, setAttributes, attributeName, device, next || fallback)}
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

				setResponsiveValue(attributes, setAttributes, attributeName, device, Number.isFinite(number) ? number : fallback);
			}}
			min={min}
			max={max}
			step={1}
		/>
	);

	const searchIcon = (size) => (
		<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false" style={{ width: size, height: size }}>
			<path d={SEARCH} />
		</svg>
	);

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Search', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'search'}
					onToggle={() => toggleSettingsPanel('search')}
				>
					<SelectControl
						label={__('Mode', 'uplifters-site-builder-blocks')}
						value={mode}
						options={[
							{ label: __('Inline', 'uplifters-site-builder-blocks'), value: 'inline' },
							{ label: __('Icon + overlay', 'uplifters-site-builder-blocks'), value: 'icon-overlay' },
							{ label: __('Icon + expand', 'uplifters-site-builder-blocks'), value: 'icon-expand' },
						]}
						help={__('Without JavaScript the icon modes show the search box itself.', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ mode: value })}
					/>

					<TextControl
						label={__('Placeholder', 'uplifters-site-builder-blocks')}
						value={placeholder}
						placeholder={__('Search products…', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ placeholder: value })}
					/>

					<RangeControl
						label={__('Minimum Characters', 'uplifters-site-builder-blocks')}
						value={Number(minChars)}
						onChange={(value) => setAttributes({ minChars: Number(value) || 2 })}
						min={1}
						max={5}
						step={1}
					/>

					<RangeControl
						label={__('Max Results', 'uplifters-site-builder-blocks')}
						value={Number(maxResults)}
						onChange={(value) => setAttributes({ maxResults: Number(value) || 6 })}
						min={1}
						max={12}
						step={1}
					/>

					<ToggleControl
						label={__('Show Thumbnail', 'uplifters-site-builder-blocks')}
						checked={Boolean(showThumbnail)}
						onChange={(value) => setAttributes({ showThumbnail: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Show Price', 'uplifters-site-builder-blocks')}
						checked={Boolean(showPrice)}
						onChange={(value) => setAttributes({ showPrice: Boolean(value) })}
					/>

					{mode !== 'inline' && (
						<ToggleControl
							label={__('Preview: Search Box', 'uplifters-site-builder-blocks')}
							help={__('Not saved: shows the box the icon opens.', 'uplifters-site-builder-blocks')}
							checked={showForm}
							onChange={(value) => setShowForm(Boolean(value))}
						/>
					)}

					<ToggleControl
						label={__('Preview: Results', 'uplifters-site-builder-blocks')}
						help={__('Not saved: shows sample results to style them.', 'uplifters-site-builder-blocks')}
						checked={showResults}
						onChange={(value) => setShowResults(Boolean(value))}
					/>
				</PanelBody>

				<PanelBody
					title={__('Search In', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'searchIn'}
					onToggle={() => toggleSettingsPanel('searchIn')}
				>
					<ToggleControl
						label={__('Title', 'uplifters-site-builder-blocks')}
						help={__('The product name and SKU.', 'uplifters-site-builder-blocks')}
						checked={Boolean(searchTitle)}
						onChange={(value) => setAttributes({ searchTitle: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Product Description', 'uplifters-site-builder-blocks')}
						checked={Boolean(searchDescription)}
						onChange={(value) => setAttributes({ searchDescription: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Tag', 'uplifters-site-builder-blocks')}
						checked={Boolean(searchTag)}
						onChange={(value) => setAttributes({ searchTag: Boolean(value) })}
					/>

					<ToggleControl
						label={__('General Text', 'uplifters-site-builder-blocks')}
						help={__('The product short description.', 'uplifters-site-builder-blocks')}
						checked={Boolean(searchGeneral)}
						onChange={(value) => setAttributes({ searchGeneral: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Product Category', 'uplifters-site-builder-blocks')}
						help={__('With everything off, the search reads the title.', 'uplifters-site-builder-blocks')}
						checked={Boolean(searchCategory)}
						onChange={(value) => setAttributes({ searchCategory: Boolean(value) })}
					/>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Field', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'field'}
					onToggle={() => toggleStylesPanel('field')}
				>
					{rangeControl(__('Width (px)', 'uplifters-site-builder-blocks'), 'fieldWidth', fieldWidth, 360, 160, 1200)}
					{rangeControl(__('Height (px)', 'uplifters-site-builder-blocks'), 'fieldHeight', fieldHeight, 44, 32, 72)}
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'fieldRadius', Math.min(fieldRadius, 40), 999, 0, 40)}
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'fieldBgColor', fieldBgColor, '#ffffff')}
					{colorControl(__('Border', 'uplifters-site-builder-blocks'), 'fieldBorderColor', fieldBorderColor, '#d1d5db')}
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'fieldTextColor', fieldTextColor, '#111827')}
				</PanelBody>

				<PanelBody
					title={__('Button', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'button'}
					onToggle={() => toggleStylesPanel('button')}
				>
					<SelectControl
						label={__('Search Button', 'uplifters-site-builder-blocks')}
						value={buttonStyle}
						options={[
							{ label: __('Icon', 'uplifters-site-builder-blocks'), value: 'icon' },
							{ label: __('Text', 'uplifters-site-builder-blocks'), value: 'text' },
							{ label: __('None', 'uplifters-site-builder-blocks'), value: 'none' },
						]}
						onChange={(value) => setAttributes({ buttonStyle: value })}
					/>

					{buttonStyle !== 'none' && colorControl(__('Background', 'uplifters-site-builder-blocks'), 'buttonBgColor', buttonBgColor, '#111827')}
					{buttonStyle !== 'none' && colorControl(__('Text and Icon', 'uplifters-site-builder-blocks'), 'buttonTextColor', buttonTextColor, '#ffffff')}
					{mode !== 'inline' && rangeControl(__('Header Icon Size (px)', 'uplifters-site-builder-blocks'), 'iconSize', iconSize, 22, 12, 48)}
					{mode !== 'inline' && colorControl(__('Header Icon', 'uplifters-site-builder-blocks'), 'iconColor', iconColor, '#111827')}
				</PanelBody>

				<PanelBody
					title={__('Results', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'results'}
					onToggle={() => toggleStylesPanel('results')}
				>
					{rangeControl(__('Width (px)', 'uplifters-site-builder-blocks'), 'resultsWidth', resultsWidth, 420, 220, 900)}

					<SelectControl
						label={__('Shadow', 'uplifters-site-builder-blocks')}
						value={resultsShadow}
						options={[
							{ label: __('None', 'uplifters-site-builder-blocks'), value: 'none' },
							{ label: __('Soft', 'uplifters-site-builder-blocks'), value: 'soft' },
							{ label: __('Strong', 'uplifters-site-builder-blocks'), value: 'strong' },
						]}
						onChange={(value) => setAttributes({ resultsShadow: value })}
					/>

					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'resultsBgColor', resultsBgColor, '#ffffff')}
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'resultsTextColor', resultsTextColor, '#111827')}
					{showPrice && colorControl(__('Price', 'uplifters-site-builder-blocks'), 'resultsPriceColor', resultsPriceColor, '#4b5563')}
					{colorControl(__('Highlighted Result', 'uplifters-site-builder-blocks'), 'resultsHoverColor', resultsHoverColor, '#f3f4f6')}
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

					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'fontSize', fontSize, 15, 10, 30)}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				{mode !== 'inline' && (
					<span className="uplifters-site-builder-blocks-product-search__toggle" style={{ color: iconColor }}>
						{searchIcon(`${iconSize}px`)}
					</span>
				)}

				{formShown && (
					<div className="uplifters-site-builder-blocks-product-search__form" style={{ width: `${fieldWidth}px` }}>
						<span
							className="uplifters-site-builder-blocks-product-search__input"
							style={{
								height: `${fieldHeight}px`,
								backgroundColor: fieldBgColor,
								borderColor: fieldBorderColor,
								color: fieldTextColor,
								borderRadius: buttonStyle === 'none' ? `${radius}px` : `${radius}px 0 0 ${radius}px`,
							}}
						>
							<span style={{ opacity: 0.6 }}>{placeholder || __('Search products…', 'uplifters-site-builder-blocks')}</span>
						</span>
						{buttonStyle !== 'none' && (
							<span
								className="uplifters-site-builder-blocks-product-search__submit"
								style={{ height: `${fieldHeight}px`, backgroundColor: buttonBgColor, color: buttonTextColor, borderRadius: `0 ${radius}px ${radius}px 0` }}
							>
								{buttonStyle === 'icon' ? searchIcon('18px') : __('Search', 'uplifters-site-builder-blocks')}
							</span>
						)}

						{showResults && (
							<div className="uplifters-site-builder-blocks-product-search__results" style={{ width: `${resultsWidth}px`, backgroundColor: resultsBgColor, color: resultsTextColor, boxShadow: SHADOWS[resultsShadow] }}>
								<ul className="uplifters-site-builder-blocks-product-search__list">
									{SAMPLE.slice(0, Number(maxResults) || 6).map((item, index) => (
										<li key={item.name} className="uplifters-site-builder-blocks-product-search__option" style={index === 0 ? { backgroundColor: resultsHoverColor } : undefined}>
											<span className="uplifters-site-builder-blocks-product-search__option-row">
												{showThumbnail && <span className="uplifters-site-builder-blocks-product-search__thumb" />}
												<span>
													<span className="uplifters-site-builder-blocks-product-search__option-name">
														<mark>{__('Linen', 'uplifters-site-builder-blocks')}</mark>
														{item.name.replace(__('Linen', 'uplifters-site-builder-blocks'), '')}
													</span>
													{showPrice && (
														<span className="uplifters-site-builder-blocks-product-search__option-price" style={{ color: resultsPriceColor }}>
															{item.regular && <del>{item.regular}</del>}
															{item.price}
														</span>
													)}
												</span>
											</span>
										</li>
									))}
								</ul>
								<span className="uplifters-site-builder-blocks-product-search__all">{__('View all results', 'uplifters-site-builder-blocks')}</span>
							</div>
						)}
					</div>
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="product-search" /> : <Editor {...props} />;
}
