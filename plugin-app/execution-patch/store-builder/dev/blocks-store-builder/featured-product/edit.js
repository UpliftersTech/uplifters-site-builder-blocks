import './editor.scss';
import ChooseBlock from './choose-block';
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
	ComboboxControl,
	Button,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { useDebounce } from '@wordpress/compose';
import { __, sprintf } from '@wordpress/i18n';
import {
	RawHTML,
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import {
	fetchFeaturedProduct,
	fetchSaleCountdown,
	searchFeaturedProducts,
	getBadgeLabel,
} from '../../api-requests';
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

const SHOW_TOGGLES = [
	{ attribute: 'showImage', label: __('Image', 'uplifters-site-builder-blocks') },
	{ attribute: 'showBadge', label: __('Sale Badge', 'uplifters-site-builder-blocks') },
	{ attribute: 'showTitle', label: __('Title', 'uplifters-site-builder-blocks') },
	{ attribute: 'showRating', label: __('Rating', 'uplifters-site-builder-blocks') },
	{ attribute: 'showPrice', label: __('Price and Saving', 'uplifters-site-builder-blocks') },
	{ attribute: 'showDescription', label: __('Short Description', 'uplifters-site-builder-blocks') },
	{ attribute: 'showButton', label: __('Add to Cart Button', 'uplifters-site-builder-blocks') },
];

// countdown-clock.js's numbers(), for the preview.
const countdownNumbers = (left) => ({
	days: String(Math.floor(left / 86400)),
	hours: String(Math.floor((left % 86400) / 3600)).padStart(2, '0'),
	minutes: String(Math.floor((left % 3600) / 60)).padStart(2, '0'),
	seconds: String(left % 60).padStart(2, '0'),
});

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		source = 'featured',
		showImage = true,
		showTitle = true,
		showPrice = true,
		showRating = true,
		showDescription = true,
		showButton = true,
		showBadge = true,
		showCountdown = false,
		buttonText = '',
		imageFit = 'cover',
	} = attributes;

	const number = Number(attributes.number) || 3;
	const descriptionLength = Number(attributes.descriptionLength) || 24;
	const productIds = useMemo(
		() => (Array.isArray(attributes.productIds) ? attributes.productIds.map(Number) : []),
		[attributes.productIds]
	);
	const productKey = productIds.join(',');

	const columns = Number(getResponsiveValue(attributes, 'columns', device, 3)) || 3;
	const layout = getResponsiveValue(attributes, 'layout', device, 'stacked');
	const imageHeight = Number(getResponsiveValue(attributes, 'imageHeight', device, 320)) || 320;
	const imageWidth = Number(getResponsiveValue(attributes, 'imageWidth', device, 50)) || 50;
	const gap = Number(getResponsiveValue(attributes, 'gap', device, 24));
	const padding = Number(getResponsiveValue(attributes, 'padding', device, 24));
	const cardRadius = Number(getResponsiveValue(attributes, 'cardRadius', device, 16));
	const cardBgColor = getResponsiveValue(attributes, 'cardBgColor', device, '#ffffff');
	const cardBorderColor = getResponsiveValue(attributes, 'cardBorderColor', device, '#e5e7eb');
	const imageBgColor = getResponsiveValue(attributes, 'imageBgColor', device, '#f3f4f6');
	const overlayColor = getResponsiveValue(attributes, 'overlayColor', device, '#111827');
	const overlayOpacity = Number(getResponsiveValue(attributes, 'overlayOpacity', device, 55));
	const overlayTextColor = getResponsiveValue(attributes, 'overlayTextColor', device, '#ffffff');
	const contentAlign = getResponsiveValue(attributes, 'contentAlign', device, 'left');
	const titleFontFamily = getResponsiveValue(attributes, 'titleFontFamily', device, 'inherit');
	const titleFontSize = Number(getResponsiveValue(attributes, 'titleFontSize', device, 22)) || 22;
	const titleFontWeight = String(getResponsiveValue(attributes, 'titleFontWeight', device, '700'));
	const titleColor = getResponsiveValue(attributes, 'titleColor', device, '#111827');
	const textFontSize = Number(getResponsiveValue(attributes, 'textFontSize', device, 15)) || 15;
	const textColor = getResponsiveValue(attributes, 'textColor', device, '#4b5563');
	const priceFontSize = Number(getResponsiveValue(attributes, 'priceFontSize', device, 20)) || 20;
	const priceColor = getResponsiveValue(attributes, 'priceColor', device, '#111827');
	const saleColor = getResponsiveValue(attributes, 'saleColor', device, '#dc2626');
	const ratingColor = getResponsiveValue(attributes, 'ratingColor', device, '#f59e0b');
	const badgeBgColor = getResponsiveValue(attributes, 'badgeBgColor', device, '#dc2626');
	const badgeTextColor = getResponsiveValue(attributes, 'badgeTextColor', device, '#ffffff');
	const buttonBgColor = getResponsiveValue(attributes, 'buttonBgColor', device, '#111827');
	const buttonTextColor = getResponsiveValue(attributes, 'buttonTextColor', device, '#ffffff');
	const buttonFontSize = Number(getResponsiveValue(attributes, 'buttonFontSize', device, 15)) || 15;
	const buttonRadius = Number(getResponsiveValue(attributes, 'buttonRadius', device, 8));

	const [products, setProducts] = useState([]);
	const [loading, setLoading] = useState(true);
	const [ends, setEnds] = useState({});
	const [search, setSearch] = useState('');
	const [searchResults, setSearchResults] = useState([]);
	const [names, setNames] = useState({});
	const debouncedSetSearch = useDebounce(setSearch, 300);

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

		fetchFeaturedProduct({ source, productIds, number })
			.then((data) => {
				if (alive) {
					const list = Array.isArray(data) ? data : [];

					setProducts(list);
					setNames((current) => ({ ...current, ...Object.fromEntries(list.map((item) => [item.id, item.name])) }));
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
		// productKey stands in for productIds, whose identity changes on every
		// render.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [source, productKey, number]);

	// When the scheduled sales end, as ProductSale works it out for render.php.
	useEffect(() => {
		let alive = true;
		const onSale = products.filter((product) => product.onSale);

		if (!showCountdown || onSale.length === 0) {
			setEnds({});
			return undefined;
		}

		Promise.all(
			onSale.map((product) =>
				fetchSaleCountdown({ productId: product.id })
					.then((data) => [product.id, Number(data?.end) || 0])
					.catch(() => [product.id, 0])
			)
		).then((pairs) => {
			if (alive) {
				setEnds(Object.fromEntries(pairs));
			}
		});

		return () => {
			alive = false;
		};
	}, [products, showCountdown]);

	useEffect(() => {
		let alive = true;

		if (source !== 'picked') {
			return undefined;
		}

		searchFeaturedProducts(search)
			.then((data) => {
				if (alive) {
					setSearchResults(Array.isArray(data) ? data : []);
					setNames((current) => ({ ...current, ...Object.fromEntries((data || []).map((item) => [item.id, item.name])) }));
				}
			})
			.catch(() => {
				if (alive) {
					setSearchResults([]);
				}
			});

		return () => {
			alive = false;
		};
	}, [search, source]);

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 600', 'uplifters-site-builder-blocks'), color: '#4b5563' },
			{ name: __('Gray 200', 'uplifters-site-builder-blocks'), color: '#e5e7eb' },
			{ name: __('Gray 100', 'uplifters-site-builder-blocks'), color: '#f3f4f6' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Red 600', 'uplifters-site-builder-blocks'), color: '#dc2626' },
			{ name: __('Amber 500', 'uplifters-site-builder-blocks'), color: '#f59e0b' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-featured-product',
			'uplifters-site-builder-blocks-featured-product--editor',
			`uplifters-site-builder-blocks-featured-product--device-${device}`,
		].join(' '),
	});

	const addProduct = (value) => {
		const id = Number(value) || 0;

		if (id && !productIds.includes(id)) {
			setAttributes({ productIds: [...productIds, id] });
		}
	};

	const moveProduct = (index, step) => {
		const next = [...productIds];
		const target = index + step;

		if (target < 0 || target >= next.length) {
			return;
		}

		[next[index], next[target]] = [next[target], next[index]];
		setAttributes({ productIds: next });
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
				const amount = Number(next);

				setResponsiveValue(
					attributes,
					setAttributes,
					attributeName,
					device,
					Number.isFinite(amount) ? amount : fallback
				);
			}}
			min={min}
			max={max}
			step={1}
		/>
	);

	const message = { textAlign: 'center', padding: '40px 0', color: '#6b7280' };
	const overlay = layout === 'overlay';
	const side = layout === 'image-left' || layout === 'image-right';
	const shownToggles = { showImage, showTitle, showPrice, showRating, showDescription, showButton, showBadge };
	const now = Math.floor(Date.now() / 1000);

	const itemStyle = {
		flexDirection: { 'image-left': 'row', 'image-right': 'row-reverse', overlay: 'column', stacked: 'column' }[layout] || 'column',
		borderRadius: `${cardRadius}px`,
		backgroundColor: cardBgColor,
		borderColor: cardBorderColor,
		textAlign: contentAlign,
		...(overlay ? { minHeight: `${imageHeight}px`, justifyContent: 'flex-end', color: overlayTextColor } : {}),
	};

	let mediaStyle = { width: '100%', height: `${imageHeight}px`, backgroundColor: imageBgColor };
	if (overlay) {
		mediaStyle = { position: 'absolute', inset: 0, zIndex: -1, backgroundColor: imageBgColor };
	} else if (side) {
		mediaStyle = { flex: `0 0 ${imageWidth}%`, minHeight: `${imageHeight}px`, backgroundColor: imageBgColor };
	}

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Products', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'products'}
					onToggle={() => toggleSettingsPanel('products')}
				>
					<SelectControl
						label={__('Show', 'uplifters-site-builder-blocks')}
						value={source}
						options={[
							{ label: __('Newest featured products', 'uplifters-site-builder-blocks'), value: 'featured' },
							{ label: __('Newest products on sale', 'uplifters-site-builder-blocks'), value: 'on-sale' },
							{ label: __('Hand-picked products', 'uplifters-site-builder-blocks'), value: 'picked' },
						]}
						help={source === 'featured' ? __('The products marked with a star under Products in WooCommerce.', 'uplifters-site-builder-blocks') : undefined}
						onChange={(value) => setAttributes({ source: value })}
					/>

					{source === 'picked' && (
						<>
							<ComboboxControl
								label={__('Add a Product', 'uplifters-site-builder-blocks')}
								value={null}
								options={searchResults
									.filter((item) => !productIds.includes(item.id))
									.map((item) => ({ value: String(item.id), label: item.name }))}
								onFilterValueChange={debouncedSetSearch}
								onChange={addProduct}
							/>

							<ul className="uplifters-site-builder-blocks-featured-product__picked">
								{productIds.map((id, index) => (
									<li key={id}>
										<span>{names[id] || sprintf(/* translators: %d: product id. */ __('Product #%d', 'uplifters-site-builder-blocks'), id)}</span>
										<Button size="small" icon="arrow-up-alt2" label={__('Move up', 'uplifters-site-builder-blocks')} disabled={index === 0} onClick={() => moveProduct(index, -1)} />
										<Button size="small" icon="arrow-down-alt2" label={__('Move down', 'uplifters-site-builder-blocks')} disabled={index === productIds.length - 1} onClick={() => moveProduct(index, 1)} />
										<Button size="small" icon="no-alt" label={__('Remove', 'uplifters-site-builder-blocks')} onClick={() => setAttributes({ productIds: productIds.filter((item) => item !== id) })} />
									</li>
								))}
							</ul>
						</>
					)}

					<RangeControl
						label={__('Number of Products', 'uplifters-site-builder-blocks')}
						value={number}
						onChange={(value) => setAttributes({ number: Number(value) || 3 })}
						min={1}
						max={12}
						step={1}
					/>
				</PanelBody>

				<PanelBody
					title={__('Card Content', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'cardContent'}
					onToggle={() => toggleSettingsPanel('cardContent')}
				>
					{SHOW_TOGGLES.map(({ attribute, label }) => (
						<ToggleControl
							key={attribute}
							label={label}
							checked={Boolean(shownToggles[attribute])}
							onChange={(value) => setAttributes({ [attribute]: Boolean(value) })}
						/>
					))}

					<ToggleControl
						label={__('Sale Countdown', 'uplifters-site-builder-blocks')}
						help={__('Time left on a product\'s scheduled sale (Sale price dates → To). Products without an end date show none.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showCountdown)}
						onChange={(value) => setAttributes({ showCountdown: Boolean(value) })}
					/>

					{showDescription && (
						<RangeControl
							label={__('Description Length (words)', 'uplifters-site-builder-blocks')}
							value={descriptionLength}
							onChange={(value) => setAttributes({ descriptionLength: Number(value) || 24 })}
							min={5}
							max={120}
							step={1}
						/>
					)}

					{showButton && (
						<TextControl
							label={__('Button Text', 'uplifters-site-builder-blocks')}
							help={__('For simple products. Leave empty for WooCommerce\'s own; variable products always say "Select options".', 'uplifters-site-builder-blocks')}
							value={buttonText}
							placeholder={__('Add to cart', 'uplifters-site-builder-blocks')}
							onChange={(value) => setAttributes({ buttonText: value })}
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
					{rangeControl(__('Columns', 'uplifters-site-builder-blocks'), 'columns', columns, 3, 1, 4)}

					<SelectControl
						label={__('Layout', 'uplifters-site-builder-blocks')}
						value={layout}
						options={[
							{ label: __('Stacked: image above the text', 'uplifters-site-builder-blocks'), value: 'stacked' },
							{ label: __('Image left, text beside it', 'uplifters-site-builder-blocks'), value: 'image-left' },
							{ label: __('Image right, text beside it', 'uplifters-site-builder-blocks'), value: 'image-right' },
							{ label: __('Text over the image', 'uplifters-site-builder-blocks'), value: 'overlay' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'layout', device, value)}
					/>

					{rangeControl(side ? __('Minimum Height (px)', 'uplifters-site-builder-blocks') : __('Image Height (px)', 'uplifters-site-builder-blocks'), 'imageHeight', imageHeight, 320, 120, 900)}
					{side && rangeControl(__('Image Width (%)', 'uplifters-site-builder-blocks'), 'imageWidth', imageWidth, 50, 20, 80)}
					{rangeControl(__('Gap (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 24, 0, 80)}
				</PanelBody>

				<PanelBody
					title={__('Image', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'image'}
					onToggle={() => toggleStylesPanel('image')}
				>
					<SelectControl
						label={__('Image Fit', 'uplifters-site-builder-blocks')}
						value={imageFit}
						options={[
							{ label: __('Cover the area', 'uplifters-site-builder-blocks'), value: 'cover' },
							{ label: __('Show the whole image', 'uplifters-site-builder-blocks'), value: 'contain' },
						]}
						onChange={(value) => setAttributes({ imageFit: value })}
					/>

					{colorControl(__('Image Background', 'uplifters-site-builder-blocks'), 'imageBgColor', imageBgColor, '#f3f4f6')}
					{colorControl(__('Overlay (text over the image)', 'uplifters-site-builder-blocks'), 'overlayColor', overlayColor, '#111827')}
					{rangeControl(__('Overlay Opacity (%)', 'uplifters-site-builder-blocks'), 'overlayOpacity', overlayOpacity, 55, 0, 100)}
					{colorControl(__('Text over the Image', 'uplifters-site-builder-blocks'), 'overlayTextColor', overlayTextColor, '#ffffff')}
				</PanelBody>

				<PanelBody
					title={__('Card', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'card'}
					onToggle={() => toggleStylesPanel('card')}
				>
					<SelectControl
						label={__('Content Alignment', 'uplifters-site-builder-blocks')}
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
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'cardRadius', cardRadius, 16, 0, 60)}
					{rangeControl(__('Padding (px)', 'uplifters-site-builder-blocks'), 'padding', padding, 24, 0, 80)}
				</PanelBody>

				<PanelBody
					title={__('Typography', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'type'}
					onToggle={() => toggleStylesPanel('type')}
				>
					<ResponsiveFontFamilyControl
						label={__('Title Font', 'uplifters-site-builder-blocks')}
						device={device}
						attributes={attributes}
						setAttributes={setAttributes}
						attributeName="titleFontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>

					{rangeControl(__('Title Size (px)', 'uplifters-site-builder-blocks'), 'titleFontSize', titleFontSize, 22, 12, 72)}

					<SelectControl
						label={__('Title Weight', 'uplifters-site-builder-blocks')}
						value={titleFontWeight}
						options={[
							{ label: __('Regular', 'uplifters-site-builder-blocks'), value: '400' },
							{ label: __('Medium', 'uplifters-site-builder-blocks'), value: '500' },
							{ label: __('Semi Bold', 'uplifters-site-builder-blocks'), value: '600' },
							{ label: __('Bold', 'uplifters-site-builder-blocks'), value: '700' },
							{ label: __('Extra Bold', 'uplifters-site-builder-blocks'), value: '800' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'titleFontWeight', device, value)}
					/>

					{colorControl(__('Title Color', 'uplifters-site-builder-blocks'), 'titleColor', titleColor, '#111827')}
					{rangeControl(__('Description Size (px)', 'uplifters-site-builder-blocks'), 'textFontSize', textFontSize, 15, 10, 32)}
					{colorControl(__('Description Color', 'uplifters-site-builder-blocks'), 'textColor', textColor, '#4b5563')}
					{rangeControl(__('Price Size (px)', 'uplifters-site-builder-blocks'), 'priceFontSize', priceFontSize, 20, 10, 48)}
					{colorControl(__('Price Color', 'uplifters-site-builder-blocks'), 'priceColor', priceColor, '#111827')}
					{colorControl(__('Sale Price and Saving', 'uplifters-site-builder-blocks'), 'saleColor', saleColor, '#dc2626')}
					{colorControl(__('Star Color', 'uplifters-site-builder-blocks'), 'ratingColor', ratingColor, '#f59e0b')}
				</PanelBody>

				<PanelBody
					title={__('Badge and Button', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'button'}
					onToggle={() => toggleStylesPanel('button')}
				>
					{colorControl(__('Badge Background', 'uplifters-site-builder-blocks'), 'badgeBgColor', badgeBgColor, '#dc2626')}
					{colorControl(__('Badge Text', 'uplifters-site-builder-blocks'), 'badgeTextColor', badgeTextColor, '#ffffff')}
					{colorControl(__('Button Background', 'uplifters-site-builder-blocks'), 'buttonBgColor', buttonBgColor, '#111827')}
					{colorControl(__('Button Text', 'uplifters-site-builder-blocks'), 'buttonTextColor', buttonTextColor, '#ffffff')}
					{rangeControl(__('Button Text Size (px)', 'uplifters-site-builder-blocks'), 'buttonFontSize', buttonFontSize, 15, 10, 30)}
					{rangeControl(__('Button Corner Radius (px)', 'uplifters-site-builder-blocks'), 'buttonRadius', buttonRadius, 8, 0, 999)}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				{loading && <div style={message}>{__('Loading products…', 'uplifters-site-builder-blocks')}</div>}

				{!loading && products.length === 0 && (
					<div style={message}>
						{({ picked: __('Add the products to show in the block settings.', 'uplifters-site-builder-blocks'), featured: __('No featured products yet: mark products with the star under Products in WooCommerce. Until then the block shows nothing on the site.', 'uplifters-site-builder-blocks') })[source] ?? __('No products on sale yet, so the block shows nothing on the site.', 'uplifters-site-builder-blocks')}
					</div>
				)}

				{!loading && products.length > 0 && (
					<ul
						className="uplifters-site-builder-blocks-featured-product__list"
						style={{ gridTemplateColumns: `repeat(${Math.max(1, columns)}, minmax(0, 1fr))`, gap: `${gap}px` }}
					>
						{products.map((product) => {
							const left = showCountdown && ends[product.id] ? Math.max(0, ends[product.id] - now) : 0;
							const parts = countdownNumbers(left);
							const badge = showBadge && product.onSale ? getBadgeLabel('sale', {}, 'percent', product) : '';
							const ratingPercent = Math.round((product.averageRating / 5) * 10000) / 100;

							return (
								<li key={product.id} className="uplifters-site-builder-blocks-featured-product__item" style={itemStyle}>
									{showImage && (
										<div className="uplifters-site-builder-blocks-featured-product__media" style={mediaStyle}>
											<span className="uplifters-site-builder-blocks-featured-product__image">
												{product.imageLarge || product.imageUrl ? (
													<img
														src={product.imageLarge || product.imageUrl}
														srcSet={product.imageSrcset || undefined}
														sizes={product.imageSrcset ? `${Math.ceil(100 / Math.max(1, columns))}vw` : undefined}
														alt={product.imageAlt || product.name}
														style={{ objectFit: imageFit, ...(side ? { position: 'absolute', inset: 0 } : {}) }}
													/>
												) : (
													<span className="uplifters-site-builder-blocks-featured-product__placeholder" />
												)}
											</span>

											{overlay && (
												<span
													className="uplifters-site-builder-blocks-featured-product__shade"
													style={{ display: 'block', backgroundColor: overlayColor, opacity: overlayOpacity / 100 }}
												/>
											)}

											{badge && (
												<span className="uplifters-site-builder-blocks-featured-product__badge" style={{ backgroundColor: badgeBgColor, color: badgeTextColor }}>
													{badge}
												</span>
											)}
										</div>
									)}

									<div
										className="uplifters-site-builder-blocks-featured-product__body"
										style={{ padding: `${padding}px`, alignItems: JUSTIFY[contentAlign], ...(overlay ? { flex: '0 0 auto' } : {}) }}
									>
										{!showImage && badge && (
											<span className="uplifters-site-builder-blocks-featured-product__badge is-inline" style={{ backgroundColor: badgeBgColor, color: badgeTextColor }}>
												{badge}
											</span>
										)}

										{showTitle && (
											<h3
												className="uplifters-site-builder-blocks-featured-product__title"
												style={{ fontFamily: getFontFamilyCss(titleFontFamily), fontSize: `${titleFontSize}px`, fontWeight: titleFontWeight, color: overlay ? 'inherit' : titleColor }}
											>
												{product.name}
											</h3>
										)}

										{showRating && product.reviewCount > 0 && product.averageRating > 0 && (
											<div className="uplifters-site-builder-blocks-featured-product__rating">
												<span
													className="uplifters-site-builder-blocks-featured-product__stars"
													style={{ '--uplifters-site-builder-blocks-product-rating': `${ratingPercent}%`, '--uplifters-site-builder-blocks-product-rating-color': ratingColor }}
												/>
											</div>
										)}

										{showPrice && product.priceHtml && (
											<div
												className="uplifters-site-builder-blocks-featured-product__price"
												style={{ fontSize: `${priceFontSize}px`, color: overlay ? 'inherit' : priceColor, '--uplifters-site-builder-blocks-featured-product-sale': saleColor }}
											>
												<RawHTML className="uplifters-site-builder-blocks-featured-product__amount">{product.priceHtml}</RawHTML>

												{product.salePercent > 0 && (
													<span className="uplifters-site-builder-blocks-featured-product__savings" style={{ color: saleColor }}>
														{sprintf(
															/* translators: %d: discount percentage. */
															__('Save %d%%', 'uplifters-site-builder-blocks'),
															product.salePercent
														)}
													</span>
												)}
											</div>
										)}

										{left > 0 && (
											<p className="uplifters-site-builder-blocks-featured-product__countdown">
												<span>{__('Sale ends in', 'uplifters-site-builder-blocks')}</span>
												{[
													['days', __('Days', 'uplifters-site-builder-blocks')],
													['hours', __('Hours', 'uplifters-site-builder-blocks')],
													['minutes', __('Min', 'uplifters-site-builder-blocks')],
													['seconds', __('Sec', 'uplifters-site-builder-blocks')],
												].map(([unit, word]) => (
													<span key={unit} className="uplifters-site-builder-blocks-featured-product__unit">
														<span className="uplifters-site-builder-blocks-featured-product__number">{parts[unit]}</span>
														<span className="uplifters-site-builder-blocks-featured-product__unit-label">{word}</span>
													</span>
												))}
											</p>
										)}

										{showDescription && product.shortDescription && (
											<p
												className="uplifters-site-builder-blocks-featured-product__description"
												style={{ fontSize: `${textFontSize}px`, color: overlay ? 'inherit' : textColor }}
											>
												{product.shortDescription.split(/\s+/).slice(0, descriptionLength).join(' ')}
												{product.shortDescription.split(/\s+/).length > descriptionLength ? '…' : ''}
											</p>
										)}

										{showButton && (
											<div className="uplifters-site-builder-blocks-featured-product__actions">
												{product.inStock ? (
													<span
														className="uplifters-site-builder-blocks-featured-product__button"
														style={{ backgroundColor: buttonBgColor, color: buttonTextColor, fontSize: `${buttonFontSize}px`, borderRadius: `${buttonRadius}px` }}
													>
														{product.type === 'simple' && buttonText.trim() ? buttonText.trim() : product.addToCartText || __('Add to cart', 'uplifters-site-builder-blocks')}
													</span>
												) : (
													<p className="uplifters-site-builder-blocks-featured-product__stock">{__('Out of stock', 'uplifters-site-builder-blocks')}</p>
												)}
											</div>
										)}
									</div>
								</li>
							);
						})}
					</ul>
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	if (props.attributes.preview) {
		return <InserterPreview type="featured-product" />;
	}

	if (props.attributes.chooseOnInsert) {
		return <ChooseBlock clientId={props.clientId} setAttributes={props.setAttributes} />;
	}

	return <Editor {...props} />;
}
