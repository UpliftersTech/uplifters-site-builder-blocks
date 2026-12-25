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
	TextareaControl,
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

const CLOSE_PATH = 'M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z';
const WISHLIST_ICON_FILL = 'M8 1.314C12.438-3.248 23.534 4.735 8 15-7.534 4.736 3.562-3.248 8 1.314';

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		layout = 'table',
		showImage = true,
		showPrice = true,
		showStock = true,
		showAddToCart = true,
		emptyMessage = '',
		showShopLink = true,
	} = attributes;

	const columns = Number(getResponsiveValue(attributes, 'columns', device, 4)) || 4;
	const gap = Number(getResponsiveValue(attributes, 'gap', device, 24));
	const imageSize = Number(getResponsiveValue(attributes, 'imageSize', device, 72)) || 72;
	const textColor = getResponsiveValue(attributes, 'textColor', device, '#111827');
	const mutedColor = getResponsiveValue(attributes, 'mutedColor', device, '#6b7280');
	const borderColor = getResponsiveValue(attributes, 'borderColor', device, '#e5e7eb');
	const rowBgColor = getResponsiveValue(attributes, 'rowBgColor', device, '#ffffff');
	const headerBgColor = getResponsiveValue(attributes, 'headerBgColor', device, '#f9fafb');
	const stockInColor = getResponsiveValue(attributes, 'stockInColor', device, '#15803d');
	const stockOutColor = getResponsiveValue(attributes, 'stockOutColor', device, '#b91c1c');
	const buttonBgColor = getResponsiveValue(attributes, 'buttonBgColor', device, '#111827');
	const buttonTextColor = getResponsiveValue(attributes, 'buttonTextColor', device, '#ffffff');
	const buttonRadius = Number(getResponsiveValue(attributes, 'buttonRadius', device, 8));
	const nameFontFamily = getResponsiveValue(attributes, 'nameFontFamily', device, 'inherit');
	const nameFontSize = Number(getResponsiveValue(attributes, 'nameFontSize', device, 16)) || 16;
	const nameFontWeight = String(getResponsiveValue(attributes, 'nameFontWeight', device, '600'));

	const [products, setProducts] = useState([]);
	const [loading, setLoading] = useState(true);
	const [previewEmpty, setPreviewEmpty] = useState(false);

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

		fetchListingProducts({ queryType: 'latest', perPage: 3 })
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
	}, []);

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 500', 'uplifters-site-builder-blocks'), color: '#6b7280' },
			{ name: __('Gray 200', 'uplifters-site-builder-blocks'), color: '#e5e7eb' },
			{ name: __('Gray 50', 'uplifters-site-builder-blocks'), color: '#f9fafb' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Green 700', 'uplifters-site-builder-blocks'), color: '#15803d' },
			{ name: __('Red 700', 'uplifters-site-builder-blocks'), color: '#b91c1c' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-wishlist-page',
			'uplifters-site-builder-blocks-wishlist-page--editor',
			`uplifters-site-builder-blocks-wishlist-page--device-${device}`,
			`is-${layout}`,
		].join(' '),
		style: { color: textColor, '--uplifters-site-builder-blocks-wishlist-page-border': borderColor },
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

	const button = { backgroundColor: buttonBgColor, color: buttonTextColor, borderRadius: `${buttonRadius}px` };
	const nameStyle = { fontFamily: getFontFamilyCss(nameFontFamily), fontSize: `${nameFontSize}px`, fontWeight: nameFontWeight };
	const message = { textAlign: 'center', padding: '40px 0', color: mutedColor };
	const cards = layout === 'cards';

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Content', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'content'}
					onToggle={() => toggleSettingsPanel('content')}
				>
					{!cards && (
						<>
							<ToggleControl label={__('Show Image', 'uplifters-site-builder-blocks')} checked={Boolean(showImage)} onChange={(value) => setAttributes({ showImage: Boolean(value) })} />
							<ToggleControl label={__('Show Price', 'uplifters-site-builder-blocks')} checked={Boolean(showPrice)} onChange={(value) => setAttributes({ showPrice: Boolean(value) })} />
							<ToggleControl label={__('Show Stock', 'uplifters-site-builder-blocks')} checked={Boolean(showStock)} onChange={(value) => setAttributes({ showStock: Boolean(value) })} />
							<ToggleControl label={__('Show Add to Cart', 'uplifters-site-builder-blocks')} checked={Boolean(showAddToCart)} onChange={(value) => setAttributes({ showAddToCart: Boolean(value) })} />
						</>
					)}

					<p className="uplifters-site-builder-blocks-wishlist-page__panel-help">
						{ __(
							'"View wishlist" links go to the page set in Uplifters Builder → Apps → Site & Store Builder → Wishlist; the first page published with this block becomes it.',
							'uplifters-site-builder-blocks'
						) }
					</p>
				</PanelBody>

				<PanelBody
					title={__('Empty Wishlist', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'empty'}
					onToggle={() => toggleSettingsPanel('empty')}
				>
					<TextareaControl
						label={__('Message', 'uplifters-site-builder-blocks')}
						value={emptyMessage}
						placeholder={__('Your wishlist is empty. Tap the heart on any product to save it here.', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ emptyMessage: value })}
					/>

					<ToggleControl
						label={__('Show "Continue Shopping" Link', 'uplifters-site-builder-blocks')}
						checked={Boolean(showShopLink)}
						onChange={(value) => setAttributes({ showShopLink: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Preview Empty Wishlist', 'uplifters-site-builder-blocks')}
						help={__('Editor only.', 'uplifters-site-builder-blocks')}
						checked={previewEmpty}
						onChange={(value) => setPreviewEmpty(Boolean(value))}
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
							{ label: __('Table', 'uplifters-site-builder-blocks'), value: 'table' },
							{ label: __('Product cards', 'uplifters-site-builder-blocks'), value: 'cards' },
						]}
						onChange={(value) => setAttributes({ layout: value })}
					/>

					{cards && (
						<>
							{rangeControl(__('Columns', 'uplifters-site-builder-blocks'), 'columns', columns, 4, 1, 6)}
							{rangeControl(__('Gap (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 24, 0, 80)}
						</>
					)}
				</PanelBody>

				<PanelBody
					title={__('Rows', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'rows'}
					onToggle={() => toggleStylesPanel('rows')}
				>
					{!cards && rangeControl(__('Image Size (px)', 'uplifters-site-builder-blocks'), 'imageSize', imageSize, 72, 32, 160)}
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'textColor', textColor, '#111827')}
					{colorControl(__('Headings', 'uplifters-site-builder-blocks'), 'mutedColor', mutedColor, '#6b7280')}
					{!cards && colorControl(__('Lines', 'uplifters-site-builder-blocks'), 'borderColor', borderColor, '#e5e7eb')}
					{!cards && colorControl(__('Row Background', 'uplifters-site-builder-blocks'), 'rowBgColor', rowBgColor, '#ffffff')}
					{!cards && colorControl(__('Heading Row Background', 'uplifters-site-builder-blocks'), 'headerBgColor', headerBgColor, '#f9fafb')}
					{!cards && colorControl(__('In Stock', 'uplifters-site-builder-blocks'), 'stockInColor', stockInColor, '#15803d')}
					{!cards && colorControl(__('Out of Stock', 'uplifters-site-builder-blocks'), 'stockOutColor', stockOutColor, '#b91c1c')}
				</PanelBody>

				<PanelBody
					title={__('Product Name', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'name'}
					onToggle={() => toggleStylesPanel('name')}
				>
					<ResponsiveFontFamilyControl
						label={__('Font Family', 'uplifters-site-builder-blocks')}
						device={device}
						attributes={attributes}
						setAttributes={setAttributes}
						attributeName="nameFontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>

					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'nameFontSize', nameFontSize, 16, 10, 40)}

					<SelectControl
						label={__('Weight', 'uplifters-site-builder-blocks')}
						value={nameFontWeight}
						options={[
							{ label: __('Regular', 'uplifters-site-builder-blocks'), value: '400' },
							{ label: __('Medium', 'uplifters-site-builder-blocks'), value: '500' },
							{ label: __('Semi Bold', 'uplifters-site-builder-blocks'), value: '600' },
							{ label: __('Bold', 'uplifters-site-builder-blocks'), value: '700' },
							{ label: __('Extra Bold', 'uplifters-site-builder-blocks'), value: '800' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'nameFontWeight', device, value)}
					/>
				</PanelBody>

				<PanelBody
					title={__('Buttons', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'buttons'}
					onToggle={() => toggleStylesPanel('buttons')}
				>
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'buttonBgColor', buttonBgColor, '#111827')}
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'buttonTextColor', buttonTextColor, '#ffffff')}
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'buttonRadius', buttonRadius, 8, 0, 60)}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				{loading && <div style={message}>{__('Loading products…', 'uplifters-site-builder-blocks')}</div>}

				{!loading && (previewEmpty || products.length === 0) && (
					<div className="uplifters-site-builder-blocks-wishlist-page__empty">
						<p>{emptyMessage || __('Your wishlist is empty. Tap the heart on any product to save it here.', 'uplifters-site-builder-blocks')}</p>
						{showShopLink && (
							<span className="uplifters-site-builder-blocks-wishlist-page__shop" style={button}>
								{__('Continue shopping', 'uplifters-site-builder-blocks')}
							</span>
						)}
					</div>
				)}

				{!loading && !previewEmpty && products.length > 0 && !cards && (
					<table className="uplifters-site-builder-blocks-wishlist-page__table" style={{ borderColor }}>
						<thead style={{ backgroundColor: headerBgColor, color: mutedColor }}>
							<tr>
								<th>{__('Product', 'uplifters-site-builder-blocks')}</th>
								{showPrice && <th>{__('Price', 'uplifters-site-builder-blocks')}</th>}
								{showStock && <th>{__('Stock', 'uplifters-site-builder-blocks')}</th>}
								<th aria-label={__('Actions', 'uplifters-site-builder-blocks')} />
							</tr>
						</thead>
						<tbody style={{ backgroundColor: rowBgColor }}>
							{products.map((product) => (
								<tr key={product.id}>
									<td>
										<div className="uplifters-site-builder-blocks-wishlist-page__product">
											{showImage && (
												<span className="uplifters-site-builder-blocks-wishlist-page__image" style={{ width: `${imageSize}px`, height: `${imageSize}px` }}>
													{product.imageUrl && <img src={product.imageUrl} alt="" />}
												</span>
											)}
											<span className="uplifters-site-builder-blocks-wishlist-page__name" style={nameStyle}>{product.name}</span>
										</div>
									</td>
									{showPrice && (
										<td>
											<RawHTML className="uplifters-site-builder-blocks-wishlist-page__price">{product.priceHtml}</RawHTML>
										</td>
									)}
									{showStock && (
										<td>
											<span className="uplifters-site-builder-blocks-wishlist-page__stock" style={{ color: product.inStock ? stockInColor : stockOutColor }}>
												{product.inStock ? __('In stock', 'uplifters-site-builder-blocks') : __('Out of stock', 'uplifters-site-builder-blocks')}
											</span>
										</td>
									)}
									<td>
										<div className="uplifters-site-builder-blocks-wishlist-page__actions">
											{showAddToCart && (
												<span className="uplifters-site-builder-blocks-wishlist-page__button" style={button}>
													{product.addToCartText || __('Add to cart', 'uplifters-site-builder-blocks')}
												</span>
											)}
											<span className="uplifters-site-builder-blocks-wishlist-page__remove" aria-hidden="true">
												<svg viewBox="0 0 24 24"><path d={CLOSE_PATH} /></svg>
											</span>
										</div>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				)}

				{!loading && !previewEmpty && products.length > 0 && cards && (
					<ul
						className="uplifters-site-builder-blocks-wishlist-page__list"
						style={{ gridTemplateColumns: `repeat(${Math.max(1, columns)}, minmax(0, 1fr))`, gap: `${gap}px` }}
					>
						{products.map((product) => (
							<li key={product.id} className="uplifters-site-builder-blocks-wishlist-page__item">
								<div className="uplifters-site-builder-blocks-wishlist-page__media">
									<span className="uplifters-site-builder-blocks-wishlist-page__card-image">
										{product.imageUrl && <img src={product.imageUrl} alt="" />}
									</span>
									<span className="uplifters-site-builder-blocks-wishlist-page__heart" aria-hidden="true">
										<svg viewBox="0 0 16 16"><path fillRule="evenodd" d={WISHLIST_ICON_FILL} /></svg>
									</span>
								</div>
								<div className="uplifters-site-builder-blocks-wishlist-page__body">
									<span className="uplifters-site-builder-blocks-wishlist-page__name" style={nameStyle}>{product.name}</span>
									<RawHTML className="uplifters-site-builder-blocks-wishlist-page__price">{product.priceHtml}</RawHTML>
									<span className="uplifters-site-builder-blocks-wishlist-page__button" style={button}>
										{product.addToCartText || __('Add to cart', 'uplifters-site-builder-blocks')}
									</span>
								</div>
							</li>
						))}
					</ul>
				)}

				{!loading && products.length > 0 && !previewEmpty && (
					<p className="uplifters-site-builder-blocks-wishlist-page__help">
						{__('The newest products stand in here. On the site each shopper sees the products they saved.', 'uplifters-site-builder-blocks')}
					</p>
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="wishlist-page" /> : <Editor {...props} />;
}
