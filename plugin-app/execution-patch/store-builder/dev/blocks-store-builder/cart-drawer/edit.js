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
	TextareaControl,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { __, _n, sprintf } from '@wordpress/i18n';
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

// render.php's icons.
const ICONS = {
	cart: 'M0 1.5A.5.5 0 0 1 .5 1H2a.5.5 0 0 1 .485.379L2.89 3H14.5a.5.5 0 0 1 .49.598l-1 5a.5.5 0 0 1-.465.401l-9.397.472L4.415 11H13a.5.5 0 0 1 0 1H4a.5.5 0 0 1-.491-.408L2.01 3.607 1.61 2H.5a.5.5 0 0 1-.5-.5M3.102 4l.84 4.479 9.144-.459L13.89 4zM5 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4m7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4m-7 1a1 1 0 1 1 0 2 1 1 0 0 1 0-2m7 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2',
	bag: 'M8 1a2.5 2.5 0 0 1 2.5 2.5V4h-5v-.5A2.5 2.5 0 0 1 8 1m3.5 3v-.5a3.5 3.5 0 1 0-7 0V4H1v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4zM2 5h12v9a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z',
	basket: 'M5.757 1.071a.5.5 0 0 1 .172.686L3.383 6h9.234L10.07 1.757a.5.5 0 1 1 .858-.514L13.783 6H15a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1v4.5a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 1 13.5V9a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h1.217L5.07 1.243a.5.5 0 0 1 .686-.172zM2 9v4.5A1.5 1.5 0 0 0 3.5 15h9a1.5 1.5 0 0 0 1.5-1.5V9zM1 7v1h14V7zm3 3a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-1 0v-3A.5.5 0 0 1 4 10m2 0a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-1 0v-3A.5.5 0 0 1 6 10m2 0a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-1 0v-3A.5.5 0 0 1 8 10m2 0a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-1 0v-3a.5.5 0 0 1 .5-.5m2 0a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-1 0v-3a.5.5 0 0 1 .5-.5',
};

// Editor-only sample; the site shows the visitor's real cart.
const SAMPLE_ITEMS = [
	{ name: __('Linen Shirt', 'uplifters-site-builder-blocks'), meta: __('Size: M', 'uplifters-site-builder-blocks'), qty: 1, total: '$48.00' },
	{ name: __('Canvas Tote', 'uplifters-site-builder-blocks'), meta: '', qty: 2, total: '$30.00' },
];
const SAMPLE_COUNT = 3;
const SAMPLE_TOTAL = '$78.00';

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		icon = 'cart',
		customIcon = '',
		showCount = true,
		badgeStyle = 'number',
		showSubtotal = false,
		onClick = 'drawer',
		hideCountWhenEmpty = true,
	} = attributes;

	const iconSize = Number(getResponsiveValue(attributes, 'iconSize', device, 24));
	const iconColor = getResponsiveValue(attributes, 'iconColor', device, '#111827');
	const badgeBgColor = getResponsiveValue(attributes, 'badgeBgColor', device, '#dc2626');
	const badgeTextColor = getResponsiveValue(attributes, 'badgeTextColor', device, '#ffffff');
	const subtotalColor = getResponsiveValue(attributes, 'subtotalColor', device, '#111827');
	const subtotalFontFamily = getResponsiveValue(attributes, 'subtotalFontFamily', device, 'inherit');
	const subtotalFontSize = Number(getResponsiveValue(attributes, 'subtotalFontSize', device, 14)) || 14;
	const subtotalFontWeight = String(getResponsiveValue(attributes, 'subtotalFontWeight', device, '600'));
	const drawerWidth = Number(getResponsiveValue(attributes, 'drawerWidth', device, 420));
	const drawerBgColor = getResponsiveValue(attributes, 'drawerBgColor', device, '#ffffff');
	const drawerTextColor = getResponsiveValue(attributes, 'drawerTextColor', device, '#111827');
	const buttonBgColor = getResponsiveValue(attributes, 'buttonBgColor', device, '#111827');
	const buttonTextColor = getResponsiveValue(attributes, 'buttonTextColor', device, '#ffffff');

	const [showDrawer, setShowDrawer] = useState(false);
	const [empty, setEmpty] = useState(false);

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
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Red 600', 'uplifters-site-builder-blocks'), color: '#dc2626' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
			{ name: __('Green 700', 'uplifters-site-builder-blocks'), color: '#15803d' },
		],
		[]
	);

	const count = empty ? 0 : SAMPLE_COUNT;
	const badgeShown = showCount && !(hideCountWhenEmpty && count === 0);

	const blockProps = useBlockProps({
		className: ['uplifters-site-builder-blocks-cart-drawer', 'uplifters-site-builder-blocks-cart-drawer--editor'].join(' '),
	});

	const colorControl = (text, attributeName, value, fallback) => (
		<BaseControl>
			<BaseControl.VisualLabel>{text}</BaseControl.VisualLabel>
			<ColorPalette
				aria-label={text}
				colors={palette}
				value={value}
				onChange={(next) => setResponsiveValue(attributes, setAttributes, attributeName, device, next || fallback)}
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

				setResponsiveValue(attributes, setAttributes, attributeName, device, Number.isFinite(number) ? number : fallback);
			}}
			min={min}
			max={max}
			step={1}
		/>
	);

	// The custom icon shows as the site will show it: SVG shapes only.
	const customMarkup = useMemo(() => {
		if (icon !== 'custom' || !customIcon.trim().startsWith('<svg')) {
			return '';
		}

		const doc = new window.DOMParser().parseFromString(customIcon, 'image/svg+xml');
		const svg = doc.querySelector('svg');

		if (!svg || doc.querySelector('parsererror')) {
			return '';
		}

		svg.querySelectorAll('script, foreignObject, a, use, image, style').forEach((node) => node.remove());
		svg.querySelectorAll('*').forEach((node) => Array.from(node.attributes).forEach((attribute) => attribute.name.startsWith('on') && node.removeAttribute(attribute.name)));

		return svg.outerHTML;
	}, [icon, customIcon]);

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Cart Icon', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'icon'}
					onToggle={() => toggleSettingsPanel('icon')}
				>
					<SelectControl
						label={__('Icon', 'uplifters-site-builder-blocks')}
						value={icon}
						options={[
							{ label: __('Cart', 'uplifters-site-builder-blocks'), value: 'cart' },
							{ label: __('Bag', 'uplifters-site-builder-blocks'), value: 'bag' },
							{ label: __('Basket', 'uplifters-site-builder-blocks'), value: 'basket' },
							{ label: __('My own SVG', 'uplifters-site-builder-blocks'), value: 'custom' },
						]}
						onChange={(value) => setAttributes({ icon: value })}
					/>

					{icon === 'custom' && (
						<TextareaControl
							label={__('SVG Code', 'uplifters-site-builder-blocks')}
							help={__('Paste an <svg> icon. Shapes only: scripts, links and images are taken out.', 'uplifters-site-builder-blocks')}
							value={customIcon}
							onChange={(value) => setAttributes({ customIcon: value })}
						/>
					)}

					<SelectControl
						label={__('On Click', 'uplifters-site-builder-blocks')}
						value={onClick}
						options={[
							{ label: __('Open the cart drawer', 'uplifters-site-builder-blocks'), value: 'drawer' },
							{ label: __('Go to the cart page', 'uplifters-site-builder-blocks'), value: 'cart' },
						]}
						help={__('On the cart and checkout pages it always goes to the cart page.', 'uplifters-site-builder-blocks')}
						onChange={(value) => setAttributes({ onClick: value })}
					/>

					<ToggleControl
						label={__('Show Count', 'uplifters-site-builder-blocks')}
						checked={Boolean(showCount)}
						onChange={(value) => setAttributes({ showCount: Boolean(value) })}
					/>

					{showCount && (
						<ToggleControl
							label={__('Hide Count When Empty', 'uplifters-site-builder-blocks')}
							checked={Boolean(hideCountWhenEmpty)}
							onChange={(value) => setAttributes({ hideCountWhenEmpty: Boolean(value) })}
						/>
					)}

					<ToggleControl
						label={__('Show Subtotal', 'uplifters-site-builder-blocks')}
						checked={Boolean(showSubtotal)}
						onChange={(value) => setAttributes({ showSubtotal: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Preview: Empty Cart', 'uplifters-site-builder-blocks')}
						help={__('Not saved: shows the icon as it looks with nothing in the cart.', 'uplifters-site-builder-blocks')}
						checked={empty}
						onChange={(value) => setEmpty(Boolean(value))}
					/>

					{onClick === 'drawer' && (
						<ToggleControl
							label={__('Preview: Cart Drawer', 'uplifters-site-builder-blocks')}
							help={__('Not saved: shows the drawer below the icon with sample items, to style it.', 'uplifters-site-builder-blocks')}
							checked={showDrawer}
							onChange={(value) => setShowDrawer(Boolean(value))}
						/>
					)}
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Icon and Badge', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'icon'}
					onToggle={() => toggleStylesPanel('icon')}
				>
					{rangeControl(__('Icon Size (px)', 'uplifters-site-builder-blocks'), 'iconSize', iconSize, 24, 14, 64)}
					{colorControl(__('Icon', 'uplifters-site-builder-blocks'), 'iconColor', iconColor, '#111827')}

					{showCount && (
						<SelectControl
							label={__('Badge Style', 'uplifters-site-builder-blocks')}
							value={badgeStyle}
							options={[
								{ label: __('Number', 'uplifters-site-builder-blocks'), value: 'number' },
								{ label: __('Pill', 'uplifters-site-builder-blocks'), value: 'pill' },
								{ label: __('Dot', 'uplifters-site-builder-blocks'), value: 'dot' },
							]}
							onChange={(value) => setAttributes({ badgeStyle: value })}
						/>
					)}
					{showCount && colorControl(__('Badge', 'uplifters-site-builder-blocks'), 'badgeBgColor', badgeBgColor, '#dc2626')}
					{showCount && badgeStyle !== 'dot' && colorControl(__('Badge Text', 'uplifters-site-builder-blocks'), 'badgeTextColor', badgeTextColor, '#ffffff')}
				</PanelBody>

				{showSubtotal && (
					<PanelBody
						title={__('Subtotal', 'uplifters-site-builder-blocks')}
						initialOpen={false}
						opened={openStylesPanel === 'subtotal'}
						onToggle={() => toggleStylesPanel('subtotal')}
					>
						{colorControl(__('Color', 'uplifters-site-builder-blocks'), 'subtotalColor', subtotalColor, '#111827')}

						<ResponsiveFontFamilyControl
							label={__('Font Family', 'uplifters-site-builder-blocks')}
							device={device}
							attributes={attributes}
							setAttributes={setAttributes}
							attributeName="subtotalFontFamily"
							getResponsiveValue={getResponsiveValue}
							setResponsiveValue={setResponsiveValue}
						/>

						{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'subtotalFontSize', subtotalFontSize, 14, 10, 30)}

						<SelectControl
							label={__('Weight', 'uplifters-site-builder-blocks')}
							value={subtotalFontWeight}
							options={[
								{ label: __('Regular', 'uplifters-site-builder-blocks'), value: '400' },
								{ label: __('Medium', 'uplifters-site-builder-blocks'), value: '500' },
								{ label: __('Semi Bold', 'uplifters-site-builder-blocks'), value: '600' },
								{ label: __('Bold', 'uplifters-site-builder-blocks'), value: '700' },
							]}
							onChange={(value) => setResponsiveValue(attributes, setAttributes, 'subtotalFontWeight', device, value)}
						/>
					</PanelBody>
				)}

				{onClick === 'drawer' && (
					<PanelBody
						title={__('Drawer', 'uplifters-site-builder-blocks')}
						initialOpen={false}
						opened={openStylesPanel === 'drawer'}
						onToggle={() => toggleStylesPanel('drawer')}
					>
						{rangeControl(__('Width (px)', 'uplifters-site-builder-blocks'), 'drawerWidth', drawerWidth, 420, 280, 720)}
						{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'drawerBgColor', drawerBgColor, '#ffffff')}
						{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'drawerTextColor', drawerTextColor, '#111827')}
						{colorControl(__('Checkout Button', 'uplifters-site-builder-blocks'), 'buttonBgColor', buttonBgColor, '#111827')}
						{colorControl(__('Checkout Button Text', 'uplifters-site-builder-blocks'), 'buttonTextColor', buttonTextColor, '#ffffff')}
						<p className="uplifters-site-builder-blocks-cart-drawer__panel-help">
							{__('A page with several Cart Drawer blocks shows one drawer, styled by the first of them.', 'uplifters-site-builder-blocks')}
						</p>
					</PanelBody>
				)}
			</InspectorControls>

			<div {...blockProps}>
				<span
					className="uplifters-site-builder-blocks-cart-drawer__link"
					aria-label={sprintf(
						/* translators: %d: number of items in the cart. */
						_n('Cart, %d item', 'Cart, %d items', count, 'uplifters-site-builder-blocks'),
						count
					)}
				>
					<span className="uplifters-site-builder-blocks-cart-drawer__icon" style={{ width: `${iconSize}px`, height: `${iconSize}px`, color: iconColor }}>
						{customMarkup ? (
							<span className="uplifters-site-builder-blocks-cart-drawer__custom" dangerouslySetInnerHTML={{ __html: customMarkup }} />
						) : (
							<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
								<path d={ICONS[icon] || ICONS.cart} />
							</svg>
						)}
						{badgeShown && (
							<span className={`uplifters-site-builder-blocks-cart-drawer__badge is-${badgeStyle}`} style={{ backgroundColor: badgeBgColor, color: badgeTextColor }}>
								{badgeStyle === 'dot' ? '' : count}
							</span>
						)}
					</span>
					{showSubtotal && (
						<span
							className="uplifters-site-builder-blocks-cart-drawer__subtotal"
							style={{ color: subtotalColor, fontFamily: getFontFamilyCss(subtotalFontFamily), fontSize: `${subtotalFontSize}px`, fontWeight: subtotalFontWeight }}
						>
							{empty ? '$0.00' : SAMPLE_TOTAL}
						</span>
					)}
				</span>

				{showDrawer && onClick === 'drawer' && (
					<div className="uplifters-site-builder-blocks-cart-drawer__panel" style={{ width: `${drawerWidth}px`, backgroundColor: drawerBgColor, color: drawerTextColor }}>
						<div className="uplifters-site-builder-blocks-cart-drawer__head">
							<h2 className="uplifters-site-builder-blocks-cart-drawer__title">{__('Your cart', 'uplifters-site-builder-blocks')}</h2>
						</div>
						<div className="uplifters-site-builder-blocks-cart-drawer__body">
							{empty ? (
								<div className="uplifters-site-builder-blocks-cart-drawer__status">
									<p>{__('Your cart is empty.', 'uplifters-site-builder-blocks')}</p>
									<span>{__('Continue shopping', 'uplifters-site-builder-blocks')}</span>
								</div>
							) : (
								<ul className="uplifters-site-builder-blocks-cart-drawer__items">
									{SAMPLE_ITEMS.map((item) => (
										<li key={item.name} className="uplifters-site-builder-blocks-cart-drawer__line">
											<span className="uplifters-site-builder-blocks-cart-drawer__line-image" />
											<div>
												<span className="uplifters-site-builder-blocks-cart-drawer__line-name">{item.name}</span>
												{item.meta && <span className="uplifters-site-builder-blocks-cart-drawer__line-meta">{item.meta}</span>}
												<div className="uplifters-site-builder-blocks-cart-drawer__line-row">
													<span className="uplifters-site-builder-blocks-cart-drawer__qty">
														<span>−</span>
														<span className="uplifters-site-builder-blocks-cart-drawer__qty-value">{item.qty}</span>
														<span>+</span>
													</span>
													<span className="uplifters-site-builder-blocks-cart-drawer__line-price">{item.total}</span>
												</div>
											</div>
											<span className="uplifters-site-builder-blocks-cart-drawer__remove">×</span>
										</li>
									))}
								</ul>
							)}
						</div>
						{!empty && (
							<div className="uplifters-site-builder-blocks-cart-drawer__foot">
								<div className="uplifters-site-builder-blocks-cart-drawer__drawer-subtotal">
									<span>{__('Subtotal', 'uplifters-site-builder-blocks')}</span>
									<span>{SAMPLE_TOTAL}</span>
								</div>
								<span className="uplifters-site-builder-blocks-cart-drawer__view-cart" style={{ borderColor: buttonBgColor }}>{__('View cart', 'uplifters-site-builder-blocks')}</span>
								<span className="uplifters-site-builder-blocks-cart-drawer__checkout" style={{ backgroundColor: buttonBgColor, borderColor: buttonBgColor, color: buttonTextColor }}>{__('Checkout', 'uplifters-site-builder-blocks')}</span>
							</div>
						)}
					</div>
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="cart-drawer" /> : <Editor {...props} />;
}
