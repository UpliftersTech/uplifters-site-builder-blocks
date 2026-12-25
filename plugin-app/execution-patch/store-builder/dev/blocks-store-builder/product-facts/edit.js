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
	ToggleControl,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { chevronUp, chevronDown } from '@wordpress/icons';
import { __, _n } from '@wordpress/i18n';
import {
	Fragment,
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import { fetchProductFacts } from '../../api-requests';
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

const KEYS = ['sku', 'categories', 'tags', 'brand'];

// The label a part gets when the block leaves it empty, as
// ProductFacts::default_label() gives it.
const defaultLabel = (key, count) => {
	switch (key) {
		case 'categories':
			return _n('Category', 'Categories', count, 'uplifters-site-builder-blocks');
		case 'tags':
			return _n('Tag', 'Tags', count, 'uplifters-site-builder-blocks');
		case 'brand':
			return _n('Brand', 'Brands', count, 'uplifters-site-builder-blocks');
	}

	return __('SKU', 'uplifters-site-builder-blocks');
};

const cleanParts = (raw) => {
	const rows = [];

	(Array.isArray(raw) ? raw : []).forEach((row) => {
		if (KEYS.includes(row?.key) && !rows.some((item) => item.key === row.key)) {
			rows.push({ key: row.key, show: row.show !== false, label: String(row.label || '') });
		}
	});

	KEYS.forEach((key) => {
		if (!rows.some((item) => item.key === key)) {
			rows.push({ key, show: true, label: '' });
		}
	});

	return rows;
};

const WEIGHTS = [
	{ label: __('Regular', 'uplifters-site-builder-blocks'), value: '400' },
	{ label: __('Medium', 'uplifters-site-builder-blocks'), value: '500' },
	{ label: __('Semi Bold', 'uplifters-site-builder-blocks'), value: '600' },
	{ label: __('Bold', 'uplifters-site-builder-blocks'), value: '700' },
	{ label: __('Extra Bold', 'uplifters-site-builder-blocks'), value: '800' },
];

// What the preview shows where no product is in context.
const SAMPLE = {
	sku: [{ text: 'SKU-1042', url: '' }],
	categories: [{ text: __('Shirts', 'uplifters-site-builder-blocks'), url: '#' }],
	tags: [{ text: __('Cotton', 'uplifters-site-builder-blocks'), url: '#' }, { text: __('Summer', 'uplifters-site-builder-blocks'), url: '#' }],
	brand: [{ text: __('Northwind', 'uplifters-site-builder-blocks'), url: '#' }],
};

function Editor({ attributes, setAttributes, context }) {
	const device = useGlobalResponsiveDevice();

	const {
		parts,
		linkTerms = true,
		mutedLabels = true,
		separator = '·',
	} = attributes;

	const productId = Number(context?.postId) || 0;
	const isProductContext =
		productId > 0 && (!context?.postType || context.postType === 'product');

	const layout = String(getResponsiveValue(attributes, 'layout', device, 'inline'));
	const labelFontFamily = getResponsiveValue(attributes, 'labelFontFamily', device, 'inherit');
	const labelFontSize = Number(getResponsiveValue(attributes, 'labelFontSize', device, 14)) || 14;
	const labelFontWeight = String(getResponsiveValue(attributes, 'labelFontWeight', device, '600'));
	const valueFontSize = Number(getResponsiveValue(attributes, 'valueFontSize', device, 14)) || 14;
	const valueFontWeight = String(getResponsiveValue(attributes, 'valueFontWeight', device, '400'));
	const labelColor = getResponsiveValue(attributes, 'labelColor', device, '#111827');
	const valueColor = getResponsiveValue(attributes, 'valueColor', device, '#4b5563');
	const linkColor = getResponsiveValue(attributes, 'linkColor', device, '#111827');
	const separatorColor = getResponsiveValue(attributes, 'separatorColor', device, '#d1d5db');
	const gap = Number(getResponsiveValue(attributes, 'gap', device, 16));

	const [facts, setFacts] = useState(null);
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
			setFacts(null);
			setLoading(false);

			return undefined;
		}

		setLoading(true);

		fetchProductFacts({ productId })
			.then((data) => {
				if (alive) {
					setFacts(data);
				}
			})
			.catch(() => {
				if (alive) {
					setFacts(null);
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

	const rows = useMemo(() => cleanParts(parts), [parts]);

	const updateRow = (index, change) => {
		setAttributes({ parts: rows.map((row, i) => (i === index ? { ...row, ...change } : row)) });
	};

	const moveRow = (index, step) => {
		const target = index + step;

		if (target < 0 || target >= rows.length) {
			return;
		}

		const next = [...rows];
		[next[index], next[target]] = [next[target], next[index]];
		setAttributes({ parts: next });
	};

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 600', 'uplifters-site-builder-blocks'), color: '#4b5563' },
			{ name: __('Gray 300', 'uplifters-site-builder-blocks'), color: '#d1d5db' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
			{ name: __('Red 600', 'uplifters-site-builder-blocks'), color: '#dc2626' },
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

	const weightControl = (label, attributeName, value) => (
		<SelectControl
			label={label}
			value={value}
			options={WEIGHTS}
			onChange={(next) => setResponsiveValue(attributes, setAttributes, attributeName, device, next)}
		/>
	);

	const source = isProductContext ? facts : SAMPLE;
	const inline = layout === 'inline';
	const shown = rows.filter((row) => row.show && source?.[row.key]?.length);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-product-facts',
			'uplifters-site-builder-blocks-product-facts--editor',
			`uplifters-site-builder-blocks-product-facts--device-${device}`,
			`is-layout-${layout}`,
		].join(' '),
		style: {
			flexDirection: inline ? 'row' : 'column',
			gap: inline ? `6px ${gap}px` : `${gap}px`,
			fontFamily: getFontFamilyCss(labelFontFamily),
		},
	});

	const renderPreview = () => {
		if (loading) {
			return <p className="uplifters-site-builder-blocks-product-facts__note">{__('Loading product…', 'uplifters-site-builder-blocks')}</p>;
		}

		if (!shown.length) {
			return (
				<p className="uplifters-site-builder-blocks-product-facts__note">
					{isProductContext
						? __('This product has none of the facts shown. On the site the block prints nothing for it.', 'uplifters-site-builder-blocks')
						: __('Turn on at least one part.', 'uplifters-site-builder-blocks')}
				</p>
			);
		}

		return shown.map((row, index) => (
			<Fragment key={row.key}>
				{inline && index > 0 && separator !== 'none' && (
					<span className="uplifters-site-builder-blocks-product-facts__separator" style={{ color: separatorColor }} aria-hidden="true">
						{separator}
					</span>
				)}
				<div className="uplifters-site-builder-blocks-product-facts__part" style={{ flexDirection: layout === 'label-above' ? 'column' : 'row' }}>
					<span
						className="uplifters-site-builder-blocks-product-facts__label"
						style={{ color: labelColor, fontSize: `${labelFontSize}px`, fontWeight: labelFontWeight, opacity: mutedLabels ? 0.65 : 1 }}
					>
						{row.label.trim() || defaultLabel(row.key, source[row.key].length)}
					</span>
					<span className="uplifters-site-builder-blocks-product-facts__value" style={{ color: valueColor, fontSize: `${valueFontSize}px`, fontWeight: valueFontWeight }}>
						{source[row.key].map((item, i) => (
							<Fragment key={`${item.text}-${i}`}>
								{i > 0 && ', '}
								{linkTerms && item.url ? <span style={{ color: linkColor }}>{item.text}</span> : item.text}
							</Fragment>
						))}
					</span>
				</div>
			</Fragment>
		));
	};

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Parts', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'parts'}
					onToggle={() => toggleSettingsPanel('parts')}
				>
					<p style={{ marginTop: 0, color: '#6b7280' }}>
						{__('Show, hide, rename and reorder the parts. A part with nothing in it for a product prints nothing, not even its label.', 'uplifters-site-builder-blocks')}
					</p>

					{rows.map((row, index) => (
						<div key={row.key} className="uplifters-site-builder-blocks-product-facts__setting-row">
							<div className="uplifters-site-builder-blocks-product-facts__setting-head">
								<ToggleControl
									label={defaultLabel(row.key, 2)}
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
									disabled={index === rows.length - 1}
									onClick={() => moveRow(index, 1)}
								/>
							</div>

							{row.show && (
								<TextControl
									label={__('Label', 'uplifters-site-builder-blocks')}
									hideLabelFromVision
									value={row.label}
									placeholder={defaultLabel(row.key, 1)}
									onChange={(value) => updateRow(index, { label: value })}
								/>
							)}
						</div>
					))}

					<ToggleControl
						label={__('Link Terms', 'uplifters-site-builder-blocks')}
						help={__('Categories, tags and brands link to their archives.', 'uplifters-site-builder-blocks')}
						checked={linkTerms}
						onChange={(value) => setAttributes({ linkTerms: value })}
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
							{ label: __('Inline', 'uplifters-site-builder-blocks'), value: 'inline' },
							{ label: __('Stacked', 'uplifters-site-builder-blocks'), value: 'stacked' },
							{ label: __('Label Above Value', 'uplifters-site-builder-blocks'), value: 'label-above' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'layout', device, value)}
					/>

					{rangeControl(__('Gap (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 16, 0, 48)}
				</PanelBody>

				<PanelBody
					title={__('Separator', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'separator'}
					onToggle={() => toggleStylesPanel('separator')}
				>
					<SelectControl
						label={__('Separator', 'uplifters-site-builder-blocks')}
						help={__('Between the parts while they sit in a row (Inline).', 'uplifters-site-builder-blocks')}
						value={separator}
						options={[
							{ label: '·', value: '·' },
							{ label: '|', value: '|' },
							{ label: '/', value: '/' },
							{ label: __('None', 'uplifters-site-builder-blocks'), value: 'none' },
						]}
						onChange={(value) => setAttributes({ separator: value })}
					/>

					{colorControl(__('Color', 'uplifters-site-builder-blocks'), 'separatorColor', separatorColor, '#d1d5db')}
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
						attributeName="labelFontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>

					{rangeControl(__('Label Size (px)', 'uplifters-site-builder-blocks'), 'labelFontSize', labelFontSize, 14, 10, 28)}
					{weightControl(__('Label Weight', 'uplifters-site-builder-blocks'), 'labelFontWeight', labelFontWeight)}
					{rangeControl(__('Value Size (px)', 'uplifters-site-builder-blocks'), 'valueFontSize', valueFontSize, 14, 10, 28)}
					{weightControl(__('Value Weight', 'uplifters-site-builder-blocks'), 'valueFontWeight', valueFontWeight)}
				</PanelBody>

				<PanelBody
					title={__('Colors', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'colors'}
					onToggle={() => toggleStylesPanel('colors')}
				>
					<ToggleControl
						label={__('Muted Labels', 'uplifters-site-builder-blocks')}
						checked={mutedLabels}
						onChange={(value) => setAttributes({ mutedLabels: value })}
					/>

					{colorControl(__('Label', 'uplifters-site-builder-blocks'), 'labelColor', labelColor, '#111827')}
					{colorControl(__('Value', 'uplifters-site-builder-blocks'), 'valueColor', valueColor, '#4b5563')}
					{colorControl(__('Links', 'uplifters-site-builder-blocks'), 'linkColor', linkColor, '#111827')}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>{renderPreview()}</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="product-facts" /> : <Editor {...props} />;
}
