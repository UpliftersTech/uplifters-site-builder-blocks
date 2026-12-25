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
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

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

const JUSTIFY = {
	left: 'flex-start',
	center: 'center',
	right: 'flex-end',
};

const RADIUS = { rounded: '8px', square: '0', pill: '999px' };

/**
 * The links paginate_links() draws for page 1 of total: 1, 2, …, last,
 * with mid pages on each side of the current one.
 *
 * @param {number} total   How many pages.
 * @param {number} midSize Pages shown on each side of the current one.
 */
function sampleLinks(total, midSize) {
	const items = [];
	let dots = false;

	for (let page = 1; page <= total; page++) {
		if (page === 1 || page === total || page <= 1 + midSize) {
			items.push(page);
			dots = false;
		} else if (!dots) {
			items.push('…');
			dots = true;
		}
	}

	return items;
}

function Editor({ attributes, setAttributes, context }) {
	const device = useGlobalResponsiveDevice();

	const {
		showPrevNext = true,
		shape = 'rounded',
	} = attributes;

	const midSize = Number(attributes.midSize ?? 1);
	const paging = context?.['uplifters-site-builder-blocks/pagination'];
	const total = Math.max(0, Number(paging?.total) || 0);

	const alignment = getResponsiveValue(attributes, 'alignment', device, 'center');
	const marginTop = Number(getResponsiveValue(attributes, 'marginTop', device, 32));
	const gap = Number(getResponsiveValue(attributes, 'gap', device, 6));
	const size = Number(getResponsiveValue(attributes, 'size', device, 38)) || 38;
	const textColor = getResponsiveValue(attributes, 'textColor', device, '#111827');
	const bgColor = getResponsiveValue(attributes, 'bgColor', device, '#ffffff');
	const borderColor = getResponsiveValue(attributes, 'borderColor', device, '#e5e7eb');
	const activeBgColor = getResponsiveValue(attributes, 'activeBgColor', device, '#111827');
	const activeTextColor = getResponsiveValue(attributes, 'activeTextColor', device, '#ffffff');
	const fontFamily = getResponsiveValue(attributes, 'fontFamily', device, 'inherit');
	const fontSize = Number(getResponsiveValue(attributes, 'fontSize', device, 14)) || 14;
	const fontWeight = String(getResponsiveValue(attributes, 'fontWeight', device, '600'));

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

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 500', 'uplifters-site-builder-blocks'), color: '#6b7280' },
			{ name: __('Gray 200', 'uplifters-site-builder-blocks'), color: '#e5e7eb' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-product-pagination',
			'uplifters-site-builder-blocks-product-pagination--editor',
			`uplifters-site-builder-blocks-product-pagination--device-${device}`,
		].join(' '),
		style: { marginTop: `${marginTop}px` },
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

	// With one page the site shows no links; a sample of five shows the style.
	const pages = total > 1 ? total : 5;
	const link = (active) => ({
		minWidth: `${size}px`,
		height: `${size}px`,
		borderRadius: RADIUS[shape] || '8px',
		borderColor: active ? activeBgColor : borderColor,
		backgroundColor: active ? activeBgColor : bgColor,
		color: active ? activeTextColor : textColor,
		fontFamily: getFontFamilyCss(fontFamily),
		fontSize: `${fontSize}px`,
		fontWeight,
	});

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Page Links', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'pageLinks'}
					onToggle={() => toggleSettingsPanel('pageLinks')}
				>
					<ToggleControl
						label={__('Show Previous and Next', 'uplifters-site-builder-blocks')}
						checked={Boolean(showPrevNext)}
						onChange={(value) => setAttributes({ showPrevNext: Boolean(value) })}
					/>

					<RangeControl
						label={__('Pages Shown Around the Current One', 'uplifters-site-builder-blocks')}
						value={midSize}
						onChange={(value) => setAttributes({ midSize: Math.max(0, Number(value) || 0) })}
						min={0}
						max={5}
						step={1}
					/>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Buttons', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'buttons'}
					onToggle={() => toggleStylesPanel('buttons')}
				>
					<SelectControl
						label={__('Alignment', 'uplifters-site-builder-blocks')}
						value={alignment}
						options={[
							{ label: __('Left', 'uplifters-site-builder-blocks'), value: 'left' },
							{ label: __('Center', 'uplifters-site-builder-blocks'), value: 'center' },
							{ label: __('Right', 'uplifters-site-builder-blocks'), value: 'right' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'alignment', device, value)}
					/>

					<SelectControl
						label={__('Shape', 'uplifters-site-builder-blocks')}
						value={shape}
						options={[
							{ label: __('Rounded', 'uplifters-site-builder-blocks'), value: 'rounded' },
							{ label: __('Square', 'uplifters-site-builder-blocks'), value: 'square' },
							{ label: __('Pill', 'uplifters-site-builder-blocks'), value: 'pill' },
						]}
						onChange={(value) => setAttributes({ shape: value })}
					/>

					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'size', size, 38, 24, 64)}
					{rangeControl(__('Gap (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 6, 0, 40)}
					{rangeControl(__('Space Above (px)', 'uplifters-site-builder-blocks'), 'marginTop', marginTop, 32, 0, 120)}
				</PanelBody>

				<PanelBody
					title={__('Colors', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'colors'}
					onToggle={() => toggleStylesPanel('colors')}
				>
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'textColor', textColor, '#111827')}
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'bgColor', bgColor, '#ffffff')}
					{colorControl(__('Border', 'uplifters-site-builder-blocks'), 'borderColor', borderColor, '#e5e7eb')}
					{colorControl(__('Current Page', 'uplifters-site-builder-blocks'), 'activeBgColor', activeBgColor, '#111827')}
					{colorControl(__('Current Page Text', 'uplifters-site-builder-blocks'), 'activeTextColor', activeTextColor, '#ffffff')}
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

					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'fontSize', fontSize, 14, 10, 30)}

					<SelectControl
						label={__('Weight', 'uplifters-site-builder-blocks')}
						value={fontWeight}
						options={[
							{ label: __('Regular', 'uplifters-site-builder-blocks'), value: '400' },
							{ label: __('Medium', 'uplifters-site-builder-blocks'), value: '500' },
							{ label: __('Semi Bold', 'uplifters-site-builder-blocks'), value: '600' },
							{ label: __('Bold', 'uplifters-site-builder-blocks'), value: '700' },
							{ label: __('Extra Bold', 'uplifters-site-builder-blocks'), value: '800' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'fontWeight', device, value)}
					/>
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				<ul className="uplifters-site-builder-blocks-product-pagination__pages" style={{ justifyContent: JUSTIFY[alignment], gap: `${gap}px` }} aria-hidden="true">
					{sampleLinks(pages, midSize).map((item, index) => (
						<li key={index}>
							<span className={`uplifters-site-builder-blocks-product-pagination__page${item === '…' ? ' is-dots' : ''}`} style={item === '…' ? { color: textColor } : link(item === 1)}>
								{item}
							</span>
						</li>
					))}
					{showPrevNext && (
						<li>
							<span className="uplifters-site-builder-blocks-product-pagination__page" style={link(false)}>
								{__('Next', 'uplifters-site-builder-blocks')}
							</span>
						</li>
					)}
				</ul>

				{total < 2 && (
					<p className="uplifters-site-builder-blocks-product-pagination__note">
						{__('One page of products now, so the site shows no page links. A sample shows the style.', 'uplifters-site-builder-blocks')}
					</p>
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="product-pagination" /> : <Editor {...props} />;
}
