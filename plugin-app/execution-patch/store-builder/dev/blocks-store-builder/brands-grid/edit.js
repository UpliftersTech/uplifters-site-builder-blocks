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
	Notice,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { __, _n, sprintf } from '@wordpress/i18n';
import {
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import {
	fetchBrandsGrid,
	fetchProductBrands,
} from '../../api-requests';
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

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		source = 'with-products',
		orderBy = 'name',
		showNames = false,
		showCounts = false,
		grayscale = false,
	} = attributes;

	const perPage = Number(attributes.perPage) || 12;
	const selectedIds = useMemo(
		() => (Array.isArray(attributes.selectedIds) ? attributes.selectedIds.map(Number) : []),
		[attributes.selectedIds]
	);
	const selectedKey = selectedIds.join(',');

	const columns = Number(getResponsiveValue(attributes, 'columns', device, 6)) || 6;
	const gap = Number(getResponsiveValue(attributes, 'gap', device, 16));
	const logoHeight = Number(getResponsiveValue(attributes, 'logoHeight', device, 56)) || 56;
	const cardBgColor = getResponsiveValue(attributes, 'cardBgColor', device, '#ffffff');
	const cardBorderColor = getResponsiveValue(attributes, 'cardBorderColor', device, '#e5e7eb');
	const cardRadius = Number(getResponsiveValue(attributes, 'cardRadius', device, 10));
	const cardPadding = Number(getResponsiveValue(attributes, 'cardPadding', device, 20));
	const nameFontSize = Number(getResponsiveValue(attributes, 'nameFontSize', device, 15)) || 15;
	const nameColor = getResponsiveValue(attributes, 'nameColor', device, '#111827');
	const countColor = getResponsiveValue(attributes, 'countColor', device, '#6b7280');

	// Brands are WooCommerce's own from 9.6 (ShopArchive's editor data).
	const brandsAvailable = window.UpliftersStoreShop?.brands !== false;

	const [brands, setBrands] = useState([]);
	const [allBrands, setAllBrands] = useState([]);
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

		setLoading(true);

		fetchBrandsGrid({ source, selectedIds, orderBy, perPage })
			.then((data) => {
				if (alive) {
					setBrands(Array.isArray(data) ? data : []);
				}
			})
			.catch(() => {
				if (alive) {
					setBrands([]);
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
	}, [source, selectedKey, orderBy, perPage]);

	useEffect(() => {
		let alive = true;

		fetchProductBrands()
			.then((data) => {
				if (alive) {
					setAllBrands(Array.isArray(data) ? data : []);
				}
			})
			.catch(() => {
				if (alive) {
					setAllBrands([]);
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
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-brands-grid',
			'uplifters-site-builder-blocks-brands-grid--editor',
			`uplifters-site-builder-blocks-brands-grid--device-${device}`,
			grayscale ? 'is-grayscale' : '',
		].filter(Boolean).join(' '),
	});

	const togglePicked = (termId, checked) => {
		// Hand-picked brands show in the order they are ticked.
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

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Brands', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'brands'}
					onToggle={() => toggleSettingsPanel('brands')}
				>
					<SelectControl
						label={__('Show', 'uplifters-site-builder-blocks')}
						value={source}
						options={[
							{ label: __('Brands with products', 'uplifters-site-builder-blocks'), value: 'with-products' },
							{ label: __('All brands', 'uplifters-site-builder-blocks'), value: 'all' },
							{ label: __('Hand-picked', 'uplifters-site-builder-blocks'), value: 'picked' },
						]}
						onChange={(value) => setAttributes({ source: value })}
					/>

					{source === 'picked' && (
						<BaseControl
							help={__('They show in the order you tick them.', 'uplifters-site-builder-blocks')}
						>
							<BaseControl.VisualLabel>{__('Brands', 'uplifters-site-builder-blocks')}</BaseControl.VisualLabel>
							<div role="group" aria-label={__('Brands', 'uplifters-site-builder-blocks')} className="uplifters-site-builder-blocks-brands-grid__term-list">
								{allBrands.length === 0 && (
									<p className="uplifters-site-builder-blocks-brands-grid__term-empty">
										{__('No brands yet. Add them under Products → Brands.', 'uplifters-site-builder-blocks')}
									</p>
								)}

								{allBrands.map((term) => (
									<CheckboxControl
										key={term.id}
										label={term.name}
										checked={selectedIds.includes(term.id)}
										onChange={(checked) => togglePicked(term.id, checked)}
									/>
								))}
							</div>
						</BaseControl>
					)}

					{source !== 'picked' && (
						<SelectControl
							label={__('Order By', 'uplifters-site-builder-blocks')}
							value={orderBy}
							options={[
								{ label: __('Name', 'uplifters-site-builder-blocks'), value: 'name' },
								{ label: __('Most products', 'uplifters-site-builder-blocks'), value: 'count' },
							]}
							onChange={(value) => setAttributes({ orderBy: value })}
						/>
					)}

					<RangeControl
						label={__('Most Brands', 'uplifters-site-builder-blocks')}
						value={perPage}
						onChange={(value) => setAttributes({ perPage: Number(value) || 12 })}
						min={1}
						max={60}
						step={1}
					/>

					<ToggleControl
						label={__('Show Names', 'uplifters-site-builder-blocks')}
						help={__('A brand without a logo always shows its name.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showNames)}
						onChange={(value) => setAttributes({ showNames: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Show Product Counts', 'uplifters-site-builder-blocks')}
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
					{rangeControl(__('Columns', 'uplifters-site-builder-blocks'), 'columns', columns, 6, 1, 10)}
					{rangeControl(__('Gap (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 16, 0, 80)}
				</PanelBody>

				<PanelBody
					title={__('Logos', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'logos'}
					onToggle={() => toggleStylesPanel('logos')}
				>
					{rangeControl(__('Logo Height (px)', 'uplifters-site-builder-blocks'), 'logoHeight', logoHeight, 56, 20, 200)}

					<ToggleControl
						label={__('Gray Until Hover', 'uplifters-site-builder-blocks')}
						help={__('Logos show in gray and turn to color when pointed at or focused.', 'uplifters-site-builder-blocks')}
						checked={Boolean(grayscale)}
						onChange={(value) => setAttributes({ grayscale: Boolean(value) })}
					/>
				</PanelBody>

				<PanelBody
					title={__('Cards', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'cards'}
					onToggle={() => toggleStylesPanel('cards')}
				>
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'cardBgColor', cardBgColor, '#ffffff')}
					{colorControl(__('Border', 'uplifters-site-builder-blocks'), 'cardBorderColor', cardBorderColor, '#e5e7eb')}
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'cardRadius', cardRadius, 10, 0, 60)}
					{rangeControl(__('Padding (px)', 'uplifters-site-builder-blocks'), 'cardPadding', cardPadding, 20, 0, 60)}
				</PanelBody>

				<PanelBody
					title={__('Names and Counts', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'names'}
					onToggle={() => toggleStylesPanel('names')}
				>
					{rangeControl(__('Name Size (px)', 'uplifters-site-builder-blocks'), 'nameFontSize', nameFontSize, 15, 10, 40)}
					{colorControl(__('Name Color', 'uplifters-site-builder-blocks'), 'nameColor', nameColor, '#111827')}
					{colorControl(__('Count Color', 'uplifters-site-builder-blocks'), 'countColor', countColor, '#6b7280')}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				{!brandsAvailable && (
					<Notice status="warning" isDismissible={false}>
						{__('This store has no Brands: they come with WooCommerce 9.6 and later. Until then the block shows nothing on the site.', 'uplifters-site-builder-blocks')}
					</Notice>
				)}

				{brandsAvailable && loading && <div style={message}>{__('Loading brands…', 'uplifters-site-builder-blocks')}</div>}

				{brandsAvailable && !loading && brands.length === 0 && (
					<div style={message}>
						{source === 'picked'
							? __('Pick the brands to show in the block settings.', 'uplifters-site-builder-blocks')
							: __('No brands to show yet, so the block shows nothing on the site. Add brands under Products → Brands.', 'uplifters-site-builder-blocks')}
					</div>
				)}

				{brandsAvailable && !loading && brands.length > 0 && (
					<ul
						className="uplifters-site-builder-blocks-brands-grid__list"
						style={{ gridTemplateColumns: `repeat(${Math.max(1, columns)}, minmax(0, 1fr))`, gap: `${gap}px` }}
					>
						{brands.map((brand) => (
							<li key={brand.id} className="uplifters-site-builder-blocks-brands-grid__item">
								<span
									className="uplifters-site-builder-blocks-brands-grid__link"
									style={{ padding: `${cardPadding}px`, borderRadius: `${cardRadius}px`, backgroundColor: cardBgColor, borderColor: cardBorderColor }}
								>
									<span className="uplifters-site-builder-blocks-brands-grid__logo" style={{ height: `${logoHeight}px` }}>
										{brand.imageSrc ? (
											<img src={brand.imageSrc} alt={brand.name} />
										) : (
											<span className="uplifters-site-builder-blocks-brands-grid__fallback" style={{ fontSize: `${nameFontSize}px`, color: nameColor }}>
												{brand.name}
											</span>
										)}
									</span>

									{showNames && brand.imageSrc && (
										<span className="uplifters-site-builder-blocks-brands-grid__name" style={{ fontSize: `${nameFontSize}px`, color: nameColor }}>
											{brand.name}
										</span>
									)}

									{showCounts && (
										<span className="uplifters-site-builder-blocks-brands-grid__count" style={{ color: countColor }}>
											{sprintf(
												/* translators: %s: number of products of the brand. */
												_n('%s product', '%s products', brand.count, 'uplifters-site-builder-blocks'),
												brand.count
											)}
										</span>
									)}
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
	return props.attributes.preview ? <InserterPreview type="brands-grid" /> : <Editor {...props} />;
}
