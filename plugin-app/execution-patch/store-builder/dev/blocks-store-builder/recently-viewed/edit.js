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
	RawHTML,
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import { fetchListingProducts } from '../../api-requests';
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

const allDevices = (value) => ({ desktop: value, tablet: value, mobile: value });

const RATIOS = [
	{ label: __('Square (1:1)', 'uplifters-site-builder-blocks'), value: '1/1' },
	{ label: __('Portrait (4:5)', 'uplifters-site-builder-blocks'), value: '4/5' },
	{ label: __('Portrait (3:4)', 'uplifters-site-builder-blocks'), value: '3/4' },
	{ label: __('Landscape (4:3)', 'uplifters-site-builder-blocks'), value: '4/3' },
	{ label: __('Wide (16:9)', 'uplifters-site-builder-blocks'), value: '16/9' },
	{ label: __('Original', 'uplifters-site-builder-blocks'), value: 'auto' },
];

// What each card style sets, as a starting point the colors below can change.
const CARD_PRESETS = {
	classic: { cardBgColor: '#ffffff', cardBorderColor: '#e5e7eb', cardRadius: 12, cardPadding: 16 },
	minimal: { cardBgColor: 'rgba(0,0,0,0)', cardBorderColor: 'rgba(0,0,0,0)', cardRadius: 0, cardPadding: 12 },
	boxed: { cardBgColor: '#f9fafb', cardBorderColor: '#e5e7eb', cardRadius: 16, cardPadding: 20 },
};

// Responsive on/off parts of a card, in the order they appear in it.
const CONTENT_TOGGLES = [
	{ attribute: 'showImage', label: __('Image', 'uplifters-site-builder-blocks') },
	{ attribute: 'showBadge', label: __('Sale Badge', 'uplifters-site-builder-blocks') },
	{ attribute: 'showRating', label: __('Rating', 'uplifters-site-builder-blocks') },
	{ attribute: 'showPrice', label: __('Price', 'uplifters-site-builder-blocks') },
	{ attribute: 'showButton', label: __('Add to Cart Button', 'uplifters-site-builder-blocks') },
];

// Same path data ProductCard::WISHLIST_ICON prints for the wishlist heart.
const WISHLIST_ICON = 'm8 2.748-.717-.737C5.6.281 2.514.878 1.4 3.053c-.523 1.023-.641 2.5.314 4.385.92 1.815 2.834 3.989 6.286 6.357 3.452-2.368 5.365-4.542 6.286-6.357.955-1.886.838-3.362.314-4.385C13.486.878 10.4.28 8.717 2.01zM8 15C-7.333 4.868 3.279-3.04 7.824 1.143q.09.083.176.171a3 3 0 0 1 .176-.17C12.72-3.042 23.333 4.867 8 15';

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		heading = '',
		showHeading = true,
		headingTag = 'h2',
		layout = 'grid',
		showWishlist = false,
		cardStyle = 'classic',
	} = attributes;

	const productCount = Number(attributes.number) || 4;
	const compact = layout === 'list';

	const columns = Number(getResponsiveValue(attributes, 'columns', device, 4)) || 4;
	const gap = Number(getResponsiveValue(attributes, 'gap', device, 24));
	const contentAlign = getResponsiveValue(attributes, 'contentAlign', device, 'left');
	const imageRatio = getResponsiveValue(attributes, 'imageRatio', device, '1/1');
	const cardBgColor = getResponsiveValue(attributes, 'cardBgColor', device, '#ffffff');
	const cardBorderColor = getResponsiveValue(attributes, 'cardBorderColor', device, '#e5e7eb');
	const cardRadius = Number(getResponsiveValue(attributes, 'cardRadius', device, 12));
	const cardPadding = Number(getResponsiveValue(attributes, 'cardPadding', device, 16));
	const titleFontFamily = getResponsiveValue(attributes, 'titleFontFamily', device, 'inherit');
	const titleFontSize = Number(getResponsiveValue(attributes, 'titleFontSize', device, 16)) || 16;
	const titleFontWeight = String(getResponsiveValue(attributes, 'titleFontWeight', device, '600'));
	const titleColor = getResponsiveValue(attributes, 'titleColor', device, '#111827');
	const priceFontSize = Number(getResponsiveValue(attributes, 'priceFontSize', device, 15)) || 15;
	const priceColor = getResponsiveValue(attributes, 'priceColor', device, '#111827');
	const ratingColor = getResponsiveValue(attributes, 'ratingColor', device, '#f59e0b');
	const badgeBgColor = getResponsiveValue(attributes, 'badgeBgColor', device, '#dc2626');
	const badgeTextColor = getResponsiveValue(attributes, 'badgeTextColor', device, '#ffffff');
	const buttonBgColor = getResponsiveValue(attributes, 'buttonBgColor', device, '#111827');
	const buttonTextColor = getResponsiveValue(attributes, 'buttonTextColor', device, '#ffffff');
	const buttonFontSize = Number(getResponsiveValue(attributes, 'buttonFontSize', device, 14)) || 14;
	const buttonRadius = Number(getResponsiveValue(attributes, 'buttonRadius', device, 8));
	const headingAlign = getResponsiveValue(attributes, 'headingAlign', device, 'left');
	const headingFontFamily = getResponsiveValue(attributes, 'headingFontFamily', device, 'inherit');
	const headingFontSize = Number(getResponsiveValue(attributes, 'headingFontSize', device, 26)) || 26;
	const headingFontWeight = String(getResponsiveValue(attributes, 'headingFontWeight', device, '700'));
	const headingColor = getResponsiveValue(attributes, 'headingColor', device, '#111827');

	const shown = (attribute) => getResponsiveValue(attributes, attribute, device, true) !== false;

	const [products, setProducts] = useState([]);
	const [loading, setLoading] = useState(true);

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

		setLoading(true);

		fetchListingProducts({ queryType: 'latest', perPage: productCount })
			.then((data) => {
				if (alive) {
					setProducts(Array.isArray(data) ? data : []);
				}
			})
			.catch(() => {
				if (alive) {
					setProducts([]);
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
	}, [productCount]);

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 500', 'uplifters-site-builder-blocks'), color: '#6b7280' },
			{ name: __('Gray 200', 'uplifters-site-builder-blocks'), color: '#e5e7eb' },
			{ name: __('Gray 50', 'uplifters-site-builder-blocks'), color: '#f9fafb' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Red 600', 'uplifters-site-builder-blocks'), color: '#dc2626' },
			{ name: __('Amber 500', 'uplifters-site-builder-blocks'), color: '#f59e0b' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-recently-viewed',
			'uplifters-site-builder-blocks-recently-viewed--editor',
			`uplifters-site-builder-blocks-recently-viewed--device-${device}`,
			`is-${layout}`,
		].join(' '),
	});

	const applyCardStyle = (style) => {
		const preset = CARD_PRESETS[style] || CARD_PRESETS.classic;

		setAttributes({
			cardStyle: style,
			cardBgColor: allDevices(preset.cardBgColor),
			cardBorderColor: allDevices(preset.cardBorderColor),
			cardRadius: allDevices(preset.cardRadius),
			cardPadding: allDevices(preset.cardPadding),
		});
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

	const weightOptions = [
		{ label: __('Regular', 'uplifters-site-builder-blocks'), value: '400' },
		{ label: __('Medium', 'uplifters-site-builder-blocks'), value: '500' },
		{ label: __('Semi Bold', 'uplifters-site-builder-blocks'), value: '600' },
		{ label: __('Bold', 'uplifters-site-builder-blocks'), value: '700' },
		{ label: __('Extra Bold', 'uplifters-site-builder-blocks'), value: '800' },
	];

	const HeadingTag = headingTag;
	const message = { textAlign: 'center', padding: '40px 0', color: '#6b7280' };
	const hasImage = shown('showImage') || compact;
	const card = { backgroundColor: cardBgColor, borderColor: cardBorderColor, borderRadius: `${cardRadius}px`, textAlign: contentAlign };
	const button = { backgroundColor: buttonBgColor, color: buttonTextColor, fontSize: `${buttonFontSize}px`, borderRadius: `${buttonRadius}px` };

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Products', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'products'}
					onToggle={() => toggleSettingsPanel('products')}
				>
					<RangeControl
						label={__('Products to Show', 'uplifters-site-builder-blocks')}
						value={productCount}
						onChange={(value) => setAttributes({ number: Number(value) || 4 })}
						min={1}
						max={20}
						step={1}
					/>
					{!compact && (
						<ToggleControl
							label={__('Wishlist Heart', 'uplifters-site-builder-blocks')}
							checked={Boolean(showWishlist)}
							onChange={(value) => setAttributes({ showWishlist: Boolean(value) })}
						/>
					)}

					<p className="uplifters-site-builder-blocks-recently-viewed__panel-help">
						{ __(
							"The list stays in each shopper's browser and needs View tracking on (Uplifters Builder → Apps → Site & Store Builder → Recently Viewed).",
							'uplifters-site-builder-blocks'
						) }
					</p>
				</PanelBody>

				<PanelBody
					title={__('Heading', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'heading'}
					onToggle={() => toggleSettingsPanel('heading')}
				>
					<ToggleControl
						label={__('Show Heading', 'uplifters-site-builder-blocks')}
						checked={Boolean(showHeading)}
						onChange={(value) => setAttributes({ showHeading: Boolean(value) })}
					/>

					{showHeading && (
						<>
							<TextControl
								label={__('Heading', 'uplifters-site-builder-blocks')}
								value={heading}
								placeholder={__('Recently viewed', 'uplifters-site-builder-blocks')}
								onChange={(value) => setAttributes({ heading: value })}
							/>

							<SelectControl
								label={__('Heading Level', 'uplifters-site-builder-blocks')}
								value={headingTag}
								options={[
									{ label: 'H2', value: 'h2' },
									{ label: 'H3', value: 'h3' },
									{ label: 'H4', value: 'h4' },
								]}
								onChange={(value) => setAttributes({ headingTag: value })}
							/>
						</>
					)}
				</PanelBody>

				{!compact && (
					<PanelBody
						title={__('Card Content', 'uplifters-site-builder-blocks')}
						initialOpen={false}
						opened={openSettingsPanel === 'content'}
						onToggle={() => toggleSettingsPanel('content')}
					>
						{CONTENT_TOGGLES.map(({ attribute, label }) => (
							<ToggleControl
								key={attribute}
								label={label}
								checked={shown(attribute)}
								onChange={(value) => setResponsiveValue(attributes, setAttributes, attribute, device, Boolean(value))}
							/>
						))}
					</PanelBody>
				)}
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
							{ label: __('Grid', 'uplifters-site-builder-blocks'), value: 'grid' },
							{ label: __('Compact list', 'uplifters-site-builder-blocks'), value: 'list' },
						]}
						onChange={(value) => setAttributes({ layout: value })}
					/>

					{rangeControl(__('Columns', 'uplifters-site-builder-blocks'), 'columns', columns, 4, 1, 6)}
					{rangeControl(__('Gap (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 24, 0, 80)}
				</PanelBody>

				<PanelBody
					title={__('Card', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'card'}
					onToggle={() => toggleStylesPanel('card')}
				>
					<SelectControl
						label={__('Card Style', 'uplifters-site-builder-blocks')}
						value={cardStyle}
						options={[
							{ label: __('Classic', 'uplifters-site-builder-blocks'), value: 'classic' },
							{ label: __('Minimal', 'uplifters-site-builder-blocks'), value: 'minimal' },
							{ label: __('Boxed', 'uplifters-site-builder-blocks'), value: 'boxed' },
						]}
						onChange={applyCardStyle}
					/>

					{!compact && (
						<SelectControl
							label={__('Image Ratio', 'uplifters-site-builder-blocks')}
							value={imageRatio}
							options={RATIOS}
							onChange={(value) => setResponsiveValue(attributes, setAttributes, 'imageRatio', device, value)}
						/>
					)}

					<SelectControl
						label={__('Text Alignment', 'uplifters-site-builder-blocks')}
						value={contentAlign}
						options={[
							{ label: __('Left', 'uplifters-site-builder-blocks'), value: 'left' },
							{ label: __('Center', 'uplifters-site-builder-blocks'), value: 'center' },
							{ label: __('Right', 'uplifters-site-builder-blocks'), value: 'right' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'contentAlign', device, value)}
					/>

					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'cardBgColor', cardBgColor, '#ffffff')}
					{colorControl(__('Border', 'uplifters-site-builder-blocks'), 'cardBorderColor', cardBorderColor, '#e5e7eb')}
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'cardRadius', cardRadius, 12, 0, 60)}
					{rangeControl(__('Padding (px)', 'uplifters-site-builder-blocks'), 'cardPadding', cardPadding, 16, 0, 60)}
				</PanelBody>

				<PanelBody
					title={__('Title and Price', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'title'}
					onToggle={() => toggleStylesPanel('title')}
				>
					<ResponsiveFontFamilyControl
						label={__('Title Font Family', 'uplifters-site-builder-blocks')}
						device={device}
						attributes={attributes}
						setAttributes={setAttributes}
						attributeName="titleFontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>

					{rangeControl(__('Title Size (px)', 'uplifters-site-builder-blocks'), 'titleFontSize', titleFontSize, 16, 10, 48)}

					<SelectControl
						label={__('Title Weight', 'uplifters-site-builder-blocks')}
						value={titleFontWeight}
						options={weightOptions}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'titleFontWeight', device, value)}
					/>

					{colorControl(__('Title', 'uplifters-site-builder-blocks'), 'titleColor', titleColor, '#111827')}
					{rangeControl(__('Price Size (px)', 'uplifters-site-builder-blocks'), 'priceFontSize', priceFontSize, 15, 10, 40)}
					{colorControl(__('Price', 'uplifters-site-builder-blocks'), 'priceColor', priceColor, '#111827')}
					{colorControl(__('Stars', 'uplifters-site-builder-blocks'), 'ratingColor', ratingColor, '#f59e0b')}
				</PanelBody>

				{!compact && (
					<PanelBody
						title={__('Badge and Button', 'uplifters-site-builder-blocks')}
						initialOpen={false}
						opened={openStylesPanel === 'button'}
						onToggle={() => toggleStylesPanel('button')}
					>
						{colorControl(__('Badge', 'uplifters-site-builder-blocks'), 'badgeBgColor', badgeBgColor, '#dc2626')}
						{colorControl(__('Badge Text', 'uplifters-site-builder-blocks'), 'badgeTextColor', badgeTextColor, '#ffffff')}
						{colorControl(__('Button', 'uplifters-site-builder-blocks'), 'buttonBgColor', buttonBgColor, '#111827')}
						{colorControl(__('Button Text', 'uplifters-site-builder-blocks'), 'buttonTextColor', buttonTextColor, '#ffffff')}
						{rangeControl(__('Button Font Size (px)', 'uplifters-site-builder-blocks'), 'buttonFontSize', buttonFontSize, 14, 10, 30)}
						{rangeControl(__('Button Radius (px)', 'uplifters-site-builder-blocks'), 'buttonRadius', buttonRadius, 8, 0, 60)}
					</PanelBody>
				)}

				{showHeading && (
					<PanelBody
						title={__('Heading', 'uplifters-site-builder-blocks')}
						initialOpen={false}
						opened={openStylesPanel === 'heading'}
						onToggle={() => toggleStylesPanel('heading')}
					>
						<SelectControl
							label={__('Alignment', 'uplifters-site-builder-blocks')}
							value={headingAlign}
							options={[
								{ label: __('Left', 'uplifters-site-builder-blocks'), value: 'left' },
								{ label: __('Center', 'uplifters-site-builder-blocks'), value: 'center' },
								{ label: __('Right', 'uplifters-site-builder-blocks'), value: 'right' },
							]}
							onChange={(value) => setResponsiveValue(attributes, setAttributes, 'headingAlign', device, value)}
						/>

						<ResponsiveFontFamilyControl
							label={__('Font Family', 'uplifters-site-builder-blocks')}
							device={device}
							attributes={attributes}
							setAttributes={setAttributes}
							attributeName="headingFontFamily"
							getResponsiveValue={getResponsiveValue}
							setResponsiveValue={setResponsiveValue}
						/>

						{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'headingFontSize', headingFontSize, 26, 12, 60)}

						<SelectControl
							label={__('Weight', 'uplifters-site-builder-blocks')}
							value={headingFontWeight}
							options={weightOptions}
							onChange={(value) => setResponsiveValue(attributes, setAttributes, 'headingFontWeight', device, value)}
						/>

						{colorControl(__('Color', 'uplifters-site-builder-blocks'), 'headingColor', headingColor, '#111827')}
					</PanelBody>
				)}
			</InspectorControls>

			<div {...blockProps}>
				{showHeading && (
					<HeadingTag
						className="uplifters-site-builder-blocks-recently-viewed__heading"
						style={{ textAlign: headingAlign, fontFamily: getFontFamilyCss(headingFontFamily), fontSize: `${headingFontSize}px`, fontWeight: headingFontWeight, color: headingColor }}
					>
						{heading || __('Recently viewed', 'uplifters-site-builder-blocks')}
					</HeadingTag>
				)}

				{loading && <div style={message}>{__('Loading products…', 'uplifters-site-builder-blocks')}</div>}

				{!loading && products.length === 0 && (
					<div style={message}>{__('Add products to the store to see a preview.', 'uplifters-site-builder-blocks')}</div>
				)}

				{!loading && products.length > 0 && (
					<ul
						className="uplifters-site-builder-blocks-recently-viewed__list"
						style={{ gridTemplateColumns: `repeat(${Math.max(1, columns)}, minmax(0, 1fr))`, gap: `${gap}px` }}
					>
						{products.map((product) => (
							<li key={product.id} className="uplifters-site-builder-blocks-recently-viewed__item" style={card}>
								{hasImage && (
									<div className="uplifters-site-builder-blocks-recently-viewed__media">
										<div className="uplifters-site-builder-blocks-recently-viewed__image" style={{ aspectRatio: imageRatio }}>
											{product.imageUrl ? (
												<img src={product.imageUrl} alt={product.imageAlt || product.name} style={{ height: imageRatio === 'auto' ? 'auto' : '100%' }} loading="lazy" />
											) : (
												<div className="uplifters-site-builder-blocks-recently-viewed__image-placeholder" />
											)}
										</div>

										{shown('showBadge') && (product.onSale || !product.inStock) && (
											<span
												className="uplifters-site-builder-blocks-recently-viewed__badge"
												style={{ position: 'absolute', top: '10px', left: '10px', backgroundColor: badgeBgColor, color: badgeTextColor }}
											>
												{product.inStock ? __('Sale', 'uplifters-site-builder-blocks') : __('Out of stock', 'uplifters-site-builder-blocks')}
											</span>
										)}

										{showWishlist && (
											<span className="uplifters-site-builder-blocks-recently-viewed__wishlist" aria-hidden="true">
												<svg viewBox="0 0 16 16" focusable="false">
													<path fillRule="evenodd" d={WISHLIST_ICON} />
												</svg>
											</span>
										)}
									</div>
								)}

								<div
									className="uplifters-site-builder-blocks-recently-viewed__body"
									style={{ padding: `${cardPadding}px`, ...(cardStyle === 'minimal' && !compact ? { paddingLeft: 0, paddingRight: 0 } : {}) }}
								>
									<h3
										className="uplifters-site-builder-blocks-recently-viewed__title"
										style={{ fontFamily: getFontFamilyCss(titleFontFamily), fontSize: `${titleFontSize}px`, fontWeight: titleFontWeight, color: titleColor }}
									>
										{product.name}
									</h3>

									{shown('showRating') && product.reviewCount > 0 && product.averageRating > 0 && (
										<div className="uplifters-site-builder-blocks-recently-viewed__rating">
											<span
												className="uplifters-site-builder-blocks-recently-viewed__stars"
												style={{
													'--uplifters-site-builder-blocks-product-rating': `${Math.round((product.averageRating / 5) * 10000) / 100}%`,
													'--uplifters-site-builder-blocks-product-rating-color': ratingColor,
												}}
											/>
										</div>
									)}

									{shown('showPrice') && product.priceHtml && (
										<RawHTML
											className="uplifters-site-builder-blocks-recently-viewed__price"
											style={{ fontSize: `${priceFontSize}px`, color: priceColor }}
										>
											{product.priceHtml}
										</RawHTML>
									)}

									{shown('showButton') && (
										<div className="uplifters-site-builder-blocks-recently-viewed__actions">
											<span className="uplifters-site-builder-blocks-recently-viewed__button" style={button}>
												{product.addToCartText || __('Add to cart', 'uplifters-site-builder-blocks')}
											</span>
										</div>
									)}
								</div>
							</li>
						))}
					</ul>
				)}

				<p className="uplifters-site-builder-blocks-recently-viewed__help">
					{__('The newest products stand in here. On the site each shopper sees the products they viewed, and the block stays hidden until there are some.', 'uplifters-site-builder-blocks')}
				</p>
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="recently-viewed" /> : <Editor {...props} />;
}
