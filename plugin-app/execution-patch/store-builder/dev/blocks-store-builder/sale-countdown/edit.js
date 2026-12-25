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
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { __, _n, sprintf } from '@wordpress/i18n';
import {
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import { fetchSaleCountdown } from '../../api-requests';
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

// Where no product is in context (the Single Product template), or for a
// product without a scheduled end: a sale two days and a bit away.
const SAMPLE_LEFT = 2 * 86400 + 4 * 3600 + 15 * 60 + 30;

const pad = (value) => String(value).padStart(2, '0');

/**
 * The two largest units left, as render.php and view.js write them.
 *
 * @param {number} left Seconds left.
 * @return {string} E.g. "2 days 4 hours".
 */
const textOf = (left) => {
	const parts = [
		/* translators: %d: number of days. */
		[Math.floor(left / 86400), (n) => sprintf(_n('%d day', '%d days', n, 'uplifters-site-builder-blocks'), n)],
		/* translators: %d: number of hours. */
		[Math.floor((left % 86400) / 3600), (n) => sprintf(_n('%d hour', '%d hours', n, 'uplifters-site-builder-blocks'), n)],
		/* translators: %d: number of minutes. */
		[Math.floor((left % 3600) / 60), (n) => sprintf(_n('%d minute', '%d minutes', n, 'uplifters-site-builder-blocks'), n)],
		/* translators: %d: number of seconds. */
		[left % 60, (n) => sprintf(_n('%d second', '%d seconds', n, 'uplifters-site-builder-blocks'), n)],
	];
	const first = Math.max(0, Math.min(parts.findIndex(([value]) => value > 0), 3));

	return parts.slice(first, first + 2).map(([value, word]) => word(value)).join(' ');
};

function Editor({ attributes, setAttributes, context }) {
	const device = useGlobalResponsiveDevice();

	const {
		format = 'boxes',
		label = '',
		hideBeyondDays = 0,
	} = attributes;

	const productId = Number(context?.postId) || 0;
	const isProductContext =
		productId > 0 && (!context?.postType || context.postType === 'product');

	const boxBgColor = getResponsiveValue(attributes, 'boxBgColor', device, '#fef2f2');
	const boxRadius = Number(getResponsiveValue(attributes, 'boxRadius', device, 8));
	const numberFontFamily = getResponsiveValue(attributes, 'numberFontFamily', device, 'inherit');
	const numberFontSize = Number(getResponsiveValue(attributes, 'numberFontSize', device, 22)) || 22;
	const numberFontWeight = String(getResponsiveValue(attributes, 'numberFontWeight', device, '700'));
	const labelFontSize = Number(getResponsiveValue(attributes, 'labelFontSize', device, 14)) || 14;
	const unitFontSize = Number(getResponsiveValue(attributes, 'unitFontSize', device, 11)) || 11;
	const labelColor = getResponsiveValue(attributes, 'labelColor', device, '#dc2626');
	const numberColor = getResponsiveValue(attributes, 'numberColor', device, '#111827');
	const unitColor = getResponsiveValue(attributes, 'unitColor', device, '#6b7280');

	const [sale, setSale] = useState(null);
	const [loading, setLoading] = useState(isProductContext);
	const [now, setNow] = useState(() => Date.now() / 1000);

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
			setSale(null);
			setLoading(false);

			return undefined;
		}

		setLoading(true);

		fetchSaleCountdown({ productId })
			.then((data) => {
				if (alive) {
					setSale(data);
				}
			})
			.catch(() => {
				if (alive) {
					setSale(null);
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

	// The preview ticks too, while the product has a real end.
	useEffect(() => {
		if (!sale?.end) {
			return undefined;
		}

		const timer = window.setInterval(() => setNow(Date.now() / 1000), 1000);

		return () => window.clearInterval(timer);
	}, [sale?.end]);

	const palette = useMemo(
		() => [
			{ name: __('Red 600', 'uplifters-site-builder-blocks'), color: '#dc2626' },
			{ name: __('Red 50', 'uplifters-site-builder-blocks'), color: '#fef2f2' },
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 500', 'uplifters-site-builder-blocks'), color: '#6b7280' },
			{ name: __('Gray 100', 'uplifters-site-builder-blocks'), color: '#f3f4f6' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Amber 500', 'uplifters-site-builder-blocks'), color: '#f59e0b' },
		],
		[]
	);

	const colorControl = (labelText, attributeName, value, fallback) => (
		<BaseControl>
			<BaseControl.VisualLabel>{labelText}</BaseControl.VisualLabel>
			<ColorPalette
				aria-label={labelText}
				colors={palette}
				value={value}
				onChange={(next) =>
					setResponsiveValue(attributes, setAttributes, attributeName, device, next || fallback)
				}
				enableAlpha
			/>
		</BaseControl>
	);

	const rangeControl = (labelText, attributeName, value, fallback, min, max) => (
		<RangeControl
			label={labelText}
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

	const hasRealEnd = isProductContext && Boolean(sale?.end);
	const left = hasRealEnd ? Math.max(0, Math.floor(sale.end - now)) : SAMPLE_LEFT;
	const labelText = label.trim() || __('Sale ends in', 'uplifters-site-builder-blocks');

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-sale-countdown',
			'uplifters-site-builder-blocks-sale-countdown--editor',
			`uplifters-site-builder-blocks-sale-countdown--device-${device}`,
			`is-format-${format}`,
		].join(' '),
	});

	const numberStyle = {
		color: numberColor,
		fontFamily: getFontFamilyCss(numberFontFamily),
		fontWeight: numberFontWeight,
	};

	const units = [
		{ key: 'days', value: String(Math.floor(left / 86400)), name: __('Days', 'uplifters-site-builder-blocks') },
		{ key: 'hours', value: pad(Math.floor((left % 86400) / 3600)), name: __('Hours', 'uplifters-site-builder-blocks') },
		{ key: 'minutes', value: pad(Math.floor((left % 3600) / 60)), name: __('Minutes', 'uplifters-site-builder-blocks') },
		{ key: 'seconds', value: pad(left % 60), name: __('Seconds', 'uplifters-site-builder-blocks') },
	];

	const renderPreview = () => {
		if (loading) {
			return <p className="uplifters-site-builder-blocks-sale-countdown__note">{__('Loading product…', 'uplifters-site-builder-blocks')}</p>;
		}

		return (
			<>
				{format === 'text' ? (
					<p className="uplifters-site-builder-blocks-sale-countdown__text" style={{ ...numberStyle, fontSize: `${labelFontSize}px` }}>
						<span className="uplifters-site-builder-blocks-sale-countdown__label" style={{ color: labelColor }}>{labelText}</span>{' '}
						<span>{textOf(left)}</span>
					</p>
				) : (
					<>
						<p className="uplifters-site-builder-blocks-sale-countdown__label" style={{ color: labelColor, fontSize: `${labelFontSize}px` }}>{labelText}</p>
						<ul className="uplifters-site-builder-blocks-sale-countdown__units">
							{units.map((unit) => (
								<li key={unit.key} className="uplifters-site-builder-blocks-sale-countdown__unit" style={{ backgroundColor: boxBgColor, borderRadius: `${boxRadius}px` }}>
									<span className="uplifters-site-builder-blocks-sale-countdown__number" style={{ ...numberStyle, fontSize: `${numberFontSize}px` }}>{unit.value}</span>
									<span className="uplifters-site-builder-blocks-sale-countdown__name" style={{ color: unitColor, fontSize: `${unitFontSize}px` }}>{unit.name}</span>
								</li>
							))}
						</ul>
					</>
				)}

				{!hasRealEnd && (
					<p className="uplifters-site-builder-blocks-sale-countdown__note">
						{isProductContext
							? __('This product has no scheduled sale end (Sale price dates → To), so the countdown is hidden for it on the site. Shown here as an example.', 'uplifters-site-builder-blocks')
							: __('Example countdown. On the site it counts down to each product\'s scheduled sale end.', 'uplifters-site-builder-blocks')}
					</p>
				)}
			</>
		);
	};

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Countdown', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'countdown'}
					onToggle={() => toggleSettingsPanel('countdown')}
				>
					<p style={{ marginTop: 0, color: '#6b7280' }}>
						{__('Counts down to the product\'s scheduled sale end and hides at zero. A variable product follows the variation the shopper picks.', 'uplifters-site-builder-blocks')}
					</p>

					<SelectControl
						label={__('Format', 'uplifters-site-builder-blocks')}
						value={format}
						options={[
							{ label: __('Boxes (DD:HH:MM:SS)', 'uplifters-site-builder-blocks'), value: 'boxes' },
							{ label: __('Text ("Ends in 2 days")', 'uplifters-site-builder-blocks'), value: 'text' },
						]}
						onChange={(value) => setAttributes({ format: value })}
					/>

					<TextControl
						label={__('Label', 'uplifters-site-builder-blocks')}
						value={label}
						placeholder={__('Sale ends in', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ label: value })}
					/>

					<RangeControl
						label={__('Hide When More Than (days) Away', 'uplifters-site-builder-blocks')}
						help={__('0 always shows it.', 'uplifters-site-builder-blocks')}
						value={Number(hideBeyondDays) || 0}
						onChange={(value) => setAttributes({ hideBeyondDays: Number(value) || 0 })}
						min={0}
						max={60}
						step={1}
					/>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Boxes', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'boxes'}
					onToggle={() => toggleStylesPanel('boxes')}
				>
					{colorControl(__('Box Background', 'uplifters-site-builder-blocks'), 'boxBgColor', boxBgColor, '#fef2f2')}
					{rangeControl(__('Box Radius (px)', 'uplifters-site-builder-blocks'), 'boxRadius', boxRadius, 8, 0, 40)}
				</PanelBody>

				<PanelBody
					title={__('Typography', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'typography'}
					onToggle={() => toggleStylesPanel('typography')}
				>
					<ResponsiveFontFamilyControl
						label={__('Number Font Family', 'uplifters-site-builder-blocks')}
						device={device}
						attributes={attributes}
						setAttributes={setAttributes}
						attributeName="numberFontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>

					{rangeControl(__('Number Size (px)', 'uplifters-site-builder-blocks'), 'numberFontSize', numberFontSize, 22, 10, 64)}

					<SelectControl
						label={__('Number Weight', 'uplifters-site-builder-blocks')}
						value={numberFontWeight}
						options={[
							{ label: __('Regular', 'uplifters-site-builder-blocks'), value: '400' },
							{ label: __('Medium', 'uplifters-site-builder-blocks'), value: '500' },
							{ label: __('Semi Bold', 'uplifters-site-builder-blocks'), value: '600' },
							{ label: __('Bold', 'uplifters-site-builder-blocks'), value: '700' },
							{ label: __('Extra Bold', 'uplifters-site-builder-blocks'), value: '800' },
						]}
						onChange={(value) =>
							setResponsiveValue(attributes, setAttributes, 'numberFontWeight', device, value)
						}
					/>

					{rangeControl(__('Label Size (px)', 'uplifters-site-builder-blocks'), 'labelFontSize', labelFontSize, 14, 10, 32)}
					{format !== 'text' && rangeControl(__('Unit Size (px)', 'uplifters-site-builder-blocks'), 'unitFontSize', unitFontSize, 11, 8, 20)}
				</PanelBody>

				<PanelBody
					title={__('Colors', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'colors'}
					onToggle={() => toggleStylesPanel('colors')}
				>
					{colorControl(__('Label', 'uplifters-site-builder-blocks'), 'labelColor', labelColor, '#dc2626')}
					{colorControl(__('Numbers', 'uplifters-site-builder-blocks'), 'numberColor', numberColor, '#111827')}
					{format !== 'text' && colorControl(__('Units', 'uplifters-site-builder-blocks'), 'unitColor', unitColor, '#6b7280')}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>{renderPreview()}</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="sale-countdown" /> : <Editor {...props} />;
}
