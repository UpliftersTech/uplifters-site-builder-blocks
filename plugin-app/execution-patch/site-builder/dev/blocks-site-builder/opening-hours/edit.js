import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import { InspectorControls, useBlockProps } from '@wordpress/block-editor';
import { BaseControl, Button, PanelBody, RangeControl, SelectControl, TextControl, ToggleControl } from '@wordpress/components';
import { dateI18n, getSettings } from '@wordpress/date';
import { useEffect, useMemo, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';

import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';
import { ResponsiveFontFamilyControl, getFontFamilyCss } from '../../../../../dev-focal/editor-panel/inspector-panel/fonts-family/font-family-control';
import { useGlobalResponsiveDevice } from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/responsive-device-register';

import { siteNow, stateAt } from './schedule';

/*
 * The Opening Hours block in the editor: the week as visitors see it, with
 * "Open now" worked out in the site's time zone, and each day's hours in
 * the settings. render.php draws the real block; schedule.js holds the
 * arithmetic both share.
 */

const getResponsiveValue = (attributes, name, device, fallback = '') => {
	const value = attributes?.[name];

	if (null !== value && 'object' === typeof value && !Array.isArray(value)) {
		for (const key of ['desktop', 'tablet', 'mobile'].slice(0, ['desktop', 'tablet', 'mobile'].indexOf(device) + 1).reverse()) {
			if (undefined !== value[key] && null !== value[key] && '' !== value[key]) {
				return value[key];
			}
		}

		return fallback;
	}

	return undefined !== value && null !== value ? value : fallback;
};

const setResponsiveValue = (attributes, setAttributes, name, device, value) => {
	const current = attributes?.[name] && 'object' === typeof attributes[name] && !Array.isArray(attributes[name]) ? attributes[name] : {};

	setAttributes({ [name]: { ...current, [device]: value } });
};

const MARGINS = {
	left: { marginLeft: 0, marginRight: 'auto' },
	center: { marginLeft: 'auto', marginRight: 'auto' },
	right: { marginLeft: 'auto', marginRight: 0 },
};

const DEFAULT_DAYS = [
	['09:00', '18:00', false],
	['09:00', '18:00', false],
	['09:00', '18:00', false],
	['09:00', '18:00', false],
	['09:00', '18:00', false],
	['10:00', '16:00', false],
	['10:00', '16:00', true],
];

const CLOCK = /^([01]\d|2[0-3]):[0-5]\d$/;

const toMinutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

/**
 * The seven days, Monday first, each with a valid time.
 *
 * @param {Array} days Stored days.
 * @return {Array<{open: string, close: string, closed: boolean}>} Days.
 */
const cleanDays = (days) =>
	DEFAULT_DAYS.map((fallback, index) => {
		const day = Array.isArray(days) && days[index] && 'object' === typeof days[index] ? days[index] : {};

		return {
			open: CLOCK.test(day.open || '') ? day.open : fallback[0],
			close: CLOCK.test(day.close || '') ? day.close : fallback[1],
			closed: undefined !== day.closed ? Boolean(day.closed) : fallback[2],
		};
	});

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();
	const { groupDays = true, showStatus = true, highlightToday = true, timeFormat = 'site', openNowText = '', closedNowText = '', closedText = '', note = '' } = attributes;
	const days = cleanDays(attributes.days);

	const get = (name, fallback) => getResponsiveValue(attributes, name, device, fallback);
	const maxWidth = Number(get('maxWidth', 560));
	const alignment = get('alignment', 'left');
	const rowPadding = Number(get('rowPadding', 10));
	const radius = Number(get('radius', 8));
	const textColor = get('textColor', '#111827');
	const mutedColor = get('mutedColor', '#6b7280');
	const dividerColor = get('dividerColor', '#e5e7eb');
	const todayBgColor = get('todayBgColor', '#eff6ff');
	const todayTextColor = get('todayTextColor', '#1d4ed8');
	const openColor = get('openColor', '#16a34a');
	const closedColor = get('closedColor', '#dc2626');
	const fontFamily = get('fontFamily', 'inherit');
	const fontSize = Number(get('fontSize', 16)) || 16;
	const statusFontSize = Number(get('statusFontSize', 15)) || 15;

	const [openSettingsPanel, setOpenSettingsPanel] = useState(null);
	const [openStylesPanel, setOpenStylesPanel] = useState(null);
	const [tick, setTick] = useState(0);

	const toggleSettingsPanel = (name) => setOpenSettingsPanel((current) => (current === name ? null : name));
	const toggleStylesPanel = (name) => setOpenStylesPanel((current) => (current === name ? null : name));

	// "Open now" follows the clock while the block is on screen.
	useEffect(() => {
		const timer = window.setInterval(() => setTick((value) => value + 1), 60000);

		return () => window.clearInterval(timer);
	}, []);

	const settings = getSettings();
	const weekdays = settings?.l10n?.weekdays || ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
	const names = [1, 2, 3, 4, 5, 6, 0].map((index) => weekdays[index]);
	const start = ((Number(settings?.l10n?.startOfWeek ?? 1) || 0) + 6) % 7;

	let format = settings?.formats?.time || 'g:i a';

	if ('24' === timeFormat) {
		format = 'H:i';
	} else if ('12' === timeFormat) {
		format = 'g:i a';
	}

	const label = (minute) => dateI18n(format, new Date(Date.UTC(2000, 0, 1, Math.floor((minute % 1440) / 60), minute % 60)), 'UTC');

	const closedLabel = closedText || __('Closed', 'uplifters-site-builder-blocks');
	const hoursOf = (day) => {
		if (day.closed) {
			return closedLabel;
		}

		if (day.open === day.close) {
			return __('Open 24 hours', 'uplifters-site-builder-blocks');
		}

		/* translators: 1: opening time; 2: closing time. */
		return sprintf(__('%1$s – %2$s', 'uplifters-site-builder-blocks'), label(toMinutes(day.open)), label(toMinutes(day.close)));
	};

	const rows = [];

	for (let step = 0; step < 7; step++) {
		const index = (start + step) % 7;
		const hours = hoursOf(days[index]);
		const last = rows[rows.length - 1];

		if (groupDays && last && last.hours === hours) {
			last.days.push(index);
		} else {
			rows.push({ days: [index], hours, closed: days[index].closed });
		}
	}

	const timezone = settings?.timezone || {};
	const zone = timezone.string && (timezone.string.includes('/') || 'UTC' === timezone.string) ? timezone.string : '';
	// eslint-disable-next-line react-hooks/exhaustive-deps -- tick re-reads the clock each minute.
	const now = useMemo(() => siteNow(zone, Number(timezone.offset || 0) * 60), [zone, timezone.offset, tick]);
	const schedule = days.map((day) => [toMinutes(day.open), toMinutes(day.close), day.closed]);
	const state = stateAt(schedule, now.day, now.minute);

	let next = '';

	if (state.open) {
		/* translators: %s: a closing time, e.g. "6:00 pm". */
		next = sprintf(__('until %s', 'uplifters-site-builder-blocks'), label(schedule[state.until][1]));
	} else if (0 === state.ahead) {
		/* translators: %s: an opening time, e.g. "9:00 am". */
		next = sprintf(__('opens at %s', 'uplifters-site-builder-blocks'), label(schedule[state.opens][0]));
	} else if (1 === state.ahead) {
		/* translators: %s: an opening time, e.g. "9:00 am". */
		next = sprintf(__('opens tomorrow at %s', 'uplifters-site-builder-blocks'), label(schedule[state.opens][0]));
	} else if (undefined !== state.opens) {
		/* translators: 1: a day, e.g. "Monday"; 2: an opening time, e.g. "9:00 am". */
		next = sprintf(__('opens %1$s at %2$s', 'uplifters-site-builder-blocks'), names[state.opens], label(schedule[state.opens][0]));
	}

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 500', 'uplifters-site-builder-blocks'), color: '#6b7280' },
			{ name: __('Gray 200', 'uplifters-site-builder-blocks'), color: '#e5e7eb' },
			{ name: __('Blue 50', 'uplifters-site-builder-blocks'), color: '#eff6ff' },
			{ name: __('Blue 700', 'uplifters-site-builder-blocks'), color: '#1d4ed8' },
			{ name: __('Green 600', 'uplifters-site-builder-blocks'), color: '#16a34a' },
			{ name: __('Red 600', 'uplifters-site-builder-blocks'), color: '#dc2626' },
		],
		[]
	);

	const setDay = (index, change) => setAttributes({ days: days.map((day, at) => (at === index ? { ...day, ...change } : day)) });

	const colorControl = (text, name, value, fallback) => (
		<BaseControl id={`uplifters-site-builder-blocks-opening-hours-${name}`} label={text}>
			<ColorPalette colors={palette} value={value} onChange={(color) => setResponsiveValue(attributes, setAttributes, name, device, color || fallback)} enableAlpha />
		</BaseControl>
	);

	const rangeControl = (text, name, value, fallback, min, max) => (
		<RangeControl
			label={text}
			value={value}
			onChange={(number) => setResponsiveValue(attributes, setAttributes, name, device, Number.isFinite(Number(number)) ? Number(number) : fallback)}
			min={min}
			max={max}
			step={1}
		/>
	);

	const blockProps = useBlockProps({
		className: `uplifters-site-builder-blocks-opening-hours uplifters-site-builder-blocks-opening-hours--editor ${state.open ? 'is-open' : 'is-closed'}`,
		style: {
			maxWidth: `${maxWidth}px`,
			...MARGINS[alignment],
			fontFamily: getFontFamilyCss(fontFamily),
			fontSize: `${fontSize}px`,
			color: textColor,
		},
	});

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody title={__('Hours', 'uplifters-site-builder-blocks')} initialOpen={false} opened={'hours' === openSettingsPanel} onToggle={() => toggleSettingsPanel('hours')}>
					<p className="uplifters-site-builder-blocks-opening-hours__help">
						{__('A closing time before the opening time runs past midnight. The same time for both: open all day.', 'uplifters-site-builder-blocks')}
					</p>
					{days.map((day, index) => (
						<div key={index} className="uplifters-site-builder-blocks-opening-hours__day-control">
							<ToggleControl
								label={names[index]}
								help={day.closed ? closedLabel : null}
								checked={!day.closed}
								onChange={(open) => setDay(index, { closed: !open })}
							/>
							{!day.closed && (
								<div className="uplifters-site-builder-blocks-opening-hours__times">
									<TextControl type="time" label={__('Opens', 'uplifters-site-builder-blocks')} value={day.open} onChange={(value) => CLOCK.test(value) && setDay(index, { open: value })} />
									<TextControl type="time" label={__('Closes', 'uplifters-site-builder-blocks')} value={day.close} onChange={(value) => CLOCK.test(value) && setDay(index, { close: value })} />
								</div>
							)}
						</div>
					))}
					<Button variant="secondary" onClick={() => setAttributes({ days: days.map((day, index) => (index > 0 && index < 5 ? { ...days[0] } : day)) })}>
						{sprintf(
							/* translators: 1: Monday; 2: Tuesday; 3: Friday. */
							__('Copy %1$s to %2$s – %3$s', 'uplifters-site-builder-blocks'),
							names[0],
							names[1],
							names[4]
						)}
					</Button>
				</PanelBody>

				<PanelBody title={__('Show or Hide', 'uplifters-site-builder-blocks')} initialOpen={false} opened={'showHide' === openSettingsPanel} onToggle={() => toggleSettingsPanel('showHide')}>
					<ToggleControl
						label={__('Open Now Line', 'uplifters-site-builder-blocks')}
						help={__('Whether you are open now, in your site\'s time zone (Settings → General), and until when.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showStatus)}
						onChange={(value) => setAttributes({ showStatus: Boolean(value) })}
					/>
					<ToggleControl label={__('Mark Today', 'uplifters-site-builder-blocks')} checked={Boolean(highlightToday)} onChange={(value) => setAttributes({ highlightToday: Boolean(value) })} />
					<ToggleControl
						label={__('Join Days With the Same Hours', 'uplifters-site-builder-blocks')}
						help={sprintf(
							/* translators: 1: Monday; 2: Friday. */
							__('One row for %1$s – %2$s when their hours match.', 'uplifters-site-builder-blocks'),
							names[0],
							names[4]
						)}
						checked={Boolean(groupDays)}
						onChange={(value) => setAttributes({ groupDays: Boolean(value) })}
					/>
					<SelectControl
						label={__('Time Format', 'uplifters-site-builder-blocks')}
						value={timeFormat}
						options={[
							{ label: __('As in Settings → General', 'uplifters-site-builder-blocks'), value: 'site' },
							{ label: __('12-hour (9:00 am)', 'uplifters-site-builder-blocks'), value: '12' },
							{ label: __('24-hour (09:00)', 'uplifters-site-builder-blocks'), value: '24' },
						]}
						onChange={(value) => setAttributes({ timeFormat: value })}
					/>
				</PanelBody>

				<PanelBody title={__('Text', 'uplifters-site-builder-blocks')} initialOpen={false} opened={'text' === openSettingsPanel} onToggle={() => toggleSettingsPanel('text')}>
					<TextControl label={__('Open Now', 'uplifters-site-builder-blocks')} value={openNowText} placeholder={__('Open now', 'uplifters-site-builder-blocks')} onChange={(value) => setAttributes({ openNowText: value })} />
					<TextControl label={__('Closed Now', 'uplifters-site-builder-blocks')} value={closedNowText} placeholder={__('Closed now', 'uplifters-site-builder-blocks')} onChange={(value) => setAttributes({ closedNowText: value })} />
					<TextControl label={__('A Closed Day', 'uplifters-site-builder-blocks')} value={closedText} placeholder={__('Closed', 'uplifters-site-builder-blocks')} onChange={(value) => setAttributes({ closedText: value })} />
					<TextControl
						label={__('Note Under the Hours', 'uplifters-site-builder-blocks')}
						value={note}
						placeholder={__('Holiday hours may differ.', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ note: value })}
					/>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody title={__('Layout', 'uplifters-site-builder-blocks')} initialOpen={false} opened={'layout' === openStylesPanel} onToggle={() => toggleStylesPanel('layout')}>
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
					{rangeControl(__('Max Width (px)', 'uplifters-site-builder-blocks'), 'maxWidth', maxWidth, 560, 200, 1600)}
					{rangeControl(__('Row Padding (px)', 'uplifters-site-builder-blocks'), 'rowPadding', rowPadding, 10, 0, 32)}
					{rangeControl(__('Row Corner Radius (px)', 'uplifters-site-builder-blocks'), 'radius', radius, 8, 0, 32)}
				</PanelBody>

				<PanelBody title={__('Colors', 'uplifters-site-builder-blocks')} initialOpen={false} opened={'colors' === openStylesPanel} onToggle={() => toggleStylesPanel('colors')}>
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'textColor', textColor, '#111827')}
					{colorControl(__('Closed Days and Notes', 'uplifters-site-builder-blocks'), 'mutedColor', mutedColor, '#6b7280')}
					{colorControl(__('Lines Between Days', 'uplifters-site-builder-blocks'), 'dividerColor', dividerColor, '#e5e7eb')}
					{colorControl(__('Today Background', 'uplifters-site-builder-blocks'), 'todayBgColor', todayBgColor, '#eff6ff')}
					{colorControl(__('Today Text', 'uplifters-site-builder-blocks'), 'todayTextColor', todayTextColor, '#1d4ed8')}
					{colorControl(__('Open Now', 'uplifters-site-builder-blocks'), 'openColor', openColor, '#16a34a')}
					{colorControl(__('Closed Now', 'uplifters-site-builder-blocks'), 'closedColor', closedColor, '#dc2626')}
				</PanelBody>

				<PanelBody title={__('Typography', 'uplifters-site-builder-blocks')} initialOpen={false} opened={'typography' === openStylesPanel} onToggle={() => toggleStylesPanel('typography')}>
					<ResponsiveFontFamilyControl
						label={__('Font Family', 'uplifters-site-builder-blocks')}
						device={device}
						attributes={attributes}
						setAttributes={setAttributes}
						attributeName="fontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>
					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'fontSize', fontSize, 16, 10, 32)}
					{rangeControl(__('Open Now Line Size (px)', 'uplifters-site-builder-blocks'), 'statusFontSize', statusFontSize, 15, 10, 32)}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				{showStatus && (
					<p className="uplifters-site-builder-blocks-opening-hours__status" style={{ fontSize: `${statusFontSize}px`, color: state.open ? openColor : closedColor }}>
						<span className="uplifters-site-builder-blocks-opening-hours__dot" aria-hidden="true" />
						<span className="uplifters-site-builder-blocks-opening-hours__state">{state.open ? openNowText || __('Open now', 'uplifters-site-builder-blocks') : closedNowText || __('Closed now', 'uplifters-site-builder-blocks')}</span>
						{next && <span style={{ color: mutedColor }}>{next}</span>}
					</p>
				)}
				<ul className="uplifters-site-builder-blocks-opening-hours__list">
					{rows.map((row) => {
						const first = row.days[0];
						const final = row.days[row.days.length - 1];
						const today = highlightToday && row.days.includes(now.day);

						return (
							<li
								key={row.days.join('-')}
								className="uplifters-site-builder-blocks-opening-hours__row"
								style={{
									padding: `${rowPadding}px 12px`,
									borderRadius: `${radius}px`,
									borderBottomColor: today ? 'transparent' : dividerColor,
									backgroundColor: today ? todayBgColor : undefined,
									color: today ? todayTextColor : undefined,
									fontWeight: today ? 700 : undefined,
								}}
							>
								<span>
									{first === final
										? names[first]
										: sprintf(
												/* translators: 1: first day, e.g. "Monday"; 2: last day, e.g. "Friday". */
												__('%1$s – %2$s', 'uplifters-site-builder-blocks'),
												names[first],
												names[final]
											)}
								</span>
								<span className="uplifters-site-builder-blocks-opening-hours__hours" style={{ color: row.closed && !today ? mutedColor : undefined }}>
									{row.hours}
								</span>
							</li>
						);
					})}
				</ul>
				{note && (
					<p className="uplifters-site-builder-blocks-opening-hours__note" style={{ color: mutedColor }}>
						{note}
					</p>
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="opening-hours" /> : <Editor {...props} />;
}
