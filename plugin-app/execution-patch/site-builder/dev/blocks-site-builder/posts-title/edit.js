import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import { __ } from '@wordpress/i18n';
import {
	InspectorControls,
	useBlockProps,
} from '@wordpress/block-editor';
import {
	PanelBody,
	ToggleControl,
	RangeControl,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';
import { useDispatch } from '@wordpress/data';
import { store as editorStore } from '@wordpress/editor';
import { useEffect, useMemo, useRef, useState } from '@wordpress/element';

import { FontFamilyControl, getFontFamilyCss } from '../../../../../dev-focal/editor-panel/inspector-panel/fonts-family/font-family-control';
import { useGlobalResponsiveDevice } from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/responsive-device-register';
import { useShownPost } from '../../blocks-section-shown-post/shown-post';

const META_KEY = 'uplifters_site_builder_blocks_post_title_style';

const safeNum = (v, fallback) => {
	const n = Number(v);
	return Number.isFinite(n) ? n : fallback;
};

/**
 * Post titles are stored raw, so entities such as &amp; must be decoded
 * before they are shown inside the editor canvas preview.
 *
 * @param {string} text The raw title.
 */
const decodeEntities = (text) => {
	if (typeof text !== 'string' || text === '') { return ''; }
	if (typeof document === 'undefined') { return text; }

	const el = document.createElement('textarea');
	el.innerHTML = text;
	return el.value;
};

const getResponsiveValue = (value, device, fallback = '') => {
	if (value && typeof value === 'object' && !Array.isArray(value)) {
		if (Object.prototype.hasOwnProperty.call(value, device)) { return value[device]; }
		if (Object.prototype.hasOwnProperty.call(value, 'desktop')) { return value.desktop; }
		if (Object.prototype.hasOwnProperty.call(value, 'tablet')) { return value.tablet; }
		if (Object.prototype.hasOwnProperty.call(value, 'mobile')) { return value.mobile; }
	}

	return fallback;
};

const setResponsiveValue = (currentValue, device, nextValue) => ({
	...(currentValue && typeof currentValue === 'object' && !Array.isArray(currentValue)
		? currentValue
		: {}),
	[device]: nextValue,
});

const styles = {
	message: {
		textAlign: 'center',
		paddingTop: '40px',
		paddingBottom: '40px',
		color: '#6b7280',
	},
	controlGap: {
		marginTop: '16px',
	},
	card: {
		backgroundColor: '#ffffff',
		borderRadius: '12px',
		boxShadow: '0 4px 10px rgba(0, 0, 0, 0.12)',
		padding: '24px',
	},
	title: {
		fontWeight: 700,
		lineHeight: 1.375,
		margin: 0,
	},
	link: {
		textDecoration: 'none',
	},
};

function Editor({ attributes, setAttributes, context, clientId }) {
	const device = useGlobalResponsiveDevice();
	// In a template or a Query Loop the block prints the title itself, from its attributes.
	const shownPost = useShownPost(clientId, context);
	const { editPost } = useDispatch(editorStore);

	const { linkTitle = false } = attributes;

	const titleColor = getResponsiveValue(attributes.titleColor, device, '#111827');
	const titleFontSize = safeNum(
		getResponsiveValue(
			attributes.titleFontSize,
			device,
			({ desktop: 18, tablet: 17 })[device] ?? 16
		),
		18
	);
	const titleFontFamily = getResponsiveValue(attributes.titleFontFamily, device, 'inherit');

	// Only one accordion open at a time per tab.
	const [openSettingsPanel, setOpenSettingsPanel] = useState(null);
	const [openStylesPanel, setOpenStylesPanel] = useState(null);

	const titlePalette = useMemo(
		() => [
			{ name: 'Gray 900', color: '#111827' },
			{ name: 'Blue 600', color: '#2563eb' },
			{ name: 'Red 600', color: '#dc2626' },
			{ name: 'Green 600', color: '#16a34a' },
			{ name: 'Purple 600', color: '#7c3aed' },
			{ name: 'Black', color: '#000000' },
			{ name: 'White', color: '#ffffff' },
		],
		[]
	);

	const updateResponsiveAttribute = (attributeName, value) => {
		setAttributes({
			[attributeName]: setResponsiveValue(attributes[attributeName], device, value),
		});
	};

	/**
	 * Push the style into the meta of the post that is open in the editor.
	 * editPost() keeps the value inside the editor state, so it is written
	 * with the normal post save instead of a separate silent REST write.
	 */
	const lastSyncedRef = useRef('');

	useEffect(() => {
		if (!shownPost.id || shownPost.printed) { return; }

		const payload = {
			titleColor: setResponsiveValue(attributes.titleColor, device, titleColor || '#111827'),
			titleFontSize: setResponsiveValue(attributes.titleFontSize, device, safeNum(titleFontSize, 18)),
			titleFontFamily: setResponsiveValue(attributes.titleFontFamily, device, titleFontFamily || 'inherit'),
		};

		const nextSignature = JSON.stringify(payload);
		const savedSignature = JSON.stringify(shownPost.meta?.[META_KEY] ?? null);

		// Nothing changed since the last write, and nothing differs from what
		// is already stored on the post.
		if (lastSyncedRef.current === nextSignature && savedSignature === nextSignature) { return; }
		if (savedSignature === nextSignature) {
			lastSyncedRef.current = nextSignature;
			return;
		}

		lastSyncedRef.current = nextSignature;
		editPost({ meta: { [META_KEY]: payload } });
	}, [
		shownPost.id,
		shownPost.meta,
		shownPost.printed,
		titleColor,
		titleFontSize,
		titleFontFamily,
		attributes.titleColor,
		attributes.titleFontSize,
		attributes.titleFontFamily,
		device,
		editPost,
	]);

	const titleText = decodeEntities(shownPost.title);

	const blockProps = useBlockProps({
		className:
			'uplifters-site-builder-blocks-posts-title-block uplifters-site-builder-blocks-posts-title-editor-preview',
	});

	const renderTitle = () => {
		if (!linkTitle) { return titleText; }

		return (
			<a href={shownPost.link || '#'} style={{ ...styles.link, color: titleColor }}>
				{titleText}
			</a>
		);
	};

	let bindNote = __('This block uses the title of the post you are editing.', 'uplifters-site-builder-blocks');
	if (shownPost.inLoop) {
		bindNote = __('On the site this block shows the title of each post in the loop.', 'uplifters-site-builder-blocks');
	} else if (shownPost.printed) {
		bindNote = __('On the site this block shows the title of the post being viewed.', 'uplifters-site-builder-blocks');
	}

	const PrintedTitle = shownPost.inLoop ? 'h2' : 'h1';

	return (
		<>
			{/* Settings tab */}
			<InspectorControls group="settings">
				<PanelBody
					key={`uplifters-site-builder-blocks-posts-title-settings-${openSettingsPanel === 'link' ? 'open' : 'closed'}`}
					title="Link"
					initialOpen={false}
					opened={openSettingsPanel === 'link'}
					onToggle={(next) => setOpenSettingsPanel(next ? 'link' : null)}
				>
					<p style={{ marginTop: 0, color: '#6b7280' }}>
						{bindNote}
					</p>

					<div style={styles.controlGap}>
						<ToggleControl
							label="Link Title"
							checked={!!linkTitle}
							onChange={(v) => setAttributes({ linkTitle: !!v })}
						/>
					</div>
				</PanelBody>
			</InspectorControls>

			{/* Styles tab */}
			<InspectorControls group="styles">
				<PanelBody
					key={`uplifters-site-builder-blocks-posts-title-color-${openStylesPanel === 'title-color' ? 'open' : 'closed'}`}
					title="Colors"
					initialOpen={false}
					opened={openStylesPanel === 'title-color'}
					onToggle={(next) => setOpenStylesPanel(next ? 'title-color' : null)}
				>
					<p>Text Color</p>

					<ColorPalette
						colors={titlePalette}
						value={titleColor}
						onChange={(v) => updateResponsiveAttribute('titleColor', v || '#111827')}
						enableAlpha
					/>
				</PanelBody>

				<PanelBody
					key={`uplifters-site-builder-blocks-posts-title-size-${openStylesPanel === 'title-size' ? 'open' : 'closed'}`}
					title="Typography"
					initialOpen={false}
					opened={openStylesPanel === 'title-size'}
					onToggle={(next) => setOpenStylesPanel(next ? 'title-size' : null)}
				>
					<RangeControl
						label="Title Size (px)"
						value={titleFontSize}
						onChange={(v) => updateResponsiveAttribute('titleFontSize', safeNum(v, 18))}
						min={12}
						max={96}
						step={1}
					/>

					<FontFamilyControl
						label="Font Family"
						value={titleFontFamily}
						onChange={(v) => updateResponsiveAttribute('titleFontFamily', v)}
					/>
				</PanelBody>
			</InspectorControls>

			{/* Editor canvas preview only. Frontend output comes from render.php. */}
			<div {...blockProps}>
				{shownPost.printed && (
					<PrintedTitle
						className="uplifters-site-builder-blocks-posts-title"
						style={{
							color: titleColor,
							fontSize: `${safeNum(titleFontSize, 18)}px`,
							fontFamily: getFontFamilyCss(titleFontFamily),
						}}
					>
						{titleText || __('Post Title', 'uplifters-site-builder-blocks')}
					</PrintedTitle>
				)}

				{!shownPost.printed && titleText === '' && (
					<div style={styles.message}>
						{__('This post has no title yet. Type a title above.', 'uplifters-site-builder-blocks')}
					</div>
				)}

				{!shownPost.printed && titleText !== '' && (
					<div style={styles.card}>
						<h3
							style={{
								...styles.title,
								color: titleColor,
								fontSize: `${safeNum(titleFontSize, 18)}px`,
								fontFamily: getFontFamilyCss(titleFontFamily),
							}}
						>
							{renderTitle()}
						</h3>
					</div>
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="posts-title" /> : <Editor {...props} />;
}