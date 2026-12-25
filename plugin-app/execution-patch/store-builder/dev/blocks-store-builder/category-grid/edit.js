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

import { __, _n, sprintf } from '@wordpress/i18n';
import {
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import {
	fetchCategoryGrid,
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

const RATIOS = [
	{ label: __('Square (1:1)', 'uplifters-site-builder-blocks'), value: '1/1' },
	{ label: __('Portrait (4:5)', 'uplifters-site-builder-blocks'), value: '4/5' },
	{ label: __('Portrait (3:4)', 'uplifters-site-builder-blocks'), value: '3/4' },
	{ label: __('Landscape (4:3)', 'uplifters-site-builder-blocks'), value: '4/3' },
	{ label: __('Wide (16:9)', 'uplifters-site-builder-blocks'), value: '16/9' },
];

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		source = 'top',
		hideEmpty = true,
		showCount = true,
		orderBy = 'menu_order',
		namePosition = 'below',
	} = attributes;

	const parentId = Number(attributes.parentId) || 0;
	const perPage = Number(attributes.perPage) || 8;
	const selectedIds = useMemo(
		() => (Array.isArray(attributes.selectedIds) ? attributes.selectedIds.map(Number) : []),
		[attributes.selectedIds]
	);
	const selectedKey = selectedIds.join(',');

	const columns = Number(getResponsiveValue(attributes, 'columns', device, 4)) || 4;
	const gap = Number(getResponsiveValue(attributes, 'gap', device, 20));
	const imageRatio = getResponsiveValue(attributes, 'imageRatio', device, '1/1');
	const contentAlign = getResponsiveValue(attributes, 'contentAlign', device, 'center');
	const cardRadius = Number(getResponsiveValue(attributes, 'cardRadius', device, 12));
	const cardBgColor = getResponsiveValue(attributes, 'cardBgColor', device, '#ffffff');
	const cardBorderColor = getResponsiveValue(attributes, 'cardBorderColor', device, '#e5e7eb');
	const overlayColor = getResponsiveValue(attributes, 'overlayColor', device, 'rgba(17,24,39,0.45)');
	const nameFontFamily = getResponsiveValue(attributes, 'nameFontFamily', device, 'inherit');
	const nameFontSize = Number(getResponsiveValue(attributes, 'nameFontSize', device, 17)) || 17;
	const nameFontWeight = String(getResponsiveValue(attributes, 'nameFontWeight', device, '600'));
	const nameColor = getResponsiveValue(attributes, 'nameColor', device, '#111827');
	const overlayTextColor = getResponsiveValue(attributes, 'overlayTextColor', device, '#ffffff');
	const countFontSize = Number(getResponsiveValue(attributes, 'countFontSize', device, 13)) || 13;
	const countColor = getResponsiveValue(attributes, 'countColor', device, '#6b7280');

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

		fetchCategoryGrid({ source, parentId, selectedIds, hideEmpty, orderBy, perPage })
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
		// selectedKey stands in for selectedIds, whose identity changes on
		// every render.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [source, parentId, selectedKey, hideEmpty, orderBy, perPage]);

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
			{ name: __('Gray 500', 'uplifters-site-builder-blocks'), color: '#6b7280' },
			{ name: __('Gray 200', 'uplifters-site-builder-blocks'), color: '#e5e7eb' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Shade', 'uplifters-site-builder-blocks'), color: 'rgba(17,24,39,0.45)' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-category-grid',
			'uplifters-site-builder-blocks-category-grid--editor',
			`uplifters-site-builder-blocks-category-grid--device-${device}`,
			`is-name-${namePosition}`,
		].join(' '),
	});

	const togglePicked = (termId, checked) => {
		// Hand-picked categories show in the order they are ticked.
		const next = checked
			? Array.from(new Set([...selectedIds, termId]))
			: selectedIds.filter((id) => id !== termId);

		setAttributes({ selectedIds: next });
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
	const overlay = namePosition === 'overlay';

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Categories', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'categories'}
					onToggle={() => toggleSettingsPanel('categories')}
				>
					<SelectControl
						label={__('Show', 'uplifters-site-builder-blocks')}
						value={source}
						options={[
							{ label: __('Top-level categories', 'uplifters-site-builder-blocks'), value: 'top' },
							{ label: __('Children of a category', 'uplifters-site-builder-blocks'), value: 'children' },
							{ label: __('Hand-picked', 'uplifters-site-builder-blocks'), value: 'picked' },
						]}
						onChange={(value) => setAttributes({ source: value })}
					/>

					{source === 'children' && (
						<SelectControl
							label={__('Parent Category', 'uplifters-site-builder-blocks')}
							value={String(parentId)}
							options={[
								{ label: __('Choose a category', 'uplifters-site-builder-blocks'), value: '0' },
								...categories.map((term) => ({
									label: `${'— '.repeat(term.depth || 0)}${term.name}`,
									value: String(term.id),
								})),
							]}
							onChange={(value) => setAttributes({ parentId: Number(value) || 0 })}
						/>
					)}

					{source === 'picked' && (
						<BaseControl
							help={__('They show in the order you tick them.', 'uplifters-site-builder-blocks')}
						>
							<BaseControl.VisualLabel>{__('Categories', 'uplifters-site-builder-blocks')}</BaseControl.VisualLabel>
							<div role="group" aria-label={__('Categories', 'uplifters-site-builder-blocks')} className="uplifters-site-builder-blocks-category-grid__term-list">
								{categories.length === 0 && (
									<p className="uplifters-site-builder-blocks-category-grid__term-empty">
										{__('No product categories yet.', 'uplifters-site-builder-blocks')}
									</p>
								)}

								{categories.map((term) => (
									<div key={term.id} style={{ paddingLeft: `${(term.depth || 0) * 14}px` }}>
										<CheckboxControl
											label={term.name}
											checked={selectedIds.includes(term.id)}
											onChange={(checked) => togglePicked(term.id, checked)}
										/>
									</div>
								))}
							</div>
						</BaseControl>
					)}

					{source !== 'picked' && (
						<SelectControl
							label={__('Order By', 'uplifters-site-builder-blocks')}
							value={orderBy}
							options={[
								{ label: __('Store order (categories screen)', 'uplifters-site-builder-blocks'), value: 'menu_order' },
								{ label: __('Name', 'uplifters-site-builder-blocks'), value: 'name' },
								{ label: __('Most products', 'uplifters-site-builder-blocks'), value: 'count' },
								{ label: __('Slug', 'uplifters-site-builder-blocks'), value: 'slug' },
							]}
							onChange={(value) => setAttributes({ orderBy: value })}
						/>
					)}

					<RangeControl
						label={__('Most Categories', 'uplifters-site-builder-blocks')}
						value={perPage}
						onChange={(value) => setAttributes({ perPage: Number(value) || 8 })}
						min={1}
						max={48}
						step={1}
					/>

					<ToggleControl
						label={__('Hide Empty', 'uplifters-site-builder-blocks')}
						help={__('Leave out categories with no products a shopper can see.', 'uplifters-site-builder-blocks')}
						checked={Boolean(hideEmpty)}
						onChange={(value) => setAttributes({ hideEmpty: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Show Product Count', 'uplifters-site-builder-blocks')}
						checked={Boolean(showCount)}
						onChange={(value) => setAttributes({ showCount: Boolean(value) })}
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
					{rangeControl(__('Columns', 'uplifters-site-builder-blocks'), 'columns', columns, 4, 1, 8)}
					{rangeControl(__('Gap (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 20, 0, 80)}
				</PanelBody>

				<PanelBody
					title={__('Tiles', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'tiles'}
					onToggle={() => toggleStylesPanel('tiles')}
				>
					<SelectControl
						label={__('Image Ratio', 'uplifters-site-builder-blocks')}
						value={imageRatio}
						options={RATIOS}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'imageRatio', device, value)}
					/>

					<SelectControl
						label={__('Name Position', 'uplifters-site-builder-blocks')}
						value={namePosition}
						options={[
							{ label: __('Below the image', 'uplifters-site-builder-blocks'), value: 'below' },
							{ label: __('Over the image', 'uplifters-site-builder-blocks'), value: 'overlay' },
						]}
						onChange={(value) => setAttributes({ namePosition: value })}
					/>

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

					{overlay && colorControl(__('Overlay', 'uplifters-site-builder-blocks'), 'overlayColor', overlayColor, 'rgba(17,24,39,0.45)')}
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'cardBgColor', cardBgColor, '#ffffff')}
					{colorControl(__('Border', 'uplifters-site-builder-blocks'), 'cardBorderColor', cardBorderColor, '#e5e7eb')}
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'cardRadius', cardRadius, 12, 0, 60)}
				</PanelBody>

				<PanelBody
					title={__('Name', 'uplifters-site-builder-blocks')}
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

					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'nameFontSize', nameFontSize, 17, 10, 48)}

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

					{overlay
						? colorControl(__('Color', 'uplifters-site-builder-blocks'), 'overlayTextColor', overlayTextColor, '#ffffff')
						: colorControl(__('Color', 'uplifters-site-builder-blocks'), 'nameColor', nameColor, '#111827')}
				</PanelBody>

				<PanelBody
					title={__('Product Count', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'count'}
					onToggle={() => toggleStylesPanel('count')}
				>
					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'countFontSize', countFontSize, 13, 10, 30)}
					{!overlay && colorControl(__('Color', 'uplifters-site-builder-blocks'), 'countColor', countColor, '#6b7280')}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				{loading && <div style={message}>{__('Loading categories…', 'uplifters-site-builder-blocks')}</div>}

				{!loading && tiles.length === 0 && (
					<div style={message}>
						{source === 'picked'
							? __('Pick the categories to show in the block settings.', 'uplifters-site-builder-blocks')
							: __('No categories to show yet, so the block shows nothing on the site.', 'uplifters-site-builder-blocks')}
					</div>
				)}

				{!loading && tiles.length > 0 && (
					<ul
						className="uplifters-site-builder-blocks-category-grid__list"
						style={{ gridTemplateColumns: `repeat(${Math.max(1, columns)}, minmax(0, 1fr))`, gap: `${gap}px` }}
					>
						{tiles.map((tile) => (
							<li key={tile.id} className="uplifters-site-builder-blocks-category-grid__item">
								<span
									className="uplifters-site-builder-blocks-category-grid__tile"
									style={{ borderRadius: `${cardRadius}px`, backgroundColor: cardBgColor, borderColor: cardBorderColor, textAlign: contentAlign }}
								>
									<span className="uplifters-site-builder-blocks-category-grid__image" style={{ aspectRatio: imageRatio }}>
										{tile.imageUrl && <img src={tile.imageUrl} alt="" loading="lazy" />}
									</span>

									<span
										className="uplifters-site-builder-blocks-category-grid__text"
										style={{
											alignItems: JUSTIFY[contentAlign],
											...(overlay ? { background: `linear-gradient(to top, ${overlayColor}, rgba(0,0,0,0) 70%)` } : {}),
										}}
									>
										<span
											className="uplifters-site-builder-blocks-category-grid__name"
											style={{ fontFamily: getFontFamilyCss(nameFontFamily), fontSize: `${nameFontSize}px`, fontWeight: nameFontWeight, color: overlay ? overlayTextColor : nameColor }}
										>
											{tile.name}
										</span>

										{showCount && (
											<span
												className="uplifters-site-builder-blocks-category-grid__count"
												style={{ fontSize: `${countFontSize}px`, color: overlay ? overlayTextColor : countColor }}
											>
												{sprintf(
													/* translators: %s: number of products in the category. */
													_n('%s product', '%s products', tile.count, 'uplifters-site-builder-blocks'),
													tile.count
												)}
											</span>
										)}
									</span>
								</span>
							</li>
						))}
					</ul>
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="category-grid" /> : <Editor {...props} />;
}
