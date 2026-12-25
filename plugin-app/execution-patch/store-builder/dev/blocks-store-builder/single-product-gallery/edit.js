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
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import { fetchSingleProductGallery } from '../../api-requests';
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

// Stand-ins where no product is in context (the Single Product template).
const SAMPLE_SLIDES = [
	{ id: 1, tint: '#e2e8f0' },
	{ id: 2, tint: '#dbeafe' },
	{ id: 3, tint: '#fce7f3' },
	{ id: 4, tint: '#dcfce7' },
];

// Same Bootstrap Icons chevrons render.php prints.
const PREV = 'M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0';
const NEXT = 'M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708';

function Editor({ attributes, setAttributes, context }) {
	const device = useGlobalResponsiveDevice();

	const {
		lightbox = true,
		zoom = 'hover',
		arrowStyle = 'circle',
	} = attributes;

	const productId = Number(context?.postId) || 0;
	const isProductContext =
		productId > 0 && (!context?.postType || context.postType === 'product');

	const thumbsVisible = Number(getResponsiveValue(attributes, 'thumbsVisible', device, 5)) || 5;
	const imageRatio = getResponsiveValue(attributes, 'imageRatio', device, '1/1');
	const thumbSize = Number(getResponsiveValue(attributes, 'thumbSize', device, 80)) || 80;
	const thumbGap = Number(getResponsiveValue(attributes, 'thumbGap', device, 10));
	const thumbRadius = Number(getResponsiveValue(attributes, 'thumbRadius', device, 8));
	const activeBorderColor = getResponsiveValue(attributes, 'activeBorderColor', device, '#111827');
	const arrowBgColor = getResponsiveValue(attributes, 'arrowBgColor', device, '#ffffff');
	const arrowColor = getResponsiveValue(attributes, 'arrowColor', device, '#111827');

	const [images, setImages] = useState([]);
	const [loading, setLoading] = useState(isProductContext);
	const [current, setCurrent] = useState(0);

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
		let alive = true;

		if (!isProductContext) {
			setImages([]);
			setLoading(false);

			return undefined;
		}

		setLoading(true);

		fetchSingleProductGallery({ productId })
			.then((data) => {
				if (alive) {
					setImages(data);
					setCurrent(0);
				}
			})
			.catch(() => {
				if (alive) {
					setImages([]);
				}
			})
			.finally(() => {
				if (alive) {
					setLoading(false);
				}
			});

		return () => {
			alive = false;
		};
	}, [productId, isProductContext]);

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 500', 'uplifters-site-builder-blocks'), color: '#6b7280' },
			{ name: __('Gray 200', 'uplifters-site-builder-blocks'), color: '#e5e7eb' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
			{ name: __('Red 600', 'uplifters-site-builder-blocks'), color: '#dc2626' },
		],
		[]
	);

	const colorControl = (label, attributeName, value, fallback) => (
		<BaseControl>
			<BaseControl.VisualLabel>{label}</BaseControl.VisualLabel>
			<ColorPalette
				aria-label={label}
				colors={palette}
				value={value}
				onChange={(next) =>
					setResponsiveValue(attributes, setAttributes, attributeName, device, next || fallback)
				}
				enableAlpha
			/>
		</BaseControl>
	);

	const rangeControl = (label, attributeName, value, fallback, min, max) => (
		<RangeControl
			label={label}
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

	const slides = isProductContext ? images : SAMPLE_SLIDES;
	const shown = Math.min(current, Math.max(0, slides.length - 1));
	const many = slides.length > 1;
	const step = (direction) => setCurrent((index) => (index + direction + slides.length) % slides.length);

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-single-product-gallery',
			'uplifters-site-builder-blocks-single-product-gallery--editor',
			`uplifters-site-builder-blocks-single-product-gallery--device-${device}`,
			`is-arrow-${arrowStyle}`,
		].join(' '),
	});

	const arrowStyleProps = {
		backgroundColor: arrowStyle === 'plain' ? 'transparent' : arrowBgColor,
		color: arrowColor,
	};

	const renderSlide = (slide) =>
		slide.src ? (
			<img
				className="uplifters-site-builder-blocks-single-product-gallery__image"
				src={slide.src}
				srcSet={slide.srcset || undefined}
				alt={slide.alt}
				style={{ height: imageRatio === 'auto' ? 'auto' : '100%' }}
			/>
		) : (
			<span className="uplifters-site-builder-blocks-single-product-gallery__placeholder" style={{ background: slide.tint }} />
		);

	const renderPreview = () => {
		if (loading) {
			return <p className="uplifters-site-builder-blocks-single-product-gallery__note">{__('Loading images…', 'uplifters-site-builder-blocks')}</p>;
		}

		if (slides.length === 0) {
			return <p className="uplifters-site-builder-blocks-single-product-gallery__note">{__('This product has no images yet, so the site shows WooCommerce\'s placeholder image.', 'uplifters-site-builder-blocks')}</p>;
		}

		return (
			<>
				<div className="uplifters-site-builder-blocks-single-product-gallery__stage">
					<div
						className="uplifters-site-builder-blocks-single-product-gallery__frame"
						style={{ aspectRatio: imageRatio === 'auto' ? undefined : imageRatio.replace('/', ' / '), cursor: lightbox ? 'zoom-in' : undefined }}
					>
						{renderSlide(slides[shown])}
					</div>

					{many && (
						<>
							<button type="button" className="uplifters-site-builder-blocks-single-product-gallery__arrow is-prev" style={arrowStyleProps} aria-label={__('Previous image', 'uplifters-site-builder-blocks')} onClick={() => step(-1)}>
								<svg viewBox="0 0 16 16" aria-hidden="true"><path fillRule="evenodd" d={PREV} /></svg>
							</button>
							<button type="button" className="uplifters-site-builder-blocks-single-product-gallery__arrow is-next" style={arrowStyleProps} aria-label={__('Next image', 'uplifters-site-builder-blocks')} onClick={() => step(1)}>
								<svg viewBox="0 0 16 16" aria-hidden="true"><path fillRule="evenodd" d={NEXT} /></svg>
							</button>
						</>
					)}
				</div>

				{many && (
					<ul
						className="uplifters-site-builder-blocks-single-product-gallery__thumbs"
						style={{ gap: `${thumbGap}px`, maxWidth: `${thumbsVisible * thumbSize + (thumbsVisible - 1) * thumbGap}px` }}
					>
						{slides.map((slide, index) => (
							<li key={slide.id} style={{ width: `${thumbSize}px` }}>
								<button
									type="button"
									className={`uplifters-site-builder-blocks-single-product-gallery__thumb${index === shown ? ' is-active' : ''}`}
									style={{ borderRadius: `${thumbRadius}px`, borderColor: index === shown ? activeBorderColor : 'transparent' }}
									aria-label={`${index + 1} / ${slides.length}`}
									onClick={() => setCurrent(index)}
								>
									{slide.thumbnail ? <img src={slide.thumbnail} alt="" /> : <span className="uplifters-site-builder-blocks-single-product-gallery__placeholder" style={{ background: slide.tint }} />}
								</button>
							</li>
						))}
					</ul>
				)}

				{!isProductContext && (
					<p className="uplifters-site-builder-blocks-single-product-gallery__note">
						{__('Example images. On the site each product shows its own, and the chosen variation\'s image.', 'uplifters-site-builder-blocks')}
					</p>
				)}
			</>
		);
	};

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Lightbox and Zoom', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'lightboxZoom'}
					onToggle={() => toggleSettingsPanel('lightboxZoom')}
				>
					<p style={{ marginTop: 0, color: '#6b7280' }}>
						{__('The product\'s main image and gallery images, thumbnails under them. Choosing a variation shows its image.', 'uplifters-site-builder-blocks')}
					</p>

					<ToggleControl
						label={__('Lightbox', 'uplifters-site-builder-blocks')}
						help={__('The large image opens full screen, with arrows, swipe, Esc to close and the image captions.', 'uplifters-site-builder-blocks')}
						checked={Boolean(lightbox)}
						onChange={(value) => setAttributes({ lightbox: Boolean(value) })}
					/>

					<SelectControl
						label={__('Zoom', 'uplifters-site-builder-blocks')}
						value={zoom === 'off' ? 'off' : 'hover'}
						options={[
							{ label: __('Off', 'uplifters-site-builder-blocks'), value: 'off' },
							{ label: __('On hover', 'uplifters-site-builder-blocks'), value: 'hover' },
						]}
						help={zoom !== 'off' ? __('With a mouse, the image zooms where the pointer is. On phones, pinch to zoom in the lightbox.', 'uplifters-site-builder-blocks') : ''}
						onChange={(value) => setAttributes({ zoom: value })}
					/>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Image', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'image'}
					onToggle={() => toggleStylesPanel('image')}
				>
					<SelectControl
						label={__('Image Ratio', 'uplifters-site-builder-blocks')}
						value={imageRatio}
						options={[
							{ label: __('Square (1:1)', 'uplifters-site-builder-blocks'), value: '1/1' },
							{ label: __('Portrait (4:5)', 'uplifters-site-builder-blocks'), value: '4/5' },
							{ label: __('Portrait (3:4)', 'uplifters-site-builder-blocks'), value: '3/4' },
							{ label: __('Landscape (4:3)', 'uplifters-site-builder-blocks'), value: '4/3' },
							{ label: __('Wide (16:9)', 'uplifters-site-builder-blocks'), value: '16/9' },
							{ label: __('Original', 'uplifters-site-builder-blocks'), value: 'auto' },
						]}
						onChange={(value) =>
							setResponsiveValue(attributes, setAttributes, 'imageRatio', device, value)
						}
					/>
				</PanelBody>

				<PanelBody
					title={__('Thumbnails', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'thumbnails'}
					onToggle={() => toggleStylesPanel('thumbnails')}
				>
					{rangeControl(__('Thumbnails Visible', 'uplifters-site-builder-blocks'), 'thumbsVisible', thumbsVisible, 5, 2, 10)}
					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'thumbSize', thumbSize, 80, 40, 160)}
					{rangeControl(__('Gap (px)', 'uplifters-site-builder-blocks'), 'thumbGap', thumbGap, 10, 0, 40)}
					{rangeControl(__('Radius (px)', 'uplifters-site-builder-blocks'), 'thumbRadius', thumbRadius, 8, 0, 40)}
					{colorControl(__('Active Thumbnail Border', 'uplifters-site-builder-blocks'), 'activeBorderColor', activeBorderColor, '#111827')}
				</PanelBody>

				<PanelBody
					title={__('Arrows', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'arrows'}
					onToggle={() => toggleStylesPanel('arrows')}
				>
					<SelectControl
						label={__('Arrow Style', 'uplifters-site-builder-blocks')}
						value={arrowStyle}
						options={[
							{ label: __('Circle', 'uplifters-site-builder-blocks'), value: 'circle' },
							{ label: __('Square', 'uplifters-site-builder-blocks'), value: 'square' },
							{ label: __('Plain', 'uplifters-site-builder-blocks'), value: 'plain' },
						]}
						onChange={(value) => setAttributes({ arrowStyle: value })}
					/>

					{arrowStyle !== 'plain' && colorControl(__('Arrow Background', 'uplifters-site-builder-blocks'), 'arrowBgColor', arrowBgColor, '#ffffff')}
					{colorControl(__('Arrow Color', 'uplifters-site-builder-blocks'), 'arrowColor', arrowColor, '#111827')}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>{renderPreview()}</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="single-product-gallery" /> : <Editor {...props} />;
}
