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
	CheckboxControl,
	Spinner,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { __ } from '@wordpress/i18n';
import {
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import { ResponsiveFontFamilyControl, getFontFamilyCss } from '../../../../../dev-focal/editor-panel/inspector-panel/fonts-family/font-family-control';
import { useGlobalResponsiveDevice } from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/responsive-device-register';
import { fetchAllCategoriesMenu } from '../../api-requests';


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

const SHADOWS = {
	none: 'none',
	soft: '0 4px 14px rgba(17,24,39,.08)',
	strong: '0 10px 30px rgba(17,24,39,.16)',
};

const LIST = 'M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5';
const CHEVRON = 'M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708';

// Categories in tree order with their depth, for the Exclude list.
function byTree(categories) {
	const children = new Map();
	categories.forEach((category) => {
		children.set(category.parent, [...(children.get(category.parent) || []), category]);
	});

	const out = [];
	const walk = (parent, depth) => (children.get(parent) || []).forEach((category) => {
		out.push({ ...category, depth });
		walk(category.id, depth + 1);
	});
	walk(0, 0);

	return out;
}

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		buttonLabel = '',
		openOn = 'click',
		showCounts = false,
		hideEmpty = true,
		maxDepth = 3,
		exclude = [],
		orderBy = 'menu_order',
		showThumbnails = false,
		panelShadow = 'soft',
	} = attributes;

	const buttonBgColor = getResponsiveValue(attributes, 'buttonBgColor', device, '#111827');
	const buttonTextColor = getResponsiveValue(attributes, 'buttonTextColor', device, '#ffffff');
	const buttonRadius = Number(getResponsiveValue(attributes, 'buttonRadius', device, 8));
	const panelWidth = Number(getResponsiveValue(attributes, 'panelWidth', device, 280));
	const panelBgColor = getResponsiveValue(attributes, 'panelBgColor', device, '#ffffff');
	const itemColor = getResponsiveValue(attributes, 'itemColor', device, '#111827');
	const itemHoverColor = getResponsiveValue(attributes, 'itemHoverColor', device, '#2563eb');
	const itemHoverBgColor = getResponsiveValue(attributes, 'itemHoverBgColor', device, '#f3f4f6');
	const countColor = getResponsiveValue(attributes, 'countColor', device, '#6b7280');
	const thumbnailSize = Number(getResponsiveValue(attributes, 'thumbnailSize', device, 28));
	const fontFamily = getResponsiveValue(attributes, 'fontFamily', device, 'inherit');
	const fontSize = Number(getResponsiveValue(attributes, 'fontSize', device, 15)) || 15;
	const fontWeight = String(getResponsiveValue(attributes, 'fontWeight', device, '500'));

	const [data, setData] = useState(null);
	const [open, setOpen] = useState(true);
	const [hovered, setHovered] = useState(-1);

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

	const excludeKey = (Array.isArray(exclude) ? exclude : []).join(',');

	useEffect(() => {
		let active = true;

		fetchAllCategoriesMenu({ orderBy, hideEmpty, exclude, depth: maxDepth })
			.then((next) => active && setData(next))
			.catch(() => active && setData({ categories: [], tree: [] }));

		return () => {
			active = false;
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [orderBy, hideEmpty, excludeKey, maxDepth]);

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 500', 'uplifters-site-builder-blocks'), color: '#6b7280' },
			{ name: __('Gray 100', 'uplifters-site-builder-blocks'), color: '#f3f4f6' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
		],
		[]
	);

	const tree = data?.tree || [];
	const allCategories = useMemo(() => byTree(data?.categories || []), [data]);
	const excluded = Array.isArray(exclude) ? exclude.map(Number) : [];

	const blockProps = useBlockProps({
		className: ['uplifters-site-builder-blocks-all-categories-menu', 'uplifters-site-builder-blocks-all-categories-menu--editor'].join(' '),
		style: { fontFamily: getFontFamilyCss(fontFamily), fontSize: `${fontSize}px`, fontWeight },
	});

	const colorControl = (text, attributeName, value, fallback) => (
		<BaseControl>
			<BaseControl.VisualLabel>{text}</BaseControl.VisualLabel>
			<ColorPalette
				aria-label={text}
				colors={palette}
				value={value}
				onChange={(next) => setResponsiveValue(attributes, setAttributes, attributeName, device, next || fallback)}
				enableAlpha
			/>
		</BaseControl>
	);

	const rangeControl = (text, attributeName, value, fallback, min, max) => (
		<RangeControl
			label={text}
			value={value}
			onChange={(next) => {
				const number = Number(next);

				setResponsiveValue(attributes, setAttributes, attributeName, device, Number.isFinite(number) ? number : fallback);
			}}
			min={min}
			max={max}
			step={1}
		/>
	);

	const setExcluded = (id, checked) => {
		const next = checked ? [...new Set([...excluded, id])] : excluded.filter((value) => value !== id);
		setAttributes({ exclude: next });
	};

	const chevron = (
		<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
			<path d={CHEVRON} />
		</svg>
	);

	const row = (item, index, sub = false) => (
		<span
			className="uplifters-site-builder-blocks-all-categories-menu__row"
			style={{ backgroundColor: !sub && hovered === index ? itemHoverBgColor : undefined }}
		>
			<span className="uplifters-site-builder-blocks-all-categories-menu__link" style={{ color: !sub && hovered === index ? itemHoverColor : itemColor }}>
				{showThumbnails && (
					item.imageUrl
						? <img src={item.imageUrl} alt="" style={{ width: `${thumbnailSize}px`, height: `${thumbnailSize}px` }} />
						: <span className="uplifters-site-builder-blocks-all-categories-menu__thumb" style={{ width: `${thumbnailSize}px`, height: `${thumbnailSize}px` }} />
				)}
				<span className="uplifters-site-builder-blocks-all-categories-menu__name">{item.name}</span>
				{showCounts && <span className="uplifters-site-builder-blocks-all-categories-menu__count" style={{ color: countColor }}>{item.count}</span>}
			</span>
			{item.children?.length > 0 && <span className="uplifters-site-builder-blocks-all-categories-menu__sub-toggle" style={{ color: itemColor }}>{chevron}</span>}
		</span>
	);

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Menu', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'menu'}
					onToggle={() => toggleSettingsPanel('menu')}
				>
					<TextControl
						label={__('Button Label', 'uplifters-site-builder-blocks')}
						value={buttonLabel}
						placeholder={__('All Categories', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ buttonLabel: value })}
					/>

					<SelectControl
						label={__('Open On', 'uplifters-site-builder-blocks')}
						value={openOn}
						options={[
							{ label: __('Click', 'uplifters-site-builder-blocks'), value: 'click' },
							{ label: __('Hover', 'uplifters-site-builder-blocks'), value: 'hover' },
						]}
						help={__('Touch screens always open it with a tap.', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ openOn: value })}
					/>

					<SelectControl
						label={__('Order By', 'uplifters-site-builder-blocks')}
						value={orderBy}
						options={[
							{ label: __('Menu order (Products → Categories)', 'uplifters-site-builder-blocks'), value: 'menu_order' },
							{ label: __('Name', 'uplifters-site-builder-blocks'), value: 'name' },
							{ label: __('Product count', 'uplifters-site-builder-blocks'), value: 'count' },
						]}
						onChange={(value) => setAttributes({ orderBy: value })}
					/>

					<RangeControl
						label={__('Max Depth', 'uplifters-site-builder-blocks')}
						value={Number(maxDepth)}
						onChange={(value) => setAttributes({ maxDepth: Number(value) || 3 })}
						min={1}
						max={5}
						step={1}
					/>

					<ToggleControl
						label={__('Show Counts', 'uplifters-site-builder-blocks')}
						checked={Boolean(showCounts)}
						onChange={(value) => setAttributes({ showCounts: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Hide Empty Categories', 'uplifters-site-builder-blocks')}
						checked={Boolean(hideEmpty)}
						onChange={(value) => setAttributes({ hideEmpty: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Show Thumbnails', 'uplifters-site-builder-blocks')}
						help={__('The image set on each category.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showThumbnails)}
						onChange={(value) => setAttributes({ showThumbnails: Boolean(value) })}
					/>
				</PanelBody>

				<PanelBody
					title={__('Excluded Categories', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'excludedCategories'}
					onToggle={() => toggleSettingsPanel('excludedCategories')}
				>
					{!data && <Spinner />}
					{data && allCategories.length === 0 && <p>{__('The store has no product categories yet.', 'uplifters-site-builder-blocks')}</p>}
					<div className="uplifters-site-builder-blocks-all-categories-menu__exclude">
						{allCategories.map((category) => (
							<div key={category.id} style={{ paddingLeft: `${category.depth * 14}px` }}>
								<CheckboxControl
									label={category.name}
									checked={excluded.includes(category.id)}
									onChange={(checked) => setExcluded(category.id, checked)}
								/>
							</div>
						))}
					</div>
					<p className="uplifters-site-builder-blocks-all-categories-menu__panel-help">
						{__('An excluded category is left out with its subcategories.', 'uplifters-site-builder-blocks')}
					</p>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Button', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'button'}
					onToggle={() => toggleStylesPanel('button')}
				>
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'buttonBgColor', buttonBgColor, '#111827')}
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'buttonTextColor', buttonTextColor, '#ffffff')}
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'buttonRadius', Math.min(buttonRadius, 40), 8, 0, 40)}
				</PanelBody>

				<PanelBody
					title={__('Dropdown', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'dropdown'}
					onToggle={() => toggleStylesPanel('dropdown')}
				>
					{rangeControl(__('Panel Width (px)', 'uplifters-site-builder-blocks'), 'panelWidth', panelWidth, 280, 180, 600)}
					{colorControl(__('Panel Background', 'uplifters-site-builder-blocks'), 'panelBgColor', panelBgColor, '#ffffff')}

					<SelectControl
						label={__('Shadow', 'uplifters-site-builder-blocks')}
						value={panelShadow}
						options={[
							{ label: __('None', 'uplifters-site-builder-blocks'), value: 'none' },
							{ label: __('Soft', 'uplifters-site-builder-blocks'), value: 'soft' },
							{ label: __('Strong', 'uplifters-site-builder-blocks'), value: 'strong' },
						]}
						onChange={(value) => setAttributes({ panelShadow: value })}
					/>

					{colorControl(__('Items', 'uplifters-site-builder-blocks'), 'itemColor', itemColor, '#111827')}
					{colorControl(__('Item Hover', 'uplifters-site-builder-blocks'), 'itemHoverColor', itemHoverColor, '#2563eb')}
					{colorControl(__('Item Hover Background', 'uplifters-site-builder-blocks'), 'itemHoverBgColor', itemHoverBgColor, '#f3f4f6')}
					{showCounts && colorControl(__('Counts', 'uplifters-site-builder-blocks'), 'countColor', countColor, '#6b7280')}
					{showThumbnails && rangeControl(__('Thumbnail Size (px)', 'uplifters-site-builder-blocks'), 'thumbnailSize', thumbnailSize, 28, 16, 64)}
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

					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'fontSize', fontSize, 15, 10, 30)}

					<SelectControl
						label={__('Weight', 'uplifters-site-builder-blocks')}
						value={fontWeight}
						options={[
							{ label: __('Regular', 'uplifters-site-builder-blocks'), value: '400' },
							{ label: __('Medium', 'uplifters-site-builder-blocks'), value: '500' },
							{ label: __('Semi Bold', 'uplifters-site-builder-blocks'), value: '600' },
							{ label: __('Bold', 'uplifters-site-builder-blocks'), value: '700' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'fontWeight', device, value)}
					/>
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				<button
					type="button"
					className="uplifters-site-builder-blocks-all-categories-menu__button"
					style={{ backgroundColor: buttonBgColor, color: buttonTextColor, borderRadius: `${buttonRadius}px` }}
					onClick={() => setOpen((value) => !value)}
				>
					<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
						<path d={LIST} />
					</svg>
					<span>{buttonLabel || __('All Categories', 'uplifters-site-builder-blocks')}</span>
				</button>

				{open && (
					<div className="uplifters-site-builder-blocks-all-categories-menu__panel" style={{ width: `${panelWidth}px`, backgroundColor: panelBgColor, boxShadow: SHADOWS[panelShadow] }} onMouseLeave={() => setHovered(-1)}>
						{!data && <Spinner />}
						{data && tree.length === 0 && (
							<p className="uplifters-site-builder-blocks-all-categories-menu__note">{__('No categories to show. Add product categories, or check Hide Empty and Exclude.', 'uplifters-site-builder-blocks')}</p>
						)}
						<ul className="uplifters-site-builder-blocks-all-categories-menu__list">
							{tree.map((item, index) => (
								<li key={item.id} className="uplifters-site-builder-blocks-all-categories-menu__item" onMouseEnter={() => setHovered(index)}>
									{row(item, index)}
									{hovered === index && item.children?.length > 0 && (
										<ul className="uplifters-site-builder-blocks-all-categories-menu__sub" style={{ width: `${panelWidth}px`, backgroundColor: panelBgColor, boxShadow: SHADOWS[panelShadow] }}>
											{item.children.map((child) => (
												<li key={child.id} className="uplifters-site-builder-blocks-all-categories-menu__item">{row(child, -1, true)}</li>
											))}
										</ul>
									)}
								</li>
							))}
						</ul>
					</div>
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="all-categories-menu" /> : <Editor {...props} />;
}
