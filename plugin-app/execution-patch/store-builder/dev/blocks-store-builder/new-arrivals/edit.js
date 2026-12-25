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
	CheckboxControl,
	SelectControl,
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
	fetchNewArrivals,
	fetchProductCategories,
} from '../../api-requests';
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

// The card each style stands for, as ProductCard::style_attributes() gives it.
const CARD_STYLES = {
	classic: { backgroundColor: '#ffffff', borderColor: '#e5e7eb', borderRadius: '12px' },
	minimal: { backgroundColor: 'transparent', borderColor: 'transparent', borderRadius: 0 },
	boxed: { backgroundColor: '#f9fafb', borderColor: '#e5e7eb', borderRadius: '16px' },
};

/**
 * Categories in tree order, each with its depth, as in the Product Catalog's
 * category list.
 *
 * @param {Array} terms Product categories, each with its parent.
 */
const flattenCategories = (terms) => {
	const ids = new Set(terms.map((term) => term.id));
	const children = new Map();

	terms.forEach((term) => {
		const parent = ids.has(term.parent) ? term.parent : 0;

		if (!children.has(parent)) {
			children.set(parent, []);
		}

		children.get(parent).push(term);
	});

	const flat = [];
	const walk = (parent, depth) => {
		(children.get(parent) || []).forEach((term) => {
			flat.push({ ...term, depth });
			walk(term.id, depth + 1);
		});
	};

	walk(0, 0);

	return flat;
};

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		hideOutOfStock = false,
		showAddedAgo = true,
		showWishlist = false,
		showWhatsApp = false,
		cardStyle = 'classic',
		cardShadow = 'soft',
		hoverEffect = 'lift',
	} = attributes;

	const days = Number(attributes.days) || 30;
	const perPage = Number(attributes.perPage) || 8;
	const categoryIds = useMemo(
		() => (Array.isArray(attributes.categoryIds) ? attributes.categoryIds.map(Number) : []),
		[attributes.categoryIds]
	);
	const categoryKey = categoryIds.join(',');

	const columns = Number(getResponsiveValue(attributes, 'columns', device, 4)) || 4;
	const gap = Number(getResponsiveValue(attributes, 'gap', device, 24));
	const badgeBgColor = getResponsiveValue(attributes, 'badgeBgColor', device, '#2563eb');
	const badgeTextColor = getResponsiveValue(attributes, 'badgeTextColor', device, '#ffffff');

	const [products, setProducts] = useState([]);
	const [loading, setLoading] = useState(true);
	const [categories, setCategories] = useState([]);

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

		fetchNewArrivals({ days, perPage, categoryIds, inStock: hideOutOfStock })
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
		// categoryKey stands in for categoryIds, whose identity changes on
		// every render.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [days, perPage, categoryKey, hideOutOfStock]);

	useEffect(() => {
		let alive = true;

		fetchProductCategories()
			.then((data) => {
				if (alive) {
					setCategories(flattenCategories(Array.isArray(data) ? data : []));
				}
			})
			.catch(() => {
				if (alive) {
					setCategories([]);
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
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
			{ name: __('Green 600', 'uplifters-site-builder-blocks'), color: '#16a34a' },
			{ name: __('Red 600', 'uplifters-site-builder-blocks'), color: '#dc2626' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-new-arrivals',
			'uplifters-site-builder-blocks-new-arrivals--editor',
			`uplifters-site-builder-blocks-new-arrivals--device-${device}`,
			`is-card-${cardStyle}`,
			// A Minimal card has no box to cast a shadow, as in render.php.
			`is-shadow-${cardStyle === 'minimal' ? 'none' : cardShadow}`,
			`is-hover-${hoverEffect}`,
		].join(' '),
	});

	const card = CARD_STYLES[cardStyle] || CARD_STYLES.classic;

	const toggleCategory = (termId, checked) => {
		const next = checked
			? Array.from(new Set([...categoryIds, termId]))
			: categoryIds.filter((id) => id !== termId);

		setAttributes({ categoryIds: next });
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

	const message = { textAlign: 'center', padding: '40px 0', color: '#6b7280' };

	const listStyle = { gridTemplateColumns: `repeat(${Math.max(1, columns)}, minmax(0, 1fr))`, gap: `${gap}px` };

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
						label={__('Days Counted as New', 'uplifters-site-builder-blocks')}
						help={__('Products published within this many days get the New badge. With too few of them, the newest older products fill the rest, without the badge.', 'uplifters-site-builder-blocks')}
						value={days}
						onChange={(value) => setAttributes({ days: Number(value) || 30 })}
						min={1}
						max={365}
						step={1}
					/>

					<RangeControl
						label={__('Products', 'uplifters-site-builder-blocks')}
						value={perPage}
						onChange={(value) => setAttributes({ perPage: Number(value) || 8 })}
						min={1}
						max={24}
						step={1}
					/>

					<BaseControl
						help={__('Leave all unchecked to show products from every category.', 'uplifters-site-builder-blocks')}
					>
						<BaseControl.VisualLabel>{__('Categories', 'uplifters-site-builder-blocks')}</BaseControl.VisualLabel>
						<div role="group" aria-label={__('Categories', 'uplifters-site-builder-blocks')} className="uplifters-site-builder-blocks-new-arrivals__category-list">
							{categories.length === 0 && (
								<p className="uplifters-site-builder-blocks-new-arrivals__category-empty">
									{__('No product categories yet.', 'uplifters-site-builder-blocks')}
								</p>
							)}

							{categories.map((term) => (
								<div key={term.id} style={{ paddingLeft: `${term.depth * 14}px` }}>
									<CheckboxControl
										label={sprintf(
											/* translators: 1: category name, 2: number of products in it. */
											__('%1$s (%2$d)', 'uplifters-site-builder-blocks'),
											term.name,
											term.count
										)}
										checked={categoryIds.includes(term.id)}
										onChange={(checked) => toggleCategory(term.id, checked)}
									/>
								</div>
							))}
						</div>
					</BaseControl>

					<ToggleControl
						label={__('Hide Out of Stock', 'uplifters-site-builder-blocks')}
						checked={Boolean(hideOutOfStock)}
						onChange={(value) => setAttributes({ hideOutOfStock: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Show "Added … ago"', 'uplifters-site-builder-blocks')}
						help={__('"Added 2 days ago" under each new product\'s name.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showAddedAgo)}
						onChange={(value) => setAttributes({ showAddedAgo: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Wishlist Heart', 'uplifters-site-builder-blocks')}
						help={__('A heart on each card that saves the product to the shopper\'s wishlist, as in the Product Catalog.', 'uplifters-site-builder-blocks')}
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
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Layout', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'layout'}
					onToggle={() => toggleStylesPanel('layout')}
				>
					{rangeControl(__('Columns', 'uplifters-site-builder-blocks'), 'columns', columns, 4, 1, 6)}
					{rangeControl(__('Gap (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 24, 0, 80)}
				</PanelBody>

				<PanelBody
					title={__('Cards', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'cards'}
					onToggle={() => toggleStylesPanel('cards')}
				>
					<SelectControl
						label={__('Card Style', 'uplifters-site-builder-blocks')}
						value={cardStyle}
						options={[
							{ label: __('Classic', 'uplifters-site-builder-blocks'), value: 'classic' },
							{ label: __('Minimal', 'uplifters-site-builder-blocks'), value: 'minimal' },
							{ label: __('Boxed', 'uplifters-site-builder-blocks'), value: 'boxed' },
						]}
						onChange={(value) => setAttributes({ cardStyle: value })}
					/>

					{cardStyle !== 'minimal' && (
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
					)}

					<SelectControl
						label={__('Hover Effect', 'uplifters-site-builder-blocks')}
						value={hoverEffect}
						options={[
							{ label: __('Lift', 'uplifters-site-builder-blocks'), value: 'lift' },
							{ label: __('Zoom the image', 'uplifters-site-builder-blocks'), value: 'zoom' },
							{ label: __('None', 'uplifters-site-builder-blocks'), value: 'none' },
						]}
						onChange={(value) => setAttributes({ hoverEffect: value })}
					/>
				</PanelBody>

				<PanelBody
					title={__('Badge', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'badge'}
					onToggle={() => toggleStylesPanel('badge')}
				>
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'badgeBgColor', badgeBgColor, '#2563eb')}
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'badgeTextColor', badgeTextColor, '#ffffff')}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				{loading &&<div style={message}>{__('Loading products…', 'uplifters-site-builder-blocks')}</div>}

				{!loading && products.length === 0 && (
					<div style={message}>
						{__('No products to show yet, so the block shows nothing on the site.', 'uplifters-site-builder-blocks')}
					</div>
				)}

				{!loading && products.length > 0 && (
					<ul className="uplifters-site-builder-blocks-new-arrivals__list" style={listStyle}>
						{products.map((product) => {
							const ratingPercent = Math.round((product.averageRating / 5) * 10000) / 100;

							return (
								<li key={product.id} className="uplifters-site-builder-blocks-new-arrivals__item" style={card}>
									<div className="uplifters-site-builder-blocks-new-arrivals__media">
										<div className="uplifters-site-builder-blocks-new-arrivals__image" style={{ aspectRatio: '1/1' }}>
											{product.imageUrl ? (
												<img
													src={product.imageUrl}
													srcSet={product.imageSrcset || undefined}
													sizes={product.imageSrcset ? `${Math.ceil(100 / Math.max(1, columns))}vw` : undefined}
													alt={product.imageAlt || product.name}
													style={{ height: '100%' }}
													loading="lazy"
												/>
											) : (
												<div className="uplifters-site-builder-blocks-new-arrivals__image-placeholder" />
											)}
										</div>

										{product.isNew && (
											<span
												className="uplifters-site-builder-blocks-new-arrivals__badge is-new"
												style={{ position: 'absolute', top: '10px', left: '10px', margin: 0, backgroundColor: badgeBgColor, color: badgeTextColor }}
											>
												{__('New', 'uplifters-site-builder-blocks')}
											</span>
										)}
									</div>

									<div
										className="uplifters-site-builder-blocks-new-arrivals__body"
										style={cardStyle === 'minimal' ? { paddingLeft: 0, paddingRight: 0 } : undefined}
									>
										<h3 className="uplifters-site-builder-blocks-new-arrivals__title">{product.name}</h3>

										{showAddedAgo && product.isNew && product.addedText && (
											<p className="uplifters-site-builder-blocks-new-arrivals__note">{product.addedText}</p>
										)}

										{product.reviewCount > 0 && product.averageRating > 0 && (
											<div className="uplifters-site-builder-blocks-new-arrivals__rating">
												<span
													className="uplifters-site-builder-blocks-new-arrivals__stars"
													style={{ '--uplifters-site-builder-blocks-product-rating': `${ratingPercent}%` }}
												/>
											</div>
										)}

										{product.priceHtml && (
											<RawHTML className="uplifters-site-builder-blocks-new-arrivals__price">{product.priceHtml}</RawHTML>
										)}

										<div className="uplifters-site-builder-blocks-new-arrivals__actions">
											<span className="uplifters-site-builder-blocks-new-arrivals__button" style={{ backgroundColor: '#111827', color: '#ffffff', borderRadius: '8px' }}>
												{product.addToCartText || __('Add to cart', 'uplifters-site-builder-blocks')}
											</span>
										</div>

										{showWhatsApp && (
											<div>
												<span
													className="uplifters-site-builder-blocks-new-arrivals__whatsapp"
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
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	if (props.attributes.preview) {
		return <InserterPreview type="new-arrivals" />;
	}

	if (props.attributes.chooseOnInsert) {
		return <ChooseBlock clientId={props.clientId} setAttributes={props.setAttributes} />;
	}

	return <Editor {...props} />;
}
