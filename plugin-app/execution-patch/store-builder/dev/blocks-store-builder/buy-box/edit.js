import './editor.scss';
import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import {
	InspectorControls,
	useBlockProps,
} from '@wordpress/block-editor';

import {
	PanelBody,
	RangeControl,
	BaseControl,
	SelectControl,
	TextControl,
	ToggleControl,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { __ } from '@wordpress/i18n';
import {
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import { fetchBuyBox } from '../../api-requests';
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

// Same values render.php sets: direction, alignment, whether the button grows.
const LAYOUTS = {
	inline: ['row', 'center', '0'],
	stacked: ['column', 'flex-start', '0'],
	full: ['row', 'stretch', '1'],
};

const WEIGHTS = [
	{ label: __('Regular', 'uplifters-site-builder-blocks'), value: '400' },
	{ label: __('Medium', 'uplifters-site-builder-blocks'), value: '500' },
	{ label: __('Semi Bold', 'uplifters-site-builder-blocks'), value: '600' },
	{ label: __('Bold', 'uplifters-site-builder-blocks'), value: '700' },
	{ label: __('Extra Bold', 'uplifters-site-builder-blocks'), value: '800' },
];

// What the preview shows where no product is in context (the Single Product
// template).
const SAMPLE = {
	type: 'variable',
	notice: '',
	buttonText: __('Add to cart', 'uplifters-site-builder-blocks'),
	stockText: '',
	inStock: true,
	purchasable: true,
	soldIndividually: false,
	min: 1,
	children: [],
	attributes: [
		{
			field: 'attribute_pa_color',
			label: __('Color', 'uplifters-site-builder-blocks'),
			type: 'color',
			options: [
				{ value: 'navy', label: __('Navy', 'uplifters-site-builder-blocks'), color: '#1e3a8a', image: '' },
				{ value: 'sand', label: __('Sand', 'uplifters-site-builder-blocks'), color: '#d6c4a1', image: '' },
				{ value: 'olive', label: __('Olive', 'uplifters-site-builder-blocks'), color: '#556b2f', image: '' },
			],
		},
		{
			field: 'attribute_pa_size',
			label: __('Size', 'uplifters-site-builder-blocks'),
			type: 'label',
			options: ['S', 'M', 'L', 'XL'].map((size) => ({ value: size, label: size, color: '', image: '' })),
		},
	],
};

const MINUS = 'M4 8a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7A.5.5 0 0 1 4 8';
const PLUS = 'M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4';

const Stepper = ({ value }) => (
	<div className="uplifters-site-builder-blocks-buy-box__quantity">
		<button type="button" className="uplifters-site-builder-blocks-buy-box__step is-minus" tabIndex={-1}>
			<svg viewBox="0 0 16 16" aria-hidden="true"><path d={MINUS} /></svg>
		</button>
		<input type="number" className="uplifters-site-builder-blocks-buy-box__qty" value={value} readOnly tabIndex={-1} />
		<button type="button" className="uplifters-site-builder-blocks-buy-box__step is-plus" tabIndex={-1}>
			<svg viewBox="0 0 16 16" aria-hidden="true"><path d={PLUS} /></svg>
		</button>
	</div>
);

function Editor({ attributes, setAttributes, context }) {
	const device = useGlobalResponsiveDevice();

	const {
		selectorStyle = 'swatches',
		showQuantity = true,
		buttonText = '',
		showStock = true,
		buttonSize = 'medium',
		stepperStyle = 'boxed',
		swatchShape = 'circle',
	} = attributes;

	const productId = Number(context?.postId) || 0;
	const isProductContext =
		productId > 0 && (!context?.postType || context.postType === 'product');

	const layout = String(getResponsiveValue(attributes, 'layout', device, 'inline'));
	const buttonBgColor = getResponsiveValue(attributes, 'buttonBgColor', device, '#111827');
	const buttonTextColor = getResponsiveValue(attributes, 'buttonTextColor', device, '#ffffff');
	const buttonHoverBgColor = getResponsiveValue(attributes, 'buttonHoverBgColor', device, '#374151');
	const buttonHoverTextColor = getResponsiveValue(attributes, 'buttonHoverTextColor', device, '#ffffff');
	const buttonRadius = Number(getResponsiveValue(attributes, 'buttonRadius', device, 8));
	const stepperBorderColor = getResponsiveValue(attributes, 'stepperBorderColor', device, '#d1d5db');
	const labelFontFamily = getResponsiveValue(attributes, 'labelFontFamily', device, 'inherit');
	const labelFontSize = Number(getResponsiveValue(attributes, 'labelFontSize', device, 14)) || 14;
	const labelFontWeight = String(getResponsiveValue(attributes, 'labelFontWeight', device, '600'));
	const labelColor = getResponsiveValue(attributes, 'labelColor', device, '#111827');
	const swatchSize = Number(getResponsiveValue(attributes, 'swatchSize', device, 32)) || 32;
	const swatchGap = Number(getResponsiveValue(attributes, 'swatchGap', device, 8));
	const selectedBorderColor = getResponsiveValue(attributes, 'selectedBorderColor', device, '#111827');
	const swatchLabelFontSize = Number(getResponsiveValue(attributes, 'swatchLabelFontSize', device, 14)) || 14;
	const swatchLabelFontWeight = String(getResponsiveValue(attributes, 'swatchLabelFontWeight', device, '500'));

	const [data, setData] = useState(null);
	const [loading, setLoading] = useState(isProductContext);
	const [chosen, setChosen] = useState({});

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

		if (!isProductContext) {
			setData(null);
			setLoading(false);

			return undefined;
		}

		setLoading(true);

		fetchBuyBox({ productId })
			.then((next) => {
				if (alive) {
					setData(next);
				}
			})
			.catch(() => {
				if (alive) {
					setData(null);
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
	}, [productId, isProductContext]);

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 700', 'uplifters-site-builder-blocks'), color: '#374151' },
			{ name: __('Gray 300', 'uplifters-site-builder-blocks'), color: '#d1d5db' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
			{ name: __('Green 600', 'uplifters-site-builder-blocks'), color: '#16a34a' },
			{ name: __('Red 600', 'uplifters-site-builder-blocks'), color: '#dc2626' },
		],
		[]
	);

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

	const weightControl = (label, attributeName, value) => (
		<SelectControl
			label={label}
			value={value}
			options={WEIGHTS}
			onChange={(next) => setResponsiveValue(attributes, setAttributes, attributeName, device, next)}
		/>
	);

	const shown = isProductContext ? data : SAMPLE;
	const [direction, align, grow] = LAYOUTS[layout] || LAYOUTS.inline;

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-buy-box',
			'uplifters-site-builder-blocks-buy-box--editor',
			`uplifters-site-builder-blocks-buy-box--device-${device}`,
			`is-type-${shown?.type || 'simple'}`,
			`is-size-${buttonSize}`,
			`is-shape-${swatchShape}`,
			`is-stepper-${stepperStyle}`,
		].join(' '),
		style: {
			'--uplifters-site-builder-blocks-buy-box-direction': direction,
			'--uplifters-site-builder-blocks-buy-box-align': align,
			'--uplifters-site-builder-blocks-buy-box-grow': grow,
			'--uplifters-site-builder-blocks-buy-box-button-bg': buttonBgColor,
			'--uplifters-site-builder-blocks-buy-box-button-color': buttonTextColor,
			'--uplifters-site-builder-blocks-buy-box-button-hover-bg': buttonHoverBgColor,
			'--uplifters-site-builder-blocks-buy-box-button-hover-color': buttonHoverTextColor,
			'--uplifters-site-builder-blocks-buy-box-button-radius': `${buttonRadius}px`,
			'--uplifters-site-builder-blocks-buy-box-stepper-border': stepperBorderColor,
			'--uplifters-site-builder-blocks-buy-box-label-font': getFontFamilyCss(labelFontFamily),
			'--uplifters-site-builder-blocks-buy-box-label-size': `${labelFontSize}px`,
			'--uplifters-site-builder-blocks-buy-box-label-weight': labelFontWeight,
			'--uplifters-site-builder-blocks-buy-box-label-color': labelColor,
			'--uplifters-site-builder-blocks-buy-box-swatch-size': `${swatchSize}px`,
			'--uplifters-site-builder-blocks-buy-box-swatch-gap': `${swatchGap}px`,
			'--uplifters-site-builder-blocks-buy-box-swatch-selected': selectedBorderColor,
			'--uplifters-site-builder-blocks-buy-box-swatch-text': `${swatchLabelFontSize}px`,
			'--uplifters-site-builder-blocks-buy-box-swatch-weight': swatchLabelFontWeight,
		},
	});

	const kindOf = (attribute, option) => {
		if (attribute.type === 'image' && option.image) {
			return 'image';
		}

		if (attribute.type === 'color' && option.color) {
			return 'color';
		}

		return 'label';
	};

	const renderSelector = (attribute) => {
		if (selectorStyle === 'dropdown' || attribute.type === 'select') {
			return (
				<div key={attribute.field} className="uplifters-site-builder-blocks-buy-box__field is-select">
					<span className="uplifters-site-builder-blocks-buy-box__label">{attribute.label}</span>
					<select
						className="uplifters-site-builder-blocks-buy-box__select"
						value={chosen[attribute.field] || ''}
						onChange={(event) => setChosen((current) => ({ ...current, [attribute.field]: event.target.value }))}
					>
						<option value="">{__('Choose an option', 'uplifters-site-builder-blocks')}</option>
						{attribute.options.map((option) => (
							<option key={option.value} value={option.value}>{option.label}</option>
						))}
					</select>
				</div>
			);
		}

		return (
			<fieldset key={attribute.field} className={`uplifters-site-builder-blocks-buy-box__field is-swatches is-type-${attribute.type}`}>
				<legend className="uplifters-site-builder-blocks-buy-box__label">{attribute.label}</legend>
				<div className="uplifters-site-builder-blocks-buy-box__swatches">
					{attribute.options.map((option) => {
						const kind = kindOf(attribute, option);

						return (
							<label key={option.value} className={`uplifters-site-builder-blocks-buy-box__swatch is-${kind}`} title={kind === 'label' ? undefined : option.label}>
								<input
									type="radio"
									className="uplifters-site-builder-blocks-buy-box__radio"
									checked={chosen[attribute.field] === option.value}
									onChange={() => setChosen((current) => ({ ...current, [attribute.field]: option.value }))}
								/>
								{kind === 'image' && <img className="uplifters-site-builder-blocks-buy-box__swatch-image" src={option.image} alt="" />}
								{kind === 'color' && <span className="uplifters-site-builder-blocks-buy-box__swatch-color" style={{ backgroundColor: option.color }} />}
								{kind === 'label' && <span className="uplifters-site-builder-blocks-buy-box__swatch-text">{option.label}</span>}
							</label>
						);
					})}
				</div>
			</fieldset>
		);
	};

	const renderPreview = () => {
		if (loading) {
			return <p className="uplifters-site-builder-blocks-buy-box__note">{__('Loading product…', 'uplifters-site-builder-blocks')}</p>;
		}

		if (!shown) {
			return <p className="uplifters-site-builder-blocks-buy-box__note">{__('This product could not be loaded. On the site its Buy Box shows as usual.', 'uplifters-site-builder-blocks')}</p>;
		}

		const label = buttonText.trim() || shown.buttonText || __('Add to cart', 'uplifters-site-builder-blocks');
		const variable = shown.type === 'variable';
		const allChosen = variable && shown.attributes.every((attribute) => chosen[attribute.field]);
		const soldOut = !shown.inStock && shown.type === 'simple';

		return (
			<>
				{shown.notice && <p className="uplifters-site-builder-blocks-buy-box__note is-warning">{shown.notice}</p>}

				{soldOut ? (
					<p className="uplifters-site-builder-blocks-buy-box__stock is-out-of-stock">{shown.stockText || __('Out of stock', 'uplifters-site-builder-blocks')}</p>
				) : (
					<div className="uplifters-site-builder-blocks-buy-box__form">
						{variable && (
							<div className="uplifters-site-builder-blocks-buy-box__options">
								{shown.attributes.map(renderSelector)}
								{Object.values(chosen).some(Boolean) && (
									<button type="button" className="uplifters-site-builder-blocks-buy-box__clear" onClick={() => setChosen({})}>
										{__('Clear', 'uplifters-site-builder-blocks')}
									</button>
								)}
							</div>
						)}

						{shown.type === 'grouped' && (
							<ul className="uplifters-site-builder-blocks-buy-box__group">
								{shown.children.map((child) => (
									<li key={child.id} className="uplifters-site-builder-blocks-buy-box__child">
										<div className="uplifters-site-builder-blocks-buy-box__child-info">
											<span className="uplifters-site-builder-blocks-buy-box__child-name">{child.name}</span>
											<span className="uplifters-site-builder-blocks-buy-box__child-price" dangerouslySetInnerHTML={{ __html: child.priceHtml }} />
										</div>
										{child.inline ? <Stepper value={0} /> : <span className="uplifters-site-builder-blocks-buy-box__child-link">{child.linkText}</span>}
									</li>
								))}
							</ul>
						)}

						{showStock && shown.type === 'simple' && shown.stockText && (
							<p className="uplifters-site-builder-blocks-buy-box__stock">{shown.stockText}</p>
						)}

						<div className="uplifters-site-builder-blocks-buy-box__actions">
							{showQuantity && !shown.soldIndividually && shown.type !== 'grouped' && shown.type !== 'external' && <Stepper value={shown.min} />}
							<span
								className="uplifters-site-builder-blocks-buy-box__button wp-element-button"
								aria-disabled={variable && !allChosen ? 'true' : undefined}
							>
								{label}
							</span>
						</div>

						{variable && !allChosen && (
							<p className="uplifters-site-builder-blocks-buy-box__hint">
								{__('Choose an option for each of the choices above to add this product to your cart.', 'uplifters-site-builder-blocks')}
							</p>
						)}
					</div>
				)}

				{!isProductContext && (
					<p className="uplifters-site-builder-blocks-buy-box__note">
						{__('Example options. On the site each product shows its own; an attribute shows as swatches when it has a Swatch type (Products → Attributes).', 'uplifters-site-builder-blocks')}
					</p>
				)}
			</>
		);
	};

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Content', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'content'}
					onToggle={() => toggleSettingsPanel('content')}
				>
					<ToggleControl
						label={__('Show Quantity', 'uplifters-site-builder-blocks')}
						checked={showQuantity}
						onChange={(value) => setAttributes({ showQuantity: value })}
					/>

					<TextControl
						label={__('Button Text', 'uplifters-site-builder-blocks')}
						value={buttonText}
						placeholder={shown?.buttonText || __('Add to cart', 'uplifters-site-builder-blocks')}
						help={__('Leave empty for WooCommerce\'s own text.', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ buttonText: value })}
					/>

					<ToggleControl
						label={__('Show Stock Message', 'uplifters-site-builder-blocks')}
						checked={showStock}
						onChange={(value) => setAttributes({ showStock: value })}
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
							{ label: __('Inline', 'uplifters-site-builder-blocks'), value: 'inline' },
							{ label: __('Stacked', 'uplifters-site-builder-blocks'), value: 'stacked' },
							{ label: __('Full-width Button', 'uplifters-site-builder-blocks'), value: 'full' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'layout', device, value)}
					/>
				</PanelBody>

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

					{rangeControl(__('Radius (px)', 'uplifters-site-builder-blocks'), 'buttonRadius', buttonRadius, 8, 0, 60)}
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'buttonBgColor', buttonBgColor, '#111827')}
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'buttonTextColor', buttonTextColor, '#ffffff')}
					{colorControl(__('Hover Background', 'uplifters-site-builder-blocks'), 'buttonHoverBgColor', buttonHoverBgColor, '#374151')}
					{colorControl(__('Hover Text', 'uplifters-site-builder-blocks'), 'buttonHoverTextColor', buttonHoverTextColor, '#ffffff')}
				</PanelBody>

				<PanelBody
					title={__('Quantity', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'quantity'}
					onToggle={() => toggleStylesPanel('quantity')}
				>
					<SelectControl
						label={__('Stepper Style', 'uplifters-site-builder-blocks')}
						value={stepperStyle}
						options={[
							{ label: __('Boxed', 'uplifters-site-builder-blocks'), value: 'boxed' },
							{ label: __('Rounded', 'uplifters-site-builder-blocks'), value: 'rounded' },
							{ label: __('Minimal', 'uplifters-site-builder-blocks'), value: 'minimal' },
						]}
						onChange={(value) => setAttributes({ stepperStyle: value })}
					/>

					{colorControl(__('Border', 'uplifters-site-builder-blocks'), 'stepperBorderColor', stepperBorderColor, '#d1d5db')}
				</PanelBody>

				<PanelBody
					title={__('Labels', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'labels'}
					onToggle={() => toggleStylesPanel('labels')}
				>
					<ResponsiveFontFamilyControl
						label={__('Font Family', 'uplifters-site-builder-blocks')}
						device={device}
						attributes={attributes}
						setAttributes={setAttributes}
						attributeName="labelFontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>

					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'labelFontSize', labelFontSize, 14, 10, 28)}
					{weightControl(__('Weight', 'uplifters-site-builder-blocks'), 'labelFontWeight', labelFontWeight)}
					{colorControl(__('Color', 'uplifters-site-builder-blocks'), 'labelColor', labelColor, '#111827')}
				</PanelBody>

				<PanelBody
					title={__('Product Options', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'productOptions'}
					onToggle={() => toggleStylesPanel('productOptions')}
				>
					<SelectControl
						label={__('Selector Style', 'uplifters-site-builder-blocks')}
						value={selectorStyle}
						options={[
							{ label: __('Swatches', 'uplifters-site-builder-blocks'), value: 'swatches' },
							{ label: __('Dropdown', 'uplifters-site-builder-blocks'), value: 'dropdown' },
						]}
						help={__('Swatches: an attribute with a Swatch type (Color, Image or Label, set in Products → Attributes) shows as swatches; the rest stay dropdowns.', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ selectorStyle: value })}
					/>

					{rangeControl(__('Swatch Size (px)', 'uplifters-site-builder-blocks'), 'swatchSize', swatchSize, 32, 20, 72)}

					<SelectControl
						label={__('Shape', 'uplifters-site-builder-blocks')}
						value={swatchShape}
						options={[
							{ label: __('Circle', 'uplifters-site-builder-blocks'), value: 'circle' },
							{ label: __('Rounded', 'uplifters-site-builder-blocks'), value: 'rounded' },
							{ label: __('Square', 'uplifters-site-builder-blocks'), value: 'square' },
						]}
						onChange={(value) => setAttributes({ swatchShape: value })}
					/>

					{rangeControl(__('Gap (px)', 'uplifters-site-builder-blocks'), 'swatchGap', swatchGap, 8, 0, 32)}
					{colorControl(__('Selected Border', 'uplifters-site-builder-blocks'), 'selectedBorderColor', selectedBorderColor, '#111827')}
					{rangeControl(__('Label Swatch Text Size (px)', 'uplifters-site-builder-blocks'), 'swatchLabelFontSize', swatchLabelFontSize, 14, 10, 24)}
					{weightControl(__('Label Swatch Text Weight', 'uplifters-site-builder-blocks'), 'swatchLabelFontWeight', swatchLabelFontWeight)}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>{renderPreview()}</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="buy-box" /> : <Editor {...props} />;
}
