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
	RawHTML,
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import { fetchShippingReturns } from '../../api-requests';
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

// Same Bootstrap Icons render.php draws for each line.
const ICONS = {
	delivery: ['M0 3.5A1.5 1.5 0 0 1 1.5 2h9A1.5 1.5 0 0 1 12 3.5V5h1.02a1.5 1.5 0 0 1 1.17.563l1.481 1.85a1.5 1.5 0 0 1 .329.938V10.5a1.5 1.5 0 0 1-1.5 1.5H14a2 2 0 1 1-4 0H5a2 2 0 1 1-3.998-.085A1.5 1.5 0 0 1 0 10.5zm1.294 7.456A2 2 0 0 1 4.732 11h5.536a2 2 0 0 1 .732-.732V3.5a.5.5 0 0 0-.5-.5h-9a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .294.456M12 10a2 2 0 0 1 1.732 1h.768a.5.5 0 0 0 .5-.5V8.35a.5.5 0 0 0-.11-.312l-1.48-1.85A.5.5 0 0 0 13.02 6H12zm-9 1a1 1 0 1 0 0 2 1 1 0 0 0 0-2m9 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2'],
	shipping: ['M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4', 'M0 4a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1zm3 0a2 2 0 0 1-2 2v4a2 2 0 0 1 2 2h10a2 2 0 0 1 2-2V6a2 2 0 0 1-2-2z'],
	returns: ['M8 3a5 5 0 1 1-4.546 2.914.5.5 0 0 0-.908-.417A6 6 0 1 0 8 2z', 'M8 4.466V.534a.25.25 0 0 0-.41-.192L5.23 2.308a.25.25 0 0 0 0 .384l2.36 1.966A.25.25 0 0 0 8 4.466'],
};

// The lines to show, in the order they appear.
const LINE_TOGGLES = [
	{ attribute: 'showDelivery', label: __('Delivery Time', 'uplifters-site-builder-blocks') },
	{ attribute: 'showShipping', label: __('Shipping Cost', 'uplifters-site-builder-blocks') },
	{ attribute: 'showReturns', label: __('Returns', 'uplifters-site-builder-blocks') },
	{ attribute: 'showPolicyLink', label: __('Return Policy Link', 'uplifters-site-builder-blocks') },
];

function Editor({ attributes, setAttributes, context }) {
	const device = useGlobalResponsiveDevice();

	const {
		showDelivery = true,
		showShipping = true,
		showReturns = true,
		showPolicyLink = true,
		layout = 'list',
		iconStyle = 'circle',
		showDivider = true,
	} = attributes;

	const productId = Number(context?.postId) || 0;
	const isProductContext =
		productId > 0 && (!context?.postType || context.postType === 'product');

	const iconColor = getResponsiveValue(attributes, 'iconColor', device, '#111827');
	const fontFamily = getResponsiveValue(attributes, 'fontFamily', device, 'inherit');
	const fontSize = Number(getResponsiveValue(attributes, 'fontSize', device, 14)) || 14;
	const labelFontWeight = String(getResponsiveValue(attributes, 'labelFontWeight', device, '600'));
	const labelColor = getResponsiveValue(attributes, 'labelColor', device, '#111827');
	const textColor = getResponsiveValue(attributes, 'textColor', device, '#4b5563');
	const dividerColor = getResponsiveValue(attributes, 'dividerColor', device, '#e5e7eb');
	const bgColor = getResponsiveValue(attributes, 'bgColor', device, '#f9fafb');

	const isAccordion = layout === 'accordion';
	const show = { delivery: showDelivery, shipping: showShipping, returns: showReturns };

	const [info, setInfo] = useState(null);
	const [loading, setLoading] = useState(true);
	const [openLines, setOpenLines] = useState([]);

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

	// Without a product (the Single Product template) the store's own texts.
	useEffect(() => {
		let alive = true;

		setLoading(true);

		fetchShippingReturns({ productId: isProductContext ? productId : 0 })
			.then((data) => {
				if (alive) {
					setInfo(data);
				}
			})
			.catch(() => {
				if (alive) {
					setInfo(null);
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
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
			{ name: __('Green 600', 'uplifters-site-builder-blocks'), color: '#16a34a' },
		],
		[]
	);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-shipping-returns',
			'uplifters-site-builder-blocks-shipping-returns--editor',
			`uplifters-site-builder-blocks-shipping-returns--device-${device}`,
			`is-layout-${isAccordion ? 'accordion' : 'list'}`,
			`is-icon-${iconStyle}`,
		].join(' '),
		style: {
			backgroundColor: bgColor,
			color: textColor,
			fontSize: `${fontSize}px`,
			fontFamily: getFontFamilyCss(fontFamily),
		},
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

	const policyUrl = showPolicyLink && info ? info.policyUrl : '';

	// As in render.php: a line shows when it is on and has text; the returns
	// line also for the policy link alone.
	const lines = info
		? [
			{ key: 'delivery', label: __('Delivery', 'uplifters-site-builder-blocks'), text: show.delivery ? info.delivery : '' },
			{ key: 'shipping', label: __('Shipping', 'uplifters-site-builder-blocks'), text: show.shipping ? info.shipping : '' },
			{ key: 'returns', label: __('Returns', 'uplifters-site-builder-blocks'), text: show.returns ? info.returns : '' },
		].filter((line) => line.text.trim() || (line.key === 'returns' && policyUrl))
		: [];

	const settingsLink = info?.settingsUrl ? (
		<a href={ info.settingsUrl } target="_blank" rel="noreferrer">
			{ __(
				'Uplifters Builder → Apps → Site & Store Builder → Shipping & Returns',
				'uplifters-site-builder-blocks'
			) }
		</a>
	) : null;

	const icon = (key) =>
		iconStyle === 'none' ? null : (
			<span className="uplifters-site-builder-blocks-shipping-returns__icon" style={{ color: iconColor }} aria-hidden="true">
				<svg viewBox="0 0 16 16" focusable="false">
					{ICONS[key].map((d) => (
						<path key={d} d={d} />
					))}
				</svg>
			</span>
		);

	const details = (line) => (
		<>
			{line.text.trim() && (
				<div className="uplifters-site-builder-blocks-shipping-returns__text">
					<RawHTML>{line.text}</RawHTML>
				</div>
			)}
			{line.key === 'returns' && policyUrl && (
				<a
					className="uplifters-site-builder-blocks-shipping-returns__policy"
					href={policyUrl}
					onClick={(event) => event.preventDefault()}
				>
					{__('Read our return policy', 'uplifters-site-builder-blocks')}
				</a>
			)}
		</>
	);

	const label = (line) => (
		<strong className="uplifters-site-builder-blocks-shipping-returns__label" style={{ color: labelColor, fontWeight: labelFontWeight }}>
			{line.label}
		</strong>
	);

	const renderPreview = () => {
		if (loading) {
			return <p className="uplifters-site-builder-blocks-shipping-returns__message">{__('Loading…', 'uplifters-site-builder-blocks')}</p>;
		}

		if (!info) {
			return <p className="uplifters-site-builder-blocks-shipping-returns__message">{__('The texts could not be loaded. On the site the block shows them as usual.', 'uplifters-site-builder-blocks')}</p>;
		}

		if (lines.length === 0) {
			return (
				<p className="uplifters-site-builder-blocks-shipping-returns__message">
					{info.isVirtual
						? __('A virtual product ships nothing, and no returns text is set, so the block shows nothing for it on the site.', 'uplifters-site-builder-blocks')
						: __('Nothing to show yet, so the block shows nothing on the site. Write the texts once for the store in', 'uplifters-site-builder-blocks')}{' '}
					{!info.isVirtual && settingsLink}
				</p>
			);
		}

		return (
			<ul className="uplifters-site-builder-blocks-shipping-returns__list">
				{lines.map((line, index) => {
					const isOpen = openLines.includes(line.key);

					return (
						<li
							key={line.key}
							className={`uplifters-site-builder-blocks-shipping-returns__item is-${line.key}${isOpen ? ' is-open' : ''}`}
							style={showDivider && index > 0 ? { borderTop: `1px solid ${dividerColor}` } : undefined}
						>
							{isAccordion ? (
								<>
									<button
										type="button"
										className="uplifters-site-builder-blocks-shipping-returns__head"
										aria-expanded={isOpen}
										onClick={() =>
											setOpenLines((open) =>
												open.includes(line.key) ? open.filter((key) => key !== line.key) : [...open, line.key]
											)
										}
									>
										{icon(line.key)}
										<span className="uplifters-site-builder-blocks-shipping-returns__body">{label(line)}</span>
									</button>
									{isOpen && <div className="uplifters-site-builder-blocks-shipping-returns__panel">{details(line)}</div>}
								</>
							) : (
								<div className="uplifters-site-builder-blocks-shipping-returns__head">
									{icon(line.key)}
									<div className="uplifters-site-builder-blocks-shipping-returns__body">
										{label(line)}
										{details(line)}
									</div>
								</div>
							)}
						</li>
					);
				})}
			</ul>
		);
	};

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Lines', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'lines'}
					onToggle={() => toggleSettingsPanel('lines')}
				>
					<p style={{ marginTop: 0, color: '#6b7280' }}>
						{__('The texts are written once for the store, and changed per product on its Shipping tab. A line without text is left out.', 'uplifters-site-builder-blocks')}{' '}
						{settingsLink}
					</p>

					{LINE_TOGGLES.map((toggle) => (
						<ToggleControl
							key={toggle.attribute}
							label={toggle.label}
							checked={attributes[toggle.attribute] !== false}
							onChange={(value) => setAttributes({ [toggle.attribute]: Boolean(value) })}
						/>
					))}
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
						value={isAccordion ? 'accordion' : 'list'}
						options={[
							{ label: __('List', 'uplifters-site-builder-blocks'), value: 'list' },
							{ label: __('Accordion', 'uplifters-site-builder-blocks'), value: 'accordion' },
						]}
						help={isAccordion ? __('Each line opens on its label.', 'uplifters-site-builder-blocks') : ''}
						onChange={(value) => setAttributes({ layout: value })}
					/>
				</PanelBody>

				<PanelBody
					title={__('Icon', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'icon'}
					onToggle={() => toggleStylesPanel('icon')}
				>
					<SelectControl
						label={__('Icon Style', 'uplifters-site-builder-blocks')}
						value={iconStyle}
						options={[
							{ label: __('In a circle', 'uplifters-site-builder-blocks'), value: 'circle' },
							{ label: __('Plain', 'uplifters-site-builder-blocks'), value: 'plain' },
							{ label: __('No icons', 'uplifters-site-builder-blocks'), value: 'none' },
						]}
						onChange={(value) => setAttributes({ iconStyle: value })}
					/>

					{iconStyle !== 'none' && colorControl(__('Icon Color', 'uplifters-site-builder-blocks'), 'iconColor', iconColor, '#111827')}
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

					<RangeControl
						label={__('Text Size (px)', 'uplifters-site-builder-blocks')}
						value={fontSize}
						onChange={(next) =>
							setResponsiveValue(attributes, setAttributes, 'fontSize', device, Number(next) || 14)
						}
						min={10}
						max={24}
						step={1}
					/>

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
						onChange={(value) =>
							setResponsiveValue(attributes, setAttributes, 'labelFontWeight', device, value)
						}
					/>

					{colorControl(__('Label Color', 'uplifters-site-builder-blocks'), 'labelColor', labelColor, '#111827')}
					{colorControl(__('Text Color', 'uplifters-site-builder-blocks'), 'textColor', textColor, '#4b5563')}
				</PanelBody>

				<PanelBody
					title={__('Divider', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'divider'}
					onToggle={() => toggleStylesPanel('divider')}
				>
					<ToggleControl
						label={__('Line Between Lines', 'uplifters-site-builder-blocks')}
						checked={Boolean(showDivider)}
						onChange={(value) => setAttributes({ showDivider: Boolean(value) })}
					/>

					{showDivider && colorControl(__('Divider Color', 'uplifters-site-builder-blocks'), 'dividerColor', dividerColor, '#e5e7eb')}
				</PanelBody>

				<PanelBody
					title={__('Background', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'background'}
					onToggle={() => toggleStylesPanel('background')}
				>
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'bgColor', bgColor, '#f9fafb')}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>{renderPreview()}</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="shipping-returns" /> : <Editor {...props} />;
}
