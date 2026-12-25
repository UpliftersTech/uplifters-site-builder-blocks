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
	CheckboxControl,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { __, sprintf } from '@wordpress/i18n';
import {
	RawHTML,
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import {
	fetchListingProducts,
	fetchProductCategories,
	fetchProductTags,
	flattenTerms,
	getBadgeState,
	getBadgeLabel,
} from '../../api-requests';
import { ResponsiveFontFamilyControl, getFontFamilyCss } from '../../../../../dev-focal/editor-panel/inspector-panel/fonts-family/font-family-control';
import { useGlobalResponsiveDevice } from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/responsive-device-register';

// WhatsApp's glyph, as ContactChannels::ICONS prints it on the cards.
const WHATSAPP_ICON = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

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

const JUSTIFY = {
	left: 'flex-start',
	center: 'center',
	right: 'flex-end',
};

// ProductQuery::QUERY_TYPES.
const QUERY_TYPES = [
	{ label: __('Latest', 'uplifters-site-builder-blocks'), value: 'latest' },
	{ label: __('Category', 'uplifters-site-builder-blocks'), value: 'category' },
	{ label: __('Tag', 'uplifters-site-builder-blocks'), value: 'tag' },
	{ label: __('On Sale', 'uplifters-site-builder-blocks'), value: 'on-sale' },
	{ label: __('Featured', 'uplifters-site-builder-blocks'), value: 'featured' },
	{ label: __('Best-selling', 'uplifters-site-builder-blocks'), value: 'best-selling' },
	{ label: __('Top Rated', 'uplifters-site-builder-blocks'), value: 'top-rated' },
];

// ProductQuery::ORDERING.
const ORDER_OPTIONS = [
	{ label: __('Newest', 'uplifters-site-builder-blocks'), value: 'date' },
	{ label: __('Popularity (sales)', 'uplifters-site-builder-blocks'), value: 'popularity' },
	{ label: __('Average rating', 'uplifters-site-builder-blocks'), value: 'rating' },
	{ label: __('Price: low to high', 'uplifters-site-builder-blocks'), value: 'price' },
	{ label: __('Price: high to low', 'uplifters-site-builder-blocks'), value: 'price-desc' },
	{ label: __('Name', 'uplifters-site-builder-blocks'), value: 'title' },
	{ label: __('Custom order', 'uplifters-site-builder-blocks'), value: 'menu_order' },
	{ label: __('Random', 'uplifters-site-builder-blocks'), value: 'rand' },
];

const RATIOS = [
	{ label: __('Square (1:1)', 'uplifters-site-builder-blocks'), value: '1/1' },
	{ label: __('Portrait (4:5)', 'uplifters-site-builder-blocks'), value: '4/5' },
	{ label: __('Portrait (3:4)', 'uplifters-site-builder-blocks'), value: '3/4' },
	{ label: __('Landscape (4:3)', 'uplifters-site-builder-blocks'), value: '4/3' },
	{ label: __('Wide (16:9)', 'uplifters-site-builder-blocks'), value: '16/9' },
	{ label: __('Original', 'uplifters-site-builder-blocks'), value: 'auto' },
];

// ProductCard::SHADOWS.
const SHADOWS = {
	none: 'none',
	soft: '0 4px 14px rgba(17,24,39,.08)',
	strong: '0 10px 30px rgba(17,24,39,.16)',
};

// What each card style sets, as a starting point the colors below can change.
const CARD_PRESETS = {
	classic: { cardBgColor: '#ffffff', cardBorderColor: '#e5e7eb', cardRadius: 12, cardPadding: 16, cardShadow: 'none' },
	minimal: { cardBgColor: 'rgba(0,0,0,0)', cardBorderColor: 'rgba(0,0,0,0)', cardRadius: 0, cardPadding: 12, cardShadow: 'none' },
	boxed: { cardBgColor: '#f9fafb', cardBorderColor: '#e5e7eb', cardRadius: 16, cardPadding: 20, cardShadow: 'soft' },
};

// Responsive on/off parts of a card, in the order they appear in it.
const CONTENT_TOGGLES = [
	{ attribute: 'showImage', label: __('Image', 'uplifters-site-builder-blocks') },
	{ attribute: 'showBadge', label: __('Sale Badge', 'uplifters-site-builder-blocks') },
	{ attribute: 'showTitle', label: __('Title', 'uplifters-site-builder-blocks') },
	{ attribute: 'showRating', label: __('Rating', 'uplifters-site-builder-blocks') },
	{ attribute: 'showPrice', label: __('Price', 'uplifters-site-builder-blocks') },
	{ attribute: 'showButton', label: __('Add to Cart Button', 'uplifters-site-builder-blocks') },
];

// Same path data ProductCard::WISHLIST_ICON prints for the wishlist heart.
const WISHLIST_ICON = 'm8 2.748-.717-.737C5.6.281 2.514.878 1.4 3.053c-.523 1.023-.641 2.5.314 4.385.92 1.815 2.834 3.989 6.286 6.357 3.452-2.368 5.365-4.542 6.286-6.357.955-1.886.838-3.362.314-4.385C13.486.878 10.4.28 8.717 2.01zM8 15C-7.333 4.868 3.279-3.04 7.824 1.143q.09.083.176.171a3 3 0 0 1 .176-.17C12.72-3.042 23.333 4.867 8 15';

function TermList({ label, terms, selected, onToggle, emptyText }) {
	return (
		<div className="uplifters-site-builder-blocks-product-carousel__term-list" role="group" aria-label={label}>
			{terms.length === 0 && (
				<p className="uplifters-site-builder-blocks-product-carousel__term-empty">{emptyText}</p>
			)}

			{terms.map((term) => (
				<div key={term.id} style={{ paddingLeft: `${(term.depth || 0) * 14}px` }}>
					<CheckboxControl
						label={sprintf(
							/* translators: 1: term name, 2: number of products in it. */
							__('%1$s (%2$d)', 'uplifters-site-builder-blocks'),
							term.name,
							term.count
						)}
						checked={selected.includes(term.id)}
						onChange={(checked) => onToggle(term.id, checked)}
					/>
				</div>
			))}
		</div>
	);
}

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		queryType = 'latest',
		orderBy = 'date',
		slideBy = 'one',
		loop = true,
		arrowStyle = 'circle',
		arrowPosition = 'inside',
		dotStyle = 'dots',
		showWishlist = false,
		showWhatsApp = false,
		badgeType = 'sale',
		badgeSaleFormat = 'percent',
		cardStyle = 'classic',
		cardShadow = 'none',
		badgePosition = 'top-left',
		buttonStyle = 'filled',
	} = attributes;

	const perPage = Number(attributes.perPage) || 8;
	const badgeNewDays = Number(attributes.badgeNewDays) || 30;
	const categoryIds = useMemo(
		() => (Array.isArray(attributes.categoryIds) ? attributes.categoryIds.map(Number) : []),
		[attributes.categoryIds]
	);
	const tagIds = useMemo(
		() => (Array.isArray(attributes.tagIds) ? attributes.tagIds.map(Number) : []),
		[attributes.tagIds]
	);
	const categoryKey = categoryIds.join(',');
	const tagKey = tagIds.join(',');

	const columns = Number(getResponsiveValue(attributes, 'slidesPerView', device, 4)) || 4;
	const showArrows = getResponsiveValue(attributes, 'showArrows', device, true) !== false;
	const showDots = getResponsiveValue(attributes, 'showDots', device, true) !== false;
	const arrowBgColor = getResponsiveValue(attributes, 'arrowBgColor', device, '#ffffff');
	const arrowColor = getResponsiveValue(attributes, 'arrowColor', device, '#111827');
	const dotColor = getResponsiveValue(attributes, 'dotColor', device, '#d1d5db');
	const dotActiveColor = getResponsiveValue(attributes, 'dotActiveColor', device, '#111827');
	const gap = Number(getResponsiveValue(attributes, 'gap', device, 24));
	const imageRatio = getResponsiveValue(attributes, 'imageRatio', device, '1/1');
	const contentAlign = getResponsiveValue(attributes, 'contentAlign', device, 'left');
	const shown = (attribute) => getResponsiveValue(attributes, attribute, device, true) !== false;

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

	const [products, setProducts] = useState([]);
	const [loading, setLoading] = useState(true);
	const [categories, setCategories] = useState([]);
	const [tags, setTags] = useState([]);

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

		fetchListingProducts({ queryType, categoryIds, tagIds, orderBy, perPage, withFlags: true, newDays: badgeNewDays })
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
		// categoryKey and tagKey stand in for the id arrays, whose identity
		// changes on every render.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [queryType, categoryKey, tagKey, orderBy, perPage, badgeNewDays]);

	useEffect(() => {
		let alive = true;

		Promise.all([fetchProductCategories(), fetchProductTags()])
			.then(([categoryTerms, tagTerms]) => {
				if (alive) {
					setCategories(flattenTerms(Array.isArray(categoryTerms) ? categoryTerms : []));
					setTags(Array.isArray(tagTerms) ? tagTerms : []);
				}
			})
			.catch(() => {
				if (alive) {
					setCategories([]);
					setTags([]);
				}
			});

		return () => {
			alive = false;
		};
	}, []);

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 500', 'uplifters-site-builder-blocks'), color: '#6b7280' },
			{ name: __('Gray 200', 'uplifters-site-builder-blocks'), color: '#e5e7eb' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
			{ name: __('Green 600', 'uplifters-site-builder-blocks'), color: '#16a34a' },
			{ name: __('Red 600', 'uplifters-site-builder-blocks'), color: '#dc2626' },
			{ name: __('Amber 500', 'uplifters-site-builder-blocks'), color: '#f59e0b' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-product-carousel',
			'uplifters-site-builder-blocks-product-carousel--editor',
			`uplifters-site-builder-blocks-product-carousel--device-${device}`,
			`is-card-${cardStyle}`,
		].join(' '),
	});

	const toggleTerm = (attributeName, current) => (termId, checked) => {
		const next = checked
			? Array.from(new Set([...current, termId]))
			: current.filter((id) => id !== termId);

		setAttributes({ [attributeName]: next });
	};

	const applyPreset = (style) => {
		const preset = CARD_PRESETS[style] || CARD_PRESETS.classic;

		setAttributes({
			cardStyle: style,
			cardBgColor: allDevices(preset.cardBgColor),
			cardBorderColor: allDevices(preset.cardBorderColor),
			cardRadius: allDevices(preset.cardRadius),
			cardPadding: allDevices(preset.cardPadding),
			cardShadow: preset.cardShadow,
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

	const weightControl = (attributeName, value) => (
		<SelectControl
			label={__('Weight', 'uplifters-site-builder-blocks')}
			value={value}
			options={[
				{ label: __('Regular', 'uplifters-site-builder-blocks'), value: '400' },
				{ label: __('Medium', 'uplifters-site-builder-blocks'), value: '500' },
				{ label: __('Semi Bold', 'uplifters-site-builder-blocks'), value: '600' },
				{ label: __('Bold', 'uplifters-site-builder-blocks'), value: '700' },
				{ label: __('Extra Bold', 'uplifters-site-builder-blocks'), value: '800' },
			]}
			onChange={(next) => setResponsiveValue(attributes, setAttributes, attributeName, device, next)}
		/>
	);

	const message = { textAlign: 'center', padding: '40px 0', color: '#6b7280' };
	const ownOrder = queryType === 'best-selling' || queryType === 'top-rated';
	const hasImage = shown('showImage');
	const [vertical, horizontal] = String(badgePosition).split('-');

	const card = {
		backgroundColor: cardBgColor,
		borderColor: cardBorderColor,
		borderRadius: `${cardRadius}px`,
		boxShadow: SHADOWS[cardShadow] || 'none',
		textAlign: contentAlign,
	};

	const button = {
		backgroundColor: buttonStyle === 'outline' ? 'transparent' : buttonBgColor,
		color: buttonStyle === 'outline' ? buttonBgColor : buttonTextColor,
		border: buttonStyle === 'outline' ? '2px solid currentColor' : 0,
		borderRadius: `${buttonRadius}px`,
		fontSize: `${buttonFontSize}px`,
	};
	// The first dot is the long one: [first, the rest].
	const dotWidths = dotStyle === 'lines' ? ['40px', '24px'] : ['24px', '10px'];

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
						label={__('Products', 'uplifters-site-builder-blocks')}
						value={queryType}
						options={QUERY_TYPES}
						onChange={(value) => setAttributes({ queryType: value })}
					/>

					{queryType === 'tag' && (
						<BaseControl>
							<BaseControl.VisualLabel>{__('Tags', 'uplifters-site-builder-blocks')}</BaseControl.VisualLabel>
							<TermList
								label={__('Tags', 'uplifters-site-builder-blocks')}
								terms={tags}
								selected={tagIds}
								onToggle={toggleTerm('tagIds', tagIds)}
								emptyText={__('No product tags yet.', 'uplifters-site-builder-blocks')}
							/>
						</BaseControl>
					)}

					{queryType !== 'tag' && (
						<BaseControl
							help={__('Leave all unchecked for every category.', 'uplifters-site-builder-blocks')}
						>
							<BaseControl.VisualLabel>{__('Categories', 'uplifters-site-builder-blocks')}</BaseControl.VisualLabel>
							<TermList
								label={__('Categories', 'uplifters-site-builder-blocks')}
								terms={categories}
								selected={categoryIds}
								onToggle={toggleTerm('categoryIds', categoryIds)}
								emptyText={__('No product categories yet.', 'uplifters-site-builder-blocks')}
							/>
						</BaseControl>
					)}

					{!ownOrder && (
						<SelectControl
							label={__('Order By', 'uplifters-site-builder-blocks')}
							value={orderBy}
							options={ORDER_OPTIONS}
							onChange={(value) => setAttributes({ orderBy: value })}
						/>
					)}

					<RangeControl
						label={__('Products', 'uplifters-site-builder-blocks')}
						value={perPage}
						onChange={(value) => setAttributes({ perPage: Number(value) || 8 })}
						min={1}
						max={24}
						step={1}
					/>
				</PanelBody>

				<PanelBody
					title={__('Slider', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'layout'}
					onToggle={() => toggleSettingsPanel('layout')}
				>
					<SelectControl
						label={__('Slide By', 'uplifters-site-builder-blocks')}
						help={__('How far the arrows and arrow keys move.', 'uplifters-site-builder-blocks')}
						value={slideBy}
						options={[
							{ label: __('One product', 'uplifters-site-builder-blocks'), value: 'one' },
							{ label: __('A page of products', 'uplifters-site-builder-blocks'), value: 'page' },
						]}
						onChange={(value) => setAttributes({ slideBy: value })}
					/>

					<ToggleControl
						label={__('Arrows', 'uplifters-site-builder-blocks')}
						checked={showArrows}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'showArrows', device, Boolean(value))}
					/>

					<ToggleControl
						label={__('Dots', 'uplifters-site-builder-blocks')}
						checked={showDots}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'showDots', device, Boolean(value))}
					/>

					<ToggleControl
						label={__('Loop', 'uplifters-site-builder-blocks')}
						help={__('After the last product, carry on with the first.', 'uplifters-site-builder-blocks')}
						checked={Boolean(loop)}
						onChange={(value) => setAttributes({ loop: Boolean(value) })}
					/>
				</PanelBody>

				<PanelBody
					title={__('Card Content', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'cardContent'}
					onToggle={() => toggleSettingsPanel('cardContent')}
				>
					{CONTENT_TOGGLES.map(({ attribute, label }) => (
						<ToggleControl
							key={attribute}
							label={label}
							checked={shown(attribute)}
							onChange={(value) => setResponsiveValue(attributes, setAttributes, attribute, device, Boolean(value))}
						/>
					))}

					<ToggleControl
						label={__('Wishlist Heart', 'uplifters-site-builder-blocks')}
						help={__('A heart on each card that saves the product to the shopper\'s wishlist.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showWishlist)}
						onChange={(value) => setAttributes({ showWishlist: Boolean(value) })}
					/>

					<ToggleControl
						label={ __(
							'Order on WhatsApp',
							'uplifters-site-builder-blocks'
						) }
						help={ __(
							"A button on each card that opens a WhatsApp chat with you, the product already in the message. Shown once the site has a WhatsApp number (the plugin's dashboard: Apps → Site & Store Builder → Contact channels).",
							'uplifters-site-builder-blocks'
						) }
						checked={ Boolean( showWhatsApp ) }
						onChange={ ( value ) =>
							setAttributes( { showWhatsApp: Boolean( value ) } )
						}
					/>

					<SelectControl
						label={__('Badge', 'uplifters-site-builder-blocks')}
						value={badgeType}
						options={[
							{ label: __('Sale', 'uplifters-site-builder-blocks'), value: 'sale' },
							{ label: __('Automatic (out of stock, sale, new, featured)', 'uplifters-site-builder-blocks'), value: 'auto' },
							{ label: __('New', 'uplifters-site-builder-blocks'), value: 'new' },
							{ label: __('Featured', 'uplifters-site-builder-blocks'), value: 'featured' },
							{ label: __('Out of Stock', 'uplifters-site-builder-blocks'), value: 'out-of-stock' },
						]}
						onChange={(value) => setAttributes({ badgeType: value })}
					/>

					{(badgeType === 'sale' || badgeType === 'auto') && (
						<SelectControl
							label={__('Sale Badge Text', 'uplifters-site-builder-blocks')}
							value={badgeSaleFormat}
							options={[
								{ label: __('Percentage (−20%)', 'uplifters-site-builder-blocks'), value: 'percent' },
								{ label: __('Money saved (Save $30)', 'uplifters-site-builder-blocks'), value: 'amount' },
								{ label: __('Sale', 'uplifters-site-builder-blocks'), value: 'text' },
							]}
							onChange={(value) => setAttributes({ badgeSaleFormat: value })}
						/>
					)}

					{(badgeType === 'new' || badgeType === 'auto') && (
						<RangeControl
							label={__('New for (days)', 'uplifters-site-builder-blocks')}
							value={badgeNewDays}
							onChange={(value) => setAttributes({ badgeNewDays: Number(value) || 30 })}
							min={1}
							max={365}
							step={1}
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
					{rangeControl(__('Products per View', 'uplifters-site-builder-blocks'), 'slidesPerView', columns, 4, 1, 6)}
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
						help={__('Sets the card\'s colors, corners, padding and shadow below for every device; change any of them after.', 'uplifters-site-builder-blocks')}
						value={cardStyle}
						options={[
							{ label: __('Classic', 'uplifters-site-builder-blocks'), value: 'classic' },
							{ label: __('Minimal', 'uplifters-site-builder-blocks'), value: 'minimal' },
							{ label: __('Boxed', 'uplifters-site-builder-blocks'), value: 'boxed' },
						]}
						onChange={applyPreset}
					/>

					<SelectControl
						label={__('Image Ratio', 'uplifters-site-builder-blocks')}
						value={imageRatio}
						options={RATIOS}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'imageRatio', device, value)}
					/>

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
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'cardRadius', cardRadius, 12, 0, 60)}
					{rangeControl(__('Padding (px)', 'uplifters-site-builder-blocks'), 'cardPadding', cardPadding, 16, 0, 60)}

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
					title={__('Title', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'title'}
					onToggle={() => toggleStylesPanel('title')}
				>
					<ResponsiveFontFamilyControl
						label={__('Font Family', 'uplifters-site-builder-blocks')}
						device={device}
						attributes={attributes}
						setAttributes={setAttributes}
						attributeName="titleFontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>

					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'titleFontSize', titleFontSize, 16, 10, 48)}
					{weightControl('titleFontWeight', titleFontWeight)}
					{colorControl(__('Color', 'uplifters-site-builder-blocks'), 'titleColor', titleColor, '#111827')}
				</PanelBody>

				<PanelBody
					title={__('Price and Rating', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'price'}
					onToggle={() => toggleStylesPanel('price')}
				>
					{rangeControl(__('Price Size (px)', 'uplifters-site-builder-blocks'), 'priceFontSize', priceFontSize, 15, 10, 40)}
					{colorControl(__('Price Color', 'uplifters-site-builder-blocks'), 'priceColor', priceColor, '#111827')}
					{colorControl(__('Star Color', 'uplifters-site-builder-blocks'), 'ratingColor', ratingColor, '#f59e0b')}
				</PanelBody>

				<PanelBody
					title={__('Badge', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'badge'}
					onToggle={() => toggleStylesPanel('badge')}
				>
					<SelectControl
						label={__('Position', 'uplifters-site-builder-blocks')}
						value={badgePosition}
						options={[
							{ label: __('Top left', 'uplifters-site-builder-blocks'), value: 'top-left' },
							{ label: __('Top right', 'uplifters-site-builder-blocks'), value: 'top-right' },
							{ label: __('Bottom left', 'uplifters-site-builder-blocks'), value: 'bottom-left' },
							{ label: __('Bottom right', 'uplifters-site-builder-blocks'), value: 'bottom-right' },
						]}
						onChange={(value) => setAttributes({ badgePosition: value })}
					/>

					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'badgeBgColor', badgeBgColor, '#dc2626')}
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'badgeTextColor', badgeTextColor, '#ffffff')}
				</PanelBody>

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
							{ label: __('Filled', 'uplifters-site-builder-blocks'), value: 'filled' },
							{ label: __('Outline', 'uplifters-site-builder-blocks'), value: 'outline' },
						]}
						onChange={(value) => setAttributes({ buttonStyle: value })}
					/>

					{colorControl(buttonStyle === 'outline' ? __('Color', 'uplifters-site-builder-blocks') : __('Background', 'uplifters-site-builder-blocks'), 'buttonBgColor', buttonBgColor, '#111827')}
					{buttonStyle !== 'outline' && colorControl(__('Text', 'uplifters-site-builder-blocks'), 'buttonTextColor', buttonTextColor, '#ffffff')}
					{rangeControl(__('Text Size (px)', 'uplifters-site-builder-blocks'), 'buttonFontSize', buttonFontSize, 14, 10, 30)}
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'buttonRadius', buttonRadius, 8, 0, 999)}
				</PanelBody>

				<PanelBody
					title={__('Arrows and Dots', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'arrows'}
					onToggle={() => toggleStylesPanel('arrows')}
				>
					<SelectControl
						label={__('Arrow Style', 'uplifters-site-builder-blocks')}
						value={arrowStyle}
						options={[
							{ label: __('Circle', 'uplifters-site-builder-blocks'), value: 'circle' },
							{ label: __('Square', 'uplifters-site-builder-blocks'), value: 'square' },
						]}
						onChange={(value) => setAttributes({ arrowStyle: value })}
					/>

					<SelectControl
						label={__('Arrow Position', 'uplifters-site-builder-blocks')}
						help={__('Outside: beside the products on tablets and computers; over them on phones.', 'uplifters-site-builder-blocks')}
						value={arrowPosition}
						options={[
							{ label: __('Over the products', 'uplifters-site-builder-blocks'), value: 'inside' },
							{ label: __('Outside', 'uplifters-site-builder-blocks'), value: 'outside' },
						]}
						onChange={(value) => setAttributes({ arrowPosition: value })}
					/>

					{colorControl(__('Arrow Background', 'uplifters-site-builder-blocks'), 'arrowBgColor', arrowBgColor, '#ffffff')}
					{colorControl(__('Arrow Icon', 'uplifters-site-builder-blocks'), 'arrowColor', arrowColor, '#111827')}

					<SelectControl
						label={__('Dot Style', 'uplifters-site-builder-blocks')}
						value={dotStyle}
						options={[
							{ label: __('Dots', 'uplifters-site-builder-blocks'), value: 'dots' },
							{ label: __('Lines', 'uplifters-site-builder-blocks'), value: 'lines' },
						]}
						onChange={(value) => setAttributes({ dotStyle: value })}
					/>

					{colorControl(__('Dot', 'uplifters-site-builder-blocks'), 'dotColor', dotColor, '#d1d5db')}
					{colorControl(__('Current Dot', 'uplifters-site-builder-blocks'), 'dotActiveColor', dotActiveColor, '#111827')}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				{loading && <div style={message}>{__('Loading products…', 'uplifters-site-builder-blocks')}</div>}

				{!loading && products.length > 0 && (
					<div className="uplifters-site-builder-blocks-product-carousel__viewport" style={arrowPosition === 'outside' && device !== 'mobile' ? { margin: '0 52px' } : undefined}>
						<ul
							className="uplifters-site-builder-blocks-product-carousel__track"
							style={{ gridAutoColumns: `calc((100% - ${(columns - 1) * gap}px) / ${columns})`, gap: `${gap}px` }}
						>
							{products.map((product) => {
								const badgeState = getBadgeState(product, badgeType);
								const ratingPercent = Math.round((product.averageRating / 5) * 10000) / 100;

								return (
									<li key={product.id} className="uplifters-site-builder-blocks-product-carousel__item" style={card}>
										<div
											className="uplifters-site-builder-blocks-product-carousel__media"
											style={hasImage ? undefined : { display: 'flex', justifyContent: JUSTIFY[contentAlign] }}
										>
											{hasImage && (
												<div className="uplifters-site-builder-blocks-product-carousel__image" style={{ aspectRatio: imageRatio }}>
													{product.imageUrl ? (
														<img
															src={product.imageUrl}
															srcSet={product.imageSrcset || undefined}
															sizes={product.imageSrcset ? `${Math.ceil(100 / Math.max(1, columns))}vw` : undefined}
															alt={product.imageAlt || product.name}
															style={{ height: imageRatio === 'auto' ? 'auto' : '100%' }}
															loading="lazy"
														/>
													) : (
														<div className="uplifters-site-builder-blocks-product-carousel__image-placeholder" />
													)}
												</div>
											)}

											{shown('showBadge') && badgeState && (
												<span
													className={`uplifters-site-builder-blocks-product-carousel__badge is-${badgeState}`}
													style={
														hasImage
															? { position: 'absolute', [vertical]: '10px', [horizontal]: '10px', backgroundColor: badgeBgColor, color: badgeTextColor }
															: { margin: '16px 16px 0', backgroundColor: badgeBgColor, color: badgeTextColor }
													}
												>
													{getBadgeLabel(badgeState, {}, badgeSaleFormat, product)}
												</span>
											)}

											{showWishlist && (
												<span
													className="uplifters-site-builder-blocks-product-carousel__wishlist"
													style={badgePosition === 'top-right' ? { right: 'auto', left: '10px' } : undefined}
													aria-hidden="true"
												>
													<svg viewBox="0 0 16 16" focusable="false">
														<path fillRule="evenodd" d={WISHLIST_ICON} />
													</svg>
												</span>
											)}
										</div>

										<div
											className="uplifters-site-builder-blocks-product-carousel__body"
											style={{ padding: `${cardPadding}px`, ...(cardStyle === 'minimal' ? { paddingLeft: 0, paddingRight: 0 } : {}) }}
										>
											{shown('showTitle') && (
												<h3
													className="uplifters-site-builder-blocks-product-carousel__title"
													style={{ fontFamily: getFontFamilyCss(titleFontFamily), fontSize: `${titleFontSize}px`, fontWeight: titleFontWeight, color: titleColor }}
												>
													{product.name}
												</h3>
											)}

											{shown('showRating') && product.reviewCount > 0 && product.averageRating > 0 && (
												<div className="uplifters-site-builder-blocks-product-carousel__rating">
													<span
														className="uplifters-site-builder-blocks-product-carousel__stars"
														style={{ '--uplifters-site-builder-blocks-product-rating': `${ratingPercent}%`, '--uplifters-site-builder-blocks-product-rating-color': ratingColor }}
													/>
												</div>
											)}

											{shown('showPrice') && product.priceHtml && (
												<RawHTML
													className="uplifters-site-builder-blocks-product-carousel__price"
													style={{ fontSize: `${priceFontSize}px`, color: priceColor }}
												>
													{product.priceHtml}
												</RawHTML>
											)}

											{shown('showButton') && (
												<div className="uplifters-site-builder-blocks-product-carousel__actions">
													<span className="uplifters-site-builder-blocks-product-carousel__button" style={button}>
														{product.addToCartText || __('Add to cart', 'uplifters-site-builder-blocks')}
													</span>
												</div>
											)}

											{showWhatsApp && (
												<div>
													<span
														className="uplifters-site-builder-blocks-product-carousel__whatsapp"
														style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginTop: '4px', padding: '9px 14px', borderRadius: '8px', backgroundColor: '#25D366', color: '#ffffff', fontSize: '14px', fontWeight: 600, lineHeight: 1.2 }}
													>
														<svg viewBox="0 0 24 24" style={{ width: '1.15em', height: '1.15em', fill: 'currentColor' }} aria-hidden="true">
															<path d={WHATSAPP_ICON} />
														</svg>
														{__('Order on WhatsApp', 'uplifters-site-builder-blocks')}
													</span>
												</div>
											)}
										</div>
									</li>
								);
							})}
						</ul>

						{showArrows && products.length > columns && (
							<>
								<span className="uplifters-site-builder-blocks-product-carousel__arrow is-prev" style={{ backgroundColor: arrowBgColor, color: arrowColor, borderRadius: arrowStyle === 'square' ? '8px' : '50%', ...(arrowPosition === 'outside' && device !== 'mobile' ? { left: '-52px' } : {}) }} aria-hidden="true">
									<svg viewBox="0 0 24 24" focusable="false"><path d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z" /></svg>
								</span>
								<span className="uplifters-site-builder-blocks-product-carousel__arrow is-next" style={{ backgroundColor: arrowBgColor, color: arrowColor, borderRadius: arrowStyle === 'square' ? '8px' : '50%', ...(arrowPosition === 'outside' && device !== 'mobile' ? { right: '-52px' } : {}) }} aria-hidden="true">
									<svg viewBox="0 0 24 24" focusable="false"><path d="M8.59 16.59 10 18l6-6-6-6-1.41 1.41L13.17 12z" /></svg>
								</span>
							</>
						)}
					</div>
				)}

				{!loading && showDots && products.length > columns && (
					<div className="uplifters-site-builder-blocks-product-carousel__dots" aria-hidden="true">
						{Array.from({ length: Math.ceil(products.length / Math.max(1, columns)) }, (unused, index) => (
							<span
								key={index}
								className="uplifters-site-builder-blocks-product-carousel__dot"
								style={{
									backgroundColor: index === 0 ? dotActiveColor : dotColor,
									width: index === 0 ? dotWidths[0] : dotWidths[1],
									height: dotStyle === 'lines' ? '4px' : '10px',
								}}
							/>
						))}
					</div>
				)}

				{!loading && products.length === 0 && (
					<div style={message}>
						{__('No products match this query yet, so the block shows nothing on the site.', 'uplifters-site-builder-blocks')}
					</div>
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="product-carousel" /> : <Editor {...props} />;
}
