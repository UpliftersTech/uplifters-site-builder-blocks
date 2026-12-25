import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import { __ } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import { InspectorControls, RichText, useBlockProps } from '@wordpress/block-editor';
import {
	Button,
	DateTimePicker,
	Dropdown,
	PanelBody,
	RangeControl,
	SelectControl,
	TextControl,
	ToggleControl,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';
import { format, getSettings } from '@wordpress/date';

import { FontFamilyControl, getFontFamilyCss } from '../../../../../dev-focal/editor-panel/inspector-panel/fonts-family/font-family-control';
import { useGlobalResponsiveDevice } from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/responsive-device-register';

const JUSTIFY = {
	left: 'flex-start',
	center: 'center',
	right: 'flex-end',
};

const WEIGHT_OPTIONS = [
	{ label: __('Light', 'uplifters-site-builder-blocks'), value: '300' },
	{ label: __('Regular', 'uplifters-site-builder-blocks'), value: '400' },
	{ label: __('Medium', 'uplifters-site-builder-blocks'), value: '500' },
	{ label: __('Semi Bold', 'uplifters-site-builder-blocks'), value: '600' },
	{ label: __('Bold', 'uplifters-site-builder-blocks'), value: '700' },
	{ label: __('Extra Bold', 'uplifters-site-builder-blocks'), value: '800' },
];

function clampNumber(value, min, max, fallback) {
	const number = Number(value);

	if (!Number.isFinite(number)) {
		return fallback;
	}

	return Math.max(min, Math.min(max, number));
}

function getResponsiveValue(attributes, key, device, fallback = '') {
	const value = attributes[key];

	if (value && typeof value === 'object' && !Array.isArray(value)) {
		return value[device] ?? value.desktop ?? value.tablet ?? value.mobile ?? fallback;
	}

	if (value !== undefined && value !== null && value !== '') {
		return value;
	}

	return fallback;
}

function setResponsiveValue(attributes, setAttributes, key, device, value) {
	const current = attributes[key];
	const currentObject =
		current && typeof current === 'object' && !Array.isArray(current)
			? current
			: { desktop: current, tablet: current, mobile: current };

	setAttributes({
		[key]: {
			...currentObject,
			[device]: value,
		},
	});
}

function DeviceBadge({ device }) {
	let label = __('Desktop variant', 'uplifters-site-builder-blocks');

	if (device === 'tablet') {
		label = __('Tablet variant', 'uplifters-site-builder-blocks');
	} else if (device === 'mobile') {
		label = __('Mobile variant', 'uplifters-site-builder-blocks');
	}

	return (
		<div
			style={{
				display: 'inline-flex',
				alignItems: 'center',
				gap: '6px',
				marginBottom: '12px',
				padding: '5px 10px',
				borderRadius: '999px',
				background: '#f0f0f1',
				color: '#1e1e1e',
				fontSize: '12px',
				fontWeight: 600,
			}}
		>
			{label}
		</div>
	);
}

function ColorField({ label, value, onChange }) {
	return (
		<div style={{ marginBottom: '16px' }}>
			<div
				style={{
					marginBottom: '8px',
					fontSize: '11px',
					fontWeight: 500,
					lineHeight: 1.4,
					textTransform: 'uppercase',
				}}
			>
				{label}
			</div>
			<ColorPalette value={value} onChange={onChange} enableAlpha />
		</div>
	);
}

/**
 * One schedule boundary: the chosen time, a picker, and a way to clear it.
 *
 * @param {Object}   props          Props.
 * @param {string}   props.label    Row label.
 * @param {string}   props.value    Date string in site time, or ''.
 * @param {Function} props.onChange Called with the new value, or '' to clear.
 * @return {Element} Row.
 */
function ScheduleRow({ label, value, onChange }) {
	const settings = getSettings();
	// The site's time format uses PHP date letters; an unescaped a or A
	// means it shows am/pm.
	const is12Hour = /a/i.test(settings.formats.time.replace(/\\./g, ''));

	return (
		<div className="uplifters-site-builder-blocks-announcement-bar-schedule__row">
			<span className="uplifters-site-builder-blocks-announcement-bar-schedule__label">{label}</span>
			<Dropdown
				popoverProps={{ placement: 'left-start', className: 'uplifters-site-builder-blocks-announcement-bar-schedule__popover' }}
				renderToggle={({ isOpen, onToggle }) => (
					<Button variant="tertiary" onClick={onToggle} aria-expanded={isOpen}>
						{value ? format(settings.formats.datetime, value) : __('Not set', 'uplifters-site-builder-blocks')}
					</Button>
				)}
				renderContent={({ onClose }) => (
					<div>
						<DateTimePicker
							currentDate={value || undefined}
							onChange={(next) => onChange(next || '')}
							is12Hour={is12Hour}
						/>
						<Button
							variant="secondary"
							onClick={() => {
								onChange('');
								onClose();
							}}
							disabled={!value}
							style={{ marginTop: '12px' }}
						>
							{__('Clear', 'uplifters-site-builder-blocks')}
						</Button>
					</div>
				)}
			/>
		</div>
	);
}

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();
	const [openSettingsPanel, setOpenSettingsPanel] = useState(null);
	const [openStylesPanel, setOpenStylesPanel] = useState(null);

	const toggleSettingsPanel = (panel) => {
		setOpenSettingsPanel((current) => (current === panel ? null : panel));
	};

	const toggleStylesPanel = (panel) => {
		setOpenStylesPanel((current) => (current === panel ? null : panel));
	};

	const {
		message = '',
		buttonText = '',
		buttonUrl = '',
		opensInNewTab = false,
		dismissible = true,
		dismissDays = 7,
		sticky = false,
		startDate = '',
		endDate = '',
	} = attributes;

	const get = (key, fallback) => getResponsiveValue(attributes, key, device, fallback);
	const set = (key, value) => setResponsiveValue(attributes, setAttributes, key, device, value);

	const direction = get('direction', 'row') === 'column' ? 'column' : 'row';
	const contentAlign = get('contentAlign', 'center');
	const gap = clampNumber(get('gap', 16), 0, 80, 16);
	const paddingVertical = clampNumber(get('paddingVertical', 10), 0, 80, 10);
	const paddingHorizontal = clampNumber(get('paddingHorizontal', 16), 0, 120, 16);
	const fontFamily = get('fontFamily', 'inherit');
	const fontSize = clampNumber(get('fontSize', 15), 10, 40, 15);
	const fontWeight = String(get('fontWeight', '500'));
	const lineHeight = clampNumber(get('lineHeight', 1.5), 1, 2.5, 1.5);
	const backgroundColor = get('backgroundColor', '#1e1e1e');
	const textColor = get('textColor', '#ffffff');
	const linkColor = get('linkColor', '#ffffff');
	const buttonFontSize = clampNumber(get('buttonFontSize', 14), 10, 32, 14);
	const buttonRadius = clampNumber(get('buttonRadius', 6), 0, 999, 6);
	const buttonPaddingVertical = clampNumber(get('buttonPaddingVertical', 6), 0, 40, 6);
	const buttonPaddingHorizontal = clampNumber(get('buttonPaddingHorizontal', 14), 0, 60, 14);
	const buttonBgColor = get('buttonBgColor', '#ffffff');
	const buttonTextColor = get('buttonTextColor', '#1e1e1e');
	const closeSize = clampNumber(get('closeSize', 18), 10, 40, 18);
	const closeColor = get('closeColor', '#ffffff');
	const borderWidth = clampNumber(get('borderWidth', 0), 0, 20, 0);
	const borderColor = get('borderColor', '#000000');
	const borderRadius = clampNumber(get('borderRadius', 0), 0, 999, 0);

	const justify = JUSTIFY[contentAlign] || JUSTIFY.center;
	const isRow = direction === 'row';

	const blockProps = useBlockProps({
		className: `uplifters-site-builder-blocks-announcement-bar-editor uplifters-site-builder-blocks-announcement-bar-device-${device}`,
		role: 'region',
		'aria-label': __('Announcement', 'uplifters-site-builder-blocks'),
		style: {
			display: 'flex',
			alignItems: 'center',
			gap: '12px',
			boxSizing: 'border-box',
			padding: `${paddingVertical}px ${paddingHorizontal}px`,
			background: backgroundColor,
			color: textColor,
			fontFamily: getFontFamilyCss(fontFamily),
			fontSize: `${fontSize}px`,
			fontWeight,
			lineHeight,
			border: `${borderWidth}px solid ${borderColor}`,
			borderRadius: `${borderRadius}px`,
			'--uplifters-site-builder-blocks-announcement-bar-link': linkColor,
		},
	});

	const range = (label, key, value, min, max, step = 1) => (
		<RangeControl
			label={label}
			value={value}
			min={min}
			max={max}
			step={step}
			onChange={(next) => set(key, clampNumber(next, min, max, value))}
		/>
	);

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Button', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'button'}
					onToggle={() => toggleSettingsPanel('button')}
				>
					<TextControl
						label={__('Button text', 'uplifters-site-builder-blocks')}
						help={__('Leave empty for no button.', 'uplifters-site-builder-blocks')}
						value={buttonText}
						onChange={(value) => setAttributes({ buttonText: value })}
					/>
					<TextControl
						label={__('Button link', 'uplifters-site-builder-blocks')}
						type="url"
						value={buttonUrl}
						onChange={(value) => setAttributes({ buttonUrl: value })}
					/>
					<ToggleControl
						label={__('Open the link in a new tab', 'uplifters-site-builder-blocks')}
						checked={opensInNewTab}
						onChange={(value) => setAttributes({ opensInNewTab: value })}
					/>
				</PanelBody>

				<PanelBody
					title={__('Stay on Screen', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'stayOnScreen'}
					onToggle={() => toggleSettingsPanel('stayOnScreen')}
				>
					<p style={{ marginTop: 0, color: '#6b7280' }}>
						{__('Add it to the top of your Header template part to show it on every page.', 'uplifters-site-builder-blocks')}
					</p>
					<ToggleControl
						label={__('Stick to the top while scrolling', 'uplifters-site-builder-blocks')}
						checked={sticky}
						onChange={(value) => setAttributes({ sticky: value })}
					/>
				</PanelBody>

				<PanelBody
					title={__('Close Button', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'closeButton'}
					onToggle={() => toggleSettingsPanel('closeButton')}
				>
					<ToggleControl
						label={__('Visitors can dismiss it', 'uplifters-site-builder-blocks')}
						help={__('Editing the message or button shows the bar again to people who dismissed it.', 'uplifters-site-builder-blocks')}
						checked={dismissible}
						onChange={(value) => setAttributes({ dismissible: value })}
					/>
					{dismissible ? (
						<RangeControl
							label={__('Keep it hidden for (days)', 'uplifters-site-builder-blocks')}
							help={__('0 keeps it hidden until the browser session ends.', 'uplifters-site-builder-blocks')}
							value={dismissDays}
							min={0}
							max={365}
							onChange={(value) => setAttributes({ dismissDays: typeof value === 'number' ? value : 7 })}
						/>
					) : null}
				</PanelBody>

				<PanelBody
					title={__('Schedule', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'schedule'}
					onToggle={() => toggleSettingsPanel('schedule')}
				>
					<p style={{ marginTop: 0, color: '#6b7280' }}>
						{__('Times use the site’s time zone. Leave both empty to show the bar all the time. The end time is checked in the browser too, so cached pages hide the bar on time; a cached page shows a bar that starts later only once the cache refreshes.', 'uplifters-site-builder-blocks')}
					</p>
					<ScheduleRow
						label={__('Start', 'uplifters-site-builder-blocks')}
						value={startDate}
						onChange={(value) => setAttributes({ startDate: value })}
					/>
					<ScheduleRow
						label={__('End', 'uplifters-site-builder-blocks')}
						value={endDate}
						onChange={(value) => setAttributes({ endDate: value })}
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
					<DeviceBadge device={device} />
					<SelectControl
						label={__('Message and button', 'uplifters-site-builder-blocks')}
						value={direction}
						options={[
							{ label: __('Side by side', 'uplifters-site-builder-blocks'), value: 'row' },
							{ label: __('Stacked', 'uplifters-site-builder-blocks'), value: 'column' },
						]}
						onChange={(value) => set('direction', value)}
					/>
					<SelectControl
						label={__('Content alignment', 'uplifters-site-builder-blocks')}
						value={contentAlign}
						options={[
							{ label: __('Left', 'uplifters-site-builder-blocks'), value: 'left' },
							{ label: __('Center', 'uplifters-site-builder-blocks'), value: 'center' },
							{ label: __('Right', 'uplifters-site-builder-blocks'), value: 'right' },
						]}
						onChange={(value) => set('contentAlign', value)}
					/>
				</PanelBody>

				<PanelBody
					title={__('Spacing', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'spacing'}
					onToggle={() => toggleStylesPanel('spacing')}
				>
					<DeviceBadge device={device} />
					{range(__('Space between message and button (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 0, 80)}
					{range(__('Padding top and bottom (px)', 'uplifters-site-builder-blocks'), 'paddingVertical', paddingVertical, 0, 80)}
					{range(__('Padding left and right (px)', 'uplifters-site-builder-blocks'), 'paddingHorizontal', paddingHorizontal, 0, 120)}
				</PanelBody>

				<PanelBody
					title={__('Typography', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'typography'}
					onToggle={() => toggleStylesPanel('typography')}
				>
					<DeviceBadge device={device} />
					<FontFamilyControl
						label={__('Font family', 'uplifters-site-builder-blocks')}
						value={fontFamily}
						onChange={(value) => set('fontFamily', value)}
					/>
					{range(__('Font size (px)', 'uplifters-site-builder-blocks'), 'fontSize', fontSize, 10, 40)}
					<SelectControl
						label={__('Font weight', 'uplifters-site-builder-blocks')}
						value={fontWeight}
						options={WEIGHT_OPTIONS}
						onChange={(value) => set('fontWeight', value)}
					/>
					{range(__('Line height', 'uplifters-site-builder-blocks'), 'lineHeight', lineHeight, 1, 2.5, 0.05)}
				</PanelBody>

				<PanelBody
					title={__('Button', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'button'}
					onToggle={() => toggleStylesPanel('button')}
				>
					<DeviceBadge device={device} />
					{range(__('Font size (px)', 'uplifters-site-builder-blocks'), 'buttonFontSize', buttonFontSize, 10, 32)}
					{range(__('Radius (px)', 'uplifters-site-builder-blocks'), 'buttonRadius', buttonRadius, 0, 999)}
					{range(__('Padding top and bottom (px)', 'uplifters-site-builder-blocks'), 'buttonPaddingVertical', buttonPaddingVertical, 0, 40)}
					{range(__('Padding left and right (px)', 'uplifters-site-builder-blocks'), 'buttonPaddingHorizontal', buttonPaddingHorizontal, 0, 60)}
				</PanelBody>

				<PanelBody
					title={__('Close Button', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'close'}
					onToggle={() => toggleStylesPanel('close')}
				>
					<DeviceBadge device={device} />
					{range(__('Icon size (px)', 'uplifters-site-builder-blocks'), 'closeSize', closeSize, 10, 40)}
				</PanelBody>

				<PanelBody
					title={__('Border', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'border'}
					onToggle={() => toggleStylesPanel('border')}
				>
					<DeviceBadge device={device} />
					{range(__('Width (px)', 'uplifters-site-builder-blocks'), 'borderWidth', borderWidth, 0, 20)}
					{range(__('Radius (px)', 'uplifters-site-builder-blocks'), 'borderRadius', borderRadius, 0, 999)}
				</PanelBody>

				<PanelBody
					title={__('Colors', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'colors'}
					onToggle={() => toggleStylesPanel('colors')}
				>
					<DeviceBadge device={device} />
					<ColorField label={__('Background', 'uplifters-site-builder-blocks')} value={backgroundColor} onChange={(value) => set('backgroundColor', value || '#1e1e1e')} />
					<ColorField label={__('Text', 'uplifters-site-builder-blocks')} value={textColor} onChange={(value) => set('textColor', value || '#ffffff')} />
					<ColorField label={__('Links in the message', 'uplifters-site-builder-blocks')} value={linkColor} onChange={(value) => set('linkColor', value || '#ffffff')} />
					<ColorField label={__('Button background', 'uplifters-site-builder-blocks')} value={buttonBgColor} onChange={(value) => set('buttonBgColor', value || '#ffffff')} />
					<ColorField label={__('Button text', 'uplifters-site-builder-blocks')} value={buttonTextColor} onChange={(value) => set('buttonTextColor', value || '#1e1e1e')} />
					{dismissible ? (
						<ColorField label={__('Close button', 'uplifters-site-builder-blocks')} value={closeColor} onChange={(value) => set('closeColor', value || '#ffffff')} />
					) : null}
					{borderWidth > 0 ? (
						<ColorField label={__('Border', 'uplifters-site-builder-blocks')} value={borderColor} onChange={(value) => set('borderColor', value || '#000000')} />
					) : null}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				<div
					className="uplifters-site-builder-blocks-announcement-bar__inner"
					style={{
						display: 'flex',
						flex: '1 1 auto',
						flexWrap: 'wrap',
						flexDirection: direction,
						gap: isRow ? `${Math.round(gap / 2)}px ${gap}px` : `${gap}px`,
						justifyContent: isRow ? justify : 'center',
						alignItems: isRow ? 'center' : justify,
						textAlign: contentAlign,
						minWidth: 0,
					}}
				>
					<RichText
						tagName="p"
						className="uplifters-site-builder-blocks-announcement-bar__message"
						value={message}
						allowedFormats={['core/bold', 'core/italic', 'core/link']}
						placeholder={__('Write a short announcement…', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ message: value })}
						aria-label={__('Announcement message', 'uplifters-site-builder-blocks')}
						style={{ margin: 0, minWidth: 0 }}
					/>
					{buttonText ? (
						<span
							className="uplifters-site-builder-blocks-announcement-bar__button"
							style={{
								display: 'inline-block',
								padding: `${buttonPaddingVertical}px ${buttonPaddingHorizontal}px`,
								borderRadius: `${buttonRadius}px`,
								background: buttonBgColor,
								color: buttonTextColor,
								fontSize: `${buttonFontSize}px`,
								fontWeight: 600,
								lineHeight: 1.3,
								whiteSpace: 'nowrap',
							}}
						>
							{buttonText}
						</span>
					) : null}
				</div>
				{dismissible ? (
					<span
						className="uplifters-site-builder-blocks-announcement-bar__dismiss"
						aria-hidden="true"
						style={{ display: 'inline-flex', flex: '0 0 auto', color: closeColor, fontSize: `${closeSize}px` }}
					>
						<svg viewBox="0 0 24 24" width="1em" height="1em" focusable="false">
							<path d="M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4 17.6 5 12 10.6z" fill="currentColor" />
						</svg>
					</span>
				) : null}
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="announcement-bar" /> : <Editor {...props} />;
}
