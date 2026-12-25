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
import { fetchMenus } from '../../../../site-builder/dev/api-requests/content-queries/menus';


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

// render.php's toggle icons.
const ICONS = {
	menu: 'M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5',
	text: 'M2 12.5a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7a.5.5 0 0 1-.5-.5m0-3a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5m0-3a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7a.5.5 0 0 1-.5-.5m0-3a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5',
	grid: 'M1 2.5A1.5 1.5 0 0 1 2.5 1h3A1.5 1.5 0 0 1 7 2.5v3A1.5 1.5 0 0 1 5.5 7h-3A1.5 1.5 0 0 1 1 5.5zM2.5 2a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5zm6.5.5A1.5 1.5 0 0 1 10.5 1h3A1.5 1.5 0 0 1 15 2.5v3A1.5 1.5 0 0 1 13.5 7h-3A1.5 1.5 0 0 1 9 5.5zm1.5-.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5zM1 10.5A1.5 1.5 0 0 1 2.5 9h3A1.5 1.5 0 0 1 7 10.5v3A1.5 1.5 0 0 1 5.5 15h-3A1.5 1.5 0 0 1 1 13.5zm1.5-.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5zm6.5.5A1.5 1.5 0 0 1 10.5 9h3a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 13.5zm1.5-.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5z',
};

const CLOSE = 'M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z';
const CHEVRON = 'M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708';

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		source = 'navigation',
		navigationId = 0,
		location = '',
		side = 'left',
		widthUnit = 'px',
		showClose = true,
		showToggle = true,
		toggleIcon = 'menu',
	} = attributes;

	const width = Number(getResponsiveValue(attributes, 'width', device, 360));
	const toggleSize = Number(getResponsiveValue(attributes, 'toggleSize', device, 24));
	const toggleColor = getResponsiveValue(attributes, 'toggleColor', device, '#111827');
	const drawerBgColor = getResponsiveValue(attributes, 'drawerBgColor', device, '#ffffff');
	const overlayColor = getResponsiveValue(attributes, 'overlayColor', device, '#111827');
	const overlayOpacity = Number(getResponsiveValue(attributes, 'overlayOpacity', device, 45));
	const itemColor = getResponsiveValue(attributes, 'itemColor', device, '#111827');
	const itemActiveColor = getResponsiveValue(attributes, 'itemActiveColor', device, '#2563eb');
	const dividerColor = getResponsiveValue(attributes, 'dividerColor', device, '#e5e7eb');
	const fontFamily = getResponsiveValue(attributes, 'fontFamily', device, 'inherit');
	const fontSize = Number(getResponsiveValue(attributes, 'fontSize', device, 16)) || 16;
	const fontWeight = String(getResponsiveValue(attributes, 'fontWeight', device, '500'));

	const [menu, setMenu] = useState(null);
	const [expanded, setExpanded] = useState(0);
	const [showDrawer, setShowDrawer] = useState(true);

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
			{ name: __('Gray 200', 'uplifters-site-builder-blocks'), color: '#e5e7eb' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
		],
		[]
	);

	const items = menu?.items || [];

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-off-canvas-menu',
			'uplifters-site-builder-blocks-off-canvas-menu--editor',
			`uplifters-site-builder-blocks-off-canvas-menu--device-${device}`,
		].join(' '),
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

	const sourceOptions =
		source === 'location'
			? (menu?.sources.locations || []).map((entry) => ({ label: entry.menu ? `${entry.title} (${entry.menu})` : `${entry.title} (${__('empty', 'uplifters-site-builder-blocks')})`, value: entry.slug }))
			: [{ label: __('Newest menu', 'uplifters-site-builder-blocks'), value: 0 }, ...(menu?.sources.navigation || []).map((entry) => ({ label: entry.title, value: entry.id }))];

	const drawerWidth = widthUnit === '%' ? `${Math.min(100, width)}%` : `${width}px`;

	return (
		<>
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
				</PanelBody>

				<PanelBody
					title={__('Buttons', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'buttons'}
					onToggle={() => toggleSettingsPanel('buttons')}
				>
					<ToggleControl
						label={__('Show Close Button', 'uplifters-site-builder-blocks')}
						checked={Boolean(showClose)}
						onChange={(value) => setAttributes({ showClose: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Show Menu Button', 'uplifters-site-builder-blocks')}
						help={__('Without it, a Navigation Menu\'s mobile button opens the drawer.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showToggle)}
						onChange={(value) => setAttributes({ showToggle: Boolean(value) })}
					/>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				{showToggle && (
					<PanelBody
						title={__('Menu Button', 'uplifters-site-builder-blocks')}
						initialOpen={false}
						opened={openStylesPanel === 'toggle'}
						onToggle={() => toggleStylesPanel('toggle')}
					>
						<SelectControl
							label={__('Icon', 'uplifters-site-builder-blocks')}
							value={toggleIcon}
							options={[
								{ label: __('Three lines', 'uplifters-site-builder-blocks'), value: 'menu' },
								{ label: __('Uneven lines', 'uplifters-site-builder-blocks'), value: 'text' },
								{ label: __('Grid', 'uplifters-site-builder-blocks'), value: 'grid' },
							]}
							onChange={(value) => setAttributes({ toggleIcon: value })}
						/>

						{rangeControl(__('Icon Size (px)', 'uplifters-site-builder-blocks'), 'toggleSize', toggleSize, 24, 12, 64)}
						{colorControl(__('Color', 'uplifters-site-builder-blocks'), 'toggleColor', toggleColor, '#111827')}
					</PanelBody>
				)}

				<PanelBody
					title={__('Drawer and Overlay', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'drawer'}
					onToggle={() => toggleStylesPanel('drawer')}
				>
					<SelectControl
						label={__('Side', 'uplifters-site-builder-blocks')}
						value={side}
						options={[
							{ label: __('Left', 'uplifters-site-builder-blocks'), value: 'left' },
							{ label: __('Right', 'uplifters-site-builder-blocks'), value: 'right' },
						]}
						onChange={(value) => setAttributes({ side: value })}
					/>

					<SelectControl
						label={__('Width In', 'uplifters-site-builder-blocks')}
						value={widthUnit}
						options={[
							{ label: __('Pixels', 'uplifters-site-builder-blocks'), value: 'px' },
							{ label: __('Percent of the screen', 'uplifters-site-builder-blocks'), value: '%' },
						]}
						onChange={(value) => setAttributes({ widthUnit: value })}
					/>

					{rangeControl(widthUnit === '%' ? __('Width (%)', 'uplifters-site-builder-blocks') : __('Width (px)', 'uplifters-site-builder-blocks'), 'width', width, 360, 10, widthUnit === '%' ? 100 : 800)}
					{colorControl(__('Drawer Background', 'uplifters-site-builder-blocks'), 'drawerBgColor', drawerBgColor, '#ffffff')}
					{colorControl(__('Overlay', 'uplifters-site-builder-blocks'), 'overlayColor', overlayColor, '#111827')}
					{rangeControl(__('Overlay Opacity (%)', 'uplifters-site-builder-blocks'), 'overlayOpacity', overlayOpacity, 45, 0, 100)}
				</PanelBody>

				<PanelBody
					title={__('Menu Items', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'menuItems'}
					onToggle={() => toggleStylesPanel('menuItems')}
				>
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'itemColor', itemColor, '#111827')}
					{colorControl(__('Current Page', 'uplifters-site-builder-blocks'), 'itemActiveColor', itemActiveColor, '#2563eb')}
					{colorControl(__('Dividers', 'uplifters-site-builder-blocks'), 'dividerColor', dividerColor, '#e5e7eb')}

					<ResponsiveFontFamilyControl
						label={__('Font Family', 'uplifters-site-builder-blocks')}
						device={device}
						attributes={attributes}
						setAttributes={setAttributes}
						attributeName="fontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>

					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'fontSize', fontSize, 16, 10, 30)}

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

			<div {...blockProps}>
				<button
					type="button"
					className="uplifters-site-builder-blocks-off-canvas-menu__toggle"
					style={{ color: toggleColor, opacity: showToggle ? 1 : 0.4 }}
					onClick={() => setShowDrawer((value) => !value)}
					aria-label={__('Show or hide the drawer preview', 'uplifters-site-builder-blocks')}
				>
					<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false" style={{ width: `${toggleSize}px`, height: `${toggleSize}px` }}>
						<path d={ICONS[toggleIcon] || ICONS.menu} />
					</svg>
				</button>

				{showDrawer && (
					<div className="uplifters-site-builder-blocks-off-canvas-menu__stage" style={{ backgroundColor: `color-mix(in srgb, ${overlayColor} ${overlayOpacity}%, transparent)`, justifyContent: side === 'right' ? 'flex-end' : 'flex-start' }}>
						<div
							className="uplifters-site-builder-blocks-off-canvas-menu__drawer"
							style={{ width: drawerWidth, backgroundColor: drawerBgColor, color: itemColor, fontFamily: getFontFamilyCss(fontFamily), fontSize: `${fontSize}px`, fontWeight }}
						>
							{showClose && (
								<div className="uplifters-site-builder-blocks-off-canvas-menu__head">
									<span className="uplifters-site-builder-blocks-off-canvas-menu__close">
										<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
											<path d={CLOSE} />
										</svg>
									</span>
								</div>
							)}
							<div className="uplifters-site-builder-blocks-off-canvas-menu__nav">
								{!menu && <Spinner />}
								{menu && items.length === 0 && (
									<p className="uplifters-site-builder-blocks-off-canvas-menu__empty">{__('This menu has no items yet.', 'uplifters-site-builder-blocks')}</p>
								)}
								<ul className="uplifters-site-builder-blocks-off-canvas-menu__list">
									{items.map((item, index) => (
										<li key={`${item.label}-${index}`} style={{ borderColor: dividerColor }}>
											<span className="uplifters-site-builder-blocks-off-canvas-menu__row">
												<span className="uplifters-site-builder-blocks-off-canvas-menu__link" style={{ color: item.current || item.ancestor ? itemActiveColor : itemColor }}>{item.label}</span>
												{item.children?.length > 0 && (
													<button type="button" className={`uplifters-site-builder-blocks-off-canvas-menu__expand${expanded === index ? ' is-open' : ''}`} onClick={() => setExpanded(expanded === index ? -1 : index)}>
														<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
															<path d={CHEVRON} />
														</svg>
													</button>
												)}
											</span>
											{expanded === index && item.children?.length > 0 && (
												<ul className="uplifters-site-builder-blocks-off-canvas-menu__sub">
													{item.children.map((child, childIndex) => (
														<li key={`${child.label}-${childIndex}`}>
															<span className="uplifters-site-builder-blocks-off-canvas-menu__link is-sub" style={{ color: child.current ? itemActiveColor : itemColor }}>{child.label}</span>
														</li>
													))}
												</ul>
											)}
										</li>
									))}
								</ul>
							</div>
						</div>
					</div>
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="off-canvas-menu" /> : <Editor {...props} />;
}
