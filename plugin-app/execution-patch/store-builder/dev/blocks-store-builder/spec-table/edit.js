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
	ToggleControl,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { __ } from '@wordpress/i18n';
import {
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import { fetchSpecTable } from '../../api-requests';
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

// What the preview shows where no product is in context.
const SAMPLE = [
	{ key: 'weight', label: __('Weight', 'uplifters-site-builder-blocks'), value: '1.2 kg' },
	{ key: 'dimensions', label: __('Dimensions', 'uplifters-site-builder-blocks'), value: '40 × 30 × 12 cm' },
	{ key: 'attribute_pa_material', label: __('Material', 'uplifters-site-builder-blocks'), value: __('Organic cotton', 'uplifters-site-builder-blocks') },
	{ key: 'attribute_pa_color', label: __('Color', 'uplifters-site-builder-blocks'), value: __('Navy, Sand, Olive', 'uplifters-site-builder-blocks') },
];

function Editor({ attributes, setAttributes, context }) {
	const device = useGlobalResponsiveDevice();

	const {
		showWeight = true,
		showDimensions = true,
		layout = 'striped',
	} = attributes;

	const productId = Number(context?.postId) || 0;
	const isProductContext =
		productId > 0 && (!context?.postType || context.postType === 'product');

	const stripeColor = getResponsiveValue(attributes, 'stripeColor', device, '#f9fafb');
	const borderColor = getResponsiveValue(attributes, 'borderColor', device, '#e5e7eb');
	const labelWidth = Number(getResponsiveValue(attributes, 'labelWidth', device, 35)) || 35;
	const fontFamily = getResponsiveValue(attributes, 'fontFamily', device, 'inherit');
	const fontSize = Number(getResponsiveValue(attributes, 'fontSize', device, 15)) || 15;
	const labelFontWeight = String(getResponsiveValue(attributes, 'labelFontWeight', device, '600'));
	const labelColor = getResponsiveValue(attributes, 'labelColor', device, '#111827');
	const valueColor = getResponsiveValue(attributes, 'valueColor', device, '#4b5563');
	const cellPaddingY = Number(getResponsiveValue(attributes, 'cellPaddingY', device, 12));
	const cellPaddingX = Number(getResponsiveValue(attributes, 'cellPaddingX', device, 16));

	const [rows, setRows] = useState([]);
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
			setRows([]);
			setLoading(false);

			return undefined;
		}

		setLoading(true);

		fetchSpecTable({ productId })
			.then((data) => {
				if (alive) {
					setRows(data);
				}
			})
			.catch(() => {
				if (alive) {
					setRows([]);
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

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 600', 'uplifters-site-builder-blocks'), color: '#4b5563' },
			{ name: __('Gray 200', 'uplifters-site-builder-blocks'), color: '#e5e7eb' },
			{ name: __('Gray 50', 'uplifters-site-builder-blocks'), color: '#f9fafb' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Blue 50', 'uplifters-site-builder-blocks'), color: '#eff6ff' },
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

	const shown = (isProductContext ? rows : SAMPLE).filter(
		(row) => (showWeight || row.key !== 'weight') && (showDimensions || row.key !== 'dimensions')
	);
	const isTable = layout === 'striped' || layout === 'bordered';
	const padding = `${cellPaddingY}px ${cellPaddingX}px`;

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-spec-table',
			'uplifters-site-builder-blocks-spec-table--editor',
			`uplifters-site-builder-blocks-spec-table--device-${device}`,
			`is-layout-${layout}`,
		].join(' '),
		style: {
			fontFamily: getFontFamilyCss(fontFamily),
			fontSize: `${fontSize}px`,
		},
	});

	const labelStyle = (index) => ({
		color: labelColor,
		fontWeight: labelFontWeight,
		width: isTable ? `${labelWidth}%` : undefined,
		flex: layout === 'list' ? `0 0 ${labelWidth}%` : undefined,
		padding: isTable ? padding : undefined,
		border: layout === 'bordered' ? `1px solid ${borderColor}` : undefined,
		backgroundColor: (layout === 'striped' && index % 2 === 0) || layout === 'bordered' ? stripeColor : undefined,
	});

	const valueStyle = (index) => ({
		color: valueColor,
		padding: isTable ? padding : undefined,
		border: layout === 'bordered' ? `1px solid ${borderColor}` : undefined,
		backgroundColor: layout === 'striped' && index % 2 === 0 ? stripeColor : undefined,
	});

	const rowStyle = () => {
		if (layout === 'striped') {
			return { borderBottom: `1px solid ${borderColor}` };
		}

		if (layout === 'cards') {
			return { padding, border: `1px solid ${borderColor}`, backgroundColor: stripeColor };
		}

		if (layout === 'list') {
			return { padding: `${cellPaddingY}px 0`, borderBottom: `1px solid ${borderColor}` };
		}

		return undefined;
	};

	const renderPreview = () => {
		if (loading) {
			return <p className="uplifters-site-builder-blocks-spec-table__note">{__('Loading product…', 'uplifters-site-builder-blocks')}</p>;
		}

		if (!shown.length) {
			return (
				<p className="uplifters-site-builder-blocks-spec-table__note">
					{__('This product has no weight, dimensions or visible attributes. On the site the block prints nothing for it.', 'uplifters-site-builder-blocks')}
				</p>
			);
		}

		if (isTable) {
			return (
				<table {...blockProps}>
					<tbody>
						{shown.map((row, index) => (
							<tr key={row.key} className="uplifters-site-builder-blocks-spec-table__row" style={rowStyle()}>
								<th className="uplifters-site-builder-blocks-spec-table__label" scope="row" style={labelStyle(index)}>{row.label}</th>
								<td className="uplifters-site-builder-blocks-spec-table__value" style={valueStyle(index)} dangerouslySetInnerHTML={{ __html: row.value }} />
							</tr>
						))}
					</tbody>
				</table>
			);
		}

		return (
			<dl {...blockProps}>
				{shown.map((row, index) => (
					<div key={row.key} className="uplifters-site-builder-blocks-spec-table__row" style={rowStyle()}>
						<dt className="uplifters-site-builder-blocks-spec-table__label" style={labelStyle(index)}>{row.label}</dt>
						<dd className="uplifters-site-builder-blocks-spec-table__value" style={valueStyle(index)} dangerouslySetInnerHTML={{ __html: row.value }} />
					</div>
				))}
			</dl>
		);
	};

	const preview = renderPreview();

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Rows', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'rows'}
					onToggle={() => toggleSettingsPanel('rows')}
				>
					<p style={{ marginTop: 0, color: '#6b7280' }}>
						{__('The product\'s visible attributes, after its weight and dimensions in the store\'s units. Rows with no value are left out.', 'uplifters-site-builder-blocks')}
					</p>

					<ToggleControl
						label={__('Show Weight', 'uplifters-site-builder-blocks')}
						checked={showWeight}
						onChange={(value) => setAttributes({ showWeight: value })}
					/>

					<ToggleControl
						label={__('Show Dimensions', 'uplifters-site-builder-blocks')}
						checked={showDimensions}
						onChange={(value) => setAttributes({ showDimensions: value })}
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
							{ label: __('Striped Table', 'uplifters-site-builder-blocks'), value: 'striped' },
							{ label: __('Bordered Table', 'uplifters-site-builder-blocks'), value: 'bordered' },
							{ label: __('Two-column Cards', 'uplifters-site-builder-blocks'), value: 'cards' },
							{ label: __('Plain List', 'uplifters-site-builder-blocks'), value: 'list' },
						]}
						onChange={(value) => setAttributes({ layout: value })}
					/>

					{rangeControl(__('Label Width (%)', 'uplifters-site-builder-blocks'), 'labelWidth', labelWidth, 35, 10, 100)}
					<p style={{ marginTop: 0, color: '#6b7280' }}>
						{__('On phones the label always sits above its value.', 'uplifters-site-builder-blocks')}
					</p>
				</PanelBody>

				<PanelBody
					title={__('Stripes and Borders', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'colors'}
					onToggle={() => toggleStylesPanel('colors')}
				>
					{colorControl(layout === 'cards' ? __('Card Background', 'uplifters-site-builder-blocks') : __('Stripe', 'uplifters-site-builder-blocks'), 'stripeColor', stripeColor, '#f9fafb')}
					{colorControl(__('Border', 'uplifters-site-builder-blocks'), 'borderColor', borderColor, '#e5e7eb')}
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

					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'fontSize', fontSize, 15, 10, 28)}

					<SelectControl
						label={__('Label Weight', 'uplifters-site-builder-blocks')}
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

					{colorControl(__('Label Color', 'uplifters-site-builder-blocks'), 'labelColor', labelColor, '#111827')}
					{colorControl(__('Value Color', 'uplifters-site-builder-blocks'), 'valueColor', valueColor, '#4b5563')}
				</PanelBody>

				<PanelBody
					title={__('Spacing', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'spacing'}
					onToggle={() => toggleStylesPanel('spacing')}
				>
					{rangeControl(__('Vertical (px)', 'uplifters-site-builder-blocks'), 'cellPaddingY', cellPaddingY, 12, 0, 40)}
					{rangeControl(__('Horizontal (px)', 'uplifters-site-builder-blocks'), 'cellPaddingX', cellPaddingX, 16, 0, 40)}
				</PanelBody>
			</InspectorControls>

			{loading || !shown.length ? <div {...blockProps}>{preview}</div> : preview}
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="spec-table" /> : <Editor {...props} />;
}
