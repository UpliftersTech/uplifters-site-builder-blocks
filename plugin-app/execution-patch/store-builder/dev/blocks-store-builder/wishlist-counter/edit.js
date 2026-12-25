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
	useMemo,
	useState,
} from '@wordpress/element';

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

// render.php's icons: path data and fill rule.
const ICONS = {
	heart: ['m8 2.748-.717-.737C5.6.281 2.514.878 1.4 3.053c-.523 1.023-.641 2.5.314 4.385.92 1.815 2.834 3.989 6.286 6.357 3.452-2.368 5.365-4.542 6.286-6.357.955-1.886.838-3.362.314-4.385C13.486.878 10.4.28 8.717 2.01zM8 15C-7.333 4.868 3.279-3.04 7.824 1.143q.09.083.176.171a3 3 0 0 1 .176-.17C12.72-3.042 23.333 4.867 8 15', 'evenodd'],
	'heart-fill': ['M8 1.314C12.438-3.248 23.534 4.735 8 15-7.534 4.736 3.562-3.248 8 1.314', 'nonzero'],
	bookmark: ['M2 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v13.5a.5.5 0 0 1-.777.416L8 13.101l-5.223 2.815A.5.5 0 0 1 2 15.5zm2-1a1 1 0 0 0-1 1v12.566l4.723-2.482a.5.5 0 0 1 .554 0L13 14.566V2a1 1 0 0 0-1-1z', 'nonzero'],
	star: ['M2.866 14.85c-.078.444.36.791.746.593l4.39-2.256 4.389 2.256c.386.198.824-.149.746-.592l-.83-4.73 3.522-3.356c.33-.314.16-.888-.282-.95l-4.898-.696L8.465.792a.513.513 0 0 0-.927 0L5.354 5.12l-4.898.696c-.441.062-.612.636-.283.95l3.523 3.356-.83 4.73zm4.905-2.767-3.686 1.894.694-3.957a.56.56 0 0 0-.163-.505L1.71 6.745l4.052-.576a.53.53 0 0 0 .393-.288L8 2.223l1.847 3.658a.53.53 0 0 0 .393.288l4.052.575-2.906 2.77a.56.56 0 0 0-.163.506l.694 3.957-3.686-1.894a.5.5 0 0 0-.461 0z', 'nonzero'],
};

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const { icon = 'heart', showCountWhenZero = false, badgeShape = 'circle' } = attributes;

	const iconSize = Number(getResponsiveValue(attributes, 'iconSize', device, 24));
	const iconColor = getResponsiveValue(attributes, 'iconColor', device, '#111827');
	const badgeBgColor = getResponsiveValue(attributes, 'badgeBgColor', device, '#dc2626');
	const badgeTextColor = getResponsiveValue(attributes, 'badgeTextColor', device, '#ffffff');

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
			{ name: __('Pink 600', 'uplifters-site-builder-blocks'), color: '#db2777' },
		],
		[]
	);

	const count = empty ? 0 : 3;
	const [path, rule] = ICONS[icon] || ICONS.heart;

	const blockProps = useBlockProps({
		className: ['uplifters-site-builder-blocks-wishlist-counter', 'uplifters-site-builder-blocks-wishlist-counter--editor'].join(' '),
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

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Icon and Count', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'iconCount'}
					onToggle={() => toggleSettingsPanel('iconCount')}
				>
					<SelectControl
						label={__('Icon', 'uplifters-site-builder-blocks')}
						value={icon}
						options={[
							{ label: __('Heart', 'uplifters-site-builder-blocks'), value: 'heart' },
							{ label: __('Filled heart', 'uplifters-site-builder-blocks'), value: 'heart-fill' },
							{ label: __('Bookmark', 'uplifters-site-builder-blocks'), value: 'bookmark' },
							{ label: __('Star', 'uplifters-site-builder-blocks'), value: 'star' },
						]}
						onChange={(value) => setAttributes({ icon: value })}
					/>

					<ToggleControl
						label={__('Show Count When Zero', 'uplifters-site-builder-blocks')}
						checked={Boolean(showCountWhenZero)}
						onChange={(value) => setAttributes({ showCountWhenZero: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Preview: Empty Wishlist', 'uplifters-site-builder-blocks')}
						help={__('Not saved.', 'uplifters-site-builder-blocks')}
						checked={empty}
						onChange={(value) => setEmpty(Boolean(value))}
					/>

					<p className="uplifters-site-builder-blocks-wishlist-counter__panel-help">
						{ __(
							'Links to the wishlist page (Uplifters Builder → Apps → Site & Store Builder → Wishlist).',
							'uplifters-site-builder-blocks'
						) }
					</p>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Icon and Badge', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'icon'}
					onToggle={() => toggleStylesPanel('icon')}
				>
					<RangeControl
						label={__('Icon Size (px)', 'uplifters-site-builder-blocks')}
						value={iconSize}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'iconSize', device, Number(value) || 24)}
						min={14}
						max={64}
						step={1}
					/>

					{colorControl(__('Icon', 'uplifters-site-builder-blocks'), 'iconColor', iconColor, '#111827')}

					<SelectControl
						label={__('Badge Shape', 'uplifters-site-builder-blocks')}
						value={badgeShape}
						options={[
							{ label: __('Circle', 'uplifters-site-builder-blocks'), value: 'circle' },
							{ label: __('Pill', 'uplifters-site-builder-blocks'), value: 'pill' },
							{ label: __('Dot', 'uplifters-site-builder-blocks'), value: 'dot' },
						]}
						onChange={(value) => setAttributes({ badgeShape: value })}
					/>

					{colorControl(__('Badge', 'uplifters-site-builder-blocks'), 'badgeBgColor', badgeBgColor, '#dc2626')}
					{badgeShape !== 'dot' && colorControl(__('Badge Text', 'uplifters-site-builder-blocks'), 'badgeTextColor', badgeTextColor, '#ffffff')}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				<span className="uplifters-site-builder-blocks-wishlist-counter__icon" style={{ width: `${iconSize}px`, height: `${iconSize}px`, color: iconColor }}>
					<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
						<path fillRule={rule} d={path} />
					</svg>
					{(count > 0 || showCountWhenZero) && (
						<span className={`uplifters-site-builder-blocks-wishlist-counter__badge is-${badgeShape}`} style={{ backgroundColor: badgeBgColor, color: badgeTextColor }}>
							{badgeShape === 'dot' ? '' : count}
						</span>
					)}
				</span>
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="wishlist-counter" /> : <Editor {...props} />;
}
