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
	Button,
	SelectControl,
	ToggleControl,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { chevronUp, chevronDown } from '@wordpress/icons';
import { __, _n, sprintf } from '@wordpress/i18n';
import {
	useMemo,
	useState,
} from '@wordpress/element';

import { useStoreApi, formatStorePrice } from '../../api-requests';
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

const PART_LABELS = {
	title: __('Title', 'uplifters-site-builder-blocks'),
	price: __('Price', 'uplifters-site-builder-blocks'),
	rating: __('Rating', 'uplifters-site-builder-blocks'),
	description: __('Short Description', 'uplifters-site-builder-blocks'),
	sku: __('SKU', 'uplifters-site-builder-blocks'),
	stock: __('Stock Status', 'uplifters-site-builder-blocks'),
};

const KEYS = Object.keys(PART_LABELS);

// Every part once, in the order set; a part the setting does not list keeps
// its place at the end, and the title goes first, hidden (as render.php
// reads it).
const cleanParts = (raw) => {
	const rows = [];

	(Array.isArray(raw) ? raw : []).forEach((row) => {
		if (KEYS.includes(row?.key) && !rows.some((item) => item.key === row.key)) {
			rows.push({ key: row.key, show: row.show !== false });
		}
	});

	if (!rows.some((item) => item.key === 'title')) {
		rows.unshift({ key: 'title', show: false });
	}

	KEYS.forEach((key) => {
		if (!rows.some((item) => item.key === key)) {
			rows.push({ key, show: true });
		}
	});

	return rows;
};

// What the preview shows where no product is in context (the Single Product
// template).
const SAMPLE = {
	name: __('Product name', 'uplifters-site-builder-blocks'),
	price_html: '<del>$80.00</del> <ins>$64.00</ins>',
	on_sale: true,
	prices: { regular_price: '8000', sale_price: '6400' },
	average_rating: '4.5',
	review_count: 12,
	short_description: `<p>${__('A short description of the product: what it is, what it is made of and why it is worth having.', 'uplifters-site-builder-blocks')}</p>`,
	sku: 'SKU-1042',
	stock_availability: { text: __('In stock', 'uplifters-site-builder-blocks'), class: 'in-stock' },
};

function Editor({ attributes, setAttributes, context }) {
	const device = useGlobalResponsiveDevice();

	const {
		parts,
		showSavings = true,
		ratingStyle = 'stars-count',
		clampLines = 0,
		skuStyle = 'plain',
	} = attributes;

	const productId = Number(context?.postId) || 0;
	const isProductContext =
		productId > 0 && (!context?.postType || context.postType === 'product');

	const priceColor = getResponsiveValue(attributes, 'priceColor', device, '#111827');
	const salePriceColor = getResponsiveValue(attributes, 'salePriceColor', device, '#dc2626');
	const regularPriceColor = getResponsiveValue(attributes, 'regularPriceColor', device, '#9ca3af');
	const savingsBgColor = getResponsiveValue(attributes, 'savingsBgColor', device, '#fee2e2');
	const savingsTextColor = getResponsiveValue(attributes, 'savingsTextColor', device, '#b91c1c');
	const titleColor = getResponsiveValue(attributes, 'titleColor', device, '#111827');
	const titleFontSize = Number(getResponsiveValue(attributes, 'titleFontSize', device, 32)) || 32;
	const priceFontSize = Number(getResponsiveValue(attributes, 'priceFontSize', device, 24)) || 24;
	const starColor = getResponsiveValue(attributes, 'starColor', device, '#f59e0b');
	const starSize = Number(getResponsiveValue(attributes, 'starSize', device, 16)) || 16;
	const skuBgColor = getResponsiveValue(attributes, 'skuBgColor', device, '#f3f4f6');
	const skuTextColor = getResponsiveValue(attributes, 'skuTextColor', device, '#4b5563');
	const textColor = getResponsiveValue(attributes, 'textColor', device, '#4b5563');
	const gap = Number(getResponsiveValue(attributes, 'gap', device, 12));

	const request = useStoreApi(isProductContext ? `/wc/store/v1/products/${productId}` : '/wc/store/v1/products?per_page=1');
	const item = isProductContext ? request.data : SAMPLE;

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

	const rows = useMemo(() => cleanParts(parts), [parts]);

	const updateRow = (index, change) => {
		setAttributes({ parts: rows.map((row, i) => (i === index ? { ...row, ...change } : row)) });
	};

	const moveRow = (index, step) => {
		const target = index + step;

		if (target < 0 || target >= rows.length) {
			return;
		}

		const next = [...rows];
		[next[index], next[target]] = [next[target], next[index]];
		setAttributes({ parts: next });
	};

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 600', 'uplifters-site-builder-blocks'), color: '#4b5563' },
			{ name: __('Gray 400', 'uplifters-site-builder-blocks'), color: '#9ca3af' },
			{ name: __('Gray 100', 'uplifters-site-builder-blocks'), color: '#f3f4f6' },
			{ name: __('Red 600', 'uplifters-site-builder-blocks'), color: '#dc2626' },
			{ name: __('Red 100', 'uplifters-site-builder-blocks'), color: '#fee2e2' },
			{ name: __('Amber 500', 'uplifters-site-builder-blocks'), color: '#f59e0b' },
			{ name: __('Green 600', 'uplifters-site-builder-blocks'), color: '#16a34a' },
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

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-product-info',
			'uplifters-site-builder-blocks-product-info--editor',
			`uplifters-site-builder-blocks-product-info--device-${device}`,
		].join(' '),
		style: {
			gap: `${gap}px`,
			color: textColor,
			'--uplifters-site-builder-blocks-product-info-price': priceColor,
			'--uplifters-site-builder-blocks-product-info-sale': salePriceColor,
			'--uplifters-site-builder-blocks-product-info-regular': regularPriceColor,
		},
	});

	const savingsText = () => {
		const regular = Number(item?.prices?.regular_price) || 0;
		const sale = Number(item?.prices?.sale_price) || 0;

		if (!item?.on_sale || regular <= 0 || sale <= 0 || sale >= regular) {
			return '';
		}

		const percent = Math.round(((regular - sale) / regular) * 100);

		if (item?.type === 'variable') {
			/* translators: %d: discount in percent. */
			return sprintf(__('Save %d%%', 'uplifters-site-builder-blocks'), percent);
		}

		/* translators: 1: the money saved, with its currency, 2: discount in percent. */
		return sprintf(__('Save %1$s (%2$d%%)', 'uplifters-site-builder-blocks'), formatStorePrice({ ...item.prices, price: regular - sale }), percent);
	};

	const renderPart = (key) => {
		if (key === 'title' && item?.name) {
			return (
				<h2 key={key} className="uplifters-site-builder-blocks-product-info__title" style={{ margin: 0, color: titleColor, fontSize: `${titleFontSize}px`, fontWeight: 700, lineHeight: 1.2 }}>
					{String(item.name).replace(/<[^>]*>/g, '')}
				</h2>
			);
		}

		if (key === 'price' && item?.price_html) {
			const savings = showSavings ? savingsText() : '';

			return (
				<div key={key} className="uplifters-site-builder-blocks-product-info__price" style={{ fontSize: `${priceFontSize}px` }}>
					<span dangerouslySetInnerHTML={{ __html: item.price_html }} />
					{savings && (
						<span className="uplifters-site-builder-blocks-product-info__savings" style={{ backgroundColor: savingsBgColor, color: savingsTextColor }}>
							{savings}
						</span>
					)}
				</div>
			);
		}

		const count = Number(item?.review_count) || 0;
		const average = Number(item?.average_rating) || 0;

		if (key === 'rating' && count > 0 && average > 0) {
			const size = ratingStyle === 'large' ? Math.round(starSize * 1.5) : starSize;

			return (
				<span key={key} className={`uplifters-site-builder-blocks-product-info__rating is-${ratingStyle}`}>
					<span className="uplifters-site-builder-blocks-product-info__stars" style={{ color: starColor, fontSize: `${size}px` }}>
						<span className="uplifters-site-builder-blocks-product-info__stars-fill" style={{ width: `${(average / 5) * 100}%` }} />
					</span>
					{ratingStyle !== 'stars' && (
						<span className="uplifters-site-builder-blocks-product-info__count">
							{
								/* translators: %s: number of reviews. */
								sprintf(_n('(%s customer review)', '(%s customer reviews)', count, 'uplifters-site-builder-blocks'), count)
							}
						</span>
					)}
				</span>
			);
		}

		if (key === 'description' && item?.short_description) {
			return (
				<div key={key} className="uplifters-site-builder-blocks-product-info__description">
					<div
						className="uplifters-site-builder-blocks-product-info__description-text"
						style={clampLines > 0 ? { display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: clampLines, overflow: 'hidden' } : undefined}
						dangerouslySetInnerHTML={{ __html: item.short_description }}
					/>
					{clampLines > 0 && <span className="uplifters-site-builder-blocks-product-info__more">{__('Read more', 'uplifters-site-builder-blocks')}</span>}
				</div>
			);
		}

		if (key === 'sku' && item?.sku) {
			return (
				<p
					key={key}
					className={`uplifters-site-builder-blocks-product-info__sku${skuStyle === 'badge' ? ' is-badge' : ''}`}
					style={{ color: skuTextColor, backgroundColor: skuStyle === 'badge' ? skuBgColor : undefined }}
				>
					<span className="uplifters-site-builder-blocks-product-info__sku-label">{__('SKU:', 'uplifters-site-builder-blocks')}</span> {item.sku}
				</p>
			);
		}

		if (key === 'stock' && item?.stock_availability?.text) {
			return (
				<p key={key} className={`uplifters-site-builder-blocks-product-info__stock${item.stock_availability.class === 'out-of-stock' ? ' is-out-of-stock' : ''}`}>
					{item.stock_availability.text}
				</p>
			);
		}

		return null;
	};

	const renderPreview = () => {
		if (isProductContext && request.loading) {
			return <p className="uplifters-site-builder-blocks-product-info__note">{__('Loading product…', 'uplifters-site-builder-blocks')}</p>;
		}

		if (!item) {
			return <p className="uplifters-site-builder-blocks-product-info__note">{__('This product could not be loaded. On the site its details show as usual.', 'uplifters-site-builder-blocks')}</p>;
		}

		return (
			<>
				{rows.filter((row) => row.show).map((row) => renderPart(row.key))}
				{!isProductContext && (
					<p className="uplifters-site-builder-blocks-product-info__note">
						{__('Example product. On the site each product shows its own price, rating, description, SKU and stock; a variable product\'s price and stock follow the option chosen in Buy Box.', 'uplifters-site-builder-blocks')}
					</p>
				)}
			</>
		);
	};

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Parts', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'parts'}
					onToggle={() => toggleSettingsPanel('parts')}
				>
					<p style={{ marginTop: 0, color: '#6b7280' }}>
						{__('Show, hide and reorder the parts. A part with nothing to show for a product is left out.', 'uplifters-site-builder-blocks')}
					</p>

					{rows.map((row, index) => (
						<div key={row.key} className="uplifters-site-builder-blocks-product-info__setting-row">
							<ToggleControl
								label={PART_LABELS[row.key]}
								checked={row.show}
								onChange={(value) => updateRow(index, { show: Boolean(value) })}
							/>
							<Button
								icon={chevronUp}
								label={__('Move up', 'uplifters-site-builder-blocks')}
								size="small"
								disabled={index === 0}
								onClick={() => moveRow(index, -1)}
							/>
							<Button
								icon={chevronDown}
								label={__('Move down', 'uplifters-site-builder-blocks')}
								size="small"
								disabled={index === rows.length - 1}
								onClick={() => moveRow(index, 1)}
							/>
						</div>
					))}
				</PanelBody>

				<PanelBody
					title={__('Savings and Description', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'savingsDescription'}
					onToggle={() => toggleSettingsPanel('savingsDescription')}
				>
					<ToggleControl
						label={__('Show Savings', 'uplifters-site-builder-blocks')}
						help={__('"Save 20%" beside a sale price.', 'uplifters-site-builder-blocks')}
						checked={showSavings}
						onChange={(value) => setAttributes({ showSavings: value })}
					/>

					<RangeControl
						label={__('Clamp Description (lines)', 'uplifters-site-builder-blocks')}
						help={__('0 shows the whole short description. Otherwise it stops after this many lines, with "Read more".', 'uplifters-site-builder-blocks')}
						value={clampLines}
						onChange={(value) => setAttributes({ clampLines: Math.max(0, Number(value) || 0) })}
						min={0}
						max={20}
						step={1}
					/>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Title', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'title'}
					onToggle={() => toggleStylesPanel('title')}
				>
					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'titleFontSize', titleFontSize, 32, 14, 72)}
					{colorControl(__('Color', 'uplifters-site-builder-blocks'), 'titleColor', titleColor, '#111827')}
				</PanelBody>

				<PanelBody
					title={__('Price', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'price'}
					onToggle={() => toggleStylesPanel('price')}
				>
					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'priceFontSize', priceFontSize, 24, 12, 64)}
					{colorControl(__('Price', 'uplifters-site-builder-blocks'), 'priceColor', priceColor, '#111827')}
					{colorControl(__('Sale Price', 'uplifters-site-builder-blocks'), 'salePriceColor', salePriceColor, '#dc2626')}
					{colorControl(__('Regular Price (struck through)', 'uplifters-site-builder-blocks'), 'regularPriceColor', regularPriceColor, '#9ca3af')}
					{colorControl(__('Savings Background', 'uplifters-site-builder-blocks'), 'savingsBgColor', savingsBgColor, '#fee2e2')}
					{colorControl(__('Savings Text', 'uplifters-site-builder-blocks'), 'savingsTextColor', savingsTextColor, '#b91c1c')}
				</PanelBody>

				<PanelBody
					title={__('Rating', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'rating'}
					onToggle={() => toggleStylesPanel('rating')}
				>
					<SelectControl
						label={__('Rating Style', 'uplifters-site-builder-blocks')}
						value={ratingStyle}
						options={[
							{ label: __('Stars Only', 'uplifters-site-builder-blocks'), value: 'stars' },
							{ label: __('Stars + Count', 'uplifters-site-builder-blocks'), value: 'stars-count' },
							{ label: __('Large Stars', 'uplifters-site-builder-blocks'), value: 'large' },
						]}
						onChange={(value) => setAttributes({ ratingStyle: value })}
					/>

					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'starSize', starSize, 16, 10, 40)}
					{colorControl(__('Color', 'uplifters-site-builder-blocks'), 'starColor', starColor, '#f59e0b')}
				</PanelBody>

				<PanelBody
					title={__('SKU', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'sku'}
					onToggle={() => toggleStylesPanel('sku')}
				>
					<SelectControl
						label={__('SKU Style', 'uplifters-site-builder-blocks')}
						value={skuStyle}
						options={[
							{ label: __('Plain', 'uplifters-site-builder-blocks'), value: 'plain' },
							{ label: __('Badge', 'uplifters-site-builder-blocks'), value: 'badge' },
						]}
						onChange={(value) => setAttributes({ skuStyle: value })}
					/>

					{skuStyle === 'badge' && colorControl(__('Badge Background', 'uplifters-site-builder-blocks'), 'skuBgColor', skuBgColor, '#f3f4f6')}
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'skuTextColor', skuTextColor, '#4b5563')}
				</PanelBody>

				<PanelBody
					title={__('Spacing and Text Color', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'spacingTextColor'}
					onToggle={() => toggleStylesPanel('spacingTextColor')}
				>
					{rangeControl(__('Space Between Parts (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 12, 0, 48)}
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'textColor', textColor, '#4b5563')}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>{renderPreview()}</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="product-info" /> : <Editor {...props} />;
}
