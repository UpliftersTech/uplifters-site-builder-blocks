import './editor.scss';
import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import {
	InspectorControls,
	BlockControls,
	JustifyContentControl,
	useBlockProps,
} from '@wordpress/block-editor';

import {
	PanelBody,
	ToggleControl,
	RangeControl,
	BaseControl,
	SelectControl,
	Spinner,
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
import { fetchMenus } from '../../api-requests';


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

const SHADOWS = {
	none: 'none',
	soft: '0 4px 14px rgba(17,24,39,.08)',
	strong: '0 10px 30px rgba(17,24,39,.16)',
};

const JUSTIFY = { left: 'flex-start', center: 'center', right: 'flex-end' };

// The editor canvas widths the responsive preview uses.
const DEVICE_WIDTH = { desktop: 1280, tablet: 1024, mobile: 390 };

const BURGER = 'M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5';
const CHEVRON = 'M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708';

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		source = 'navigation',
		navigationId = 0,
		location = '',
		openOn = 'hover',
		mobileBreakpoint = 1024,
		mobileBehavior = 'offcanvas',
		showBadges = true,
		dropdownShadow = 'soft',
	} = attributes;

	const alignment = getResponsiveValue(attributes, 'alignment', device, 'left');
	const itemGap = Number(getResponsiveValue(attributes, 'itemGap', device, 28));
	const itemPaddingY = Number(getResponsiveValue(attributes, 'itemPaddingY', device, 10));
	const linkColor = getResponsiveValue(attributes, 'linkColor', device, '#111827');
	const hoverColor = getResponsiveValue(attributes, 'hoverColor', device, '#2563eb');
	const activeColor = getResponsiveValue(attributes, 'activeColor', device, '#2563eb');
	const dropdownBgColor = getResponsiveValue(attributes, 'dropdownBgColor', device, '#ffffff');
	const dropdownLinkColor = getResponsiveValue(attributes, 'dropdownLinkColor', device, '#374151');
	const dropdownWidth = Number(getResponsiveValue(attributes, 'dropdownWidth', device, 220));
	const dropdownRadius = Number(getResponsiveValue(attributes, 'dropdownRadius', device, 10));
	const badgeNewBgColor = getResponsiveValue(attributes, 'badgeNewBgColor', device, '#2563eb');
	const badgeSaleBgColor = getResponsiveValue(attributes, 'badgeSaleBgColor', device, '#dc2626');
	const badgeTextColor = getResponsiveValue(attributes, 'badgeTextColor', device, '#ffffff');
	const toggleColor = getResponsiveValue(attributes, 'toggleColor', device, '#111827');
	const fontFamily = getResponsiveValue(attributes, 'fontFamily', device, 'inherit');
	const fontSize = Number(getResponsiveValue(attributes, 'fontSize', device, 15)) || 15;
	const fontWeight = String(getResponsiveValue(attributes, 'fontWeight', device, '500'));

	const [menu, setMenu] = useState(null);
	const [hovered, setHovered] = useState(-1);
	// The current page (and its parents) in the current color, the hovered item in the hover color.
	const colorOf = (item, index) => {
		if (item.current || item.ancestor) { return activeColor; }
		return hovered === index ? hoverColor : linkColor;
	};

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

		setMenu(null);
		fetchMenus({ source, navigationId, location, depth: 3 })
			.then((data) => active && setMenu(data))
			.catch(() => active && setMenu({ sources: { navigation: [], locations: [] }, items: [] }));

		return () => {
			active = false;
		};
	}, [source, navigationId, location]);

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 700', 'uplifters-site-builder-blocks'), color: '#374151' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
			{ name: __('Red 600', 'uplifters-site-builder-blocks'), color: '#dc2626' },
		],
		[]
	);

	const narrow = DEVICE_WIDTH[device] <= Number(mobileBreakpoint);
	const items = menu?.items || [];

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-navigation-menu',
			'uplifters-site-builder-blocks-navigation-menu--editor',
			`uplifters-site-builder-blocks-navigation-menu--device-${device}`,
		].join(' '),
		style: {
			justifyContent: JUSTIFY[alignment],
			fontFamily: getFontFamilyCss(fontFamily),
			fontSize: `${fontSize}px`,
			fontWeight,
		},
	});

	const colorControl = (text, attributeName, value, fallback) => (
		<BaseControl>
			<BaseControl.VisualLabel>{text}</BaseControl.VisualLabel>
			<ColorPalette
				aria-label={text}
				colors={palette}
				value={value}
				onChange={(next) =>
					setResponsiveValue(attributes, setAttributes, attributeName, device, next || fallback)
				}
				enableAlpha
			/>
		</BaseControl>
	);

	const rangeControl = (text, attributeName, value, fallback, min, max) => (
		<RangeControl
			label={text}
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

	const badge = (item) =>
		showBadges && (item.badge === 'new' || item.badge === 'sale') ? (
			<span
				className="uplifters-site-builder-blocks-navigation-menu__badge"
				style={{ backgroundColor: item.badge === 'new' ? badgeNewBgColor : badgeSaleBgColor, color: badgeTextColor }}
			>
				{item.badge === 'new' ? __('New', 'uplifters-site-builder-blocks') : __('Sale', 'uplifters-site-builder-blocks')}
			</span>
		) : null;

	const chevron = (
		<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
			<path d={CHEVRON} />
		</svg>
	);

	const sourceOptions =
		source === 'location'
			? (menu?.sources.locations || []).map((entry) => ({ label: entry.menu ? `${entry.title} (${entry.menu})` : `${entry.title} (${__('empty', 'uplifters-site-builder-blocks')})`, value: entry.slug }))
			: [{ label: __('Newest menu', 'uplifters-site-builder-blocks'), value: 0 }, ...(menu?.sources.navigation || []).map((entry) => ({ label: entry.title, value: entry.id }))];

	return (
		<>
			<BlockControls group="block">
				<JustifyContentControl
					allowedControls={['left', 'center', 'right']}
					value={alignment}
					onChange={(value) => setResponsiveValue(attributes, setAttributes, 'alignment', device, value || 'left')}
				/>
			</BlockControls>

			<InspectorControls group="settings">
				<PanelBody
					title={__('Menu', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'menu'}
					onToggle={() => toggleSettingsPanel('menu')}
				>
					<SelectControl
						label={__('Menu Type', 'uplifters-site-builder-blocks')}
						value={source}
						options={[
							{ label: __('Block menu (Site Editor)', 'uplifters-site-builder-blocks'), value: 'navigation' },
							{ label: __('Classic menu location', 'uplifters-site-builder-blocks'), value: 'location' },
						]}
						onChange={(value) => setAttributes({ source: value })}
					/>

					{source === 'location' ? (
						<SelectControl
							label={__('Location', 'uplifters-site-builder-blocks')}
							value={location}
							options={[{ label: __('Choose a location', 'uplifters-site-builder-blocks'), value: '' }, ...sourceOptions]}
							onChange={(value) => setAttributes({ location: value })}
						/>
					) : (
						<SelectControl
							label={__('Menu', 'uplifters-site-builder-blocks')}
							value={navigationId}
							options={sourceOptions}
							onChange={(value) => setAttributes({ navigationId: Number(value) || 0 })}
						/>
					)}

					<ToggleControl
						label={__('Show Item Badges', 'uplifters-site-builder-blocks')}
						help={__('Give a menu item the CSS class uplifters-site-builder-blocks-badge-new or uplifters-site-builder-blocks-badge-sale to show a New or Sale badge.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showBadges)}
						onChange={(value) => setAttributes({ showBadges: Boolean(value) })}
					/>
				</PanelBody>

				<PanelBody
					title={__('Submenus and Mobile', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'submenusMobile'}
					onToggle={() => toggleSettingsPanel('submenusMobile')}
				>
					<SelectControl
						label={__('Open Submenus On', 'uplifters-site-builder-blocks')}
						value={openOn}
						options={[
							{ label: __('Hover', 'uplifters-site-builder-blocks'), value: 'hover' },
							{ label: __('Click', 'uplifters-site-builder-blocks'), value: 'click' },
						]}
						help={__('Touch screens always open them with a tap.', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ openOn: value })}
					/>

					<RangeControl
						label={__('Mobile Breakpoint (px)', 'uplifters-site-builder-blocks')}
						value={Number(mobileBreakpoint)}
						onChange={(value) => setAttributes({ mobileBreakpoint: Number(value) || 1024 })}
						min={0}
						max={1600}
						step={1}
					/>

					<SelectControl
						label={__('On Mobile', 'uplifters-site-builder-blocks')}
						value={mobileBehavior}
						options={[
							{ label: __('Open the Off-canvas Menu', 'uplifters-site-builder-blocks'), value: 'offcanvas' },
							{ label: __('Fold the list open', 'uplifters-site-builder-blocks'), value: 'collapse' },
						]}
						help={__('Below the breakpoint the menu becomes a button. Without an Off-canvas Menu on the page the list folds open under it.', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ mobileBehavior: value })}
					/>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Links', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'links'}
					onToggle={() => toggleStylesPanel('links')}
				>
					{colorControl(__('Link', 'uplifters-site-builder-blocks'), 'linkColor', linkColor, '#111827')}
					{colorControl(__('Hover', 'uplifters-site-builder-blocks'), 'hoverColor', hoverColor, '#2563eb')}
					{colorControl(__('Current Page', 'uplifters-site-builder-blocks'), 'activeColor', activeColor, '#2563eb')}
					{rangeControl(__('Space Between Items (px)', 'uplifters-site-builder-blocks'), 'itemGap', itemGap, 28, 0, 80)}
					{rangeControl(__('Item Padding (px)', 'uplifters-site-builder-blocks'), 'itemPaddingY', itemPaddingY, 10, 0, 40)}
					{colorControl(__('Menu Button', 'uplifters-site-builder-blocks'), 'toggleColor', toggleColor, '#111827')}
				</PanelBody>

				<PanelBody
					title={__('Dropdowns', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'dropdowns'}
					onToggle={() => toggleStylesPanel('dropdowns')}
				>
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'dropdownBgColor', dropdownBgColor, '#ffffff')}
					{colorControl(__('Links', 'uplifters-site-builder-blocks'), 'dropdownLinkColor', dropdownLinkColor, '#374151')}
					{rangeControl(__('Width (px)', 'uplifters-site-builder-blocks'), 'dropdownWidth', dropdownWidth, 220, 140, 480)}
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'dropdownRadius', dropdownRadius, 10, 0, 32)}

					<SelectControl
						label={__('Shadow', 'uplifters-site-builder-blocks')}
						value={dropdownShadow}
						options={[
							{ label: __('None', 'uplifters-site-builder-blocks'), value: 'none' },
							{ label: __('Soft', 'uplifters-site-builder-blocks'), value: 'soft' },
							{ label: __('Strong', 'uplifters-site-builder-blocks'), value: 'strong' },
						]}
						onChange={(value) => setAttributes({ dropdownShadow: value })}
					/>
				</PanelBody>

				{showBadges && (
					<PanelBody
						title={__('Badges', 'uplifters-site-builder-blocks')}
						initialOpen={false}
						opened={openStylesPanel === 'badges'}
						onToggle={() => toggleStylesPanel('badges')}
					>
						{colorControl(__('New', 'uplifters-site-builder-blocks'), 'badgeNewBgColor', badgeNewBgColor, '#2563eb')}
						{colorControl(__('Sale', 'uplifters-site-builder-blocks'), 'badgeSaleBgColor', badgeSaleBgColor, '#dc2626')}
						{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'badgeTextColor', badgeTextColor, '#ffffff')}
					</PanelBody>
				)}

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

					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'fontSize', fontSize, 15, 10, 30)}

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

			<nav {...blockProps}>
				{!menu && <Spinner />}

				{menu && items.length === 0 && (
					<p className="uplifters-site-builder-blocks-navigation-menu__note">
						{__('This menu has no items yet. Pick another menu, or add items in Appearance → Editor → Navigation (block menus) or Appearance → Menus (classic menus).', 'uplifters-site-builder-blocks')}
					</p>
				)}

				{menu && items.length > 0 && narrow && (
					<span className="uplifters-site-builder-blocks-navigation-menu__toggle" style={{ color: toggleColor }}>
						<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
							<path d={BURGER} />
						</svg>
					</span>
				)}

				{menu && items.length > 0 && !narrow && (
					<ul className="uplifters-site-builder-blocks-navigation-menu__list" style={{ gap: `0 ${itemGap}px`, justifyContent: JUSTIFY[alignment] }} onMouseLeave={() => setHovered(-1)}>
						{items.map((item, index) => (
							<li key={`${item.label}-${index}`} className="uplifters-site-builder-blocks-navigation-menu__item" onMouseEnter={() => setHovered(index)}>
								<span className="uplifters-site-builder-blocks-navigation-menu__row">
									<span
										className="uplifters-site-builder-blocks-navigation-menu__link"
										style={{
											paddingTop: `${itemPaddingY}px`,
											paddingBottom: `${itemPaddingY}px`,
											color: colorOf(item, index),
										}}
									>
										{item.label}
										{badge(item)}
									</span>
									{item.children?.length > 0 && <span className="uplifters-site-builder-blocks-navigation-menu__chevron" style={{ color: linkColor }}>{chevron}</span>}
								</span>

								{hovered === index && item.children?.length > 0 && (
									<ul
										className="uplifters-site-builder-blocks-navigation-menu__sub"
										style={{ width: `${dropdownWidth}px`, backgroundColor: dropdownBgColor, borderRadius: `${dropdownRadius}px`, boxShadow: SHADOWS[dropdownShadow] }}
									>
										{item.children.map((child, childIndex) => (
											<li key={`${child.label}-${childIndex}`}>
												<span className="uplifters-site-builder-blocks-navigation-menu__sub-link" style={{ color: child.current ? activeColor : dropdownLinkColor }}>
													{child.label}
													{badge(child)}
													{child.children?.length > 0 && <span className="uplifters-site-builder-blocks-navigation-menu__chevron is-side">{chevron}</span>}
												</span>
											</li>
										))}
									</ul>
								)}
							</li>
						))}
					</ul>
				)}
			</nav>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="navigation-menu" /> : <Editor {...props} />;
}
