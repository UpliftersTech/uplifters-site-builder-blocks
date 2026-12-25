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
	Button,
	SelectControl,
	TextControl,
	TextareaControl,
	ToggleControl,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { useEntityProp } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { decodeEntities } from '@wordpress/html-entities';
import { chevronUp, chevronDown } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';
import {
	useMemo,
	useState,
} from '@wordpress/element';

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

// The store-wide values (ProductAssurances::OPTION), saved with the post.
const OPTION = 'uplifters_site_builder_blocks_assurances';
const DEFAULT_VALUES = { return_days: 30, warranty_months: 12 };
const MIN_ITEMS = 2;
const MAX_ITEMS = 4;

// The same presets ProductAssurances::presets() gives render.php.
const PRESETS = {
	returns: {
		label: __('Free returns', 'uplifters-site-builder-blocks'),
		icon: 'returns',
		/* translators: {return_days} stays as typed: the store's return period replaces it. */
		title: __('{return_days}-day free returns', 'uplifters-site-builder-blocks'),
		/* translators: {return_days} stays as typed: the store's return period replaces it. */
		detail: __('Changed your mind? Send it back within {return_days} days, free of charge.', 'uplifters-site-builder-blocks'),
	},
	'money-back': {
		label: __('Money-back guarantee', 'uplifters-site-builder-blocks'),
		icon: 'money',
		title: __('Money-back guarantee', 'uplifters-site-builder-blocks'),
		detail: __('Not happy with it? Get a full refund.', 'uplifters-site-builder-blocks'),
	},
	warranty: {
		label: __('Warranty', 'uplifters-site-builder-blocks'),
		icon: 'warranty',
		/* translators: {warranty_months} stays as typed: the store's warranty period replaces it. */
		title: __('{warranty_months}-month warranty', 'uplifters-site-builder-blocks'),
		/* translators: {warranty_months} stays as typed: the store's warranty period replaces it. */
		detail: __('Covered against defects for {warranty_months} months.', 'uplifters-site-builder-blocks'),
	},
	secure: {
		label: __('Secure payment', 'uplifters-site-builder-blocks'),
		icon: 'lock',
		title: __('Secure payment', 'uplifters-site-builder-blocks'),
		detail: __('Your payment details are encrypted.', 'uplifters-site-builder-blocks'),
	},
	dispatch: {
		label: __('Fast dispatch', 'uplifters-site-builder-blocks'),
		icon: 'truck',
		title: __('Fast dispatch', 'uplifters-site-builder-blocks'),
		detail: __('Orders leave our warehouse quickly.', 'uplifters-site-builder-blocks'),
	},
	cod: {
		label: __('Cash on delivery', 'uplifters-site-builder-blocks'),
		icon: 'cash',
		title: __('Cash on delivery available', 'uplifters-site-builder-blocks'),
		detail: __('Pay when your order arrives, at your door.', 'uplifters-site-builder-blocks'),
	},
	support: {
		label: __('Support', 'uplifters-site-builder-blocks'),
		icon: 'support',
		title: __('Friendly support', 'uplifters-site-builder-blocks'),
		detail: __('Questions? Our team is happy to help.', 'uplifters-site-builder-blocks'),
	},
};

// The same paths ProductAssurances::icons() prints (Bootstrap Icons, MIT).
const ICONS = {
	returns: { label: __('Return arrow', 'uplifters-site-builder-blocks'), paths: ['M8 3a5 5 0 1 1-4.546 2.914.5.5 0 0 0-.908-.417A6 6 0 1 0 8 2z', 'M8 4.466V.534a.25.25 0 0 0-.41-.192L5.23 2.308a.25.25 0 0 0 0 .384l2.36 1.966A.25.25 0 0 0 8 4.466'] },
	money: { label: __('Money', 'uplifters-site-builder-blocks'), paths: ['M4 10.781c.148 1.667 1.513 2.85 3.591 3.003V15h1.043v-1.216c2.27-.179 3.678-1.438 3.678-3.3 0-1.59-.947-2.51-2.956-3.028l-.722-.187V3.467c1.122.11 1.879.714 2.07 1.616h1.47c-.166-1.6-1.54-2.748-3.54-2.875V1H7.591v1.233c-1.939.23-3.27 1.472-3.27 3.156 0 1.454.966 2.483 2.661 2.917l.61.162v4.031c-1.149-.17-1.94-.8-2.131-1.718zm3.391-3.836c-1.043-.263-1.6-.825-1.6-1.616 0-.944.704-1.641 1.8-1.828v3.495l-.2-.05zm1.591 1.872c1.287.323 1.852.859 1.852 1.769 0 1.097-.826 1.828-2.2 1.939V8.73z'] },
	warranty: { label: __('Award', 'uplifters-site-builder-blocks'), paths: ['M9.669.864 8 0 6.331.864l-1.858.282-.842 1.68-1.337 1.32L2.6 6l-.306 1.854 1.337 1.32.842 1.68 1.858.282L8 12l1.669-.864 1.858-.282.842-1.68 1.337-1.32L13.4 6l.306-1.854-1.337-1.32-.842-1.68zm1.196 1.193.684 1.365 1.086 1.072L12.387 6l.248 1.506-1.086 1.072-.684 1.365-1.51.229L8 10.874l-1.355-.702-1.51-.229-.684-1.365-1.086-1.072L3.614 6l-.25-1.506 1.087-1.072.684-1.365 1.51-.229L8 1.126l1.356.702z', 'M4 11.794V16l4-1 4 1v-4.206l-2.018.306L8 13.126 6.018 12.1z'] },
	lock: { label: __('Lock', 'uplifters-site-builder-blocks'), paths: ['M8 1a2 2 0 0 1 2 2v4H6V3a2 2 0 0 1 2-2m3 6V3a3 3 0 0 0-6 0v4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2M5 8h6a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1'] },
	truck: { label: __('Truck', 'uplifters-site-builder-blocks'), paths: ['M0 3.5A1.5 1.5 0 0 1 1.5 2h9A1.5 1.5 0 0 1 12 3.5V5h1.02a1.5 1.5 0 0 1 1.17.563l1.481 1.85a1.5 1.5 0 0 1 .329.938V10.5a1.5 1.5 0 0 1-1.5 1.5H14a2 2 0 1 1-4 0H5a2 2 0 1 1-3.998-.085A1.5 1.5 0 0 1 0 10.5zm1.294 7.456A2 2 0 0 1 4.732 11h5.536a2 2 0 0 1 .732-.732V3.5a.5.5 0 0 0-.5-.5h-9a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .294.456M12 10a2 2 0 0 1 1.732 1h.768a.5.5 0 0 0 .5-.5V8.35a.5.5 0 0 0-.11-.312l-1.48-1.85A.5.5 0 0 0 13.02 6H12zm-9 1a1 1 0 1 0 0 2 1 1 0 0 0 0-2m9 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2'] },
	support: { label: __('Headset', 'uplifters-site-builder-blocks'), paths: ['M8 1a5 5 0 0 0-5 5v1h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a6 6 0 1 1 12 0v6a2.5 2.5 0 0 1-2.5 2.5H9.366a1 1 0 0 1-.866.5h-1a1 1 0 1 1 0-2h1a1 1 0 0 1 .866.5H11.5A1.5 1.5 0 0 0 13 12h-1a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h1V6a5 5 0 0 0-5-5'] },
	cash: { label: __('Cash', 'uplifters-site-builder-blocks'), paths: ['M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4', 'M0 4a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1zm3 0a2 2 0 0 1-2 2v4a2 2 0 0 1 2 2h10a2 2 0 0 1 2-2V6a2 2 0 0 1-2-2z'] },
	star: { label: __('Star', 'uplifters-site-builder-blocks'), paths: ['M2.866 14.85c-.078.444.36.791.746.593l4.39-2.256 4.389 2.256c.386.198.824-.149.746-.592l-.83-4.73 3.522-3.356c.33-.314.16-.888-.282-.95l-4.898-.696L8.465.792a.513.513 0 0 0-.927 0L5.354 5.12l-4.898.696c-.441.062-.612.636-.283.95l3.523 3.356-.83 4.73zm4.905-2.767-3.686 1.894.694-3.957a.56.56 0 0 0-.163-.505L1.71 6.745l4.052-.576a.53.53 0 0 0 .393-.288L8 2.223l1.847 3.658a.53.53 0 0 0 .393.288l4.052.575-2.906 2.77a.56.56 0 0 0-.163.506l.694 3.957-3.686-1.894a.5.5 0 0 0-.461 0z'] },
	heart: { label: __('Heart', 'uplifters-site-builder-blocks'), paths: ['m8 2.748-.717-.737C5.6.281 2.514.878 1.4 3.053c-.523 1.023-.641 2.5.314 4.385.92 1.815 2.834 3.989 6.286 6.357 3.452-2.368 5.365-4.542 6.286-6.357.955-1.886.838-3.362.314-4.385C13.486.878 10.4.28 8.717 2.01zM8 15C-7.333 4.868 3.279-3.04 7.824 1.143q.09.083.176.171a3 3 0 0 1 .176-.17C12.72-3.042 23.333 4.867 8 15'] },
};

const WEIGHTS = [
	{ label: __('Regular', 'uplifters-site-builder-blocks'), value: '400' },
	{ label: __('Medium', 'uplifters-site-builder-blocks'), value: '500' },
	{ label: __('Semi Bold', 'uplifters-site-builder-blocks'), value: '600' },
	{ label: __('Bold', 'uplifters-site-builder-blocks'), value: '700' },
	{ label: __('Extra Bold', 'uplifters-site-builder-blocks'), value: '800' },
];

const cleanItems = (raw) =>
	(Array.isArray(raw) ? raw : []).slice(0, MAX_ITEMS).map((item) => ({
		preset: String(item?.preset || ''),
		icon: String(item?.icon || ''),
		title: String(item?.title || ''),
		detail: String(item?.detail || ''),
		pageId: Number(item?.pageId) || 0,
	}));

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const items = useMemo(() => cleanItems(attributes.items), [attributes.items]);

	const layout = String(getResponsiveValue(attributes, 'layout', device, 'row'));
	const iconSize = Number(getResponsiveValue(attributes, 'iconSize', device, 20)) || 20;
	const iconColor = getResponsiveValue(attributes, 'iconColor', device, '#16a34a');
	const titleFontFamily = getResponsiveValue(attributes, 'titleFontFamily', device, 'inherit');
	const titleFontSize = Number(getResponsiveValue(attributes, 'titleFontSize', device, 15)) || 15;
	const titleFontWeight = String(getResponsiveValue(attributes, 'titleFontWeight', device, '600'));
	const titleColor = getResponsiveValue(attributes, 'titleColor', device, '#111827');
	const detailFontSize = Number(getResponsiveValue(attributes, 'detailFontSize', device, 14)) || 14;
	const detailColor = getResponsiveValue(attributes, 'detailColor', device, '#4b5563');
	const bgColor = getResponsiveValue(attributes, 'bgColor', device, '#f9fafb');
	const borderWidth = Number(getResponsiveValue(attributes, 'borderWidth', device, 1));
	const borderColor = getResponsiveValue(attributes, 'borderColor', device, '#e5e7eb');
	const radius = Number(getResponsiveValue(attributes, 'radius', device, 10));

	// Only people who can manage options can read and save it; for anyone
	// else it stays undefined and the panel says where it is set.
	const [storeValues, setStoreValues] = useEntityProp('root', 'site', OPTION);
	const values = { ...DEFAULT_VALUES, ...(storeValues && typeof storeValues === 'object' ? storeValues : {}) };

	const pages = useSelect(
		(select) => select('core').getEntityRecords('postType', 'page', { per_page: 100, status: 'publish', orderby: 'title', order: 'asc', _fields: 'id,title' }) || [],
		[]
	);

	const [openItem, setOpenItem] = useState(0);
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

	const saveItems = (next) => setAttributes({ items: next });

	const updateItem = (index, change) => {
		saveItems(items.map((item, i) => (i === index ? { ...item, ...change } : item)));
	};

	const moveItem = (index, step) => {
		const target = index + step;

		if (target < 0 || target >= items.length) {
			return;
		}

		const next = [...items];
		[next[index], next[target]] = [next[target], next[index]];
		saveItems(next);
		setOpenItem(target);
	};

	// A preset fills in its icon and detail; its title stays the preset's
	// (empty here), which follows the site's language.
	const choosePreset = (index, preset) => {
		const data = PRESETS[preset];

		updateItem(index, data ? { preset, icon: data.icon, title: '', detail: data.detail } : { preset: '' });
	};

	const addItem = () => {
		const used = items.map((item) => item.preset);
		const preset = Object.keys(PRESETS).find((key) => !used.includes(key)) || 'returns';

		saveItems([...items, { preset, icon: PRESETS[preset].icon, title: '', detail: '', pageId: 0 }]);
		setOpenItem(items.length);
	};

	const fill = (text) =>
		String(text)
			.replaceAll('{return_days}', String(values.return_days))
			.replaceAll('{warranty_months}', String(values.warranty_months));

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 600', 'uplifters-site-builder-blocks'), color: '#4b5563' },
			{ name: __('Gray 200', 'uplifters-site-builder-blocks'), color: '#e5e7eb' },
			{ name: __('Gray 50', 'uplifters-site-builder-blocks'), color: '#f9fafb' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Green 600', 'uplifters-site-builder-blocks'), color: '#16a34a' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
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

	const valueControl = (label, key) => (
		<TextControl
			type="number"
			label={label}
			value={String(values[key])}
			min={0}
			step={1}
			onChange={(next) => setStoreValues({ ...values, [key]: Math.max(0, parseInt(next, 10) || 0) })}
		/>
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-purchase-assurances',
			'uplifters-site-builder-blocks-purchase-assurances--editor',
			`uplifters-site-builder-blocks-purchase-assurances--device-${device}`,
			`is-layout-${layout}`,
		].join(' '),
	});

	const itemStyle = {
		backgroundColor: bgColor,
		borderStyle: 'solid',
		borderWidth: `${borderWidth}px`,
		borderColor,
		borderRadius: layout === 'chips' ? '999px' : `${radius}px`,
	};

	const icon = (key) =>
		ICONS[key] ? (
			<svg className="uplifters-site-builder-blocks-purchase-assurances__icon" viewBox="0 0 16 16" aria-hidden="true" style={{ width: `${iconSize}px`, height: `${iconSize}px`, color: iconColor }}>
				{ICONS[key].paths.map((d) => <path key={d} d={d} />)}
			</svg>
		) : null;

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Promises', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'items'}
					onToggle={() => toggleSettingsPanel('items')}
				>
					<p style={{ marginTop: 0, color: '#6b7280' }}>
						{__('Two to four promises the store keeps. {return_days} and {warranty_months} become the store\'s own values (Global values, below). A promise with a detail opens on click; one with only a policy page links to it.', 'uplifters-site-builder-blocks')}
					</p>

					{items.map((item, index) => {
						const preset = PRESETS[item.preset];

						return (
							<div key={index} className="uplifters-site-builder-blocks-purchase-assurances__setting-item">
								<div className="uplifters-site-builder-blocks-purchase-assurances__setting-head">
									<Button variant="link" onClick={() => setOpenItem(openItem === index ? -1 : index)} aria-expanded={openItem === index}>
										{fill(item.title.trim() || preset?.title || __('Promise', 'uplifters-site-builder-blocks'))}
									</Button>
									<Button icon={chevronUp} label={__('Move up', 'uplifters-site-builder-blocks')} size="small" disabled={index === 0} onClick={() => moveItem(index, -1)} />
									<Button icon={chevronDown} label={__('Move down', 'uplifters-site-builder-blocks')} size="small" disabled={index === items.length - 1} onClick={() => moveItem(index, 1)} />
								</div>

								{openItem === index && (
									<>
										<SelectControl
											label={__('Preset', 'uplifters-site-builder-blocks')}
											value={item.preset}
											options={[
												{ label: __('Custom', 'uplifters-site-builder-blocks'), value: '' },
												...Object.entries(PRESETS).map(([value, data]) => ({ label: data.label, value })),
											]}
											onChange={(value) => choosePreset(index, value)}
										/>

										<SelectControl
											label={__('Icon', 'uplifters-site-builder-blocks')}
											value={item.icon || preset?.icon || 'star'}
											options={[
												...Object.entries(ICONS).map(([value, data]) => ({ label: data.label, value })),
												{ label: __('None', 'uplifters-site-builder-blocks'), value: 'none' },
											]}
											onChange={(value) => updateItem(index, { icon: value })}
										/>

										<TextControl
											label={__('Title', 'uplifters-site-builder-blocks')}
											value={item.title}
											placeholder={preset?.title || ''}
											onChange={(value) => updateItem(index, { title: value })}
										/>

										<TextareaControl
											label={__('Detail', 'uplifters-site-builder-blocks')}
											help={__('Optional. Opens under the title.', 'uplifters-site-builder-blocks')}
											value={item.detail}
											rows={2}
											onChange={(value) => updateItem(index, { detail: value })}
										/>

										<SelectControl
											label={__('Policy Page', 'uplifters-site-builder-blocks')}
											value={String(item.pageId)}
											options={[
												{ label: __('None', 'uplifters-site-builder-blocks'), value: '0' },
												...pages.map((page) => ({ label: decodeEntities(page.title?.rendered) || `#${page.id}`, value: String(page.id) })),
											]}
											onChange={(value) => updateItem(index, { pageId: Number(value) || 0 })}
										/>

										<Button
											variant="secondary"
											isDestructive
											disabled={items.length <= MIN_ITEMS}
											onClick={() => {
												saveItems(items.filter((_, i) => i !== index));
												setOpenItem(-1);
											}}
										>
											{__('Remove Promise', 'uplifters-site-builder-blocks')}
										</Button>
									</>
								)}
							</div>
						);
					})}

					<Button variant="secondary" disabled={items.length >= MAX_ITEMS} onClick={addItem}>
						{__('Add Promise', 'uplifters-site-builder-blocks')}
					</Button>

					<ToggleControl
						label={__('Cash on Delivery First', 'uplifters-site-builder-blocks')}
						help={__('While the store takes Cash on Delivery (WooCommerce → Settings → Payments), "Cash on delivery available" shows first, unless a promise above is it already. Four promises at most, so the last one gives way.', 'uplifters-site-builder-blocks')}
						checked={attributes.autoCashOnDelivery !== false}
						onChange={(value) => setAttributes({ autoCashOnDelivery: Boolean(value) })}
					/>
				</PanelBody>

				<PanelBody
					title={__('Return Period and Warranty', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'returnPeriodWarranty'}
					onToggle={() => toggleSettingsPanel('returnPeriodWarranty')}
				>
					{ storeValues === undefined ? (
						<p style={ { marginTop: 0, color: '#6b7280' } }>
							{ __(
								'Set by a store manager in Uplifters Builder → Apps → Site & Store Builder → Purchase Assurances.',
								'uplifters-site-builder-blocks'
							) }
						</p>
					) : (
						<>
							<p style={ { marginTop: 0, color: '#6b7280' } }>
								{ __(
									'For every Purchase Assurances block on the site; saved with this page. Also in Uplifters Builder → Apps → Site & Store Builder → Purchase Assurances.',
									'uplifters-site-builder-blocks'
								) }
							</p>
							{valueControl(__('Return Period (days)', 'uplifters-site-builder-blocks'), 'return_days')}
							{valueControl(__('Warranty (months)', 'uplifters-site-builder-blocks'), 'warranty_months')}
						</>
					)}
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
							{ label: __('List', 'uplifters-site-builder-blocks'), value: 'list' },
							{ label: __('Row', 'uplifters-site-builder-blocks'), value: 'row' },
							{ label: __('Compact Chips', 'uplifters-site-builder-blocks'), value: 'chips' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'layout', device, value)}
					/>
				</PanelBody>

				<PanelBody
					title={__('Icon', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'icon'}
					onToggle={() => toggleStylesPanel('icon')}
				>
					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'iconSize', iconSize, 20, 12, 48)}
					{colorControl(__('Color', 'uplifters-site-builder-blocks'), 'iconColor', iconColor, '#16a34a')}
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

					{rangeControl(__('Title Size (px)', 'uplifters-site-builder-blocks'), 'titleFontSize', titleFontSize, 15, 10, 28)}

					<SelectControl
						label={__('Title Weight', 'uplifters-site-builder-blocks')}
						value={titleFontWeight}
						options={WEIGHTS}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'titleFontWeight', device, value)}
					/>

					{colorControl(__('Title Color', 'uplifters-site-builder-blocks'), 'titleColor', titleColor, '#111827')}
					{rangeControl(__('Detail Size (px)', 'uplifters-site-builder-blocks'), 'detailFontSize', detailFontSize, 14, 10, 24)}
					{colorControl(__('Detail Color', 'uplifters-site-builder-blocks'), 'detailColor', detailColor, '#4b5563')}
				</PanelBody>

				<PanelBody
					title={__('Background', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'background'}
					onToggle={() => toggleStylesPanel('background')}
				>
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'bgColor', bgColor, '#f9fafb')}
				</PanelBody>

				<PanelBody
					title={__('Border', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'border'}
					onToggle={() => toggleStylesPanel('border')}
				>
					{rangeControl(__('Width (px)', 'uplifters-site-builder-blocks'), 'borderWidth', borderWidth, 1, 0, 6)}
					{colorControl(__('Color', 'uplifters-site-builder-blocks'), 'borderColor', borderColor, '#e5e7eb')}
					{layout !== 'chips' && rangeControl(__('Radius (px)', 'uplifters-site-builder-blocks'), 'radius', radius, 10, 0, 40)}
				</PanelBody>
			</InspectorControls>

			<ul {...blockProps}>
				{items.map((item, index) => {
					const preset = PRESETS[item.preset];
					const title = fill(item.title.trim() || preset?.title || '');

					if (!title) {
						return null;
					}

					return (
						<li key={index} className="uplifters-site-builder-blocks-purchase-assurances__item" style={itemStyle}>
							<div className="uplifters-site-builder-blocks-purchase-assurances__head">
								{icon(item.icon || preset?.icon || 'star')}
								<span
									className="uplifters-site-builder-blocks-purchase-assurances__title"
									style={{ color: titleColor, fontFamily: getFontFamilyCss(titleFontFamily), fontSize: `${titleFontSize}px`, fontWeight: titleFontWeight, textDecoration: item.pageId && !item.detail.trim() ? 'underline' : undefined }}
								>
									{title}
								</span>
								{item.detail.trim() && <span className="uplifters-site-builder-blocks-purchase-assurances__chevron" aria-hidden="true" />}
							</div>
							{item.detail.trim() && openItem === index && (
								<p className="uplifters-site-builder-blocks-purchase-assurances__detail" style={{ color: detailColor, fontSize: `${detailFontSize}px` }}>
									{fill(item.detail)}
								</p>
							)}
						</li>
					);
				})}
			</ul>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="purchase-assurances" /> : <Editor {...props} />;
}
