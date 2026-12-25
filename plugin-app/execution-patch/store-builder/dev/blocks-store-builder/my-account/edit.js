import './editor.scss';
import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import {
	InspectorControls,
	BlockControls,
	InnerBlocks,
	useBlockProps,
} from '@wordpress/block-editor';

import {
	PanelBody,
	ToggleControl,
	RangeControl,
	BaseControl,
	SelectControl,
	ToolbarGroup,
	ToolbarButton,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { __, _n, sprintf } from '@wordpress/i18n';
import {
	createInterpolateElement,
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import { ResponsiveFontFamilyControl, getFontFamilyCss } from '../../../../../dev-focal/editor-panel/inspector-panel/fonts-family/font-family-control';
import { useGlobalResponsiveDevice } from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/responsive-device-register';
import { fetchMyAccountPreview } from '../../api-requests';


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

// OrderStatus::COLORS.
const STATUS_COLORS = {
	pending: '#b45309',
	processing: '#1d4ed8',
	'on-hold': '#7c3aed',
	completed: '#15803d',
	cancelled: '#b91c1c',
	other: '#4b5563',
};

// WooCommerce's default menu, shown until the store's own loads.
const SAMPLE_ITEMS = [
	{ key: 'dashboard', label: __('Dashboard', 'uplifters-site-builder-blocks'), icon: [] },
	{ key: 'orders', label: __('Orders', 'uplifters-site-builder-blocks'), icon: [] },
	{ key: 'downloads', label: __('Downloads', 'uplifters-site-builder-blocks'), icon: [] },
	{ key: 'edit-address', label: __('Addresses', 'uplifters-site-builder-blocks'), icon: [] },
	{ key: 'edit-account', label: __('Account details', 'uplifters-site-builder-blocks'), icon: [] },
	{ key: 'customer-logout', label: __('Log out', 'uplifters-site-builder-blocks'), icon: [] },
];

const SAMPLE_ORDER = {
	number: '1024',
	date: __('October 20, 2026', 'uplifters-site-builder-blocks'),
	status: __('Processing', 'uplifters-site-builder-blocks'),
	group: 'processing',
	total: '$84.00',
	items: 3,
};

const TEMPLATE = [['uplifters-site-builder-blocks/login-register-form', {}]];

const Icon = ({ paths }) =>
	paths.length ? (
		<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
			{paths.map((d) => (
				<path key={d} d={d} />
			))}
		</svg>
	) : null;

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		navLayout = 'sidebar',
		showIcons = true,
		showLatestOrder = true,
		showQuickLinks = true,
		cardShadow = 'none',
		tableStyle = 'lined',
	} = attributes;

	const navWidth = Number(getResponsiveValue(attributes, 'navWidth', device, 260));
	const gap = Number(getResponsiveValue(attributes, 'gap', device, 32));
	const navBgColor = getResponsiveValue(attributes, 'navBgColor', device, '#f9fafb');
	const navBorderColor = getResponsiveValue(attributes, 'navBorderColor', device, '#e5e7eb');
	const navTextColor = getResponsiveValue(attributes, 'navTextColor', device, '#374151');
	const navHoverBgColor = getResponsiveValue(attributes, 'navHoverBgColor', device, '#f3f4f6');
	const navActiveBgColor = getResponsiveValue(attributes, 'navActiveBgColor', device, '#111827');
	const navActiveTextColor = getResponsiveValue(attributes, 'navActiveTextColor', device, '#ffffff');
	const navRadius = Number(getResponsiveValue(attributes, 'navRadius', device, 10));
	const cardBgColor = getResponsiveValue(attributes, 'cardBgColor', device, '#ffffff');
	const cardBorderColor = getResponsiveValue(attributes, 'cardBorderColor', device, '#e5e7eb');
	const cardRadius = Number(getResponsiveValue(attributes, 'cardRadius', device, 12));
	const tableHeaderBgColor = getResponsiveValue(attributes, 'tableHeaderBgColor', device, '#f9fafb');
	const tableBorderColor = getResponsiveValue(attributes, 'tableBorderColor', device, '#e5e7eb');
	const accentColor = getResponsiveValue(attributes, 'accentColor', device, '#111827');
	const buttonTextColor = getResponsiveValue(attributes, 'buttonTextColor', device, '#ffffff');
	const buttonRadius = Number(getResponsiveValue(attributes, 'buttonRadius', device, 8));
	const textColor = getResponsiveValue(attributes, 'textColor', device, '#111827');
	const mutedColor = getResponsiveValue(attributes, 'mutedColor', device, '#6b7280');
	const headingFontFamily = getResponsiveValue(attributes, 'headingFontFamily', device, 'inherit');
	const headingFontSize = Number(getResponsiveValue(attributes, 'headingFontSize', device, 20)) || 20;
	const headingFontWeight = String(getResponsiveValue(attributes, 'headingFontWeight', device, '700'));
	const fontFamily = getResponsiveValue(attributes, 'fontFamily', device, 'inherit');
	const fontSize = Number(getResponsiveValue(attributes, 'fontSize', device, 15)) || 15;

	const [store, setStore] = useState(null);
	const [view, setView] = useState('in');
	const [hovered, setHovered] = useState('');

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

		fetchMyAccountPreview()
			.then((data) => active && setStore(data))
			.catch(() => active && setStore({ items: SAMPLE_ITEMS, name: '', latest: null }));

		return () => {
			active = false;
		};
	}, []);

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 700', 'uplifters-site-builder-blocks'), color: '#374151' },
			{ name: __('Gray 500', 'uplifters-site-builder-blocks'), color: '#6b7280' },
			{ name: __('Gray 200', 'uplifters-site-builder-blocks'), color: '#e5e7eb' },
			{ name: __('Gray 50', 'uplifters-site-builder-blocks'), color: '#f9fafb' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
		],
		[]
	);

	const items = store?.items?.length ? store.items : SAMPLE_ITEMS;
	const order = store ? store.latest || SAMPLE_ORDER : SAMPLE_ORDER;
	const name = store?.name || __('Alex', 'uplifters-site-builder-blocks');
	const cards = navLayout === 'cards';
	const sidebar = navLayout === 'sidebar' && device !== 'mobile';

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-my-account',
			'uplifters-site-builder-blocks-my-account--editor',
			`uplifters-site-builder-blocks-my-account--device-${device}`,
			`is-nav-${navLayout}`,
		].join(' '),
		style: { color: textColor, fontFamily: getFontFamilyCss(fontFamily), fontSize: `${fontSize}px` },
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

	const card = {
		backgroundColor: cardBgColor,
		borderColor: cardBorderColor,
		borderRadius: `${cardRadius}px`,
		boxShadow: SHADOWS[cardShadow] || 'none',
	};

	const heading = {
		color: textColor,
		fontFamily: getFontFamilyCss(headingFontFamily),
		fontSize: `${headingFontSize}px`,
		fontWeight: headingFontWeight,
	};

	const statusColor = STATUS_COLORS[order.group] || STATUS_COLORS.other;
	const links = items.filter((item) => item.key !== 'dashboard' && (cards || item.key !== 'customer-logout'));

	const nav = (
		<nav className="uplifters-site-builder-blocks-my-account__nav" style={{ backgroundColor: navBgColor, borderColor: navBorderColor, borderRadius: `${navRadius}px` }}>
			<ul className={`uplifters-site-builder-blocks-my-account__nav-list${sidebar ? ' is-vertical' : ''}`}>
				{items.map((item, index) => {
					const current = index === 0;
					const hoverBg = hovered === item.key ? navHoverBgColor : 'transparent';

					return (
						<li key={item.key}>
							<span
								className="uplifters-site-builder-blocks-my-account__nav-link"
								onMouseEnter={() => setHovered(item.key)}
								onMouseLeave={() => setHovered('')}
								style={{
									color: current ? navActiveTextColor : navTextColor,
									backgroundColor: current ? navActiveBgColor : hoverBg,
									borderRadius: `${Math.max(0, navRadius - 4)}px`,
									fontWeight: current ? 600 : 500,
								}}
							>
								{showIcons && <Icon paths={item.icon} />}
								<span>{item.label}</span>
							</span>
						</li>
					);
				})}
			</ul>
		</nav>
	);

	const dashboard = (
		<div className="uplifters-site-builder-blocks-my-account__dashboard">
			<p className="uplifters-site-builder-blocks-my-account__greeting">
				{createInterpolateElement(
					/* translators: <name/>: the customer's display name; <a>: the log out link. */
					__('Hello <name/> (not <name/>? <a>Log out</a>)', 'uplifters-site-builder-blocks'),
					{
						name: <strong>{name}</strong>,
						a: <span style={{ color: accentColor, textDecoration: 'underline' }} />,
					}
				)}
			</p>

			{showLatestOrder && (
				<section className="uplifters-site-builder-blocks-my-account__latest" style={card}>
					<h2 className="uplifters-site-builder-blocks-my-account__title" style={heading}>{__('Latest order', 'uplifters-site-builder-blocks')}</h2>
					<div className="uplifters-site-builder-blocks-my-account__order-head">
						<strong>
							{sprintf(
								/* translators: %s: order number. */
								__('Order #%s', 'uplifters-site-builder-blocks'),
								order.number
							)}
						</strong>
						<span className="uplifters-site-builder-blocks-my-account__status" style={{ color: statusColor, backgroundColor: `color-mix(in srgb, ${statusColor} 12%, transparent)` }}>
							{order.status}
						</span>
					</div>
					<p className="uplifters-site-builder-blocks-my-account__order-meta" style={{ color: mutedColor }}>
						{order.date} · {sprintf(
							/* translators: %d: number of items. */
							_n('%d item', '%d items', order.items, 'uplifters-site-builder-blocks'),
							order.items
						)} · {order.total}
					</p>
					<span className="uplifters-site-builder-blocks-my-account__button" style={{ backgroundColor: accentColor, color: buttonTextColor, borderRadius: `${buttonRadius}px` }}>
						{__('View order', 'uplifters-site-builder-blocks')}
					</span>
				</section>
			)}

			{(cards || showQuickLinks) && links.length > 0 && (
				<ul className={`uplifters-site-builder-blocks-my-account__links${cards ? ' is-menu' : ''}`}>
					{links.map((item) => (
						<li key={item.key}>
							<span className="uplifters-site-builder-blocks-my-account__link" style={{ ...card, color: textColor }}>
								{showIcons && <Icon paths={item.icon} />}
								<span>{item.label}</span>
							</span>
						</li>
					))}
				</ul>
			)}

			{!cards && (
				<div className="uplifters-site-builder-blocks-my-account__table-sample">
					<p className="uplifters-site-builder-blocks-my-account__table-note" style={{ color: mutedColor }}>
						{__('Orders, downloads and other tables:', 'uplifters-site-builder-blocks')}
					</p>
					<table
						className={`uplifters-site-builder-blocks-my-account__table is-${tableStyle}`}
						style={tableStyle === 'boxed' ? { border: `1px solid ${tableBorderColor}`, borderRadius: `${cardRadius}px` } : undefined}
					>
						<thead>
							<tr>
								{[__('Order', 'uplifters-site-builder-blocks'), __('Date', 'uplifters-site-builder-blocks'), __('Status', 'uplifters-site-builder-blocks'), __('Total', 'uplifters-site-builder-blocks')].map((label) => (
									<th key={label} style={{ backgroundColor: tableHeaderBgColor, borderColor: tableBorderColor }}>{label}</th>
								))}
							</tr>
						</thead>
						<tbody>
							{[0, 1].map((row) => (
								<tr key={row}>
									{[`#${Number(order.number) - row || order.number}`, order.date, order.status, order.total].map((cell, index) => (
										<td
											key={index}
											style={{
												borderColor: tableBorderColor,
												backgroundColor: tableStyle === 'striped' && row === 1 ? tableHeaderBgColor : undefined,
												borderBottomWidth: tableStyle === 'striped' ? 0 : undefined,
											}}
										>
											{cell}
										</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</div>
	);

	return (
		<>
			<BlockControls>
				<ToolbarGroup>
					<ToolbarButton isPressed={view === 'in'} onClick={() => setView('in')}>
						{__('Logged in', 'uplifters-site-builder-blocks')}
					</ToolbarButton>
					<ToolbarButton isPressed={view === 'out'} onClick={() => setView('out')}>
						{__('Logged out', 'uplifters-site-builder-blocks')}
					</ToolbarButton>
				</ToolbarGroup>
			</BlockControls>

			<InspectorControls group="settings">
				<PanelBody
					title={__('Navigation', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'navigation'}
					onToggle={() => toggleSettingsPanel('navigation')}
				>
					<ToggleControl
						label={__('Show Icons', 'uplifters-site-builder-blocks')}
						checked={Boolean(showIcons)}
						onChange={(value) => setAttributes({ showIcons: Boolean(value) })}
					/>
				</PanelBody>

				<PanelBody
					title={__('Dashboard', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'dashboard'}
					onToggle={() => toggleSettingsPanel('dashboard')}
				>
					<ToggleControl
						label={__('Latest Order', 'uplifters-site-builder-blocks')}
						checked={Boolean(showLatestOrder)}
						onChange={(value) => setAttributes({ showLatestOrder: Boolean(value) })}
					/>

					{!cards && (
						<ToggleControl
							label={__('Quick Links', 'uplifters-site-builder-blocks')}
							checked={Boolean(showQuickLinks)}
							onChange={(value) => setAttributes({ showQuickLinks: Boolean(value) })}
						/>
					)}

					<p className="uplifters-site-builder-blocks-my-account__panel-help">
						{__('Place this block on the My Account page. Its pages, endpoints from other plugins included, are WooCommerce\'s own. Logged out, it shows the blocks inside it: switch the toolbar to "Logged out" to edit them.', 'uplifters-site-builder-blocks')}
					</p>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Navigation', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'navigation'}
					onToggle={() => toggleStylesPanel('navigation')}
				>
					<SelectControl
						label={__('Layout', 'uplifters-site-builder-blocks')}
						value={navLayout}
						options={[
							{ label: __('Sidebar', 'uplifters-site-builder-blocks'), value: 'sidebar' },
							{ label: __('Tabs', 'uplifters-site-builder-blocks'), value: 'tabs' },
							{ label: __('Dashboard cards', 'uplifters-site-builder-blocks'), value: 'cards' },
						]}
						help={cards ? __('The dashboard shows the account pages as cards; the other pages show them as tabs.', 'uplifters-site-builder-blocks') : undefined}
						onChange={(value) => setAttributes({ navLayout: value })}
					/>

					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'navBgColor', navBgColor, '#f9fafb')}
					{colorControl(__('Border', 'uplifters-site-builder-blocks'), 'navBorderColor', navBorderColor, '#e5e7eb')}
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'navTextColor', navTextColor, '#374151')}
					{colorControl(__('Hover Background', 'uplifters-site-builder-blocks'), 'navHoverBgColor', navHoverBgColor, '#f3f4f6')}
					{colorControl(__('Current Page', 'uplifters-site-builder-blocks'), 'navActiveBgColor', navActiveBgColor, '#111827')}
					{colorControl(__('Current Page Text', 'uplifters-site-builder-blocks'), 'navActiveTextColor', navActiveTextColor, '#ffffff')}
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'navRadius', navRadius, 10, 0, 40)}
					{navLayout === 'sidebar' && rangeControl(__('Sidebar Width (px)', 'uplifters-site-builder-blocks'), 'navWidth', navWidth, 260, 160, 420)}
					{rangeControl(__('Gap (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 32, 0, 96)}
				</PanelBody>

				<PanelBody
					title={__('Cards', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'cards'}
					onToggle={() => toggleStylesPanel('cards')}
				>
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'cardBgColor', cardBgColor, '#ffffff')}
					{colorControl(__('Border', 'uplifters-site-builder-blocks'), 'cardBorderColor', cardBorderColor, '#e5e7eb')}
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'cardRadius', cardRadius, 12, 0, 40)}

					<SelectControl
						label={__('Shadow', 'uplifters-site-builder-blocks')}
						value={cardShadow}
						options={[
							{ label: __('None', 'uplifters-site-builder-blocks'), value: 'none' },
							{ label: __('Soft', 'uplifters-site-builder-blocks'), value: 'soft' },
							{ label: __('Strong', 'uplifters-site-builder-blocks'), value: 'strong' },
						]}
						onChange={(value) => setAttributes({ cardShadow: value })}
					/>
				</PanelBody>

				<PanelBody
					title={__('Tables', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'tables'}
					onToggle={() => toggleStylesPanel('tables')}
				>
					<SelectControl
						label={__('Style', 'uplifters-site-builder-blocks')}
						value={tableStyle}
						options={[
							{ label: __('Lines', 'uplifters-site-builder-blocks'), value: 'lined' },
							{ label: __('Striped', 'uplifters-site-builder-blocks'), value: 'striped' },
							{ label: __('Boxed', 'uplifters-site-builder-blocks'), value: 'boxed' },
						]}
						help={__('On phones the orders table becomes a list of cards.', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ tableStyle: value })}
					/>

					{colorControl(__('Header Background', 'uplifters-site-builder-blocks'), 'tableHeaderBgColor', tableHeaderBgColor, '#f9fafb')}
					{colorControl(__('Lines and Field Borders', 'uplifters-site-builder-blocks'), 'tableBorderColor', tableBorderColor, '#e5e7eb')}
				</PanelBody>

				<PanelBody
					title={__('Buttons and Links', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'buttons'}
					onToggle={() => toggleStylesPanel('buttons')}
				>
					{colorControl(__('Buttons and Links', 'uplifters-site-builder-blocks'), 'accentColor', accentColor, '#111827')}
					{colorControl(__('Button Text', 'uplifters-site-builder-blocks'), 'buttonTextColor', buttonTextColor, '#ffffff')}
					{rangeControl(__('Button Corner Radius (px)', 'uplifters-site-builder-blocks'), 'buttonRadius', Math.min(buttonRadius, 60), 8, 0, 60)}
				</PanelBody>

				<PanelBody
					title={__('Typography', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'typography'}
					onToggle={() => toggleStylesPanel('typography')}
				>
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'textColor', textColor, '#111827')}
					{colorControl(__('Muted Text', 'uplifters-site-builder-blocks'), 'mutedColor', mutedColor, '#6b7280')}

					<ResponsiveFontFamilyControl
						label={__('Heading Font Family', 'uplifters-site-builder-blocks')}
						device={device}
						attributes={attributes}
						setAttributes={setAttributes}
						attributeName="headingFontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>

					{rangeControl(__('Heading Size (px)', 'uplifters-site-builder-blocks'), 'headingFontSize', headingFontSize, 20, 12, 48)}

					<SelectControl
						label={__('Heading Weight', 'uplifters-site-builder-blocks')}
						value={headingFontWeight}
						options={[
							{ label: __('Regular', 'uplifters-site-builder-blocks'), value: '400' },
							{ label: __('Medium', 'uplifters-site-builder-blocks'), value: '500' },
							{ label: __('Semi Bold', 'uplifters-site-builder-blocks'), value: '600' },
							{ label: __('Bold', 'uplifters-site-builder-blocks'), value: '700' },
							{ label: __('Extra Bold', 'uplifters-site-builder-blocks'), value: '800' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'headingFontWeight', device, value)}
					/>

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
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				{view === 'in' && (
					<div
						className="uplifters-site-builder-blocks-my-account__layout"
						style={{ gap: `${gap}px`, gridTemplateColumns: sidebar ? `${navWidth}px minmax(0, 1fr)` : 'minmax(0, 1fr)' }}
					>
						{!cards && nav}
						<div className="uplifters-site-builder-blocks-my-account__content">{dashboard}</div>
					</div>
				)}

				{/* Kept mounted, so the logged-out template is inserted. */}
				<div className="uplifters-site-builder-blocks-my-account__guest" hidden={view !== 'out'}>
					<InnerBlocks template={TEMPLATE} templateLock={false} />
				</div>
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="my-account" /> : <Editor {...props} />;
}
