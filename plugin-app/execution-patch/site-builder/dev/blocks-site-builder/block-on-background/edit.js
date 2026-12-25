import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import { __ } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import {
	useBlockProps,
	InspectorControls,
	MediaUpload,
	MediaUploadCheck,
	InnerBlocks,
	useSettings,
} from '@wordpress/block-editor';
import {
	PanelBody,
	Button,
	RangeControl,
	BaseControl,
	GradientPicker,
	Disabled,
	Notice,
} from '@wordpress/components';

import './editor.scss';
import { useGlobalResponsiveDevice } from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/responsive-device-register';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

/*
 * Height, width, padding, background color, gradient and overlay are set per
 * device: { desktop, tablet, mobile }. Desktop always has a value; tablet and
 * mobile get one of their own only once it is set there (null before) and
 * until then show the next larger device's, as render.php does on the site.
 * The canvas shows the device picked at the top of the editor.
 *
 * An image lies over a gradient, and a gradient over the color. What is picked
 * last is what shows: an image or a gradient takes the other away, and a color
 * takes the gradient away. Only an image stays until it is removed.
 */

/*
 * The number settings: desktop's value when it has none, the smallest and
 * largest value that count, and what desktop gets when its field is emptied
 * (its default, unless said). A height of 0 fits the content. A width nobody
 * set stays empty: the block is as wide as the page lets it be, 1200px at most.
 */
const NUMBERS = {
	blockHeight: { fallback: 400, min: 0 },
	blockWidth: { fallback: 1200, min: 1, cleared: null, optional: true },
	paddingTop: { fallback: 20, min: 0 },
	paddingBottom: { fallback: 20, min: 0 },
	paddingLeft: { fallback: 20, min: 0 },
	paddingRight: { fallback: 20, min: 0 },
	overlayOpacity: { fallback: 30, min: 0, max: 100, cleared: 0 },
};

// The other settings, bgColor and bgGradient, hold text: '' is none.

// No gradient on any device.
const NO_GRADIENT = { desktop: '', tablet: null, mobile: null };

const DEVICES = ['desktop', 'tablet', 'mobile'];

// The widest a person can set. A ready-made section says more (3840) for "no
// limit", which leaves the width to the page, as render.php does.
const WIDEST = 1920;

// Where a device's value comes from: its own first, then the larger devices.
const DEVICE_CHAIN = {
	desktop: ['desktop'],
	tablet: ['tablet', 'desktop'],
	mobile: ['mobile', 'tablet', 'desktop'],
};

const DEVICE_LABELS = {
	desktop: __('Desktop variant', 'uplifters-site-builder-blocks'),
	tablet: __('Tablet variant', 'uplifters-site-builder-blocks'),
	mobile: __('Mobile variant', 'uplifters-site-builder-blocks'),
};

const SAME_AS = {
	desktop: __('Same as desktop.', 'uplifters-site-builder-blocks'),
	tablet: __('Same as tablet.', 'uplifters-site-builder-blocks'),
};

/**
 * One device's own value of a setting.
 *
 * @param {string} key    The setting's name.
 * @param {*}      value  The setting: { desktop, tablet, mobile }.
 * @param {string} device desktop, tablet or mobile.
 * @return {?(number|string)} The value ('' is no color), or null where the device has none of its own.
 */
const ownValue = (key, value, device) => {
	const raw = value && typeof value === 'object' ? value[device] : undefined;
	const number = NUMBERS[key];

	if (!number) {
		return typeof raw === 'string' ? raw : null;
	}

	return typeof raw === 'number' && Number.isFinite(raw) && raw >= number.min && raw <= (number.max ?? Infinity)
		? raw
		: null;
};

/**
 * The device whose value a device shows: its own, or the nearest larger one
 * with a value.
 *
 * @param {string} key    The setting's name.
 * @param {*}      value  The setting.
 * @param {string} device desktop, tablet or mobile.
 * @return {?string} That device, or null when none has one (the default shows).
 */
const valueSource = (key, value, device) =>
	(DEVICE_CHAIN[device] || DEVICE_CHAIN.desktop).find(
		(from) => ownValue(key, value, from) !== null
	) || null;

function Editor({ attributes, setAttributes }) {
	const { bgImageId, bgImageUrl } = attributes;

	const [themeGradients, themeColors] = useSettings('color.gradients', 'color.palette');

	const device = useGlobalResponsiveDevice();

	// The value a device shows, the picked one unless said.
	const shown = (key, on = device) => {
		const from = valueSource(key, attributes[key], on);

		if (from) {
			return ownValue(key, attributes[key], from);
		}

		return NUMBERS[key] ? NUMBERS[key].fallback : '';
	};

	// Whether the picked device, tablet or mobile, has a value of its own.
	const isOwn = (key) =>
		device !== 'desktop' && valueSource(key, attributes[key], device) === device;

	// On tablet and mobile, where a value the device has not got comes from.
	const sameAs = (key) => {
		if (device === 'desktop' || isOwn(key)) {
			return '';
		}

		return SAME_AS[valueSource(key, attributes[key], device) === 'tablet' ? 'tablet' : 'desktop'];
	};

	// The setting with the picked device's value changed.
	const withValue = (key, value) => ({
		...(attributes[key] && typeof attributes[key] === 'object' ? attributes[key] : {}),
		[device]: value,
	});

	// A number for the picked device. Emptied or reset: desktop goes back to
	// its default, tablet and mobile to the next larger device's value.
	const setNumber = (key, next) => {
		let value = null;

		if (typeof next === 'number' && Number.isFinite(next)) {
			value = next;
		} else if (device === 'desktop') {
			value = 'cleared' in NUMBERS[key] ? NUMBERS[key].cleared : NUMBERS[key].fallback;
		}

		setAttributes({ [key]: withValue(key, value) });
	};

	const [openSettingsPanel, setOpenSettingsPanel] = useState(null);
	const [openStylesPanel, setOpenStylesPanel] = useState(null);

	// Only one background source can be active at a time: an image, or a
	// gradient on any device.
	const hasImage = !!bgImageUrl;
	const hasGradient = DEVICES.some((from) => !!ownValue('bgGradient', attributes.bgGradient, from));

	const onSelectMedia = (media) => {
		setAttributes({
			bgImageId: media?.id || 0,
			bgImageUrl: media?.url || '',
			// Selecting an image clears the gradient, on every device.
			bgGradient: NO_GRADIENT,
		});
	};

	const removeMedia = () => {
		setAttributes({
			bgImageId: 0,
			bgImageUrl: '',
		});
	};

	const onSelectGradient = (value) => {
		setAttributes({
			bgGradient: { ...withValue('bgGradient', value || ''), ...(value ? {} : following()) },
			// Selecting a gradient clears any image.
			...(value ? { bgImageId: 0, bgImageUrl: '' } : {}),
		});
	};

	const gradient = shown('bgGradient');

	// The smaller devices with the picked one's gradient, up to the first that
	// differs: they follow it. A ready-made section gives each device its own
	// copy of the gradient, which would stay on phones otherwise.
	const following = () => {
		const smaller = DEVICES.slice(DEVICES.indexOf(device) + 1);
		const other = smaller.findIndex((on) => shown('bgGradient', on) !== gradient);

		return Object.fromEntries((other < 0 ? smaller : smaller.slice(0, other)).map((on) => [on, null]));
	};

	const onSelectColor = (value) => {
		if (!value || !gradient) {
			setAttributes({ bgColor: withValue('bgColor', value || '') });
			return;
		}

		// A gradient would cover the color: the color takes its place.
		const same = following();

		setAttributes({
			bgColor: { ...withValue('bgColor', value), ...same },
			bgGradient: { ...withValue('bgGradient', ''), ...same },
		});
	};

	// Back to the larger device's background: its gradient too, where the color took it away.
	const resetColor = () => {
		setAttributes({
			bgColor: withValue('bgColor', null),
			...(ownValue('bgGradient', attributes.bgGradient, device) === '' ? { bgGradient: withValue('bgGradient', null) } : {}),
		});
	};

	const imageValue = bgImageUrl ? `url(${bgImageUrl})` : 'none';

	const blockStyle = {
		'--uplifters-site-builder-blocks-block-on-background-height': `${shown('blockHeight')}px`,
		'--uplifters-site-builder-blocks-block-on-background-width': `${shown('blockWidth')}px`,
		'--uplifters-site-builder-blocks-block-on-background-padding-top': `${shown('paddingTop')}px`,
		'--uplifters-site-builder-blocks-block-on-background-padding-bottom': `${shown('paddingBottom')}px`,
		'--uplifters-site-builder-blocks-block-on-background-padding-left': `${shown('paddingLeft')}px`,
		'--uplifters-site-builder-blocks-block-on-background-padding-right': `${shown('paddingRight')}px`,
		'--uplifters-site-builder-blocks-block-on-background-bg-color': shown('bgColor') || 'transparent',
		'--uplifters-site-builder-blocks-block-on-background-bg-image': imageValue,
		// The image wins over a gradient, as on the site.
		'--uplifters-site-builder-blocks-block-on-background-bg-gradient': !hasImage && gradient ? gradient : 'none',
		'--uplifters-site-builder-blocks-block-on-background-overlay': `rgba(0, 0, 0, ${shown('overlayOpacity') / 100})`,
	};

	// A width of its own wins over the page's (style.scss).
	const widthFrom = valueSource('blockWidth', attributes.blockWidth, device);
	const hasWidth = !!widthFrom && shown('blockWidth') <= WIDEST;

	const blockProps = useBlockProps({
		className: `uplifters-site-builder-blocks-block-on-background${hasWidth ? ' has-width' : ''}`,
		style: blockStyle,
	});

	const toggleSettingsPanel = (panelName) => {
		setOpenSettingsPanel((current) =>
			current === panelName ? null : panelName
		);
	};

	const toggleStylesPanel = (panelName) => {
		setOpenStylesPanel((current) =>
			current === panelName ? null : panelName
		);
	};

	// Which device the settings below it set.
	const deviceBadge = (
		<div className="uplifters-site-builder-blocks-block-on-background__device">
			{DEVICE_LABELS[device] || DEVICE_LABELS.desktop}
		</div>
	);

	/**
	 * A slider for one number setting, on the picked device. On tablet and
	 * mobile it says where a value it has not got comes from, and Reset
	 * takes back one it has.
	 *
	 * @param {string} key   The setting's name.
	 * @param {string} label The slider's label.
	 * @param {number} min   Smallest value.
	 * @param {number} max   Largest value.
	 * @param {string} note  Help shown on every device, or ''.
	 */
	const numberControl = (key, label, min, max, note = '') => {
		// Nothing set on any device up to this one.
		const empty = !!NUMBERS[key].optional && !valueSource(key, attributes[key], device);
		const help = [note, !empty && sameAs(key)].filter(Boolean).join(' ');

		return (
			<RangeControl
				label={label}
				value={empty ? undefined : shown(key)}
				onChange={(value) => setNumber(key, value)}
				min={min}
				max={max}
				help={help || undefined}
				allowReset={isOwn(key) || (!!NUMBERS[key].optional && !empty && device === 'desktop')}
				resetFallbackValue={undefined}
				__next40pxDefaultSize
				__nextHasNoMarginBottom
			/>
		);
	};

	/**
	 * A color or gradient picker for one setting, on the picked device.
	 * Clearing it leaves the device with none; on tablet and mobile Reset
	 * goes back to the next larger device's.
	 *
	 * @param {string}   key     The setting's name.
	 * @param {string}   label   The picker's label.
	 * @param {Element}  control The picker.
	 * @param {Function} reset   What Reset does.
	 * @param {string}   covered What lies over it, said in place of where its value comes from.
	 */
	const colorControl = (key, label, control, reset, covered = '') => (
		<BaseControl help={covered || sameAs(key) || undefined}>
			<BaseControl.VisualLabel>{label}</BaseControl.VisualLabel>
			{control}
			{!covered && isOwn(key) && (
				<Button
					className="uplifters-site-builder-blocks-block-on-background__reset"
					variant="secondary"
					size="small"
					onClick={reset}
				>
					{__('Reset', 'uplifters-site-builder-blocks')}
				</Button>
			)}
		</BaseControl>
	);

	const gradientPicker = (
		<GradientPicker
			aria-label={__('Background Gradient', 'uplifters-site-builder-blocks')}
			value={gradient || undefined}
			gradients={themeGradients || []}
			onChange={onSelectGradient}
			clearable
			__experimentalIsRenderedInSidebar
		/>
	);

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Background Image', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'background'}
					onToggle={() => toggleSettingsPanel('background')}
				>
					{hasGradient && (
						<Notice
							status="warning"
							isDismissible={false}
							actions={[{ label: __('Clear Gradient', 'uplifters-site-builder-blocks'), onClick: () => setAttributes({ bgGradient: NO_GRADIENT }) }]}
						>
							{__(
								'A background gradient is active. Clear the gradient to use an image instead.',
								'uplifters-site-builder-blocks'
							)}
						</Notice>
					)}

					<MediaUploadCheck>
						<MediaUpload
							onSelect={onSelectMedia}
							allowedTypes={['image']}
							value={bgImageId}
							render={({ open }) => (
								<BaseControl>
									<BaseControl.VisualLabel>{__('Background Image', 'uplifters-site-builder-blocks')}</BaseControl.VisualLabel>
									{bgImageUrl && (
										<img
											className="uplifters-site-builder-blocks-block-on-background__preview"
											src={bgImageUrl}
											alt={__(
												'Background preview',
												'uplifters-site-builder-blocks'
											)}
										/>
									)}

									<Button
										className="uplifters-site-builder-blocks-block-on-background__media-button"
										onClick={open}
										variant="secondary"
										disabled={hasGradient}
										__next40pxDefaultSize
									>
										{bgImageId
											? __(
													'Replace Image',
													'uplifters-site-builder-blocks'
											  )
											: __(
													'Upload Image',
													'uplifters-site-builder-blocks'
											  )}
									</Button>

									{bgImageUrl && (
										<Button
											onClick={removeMedia}
											variant="link"
											isDestructive
										>
											{__(
												'Remove Image',
												'uplifters-site-builder-blocks'
											)}
										</Button>
									)}
								</BaseControl>
							)}
						/>
					</MediaUploadCheck>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Colors', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'colors'}
					onToggle={() => toggleStylesPanel('colors')}
				>
					{deviceBadge}

					{hasImage && (
						<Notice
							status="warning"
							isDismissible={false}
							actions={[{ label: __('Remove Image', 'uplifters-site-builder-blocks'), onClick: removeMedia }]}
						>
							{__(
								'A background image is active. Remove the image to use a color instead.',
								'uplifters-site-builder-blocks'
							)}
						</Notice>
					)}

					{colorControl(
						'bgColor',
						__('Background color', 'uplifters-site-builder-blocks'),
						<ColorPalette
							aria-label={__('Background color', 'uplifters-site-builder-blocks')}
							colors={themeColors || []}
							// Under a gradient no color is picked yet, so any of them can be.
							value={(!gradient && shown('bgColor')) || undefined}
							onChange={onSelectColor}
							enableAlpha
						/>,
						resetColor,
						gradient ? __('A background gradient is active. Pick a color to use it instead.', 'uplifters-site-builder-blocks') : ''
					)}

					{numberControl(
						'overlayOpacity',
						__('Overlay Darken (%)', 'uplifters-site-builder-blocks'),
						0,
						100
					)}
				</PanelBody>

				<PanelBody
					title={__('Gradient', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'gradient'}
					onToggle={() => toggleStylesPanel('gradient')}
				>
					{deviceBadge}

					{hasImage && (
						<Notice
							status="warning"
							isDismissible={false}
							actions={[{ label: __('Remove Image', 'uplifters-site-builder-blocks'), onClick: removeMedia }]}
						>
							{__(
								'A background image is active. Remove the image to use a gradient instead.',
								'uplifters-site-builder-blocks'
							)}
						</Notice>
					)}

					{colorControl(
						'bgGradient',
						__('Background Gradient', 'uplifters-site-builder-blocks'),
						hasImage ? <Disabled>{gradientPicker}</Disabled> : gradientPicker,
						() => setAttributes({ bgGradient: withValue('bgGradient', null) })
					)}
				</PanelBody>

				<PanelBody
					title={__('Layout', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'layout'}
					onToggle={() => toggleStylesPanel('layout')}
				>
					{deviceBadge}

					{numberControl(
						'blockHeight',
						__('Block Height (px)', 'uplifters-site-builder-blocks'),
						0,
						1200,
						__('0 fits the content.', 'uplifters-site-builder-blocks')
					)}
					{numberControl(
						'blockWidth',
						__('Block Width (px)', 'uplifters-site-builder-blocks'),
						200,
						WIDEST,
						__('Empty is as wide as the page allows.', 'uplifters-site-builder-blocks')
					)}
				</PanelBody>

				<PanelBody
					title={__('Spacing', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'spacing'}
					onToggle={() => toggleStylesPanel('spacing')}
				>
					{deviceBadge}

					{numberControl(
						'paddingTop',
						__('Padding Top (px)', 'uplifters-site-builder-blocks'),
						0,
						200
					)}
					{numberControl(
						'paddingBottom',
						__('Padding Bottom (px)', 'uplifters-site-builder-blocks'),
						0,
						200
					)}
					{numberControl(
						'paddingLeft',
						__('Padding Left (px)', 'uplifters-site-builder-blocks'),
						0,
						200
					)}
					{numberControl(
						'paddingRight',
						__('Padding Right (px)', 'uplifters-site-builder-blocks'),
						0,
						200
					)}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				<div
					className="uplifters-site-builder-blocks-block-on-background__overlay"
					aria-hidden="true"
				/>

				<div className="uplifters-site-builder-blocks-block-on-background__content">
					<InnerBlocks
						renderAppender={InnerBlocks.ButtonBlockAppender}
					/>
				</div>
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="block-on-background" /> : <Editor {...props} />;
}
