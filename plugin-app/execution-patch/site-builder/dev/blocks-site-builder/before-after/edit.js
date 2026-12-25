import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import { InspectorControls, MediaUpload, MediaUploadCheck, useBlockProps } from '@wordpress/block-editor';
import { BaseControl, Button, PanelBody, RangeControl, SelectControl, TextControl, ToggleControl } from '@wordpress/components';
import { useMemo, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';
import { ResponsiveFontFamilyControl, getFontFamilyCss } from '../../../../../dev-focal/editor-panel/inspector-panel/fonts-family/font-family-control';
import { useGlobalResponsiveDevice } from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/responsive-device-register';

import Scene from './scene';

/*
 * The Before / After block in the editor: the two photos with a handle
 * that drags here too (where it rests is the Start setting), the photos
 * and words in the settings. render.php draws the real block.
 */

const getResponsiveValue = (attributes, name, device, fallback = '') => {
	const value = attributes?.[name];

	if (null !== value && 'object' === typeof value && !Array.isArray(value)) {
		for (const key of ['desktop', 'tablet', 'mobile'].slice(0, ['desktop', 'tablet', 'mobile'].indexOf(device) + 1).reverse()) {
			if (undefined !== value[key] && null !== value[key] && '' !== value[key]) {
				return value[key];
			}
		}

		return fallback;
	}

	return undefined !== value && null !== value ? value : fallback;
};

const setResponsiveValue = (attributes, setAttributes, name, device, value) => {
	const current = attributes?.[name] && 'object' === typeof attributes[name] && !Array.isArray(attributes[name]) ? attributes[name] : {};

	setAttributes({ [name]: { ...current, [device]: value } });
};

const MARGINS = {
	left: { marginLeft: 0, marginRight: 'auto' },
	center: { marginLeft: 'auto', marginRight: 'auto' },
	right: { marginLeft: 'auto', marginRight: 0 },
};

const P = 'uplifters-site-builder-blocks-before-after';

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();
	const { beforeId = 0, beforeUrl = '', beforeAlt = '', afterId = 0, afterUrl = '', afterAlt = '', beforeLabel = '', afterLabel = '', showLabels = true, start = 50, direction = 'side', aspectRatio = '4/3' } = attributes;

	const get = (name, fallback) => getResponsiveValue(attributes, name, device, fallback);
	const maxWidth = Number(get('maxWidth', 960));
	const alignment = get('alignment', 'center');
	const radius = Number(get('radius', 12));
	const lineColor = get('lineColor', '#ffffff');
	const lineWidth = Number(get('lineWidth', 3));
	const handleSize = Number(get('handleSize', 44));
	const handleBgColor = get('handleBgColor', '#ffffff');
	const handleIconColor = get('handleIconColor', '#111827');
	const labelBgColor = get('labelBgColor', 'rgba(17,24,39,0.72)');
	const labelTextColor = get('labelTextColor', '#ffffff');
	const labelFontSize = Number(get('labelFontSize', 13));
	const fontFamily = get('fontFamily', 'inherit');

	const [openSettingsPanel, setOpenSettingsPanel] = useState(null);
	const [openStylesPanel, setOpenStylesPanel] = useState(null);
	// While the handle is dragged it moves here only; letting go saves it once.
	const [live, setLive] = useState(null);
	const frameRef = useRef(null);

	const toggleSettingsPanel = (name) => setOpenSettingsPanel((current) => (current === name ? null : name));
	const toggleStylesPanel = (name) => setOpenStylesPanel((current) => (current === name ? null : name));

	const up = 'up' === direction;
	const at = null !== live ? live : Math.max(0, Math.min(100, Number(start) || 0));
	const ratio = 'auto' === aspectRatio ? '4/3' : aspectRatio;

	const palette = useMemo(
		() => [
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Dark Glass', 'uplifters-site-builder-blocks'), color: 'rgba(17,24,39,0.72)' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
		],
		[]
	);

	const colorControl = (text, name, value, fallback) => (
		<BaseControl id={`uplifters-site-builder-blocks-before-after-${name}`} label={text}>
			<ColorPalette colors={palette} value={value} onChange={(color) => setResponsiveValue(attributes, setAttributes, name, device, color || fallback)} enableAlpha />
		</BaseControl>
	);

	const rangeControl = (text, name, value, fallback, min, max) => (
		<RangeControl
			label={text}
			value={value}
			onChange={(number) => setResponsiveValue(attributes, setAttributes, name, device, Number.isFinite(Number(number)) ? Number(number) : fallback)}
			min={min}
			max={max}
			step={1}
		/>
	);

	const photoControl = (side, label, id, url, alt) => (
		<BaseControl id={`uplifters-site-builder-blocks-before-after-${side}`} label={label}>
			<div className={`${P}__picker`}>
				{url ? <img src={url} alt="" /> : <Scene after={'after' === side} />}
				<MediaUploadCheck>
					<MediaUpload
						onSelect={(media) =>
							setAttributes({
								[`${side}Id`]: media?.id || 0,
								[`${side}Url`]: media?.sizes?.large?.url || media?.url || '',
								[`${side}Alt`]: media?.alt || '',
							})
						}
						allowedTypes={['image']}
						value={id}
						render={({ open }) => (
							<Button variant="primary" onClick={open}>
								{url ? __('Replace Photo', 'uplifters-site-builder-blocks') : __('Choose Photo', 'uplifters-site-builder-blocks')}
							</Button>
						)}
					/>
				</MediaUploadCheck>
				{url && (
					<Button variant="secondary" onClick={() => setAttributes({ [`${side}Id`]: 0, [`${side}Url`]: '', [`${side}Alt`]: '' })}>
						{__('Remove', 'uplifters-site-builder-blocks')}
					</Button>
				)}
			</div>
			{url && <TextControl label={__('Alternative Text', 'uplifters-site-builder-blocks')} value={alt} onChange={(value) => setAttributes({ [`${side}Alt`]: value })} />}
		</BaseControl>
	);

	const placeAt = (event) => {
		const box = frameRef.current?.getBoundingClientRect();
		let size = 0;

		if (box) {
			size = up ? box.height : box.width;
		}

		if (size > 0) {
			setLive(Math.max(0, Math.min(100, Math.round(((up ? event.clientY - box.top : event.clientX - box.left) / size) * 100))));
		}
	};

	const blockProps = useBlockProps({
		className: `${P} ${P}--editor ${up ? 'is-up' : 'is-side'}`,
		style: {
			maxWidth: `${maxWidth}px`,
			...MARGINS[alignment],
			fontFamily: getFontFamilyCss(fontFamily),
		},
	});

	const label = { background: labelBgColor, color: labelTextColor, fontSize: `${labelFontSize}px` };

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody title={__('Photos', 'uplifters-site-builder-blocks')} initialOpen={false} opened={'photos' === openSettingsPanel} onToggle={() => toggleSettingsPanel('photos')}>
					<p className={`${P}__help`}>{__('Use two photos of the same view, taken from the same place. Until you choose one, a drawing shows what the block does.', 'uplifters-site-builder-blocks')}</p>
					{photoControl('before', __('Before', 'uplifters-site-builder-blocks'), beforeId, beforeUrl, beforeAlt)}
					{photoControl('after', __('After', 'uplifters-site-builder-blocks'), afterId, afterUrl, afterAlt)}
				</PanelBody>

				<PanelBody title={__('Comparison', 'uplifters-site-builder-blocks')} initialOpen={false} opened={'comparison' === openSettingsPanel} onToggle={() => toggleSettingsPanel('comparison')}>
					<SelectControl
						label={__('Compare', 'uplifters-site-builder-blocks')}
						value={direction}
						options={[
							{ label: __('Side by side (drag left and right)', 'uplifters-site-builder-blocks'), value: 'side' },
							{ label: __('Top and bottom (drag up and down)', 'uplifters-site-builder-blocks'), value: 'up' },
						]}
						onChange={(value) => setAttributes({ direction: value })}
					/>
					<RangeControl
						label={__('Start (%)', 'uplifters-site-builder-blocks')}
						help={__('Where the handle rests before anyone moves it. You can drag it on the canvas too.', 'uplifters-site-builder-blocks')}
						value={at}
						onChange={(value) => setAttributes({ start: Number(value) || 0 })}
						min={0}
						max={100}
					/>
				</PanelBody>

				<PanelBody title={__('Labels', 'uplifters-site-builder-blocks')} initialOpen={false} opened={'labels' === openSettingsPanel} onToggle={() => toggleSettingsPanel('labels')}>
					<ToggleControl label={__('Show Labels', 'uplifters-site-builder-blocks')} checked={Boolean(showLabels)} onChange={(value) => setAttributes({ showLabels: Boolean(value) })} />
					<TextControl label={__('Before Label', 'uplifters-site-builder-blocks')} value={beforeLabel} placeholder={__('Before', 'uplifters-site-builder-blocks')} onChange={(value) => setAttributes({ beforeLabel: value })} />
					<TextControl label={__('After Label', 'uplifters-site-builder-blocks')} value={afterLabel} placeholder={__('After', 'uplifters-site-builder-blocks')} onChange={(value) => setAttributes({ afterLabel: value })} />
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody title={__('Layout', 'uplifters-site-builder-blocks')} initialOpen={false} opened={'layout' === openStylesPanel} onToggle={() => toggleStylesPanel('layout')}>
					<SelectControl
						label={__('Alignment', 'uplifters-site-builder-blocks')}
						value={alignment}
						options={[
							{ label: __('Left', 'uplifters-site-builder-blocks'), value: 'left' },
							{ label: __('Center', 'uplifters-site-builder-blocks'), value: 'center' },
							{ label: __('Right', 'uplifters-site-builder-blocks'), value: 'right' },
						]}
						onChange={(value) => setResponsiveValue(attributes, setAttributes, 'alignment', device, value)}
					/>
					{rangeControl(__('Max Width (px)', 'uplifters-site-builder-blocks'), 'maxWidth', maxWidth, 960, 200, 2400)}
				</PanelBody>

				<PanelBody
					title={__('Border', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={'border' === openStylesPanel}
					onToggle={() => toggleStylesPanel('border')}
				>
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'radius', radius, 12, 0, 80)}
				</PanelBody>

				<PanelBody title={__('Handle', 'uplifters-site-builder-blocks')} initialOpen={false} opened={'handle' === openStylesPanel} onToggle={() => toggleStylesPanel('handle')}>
					<SelectControl
						label={__('Shape', 'uplifters-site-builder-blocks')}
						value={aspectRatio}
						options={[
							{ label: __('Wide (16:9)', 'uplifters-site-builder-blocks'), value: '16/9' },
							{ label: __('Landscape (3:2)', 'uplifters-site-builder-blocks'), value: '3/2' },
							{ label: __('Classic (4:3)', 'uplifters-site-builder-blocks'), value: '4/3' },
							{ label: __('Square (1:1)', 'uplifters-site-builder-blocks'), value: '1/1' },
							{ label: __('Portrait (3:4)', 'uplifters-site-builder-blocks'), value: '3/4' },
							{ label: __('The after photo\'s own', 'uplifters-site-builder-blocks'), value: 'auto' },
						]}
						onChange={(value) => setAttributes({ aspectRatio: value })}
					/>

					{rangeControl(__('Handle Size (px)', 'uplifters-site-builder-blocks'), 'handleSize', handleSize, 44, 24, 96)}
					{rangeControl(__('Line Width (px)', 'uplifters-site-builder-blocks'), 'lineWidth', lineWidth, 3, 1, 12)}
					{colorControl(__('Line', 'uplifters-site-builder-blocks'), 'lineColor', lineColor, '#ffffff')}
					{colorControl(__('Handle', 'uplifters-site-builder-blocks'), 'handleBgColor', handleBgColor, '#ffffff')}
					{colorControl(__('Arrows', 'uplifters-site-builder-blocks'), 'handleIconColor', handleIconColor, '#111827')}
				</PanelBody>

				<PanelBody title={__('Labels', 'uplifters-site-builder-blocks')} initialOpen={false} opened={'labels' === openStylesPanel} onToggle={() => toggleStylesPanel('labels')}>
					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'labelBgColor', labelBgColor, 'rgba(17,24,39,0.72)')}
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'labelTextColor', labelTextColor, '#ffffff')}
					{rangeControl(__('Size (px)', 'uplifters-site-builder-blocks'), 'labelFontSize', labelFontSize, 13, 9, 28)}
					<ResponsiveFontFamilyControl
						label={__('Font Family', 'uplifters-site-builder-blocks')}
						device={device}
						attributes={attributes}
						setAttributes={setAttributes}
						attributeName="fontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				<div
					ref={frameRef}
					className={`${P}__frame`}
					style={{ aspectRatio: ratio, borderRadius: `${radius}px`, cursor: up ? 'row-resize' : 'col-resize' }}
					onPointerDown={(event) => {
						event.currentTarget.setPointerCapture(event.pointerId);
						placeAt(event);
					}}
					onPointerMove={(event) => null !== live && placeAt(event)}
					onPointerUp={() => {
						if (null !== live) {
							setAttributes({ start: live });
							setLive(null);
						}
					}}
					onPointerCancel={() => setLive(null)}
				>
					<div className={`${P}__after`}>{afterUrl ? <img className={`${P}__image`} src={afterUrl} alt="" /> : <Scene after className={`${P}__image`} />}</div>
					<div className={`${P}__before`} style={{ clipPath: up ? `inset(0 0 ${100 - at}% 0)` : `inset(0 ${100 - at}% 0 0)` }}>
						{beforeUrl ? <img className={`${P}__image`} src={beforeUrl} alt="" /> : <Scene className={`${P}__image`} />}
					</div>
					{showLabels && (
						<>
							<span className={`${P}__label is-before`} style={label}>
								{beforeLabel || __('Before', 'uplifters-site-builder-blocks')}
							</span>
							<span className={`${P}__label is-after`} style={label}>
								{afterLabel || __('After', 'uplifters-site-builder-blocks')}
							</span>
						</>
					)}
					<div
						className={`${P}__divider`}
						style={
							up
								? { top: `${at}%`, height: `${lineWidth}px`, marginTop: `${-lineWidth / 2}px`, background: lineColor }
								: { left: `${at}%`, width: `${lineWidth}px`, marginLeft: `${-lineWidth / 2}px`, background: lineColor }
						}
					>
						<span className={`${P}__handle`} style={{ width: `${handleSize}px`, height: `${handleSize}px`, background: handleBgColor, color: handleIconColor }}>
							<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" focusable="false" style={up ? { transform: 'rotate(90deg)' } : undefined}>
								<path d="M9.5 6.5 4 12l5.5 5.5 1.4-1.4L6.8 12l4.1-4.1zm5 0-1.4 1.4 4.1 4.1-4.1 4.1 1.4 1.4L20 12z" />
							</svg>
						</span>
					</div>
				</div>
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="before-after" /> : <Editor {...props} />;
}
