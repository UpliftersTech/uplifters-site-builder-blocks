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

import { __, sprintf } from '@wordpress/i18n';
import {
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import { fetchStoreStats, formatStoreStat, yearsSince } from '../../api-requests';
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

// StoreStats::labels().
const LABELS = {
	orders: __('Orders delivered', 'uplifters-site-builder-blocks'),
	customers: __('Customers', 'uplifters-site-builder-blocks'),
	products: __('Products', 'uplifters-site-builder-blocks'),
	rating: __('Average rating', 'uplifters-site-builder-blocks'),
	reviews: __('Reviews', 'uplifters-site-builder-blocks'),
	years: __('Years in business', 'uplifters-site-builder-blocks'),
};

const HELP = {
	orders: __('Completed orders.', 'uplifters-site-builder-blocks'),
	customers: __('Different customers with a paid order, guests included.', 'uplifters-site-builder-blocks'),
	products: __('Published products.', 'uplifters-site-builder-blocks'),
	rating: __('The average of every rating on a published product.', 'uplifters-site-builder-blocks'),
	reviews: __('Approved reviews on published products.', 'uplifters-site-builder-blocks'),
	years: __('Whole years since the start date below.', 'uplifters-site-builder-blocks'),
};

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		startDate = '',
		roundTo = '100',
		animate = true,
		layout = 'row',
		showDividers = true,
	} = attributes;

	const stats = useMemo(() => (Array.isArray(attributes.stats) ? attributes.stats : []), [attributes.stats]);

	const columns = Number(getResponsiveValue(attributes, 'columns', device, 3)) || 3;
	const gap = Number(getResponsiveValue(attributes, 'gap', device, 32));
	const textAlign = getResponsiveValue(attributes, 'textAlign', device, 'center');
	const bgColor = getResponsiveValue(attributes, 'bgColor', device, 'rgba(0,0,0,0)');
	const itemBgColor = getResponsiveValue(attributes, 'itemBgColor', device, 'rgba(0,0,0,0)');
	const dividerColor = getResponsiveValue(attributes, 'dividerColor', device, '#e5e7eb');
	const itemPadding = Number(getResponsiveValue(attributes, 'itemPadding', device, 16));
	const itemRadius = Number(getResponsiveValue(attributes, 'itemRadius', device, 12));
	const numberFontFamily = getResponsiveValue(attributes, 'numberFontFamily', device, 'inherit');
	const numberFontSize = Number(getResponsiveValue(attributes, 'numberFontSize', device, 44)) || 44;
	const numberFontWeight = String(getResponsiveValue(attributes, 'numberFontWeight', device, '800'));
	const numberColor = getResponsiveValue(attributes, 'numberColor', device, '#111827');
	const labelFontSize = Number(getResponsiveValue(attributes, 'labelFontSize', device, 15)) || 15;
	const labelColor = getResponsiveValue(attributes, 'labelColor', device, '#6b7280');

	const [values, setValues] = useState({});
	const [refreshed, setRefreshed] = useState('');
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

		fetchStoreStats()
			.then((data) => {
				if (alive) {
					setValues(data.values);
					setRefreshed(data.refreshed);
				}
			})
			.catch(() => {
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
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
			{ name: __('Transparent', 'uplifters-site-builder-blocks'), color: 'rgba(0,0,0,0)' },
		],
		[]
	);

	const updateStat = (index, changes) => {
		setAttributes({ stats: stats.map((stat, position) => (position === index ? { ...stat, ...changes } : stat)) });
	};

	const moveStat = (index, direction) => {
		const target = index + direction;

		if (target < 0 || target >= stats.length) {
			return;
		}

		const next = stats.slice();
		[next[index], next[target]] = [next[target], next[index]];
		setAttributes({ stats: next });
	};

	// What render.php would show: shown stats above zero and their minimum.
	const shown = stats
		.filter((stat) => stat?.show && LABELS[stat.type])
		.map((stat) => {
			const real = stat.type === 'years' ? yearsSince(startDate) : Number(values[stat.type]) || 0;
			const hidden =
				real <= 0 ||
				real < (Number(stat.minimum) || 0) ||
				(stat.type === 'rating' && !(Number(values.reviews) > 0));

			return { ...stat, real, hidden, text: formatStoreStat(stat.type, real, roundTo) };
		});

	const visible = shown.filter((stat) => !stat.hidden);
	const gridColumns = Math.max(1, Math.min(columns, visible.length || 1));
	const dividers = layout === 'row' && showDividers;

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-store-stats',
			'uplifters-site-builder-blocks-store-stats--editor',
			`uplifters-site-builder-blocks-store-stats--device-${device}`,
			`is-${layout}`,
		].join(' '),
		style: { backgroundColor: bgColor, textAlign },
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

	const message = { margin: 0, padding: '24px 0', color: '#6b7280', textAlign: 'center' };

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Stats', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'stats'}
					onToggle={() => toggleSettingsPanel('stats')}
				>
					{stats.map((stat, index) => {
						const preview = shown.find((item) => item.type === stat.type);

						return (
							<div key={stat.type} className="uplifters-site-builder-blocks-store-stats__stat-control">
								<ToggleControl
									label={LABELS[stat.type] || stat.type}
									help={HELP[stat.type]}
									checked={Boolean(stat.show)}
									onChange={(value) => updateStat(index, { show: Boolean(value) })}
								/>

								{stat.show && (
									<>
										<TextControl
											label={__('Label', 'uplifters-site-builder-blocks')}
											value={stat.label || ''}
											placeholder={LABELS[stat.type]}
											onChange={(value) => updateStat(index, { label: value })}
										/>

										<TextControl
											type="number"
											min={0}
											step={stat.type === 'rating' ? 0.1 : 1}
											label={__('Show Only From', 'uplifters-site-builder-blocks')}
											help={
												preview?.hidden
													? __('Below this or zero now, so it is not shown on the site.', 'uplifters-site-builder-blocks')
													: __('Hidden until the real number reaches this.', 'uplifters-site-builder-blocks')
											}
											value={String(stat.minimum ?? 0)}
											onChange={(value) => updateStat(index, { minimum: Math.max(0, Number(value) || 0) })}
										/>
									</>
								)}

								<div className="uplifters-site-builder-blocks-store-stats__stat-move">
									<Button size="small" variant="tertiary" disabled={index === 0} onClick={() => moveStat(index, -1)}>
										{__('Move up', 'uplifters-site-builder-blocks')}
									</Button>
									<Button size="small" variant="tertiary" disabled={index === stats.length - 1} onClick={() => moveStat(index, 1)}>
										{__('Move down', 'uplifters-site-builder-blocks')}
									</Button>
								</div>
							</div>
						);
					})}

					{stats.some((stat) => stat.type === 'years' && stat.show) && (
						<TextControl
							type="date"
							label={__('Start Date', 'uplifters-site-builder-blocks')}
							value={startDate}
							onChange={(value) => setAttributes({ startDate: value })}
						/>
					)}

					<SelectControl
						label={__('Round Down To', 'uplifters-site-builder-blocks')}
						value={roundTo}
						options={[
							{ label: __('Exact numbers', 'uplifters-site-builder-blocks'), value: 'none' },
							{ label: __('Tens (1,230+)', 'uplifters-site-builder-blocks'), value: '10' },
							{ label: __('Hundreds (1,200+)', 'uplifters-site-builder-blocks'), value: '100' },
							{ label: __('Thousands (12,000+)', 'uplifters-site-builder-blocks'), value: '1000' },
						]}
						help={__('Counts are only ever rounded down. The rating keeps one decimal, also rounded down.', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ roundTo: value })}
					/>

					<ToggleControl
						label={ __(
							'Count Up When Scrolled Into View',
							'uplifters-site-builder-blocks'
						) }
						help={ __(
							'The numbers count up from zero when the block scrolls into view.',
							'uplifters-site-builder-blocks'
						) }
						checked={ Boolean( animate ) }
						onChange={ ( value ) =>
							setAttributes( { animate: Boolean( value ) } )
						}
					/>

					{refreshed && (
						<p className="uplifters-site-builder-blocks-store-stats__panel-help">
							{sprintf(
								/* translators: %s: date and time of the last count. */
								__('Counted once a day. Last count: %s.', 'uplifters-site-builder-blocks'),
								refreshed
							)}
						</p>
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
							{ label: __('Row', 'uplifters-site-builder-blocks'), value: 'row' },
							{ label: __('Grid of tiles', 'uplifters-site-builder-blocks'), value: 'grid' },
						]}
						onChange={(value) => setAttributes({ layout: value })}
					/>

					{layout === 'row' && (
						<ToggleControl
							label={__('Lines Between Stats', 'uplifters-site-builder-blocks')}
							checked={Boolean(showDividers)}
							onChange={(value) => setAttributes({ showDividers: Boolean(value) })}
						/>
					)}

					{rangeControl(__('Columns', 'uplifters-site-builder-blocks'), 'columns', columns, 3, 1, 6)}
					{rangeControl(__('Gap (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 32, 0, 80)}
				</PanelBody>

				<PanelBody
					title={__('Box', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'box'}
					onToggle={() => toggleStylesPanel('box')}
				>
					<SelectControl
						label={__('Alignment', 'uplifters-site-builder-blocks')}
						value={textAlign}
						options={[
							{ label: __('Left', 'uplifters-site-builder-blocks'), value: 'left' },
							{ label: __('Center', 'uplifters-site-builder-blocks'), value: 'center' },
							{ label: __('Right', 'uplifters-site-builder-blocks'), value: 'right' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'textAlign', device, value)}
					/>

					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'bgColor', bgColor, 'rgba(0,0,0,0)')}
					{colorControl(__('Tile Background', 'uplifters-site-builder-blocks'), 'itemBgColor', itemBgColor, 'rgba(0,0,0,0)')}
					{layout === 'row' && showDividers && colorControl(__('Lines', 'uplifters-site-builder-blocks'), 'dividerColor', dividerColor, '#e5e7eb')}
					{rangeControl(__('Tile Padding (px)', 'uplifters-site-builder-blocks'), 'itemPadding', itemPadding, 16, 0, 80)}
					{rangeControl(__('Tile Corner Radius (px)', 'uplifters-site-builder-blocks'), 'itemRadius', itemRadius, 12, 0, 60)}
				</PanelBody>

				<PanelBody
					title={__('Numbers', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'numbers'}
					onToggle={() => toggleStylesPanel('numbers')}
				>
					<ResponsiveFontFamilyControl
						label={__('Font Family', 'uplifters-site-builder-blocks')}
						device={device}
						attributes={attributes}
						setAttributes={setAttributes}
						attributeName="numberFontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>

					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'numberFontSize', numberFontSize, 44, 14, 120)}

					<SelectControl
						label={__('Weight', 'uplifters-site-builder-blocks')}
						value={numberFontWeight}
						options={[
							{ label: __('Regular', 'uplifters-site-builder-blocks'), value: '400' },
							{ label: __('Medium', 'uplifters-site-builder-blocks'), value: '500' },
							{ label: __('Semi Bold', 'uplifters-site-builder-blocks'), value: '600' },
							{ label: __('Bold', 'uplifters-site-builder-blocks'), value: '700' },
							{ label: __('Extra Bold', 'uplifters-site-builder-blocks'), value: '800' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'numberFontWeight', device, value)}
					/>

					{colorControl(__('Color', 'uplifters-site-builder-blocks'), 'numberColor', numberColor, '#111827')}
				</PanelBody>

				<PanelBody
					title={__('Labels', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'labels'}
					onToggle={() => toggleStylesPanel('labels')}
				>
					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'labelFontSize', labelFontSize, 15, 10, 40)}
					{colorControl(__('Color', 'uplifters-site-builder-blocks'), 'labelColor', labelColor, '#6b7280')}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				{loading && <p style={message}>{__('Counting…', 'uplifters-site-builder-blocks')}</p>}

				{!loading && visible.length === 0 && (
					<p style={message}>
						{__('None of the chosen stats has reached its minimum yet, so the block shows nothing on the site.', 'uplifters-site-builder-blocks')}
					</p>
				)}

				{!loading && visible.length > 0 && (
					<ul
						className="uplifters-site-builder-blocks-store-stats__list"
						style={{ gridTemplateColumns: `repeat(${gridColumns}, minmax(0, 1fr))`, gap: `${gap}px` }}
					>
						{visible.map((stat, index) => (
							<li
								key={stat.type}
								className="uplifters-site-builder-blocks-store-stats__item"
								style={{
									alignItems: JUSTIFY[textAlign],
									padding: `${itemPadding}px`,
									backgroundColor: itemBgColor,
									borderRadius: `${itemRadius}px`,
									...(dividers && index > 0 && gridColumns >= visible.length ? { borderInlineStart: `1px solid ${dividerColor}` } : {}),
									...(dividers && index > 0 && gridColumns === 1 ? { borderTop: `1px solid ${dividerColor}` } : {}),
								}}
							>
								<span
									className="uplifters-site-builder-blocks-store-stats__number"
									style={{ fontFamily: getFontFamilyCss(numberFontFamily), fontSize: `${numberFontSize}px`, fontWeight: numberFontWeight, color: numberColor }}
								>
									{stat.text}
								</span>
								<span className="uplifters-site-builder-blocks-store-stats__label" style={{ fontSize: `${labelFontSize}px`, color: labelColor }}>
									{stat.label || LABELS[stat.type]}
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
	return props.attributes.preview ? <InserterPreview type="store-stats" /> : <Editor {...props} />;
}
