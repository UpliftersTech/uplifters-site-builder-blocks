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
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { __ } from '@wordpress/i18n';
import {
	RawHTML,
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import { fetchProductFaq } from '../../api-requests';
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

// What the preview shows where no product is in context (the Single Product
// template).
const SAMPLE_ITEMS = [
	{ question: __('How do I pick my size?', 'uplifters-site-builder-blocks'), answer: `<p>${__('Measure a piece you love and compare it with the size guide. Between two sizes, take the larger.', 'uplifters-site-builder-blocks')}</p>`, from: 'product' },
	{ question: __('How long does delivery take?', 'uplifters-site-builder-blocks'), answer: `<p>${__('Most orders arrive in 3–5 business days.', 'uplifters-site-builder-blocks')}</p>`, from: 'category' },
	{ question: __('Can I return it?', 'uplifters-site-builder-blocks'), answer: `<p>${__('Yes, within 30 days, unworn and with its tags.', 'uplifters-site-builder-blocks')}</p>`, from: 'category' },
];

// Same arrow render.php prints for the chevron icon.
const CHEVRON = 'M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708';

function Editor({ attributes, setAttributes, context }) {
	const device = useGlobalResponsiveDevice();

	const {
		source = 'both',
		firstOpen = false,
		faqSchema = false,
		iconStyle = 'chevron',
	} = attributes;

	const productId = Number(context?.postId) || 0;
	const isProductContext =
		productId > 0 && (!context?.postType || context.postType === 'product');

	const borderWidth = Number(getResponsiveValue(attributes, 'borderWidth', device, 1));
	const borderColor = getResponsiveValue(attributes, 'borderColor', device, '#e5e7eb');
	const itemBgColor = getResponsiveValue(attributes, 'itemBgColor', device, '#ffffff');
	const radius = Number(getResponsiveValue(attributes, 'radius', device, 10));
	const questionFontFamily = getResponsiveValue(attributes, 'questionFontFamily', device, 'inherit');
	const questionFontSize = Number(getResponsiveValue(attributes, 'questionFontSize', device, 16)) || 16;
	const questionFontWeight = String(getResponsiveValue(attributes, 'questionFontWeight', device, '600'));
	const questionColor = getResponsiveValue(attributes, 'questionColor', device, '#111827');

	const [faq, setFaq] = useState({ items: [], editUrl: '' });
	const [loading, setLoading] = useState(isProductContext);
	const [failed, setFailed] = useState(false);
	const [openItems, setOpenItems] = useState(() => (firstOpen ? [0] : []));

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
			setLoading(false);

			return undefined;
		}

		setLoading(true);
		setFailed(false);

		fetchProductFaq({ productId, source })
			.then((data) => {
				if (alive) {
					setFaq(data);
				}
			})
			.catch(() => {
				if (alive) {
					setFaq({ items: [], editUrl: '' });
					setFailed(true);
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
	}, [productId, isProductContext, source]);

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 600', 'uplifters-site-builder-blocks'), color: '#4b5563' },
			{ name: __('Gray 500', 'uplifters-site-builder-blocks'), color: '#6b7280' },
			{ name: __('Gray 200', 'uplifters-site-builder-blocks'), color: '#e5e7eb' },
			{ name: __('Gray 50', 'uplifters-site-builder-blocks'), color: '#f9fafb' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-product-faq',
			'uplifters-site-builder-blocks-product-faq--editor',
			`uplifters-site-builder-blocks-product-faq--device-${device}`,
			`is-icon-${iconStyle}`,
		].join(' '),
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

	// Each question opens and closes on its own, as native <details> do.
	const toggleItem = (index) => {
		setOpenItems((items) =>
			items.includes(index) ? items.filter((item) => item !== index) : [...items, index]
		);
	};

	const items = isProductContext ? faq.items : SAMPLE_ITEMS;

	const renderPreview = () => {
		if (loading) {
			return <p className="uplifters-site-builder-blocks-product-faq__message">{__('Loading questions…', 'uplifters-site-builder-blocks')}</p>;
		}

		if (failed) {
			return <p className="uplifters-site-builder-blocks-product-faq__message">{__('The questions could not be loaded. On the site the block shows them as usual.', 'uplifters-site-builder-blocks')}</p>;
		}

		if (items.length === 0) {
			return (
				<p className="uplifters-site-builder-blocks-product-faq__message">
					{__('No questions yet for this product or its categories, so the block shows nothing for it on the site. Write them on the product\'s FAQ tab, or on its category (Products → Categories).', 'uplifters-site-builder-blocks')}{' '}
					{faq.editUrl && (
						<a href={`${faq.editUrl}#uplifters_site_builder_blocks_faq_data`} target="_blank" rel="noreferrer">
							{__('Edit this product', 'uplifters-site-builder-blocks')}
						</a>
					)}
				</p>
			);
		}

		return (
			<>
				<div className="uplifters-site-builder-blocks-product-faq__list">
					{items.map((item, index) => {
						const isOpen = openItems.includes(index);

						return (
							<div
								key={`${item.question}-${index}`}
								className={`uplifters-site-builder-blocks-product-faq__item${isOpen ? ' is-open' : ''}`}
								style={{
									border: `${borderWidth}px solid ${borderColor}`,
									borderRadius: `${radius}px`,
									backgroundColor: itemBgColor,
								}}
							>
								<button
									type="button"
									className="uplifters-site-builder-blocks-product-faq__question"
									style={{
										color: questionColor,
										fontSize: `${questionFontSize}px`,
										fontWeight: questionFontWeight,
										fontFamily: getFontFamilyCss(questionFontFamily),
									}}
									aria-expanded={isOpen}
									onClick={() => toggleItem(index)}
								>
									<span className="uplifters-site-builder-blocks-product-faq__text">{item.question}</span>
									<span className="uplifters-site-builder-blocks-product-faq__icon" aria-hidden="true">
										{iconStyle === 'chevron' && (
											<svg viewBox="0 0 16 16" focusable="false">
												<path fillRule="evenodd" d={CHEVRON} />
											</svg>
										)}
									</span>
								</button>

								{isOpen && (
									<div className="uplifters-site-builder-blocks-product-faq__answer">
										<RawHTML>{item.answer}</RawHTML>
									</div>
								)}
							</div>
						);
					})}
				</div>

				{!isProductContext && (
					<p className="uplifters-site-builder-blocks-product-faq__message">
						{__('Example questions. On the site each product shows the questions written on it and its categories.', 'uplifters-site-builder-blocks')}
					</p>
				)}
			</>
		);
	};

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Questions', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'questions'}
					onToggle={() => toggleSettingsPanel('questions')}
				>
					<p style={{ marginTop: 0, color: '#6b7280' }}>
						{__('Written on each product\'s FAQ tab, and on product categories (Products → Categories) for every product in them.', 'uplifters-site-builder-blocks')}
					</p>

					<SelectControl
						label={__('Source', 'uplifters-site-builder-blocks')}
						value={source}
						options={[
							{ label: __('Product and its categories', 'uplifters-site-builder-blocks'), value: 'both' },
							{ label: __('Product only', 'uplifters-site-builder-blocks'), value: 'product' },
							{ label: __('Categories only', 'uplifters-site-builder-blocks'), value: 'category' },
						]}
						help={source === 'both' ? __('The product\'s own questions come first.', 'uplifters-site-builder-blocks') : ''}
						onChange={(value) => setAttributes({ source: value })}
					/>

					<ToggleControl
						label={__('Open First Item', 'uplifters-site-builder-blocks')}
						checked={Boolean(firstOpen)}
						onChange={(value) => {
							setAttributes({ firstOpen: Boolean(value) });
							setOpenItems(value ? [0] : []);
						}}
					/>

					<ToggleControl
						label={__('Add FAQ Structured Data', 'uplifters-site-builder-blocks')}
						help={__('Prints the questions as FAQPage data for search engines. Search engines show FAQ results for only a few sites, so this is off unless you need it.', 'uplifters-site-builder-blocks')}
						checked={Boolean(faqSchema)}
						onChange={(value) => setAttributes({ faqSchema: Boolean(value) })}
					/>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Items', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'items'}
					onToggle={() => toggleStylesPanel('items')}
				>
					{rangeControl(__('Border Width (px)', 'uplifters-site-builder-blocks'), 'borderWidth', borderWidth, 1, 0, 6)}
					{colorControl(__('Border Color', 'uplifters-site-builder-blocks'), 'borderColor', borderColor, '#e5e7eb')}
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'itemBgColor', itemBgColor, '#ffffff')}
					{rangeControl(__('Radius (px)', 'uplifters-site-builder-blocks'), 'radius', radius, 10, 0, 40)}
				</PanelBody>

				<PanelBody
					title={__('Question', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'question'}
					onToggle={() => toggleStylesPanel('question')}
				>
					<ResponsiveFontFamilyControl
						label={__('Font Family', 'uplifters-site-builder-blocks')}
						device={device}
						attributes={attributes}
						setAttributes={setAttributes}
						attributeName="questionFontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>

					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'questionFontSize', questionFontSize, 16, 10, 32)}

					<SelectControl
						label={__('Weight', 'uplifters-site-builder-blocks')}
						value={questionFontWeight}
						options={[
							{ label: __('Regular', 'uplifters-site-builder-blocks'), value: '400' },
							{ label: __('Medium', 'uplifters-site-builder-blocks'), value: '500' },
							{ label: __('Semi Bold', 'uplifters-site-builder-blocks'), value: '600' },
							{ label: __('Bold', 'uplifters-site-builder-blocks'), value: '700' },
							{ label: __('Extra Bold', 'uplifters-site-builder-blocks'), value: '800' },
						]}
						onChange={(value) =>
							setResponsiveValue(attributes, setAttributes, 'questionFontWeight', device, value)
						}
					/>

					{colorControl(__('Color', 'uplifters-site-builder-blocks'), 'questionColor', questionColor, '#111827')}
				</PanelBody>

				<PanelBody
					title={__('Icon', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'icon'}
					onToggle={() => toggleStylesPanel('icon')}
				>
					<SelectControl
						label={__('Icon', 'uplifters-site-builder-blocks')}
						value={iconStyle}
						options={[
							{ label: __('Chevron', 'uplifters-site-builder-blocks'), value: 'chevron' },
							{ label: __('Plus', 'uplifters-site-builder-blocks'), value: 'plus' },
						]}
						onChange={(value) => setAttributes({ iconStyle: value })}
					/>
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>{renderPreview()}</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="product-faq" /> : <Editor {...props} />;
}
