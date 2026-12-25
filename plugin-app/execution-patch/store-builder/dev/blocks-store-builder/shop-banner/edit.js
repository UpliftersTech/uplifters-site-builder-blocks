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

import { __, _n, sprintf } from '@wordpress/i18n';
import {
	RawHTML,
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import {
	fetchProductCategories,
	flattenTerms,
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

function Editor({ attributes, setAttributes, context }) {
	const device = useGlobalResponsiveDevice();

	const {
		showDescription = true,
		showBreadcrumb = false,
		showCount = true,
	} = attributes;

	const bgColor = getResponsiveValue(attributes, 'bgColor', device, '#f3f4f6');
	const textColor = getResponsiveValue(attributes, 'textColor', device, '#111827');
	const contentAlign = getResponsiveValue(attributes, 'contentAlign', device, 'left');
	const padding = Number(getResponsiveValue(attributes, 'padding', device, 24));
	const titleFontFamily = getResponsiveValue(attributes, 'titleFontFamily', device, 'inherit');
	const titleFontSize = Number(getResponsiveValue(attributes, 'titleFontSize', device, 28)) || 28;
	const titleFontWeight = String(getResponsiveValue(attributes, 'titleFontWeight', device, '700'));
	const descriptionFontSize = Number(getResponsiveValue(attributes, 'descriptionFontSize', device, 15)) || 15;
	const metaFontSize = Number(getResponsiveValue(attributes, 'metaFontSize', device, 13)) || 13;

	// What the preview shows: the shop page, or one category (editor only).
	const [previewTerm, setPreviewTerm] = useState(0);
	const [categories, setCategories] = useState([]);

	const [openStylesPanel, setOpenStylesPanel] = useState(null);

	const toggleStylesPanel = (panelName) => {
		setOpenStylesPanel((currentPanel) =>
			currentPanel === panelName ? null : panelName
		);
	};

	useEffect(() => {
		let alive = true;

		fetchProductCategories()
			.then((data) => {
				if (alive) {
					setCategories(flattenTerms(Array.isArray(data) ? data : []));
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

	// ShopArchive's editor data: the shop page's title and count.
	const shop = window.UpliftersStoreShop || {};
	const term = categories.find((item) => item.id === previewTerm);
	const shown = term
		? { title: term.name, description: term.description, count: term.count, trail: [__('Home', 'uplifters-site-builder-blocks'), shop.title || __('Shop', 'uplifters-site-builder-blocks'), term.name] }
		: { title: context?.['uplifters-site-builder-blocks/productSearch'] ? __('Search results for “search term”', 'uplifters-site-builder-blocks') : shop.title || __('Shop', 'uplifters-site-builder-blocks'), description: '', count: Number(shop.count) || 0, trail: [__('Home', 'uplifters-site-builder-blocks'), shop.title || __('Shop', 'uplifters-site-builder-blocks')] };

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 600', 'uplifters-site-builder-blocks'), color: '#4b5563' },
			{ name: __('Gray 100', 'uplifters-site-builder-blocks'), color: '#f3f4f6' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Blue 900', 'uplifters-site-builder-blocks'), color: '#1e3a8a' },
			{ name: __('Rose 700', 'uplifters-site-builder-blocks'), color: '#be123c' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-shop-banner',
			'uplifters-site-builder-blocks-shop-banner--editor',
			`uplifters-site-builder-blocks-shop-banner--device-${device}`,
		].join(' '),
		style: {
			padding: `${padding}px`,
			backgroundColor: bgColor,
			color: textColor,
			textAlign: contentAlign,
			alignItems: JUSTIFY[contentAlign],
		},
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

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody title={__('Content', 'uplifters-site-builder-blocks')} initialOpen={false}>
					<p className="uplifters-site-builder-blocks-shop-banner__help">
						{__('On category, tag and brand pages the banner shows that page\'s name and description; on the shop page, the shop page\'s title; on a product search, the words searched. Its title is the page\'s main heading, so leave out any other page title.', 'uplifters-site-builder-blocks')}
					</p>

					<ToggleControl
						label={__('Show Description', 'uplifters-site-builder-blocks')}
						checked={Boolean(showDescription)}
						onChange={(value) => setAttributes({ showDescription: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Show Breadcrumb', 'uplifters-site-builder-blocks')}
						help={__('WooCommerce\'s trail: Home / Shop / Category.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showBreadcrumb)}
						onChange={(value) => setAttributes({ showBreadcrumb: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Show Product Count', 'uplifters-site-builder-blocks')}
						checked={Boolean(showCount)}
						onChange={(value) => setAttributes({ showCount: Boolean(value) })}
					/>

					<SelectControl
						label={__('Preview As', 'uplifters-site-builder-blocks')}
						help={__('Only for this preview: the site always shows the page it is on.', 'uplifters-site-builder-blocks')}
						value={String(previewTerm)}
						options={[
							{ label: __('The shop page', 'uplifters-site-builder-blocks'), value: '0' },
							...categories.map((item) => ({
								label: `${'— '.repeat(item.depth || 0)}${item.name}`,
								value: String(item.id),
							})),
						]}
						onChange={(value) => setPreviewTerm(Number(value) || 0)}
					/>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Colors', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'colors'}
					onToggle={() => toggleStylesPanel('colors')}
				>
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'textColor', textColor, '#111827')}
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'bgColor', bgColor, '#f3f4f6')}
				</PanelBody>

				<PanelBody
					title={__('Typography', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'typography'}
					onToggle={() => toggleStylesPanel('typography')}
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

					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'titleFontSize', titleFontSize, 28, 16, 96)}

					<SelectControl
						label={__('Weight', 'uplifters-site-builder-blocks')}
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

					{rangeControl(__('Description Size (px)', 'uplifters-site-builder-blocks'), 'descriptionFontSize', descriptionFontSize, 15, 10, 40)}
					{rangeControl(__('Breadcrumb and Count Size (px)', 'uplifters-site-builder-blocks'), 'metaFontSize', metaFontSize, 13, 10, 30)}
				</PanelBody>

				<PanelBody
					title={__('Content Box', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'box'}
					onToggle={() => toggleStylesPanel('box')}
				>
					<SelectControl
						label={__('Alignment', 'uplifters-site-builder-blocks')}
						value={contentAlign}
						options={[
							{ label: __('Left', 'uplifters-site-builder-blocks'), value: 'left' },
							{ label: __('Center', 'uplifters-site-builder-blocks'), value: 'center' },
							{ label: __('Right', 'uplifters-site-builder-blocks'), value: 'right' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'contentAlign', device, value)}
					/>

					{rangeControl(__('Padding (px)', 'uplifters-site-builder-blocks'), 'padding', padding, 24, 0, 160)}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				{showBreadcrumb && (
					<nav className="uplifters-site-builder-blocks-shop-banner__breadcrumb" style={{ fontSize: `${metaFontSize}px` }} aria-hidden="true">
						{shown.trail.map((crumb, index) => (
							<span key={index}>
								{index > 0 && <span className="uplifters-site-builder-blocks-shop-banner__separator">/</span>}
								{crumb}
							</span>
						))}
					</nav>
				)}

				<h1
					className="uplifters-site-builder-blocks-shop-banner__title"
					style={{ fontFamily: getFontFamilyCss(titleFontFamily), fontSize: `${titleFontSize}px`, fontWeight: titleFontWeight }}
				>
					{shown.title}
				</h1>

				{showDescription && shown.description && (
					<RawHTML className="uplifters-site-builder-blocks-shop-banner__description" style={{ fontSize: `${descriptionFontSize}px` }}>
						{shown.description}
					</RawHTML>
				)}

				{showCount && (
					<p className="uplifters-site-builder-blocks-shop-banner__count" style={{ fontSize: `${metaFontSize}px` }}>
						{sprintf(
							/* translators: %s: number of products on the page's archive. */
							_n('%s product', '%s products', shown.count, 'uplifters-site-builder-blocks'),
							shown.count
						)}
					</p>
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="shop-banner" /> : <Editor {...props} />;
}
