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

import { __ } from '@wordpress/i18n';
import {
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import { ResponsiveFontFamilyControl, getFontFamilyCss } from '../../../../../dev-focal/editor-panel/inspector-panel/fonts-family/font-family-control';
import { useGlobalResponsiveDevice } from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/responsive-device-register';
import { fetchStoreContact } from '../../api-requests';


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

// StoreContact::ICONS.
const ICONS = {
	phone: ['M3.654 1.328a.678.678 0 0 0-1.015-.063L1.605 2.3c-.483.484-.661 1.169-.45 1.77a17.6 17.6 0 0 0 4.168 6.608 17.6 17.6 0 0 0 6.608 4.168c.601.211 1.286.033 1.77-.45l1.034-1.034a.678.678 0 0 0-.063-1.015l-2.307-1.794a.68.68 0 0 0-.58-.122l-2.19.547a1.75 1.75 0 0 1-1.657-.459L5.482 8.062a1.75 1.75 0 0 1-.46-1.657l.548-2.19a.68.68 0 0 0-.122-.58zM1.884.511a1.745 1.745 0 0 1 2.612.163L6.29 2.98c.329.423.445.974.315 1.494l-.547 2.19a.68.68 0 0 0 .178.643l2.457 2.457a.68.68 0 0 0 .644.178l2.189-.547a1.75 1.75 0 0 1 1.494.315l2.306 1.794c.829.645.905 1.87.163 2.611l-1.034 1.034c-.74.74-1.846 1.065-2.877.702a18.6 18.6 0 0 1-7.01-4.42 18.6 18.6 0 0 1-4.42-7.009c-.362-1.03-.037-2.137.703-2.877z'],
	email: ['M0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v.217l7 4.2 7-4.2V4a1 1 0 0 0-1-1zm13 2.383-4.708 2.825L15 11.105zm-.034 6.876-5.64-3.471L8 9.583l-1.326-.795-5.64 3.47A1 1 0 0 0 2 13h12a1 1 0 0 0 .966-.741M1 11.105l4.708-2.897L1 5.383z'],
	address: ['M12.166 8.94c-.524 1.062-1.234 2.12-1.96 3.07A32 32 0 0 1 8 14.58a32 32 0 0 1-2.206-2.57c-.726-.95-1.436-2.008-1.96-3.07C3.304 7.867 3 6.862 3 6a5 5 0 0 1 10 0c0 .862-.305 1.867-.834 2.94M8 16s6-5.686 6-10A6 6 0 0 0 2 6c0 4.314 6 10 6 10', 'M8 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4m0 1a3 3 0 1 0 0-6 3 3 0 0 0 0 6'],
	hours: ['M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71z', 'M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16m7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0'],
};

const NAMES = {
	phone: __('Phone', 'uplifters-site-builder-blocks'),
	email: __('Email', 'uplifters-site-builder-blocks'),
	address: __('Address', 'uplifters-site-builder-blocks'),
	hours: __('Opening hours', 'uplifters-site-builder-blocks'),
};

const PLACEHOLDERS = {
	phone: '+1 202 555 0143',
	email: 'hello@example.com',
	address: __('12 Market Street, Springfield', 'uplifters-site-builder-blocks'),
	hours: __('Mon–Fri 9:00–18:00', 'uplifters-site-builder-blocks'),
};

const JUSTIFY = { left: 'flex-start', center: 'center', right: 'flex-end' };
const MARKS = { dot: '•', pipe: '|', line: '' };

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const { showIcons = true, useStoreAddress = false, separator = 'none' } = attributes;
	const items = Array.isArray(attributes.items) ? attributes.items.filter((item) => item && NAMES[item.type]) : [];

	const layout = getResponsiveValue(attributes, 'layout', device, 'inline');
	const alignment = getResponsiveValue(attributes, 'alignment', device, 'left');
	const gap = Number(getResponsiveValue(attributes, 'gap', device, 20));
	const iconSize = Number(getResponsiveValue(attributes, 'iconSize', device, 15));
	const iconColor = getResponsiveValue(attributes, 'iconColor', device, '');
	const textColor = getResponsiveValue(attributes, 'textColor', device, '#111827');
	const hoverColor = getResponsiveValue(attributes, 'hoverColor', device, '#2563eb');
	const separatorColor = getResponsiveValue(attributes, 'separatorColor', device, '#d1d5db');
	const fontFamily = getResponsiveValue(attributes, 'fontFamily', device, 'inherit');
	const fontSize = Number(getResponsiveValue(attributes, 'fontSize', device, 14)) || 14;
	const fontWeight = String(getResponsiveValue(attributes, 'fontWeight', device, '400'));

	const [store, setStore] = useState(null);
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
		let active = true;

		fetchStoreContact()
			.then((data) => active && setStore(data))
			.catch(() => active && setStore({ address: '' }));

		return () => {
			active = false;
		};
	}, []);

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 500', 'uplifters-site-builder-blocks'), color: '#6b7280' },
			{ name: __('Gray 300', 'uplifters-site-builder-blocks'), color: '#d1d5db' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
		],
		[]
	);

	const inline = layout === 'inline';

	const blockProps = useBlockProps({
		className: ['uplifters-site-builder-blocks-store-contact', 'uplifters-site-builder-blocks-store-contact--editor'].join(' '),
		style: {
			flexDirection: inline ? 'row' : 'column',
			justifyContent: inline ? JUSTIFY[alignment] : undefined,
			alignItems: inline ? 'center' : JUSTIFY[alignment],
			gap: inline ? `8px ${gap}px` : `${gap}px`,
			color: textColor,
			fontFamily: getFontFamilyCss(fontFamily),
			fontSize: `${fontSize}px`,
			fontWeight,
		},
	});

	const updateItem = (index, changes) => setAttributes({ items: items.map((item, position) => (position === index ? { ...item, ...changes } : item)) });

	const moveItem = (index, direction) => {
		const target = index + direction;

		if (target < 0 || target >= items.length) {
			return;
		}

		const next = items.slice();
		[next[index], next[target]] = [next[target], next[index]];
		setAttributes({ items: next });
	};

	const colorControl = (text, attributeName, value, fallback, clearable = false) => (
		<BaseControl>
			<BaseControl.VisualLabel>{text}</BaseControl.VisualLabel>
			<ColorPalette
				aria-label={text}
				colors={palette}
				value={value}
				onChange={(next) => setResponsiveValue(attributes, setAttributes, attributeName, device, next || fallback)}
				enableAlpha
				clearable={clearable}
			/>
		</BaseControl>
	);

	const rangeControl = (text, attributeName, value, fallback, min, max) => (
		<RangeControl
			label={text}
			value={value}
			onChange={(next) => {
				const number = Number(next);

				setResponsiveValue(attributes, setAttributes, attributeName, device, Number.isFinite(number) ? number : fallback);
			}}
			min={min}
			max={max}
			step={1}
		/>
	);

	// A phone or email left empty shows the site's, from Contact channels, as on the site.
	const channel = (item) => (item.type === 'phone' || item.type === 'email' ? store?.[item.type] || '' : '');
	const shown = items
		.filter((item) => item.show)
		.map((item) => ({
			...item,
			text: item.type === 'address' && useStoreAddress && store?.address ? store.address : item.value || channel(item) || PLACEHOLDERS[item.type],
			placeholder: !item.value && !channel(item) && !(item.type === 'address' && useStoreAddress && store?.address),
		}));

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Items', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'items'}
					onToggle={() => toggleSettingsPanel('items')}
				>
					{items.map((item, index) => (
						<div key={item.type} className="uplifters-site-builder-blocks-store-contact__item-control">
							<ToggleControl
								label={NAMES[item.type]}
								checked={Boolean(item.show)}
								onChange={(value) => updateItem(index, { show: Boolean(value) })}
							/>
							{ item.show &&
								! (
									item.type === 'address' && useStoreAddress
								) && (
									<TextControl
										label={ __(
											'Text',
											'uplifters-site-builder-blocks'
										) }
										value={ item.value || '' }
										placeholder={
											channel( item ) ||
											PLACEHOLDERS[ item.type ]
										}
										help={
											item.type === 'phone' ||
											item.type === 'email'
												? __(
														"Left empty, it is the site's, from Apps → Site & Store Builder → Contact channels, so a change there shows everywhere.",
														'uplifters-site-builder-blocks'
													)
												: undefined
										}
										type={
											({ email: 'email', phone: 'tel' })[item.type] ?? 'text'
										}
										onChange={ ( value ) =>
											updateItem( index, { value } )
										}
									/>
								) }
							{ item.show && item.type === 'address' && (
								<ToggleControl
									label={__('Use the Store Address', 'uplifters-site-builder-blocks')}
									help={store?.address ? store.address : __('Set it in WooCommerce → Settings → General.', 'uplifters-site-builder-blocks')}
									checked={Boolean(useStoreAddress)}
									onChange={(value) => setAttributes({ useStoreAddress: Boolean(value) })}
								/>
							)}
							<div className="uplifters-site-builder-blocks-store-contact__item-move">
								<Button size="small" variant="tertiary" disabled={index === 0} onClick={() => moveItem(index, -1)}>
									{__('Move up', 'uplifters-site-builder-blocks')}
								</Button>
								<Button size="small" variant="tertiary" disabled={index === items.length - 1} onClick={() => moveItem(index, 1)}>
									{__('Move down', 'uplifters-site-builder-blocks')}
								</Button>
							</div>
						</div>
					))}

					<ToggleControl
						label={__('Show Icons', 'uplifters-site-builder-blocks')}
						checked={Boolean(showIcons)}
						onChange={(value) => setAttributes({ showIcons: Boolean(value) })}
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
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'layout', device, value)}
					/>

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

					{rangeControl(__('Gap (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 20, 0, 80)}

					<SelectControl
						label={__('Separator', 'uplifters-site-builder-blocks')}
						value={separator}
						options={[
							{ label: __('None', 'uplifters-site-builder-blocks'), value: 'none' },
							{ label: __('Dot', 'uplifters-site-builder-blocks'), value: 'dot' },
							{ label: __('Bar', 'uplifters-site-builder-blocks'), value: 'pipe' },
							{ label: __('Line', 'uplifters-site-builder-blocks'), value: 'line' },
						]}
						help={__('Between items side by side.', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ separator: value })}
					/>

					{separator !== 'none' && colorControl(__('Separator Color', 'uplifters-site-builder-blocks'), 'separatorColor', separatorColor, '#d1d5db')}
				</PanelBody>

				<PanelBody
					title={__('Icons and Text', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'text'}
					onToggle={() => toggleStylesPanel('text')}
				>
					{showIcons && rangeControl(__('Icon Size (px)', 'uplifters-site-builder-blocks'), 'iconSize', iconSize, 15, 10, 40)}
					{showIcons && colorControl(__('Icon (empty: the text color)', 'uplifters-site-builder-blocks'), 'iconColor', iconColor, '', true)}
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'textColor', textColor, '#111827')}
					{colorControl(__('Link Hover', 'uplifters-site-builder-blocks'), 'hoverColor', hoverColor, '#2563eb')}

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
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'fontWeight', device, value)}
					/>
				</PanelBody>
			</InspectorControls>

			<ul {...blockProps}>
				{shown.length === 0 && <li className="uplifters-site-builder-blocks-store-contact__note">{__('Turn on an item in the block settings.', 'uplifters-site-builder-blocks')}</li>}
				{shown.map((item, index) => (
					<li key={item.type} className="uplifters-site-builder-blocks-store-contact__item" style={{ opacity: item.placeholder ? 0.55 : 1 }}>
						{inline && index > 0 && separator !== 'none' && (
							<span
								className={`uplifters-site-builder-blocks-store-contact__separator is-${separator}`}
								style={{ left: `${-gap / 2}px`, color: separatorColor, backgroundColor: separator === 'line' ? separatorColor : undefined }}
								aria-hidden="true"
							>
								{MARKS[separator]}
							</span>
						)}
						{showIcons && (
							<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false" style={{ width: `${iconSize}px`, height: `${iconSize}px`, color: iconColor || undefined }}>
								{ICONS[item.type].map((d) => (
									<path key={d} d={d} />
								))}
							</svg>
						)}
						<span
							onMouseEnter={(event) => item.type !== 'hours' && (event.currentTarget.style.color = hoverColor)}
							onMouseLeave={(event) => (event.currentTarget.style.color = '')}
						>
							{item.text}
						</span>
					</li>
				))}
			</ul>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="store-contact" /> : <Editor {...props} />;
}
