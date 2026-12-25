import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import { __ } from '@wordpress/i18n';
import {
	InspectorControls,
	useBlockProps,
} from '@wordpress/block-editor';
import {
	PanelBody,
	RangeControl,
	SelectControl,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';
import { useDispatch, useSelect } from '@wordpress/data';
import { store as editorStore } from '@wordpress/editor';
import { store as coreStore } from '@wordpress/core-data';
import { useEffect, useMemo, useRef, useState } from '@wordpress/element';
import { useShownPost } from '../../blocks-section-shown-post/shown-post';

const META_KEY = 'uplifters_site_builder_blocks_post_featured_image_style';

const clamp = (value, min, max, fallback) => {
	const n = Number(value);

	if (!Number.isFinite(n)) { return fallback; }
	if (n < min) { return min; }
	if (n > max) { return max; }

	return n;
};

const styles = {
	message: {
		textAlign: 'center',
		paddingTop: '40px',
		paddingBottom: '40px',
		color: '#6b7280',
	},
	card: {
		backgroundColor: '#ffffff',
		borderRadius: '12px',
		boxShadow: '0 4px 10px rgba(0, 0, 0, 0.12)',
		padding: '24px',
	},
	previewWrap: {
		width: '100%',
	},
	previewImage: {
		display: 'block',
		width: '100%',
		height: 'auto',
	},
	previewFallback: {
		textAlign: 'center',
		paddingTop: '40px',
		paddingBottom: '40px',
		color: '#6b7280',
		borderWidth: '1px',
		borderStyle: 'dashed',
		borderColor: '#d1d5db',
	},
};

/**
 * The image a featured image's ID stands for. The ID comes from the post as it
 * is being edited, so a newly chosen image shows before the post is saved.
 *
 * @param {number} mediaId The image, or 0 for none.
 * @return {{url: string, alt: string, isLoading: boolean}} The image.
 */
function useImage(mediaId) {
	return useSelect((select) => {
		const media = mediaId ? select(coreStore).getMedia(mediaId) : null;
		const sizes = media?.media_details?.sizes;

		return {
			url: sizes?.large?.source_url || sizes?.full?.source_url || media?.source_url || '',
			alt: media?.alt_text || '',
			isLoading: !!mediaId && !media && !select(coreStore).hasFinishedResolution('getMedia', [mediaId]),
		};
	}, [mediaId]);
}

function Editor({ attributes, setAttributes, context, clientId }) {
	// In a template or a Query Loop the block prints the image itself, from its attributes.
	const shownPost = useShownPost(clientId, context);
	const image = useImage(shownPost.mediaId);

	const {
		imageAspectRatio = '',
		imageBackgroundColor = '#ffffff',
		imageBorderRadius = 12,
		imageShadowX = 0,
		imageShadowY = 10,
		imageShadowBlur = 30,
		imageShadowSpread = 0,
		imageShadowOpacity = 0.18,
	} = attributes;

	const { editPost } = useDispatch(editorStore);

	// Only one accordion open at a time per tab.
	const [openStylesPanel, setOpenStylesPanel] = useState(null);

	const backgroundPalette = useMemo(
		() => [
			{ name: 'White', color: '#ffffff' },
			{ name: 'Gray 50', color: '#f9fafb' },
			{ name: 'Gray 100', color: '#f3f4f6' },
			{ name: 'Gray 200', color: '#e5e7eb' },
			{ name: 'Blue 50', color: '#eff6ff' },
			{ name: 'Black', color: '#000000' },
		],
		[]
	);

	const radius = clamp(imageBorderRadius, 0, 200, 12);

	const shadowCss = `${clamp(imageShadowX, -100, 100, 0)}px ${clamp(
		imageShadowY,
		-100,
		100,
		10
	)}px ${clamp(imageShadowBlur, 0, 200, 30)}px ${clamp(
		imageShadowSpread,
		-100,
		100,
		0
	)}px rgba(0, 0, 0, ${clamp(imageShadowOpacity, 0, 1, 0.18)})`;

	/**
	 * Push the style into the meta of the post that is open in the editor.
	 * editPost() keeps the value inside the editor state, so it is written
	 * with the normal post save instead of a separate silent REST write.
	 */
	const lastSyncedRef = useRef('');

	useEffect(() => {
		if (!shownPost.id || shownPost.printed) { return; }

		const payload = {
			imageBackgroundColor: imageBackgroundColor || '#ffffff',
			imageBorderRadius: clamp(imageBorderRadius, 0, 200, 12),
			imageShadowX: clamp(imageShadowX, -100, 100, 0),
			imageShadowY: clamp(imageShadowY, -100, 100, 10),
			imageShadowBlur: clamp(imageShadowBlur, 0, 200, 30),
			imageShadowSpread: clamp(imageShadowSpread, -100, 100, 0),
			imageShadowOpacity: clamp(imageShadowOpacity, 0, 1, 0.18),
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
		imageBackgroundColor,
		imageBorderRadius,
		imageShadowX,
		imageShadowY,
		imageShadowBlur,
		imageShadowSpread,
		imageShadowOpacity,
		editPost,
	]);

	const blockProps = useBlockProps({
		className:
			'uplifters-site-builder-blocks-posts-featured-image-block uplifters-site-builder-blocks-posts-featured-image-editor-preview',
	});

	let sourceNote = __('This block uses the Featured Image of the post you are editing. Change it from the Featured Image box in the post sidebar.', 'uplifters-site-builder-blocks');
	if (shownPost.inLoop) {
		sourceNote = __('On the site this block shows the featured image of each post in the loop.', 'uplifters-site-builder-blocks');
	} else if (shownPost.printed) {
		sourceNote = __('On the site this block shows the featured image of the post being viewed.', 'uplifters-site-builder-blocks');
	}

	const frameStyle = {
		backgroundColor: imageBackgroundColor || '#ffffff',
		borderRadius: `${radius}px`,
		boxShadow: shadowCss,
	};

	return (
		<>
			{/* Settings tab */}
			<InspectorControls group="settings">
				<PanelBody title="Image" initialOpen={false}>
					<p style={{ marginTop: 0, color: '#6b7280' }}>
						{sourceNote}
					</p>
				</PanelBody>
			</InspectorControls>

			{/* Styles tab */}
			<InspectorControls group="styles">
				{shownPost.printed && (
					<PanelBody
						title="Shape"
						initialOpen={false}
						opened={openStylesPanel === 'image-shape'}
						onToggle={(next) => setOpenStylesPanel(next ? 'image-shape' : null)}
					>
						<SelectControl
							label={__('Aspect Ratio', 'uplifters-site-builder-blocks')}
							value={imageAspectRatio}
							options={[
								{ label: __('Original', 'uplifters-site-builder-blocks'), value: '' },
								{ label: '16:9', value: '16/9' },
								{ label: '3:2', value: '3/2' },
								{ label: '4:3', value: '4/3' },
								{ label: '1:1', value: '1/1' },
							]}
							onChange={(value) => setAttributes({ imageAspectRatio: value })}
							__nextHasNoMarginBottom
						/>
					</PanelBody>
				)}

				<PanelBody
					key={`uplifters-site-builder-blocks-posts-featured-image-bg-${
						openStylesPanel === 'image-background' ? 'open' : 'closed'
					}`}
					title="Colors"
					initialOpen={false}
					opened={openStylesPanel === 'image-background'}
					onToggle={(next) => setOpenStylesPanel(next ? 'image-background' : null)}
				>
					<p>Background Color</p>

					<ColorPalette
						colors={backgroundPalette}
						value={imageBackgroundColor}
						onChange={(value) =>
							setAttributes({ imageBackgroundColor: value || '#ffffff' })
						}
						enableAlpha
					/>
				</PanelBody>

				<PanelBody
					key={`uplifters-site-builder-blocks-posts-featured-image-radius-${
						openStylesPanel === 'image-radius' ? 'open' : 'closed'
					}`}
					title="Border"
					initialOpen={false}
					opened={openStylesPanel === 'image-radius'}
					onToggle={(next) => setOpenStylesPanel(next ? 'image-radius' : null)}
				>
					<RangeControl
						label="Border Radius (px)"
						value={imageBorderRadius}
						onChange={(value) =>
							setAttributes({ imageBorderRadius: clamp(value, 0, 200, 12) })
						}
						min={0}
						max={100}
						step={1}
					/>
				</PanelBody>

				<PanelBody
					key={`uplifters-site-builder-blocks-posts-featured-image-shadow-${
						openStylesPanel === 'image-shadow' ? 'open' : 'closed'
					}`}
					title="Shadow"
					initialOpen={false}
					opened={openStylesPanel === 'image-shadow'}
					onToggle={(next) => setOpenStylesPanel(next ? 'image-shadow' : null)}
				>
					<RangeControl
						label="Shadow X (px)"
						value={imageShadowX}
						onChange={(value) => setAttributes({ imageShadowX: clamp(value, -100, 100, 0) })}
						min={-50}
						max={50}
						step={1}
					/>

					<RangeControl
						label="Shadow Y (px)"
						value={imageShadowY}
						onChange={(value) => setAttributes({ imageShadowY: clamp(value, -100, 100, 10) })}
						min={-50}
						max={80}
						step={1}
					/>

					<RangeControl
						label="Shadow Blur (px)"
						value={imageShadowBlur}
						onChange={(value) => setAttributes({ imageShadowBlur: clamp(value, 0, 200, 30) })}
						min={0}
						max={120}
						step={1}
					/>

					<RangeControl
						label="Shadow Spread (px)"
						value={imageShadowSpread}
						onChange={(value) =>
							setAttributes({ imageShadowSpread: clamp(value, -100, 100, 0) })
						}
						min={-20}
						max={60}
						step={1}
					/>

					<RangeControl
						label="Shadow Opacity"
						value={imageShadowOpacity}
						onChange={(value) =>
							setAttributes({ imageShadowOpacity: clamp(value, 0, 1, 0.18) })
						}
						min={0}
						max={1}
						step={0.05}
					/>
				</PanelBody>
			</InspectorControls>

			{/* Editor canvas preview only. Frontend output comes from render.php. */}
			<div {...blockProps}>
				{image.isLoading && (
					<div style={styles.message}>
						{__('Loading featured image…', 'uplifters-site-builder-blocks')}
					</div>
				)}

				{!image.isLoading && image.url && (
					<div style={shownPost.printed ? undefined : styles.card}>
						<div style={{ ...styles.previewWrap, ...frameStyle, overflow: 'hidden' }}>
							<img
								src={image.url}
								alt={image.alt}
								style={{
									...styles.previewImage,
									borderRadius: frameStyle.borderRadius,
									...(shownPost.printed && imageAspectRatio ? { aspectRatio: imageAspectRatio, objectFit: 'cover' } : {}),
								}}
							/>
						</div>
					</div>
				)}

				{!image.isLoading && !image.url && shownPost.printed && (
					<div
						style={{
							...styles.previewFallback,
							...frameStyle,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							aspectRatio: imageAspectRatio || '3/2',
						}}
					>
						{__('Featured Image', 'uplifters-site-builder-blocks')}
					</div>
				)}

				{!image.isLoading && !image.url && !shownPost.printed && (
					<div style={styles.card}>
						<div style={{ ...styles.previewFallback, ...frameStyle }}>
							{__(
								'No featured image set yet. Add one from the Featured Image box in the post sidebar.',
								'uplifters-site-builder-blocks'
							)}
						</div>
					</div>
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="posts-featured-image" /> : <Editor {...props} />;
}