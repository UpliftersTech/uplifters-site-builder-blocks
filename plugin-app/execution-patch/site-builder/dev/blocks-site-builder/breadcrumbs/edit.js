import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import { __ } from '@wordpress/i18n';
import { useEffect, useState } from '@wordpress/element';
import { InspectorControls, useBlockProps } from '@wordpress/block-editor';
import {
	PanelBody,
	RangeControl,
	SelectControl,
	TextControl,
	ToggleControl,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';
import { useSelect } from '@wordpress/data';

import { fetchBreadcrumbTrail } from '../../api-requests';
import { FontFamilyControl, getFontFamilyCss } from '../../../../../dev-focal/editor-panel/inspector-panel/fonts-family/font-family-control';
import { useGlobalResponsiveDevice } from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/responsive-device-register';

/**
 * Separator characters. Kept in step with the map in render.php so the
 * editor preview matches the front end.
 */
const SEPARATORS = {
	chevron: '›',
	slash: '/',
	arrow: '→',
	dot: '·',
	pipe: '|',
};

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
];

// Same house render.php shows for the home link.
const HOME_ICON = 'M8.354 1.146a.5.5 0 0 0-.708 0l-6 6A.5.5 0 0 0 1.5 7.5v7a.5.5 0 0 0 .5.5h4.5a.5.5 0 0 0 .5-.5v-4h2v4a.5.5 0 0 0 .5.5H14a.5.5 0 0 0 .5-.5v-7a.5.5 0 0 0-.146-.354L13 5.793V2.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v1.293zM2.5 14V7.707l5.5-5.5 5.5 5.5V14H10v-4a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5v4z';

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

	if (value !== undefined && value !== null) {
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

function ColorField({ label, value, onChange, clearable = false }) {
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
			<ColorPalette value={value || undefined} onChange={onChange} clearable={clearable} enableAlpha />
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
		separator = 'chevron',
		showHome = true,
		homeDisplay = 'text',
		homeLabel = '',
		showCurrent = true,
		hideOnFrontPage = true,
		outputSchema = true,
		underline = 'hover',
	} = attributes;

	const get = (key, fallback) => getResponsiveValue(attributes, key, device, fallback);
	const set = (key, value) => setResponsiveValue(attributes, setAttributes, key, device, value);

	const alignment = get('alignment', 'left');
	const gap = clampNumber(get('gap', 8), 0, 40, 8);
	const labelMaxWidth = clampNumber(get('labelMaxWidth', 0), 0, 600, 0);
	const paddingVertical = clampNumber(get('paddingVertical', 0), 0, 60, 0);
	const paddingHorizontal = clampNumber(get('paddingHorizontal', 0), 0, 80, 0);
	const borderRadius = clampNumber(get('borderRadius', 0), 0, 999, 0);
	const fontFamily = get('fontFamily', 'inherit');
	const fontSize = clampNumber(get('fontSize', 14), 10, 32, 14);
	const fontWeight = String(get('fontWeight', '400'));
	const currentFontWeight = String(get('currentFontWeight', '600'));
	const linkColor = get('linkColor', '#2563eb');
	const currentColor = get('currentColor', '#0f172a');
	const separatorColor = get('separatorColor', '#94a3b8');
	const linkHoverColor = get('linkHoverColor', '#1d4ed8');
	const backgroundColor = get('backgroundColor', '');

	// What the editor knows about the post being edited. Returned as one
	// string, so a fresh array does not re-render the block forever.
	const postKey = useSelect((select) => {
		const editor = select('core/editor');
		const postType = editor?.getCurrentPostType?.() || '';

		if (!editor || !postType || ['wp_template', 'wp_template_part', 'wp_block', 'wp_navigation'].includes(postType)) {
			return '';
		}

		return JSON.stringify({
			postType,
			title: editor.getEditedPostAttribute?.('title') || '',
			parentId: Number(editor.getEditedPostAttribute?.('parent')) || 0,
			categories: editor.getEditedPostAttribute?.('categories') || [],
			productCats: editor.getEditedPostAttribute?.('product_cat') || [],
		});
	}, []);

	const [trail, setTrail] = useState(null);

	useEffect(() => {
		let alive = true;

		if (!postKey) {
			setTrail(null);

			return undefined;
		}

		const post = JSON.parse(postKey);

		fetchBreadcrumbTrail({
			...post,
			title: post.title || __('Current page', 'uplifters-site-builder-blocks'),
			homeLabel: __('Home', 'uplifters-site-builder-blocks'),
			shopLabel: __('Shop', 'uplifters-site-builder-blocks'),
		})
			.then((items) => {
				if (alive) {
					setTrail(items);
				}
			})
			.catch(() => {
				if (alive) {
					setTrail(null);
				}
			});

		return () => {
			alive = false;
		};
	}, [postKey]);

	// In a template, or before the trail loads, the shape of a trail.
	let items = trail || [
		{ label: __('Home', 'uplifters-site-builder-blocks'), current: false },
		{ label: __('Category', 'uplifters-site-builder-blocks'), current: false },
		{ label: __('Current page', 'uplifters-site-builder-blocks'), current: true },
	];

	items = items.map((item, index) =>
		index === 0 && homeLabel.trim() ? { ...item, label: homeLabel.trim() } : item
	);

	if (!showHome) {
		items = items.slice(1);
	}

	if (!showCurrent && items.length && items[items.length - 1].current) {
		items = items.slice(0, -1);
	}

	const symbol = SEPARATORS[separator] || SEPARATORS.chevron;

	const blockProps = useBlockProps({
		className: `uplifters-site-builder-blocks-breadcrumbs-editor uplifters-site-builder-blocks-breadcrumbs-device-${device}`,
		'aria-label': __('Breadcrumb', 'uplifters-site-builder-blocks'),
		style: {
			boxSizing: 'border-box',
			padding: `${paddingVertical}px ${paddingHorizontal}px`,
			borderRadius: `${borderRadius}px`,
			background: backgroundColor || 'transparent',
			fontFamily: getFontFamilyCss(fontFamily),
			fontSize: `${fontSize}px`,
			fontWeight,
			lineHeight: 1.5,
			'--uplifters-site-builder-blocks-breadcrumbs-hover': linkHoverColor,
		},
	});

	const labelStyle = labelMaxWidth > 0
		? { maxWidth: `${labelMaxWidth}px`, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }
		: { overflowWrap: 'anywhere' };

	const range = (label, key, value, min, max) => (
		<RangeControl
			label={label}
			value={value}
			min={min}
			max={max}
			step={1}
			onChange={(next) => set(key, clampNumber(next, min, max, value))}
		/>
	);

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Content', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'content'}
					onToggle={() => toggleSettingsPanel('content')}
				>
					<p style={{ marginTop: 0, color: '#6b7280' }}>
						{__('The trail follows the page being viewed: posts show their category, pages their parent pages, products their shop category.', 'uplifters-site-builder-blocks')}
					</p>
					<SelectControl
						label={__('Separator', 'uplifters-site-builder-blocks')}
						value={separator}
						options={[
							{ label: `${SEPARATORS.chevron}  ${__('Chevron', 'uplifters-site-builder-blocks')}`, value: 'chevron' },
							{ label: `${SEPARATORS.slash}  ${__('Slash', 'uplifters-site-builder-blocks')}`, value: 'slash' },
							{ label: `${SEPARATORS.arrow}  ${__('Arrow', 'uplifters-site-builder-blocks')}`, value: 'arrow' },
							{ label: `${SEPARATORS.dot}  ${__('Dot', 'uplifters-site-builder-blocks')}`, value: 'dot' },
							{ label: `${SEPARATORS.pipe}  ${__('Pipe', 'uplifters-site-builder-blocks')}`, value: 'pipe' },
						]}
						onChange={(value) => setAttributes({ separator: value })}
					/>
					<ToggleControl
						label={__('Show the current page', 'uplifters-site-builder-blocks')}
						checked={showCurrent}
						onChange={(value) => setAttributes({ showCurrent: value })}
					/>
					<ToggleControl
						label={__('Hide on the front page', 'uplifters-site-builder-blocks')}
						checked={hideOnFrontPage}
						onChange={(value) => setAttributes({ hideOnFrontPage: value })}
					/>
				</PanelBody>

				<PanelBody
					title={__('Home Link', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'home'}
					onToggle={() => toggleSettingsPanel('home')}
				>
					<ToggleControl
						label={__('Show the home link', 'uplifters-site-builder-blocks')}
						checked={showHome}
						onChange={(value) => setAttributes({ showHome: value })}
					/>
					{showHome ? (
						<>
							<SelectControl
								label={__('Show as', 'uplifters-site-builder-blocks')}
								value={homeDisplay}
								options={[
									{ label: __('Text', 'uplifters-site-builder-blocks'), value: 'text' },
									{ label: __('Icon', 'uplifters-site-builder-blocks'), value: 'icon' },
									{ label: __('Icon and text', 'uplifters-site-builder-blocks'), value: 'both' },
								]}
								help={homeDisplay === 'icon' ? __('Screen readers still read the label.', 'uplifters-site-builder-blocks') : ''}
								onChange={(value) => setAttributes({ homeDisplay: value })}
							/>
							<TextControl
								label={__('Home label', 'uplifters-site-builder-blocks')}
								help={__('Leave empty to use “Home”.', 'uplifters-site-builder-blocks')}
								value={homeLabel}
								onChange={(value) => setAttributes({ homeLabel: value })}
							/>
						</>
					) : null}
				</PanelBody>

				<PanelBody
					title={__('Search Engines', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'schema'}
					onToggle={() => toggleSettingsPanel('schema')}
				>
					<ToggleControl
						label={__('Add structured data', 'uplifters-site-builder-blocks')}
						help={__('Adds BreadcrumbList data for search engines. It is left out automatically when an SEO plugin is active, since those add their own.', 'uplifters-site-builder-blocks')}
						checked={outputSchema}
						onChange={(value) => setAttributes({ outputSchema: value })}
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
						label={__('Alignment', 'uplifters-site-builder-blocks')}
						value={alignment}
						options={[
							{ label: __('Left', 'uplifters-site-builder-blocks'), value: 'left' },
							{ label: __('Center', 'uplifters-site-builder-blocks'), value: 'center' },
							{ label: __('Right', 'uplifters-site-builder-blocks'), value: 'right' },
						]}
						onChange={(value) => set('alignment', value)}
					/>
					<RangeControl
						label={__('Longest label (px)', 'uplifters-site-builder-blocks')}
						help={__('Longer labels end in “…”. 0 shows every label in full.', 'uplifters-site-builder-blocks')}
						value={labelMaxWidth}
						min={0}
						max={600}
						step={10}
						onChange={(next) => set('labelMaxWidth', clampNumber(next, 0, 600, 0))}
					/>
				</PanelBody>

				<PanelBody
					title={__('Spacing', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'spacing'}
					onToggle={() => toggleStylesPanel('spacing')}
				>
					<DeviceBadge device={device} />
					{range(__('Space around separators (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 0, 40)}
					{range(__('Padding top and bottom (px)', 'uplifters-site-builder-blocks'), 'paddingVertical', paddingVertical, 0, 60)}
					{range(__('Padding left and right (px)', 'uplifters-site-builder-blocks'), 'paddingHorizontal', paddingHorizontal, 0, 80)}
				</PanelBody>

				<PanelBody
					title={__('Border', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'border'}
					onToggle={() => toggleStylesPanel('border')}
				>
					<DeviceBadge device={device} />
					{range(__('Radius (px)', 'uplifters-site-builder-blocks'), 'borderRadius', borderRadius, 0, 999)}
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
					{range(__('Font size (px)', 'uplifters-site-builder-blocks'), 'fontSize', fontSize, 10, 32)}
					<SelectControl
						label={__('Link weight', 'uplifters-site-builder-blocks')}
						value={fontWeight}
						options={WEIGHT_OPTIONS}
						onChange={(value) => set('fontWeight', value)}
					/>
					<SelectControl
						label={__('Current page weight', 'uplifters-site-builder-blocks')}
						value={currentFontWeight}
						options={WEIGHT_OPTIONS}
						onChange={(value) => set('currentFontWeight', value)}
					/>
					<SelectControl
						label={__('Underline links', 'uplifters-site-builder-blocks')}
						value={underline}
						options={[
							{ label: __('On hover', 'uplifters-site-builder-blocks'), value: 'hover' },
							{ label: __('Always', 'uplifters-site-builder-blocks'), value: 'always' },
							{ label: __('Never', 'uplifters-site-builder-blocks'), value: 'none' },
						]}
						onChange={(value) => setAttributes({ underline: value })}
					/>
				</PanelBody>

				<PanelBody
					title={__('Colors', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'colors'}
					onToggle={() => toggleStylesPanel('colors')}
				>
					<DeviceBadge device={device} />
					<ColorField label={__('Links', 'uplifters-site-builder-blocks')} value={linkColor} onChange={(value) => set('linkColor', value || '#2563eb')} />
					<ColorField label={__('Links on hover', 'uplifters-site-builder-blocks')} value={linkHoverColor} onChange={(value) => set('linkHoverColor', value || '#1d4ed8')} />
					<ColorField label={__('Current page', 'uplifters-site-builder-blocks')} value={currentColor} onChange={(value) => set('currentColor', value || '#0f172a')} />
					<ColorField label={__('Separator', 'uplifters-site-builder-blocks')} value={separatorColor} onChange={(value) => set('separatorColor', value || '#94a3b8')} />
					<ColorField label={__('Background', 'uplifters-site-builder-blocks')} value={backgroundColor} onChange={(value) => set('backgroundColor', value || '')} clearable />
				</PanelBody>
			</InspectorControls>

			<nav {...blockProps}>
				<ol
					className="uplifters-site-builder-blocks-breadcrumbs__list"
					style={{
						display: 'flex',
						flexWrap: 'wrap',
						alignItems: 'center',
						justifyContent: JUSTIFY[alignment] || JUSTIFY.left,
						gap: `${Math.round(gap / 2)}px ${gap}px`,
						margin: 0,
						padding: 0,
						listStyle: 'none',
					}}
				>
					{items.map((item, index) => {
						const isHome = index === 0 && showHome;
						const withIcon = isHome && homeDisplay !== 'text';
						const iconOnly = isHome && homeDisplay === 'icon';

						return (
							<li
								className="uplifters-site-builder-blocks-breadcrumbs__item"
								key={`${index}-${item.label}`}
								style={{ display: 'inline-flex', alignItems: 'center', gap: `${gap}px`, minWidth: 0, margin: 0 }}
							>
								{index > 0 ? (
									<span className="uplifters-site-builder-blocks-breadcrumbs__separator" aria-hidden="true" style={{ color: separatorColor }}>
										{symbol}
									</span>
								) : null}
								<span
									className={item.current ? 'uplifters-site-builder-blocks-breadcrumbs__current' : 'uplifters-site-builder-blocks-breadcrumbs__link'}
									aria-current={item.current ? 'page' : undefined}
									style={{
										display: 'inline-flex',
										alignItems: 'center',
										gap: '0.35em',
										minWidth: 0,
										color: item.current ? currentColor : linkColor,
										fontWeight: item.current ? currentFontWeight : fontWeight,
										textDecoration: !item.current && underline === 'always' ? 'underline' : 'none',
										textUnderlineOffset: '0.2em',
									}}
								>
									{withIcon ? (
										<svg viewBox="0 0 16 16" width="1em" height="1em" aria-hidden="true" focusable="false" style={{ fill: 'currentColor', flex: '0 0 auto' }}>
											<path d={HOME_ICON} />
										</svg>
									) : null}
									{iconOnly ? null : <span style={labelStyle}>{item.label}</span>}
								</span>
							</li>
						);
					})}
				</ol>
				{!postKey ? (
					<p style={{ margin: '8px 0 0', color: '#9ca3af', fontSize: '12px' }}>
						{__('Example trail. On the site it follows the page being viewed.', 'uplifters-site-builder-blocks')}
					</p>
				) : null}
			</nav>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="breadcrumbs" /> : <Editor {...props} />;
}
