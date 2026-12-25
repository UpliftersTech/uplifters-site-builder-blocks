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
	Button,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { chevronUp, chevronDown } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';
import {
	RawHTML,
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import { fetchProductInfoTabs } from '../../api-requests';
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

// The tabs a store usually has, in the order the site shows them by
// default. A product's own list (from the editor route) replaces this.
const DEFAULT_TABS = [
	{ key: 'description', title: __('Description', 'uplifters-site-builder-blocks') },
	{ key: 'additional_information', title: __('Additional information', 'uplifters-site-builder-blocks') },
	/* translators: %d: number of reviews. */
	{ key: 'reviews', title: __('Reviews (%d)', 'uplifters-site-builder-blocks') },
	{ key: 'product_faq', title: __('FAQ', 'uplifters-site-builder-blocks') },
	{ key: 'shipping_returns', title: __('Shipping & Returns', 'uplifters-site-builder-blocks') },
];

// What the preview shows where no product is in context (the Single Product
// template), so every tab can be styled.
const SAMPLE = {
	tabs: [
		{ key: 'description', title: __('Description', 'uplifters-site-builder-blocks'), html: `<p>${__('A short story about the product: what it is made of, how it feels and why it is worth having. On the site this is the product\'s own description.', 'uplifters-site-builder-blocks')}</p>` },
		{ key: 'additional_information', title: __('Additional information', 'uplifters-site-builder-blocks'), html: `<table class="woocommerce-product-attributes"><tbody><tr><th>${__('Material', 'uplifters-site-builder-blocks')}</th><td>${__('Cotton', 'uplifters-site-builder-blocks')}</td></tr><tr><th>${__('Color', 'uplifters-site-builder-blocks')}</th><td>${__('Blue, Green', 'uplifters-site-builder-blocks')}</td></tr></tbody></table>` },
		{ key: 'reviews', title: __('Reviews (2)', 'uplifters-site-builder-blocks'), html: '' },
		{ key: 'product_faq', title: __('FAQ', 'uplifters-site-builder-blocks'), html: `<p><strong>${__('How do I pick my size?', 'uplifters-site-builder-blocks')}</strong></p><p>${__('Measure a piece you love and compare it with the size guide.', 'uplifters-site-builder-blocks')}</p>` },
		{ key: 'shipping_returns', title: __('Shipping & Returns', 'uplifters-site-builder-blocks'), html: `<p>${__('Ships in 1–2 business days. 30-day returns.', 'uplifters-site-builder-blocks')}</p>` },
	],
	reviewCount: 2,
	reviews: [
		{ id: 1, reviewer: 'Alex', rating: 5, review: __('Lovely quality, fits perfectly.', 'uplifters-site-builder-blocks') },
		{ id: 2, reviewer: 'Sam', rating: 4, review: __('Great value. Shipping was quick.', 'uplifters-site-builder-blocks') },
	],
};

// Roughly how wide each preview device is, to apply the breakpoint.
const DEVICE_WIDTH = { desktop: 1280, tablet: 820, mobile: 390 };

// Same arrow render.php prints in each accordion title.
const CHEVRON = 'M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708';

/**
 * Hide, rename and reorder tabs the way ProductInfoTabs::arrange() does.
 *
 * @param {Array}  tabs     Tabs in their own order.
 * @param {Array}  settings The block's tabs attribute.
 * @param {number} count    Reviews, for "%d" in a custom title.
 * @return {Array} The tabs to show.
 */
const arrangeTabs = (tabs, settings, count) => {
	const byKey = new Map((Array.isArray(settings) ? settings : []).map((row, index) => [row.key, { ...row, index }]));
	const listed = [];
	const others = [];

	tabs.forEach((tab) => {
		const setting = byKey.get(tab.key);

		if (setting && setting.show === false) {
			return;
		}

		const title = setting?.title?.trim() ? setting.title.trim().replace('%d', String(count)) : tab.title.replace('%d', String(count));

		if (setting) {
			listed.push({ ...tab, title, index: setting.index });
		} else {
			others.push({ ...tab, title });
		}
	});

	listed.sort((a, b) => a.index - b.index);

	return [...listed, ...others];
};

function Editor({ attributes, setAttributes, context }) {
	const device = useGlobalResponsiveDevice();

	const {
		layout = 'tabs-accordion',
		breakpoint = 768,
		tabs: tabSettings = [],
		firstOpen = true,
		tabStyle = 'underline',
		accordionIcon = 'chevron',
	} = attributes;

	const productId = Number(context?.postId) || 0;
	const isProductContext =
		productId > 0 && (!context?.postType || context.postType === 'product');

	const titleFontFamily = getResponsiveValue(attributes, 'titleFontFamily', device, 'inherit');
	const titleFontSize = Number(getResponsiveValue(attributes, 'titleFontSize', device, 16)) || 16;
	const titleFontWeight = String(getResponsiveValue(attributes, 'titleFontWeight', device, '600'));
	const contentFontSize = Number(getResponsiveValue(attributes, 'contentFontSize', device, 16)) || 16;
	const titleColor = getResponsiveValue(attributes, 'titleColor', device, '#6b7280');
	const activeTitleColor = getResponsiveValue(attributes, 'activeTitleColor', device, '#111827');
	const accentColor = getResponsiveValue(attributes, 'accentColor', device, '#111827');
	const accentTextColor = getResponsiveValue(attributes, 'accentTextColor', device, '#ffffff');
	const tabBgColor = getResponsiveValue(attributes, 'tabBgColor', device, '#f3f4f6');
	const panelBgColor = getResponsiveValue(attributes, 'panelBgColor', device, '#ffffff');
	const contentColor = getResponsiveValue(attributes, 'contentColor', device, '#374151');
	const borderWidth = Number(getResponsiveValue(attributes, 'borderWidth', device, 1));
	const borderColor = getResponsiveValue(attributes, 'borderColor', device, '#e5e7eb');
	const radius = Number(getResponsiveValue(attributes, 'radius', device, 10));

	const isTabs = layout === 'tabs' || (layout === 'tabs-accordion' && DEVICE_WIDTH[device] >= (Number(breakpoint) || 768));

	const [product, setProduct] = useState(null);
	const [loading, setLoading] = useState(isProductContext);

	// The tab, or the accordion items, open in the preview.
	const [activeTab, setActiveTab] = useState(0);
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
			setProduct(null);
			setLoading(false);

			return undefined;
		}

		setLoading(true);

		fetchProductInfoTabs({ productId })
			.then((data) => {
				if (alive) {
					setProduct(data);
				}
			})
			.catch(() => {
				if (alive) {
					setProduct(null);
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

	const source = isProductContext ? product : SAMPLE;

	const panels = useMemo(
		() => (source ? arrangeTabs(source.tabs, tabSettings, source.reviewCount) : []),
		[source, tabSettings]
	);

	// The rows of the Tabs setting: those already set, in their order, then
	// any other tab this product (or a usual store) has.
	const settingRows = useMemo(() => {
		const known = source?.tabs?.length ? source.tabs : DEFAULT_TABS;
		const saved = Array.isArray(tabSettings) ? tabSettings : [];
		const rows = saved.map((row) => ({
			key: row.key,
			show: row.show !== false,
			title: row.title || '',
			label: known.find((tab) => tab.key === row.key)?.title || DEFAULT_TABS.find((tab) => tab.key === row.key)?.title || row.key,
		}));

		known.forEach((tab) => {
			if (!rows.some((row) => row.key === tab.key)) {
				rows.push({ key: tab.key, show: true, title: '', label: tab.title });
			}
		});

		return rows;
	}, [source, tabSettings]);

	const saveRows = (rows) => {
		setAttributes({ tabs: rows.map(({ key, show, title }) => ({ key, show, title })) });
	};

	const updateRow = (index, change) => {
		saveRows(settingRows.map((row, i) => (i === index ? { ...row, ...change } : row)));
	};

	const moveRow = (index, step) => {
		const target = index + step;

		if (target < 0 || target >= settingRows.length) {
			return;
		}

		const rows = [...settingRows];
		[rows[index], rows[target]] = [rows[target], rows[index]];
		saveRows(rows);
	};

	const current = Math.min(activeTab, Math.max(0, panels.length - 1));

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 700', 'uplifters-site-builder-blocks'), color: '#374151' },
			{ name: __('Gray 500', 'uplifters-site-builder-blocks'), color: '#6b7280' },
			{ name: __('Gray 200', 'uplifters-site-builder-blocks'), color: '#e5e7eb' },
			{ name: __('Gray 100', 'uplifters-site-builder-blocks'), color: '#f3f4f6' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
			{ name: __('Red 600', 'uplifters-site-builder-blocks'), color: '#dc2626' },
			{ name: __('Green 600', 'uplifters-site-builder-blocks'), color: '#16a34a' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-product-info-tabs',
			'uplifters-site-builder-blocks-product-info-tabs--editor',
			`uplifters-site-builder-blocks-product-info-tabs--device-${device}`,
			`is-tab-style-${tabStyle}`,
			`is-icon-${accordionIcon}`,
			isTabs ? 'is-tabs' : '',
		]
			.filter(Boolean)
			.join(' '),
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

	const titleFont = {
		fontSize: `${titleFontSize}px`,
		fontWeight: titleFontWeight,
		fontFamily: getFontFamilyCss(titleFontFamily),
	};

	const panelStyle = {
		color: contentColor,
		fontSize: `${contentFontSize}px`,
	};

	const panelContent = (panel) => {
		if (panel.key === 'reviews') {
			return (
				<>
					{source.reviews.length === 0 && (
						<p>{__('There are no reviews yet.', 'uplifters-site-builder-blocks')}</p>
					)}

					{source.reviews.length > 0 && (
						<ol className="uplifters-site-builder-blocks-product-info-tabs__reviews">
							{source.reviews.map((review) => (
								<li key={review.id} style={{ borderBottomColor: borderColor }}>
									<span className="uplifters-site-builder-blocks-product-info-tabs__stars" aria-hidden="true">
										{'★'.repeat(Math.round(review.rating))}
										<span style={{ opacity: 0.25 }}>{'★'.repeat(5 - Math.round(review.rating))}</span>
									</span>
									<strong>{review.reviewer}</strong>
									<span>{review.review}</span>
								</li>
							))}
						</ol>
					)}

					<p className="uplifters-site-builder-blocks-product-info-tabs__note">
						{__('On the site, WooCommerce\'s review form follows the reviews.', 'uplifters-site-builder-blocks')}
					</p>
				</>
			);
		}

		return <RawHTML>{panel.html}</RawHTML>;
	};

	const renderTabs = () => {
		const tabStyleFor = (isActive) => {
			const style = { ...titleFont, color: isActive ? activeTitleColor : titleColor };

			if (tabStyle === 'boxed') {
				return {
					...style,
					borderWidth: `${borderWidth}px`,
					borderColor,
					borderRadius: `${radius}px ${radius}px 0 0`,
					marginBottom: `-${borderWidth}px`,
					backgroundColor: isActive ? panelBgColor : tabBgColor,
					...(isActive ? { paddingBottom: `${12 + borderWidth}px` } : {}),
				};
			}

			if (tabStyle === 'pills') {
				return {
					...style,
					backgroundColor: isActive ? accentColor : tabBgColor,
					color: isActive ? accentTextColor : titleColor,
				};
			}

			return {
				...style,
				marginBottom: `-${borderWidth}px`,
				borderBottomColor: isActive ? accentColor : 'transparent',
			};
		};

		const panel = panels[current];

		return (
			<>
				<div
					className="uplifters-site-builder-blocks-product-info-tabs__tabs"
					role="tablist"
					style={tabStyle === 'underline' ? { borderBottom: `${borderWidth}px solid ${borderColor}` } : undefined}
				>
					{panels.map((item, index) => (
						<button
							key={item.key}
							type="button"
							role="tab"
							aria-selected={index === current}
							className="uplifters-site-builder-blocks-product-info-tabs__tab"
							style={tabStyleFor(index === current)}
							onClick={() => setActiveTab(index)}
						>
							<RawHTML>{item.title}</RawHTML>
						</button>
					))}
				</div>

				{panel && (
					<div
						className="uplifters-site-builder-blocks-product-info-tabs__item"
						style={
							tabStyle === 'boxed'
								? { border: `${borderWidth}px solid ${borderColor}`, borderRadius: `0 ${radius}px ${radius}px ${radius}px`, backgroundColor: panelBgColor }
								: undefined
						}
					>
						<div className="uplifters-site-builder-blocks-product-info-tabs__panel" style={panelStyle}>
							{panelContent(panel)}
						</div>
					</div>
				)}
			</>
		);
	};

	const renderAccordion = () => (
		<div className="uplifters-site-builder-blocks-product-info-tabs__group">
			{panels.map((panel, index) => {
				const isOpen = openItems.includes(index);

				return (
					<div
						key={panel.key}
						className={`uplifters-site-builder-blocks-product-info-tabs__item${isOpen ? ' is-open' : ''}`}
						style={{
							border: `${borderWidth}px solid ${borderColor}`,
							borderRadius: `${radius}px`,
							backgroundColor: panelBgColor,
						}}
					>
						<button
							type="button"
							className="uplifters-site-builder-blocks-product-info-tabs__title"
							style={{ ...titleFont, color: isOpen ? activeTitleColor : titleColor }}
							aria-expanded={isOpen}
							onClick={() =>
								setOpenItems((items) =>
									items.includes(index) ? items.filter((item) => item !== index) : [...items, index]
								)
							}
						>
							<span className="uplifters-site-builder-blocks-product-info-tabs__label">
								<RawHTML>{panel.title}</RawHTML>
							</span>
							<span className="uplifters-site-builder-blocks-product-info-tabs__icon" aria-hidden="true">
								{accordionIcon === 'chevron' && (
									<svg viewBox="0 0 16 16" focusable="false">
										<path fillRule="evenodd" d={CHEVRON} />
									</svg>
								)}
							</span>
						</button>

						{isOpen && (
							<div className="uplifters-site-builder-blocks-product-info-tabs__panel" style={panelStyle}>
								{panelContent(panel)}
							</div>
						)}
					</div>
				);
			})}
		</div>
	);

	const renderPreview = () => {
		if (loading) {
			return <p className="uplifters-site-builder-blocks-product-info-tabs__note">{__('Loading product…', 'uplifters-site-builder-blocks')}</p>;
		}

		if (!source) {
			return <p className="uplifters-site-builder-blocks-product-info-tabs__note">{__('This product could not be loaded. On the site its tabs show as usual.', 'uplifters-site-builder-blocks')}</p>;
		}

		if (panels.length === 0) {
			return <p className="uplifters-site-builder-blocks-product-info-tabs__note">{__('Every tab is hidden, or this product has none to show.', 'uplifters-site-builder-blocks')}</p>;
		}

		return (
			<>
				{isTabs ? renderTabs() : renderAccordion()}
				{!isProductContext && (
					<p className="uplifters-site-builder-blocks-product-info-tabs__note">
						{__('Example tabs. On the site each product shows its own, and the FAQ and Shipping & Returns tabs only when they have something to say.', 'uplifters-site-builder-blocks')}
					</p>
				)}
			</>
		);
	};

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Tabs', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'tabs'}
					onToggle={() => toggleSettingsPanel('tabs')}
				>
					<p style={{ marginTop: 0, color: '#6b7280' }}>
						{
							/* translators: %d: stays as typed; the store types it in a Reviews title, where it becomes the number of reviews. */
							__('Show, rename and reorder the tabs. "%d" in the Reviews title becomes the number of reviews. FAQ and Shipping & Returns show only for products that have them.', 'uplifters-site-builder-blocks')
						}
					</p>

					{settingRows.map((row, index) => (
						<div key={row.key} className="uplifters-site-builder-blocks-product-info-tabs__setting-row">
							<div className="uplifters-site-builder-blocks-product-info-tabs__setting-head">
								<ToggleControl
									label={row.label.replace('%d', '').replace('()', '').trim() || row.key}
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
									disabled={index === settingRows.length - 1}
									onClick={() => moveRow(index, 1)}
								/>
							</div>

							{row.show && (
								<TextControl
									label={__('Title', 'uplifters-site-builder-blocks')}
									hideLabelFromVision
									value={row.title}
									placeholder={row.label}
									onChange={(value) => updateRow(index, { title: value })}
								/>
							)}
						</div>
					))}

					<ToggleControl
						label={__('Open First Item', 'uplifters-site-builder-blocks')}
						help={__('The first tab, or the first accordion item, starts open.', 'uplifters-site-builder-blocks')}
						checked={Boolean(firstOpen)}
						onChange={(value) => {
							setAttributes({ firstOpen: Boolean(value) });
							setOpenItems(value ? [0] : []);
						}}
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
							{ label: __('Tabs', 'uplifters-site-builder-blocks'), value: 'tabs' },
							{ label: __('Accordion', 'uplifters-site-builder-blocks'), value: 'accordion' },
							{ label: __('Tabs → Accordion', 'uplifters-site-builder-blocks'), value: 'tabs-accordion' },
						]}
						help={layout === 'tabs-accordion' ? __('Tabs on wider screens, an accordion below the breakpoint.', 'uplifters-site-builder-blocks') : ''}
						onChange={(value) => setAttributes({ layout: value })}
					/>

					{layout === 'tabs-accordion' && (
						<RangeControl
							label={__('Breakpoint (px)', 'uplifters-site-builder-blocks')}
							help={__('Below this screen width the tabs become an accordion.', 'uplifters-site-builder-blocks')}
							value={Number(breakpoint) || 768}
							onChange={(value) => setAttributes({ breakpoint: Number(value) || 768 })}
							min={320}
							max={1600}
							step={1}
						/>
					)}
				</PanelBody>

				<PanelBody
					title={__('Tabs', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'tabs'}
					onToggle={() => toggleStylesPanel('tabs')}
				>
					<SelectControl
						label={__('Tab Style', 'uplifters-site-builder-blocks')}
						value={tabStyle}
						options={[
							{ label: __('Underline', 'uplifters-site-builder-blocks'), value: 'underline' },
							{ label: __('Pills', 'uplifters-site-builder-blocks'), value: 'pills' },
							{ label: __('Boxed', 'uplifters-site-builder-blocks'), value: 'boxed' },
						]}
						onChange={(value) => setAttributes({ tabStyle: value })}
					/>

					<SelectControl
						label={__('Accordion Icon', 'uplifters-site-builder-blocks')}
						value={accordionIcon}
						options={[
							{ label: __('Chevron', 'uplifters-site-builder-blocks'), value: 'chevron' },
							{ label: __('Plus', 'uplifters-site-builder-blocks'), value: 'plus' },
						]}
						onChange={(value) => setAttributes({ accordionIcon: value })}
					/>
				</PanelBody>

				<PanelBody
					title={__('Colors', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'colors'}
					onToggle={() => toggleStylesPanel('colors')}
				>
					{colorControl(__('Title', 'uplifters-site-builder-blocks'), 'titleColor', titleColor, '#6b7280')}
					{colorControl(__('Active Title', 'uplifters-site-builder-blocks'), 'activeTitleColor', activeTitleColor, '#111827')}
					{tabStyle !== 'boxed' && colorControl(tabStyle === 'pills' ? __('Active Pill', 'uplifters-site-builder-blocks') : __('Underline', 'uplifters-site-builder-blocks'), 'accentColor', accentColor, '#111827')}
					{tabStyle === 'pills' && colorControl(__('Active Pill Text', 'uplifters-site-builder-blocks'), 'accentTextColor', accentTextColor, '#ffffff')}
					{tabStyle !== 'underline' && colorControl(__('Tab Background', 'uplifters-site-builder-blocks'), 'tabBgColor', tabBgColor, '#f3f4f6')}
					{colorControl(__('Panel Background', 'uplifters-site-builder-blocks'), 'panelBgColor', panelBgColor, '#ffffff')}
					{colorControl(__('Content', 'uplifters-site-builder-blocks'), 'contentColor', contentColor, '#374151')}
				</PanelBody>

				<PanelBody
					title={__('Typography', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'typography'}
					onToggle={() => toggleStylesPanel('typography')}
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

					{rangeControl(__('Title Size (px)', 'uplifters-site-builder-blocks'), 'titleFontSize', titleFontSize, 16, 10, 32)}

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
						onChange={(value) =>
							setResponsiveValue(attributes, setAttributes, 'titleFontWeight', device, value)
						}
					/>

					{rangeControl(__('Content Size (px)', 'uplifters-site-builder-blocks'), 'contentFontSize', contentFontSize, 16, 10, 28)}
				</PanelBody>

				<PanelBody
					title={__('Border', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'border'}
					onToggle={() => toggleStylesPanel('border')}
				>
					{rangeControl(__('Width (px)', 'uplifters-site-builder-blocks'), 'borderWidth', borderWidth, 1, 0, 6)}
					{colorControl(__('Color', 'uplifters-site-builder-blocks'), 'borderColor', borderColor, '#e5e7eb')}
					{rangeControl(__('Radius (px)', 'uplifters-site-builder-blocks'), 'radius', radius, 10, 0, 40)}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>{renderPreview()}</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="product-info-tabs" /> : <Editor {...props} />;
}
