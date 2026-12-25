import './editor.scss';
import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import {
	InspectorControls,
	MediaUpload,
	MediaUploadCheck,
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

import { __, _n, sprintf } from '@wordpress/i18n';
import {
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import {
	fetchShopByPrice,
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

// ProductPriceRanges::MAX_RANGES.
const MAX_RANGES = 12;

const emptyRange = (min) => ({ min, max: '', label: '', imageId: 0, imageUrl: '', color: '' });

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		showCounts = false,
		linkTarget = 'shop',
		hoverEffect = 'lift',
	} = attributes;

	const categoryId = Number(attributes.categoryId) || 0;
	const ranges = useMemo(() => (Array.isArray(attributes.ranges) ? attributes.ranges : []), [attributes.ranges]);
	const rangesKey = JSON.stringify(ranges.map((range) => [range?.min, range?.max, range?.label]));

	const columns = Number(getResponsiveValue(attributes, 'columns', device, 4)) || 4;
	const gap = Number(getResponsiveValue(attributes, 'gap', device, 16));
	const tileHeight = Number(getResponsiveValue(attributes, 'tileHeight', device, 140)) || 140;
	const tileBgColor = getResponsiveValue(attributes, 'tileBgColor', device, '#f3f4f6');
	const tileBorderColor = getResponsiveValue(attributes, 'tileBorderColor', device, '#e5e7eb');
	const tileRadius = Number(getResponsiveValue(attributes, 'tileRadius', device, 12));
	const labelFontFamily = getResponsiveValue(attributes, 'labelFontFamily', device, 'inherit');
	const labelFontSize = Number(getResponsiveValue(attributes, 'labelFontSize', device, 20)) || 20;
	const labelFontWeight = String(getResponsiveValue(attributes, 'labelFontWeight', device, '700'));
	const labelColor = getResponsiveValue(attributes, 'labelColor', device, '#111827');
	const imageTextColor = getResponsiveValue(attributes, 'imageTextColor', device, '#ffffff');
	const shadeColor = getResponsiveValue(attributes, 'shadeColor', device, 'rgba(17,24,39,0.45)');
	const countFontSize = Number(getResponsiveValue(attributes, 'countFontSize', device, 13)) || 13;
	const countColor = getResponsiveValue(attributes, 'countColor', device, '#4b5563');

	const [tiles, setTiles] = useState([]);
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

		fetchShopByPrice({ ranges, categoryId: linkTarget === 'category' ? categoryId : 0 })
			.then((data) => {
				if (alive) {
					setTiles(Array.isArray(data) ? data : []);
				}
			})
			.catch(() => {
				if (alive) {
					setTiles([]);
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
		// rangesKey stands in for ranges: images and colors need no new labels.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [rangesKey, linkTarget, categoryId]);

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

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 600', 'uplifters-site-builder-blocks'), color: '#4b5563' },
			{ name: __('Gray 100', 'uplifters-site-builder-blocks'), color: '#f3f4f6' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Blue 100', 'uplifters-site-builder-blocks'), color: '#dbeafe' },
			{ name: __('Green 100', 'uplifters-site-builder-blocks'), color: '#dcfce7' },
			{ name: __('Amber 100', 'uplifters-site-builder-blocks'), color: '#fef3c7' },
			{ name: __('Rose 100', 'uplifters-site-builder-blocks'), color: '#ffe4e6' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-shop-by-price',
			'uplifters-site-builder-blocks-shop-by-price--editor',
			`uplifters-site-builder-blocks-shop-by-price--device-${device}`,
		].join(' '),
	});

	const updateRange = (index, changes) => {
		setAttributes({ ranges: ranges.map((range, i) => (i === index ? { ...range, ...changes } : range)) });
	};

	const removeRange = (index) => {
		setAttributes({ ranges: ranges.filter((range, i) => i !== index) });
	};

	const addRange = () => {
		const last = ranges[ranges.length - 1];
		const from = Number(last?.max) || Number(last?.min) || 0;

		setAttributes({ ranges: [...ranges, emptyRange(from)] });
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

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Price Ranges', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'ranges'}
					onToggle={() => toggleSettingsPanel('ranges')}
				>
					<p className="uplifters-site-builder-blocks-shop-by-price__help">
						{__('In the store\'s currency. Leave Max empty for "and up". Leave the label empty for one written from the prices.', 'uplifters-site-builder-blocks')}
					</p>

					{ranges.map((range, index) => (
						<div key={index} className="uplifters-site-builder-blocks-shop-by-price__range">
							<div className="uplifters-site-builder-blocks-shop-by-price__range-prices">
								<TextControl
									type="number"
									min={0}
									label={__('Min', 'uplifters-site-builder-blocks')}
									value={String(range?.min ?? 0)}
									onChange={(value) => updateRange(index, { min: value === '' ? 0 : Number(value) })}
								/>
								<TextControl
									type="number"
									min={0}
									label={__('Max', 'uplifters-site-builder-blocks')}
									value={range?.max === '' || range?.max === null || range?.max === undefined ? '' : String(range.max)}
									onChange={(value) => updateRange(index, { max: value === '' ? '' : Number(value) })}
								/>
							</div>

							<TextControl
								label={__('Label', 'uplifters-site-builder-blocks')}
								value={String(range?.label || '')}
								placeholder={tiles[index]?.label || ''}
								onChange={(value) => updateRange(index, { label: value })}
							/>

							<BaseControl>
								<BaseControl.VisualLabel>{__('Background', 'uplifters-site-builder-blocks')}</BaseControl.VisualLabel>
								<ColorPalette
									aria-label={__('Background', 'uplifters-site-builder-blocks')}
									colors={palette}
									value={range?.color || undefined}
									onChange={(value) => updateRange(index, { color: value || '' })}
									enableAlpha
								/>
							</BaseControl>

							<MediaUploadCheck>
								<MediaUpload
									allowedTypes={['image']}
									value={Number(range?.imageId) || 0}
									onSelect={(media) =>
										updateRange(index, {
											imageId: Number(media?.id) || 0,
											imageUrl: String(media?.sizes?.medium_large?.url || media?.sizes?.large?.url || media?.url || ''),
										})
									}
									render={({ open }) => (
										<div className="uplifters-site-builder-blocks-shop-by-price__range-image">
											<Button variant="secondary" onClick={open}>
												{range?.imageId ? __('Replace Image', 'uplifters-site-builder-blocks') : __('Add Background Image', 'uplifters-site-builder-blocks')}
											</Button>

											{Boolean(range?.imageId) && (
												<Button variant="link" isDestructive onClick={() => updateRange(index, { imageId: 0, imageUrl: '' })}>
													{__('Remove Image', 'uplifters-site-builder-blocks')}
												</Button>
											)}
										</div>
									)}
								/>
							</MediaUploadCheck>

							<Button variant="link" isDestructive onClick={() => removeRange(index)}>
								{__('Remove Range', 'uplifters-site-builder-blocks')}
							</Button>
						</div>
					))}

					{ranges.length < MAX_RANGES && (
						<Button variant="secondary" onClick={addRange}>
							{__('Add Range', 'uplifters-site-builder-blocks')}
						</Button>
					)}
				</PanelBody>

				<PanelBody
					title={__('Links and Counts', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'links'}
					onToggle={() => toggleSettingsPanel('links')}
				>
					<SelectControl
						label={__('Tiles Open', 'uplifters-site-builder-blocks')}
						value={linkTarget}
						options={[
							{ label: __('The shop', 'uplifters-site-builder-blocks'), value: 'shop' },
							{ label: __('A category', 'uplifters-site-builder-blocks'), value: 'category' },
						]}
						onChange={(value) => setAttributes({ linkTarget: value })}
					/>

					{linkTarget === 'category' && (
						<SelectControl
							label={__('Category', 'uplifters-site-builder-blocks')}
							value={String(categoryId)}
							options={[
								{ label: __('Choose a category', 'uplifters-site-builder-blocks'), value: '0' },
								...categories.map((term) => ({
									label: `${'— '.repeat(term.depth || 0)}${term.name}`,
									value: String(term.id),
								})),
							]}
							onChange={(value) => setAttributes({ categoryId: Number(value) || 0 })}
						/>
					)}

					<ToggleControl
						label={__('Show Product Counts', 'uplifters-site-builder-blocks')}
						help={__('How many products each range opens, counted the way the shop\'s price filter counts them.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showCounts)}
						onChange={(value) => setAttributes({ showCounts: Boolean(value) })}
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
					{rangeControl(__('Gap (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 16, 0, 80)}
				</PanelBody>

				<PanelBody
					title={__('Tiles', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'tiles'}
					onToggle={() => toggleStylesPanel('tiles')}
				>
					{rangeControl(__('Height (px)', 'uplifters-site-builder-blocks'), 'tileHeight', tileHeight, 140, 60, 600)}
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'tileBgColor', tileBgColor, '#f3f4f6')}
					{colorControl(__('Border', 'uplifters-site-builder-blocks'), 'tileBorderColor', tileBorderColor, '#e5e7eb')}
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'tileRadius', tileRadius, 12, 0, 60)}
					{colorControl(__('Shade over Images', 'uplifters-site-builder-blocks'), 'shadeColor', shadeColor, 'rgba(17,24,39,0.45)')}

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
					title={__('Label', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'label'}
					onToggle={() => toggleStylesPanel('label')}
				>
					<ResponsiveFontFamilyControl
						label={__('Font Family', 'uplifters-site-builder-blocks')}
						device={device}
						attributes={attributes}
						setAttributes={setAttributes}
						attributeName="labelFontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>

					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'labelFontSize', labelFontSize, 20, 10, 56)}

					<SelectControl
						label={__('Weight', 'uplifters-site-builder-blocks')}
						value={labelFontWeight}
						options={[
							{ label: __('Regular', 'uplifters-site-builder-blocks'), value: '400' },
							{ label: __('Medium', 'uplifters-site-builder-blocks'), value: '500' },
							{ label: __('Semi Bold', 'uplifters-site-builder-blocks'), value: '600' },
							{ label: __('Bold', 'uplifters-site-builder-blocks'), value: '700' },
							{ label: __('Extra Bold', 'uplifters-site-builder-blocks'), value: '800' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'labelFontWeight', device, value)}
					/>

					{colorControl(__('Color', 'uplifters-site-builder-blocks'), 'labelColor', labelColor, '#111827')}
					{colorControl(__('Color over Images', 'uplifters-site-builder-blocks'), 'imageTextColor', imageTextColor, '#ffffff')}
				</PanelBody>

				<PanelBody
					title={__('Product Count', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'count'}
					onToggle={() => toggleStylesPanel('count')}
				>
					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'countFontSize', countFontSize, 13, 10, 30)}
					{colorControl(__('Color', 'uplifters-site-builder-blocks'), 'countColor', countColor, '#4b5563')}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				{loading && tiles.length === 0 && <div style={message}>{__('Loading price ranges…', 'uplifters-site-builder-blocks')}</div>}

				{tiles.length > 0 && (
					<ul
						className="uplifters-site-builder-blocks-shop-by-price__list"
						style={{ gridTemplateColumns: `repeat(${Math.max(1, columns)}, minmax(0, 1fr))`, gap: `${gap}px` }}
					>
						{tiles.map((tile, index) => {
							const range = ranges[index] || {};
							const hasImage = Boolean(range.imageId && range.imageUrl);

							return (
								<li key={index} className="uplifters-site-builder-blocks-shop-by-price__item">
									<span
										className={`uplifters-site-builder-blocks-shop-by-price__tile${hasImage ? ' has-image' : ''}`}
										style={{
											minHeight: `${tileHeight}px`,
											borderRadius: `${tileRadius}px`,
											backgroundColor: !hasImage && range.color ? range.color : tileBgColor,
											borderColor: tileBorderColor,
											color: hasImage ? imageTextColor : labelColor,
											'--uplifters-site-builder-blocks-shop-by-price-shade': shadeColor,
										}}
									>
										{hasImage && (
											<span className="uplifters-site-builder-blocks-shop-by-price__image">
												<img src={range.imageUrl} alt="" />
											</span>
										)}

										<span
											className="uplifters-site-builder-blocks-shop-by-price__label"
											style={{ fontFamily: getFontFamilyCss(labelFontFamily), fontSize: `${labelFontSize}px`, fontWeight: labelFontWeight }}
										>
											{String(range.label || '').trim() || tile.label}
										</span>

										{showCounts && (
											<span
												className="uplifters-site-builder-blocks-shop-by-price__count"
												style={{ fontSize: `${countFontSize}px`, color: hasImage ? 'inherit' : countColor }}
											>
												{sprintf(
													/* translators: %s: number of products in the price range. */
													_n('%s product', '%s products', Number(tile.count) || 0, 'uplifters-site-builder-blocks'),
													Number(tile.count) || 0
												)}
											</span>
										)}
									</span>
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
	return props.attributes.preview ? <InserterPreview type="shop-by-price" /> : <Editor {...props} />;
}
