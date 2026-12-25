import './editor.scss';
import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import {
	InspectorControls,
	InnerBlocks,
	useBlockProps,
	store as blockEditorStore,
} from '@wordpress/block-editor';

import {
	PanelBody,
	ToggleControl,
	RangeControl,
	BaseControl,
	SelectControl,
	TextControl,
	Button,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { createBlocksFromInnerBlocksTemplate } from '@wordpress/blocks';
import { useDispatch } from '@wordpress/data';
import { __, sprintf } from '@wordpress/i18n';
import {
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import { fetchCartPreview, formatStorePrice } from '../../api-requests';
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

/*
 * The empty state's starting content (F24): a heading, a line of text, a
 * button back to the shop and the best sellers. The store module and Site
 * Builder blocks only.
 */
const emptyTemplate = () => [
	[
		'uplifters-site-builder-blocks/heading-advance',
		{
			content: allDevices(__('Your cart is empty', 'uplifters-site-builder-blocks')),
			textType: allDevices('h2'),
			textAlign: allDevices('center'),
		},
	],
	[
		'uplifters-site-builder-blocks/paragraph-advance',
		{
			content: allDevices(__('Nothing here yet. Our best sellers are a good place to start.', 'uplifters-site-builder-blocks')),
			textAlign: allDevices('center'),
		},
	],
	[
		'uplifters-site-builder-blocks/button-single',
		{
			text: allDevices(__('Shop now', 'uplifters-site-builder-blocks')),
			url: String(window.UpliftersStoreShop?.url || '#'),
			alignment: allDevices('center'),
		},
	],
	[
		'uplifters-site-builder-blocks/product-catalog',
		{
			queryType: 'best-selling',
			perPage: 4,
			columns: { desktop: 4, tablet: 2, mobile: 2 },
		},
		// Its own inner blocks, without Product Pagination: one row, no page links.
		[
			[
				'uplifters-site-builder-blocks/paragraph-advance',
				{
					content: allDevices(__('No products to suggest yet.', 'uplifters-site-builder-blocks')),
					textAlign: allDevices('center'),
				},
			],
		],
	],
];

const CLOSE_PATH = 'M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z';

function Editor({ attributes, setAttributes, clientId }) {
	const device = useGlobalResponsiveDevice();
	const { replaceInnerBlocks } = useDispatch(blockEditorStore);

	const {
		showCoupon = true,
		showShipping = true,
		undoRemove = true,
		showSavings = true,
		showFreeShipping = true,
		stickyTotals = true,
		checkoutText = '',
		totalsTitle = '',
		rowStyle = 'clean',
		totalsStyle = 'card',
	} = attributes;

	const layout = getResponsiveValue(attributes, 'layout', device, 'columns');
	const gap = Number(getResponsiveValue(attributes, 'gap', device, 40));
	const sideWidth = Number(getResponsiveValue(attributes, 'sideWidth', device, 380)) || 380;
	const imageSize = Number(getResponsiveValue(attributes, 'imageSize', device, 88)) || 88;
	const textColor = getResponsiveValue(attributes, 'textColor', device, '#111827');
	const mutedColor = getResponsiveValue(attributes, 'mutedColor', device, '#6b7280');
	const borderColor = getResponsiveValue(attributes, 'borderColor', device, '#e5e7eb');
	const rowBgColor = getResponsiveValue(attributes, 'rowBgColor', device, '#ffffff');
	const totalsBgColor = getResponsiveValue(attributes, 'totalsBgColor', device, '#f9fafb');
	const accentColor = getResponsiveValue(attributes, 'accentColor', device, '#15803d');
	const buttonBgColor = getResponsiveValue(attributes, 'buttonBgColor', device, '#111827');
	const buttonTextColor = getResponsiveValue(attributes, 'buttonTextColor', device, '#ffffff');
	const buttonRadius = Number(getResponsiveValue(attributes, 'buttonRadius', device, 8));
	const buttonFontSize = Number(getResponsiveValue(attributes, 'buttonFontSize', device, 16)) || 16;
	const nameFontFamily = getResponsiveValue(attributes, 'nameFontFamily', device, 'inherit');
	const nameFontSize = Number(getResponsiveValue(attributes, 'nameFontSize', device, 16)) || 16;
	const nameFontWeight = String(getResponsiveValue(attributes, 'nameFontWeight', device, '600'));
	const priceFontSize = Number(getResponsiveValue(attributes, 'priceFontSize', device, 15)) || 15;
	const titleFontSize = Number(getResponsiveValue(attributes, 'titleFontSize', device, 20)) || 20;
	const totalFontSize = Number(getResponsiveValue(attributes, 'totalFontSize', device, 20)) || 20;

	const [sample, setSample] = useState(null);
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

		fetchCartPreview()
			.then((data) => {
				if (alive) {
					setSample(data);
				}
			})
			.catch(() => {
				if (alive) {
					setSample(null);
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
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-full-cart',
			'uplifters-site-builder-blocks-full-cart--editor',
			`uplifters-site-builder-blocks-full-cart--device-${device}`,
			`is-rows-${rowStyle}`,
			`is-totals-${totalsStyle}`,
		].join(' '),
		style: {
			color: textColor,
			'--uplifters-site-builder-blocks-full-cart-image': `${imageSize}px`,
			'--uplifters-site-builder-blocks-full-cart-border': borderColor,
			'--uplifters-site-builder-blocks-full-cart-muted': mutedColor,
			'--uplifters-site-builder-blocks-full-cart-row-bg': rowBgColor,
			'--uplifters-site-builder-blocks-full-cart-totals-bg': totalsBgColor,
			'--uplifters-site-builder-blocks-full-cart-accent': accentColor,
		},
	});

	const resetEmptyState = () => {
		replaceInnerBlocks(clientId, createBlocksFromInnerBlocksTemplate(emptyTemplate()), false);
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

	const money = (minor) => formatStorePrice({ ...(sample?.currency || {}), price: minor });
	const lines = sample?.lines || [];
	const message = { textAlign: 'center', padding: '40px 0', color: mutedColor };
	const columns = layout === 'columns';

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
						label={__('Show Coupon Field', 'uplifters-site-builder-blocks')}
						help={__('Shown while coupons are turned on in WooCommerce.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showCoupon)}
						onChange={(value) => setAttributes({ showCoupon: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Show Shipping Estimate', 'uplifters-site-builder-blocks')}
						help={__('The shipping options with their prices, and an address form to work them out.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showShipping)}
						onChange={(value) => setAttributes({ showShipping: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Undo Remove', 'uplifters-site-builder-blocks')}
						help={__('After removing a product, an Undo button puts it back as it was.', 'uplifters-site-builder-blocks')}
						checked={Boolean(undoRemove)}
						onChange={(value) => setAttributes({ undoRemove: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Show "You Saved"', 'uplifters-site-builder-blocks')}
						help={__('What sale prices and coupons take off, under the total.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showSavings)}
						onChange={(value) => setAttributes({ showSavings: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Show Free Shipping Bar', 'uplifters-site-builder-blocks')}
						help={__('Above the products, while a WooCommerce Free shipping method has a minimum amount.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showFreeShipping)}
						onChange={(value) => setAttributes({ showFreeShipping: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Sticky Totals', 'uplifters-site-builder-blocks')}
						help={__('In two columns, the totals stay in view while the products scroll.', 'uplifters-site-builder-blocks')}
						checked={Boolean(stickyTotals)}
						onChange={(value) => setAttributes({ stickyTotals: Boolean(value) })}
					/>

					<TextControl
						label={__('Totals Heading', 'uplifters-site-builder-blocks')}
						value={totalsTitle}
						placeholder={__('Cart totals', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ totalsTitle: value })}
					/>

					<TextControl
						label={__('Checkout Button Text', 'uplifters-site-builder-blocks')}
						value={checkoutText}
						placeholder={__('Proceed to checkout', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ checkoutText: value })}
					/>
				</PanelBody>

				<PanelBody
					title={__('Empty Cart', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'emptyCart'}
					onToggle={() => toggleSettingsPanel('emptyCart')}
				>
					<p className="uplifters-site-builder-blocks-full-cart__help">
						{__('The blocks under the cart preview show instead of the cart while it is empty. Edit them like any other blocks.', 'uplifters-site-builder-blocks')}
					</p>

					<Button variant="secondary" onClick={resetEmptyState}>
						{__('Reset to Default Content', 'uplifters-site-builder-blocks')}
					</Button>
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
							{ label: __('Two columns: totals beside the products', 'uplifters-site-builder-blocks'), value: 'columns' },
							{ label: __('Stacked: totals under the products', 'uplifters-site-builder-blocks'), value: 'stacked' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'layout', device, value)}
					/>

					{rangeControl(__('Gap (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 40, 0, 120)}
					{rangeControl(__('Totals Width (px)', 'uplifters-site-builder-blocks'), 'sideWidth', sideWidth, 380, 260, 600)}
					{rangeControl(__('Image Size (px)', 'uplifters-site-builder-blocks'), 'imageSize', imageSize, 88, 40, 200)}
				</PanelBody>

				<PanelBody
					title={__('Products', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'items'}
					onToggle={() => toggleStylesPanel('items')}
				>
					<SelectControl
						label={__('Row Style', 'uplifters-site-builder-blocks')}
						value={rowStyle}
						options={[
							{ label: __('Clean: lines between rows', 'uplifters-site-builder-blocks'), value: 'clean' },
							{ label: __('Boxed: each row in a box', 'uplifters-site-builder-blocks'), value: 'boxed' },
							{ label: __('Minimal: space only', 'uplifters-site-builder-blocks'), value: 'minimal' },
						]}
						onChange={(value) => setAttributes({ rowStyle: value })}
					/>

					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'textColor', textColor, '#111827')}
					{colorControl(__('Secondary Text', 'uplifters-site-builder-blocks'), 'mutedColor', mutedColor, '#6b7280')}
					{colorControl(__('Lines and Borders', 'uplifters-site-builder-blocks'), 'borderColor', borderColor, '#e5e7eb')}
					{rowStyle === 'boxed' && colorControl(__('Row Background', 'uplifters-site-builder-blocks'), 'rowBgColor', rowBgColor, '#ffffff')}
				</PanelBody>

				<PanelBody
					title={__('Product Name and Price', 'uplifters-site-builder-blocks')}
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

					{rangeControl(__('Name Size (px)', 'uplifters-site-builder-blocks'), 'nameFontSize', nameFontSize, 16, 10, 40)}

					<SelectControl
						label={__('Name Weight', 'uplifters-site-builder-blocks')}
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

					{rangeControl(__('Price Size (px)', 'uplifters-site-builder-blocks'), 'priceFontSize', priceFontSize, 15, 10, 40)}
				</PanelBody>

				<PanelBody
					title={__('Totals', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'totals'}
					onToggle={() => toggleStylesPanel('totals')}
				>
					<SelectControl
						label={__('Totals Style', 'uplifters-site-builder-blocks')}
						value={totalsStyle}
						options={[
							{ label: __('Card', 'uplifters-site-builder-blocks'), value: 'card' },
							{ label: __('Plain', 'uplifters-site-builder-blocks'), value: 'plain' },
						]}
						onChange={(value) => setAttributes({ totalsStyle: value })}
					/>

					{totalsStyle === 'card' && colorControl(__('Background', 'uplifters-site-builder-blocks'), 'totalsBgColor', totalsBgColor, '#f9fafb')}
					{colorControl(__('Savings and Notes', 'uplifters-site-builder-blocks'), 'accentColor', accentColor, '#15803d')}
					{rangeControl(__('Heading Size (px)', 'uplifters-site-builder-blocks'), 'titleFontSize', titleFontSize, 20, 12, 48)}
					{rangeControl(__('Total Size (px)', 'uplifters-site-builder-blocks'), 'totalFontSize', totalFontSize, 20, 12, 48)}
				</PanelBody>

				<PanelBody
					title={__('Checkout Button', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'button'}
					onToggle={() => toggleStylesPanel('button')}
				>
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'buttonBgColor', buttonBgColor, '#111827')}
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'buttonTextColor', buttonTextColor, '#ffffff')}
					{rangeControl(__('Font Size (px)', 'uplifters-site-builder-blocks'), 'buttonFontSize', buttonFontSize, 16, 10, 30)}
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'buttonRadius', buttonRadius, 8, 0, 60)}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				{loading && <div style={message}>{__('Loading a sample cart…', 'uplifters-site-builder-blocks')}</div>}

				{!loading && lines.length === 0 && (
					<div style={message}>
						{__('Add products to the store to see a sample cart here. On the site, the block shows each shopper\'s own cart.', 'uplifters-site-builder-blocks')}
					</div>
				)}

				{!loading && lines.length > 0 && (
					<div
						className="uplifters-site-builder-blocks-full-cart__cart"
						style={{ gap: `${gap}px`, gridTemplateColumns: columns ? `minmax(0,1fr) ${sideWidth}px` : 'minmax(0,1fr)' }}
					>
						<div className="uplifters-site-builder-blocks-full-cart__main">
							{showFreeShipping && (
								<p className="uplifters-site-builder-blocks-full-cart__sample-bar">
									{__('Free Shipping Bar: shown here while a Free shipping minimum applies.', 'uplifters-site-builder-blocks')}
								</p>
							)}

							<ul className="uplifters-site-builder-blocks-full-cart__items">
								{lines.map((line) => (
									<li key={line.key} className="uplifters-site-builder-blocks-full-cart__item">
										<span className="uplifters-site-builder-blocks-full-cart__item-image">
											{line.imageUrl && <img src={line.imageUrl} alt="" />}
										</span>

										<div className="uplifters-site-builder-blocks-full-cart__item-info">
											<span
												className="uplifters-site-builder-blocks-full-cart__item-name"
												style={{ fontFamily: getFontFamilyCss(nameFontFamily), fontSize: `${nameFontSize}px`, fontWeight: nameFontWeight }}
											>
												{line.name}
											</span>

											<span className="uplifters-site-builder-blocks-full-cart__item-price" style={{ fontSize: `${priceFontSize}px` }}>
												{line.regular > line.price && <del>{money(line.regular)}</del>} {money(line.price)}
											</span>
										</div>

										<div className="uplifters-site-builder-blocks-full-cart__item-qty">
											<span className="uplifters-site-builder-blocks-full-cart__qty">
												<span className="uplifters-site-builder-blocks-full-cart__qty-button">−</span>
												<span className="uplifters-site-builder-blocks-full-cart__qty-input">{line.quantity}</span>
												<span className="uplifters-site-builder-blocks-full-cart__qty-button">+</span>
											</span>
										</div>

										<span className="uplifters-site-builder-blocks-full-cart__item-total" style={{ fontSize: `${priceFontSize}px` }}>
											{money(line.lineTotal)}
										</span>

										<span className="uplifters-site-builder-blocks-full-cart__item-remove" aria-hidden="true">
											<svg viewBox="0 0 24 24"><path d={CLOSE_PATH} /></svg>
										</span>
									</li>
								))}
							</ul>

							{undoRemove && (
								<p className="uplifters-site-builder-blocks-full-cart__help">
									{__('Removing a product shows an Undo button above the cart.', 'uplifters-site-builder-blocks')}
								</p>
							)}
						</div>

						<div className={`uplifters-site-builder-blocks-full-cart__side${columns && stickyTotals ? ' is-sticky' : ''}`}>
							<div className="uplifters-site-builder-blocks-full-cart__totals">
								<h2 className="uplifters-site-builder-blocks-full-cart__totals-title" style={{ fontSize: `${titleFontSize}px` }}>
									{totalsTitle || __('Cart totals', 'uplifters-site-builder-blocks')}
								</h2>

								{showCoupon && (
									<div>
										<span className="uplifters-site-builder-blocks-full-cart__label">{__('Have a coupon?', 'uplifters-site-builder-blocks')}</span>
										<div className="uplifters-site-builder-blocks-full-cart__coupon-row">
											<span className="uplifters-site-builder-blocks-full-cart__input">{__('Coupon code', 'uplifters-site-builder-blocks')}</span>
											<span className="uplifters-site-builder-blocks-full-cart__secondary">{__('Apply', 'uplifters-site-builder-blocks')}</span>
										</div>
									</div>
								)}

								<dl className="uplifters-site-builder-blocks-full-cart__rows">
									<div className="uplifters-site-builder-blocks-full-cart__row">
										<dt>{__('Subtotal', 'uplifters-site-builder-blocks')}</dt>
										<dd>{money(sample.subtotal)}</dd>
									</div>
								</dl>

								<div className="uplifters-site-builder-blocks-full-cart__shipping">
									<p className="uplifters-site-builder-blocks-full-cart__shipping-title">{__('Shipping', 'uplifters-site-builder-blocks')}</p>
									<p className="uplifters-site-builder-blocks-full-cart__shipping-text">
										{showShipping
											? __('The shopper\'s shipping options and their prices show here, with a form to change the address.', 'uplifters-site-builder-blocks')
											: __('Calculated at checkout', 'uplifters-site-builder-blocks')}
									</p>
								</div>

								<dl className="uplifters-site-builder-blocks-full-cart__rows">
									<div className="uplifters-site-builder-blocks-full-cart__row is-total" style={{ fontSize: `${totalFontSize}px` }}>
										<dt>{__('Total', 'uplifters-site-builder-blocks')}</dt>
										<dd>{money(sample.subtotal)}</dd>
									</div>

									{showSavings && sample.savings > 0 && (
										<div className="uplifters-site-builder-blocks-full-cart__row is-savings">
											<dt>{__('You saved', 'uplifters-site-builder-blocks')}</dt>
											<dd>{money(sample.savings)}</dd>
										</div>
									)}
								</dl>

								<span
									className="uplifters-site-builder-blocks-full-cart__checkout"
									style={{ backgroundColor: buttonBgColor, color: buttonTextColor, borderRadius: `${buttonRadius}px`, fontSize: `${buttonFontSize}px` }}
								>
									{checkoutText || __('Proceed to checkout', 'uplifters-site-builder-blocks')}
								</span>
							</div>
						</div>
					</div>
				)}

				<div className="uplifters-site-builder-blocks-full-cart__empty-editor">
					<span className="uplifters-site-builder-blocks-full-cart__empty-label">
						{__('Empty state: shown instead of the cart while it is empty', 'uplifters-site-builder-blocks')}
					</span>

					<InnerBlocks template={emptyTemplate()} templateLock={false} />
				</div>

				{lines.length > 0 && (
					<p className="uplifters-site-builder-blocks-full-cart__help">
						{sprintf(
							/* translators: %d: number of sample products. */
							__('Sample cart of %d of the store\'s best sellers. The site shows each shopper\'s own cart.', 'uplifters-site-builder-blocks'),
							lines.length
						)}
					</p>
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="full-cart" /> : <Editor {...props} />;
}
