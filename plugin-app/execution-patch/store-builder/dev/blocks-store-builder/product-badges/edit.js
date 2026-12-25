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
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import {
	earnsBadge,
	getDefaultBadgeLabel,
	getSaleText,
	fetchProductBadges,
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

// Same shapes render.php draws.
const SHAPES = {
	rounded: { padding: '.3em .65em', borderRadius: '4px' },
	pill: { padding: '.3em .8em', borderRadius: '999px' },
	circle: { justifyContent: 'center', width: '3.6em', height: '3.6em', padding: '.25em', borderRadius: '50%', textAlign: 'center', whiteSpace: 'normal', lineHeight: 1.05 },
};

// What the preview shows where no product is in context (the Single Product
// template): a new product on sale, so both badges can be styled.
const SAMPLE = { onSale: true, salePercent: 20, isNew: true };

function Editor({ attributes, setAttributes, context }) {
	const device = useGlobalResponsiveDevice();

	const {
		showSale = true,
		saleText = '',
		showNew = true,
		newText = '',
		position = 'top-left',
		shape = 'rounded',
		uppercase = false,
	} = attributes;

	const newDays = Number(attributes.newDays) || 30;

	const productId = Number(context?.postId) || 0;
	const isProductContext =
		productId > 0 && (!context?.postType || context.postType === 'product');

	const offset = Number(getResponsiveValue(attributes, 'offset', device, 12));
	const fontFamily = getResponsiveValue(attributes, 'fontFamily', device, 'inherit');
	const fontSize = Number(getResponsiveValue(attributes, 'fontSize', device, 12)) || 12;
	const fontWeight = String(getResponsiveValue(attributes, 'fontWeight', device, '700'));
	const saleBgColor = getResponsiveValue(attributes, 'saleBgColor', device, '#dc2626');
	const saleTextColor = getResponsiveValue(attributes, 'saleTextColor', device, '#ffffff');
	const newBgColor = getResponsiveValue(attributes, 'newBgColor', device, '#2563eb');
	const newTextColor = getResponsiveValue(attributes, 'newTextColor', device, '#ffffff');

	const [product, setProduct] = useState(null);
	const [loading, setLoading] = useState(isProductContext);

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

		fetchProductBadges({ productId, newDays })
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
	}, [productId, isProductContext, newDays]);

	const palette = useMemo(
		() => [
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 500', 'uplifters-site-builder-blocks'), color: '#6b7280' },
			{ name: __('Red 600', 'uplifters-site-builder-blocks'), color: '#dc2626' },
			{ name: __('Orange 600', 'uplifters-site-builder-blocks'), color: '#ea580c' },
			{ name: __('Amber 500', 'uplifters-site-builder-blocks'), color: '#f59e0b' },
			{ name: __('Green 600', 'uplifters-site-builder-blocks'), color: '#16a34a' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
			{ name: __('Violet 600', 'uplifters-site-builder-blocks'), color: '#7c3aed' },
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

	// The badges render.php shows: the product's, or the example's. Sale first.
	const source = isProductContext ? product : SAMPLE;
	const badges = [];

	if (source && showSale && earnsBadge(source, 'sale')) {
		badges.push({ type: 'sale', text: getSaleText(source, saleText) });
	}

	if (source && showNew && earnsBadge(source, 'new')) {
		badges.push({ type: 'new', text: newText.trim() || getDefaultBadgeLabel('new') });
	}

	const [y, x] = position.split('-');

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-product-badges',
			'uplifters-site-builder-blocks-product-badges--editor',
			`uplifters-site-builder-blocks-product-badges--device-${device}`,
		].join(' '),
	});

	const labelStyle = {
		...(SHAPES[shape] || SHAPES.rounded),
		fontFamily: getFontFamilyCss(fontFamily),
		fontSize: `${fontSize}px`,
		fontWeight,
		textTransform: uppercase ? 'uppercase' : undefined,
		letterSpacing: uppercase ? '0.04em' : undefined,
	};

	const renderPreview = () => {
		if (loading) {
			return <p className="uplifters-site-builder-blocks-product-badges__note">{__('Loading product…', 'uplifters-site-builder-blocks')}</p>;
		}

		if (isProductContext && !product) {
			return <p className="uplifters-site-builder-blocks-product-badges__note">{__('This product could not be loaded. On the site its badges show as usual.', 'uplifters-site-builder-blocks')}</p>;
		}

		if (badges.length === 0) {
			return <p className="uplifters-site-builder-blocks-product-badges__note">{__('This product is not on sale or new, so it shows no badge on the site.', 'uplifters-site-builder-blocks')}</p>;
		}

		// Drawn over a stand-in image here, as the editor's own block wrappers
		// keep it from finding the real one.
		return (
			<div className="uplifters-site-builder-blocks-product-badges__stage">
				<div
					className="uplifters-site-builder-blocks-product-badges__list"
					style={{
						[y]: `${offset}px`,
						[x]: `${offset}px`,
						alignItems: x === 'right' ? 'flex-end' : 'flex-start',
					}}
				>
					{badges.map((badge) => (
						<span
							key={badge.type}
							className={`uplifters-site-builder-blocks-product-badges__label is-${badge.type}`}
							style={{
								...labelStyle,
								backgroundColor: badge.type === 'sale' ? saleBgColor : newBgColor,
								color: badge.type === 'sale' ? saleTextColor : newTextColor,
							}}
						>
							{badge.text}
						</span>
					))}
				</div>
			</div>
		);
	};

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Badges', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'badges'}
					onToggle={() => toggleSettingsPanel('badges')}
				>
					<p style={{ marginTop: 0, color: '#6b7280' }}>
						{__('Each badge shows by itself, from the product: Sale while it is on sale, New for the days after it is published. A product that earns both shows both, Sale first.', 'uplifters-site-builder-blocks')}
					</p>

					<ToggleControl
						label={__('Show Sale Badge', 'uplifters-site-builder-blocks')}
						checked={Boolean(showSale)}
						onChange={(value) => setAttributes({ showSale: Boolean(value) })}
					/>

					{showSale && (
						<TextControl
							label={__('Sale Text', 'uplifters-site-builder-blocks')}
							help={__('{percent} becomes the discount, e.g. "Sale {percent}". A variable product shows "Up to −30%".', 'uplifters-site-builder-blocks')}
							value={saleText}
							placeholder="{percent}"
							onChange={(value) => setAttributes({ saleText: value })}
						/>
					)}

					<ToggleControl
						label={__('Show New Badge', 'uplifters-site-builder-blocks')}
						checked={Boolean(showNew)}
						onChange={(value) => setAttributes({ showNew: Boolean(value) })}
					/>

					{showNew && (
						<>
							<RangeControl
								label={__('New for (days)', 'uplifters-site-builder-blocks')}
								help={__('Days after the product is published.', 'uplifters-site-builder-blocks')}
								value={newDays}
								onChange={(value) => setAttributes({ newDays: Number(value) || 30 })}
								min={1}
								max={365}
								step={1}
							/>

							<TextControl
								label={__('New Text', 'uplifters-site-builder-blocks')}
								value={newText}
								placeholder={getDefaultBadgeLabel('new')}
								onChange={(value) => setAttributes({ newText: value })}
							/>
						</>
					)}
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Shape and Position', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'shapePosition'}
					onToggle={() => toggleStylesPanel('shapePosition')}
				>
					<SelectControl
						label={__('Shape', 'uplifters-site-builder-blocks')}
						value={shape}
						options={[
							{ label: __('Rounded', 'uplifters-site-builder-blocks'), value: 'rounded' },
							{ label: __('Pill', 'uplifters-site-builder-blocks'), value: 'pill' },
							{ label: __('Circle', 'uplifters-site-builder-blocks'), value: 'circle' },
						]}
						onChange={(value) => setAttributes({ shape: value })}
					/>

					<SelectControl
						label={__('Position', 'uplifters-site-builder-blocks')}
						value={position}
						options={[
							{ label: __('Top left', 'uplifters-site-builder-blocks'), value: 'top-left' },
							{ label: __('Top right', 'uplifters-site-builder-blocks'), value: 'top-right' },
							{ label: __('Bottom left', 'uplifters-site-builder-blocks'), value: 'bottom-left' },
							{ label: __('Bottom right', 'uplifters-site-builder-blocks'), value: 'bottom-right' },
						]}
						help={__('The corner of the block the badges are placed in. Put this block in the product card (or a Group with the product image) beside the Product Image, and they sit on the image.', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ position: value })}
					/>

					{rangeControl(__('Offset From the Corner (px)', 'uplifters-site-builder-blocks'), 'offset', offset, 12, 0, 60)}
				</PanelBody>

				<PanelBody
					title={__('Colors', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'colors'}
					onToggle={() => toggleStylesPanel('colors')}
				>
					{showSale && colorControl(__('Sale Background', 'uplifters-site-builder-blocks'), 'saleBgColor', saleBgColor, '#dc2626')}
					{showSale && colorControl(__('Sale Text', 'uplifters-site-builder-blocks'), 'saleTextColor', saleTextColor, '#ffffff')}
					{showNew && colorControl(__('New Background', 'uplifters-site-builder-blocks'), 'newBgColor', newBgColor, '#2563eb')}
					{showNew && colorControl(__('New Text', 'uplifters-site-builder-blocks'), 'newTextColor', newTextColor, '#ffffff')}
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
						attributeName="fontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>

					{rangeControl(__('Text Size (px)', 'uplifters-site-builder-blocks'), 'fontSize', fontSize, 12, 8, 32)}

					<SelectControl
						label={__('Text Weight', 'uplifters-site-builder-blocks')}
						value={fontWeight}
						options={[
							{ label: __('Regular', 'uplifters-site-builder-blocks'), value: '400' },
							{ label: __('Medium', 'uplifters-site-builder-blocks'), value: '500' },
							{ label: __('Semi Bold', 'uplifters-site-builder-blocks'), value: '600' },
							{ label: __('Bold', 'uplifters-site-builder-blocks'), value: '700' },
							{ label: __('Extra Bold', 'uplifters-site-builder-blocks'), value: '800' },
						]}
						onChange={(value) =>
							setResponsiveValue(attributes, setAttributes, 'fontWeight', device, value)
						}
					/>

					<ToggleControl
						label={__('Uppercase', 'uplifters-site-builder-blocks')}
						checked={Boolean(uppercase)}
						onChange={(value) => setAttributes({ uppercase: Boolean(value) })}
					/>
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				{renderPreview()}
				{!isProductContext && (
					<p className="uplifters-site-builder-blocks-product-badges__note">
						{__('Example badges. On the site each product shows the ones it earns.', 'uplifters-site-builder-blocks')}
					</p>
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="product-badges" /> : <Editor {...props} />;
}
