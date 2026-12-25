import './editor.scss';
import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import {
	InspectorControls,
	useBlockProps,
} from '@wordpress/block-editor';

import {
	PanelBody,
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

import { ResponsiveFontFamilyControl, getFontFamilyCss } from '../../../../../dev-focal/editor-panel/inspector-panel/fonts-family/font-family-control';
import { useGlobalResponsiveDevice } from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/responsive-device-register';
import { fetchShopFiltersPreview } from '../../api-requests';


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

// The headings render.php uses when a filter has no label of its own.
const HEADINGS = {
	category: __('Categories', 'uplifters-site-builder-blocks'),
	price: __('Price', 'uplifters-site-builder-blocks'),
	rating: __('Rating', 'uplifters-site-builder-blocks'),
	stock: __('Availability', 'uplifters-site-builder-blocks'),
	sale: __('Offers', 'uplifters-site-builder-blocks'),
};

const TYPES = {
	category: __('Categories', 'uplifters-site-builder-blocks'),
	price: __('Price', 'uplifters-site-builder-blocks'),
	attributes: __('All other attributes', 'uplifters-site-builder-blocks'),
	rating: __('Rating', 'uplifters-site-builder-blocks'),
	stock: __('In stock', 'uplifters-site-builder-blocks'),
	sale: __('On sale', 'uplifters-site-builder-blocks'),
};

// Filters drawn as a list of choices can also be chips or a dropdown.
const HAS_DISPLAY = ['category', 'attributes', 'attribute'];

// Shown while the store's own options load, or when it has none.
const SAMPLE = {
	categories: [
		{ id: 1, name: __('Clothing', 'uplifters-site-builder-blocks') },
		{ id: 2, name: __('Accessories', 'uplifters-site-builder-blocks') },
		{ id: 3, name: __('Shoes', 'uplifters-site-builder-blocks') },
	],
	attributes: [
		{ slug: 'color', name: __('Color', 'uplifters-site-builder-blocks'), terms: [__('Black', 'uplifters-site-builder-blocks'), __('Blue', 'uplifters-site-builder-blocks'), __('Red', 'uplifters-site-builder-blocks')] },
		{ slug: 'size', name: __('Size', 'uplifters-site-builder-blocks'), terms: ['S', 'M', 'L', 'XL'] },
	],
	price: { min: 0, max: 200 },
};

const FUNNEL = 'M1.5 1.5A.5.5 0 0 1 2 1h12a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.128.334L10 8.692V13.5a.5.5 0 0 1-.342.474l-3 1A.5.5 0 0 1 6 14.5V8.692L1.628 3.834A.5.5 0 0 1 1.5 3.5zm1 .5v1.308l4.372 4.858A.5.5 0 0 1 7 8.5v5.306l2-.666V8.5a.5.5 0 0 1 .128-.334L13.5 3.308V2z';

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		applyMode = 'change',
		drawerText = '',
	} = attributes;

	const filters = useMemo(
		() => (Array.isArray(attributes.filters) ? attributes.filters.filter((filter) => filter && typeof filter === 'object' && filter.type) : []),
		[attributes.filters]
	);

	const textColor = getResponsiveValue(attributes, 'textColor', device, '#111827');
	const mutedColor = getResponsiveValue(attributes, 'mutedColor', device, '#6b7280');
	const accentColor = getResponsiveValue(attributes, 'accentColor', device, '#111827');
	const dividerColor = getResponsiveValue(attributes, 'dividerColor', device, '#e5e7eb');
	const chipBgColor = getResponsiveValue(attributes, 'chipBgColor', device, '#ffffff');
	const chipBorderColor = getResponsiveValue(attributes, 'chipBorderColor', device, '#d1d5db');
	const chipActiveBgColor = getResponsiveValue(attributes, 'chipActiveBgColor', device, '#111827');
	const chipActiveTextColor = getResponsiveValue(attributes, 'chipActiveTextColor', device, '#ffffff');
	const buttonBgColor = getResponsiveValue(attributes, 'buttonBgColor', device, '#111827');
	const buttonTextColor = getResponsiveValue(attributes, 'buttonTextColor', device, '#ffffff');
	const buttonRadius = Number(getResponsiveValue(attributes, 'buttonRadius', device, 8));
	const drawerBgColor = getResponsiveValue(attributes, 'drawerBgColor', device, '#ffffff');
	const groupGap = Number(getResponsiveValue(attributes, 'groupGap', device, 24));
	const headingFontFamily = getResponsiveValue(attributes, 'headingFontFamily', device, 'inherit');
	const headingFontSize = Number(getResponsiveValue(attributes, 'headingFontSize', device, 15)) || 15;
	const headingFontWeight = String(getResponsiveValue(attributes, 'headingFontWeight', device, '700'));
	const fontSize = Number(getResponsiveValue(attributes, 'fontSize', device, 14)) || 14;

	const [store, setStore] = useState(null);
	const [adding, setAdding] = useState('');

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
		let active = true;

		fetchShopFiltersPreview()
			.then((data) => {
				if (active) {
					setStore(data);
				}
			})
			.catch(() => {
				if (active) {
					setStore({ categories: [], attributes: [], price: null });
				}
			});

		return () => {
			active = false;
		};
	}, []);

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 500', 'uplifters-site-builder-blocks'), color: '#6b7280' },
			{ name: __('Gray 300', 'uplifters-site-builder-blocks'), color: '#d1d5db' },
			{ name: __('Gray 200', 'uplifters-site-builder-blocks'), color: '#e5e7eb' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
		],
		[]
	);

	// The store's attributes by slug, for the filter list and "Add filter".
	const storeAttributes = useMemo(() => {
		const list = store ? store.attributes || [] : SAMPLE.attributes;

		return Object.fromEntries(list.map((attribute) => [attribute.slug, attribute]));
	}, [store]);

	const filterName = (filter) =>
		filter.type === 'attribute'
			? sprintf(
				/* translators: %s: a product attribute, e.g. "Color". */
				__('Attribute: %s', 'uplifters-site-builder-blocks'),
				storeAttributes[filter.attribute]?.name || filter.attribute
			)
			: TYPES[filter.type] || filter.type;

	const updateFilter = (index, changes) => {
		setAttributes({ filters: filters.map((filter, position) => (position === index ? { ...filter, ...changes } : filter)) });
	};

	const moveFilter = (index, direction) => {
		const target = index + direction;

		if (target < 0 || target >= filters.length) {
			return;
		}

		const next = filters.slice();
		[next[index], next[target]] = [next[target], next[index]];
		setAttributes({ filters: next });
	};

	const removeFilter = (index) => {
		setAttributes({ filters: filters.filter((filter, position) => position !== index) });
	};

	// What can still be added: each kind once, each attribute once.
	const addable = useMemo(() => {
		const used = filters.map((filter) => (filter.type === 'attribute' ? `attribute:${filter.attribute}` : filter.type));
		const options = Object.keys(TYPES)
			.filter((type) => !used.includes(type))
			.map((type) => ({ label: TYPES[type], value: type }));

		Object.values(storeAttributes).forEach((attribute) => {
			if (!used.includes(`attribute:${attribute.slug}`)) {
				options.push({
					label: sprintf(
						/* translators: %s: a product attribute, e.g. "Color". */
						__('Attribute: %s', 'uplifters-site-builder-blocks'),
						attribute.name
					),
					value: `attribute:${attribute.slug}`,
				});
			}
		});

		return options;
	}, [filters, storeAttributes]);

	const addFilter = () => {
		if (!adding) {
			return;
		}

		const [type, slug] = adding.split(':');
		const filter = type === 'attribute' ? { type, attribute: slug, label: '', display: 'list' } : { type, label: '' };

		if (type === 'category' || type === 'attributes') {
			filter.display = 'list';
		}

		setAttributes({ filters: [...filters, filter] });
		setAdding('');
	};

	// The groups as render.php draws them; "attributes" stands for every
	// attribute not listed on its own.
	const groups = useMemo(() => {
		const data = store || SAMPLE;
		const listed = filters.filter((filter) => filter.type === 'attribute').map((filter) => filter.attribute);
		const seen = new Set();
		const result = [];

		filters.forEach((filter) => {
			const display = ['list', 'chips', 'dropdown'].includes(filter.display) ? filter.display : 'list';

			if (filter.type === 'attributes' || filter.type === 'attribute') {
				const slugs = filter.type === 'attribute' ? [filter.attribute] : Object.keys(storeAttributes).filter((slug) => !listed.includes(slug));

				slugs.forEach((slug) => {
					const attribute = storeAttributes[slug];

					if (!attribute || seen.has(`attribute:${slug}`) || !attribute.terms.length) {
						return;
					}

					seen.add(`attribute:${slug}`);
					result.push({
						key: `attribute:${slug}`,
						type: 'attribute',
						heading: filter.type === 'attribute' && filter.label ? filter.label : attribute.name,
						display,
						items: attribute.terms,
					});
				});

				return;
			}

			if (!HEADINGS[filter.type] || seen.has(filter.type)) {
				return;
			}

			seen.add(filter.type);

			const group = { key: filter.type, type: filter.type, heading: filter.label || HEADINGS[filter.type], display };

			if (filter.type === 'category') {
				const categories = store ? data.categories : SAMPLE.categories;

				if (!categories.length) {
					return;
				}

				group.items = categories.map((category) => category.name);
			} else if (filter.type === 'price') {
				group.price = store ? data.price : SAMPLE.price;

				if (!group.price || group.price.max <= group.price.min) {
					return;
				}
			}

			result.push(group);
		});

		return result;
	}, [filters, store, storeAttributes]);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-shop-filters',
			'uplifters-site-builder-blocks-shop-filters--editor',
			`uplifters-site-builder-blocks-shop-filters--device-${device}`,
		].join(' '),
		style: { color: textColor, fontSize: `${fontSize}px` },
	});

	const colorControl = (text, attributeName, value, fallback) => (
		<BaseControl>
			<BaseControl.VisualLabel>{text}</BaseControl.VisualLabel>
			<ColorPalette
				aria-label={text}
				colors={palette}
				value={value}
				onChange={(next) =>
					setResponsiveValue(attributes, setAttributes, attributeName, device, next || fallback)
				}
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

	const heading = {
		fontFamily: getFontFamilyCss(headingFontFamily),
		fontSize: `${headingFontSize}px`,
		fontWeight: headingFontWeight,
		color: textColor,
	};

	const chip = (selected) =>
		selected
			? { backgroundColor: chipActiveBgColor, borderColor: chipActiveBgColor, color: chipActiveTextColor }
			: { backgroundColor: chipBgColor, borderColor: chipBorderColor };

	const field = { borderColor: chipBorderColor };

	// The first choice of each group shows as chosen, to preview that style.
	const choices = (group, input) => {
		if (group.display === 'dropdown') {
			return (
				<span className="uplifters-site-builder-blocks-shop-filters__select" style={field}>
					{group.type === 'category' ? __('All categories', 'uplifters-site-builder-blocks') : __('Any', 'uplifters-site-builder-blocks')}
					<span aria-hidden="true">▾</span>
				</span>
			);
		}

		const chips = group.display === 'chips';

		return (
			<ul className={`uplifters-site-builder-blocks-shop-filters__options${chips ? ' is-chips' : ''}`}>
				{group.items.map((item, index) => (
					<li key={item}>
						{group.type === 'category' ? (
							<span className="uplifters-site-builder-blocks-shop-filters__link" style={chips ? chip(index === 0) : undefined}>
								{item}
							</span>
						) : (
							<span className="uplifters-site-builder-blocks-shop-filters__option" style={chips ? chip(index === 0) : undefined}>
								{!chips && <input type={input} checked={index === 0} readOnly tabIndex={-1} style={{ accentColor }} />}
								{item}
							</span>
						)}
					</li>
				))}
			</ul>
		);
	};

	const check = (text) => (
		<span className="uplifters-site-builder-blocks-shop-filters__option">
			<input type="checkbox" readOnly tabIndex={-1} style={{ accentColor }} />
			{text}
		</span>
	);

	const groupBody = (group) => {
		if (group.type === 'price') {
			return (
				<>
					<div className="uplifters-site-builder-blocks-shop-filters__slider" style={{ color: accentColor }}>
						<span className="uplifters-site-builder-blocks-shop-filters__thumb" style={{ left: '0%' }} />
						<span className="uplifters-site-builder-blocks-shop-filters__thumb" style={{ left: '100%' }} />
					</div>
					<div className="uplifters-site-builder-blocks-shop-filters__prices">
						<span>
							<span className="uplifters-site-builder-blocks-shop-filters__price-label" style={{ color: mutedColor }}>{__('Min', 'uplifters-site-builder-blocks')}</span>
							<span className="uplifters-site-builder-blocks-shop-filters__number" style={{ ...field, color: mutedColor }}>{group.price.min}</span>
						</span>
						<span className="uplifters-site-builder-blocks-shop-filters__dash" style={{ color: mutedColor }}>–</span>
						<span>
							<span className="uplifters-site-builder-blocks-shop-filters__price-label" style={{ color: mutedColor }}>{__('Max', 'uplifters-site-builder-blocks')}</span>
							<span className="uplifters-site-builder-blocks-shop-filters__number" style={{ ...field, color: mutedColor }}>{group.price.max}</span>
						</span>
					</div>
				</>
			);
		}

		if (group.type === 'rating') {
			return (
				<ul className="uplifters-site-builder-blocks-shop-filters__options">
					<li>
						<span className="uplifters-site-builder-blocks-shop-filters__option">
							<input type="radio" checked readOnly tabIndex={-1} style={{ accentColor }} />
							{__('Any rating', 'uplifters-site-builder-blocks')}
						</span>
					</li>
					{[5, 4, 3].map((stars) => (
						<li key={stars}>
							<span className="uplifters-site-builder-blocks-shop-filters__option">
								<input type="radio" readOnly tabIndex={-1} style={{ accentColor }} />
								<span className="uplifters-site-builder-blocks-shop-filters__stars" aria-hidden="true">
									{'★'.repeat(stars)}{'☆'.repeat(5 - stars)}
								</span>
								{stars === 5
									? __('5 stars', 'uplifters-site-builder-blocks')
									: sprintf(
										/* translators: %d: number of stars. */
										_n('%d star and up', '%d stars and up', stars, 'uplifters-site-builder-blocks'),
										stars
									)}
							</span>
						</li>
					))}
				</ul>
			);
		}

		if (group.type === 'stock') {
			return check(__('In stock only', 'uplifters-site-builder-blocks'));
		}

		if (group.type === 'sale') {
			return check(__('On sale', 'uplifters-site-builder-blocks'));
		}

		return choices(group, 'checkbox');
	};

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Filters', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'filters'}
					onToggle={() => toggleSettingsPanel('filters')}
				>
					{filters.map((filter, index) => (
						<div key={filter.type === 'attribute' ? `attribute:${filter.attribute}` : filter.type} className="uplifters-site-builder-blocks-shop-filters__filter-control">
							<p className="uplifters-site-builder-blocks-shop-filters__filter-name">{filterName(filter)}</p>

							{filter.type !== 'attributes' && (
								<TextControl
									label={__('Heading', 'uplifters-site-builder-blocks')}
									value={filter.label || ''}
									placeholder={filter.type === 'attribute' ? storeAttributes[filter.attribute]?.name || '' : HEADINGS[filter.type] || ''}
									onChange={(value) => updateFilter(index, { label: value })}
								/>
							)}

							{HAS_DISPLAY.includes(filter.type) && (
								<SelectControl
									label={__('Display', 'uplifters-site-builder-blocks')}
									value={filter.display || 'list'}
									options={[
										{ label: filter.type === 'category' ? __('Links', 'uplifters-site-builder-blocks') : __('Checkboxes', 'uplifters-site-builder-blocks'), value: 'list' },
										{ label: __('Chips', 'uplifters-site-builder-blocks'), value: 'chips' },
										{ label: __('Dropdown', 'uplifters-site-builder-blocks'), value: 'dropdown' },
									]}
									onChange={(value) => updateFilter(index, { display: value })}
								/>
							)}

							<div className="uplifters-site-builder-blocks-shop-filters__filter-move">
								<Button size="small" variant="tertiary" disabled={index === 0} onClick={() => moveFilter(index, -1)}>
									{__('Move up', 'uplifters-site-builder-blocks')}
								</Button>
								<Button size="small" variant="tertiary" disabled={index === filters.length - 1} onClick={() => moveFilter(index, 1)}>
									{__('Move down', 'uplifters-site-builder-blocks')}
								</Button>
								<Button size="small" variant="tertiary" isDestructive onClick={() => removeFilter(index)}>
									{__('Remove', 'uplifters-site-builder-blocks')}
								</Button>
							</div>
						</div>
					))}

					{addable.length > 0 && (
						<div className="uplifters-site-builder-blocks-shop-filters__filter-add">
							<SelectControl
								label={__('Add Filter', 'uplifters-site-builder-blocks')}
								value={adding}
								options={[{ label: __('Choose a filter', 'uplifters-site-builder-blocks'), value: '' }, ...addable]}
								onChange={setAdding}
							/>
							<Button variant="secondary" disabled={!adding} onClick={addFilter}>
								{__('Add', 'uplifters-site-builder-blocks')}
							</Button>
						</div>
					)}

					<p className="uplifters-site-builder-blocks-shop-filters__panel-help">
						{__('Filters the shop, product archives and product search. Use a Product Catalog with "Inherit query from template" to show the filtered products. A filter with nothing to choose from is left out.', 'uplifters-site-builder-blocks')}
					</p>
				</PanelBody>

				<PanelBody
					title={__('Applying Filters', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'applyingFilters'}
					onToggle={() => toggleSettingsPanel('applyingFilters')}
				>
					<SelectControl
						label={__('Apply Filters', 'uplifters-site-builder-blocks')}
						value={applyMode}
						options={[
							{ label: __('As soon as they change', 'uplifters-site-builder-blocks'), value: 'change' },
							{ label: __('With an Apply button', 'uplifters-site-builder-blocks'), value: 'button' },
						]}
						help={__('On phones the filters open in a drawer and always apply with its button.', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ applyMode: value })}
					/>

					<TextControl
						label={__('Phone Button Text', 'uplifters-site-builder-blocks')}
						value={drawerText}
						placeholder={__('Filters', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ drawerText: value })}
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
					{colorControl(__('Muted Text', 'uplifters-site-builder-blocks'), 'mutedColor', mutedColor, '#6b7280')}
					{colorControl(__('Checkboxes and Slider', 'uplifters-site-builder-blocks'), 'accentColor', accentColor, '#111827')}
					{colorControl(__('Dividers', 'uplifters-site-builder-blocks'), 'dividerColor', dividerColor, '#e5e7eb')}
				</PanelBody>

				<PanelBody
					title={__('Chips and Fields', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'chips'}
					onToggle={() => toggleStylesPanel('chips')}
				>
					{colorControl(__('Chip Background', 'uplifters-site-builder-blocks'), 'chipBgColor', chipBgColor, '#ffffff')}
					{colorControl(__('Chip and Field Border', 'uplifters-site-builder-blocks'), 'chipBorderColor', chipBorderColor, '#d1d5db')}
					{colorControl(__('Chosen Chip', 'uplifters-site-builder-blocks'), 'chipActiveBgColor', chipActiveBgColor, '#111827')}
					{colorControl(__('Chosen Chip Text', 'uplifters-site-builder-blocks'), 'chipActiveTextColor', chipActiveTextColor, '#ffffff')}
				</PanelBody>

				<PanelBody
					title={__('Buttons and Drawer', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'buttons'}
					onToggle={() => toggleStylesPanel('buttons')}
				>
					{colorControl(__('Apply Button', 'uplifters-site-builder-blocks'), 'buttonBgColor', buttonBgColor, '#111827')}
					{colorControl(__('Apply Button Text', 'uplifters-site-builder-blocks'), 'buttonTextColor', buttonTextColor, '#ffffff')}
					{rangeControl(__('Button Corner Radius (px)', 'uplifters-site-builder-blocks'), 'buttonRadius', Math.min(buttonRadius, 60), 8, 0, 60)}
					{colorControl(__('Phone Drawer Background', 'uplifters-site-builder-blocks'), 'drawerBgColor', drawerBgColor, '#ffffff')}
				</PanelBody>

				<PanelBody
					title={__('Spacing', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'spacing'}
					onToggle={() => toggleStylesPanel('spacing')}
				>
					{rangeControl(__('Space Between Filters (px)', 'uplifters-site-builder-blocks'), 'groupGap', groupGap, 24, 0, 80)}
				</PanelBody>

				<PanelBody
					title={__('Typography', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'typography'}
					onToggle={() => toggleStylesPanel('typography')}
				>
					<ResponsiveFontFamilyControl
						label={__('Heading Font Family', 'uplifters-site-builder-blocks')}
						device={device}
						attributes={attributes}
						setAttributes={setAttributes}
						attributeName="headingFontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>

					{rangeControl(__('Heading Size (px)', 'uplifters-site-builder-blocks'), 'headingFontSize', headingFontSize, 15, 10, 32)}

					<SelectControl
						label={__('Heading Weight', 'uplifters-site-builder-blocks')}
						value={headingFontWeight}
						options={[
							{ label: __('Regular', 'uplifters-site-builder-blocks'), value: '400' },
							{ label: __('Medium', 'uplifters-site-builder-blocks'), value: '500' },
							{ label: __('Semi Bold', 'uplifters-site-builder-blocks'), value: '600' },
							{ label: __('Bold', 'uplifters-site-builder-blocks'), value: '700' },
							{ label: __('Extra Bold', 'uplifters-site-builder-blocks'), value: '800' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'headingFontWeight', device, value)}
					/>

					{rangeControl(__('Options Size (px)', 'uplifters-site-builder-blocks'), 'fontSize', fontSize, 14, 10, 30)}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				{device === 'mobile' && (
					<span className="uplifters-site-builder-blocks-shop-filters__open" style={{ borderColor: chipBorderColor, borderRadius: `${buttonRadius}px` }}>
						<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
							<path d={FUNNEL} />
						</svg>
						{drawerText || __('Filters', 'uplifters-site-builder-blocks')}
					</span>
				)}

				{device === 'mobile' && (
					<p className="uplifters-site-builder-blocks-shop-filters__note" style={{ color: mutedColor }}>
						{__('On phones the filters below open in a drawer from this button.', 'uplifters-site-builder-blocks')}
					</p>
				)}

				{groups.length ? (
					<div className="uplifters-site-builder-blocks-shop-filters__form" style={{ gap: `${groupGap}px`, backgroundColor: device === 'mobile' ? drawerBgColor : undefined }}>
						{groups.map((group, index) => (
							<div
								key={group.key}
								className="uplifters-site-builder-blocks-shop-filters__group"
								style={index ? { borderTop: `1px solid ${dividerColor}`, paddingTop: `${groupGap}px` } : undefined}
							>
								<p className="uplifters-site-builder-blocks-shop-filters__heading" style={heading}>
									{group.heading}
								</p>
								{groupBody(group)}
							</div>
						))}

						{(applyMode === 'button' || device === 'mobile') && (
							<div className="uplifters-site-builder-blocks-shop-filters__actions">
								<span className="uplifters-site-builder-blocks-shop-filters__apply" style={{ backgroundColor: buttonBgColor, color: buttonTextColor, borderRadius: `${buttonRadius}px` }}>
									{__('Apply filters', 'uplifters-site-builder-blocks')}
								</span>
								<span className="uplifters-site-builder-blocks-shop-filters__clear">{__('Clear all', 'uplifters-site-builder-blocks')}</span>
							</div>
						)}
					</div>
				) : (
					<p className="uplifters-site-builder-blocks-shop-filters__note" style={{ color: mutedColor }}>
						{__('No filters to show. Add one in the block settings, or add products, categories and attributes to the store.', 'uplifters-site-builder-blocks')}
					</p>
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="shop-filters" /> : <Editor {...props} />;
}
