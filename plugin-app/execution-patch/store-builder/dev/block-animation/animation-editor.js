/**
 * The Animation panel, for the store module's blocks only.
 *
 * BlockAnimation (PHP) passes the names of the blocks that get it
 * (window.upliftersSiteBuilderBlocksAnimationBlocks) and loads this script
 * before the blocks' own scripts, so the uplAnimation attribute is on each
 * of them as it registers, as it is on the server. Every other block,
 * WordPress's, WooCommerce's and the site module's included, is left alone.
 *
 * Nothing inside one of the store module's own *-layout blocks (BlockAnimation
 * passes their names too) gets the panel, at any depth, whatever is added to it
 * later; the same block elsewhere on a page keeps it, inside the site module's Group,
 * Row and Column Layouts included.
 */

import { InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	RangeControl,
	SelectControl,
} from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';

const ATTRIBUTE = 'uplAnimation';
const BLOCKS = new Set(Array.isArray(window.upliftersSiteBuilderBlocksAnimationBlocks) ? window.upliftersSiteBuilderBlocksAnimationBlocks : []);
const NO_PANEL_INSIDE = Array.isArray(window.upliftersSiteBuilderBlocksAnimationLayouts) ? window.upliftersSiteBuilderBlocksAnimationLayouts : [];

const DEFAULTS = { type: '', direction: 'up', duration: 600, delay: 0, easing: 'ease-out', play: 'once', offset: 10 };

addFilter('blocks.registerBlockType', 'uplifters-site-builder-blocks/animation-attribute', (settings, name) => {
	if (!BLOCKS.has(name) || settings.attributes?.[ATTRIBUTE]) {
		return settings;
	}

	return {
		...settings,
		attributes: {
			...settings.attributes,
			[ATTRIBUTE]: { type: 'object', default: {} },
		},
	};
});

function AnimationPanel({ attributes, setAttributes }) {
	const animation = { ...DEFAULTS, ...(attributes[ATTRIBUTE] || {}) };
	const set = (changes) => setAttributes({ [ATTRIBUTE]: { ...animation, ...changes } });

	return (
		<InspectorControls group="settings">
			<PanelBody title={__('Animation', 'uplifters-site-builder-blocks')} initialOpen={false}>
				<SelectControl
					label={__('Type', 'uplifters-site-builder-blocks')}
					value={animation.type}
					options={[
						{ label: __('None', 'uplifters-site-builder-blocks'), value: '' },
						{ label: __('Fade', 'uplifters-site-builder-blocks'), value: 'fade' },
						{ label: __('Slide', 'uplifters-site-builder-blocks'), value: 'slide' },
						{ label: __('Zoom', 'uplifters-site-builder-blocks'), value: 'zoom' },
					]}
					help={__('Plays as the block scrolls into view. Blocks already in view when the page opens show at once.', 'uplifters-site-builder-blocks')}
					onChange={(value) => (value ? set({ type: value }) : setAttributes({ [ATTRIBUTE]: {} }))}
				/>

				{animation.type === 'slide' && (
					<SelectControl
						label={__('Direction', 'uplifters-site-builder-blocks')}
						value={animation.direction}
						options={[
							{ label: __('Up', 'uplifters-site-builder-blocks'), value: 'up' },
							{ label: __('Down', 'uplifters-site-builder-blocks'), value: 'down' },
							{ label: __('Left', 'uplifters-site-builder-blocks'), value: 'left' },
							{ label: __('Right', 'uplifters-site-builder-blocks'), value: 'right' },
						]}
						onChange={(value) => set({ direction: value })}
					/>
				)}

				{animation.type && (
					<>
						<RangeControl
							label={__('Duration (ms)', 'uplifters-site-builder-blocks')}
							value={Number(animation.duration)}
							onChange={(value) => set({ duration: Number(value) || DEFAULTS.duration })}
							min={100}
							max={3000}
							step={50}
						/>
						<RangeControl
							label={__('Delay (ms)', 'uplifters-site-builder-blocks')}
							value={Number(animation.delay)}
							onChange={(value) => set({ delay: Number(value) || 0 })}
							min={0}
							max={3000}
							step={50}
						/>
						<SelectControl
							label={__('Easing', 'uplifters-site-builder-blocks')}
							value={animation.easing}
							options={[
								{ label: __('Ease out (smooth stop)', 'uplifters-site-builder-blocks'), value: 'ease-out' },
								{ label: __('Ease', 'uplifters-site-builder-blocks'), value: 'ease' },
								{ label: __('Ease in and out', 'uplifters-site-builder-blocks'), value: 'ease-in-out' },
								{ label: __('Linear', 'uplifters-site-builder-blocks'), value: 'linear' },
							]}
							onChange={(value) => set({ easing: value })}
						/>
						<SelectControl
							label={__('Play', 'uplifters-site-builder-blocks')}
							value={animation.play}
							options={[
								{ label: __('Once', 'uplifters-site-builder-blocks'), value: 'once' },
								{ label: __('Every time it comes into view', 'uplifters-site-builder-blocks'), value: 'every' },
							]}
							onChange={(value) => set({ play: value })}
						/>
						<RangeControl
							label={__('Trigger Offset (% of the screen)', 'uplifters-site-builder-blocks')}
							help={__('How far into the screen the block comes before it plays.', 'uplifters-site-builder-blocks')}
							value={Number(animation.offset)}
							onChange={(value) => set({ offset: Number(value) || 0 })}
							min={0}
							max={50}
							step={1}
						/>
					</>
				)}
			</PanelBody>
		</InspectorControls>
	);
}

function SelectedBlockAnimation({ clientId, attributes, setAttributes }) {
	const insideLayout = useSelect(
		(select) => select('core/block-editor').getBlockParentsByBlockName(clientId, NO_PANEL_INSIDE).length > 0,
		[clientId]
	);

	return insideLayout ? null : <AnimationPanel attributes={attributes} setAttributes={setAttributes} />;
}

addFilter(
	'editor.BlockEdit',
	'uplifters-site-builder-blocks/animation-panel',
	createHigherOrderComponent(
		(BlockEdit) =>
			function AnimationEdit(props) {
				if (!BLOCKS.has(props.name) || props.attributes?.preview) {
					return <BlockEdit {...props} />;
				}

				return (
					<>
						<BlockEdit {...props} />
						{props.isSelected && <SelectedBlockAnimation clientId={props.clientId} attributes={props.attributes} setAttributes={props.setAttributes} />}
					</>
				);
			},
		'withUpliftersSiteBuilderBlocksAnimation'
	)
);
