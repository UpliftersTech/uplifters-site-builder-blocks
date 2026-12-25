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
	TextareaControl,
	Notice,
	ExternalLink,
	Button,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { __, sprintf } from '@wordpress/i18n';
import {
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import { fetchContactChannels, cleanChannel, channelList, CHANNEL_ICONS, CHANNEL_COLORS } from '../../api-requests';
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

const DEVICES = [
	{ key: 'desktop', label: __('Show on Desktop', 'uplifters-site-builder-blocks') },
	{ key: 'tablet', label: __('Show on Tablet', 'uplifters-site-builder-blocks') },
	{ key: 'mobile', label: __('Show on Phone', 'uplifters-site-builder-blocks') },
];

// Channels whose link takes the message, as render.php sends it.
const TAKES_MESSAGE = ['whatsapp', 'messenger', 'sms', 'email'];

const glyph = (name, style = {}) => (
	<svg viewBox="0 0 24 24" aria-hidden="true" style={{ display: 'block', fill: 'currentColor', ...style }}>
		<path d={CHANNEL_ICONS[name]} />
	</svg>
);

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		channels = [],
		message = '',
		position = 'floating-right',
		label = '',
		note = '',
		panelTitle = '',
		showNames = true,
		showOn = {},
		shape = 'circle',
		colorScheme = 'brand',
	} = attributes;

	const custom = colorScheme === 'custom';
	const size = Number(getResponsiveValue(attributes, 'buttonSize', device, 56)) || 56;
	const offsetX = Number(getResponsiveValue(attributes, 'offsetX', device, 24));
	const offsetY = Number(getResponsiveValue(attributes, 'offsetY', device, 24));
	const labelColor = getResponsiveValue(attributes, 'labelColor', device, '#111827');
	const labelBgColor = getResponsiveValue(attributes, 'labelBgColor', device, '#ffffff');
	const labelFontFamily = getResponsiveValue(attributes, 'labelFontFamily', device, 'inherit');
	const labelFontSize = Number(getResponsiveValue(attributes, 'labelFontSize', device, 15)) || 15;
	const labelFontWeight = String(getResponsiveValue(attributes, 'labelFontWeight', device, '600'));

	const [site, setSite] = useState(null);
	const [openSettingsPanel, setOpenSettingsPanel] = useState(null);
	const [openStylesPanel, setOpenStylesPanel] = useState(null);

	useEffect(() => {
		let active = true;

		fetchContactChannels()
			.then((data) => active && setSite(data))
			.catch(() => active && setSite({ channels: {}, messages: {}, settingsUrl: '' }));

		return () => {
			active = false;
		};
	}, []);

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
			{ name: __('WhatsApp Green', 'uplifters-site-builder-blocks'), color: CHANNEL_COLORS.whatsapp[0] },
			{ name: __('Messenger Blue', 'uplifters-site-builder-blocks'), color: CHANNEL_COLORS.messenger[0] },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
		],
		[]
	);

	const known = useMemo(() => channelList(), []);
	const nameOf = (key) => known.find((item) => item.key === key)?.name || key;

	// The chosen channels, each once, as render.php reads them.
	const rows = [];

	(Array.isArray(channels) ? channels : []).forEach((row) => {
		if (row && known.some((item) => item.key === row.type) && !rows.some((item) => item.type === row.type)) {
			rows.push({ type: row.type, value: String(row.value || '') });
		}
	});

	const setRows = (next) => setAttributes({ channels: next });
	const updateRow = (index, patch) => setRows(rows.map((row, at) => (at === index ? { ...row, ...patch } : row)));
	const moveRow = (index, by) => {
		const next = [...rows];
		const [row] = next.splice(index, 1);

		next.splice(index + by, 0, row);
		setRows(next);
	};

	const unused = known.filter((item) => !rows.some((row) => row.type === item.key));

	// A channel works with its own valid value, or with the site's.
	const usable = rows.filter((row) => (row.value.trim() ? cleanChannel(row.type, row.value) !== '' : Boolean(site?.channels?.[row.type])));

	const floating = position !== 'inline';
	const single = usable.length === 1;
	const menu = floating && usable.length > 1;
	const pill = shape === 'pill';
	const shown = (key) => showOn?.[key] !== false;
	const hiddenHere = !shown(device);
	const first = usable[0]?.type || rows[0]?.type || 'whatsapp';
	const brand = CHANNEL_COLORS[first] || CHANNEL_COLORS.whatsapp;

	let bgColor = menu ? '#111827' : brand[0];
	let iconColor = menu ? '#ffffff' : brand[1];

	if (custom) {
		bgColor = getResponsiveValue(attributes, 'bgColor', device, '#111827');
		iconColor = getResponsiveValue(attributes, 'iconColor', device, '#ffffff');
	}

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-chat-buttons',
			'uplifters-site-builder-blocks-chat-buttons--editor',
			`uplifters-site-builder-blocks-chat-buttons--device-${device}`,
			`is-${position}`,
			`is-${shape}`,
		].join(' '),
		style: { alignItems: position === 'floating-right' ? 'flex-end' : 'flex-start' },
	});

	const colorControl = (controlLabel, attributeName, value, fallback) => (
		<BaseControl>
			<BaseControl.VisualLabel>{controlLabel}</BaseControl.VisualLabel>
			<ColorPalette
				aria-label={controlLabel}
				colors={palette}
				value={value}
				onChange={(next) =>
					setResponsiveValue(attributes, setAttributes, attributeName, device, next || fallback)
				}
				enableAlpha
			/>
		</BaseControl>
	);

	const rangeControl = (controlLabel, attributeName, value, fallback, min, max) => (
		<RangeControl
			label={controlLabel}
			value={value}
			onChange={(next) => {
				const nextNumber = Number(next);

				setResponsiveValue(
					attributes,
					setAttributes,
					attributeName,
					device,
					Number.isFinite(nextNumber) ? nextNumber : fallback
				);
			}}
			min={min}
			max={max}
			step={1}
		/>
	);

	const settingsLink = site?.settingsUrl ? (
		<ExternalLink href={site.settingsUrl}>{__('Set the site\'s contact channels', 'uplifters-site-builder-blocks')}</ExternalLink>
	) : null;

	const channelLink = (row, names = true) => (
		<span key={row.type} className={`uplifters-site-builder-blocks-chat-buttons__channel${names ? '' : ' is-icon-only'}`}>
			<span className="uplifters-site-builder-blocks-chat-buttons__dot" style={{ backgroundColor: CHANNEL_COLORS[row.type][0], color: CHANNEL_COLORS[row.type][1] }}>
				{glyph(row.type, { width: '20px', height: '20px' })}
			</span>
			{names && <span>{nameOf(row.type)}</span>}
		</span>
	);

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Channels', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'channels'}
					onToggle={() => toggleSettingsPanel('channels')}
				>
					<p className="uplifters-site-builder-blocks-chat-buttons__panel-help">
						{__('Each channel uses the site\'s contact channels, unless you type a value of its own here. A channel with neither is left out.', 'uplifters-site-builder-blocks')}
						{settingsLink && <> {settingsLink}</>}
					</p>

					{rows.map((row, index) => {
						const item = known.find((entry) => entry.key === row.type);
						const own = row.value.trim();
						const ownOk = own === '' || cleanChannel(row.type, own) !== '';
						const siteHas = Boolean(site?.channels?.[row.type]);

						let help = siteHas
							? __('Empty: the site\'s.', 'uplifters-site-builder-blocks')
							: __('The site has none yet: type one here, or set it in the contact channels.', 'uplifters-site-builder-blocks');

						if (!ownOk) {
							help = sprintf(
								/* translators: %s: an example value, such as an international phone number. */
								__('This can\'t be used yet. For example: %s', 'uplifters-site-builder-blocks'),
								item.placeholder
							);
						}

						return (
							<div key={row.type} className="uplifters-site-builder-blocks-chat-buttons__channel-row">
								<SelectControl
									label={sprintf(
										/* translators: %d: the channel's place in the list. */
										__('Channel %d', 'uplifters-site-builder-blocks'),
										index + 1
									)}
									value={row.type}
									options={known
										.filter((entry) => entry.key === row.type || !rows.some((other) => other.type === entry.key))
										.map((entry) => ({ label: entry.name, value: entry.key }))}
									onChange={(value) => updateRow(index, { type: value, value: '' })}
								/>
								<TextControl
									label={item.kind === 'number'
										? __('Its own number (optional)', 'uplifters-site-builder-blocks')
										: __('Its own value (optional)', 'uplifters-site-builder-blocks')}
									value={row.value}
									placeholder={item.placeholder}
									help={help}
									onChange={(value) => updateRow(index, { value })}
								/>
								<div className="uplifters-site-builder-blocks-chat-buttons__row-actions">
									<Button variant="secondary" size="small" disabled={index === 0} onClick={() => moveRow(index, -1)}>
										{__('Move up', 'uplifters-site-builder-blocks')}
									</Button>
									<Button variant="secondary" size="small" disabled={index === rows.length - 1} onClick={() => moveRow(index, 1)}>
										{__('Move down', 'uplifters-site-builder-blocks')}
									</Button>
									<Button variant="tertiary" size="small" isDestructive onClick={() => setRows(rows.filter((other, at) => at !== index))}>
										{__('Remove', 'uplifters-site-builder-blocks')}
									</Button>
								</div>
							</div>
						);
					})}

					{unused.length > 0 && (
						<Button variant="primary" onClick={() => setRows([...rows, { type: unused[0].key, value: '' }])}>
							{__('Add a channel', 'uplifters-site-builder-blocks')}
						</Button>
					)}
				</PanelBody>

				<PanelBody
					title={__('Message', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'message'}
					onToggle={() => toggleSettingsPanel('message')}
				>
					<TextareaControl
						label={__('Message', 'uplifters-site-builder-blocks')}
						value={message}
						placeholder={site?.messages?.chat || ''}
						help={__('Already written when a visitor opens WhatsApp, Messenger, SMS or email. Empty for the site\'s chat message. {page} becomes the page\'s title, {url} its address and {site} the site\'s name.', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ message: value })}
						rows={3}
					/>
				</PanelBody>

				<PanelBody
					title={__('Button', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'button'}
					onToggle={() => toggleSettingsPanel('button')}
				>
					{(floating || single) && (
						<TextControl
							label={__('Label', 'uplifters-site-builder-blocks')}
							value={label}
							placeholder={__('Chat with us', 'uplifters-site-builder-blocks')}
							help={__('Next to the icon; empty for the icon only.', 'uplifters-site-builder-blocks')}
							onChange={(value) => setAttributes({ label: value })}
						/>
					)}

					{(floating || single) && label.trim() !== '' && (
						<TextControl
							label={__('Note', 'uplifters-site-builder-blocks')}
							value={note}
							placeholder={__('Usually replies within an hour', 'uplifters-site-builder-blocks')}
							help={__('A short line under the label.', 'uplifters-site-builder-blocks')}
							onChange={(value) => setAttributes({ note: value })}
						/>
					)}

					{menu && (
						<TextControl
							label={__('List Title', 'uplifters-site-builder-blocks')}
							value={panelTitle}
							placeholder={__('How would you like to reach us?', 'uplifters-site-builder-blocks')}
							onChange={(value) => setAttributes({ panelTitle: value })}
						/>
					)}

					{!floating && !single && (
						<ToggleControl
							label={__('Show Channel Names', 'uplifters-site-builder-blocks')}
							help={__('Off: icons only, each named for screen readers.', 'uplifters-site-builder-blocks')}
							checked={Boolean(showNames)}
							onChange={(value) => setAttributes({ showNames: Boolean(value) })}
						/>
					)}

					{DEVICES.map(({ key, label: deviceLabel }) => (
						<ToggleControl
							key={key}
							label={deviceLabel}
							checked={shown(key)}
							onChange={(value) => setAttributes({ showOn: { desktop: shown('desktop'), tablet: shown('tablet'), mobile: shown('mobile'), [key]: Boolean(value) } })}
						/>
					))}
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Button', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'button'}
					onToggle={() => toggleStylesPanel('button')}
				>
					<SelectControl
						label={__('Position', 'uplifters-site-builder-blocks')}
						value={position}
						options={[
							{ label: __('Floating, bottom right', 'uplifters-site-builder-blocks'), value: 'floating-right' },
							{ label: __('Floating, bottom left', 'uplifters-site-builder-blocks'), value: 'floating-left' },
							{ label: __('Inline, where the block is', 'uplifters-site-builder-blocks'), value: 'inline' },
						]}
						help={floating
							? __('Floating with one channel, the button opens it; with several, it opens a list of them. One floating block per page: when two float, the first one shows.', 'uplifters-site-builder-blocks')
							: __('Inline, every channel is a button of its own.', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ position: value })}
					/>

					<SelectControl
						label={__('Shape', 'uplifters-site-builder-blocks')}
						value={shape}
						options={[
							{ label: __('Circle (label in a card beside it)', 'uplifters-site-builder-blocks'), value: 'circle' },
							{ label: __('Pill (label inside)', 'uplifters-site-builder-blocks'), value: 'pill' },
						]}
						onChange={(value) => setAttributes({ shape: value })}
					/>

					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'buttonSize', size, 56, 40, 80)}

					{floating && (
						<>
							{rangeControl(__('Distance from the Side (px)', 'uplifters-site-builder-blocks'), 'offsetX', offsetX, 24, 0, 120)}
							{rangeControl(__('Distance from the Bottom (px)', 'uplifters-site-builder-blocks'), 'offsetY', offsetY, 24, 0, 240)}
						</>
					)}

					<SelectControl
						label={__('Colors', 'uplifters-site-builder-blocks')}
						value={colorScheme}
						options={[
							{ label: __('The channel\'s own (dark when it opens a list)', 'uplifters-site-builder-blocks'), value: 'brand' },
							{ label: __('Custom', 'uplifters-site-builder-blocks'), value: 'custom' },
						]}
						onChange={(value) => setAttributes({ colorScheme: value })}
					/>

					{custom && (
						<>
							{colorControl(__('Button', 'uplifters-site-builder-blocks'), 'bgColor', bgColor, '#111827')}
							{colorControl(pill ? __('Icon and Label', 'uplifters-site-builder-blocks') : __('Icon', 'uplifters-site-builder-blocks'), 'iconColor', iconColor, '#ffffff')}
						</>
					)}
				</PanelBody>

				{label.trim() !== '' && (
					<PanelBody
						title={__('Label', 'uplifters-site-builder-blocks')}
						initialOpen={false}
						opened={openStylesPanel === 'label'}
						onToggle={() => toggleStylesPanel('label')}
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

						{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'labelFontSize', labelFontSize, 15, 10, 24)}

						<SelectControl
							label={__('Weight', 'uplifters-site-builder-blocks')}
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

						{!pill && (
							<>
								{colorControl(__('Color', 'uplifters-site-builder-blocks'), 'labelColor', labelColor, '#111827')}
								{colorControl(__('Card Background', 'uplifters-site-builder-blocks'), 'labelBgColor', labelBgColor, '#ffffff')}
							</>
						)}
					</PanelBody>
				)}
			</InspectorControls>

			<div { ...blockProps }>
				{ site && usable.length === 0 && (
					<Notice
						status="warning"
						isDismissible={ false }
						className="uplifters-site-builder-blocks-chat-buttons__notice"
					>
						{ __(
							"Shown once a chosen channel has a value: the site's contact channels (the plugin's dashboard, Apps → Site & Store Builder → Contact channels), or one of its own in Channels.",
							'uplifters-site-builder-blocks'
						) }
						{ settingsLink && <> { settingsLink }</> }
					</Notice>
				)}

				{(floating || hiddenHere) && (
					<p className="uplifters-site-builder-blocks-chat-buttons__hint">
						{[
							position === 'floating-right' && __('Floats in the bottom right corner of the site.', 'uplifters-site-builder-blocks'),
							position === 'floating-left' && __('Floats in the bottom left corner of the site.', 'uplifters-site-builder-blocks'),
							menu && __('A click opens the list below.', 'uplifters-site-builder-blocks'),
							hiddenHere && __('Hidden on this device.', 'uplifters-site-builder-blocks'),
						].filter(Boolean).join(' ')}
					</p>
				)}

				{!floating && !single ? (
					<div className="uplifters-site-builder-blocks-chat-buttons__list is-inline" style={{ opacity: hiddenHere ? 0.4 : 1 }}>
						{(usable.length ? usable : rows).map((row) => channelLink(row, showNames))}
					</div>
				) : (
					<span
						className="uplifters-site-builder-blocks-chat-buttons__button"
						aria-hidden="true"
						style={{
							flexDirection: !pill && position === 'floating-right' ? 'row-reverse' : 'row',
							opacity: hiddenHere ? 0.4 : 1,
							...(pill ? { backgroundColor: bgColor, borderRadius: '999px', gap: '4px', paddingInlineEnd: label.trim() ? '20px' : 0, boxShadow: '0 6px 18px rgba(17,24,39,.2)' } : {}),
						}}
					>
						<span
							className="uplifters-site-builder-blocks-chat-buttons__icon"
							style={{
								width: `${size}px`,
								height: `${size}px`,
								color: iconColor,
								...(pill ? {} : { backgroundColor: bgColor, boxShadow: '0 6px 18px rgba(17,24,39,.2)' }),
							}}
						>
							{glyph(menu ? 'chat' : first, { width: '55%', height: '55%' })}
						</span>

						{label.trim() !== '' && (
							<span
								className="uplifters-site-builder-blocks-chat-buttons__text"
								style={{
									fontFamily: getFontFamilyCss(labelFontFamily),
									fontSize: `${labelFontSize}px`,
									fontWeight: labelFontWeight,
									...(pill
										? { color: iconColor }
										: { color: labelColor, backgroundColor: labelBgColor, maxWidth: '240px', padding: '8px 12px', borderRadius: '12px', boxShadow: '0 4px 14px rgba(17,24,39,.14)' }),
								}}
							>
								<span>{label}</span>
								{note.trim() !== '' && <span className="uplifters-site-builder-blocks-chat-buttons__note">{note}</span>}
							</span>
						)}
					</span>
				)}

				{menu && (
					<div className="uplifters-site-builder-blocks-chat-buttons__panel-preview" aria-hidden="true">
						<p className="uplifters-site-builder-blocks-chat-buttons__title">{panelTitle.trim() || __('How would you like to reach us?', 'uplifters-site-builder-blocks')}</p>
						<div className="uplifters-site-builder-blocks-chat-buttons__list">
							{usable.map((row) => channelLink(row))}
						</div>
					</div>
				)}

				{usable.some((row) => TAKES_MESSAGE.includes(row.type)) && message.trim() === '' && !site?.messages?.chat && (
					<p className="uplifters-site-builder-blocks-chat-buttons__hint">{__('WhatsApp, Messenger, SMS and email open with the default message.', 'uplifters-site-builder-blocks')}</p>
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="chat-buttons" /> : <Editor {...props} />;
}
