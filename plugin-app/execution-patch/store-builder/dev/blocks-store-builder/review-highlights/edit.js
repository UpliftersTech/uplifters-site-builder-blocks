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
	Notice,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';

import { __, _n, sprintf } from '@wordpress/i18n';
import {
	RawHTML,
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import { fetchReviewHighlights, fetchProductCategories, flattenTerms } from '../../api-requests';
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

// ProductCard::SHADOWS.
const SHADOWS = {
	none: 'none',
	soft: '0 4px 14px rgba(17,24,39,.08)',
	strong: '0 10px 30px rgba(17,24,39,.16)',
};

function Editor({ attributes, setAttributes }) {
	const device = useGlobalResponsiveDevice();

	const {
		showSummary = true,
		showProduct = true,
		showDate = false,
		layout = 'grid',
		autoplay = true,
		cardShadow = 'none',
	} = attributes;

	const reviewCount = Number(attributes.number) || 6;
	const minRating = Number(attributes.minRating) || 4;
	const categoryId = Number(attributes.categoryId) || 0;
	const textLines = Number(attributes.textLines ?? 5);
	const speed = Number(attributes.speed) || 6000;

	const columns = Number(getResponsiveValue(attributes, 'columns', device, 3)) || 3;
	const gap = Number(getResponsiveValue(attributes, 'gap', device, 24));
	const showArrows = getResponsiveValue(attributes, 'showArrows', device, true) !== false;
	const showDots = getResponsiveValue(attributes, 'showDots', device, true) !== false;
	const cardBgColor = getResponsiveValue(attributes, 'cardBgColor', device, '#ffffff');
	const cardBorderColor = getResponsiveValue(attributes, 'cardBorderColor', device, '#e5e7eb');
	const cardRadius = Number(getResponsiveValue(attributes, 'cardRadius', device, 14));
	const cardPadding = Number(getResponsiveValue(attributes, 'cardPadding', device, 24));
	const starColor = getResponsiveValue(attributes, 'starColor', device, '#f59e0b');
	const textColor = getResponsiveValue(attributes, 'textColor', device, '#374151');
	const nameColor = getResponsiveValue(attributes, 'nameColor', device, '#111827');
	const mutedColor = getResponsiveValue(attributes, 'mutedColor', device, '#6b7280');
	const verifiedColor = getResponsiveValue(attributes, 'verifiedColor', device, '#15803d');
	const textFontFamily = getResponsiveValue(attributes, 'textFontFamily', device, 'inherit');
	const textFontSize = Number(getResponsiveValue(attributes, 'textFontSize', device, 16)) || 16;
	const nameFontSize = Number(getResponsiveValue(attributes, 'nameFontSize', device, 15)) || 15;
	const summaryFontSize = Number(getResponsiveValue(attributes, 'summaryFontSize', device, 40)) || 40;
	const arrowBgColor = getResponsiveValue(attributes, 'arrowBgColor', device, '#ffffff');
	const arrowColor = getResponsiveValue(attributes, 'arrowColor', device, '#111827');
	const dotColor = getResponsiveValue(attributes, 'dotColor', device, '#d1d5db');
	const dotActiveColor = getResponsiveValue(attributes, 'dotActiveColor', device, '#111827');

	const [reviews, setReviews] = useState([]);
	const [summary, setSummary] = useState({ average: 0, count: 0 });
	const [reviewsOn, setReviewsOn] = useState(true);
	const [loading, setLoading] = useState(true);
	const [categories, setCategories] = useState([]);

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

		setLoading(true);

		fetchReviewHighlights({ number: reviewCount, minRating, categoryId })
			.then((data) => {
				if (alive) {
					setReviews(data.reviews);
					setSummary(data.summary);
					setReviewsOn(data.reviewsOn);
				}
			})
			.catch(() => {
				if (alive) {
					setReviews([]);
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
	}, [reviewCount, minRating, categoryId]);

	useEffect(() => {
		let alive = true;

		fetchProductCategories()
			.then((data) => {
				if (alive) {
					setCategories(flattenTerms(Array.isArray(data) ? data : []));
				}
			})
			.catch(() => {});

		return () => {
			alive = false;
		};
	}, []);

	const palette = useMemo(
		() => [
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 700', 'uplifters-site-builder-blocks'), color: '#374151' },
			{ name: __('Gray 500', 'uplifters-site-builder-blocks'), color: '#6b7280' },
			{ name: __('Gray 200', 'uplifters-site-builder-blocks'), color: '#e5e7eb' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Amber 500', 'uplifters-site-builder-blocks'), color: '#f59e0b' },
			{ name: __('Green 700', 'uplifters-site-builder-blocks'), color: '#15803d' },
		],
		[]
	);

	const carousel = layout === 'carousel';

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-review-highlights',
			'uplifters-site-builder-blocks-review-highlights--editor',
			`uplifters-site-builder-blocks-review-highlights--device-${device}`,
			`is-${layout}`,
		].join(' '),
		style: { '--uplifters-site-builder-blocks-review-star': starColor },
	});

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

	const average = Math.floor(summary.average * 10) / 10;
	const visible = carousel ? reviews.slice(0, Math.max(1, columns)) : reviews;
	const message = { textAlign: 'center', padding: '40px 0', color: mutedColor };
	const card = {
		padding: `${cardPadding}px`,
		backgroundColor: cardBgColor,
		borderColor: cardBorderColor,
		borderRadius: `${cardRadius}px`,
		boxShadow: SHADOWS[cardShadow] || 'none',
	};
	const clamp = textLines > 0 ? { display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: textLines, overflow: 'hidden' } : {};

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Reviews', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'reviews'}
					onToggle={() => toggleSettingsPanel('reviews')}
				>
					<RangeControl
						label={__('Number of Reviews', 'uplifters-site-builder-blocks')}
						value={reviewCount}
						onChange={(value) => setAttributes({ number: Number(value) || 6 })}
						min={1}
						max={24}
						step={1}
					/>

					<SelectControl
						label={__('Minimum Rating', 'uplifters-site-builder-blocks')}
						value={String(minRating)}
						options={[5, 4, 3, 2, 1].map((stars) => ({
							label: sprintf(
								/* translators: %d: number of stars. */
								_n('%d star and up', '%d stars and up', stars, 'uplifters-site-builder-blocks'),
								stars
							),
							value: String(stars),
						}))}
						onChange={(value) => setAttributes({ minRating: Number(value) || 4 })}
					/>

					<SelectControl
						label={__('Category', 'uplifters-site-builder-blocks')}
						value={String(categoryId)}
						options={[
							{ label: __('All products', 'uplifters-site-builder-blocks'), value: '0' },
							...categories.map((term) => ({
								label: `${'— '.repeat(term.depth || 0)}${term.name}`,
								value: String(term.id),
							})),
						]}
						onChange={(value) => setAttributes({ categoryId: Number(value) || 0 })}
					/>

					<RangeControl
						label={__('Lines of Text', 'uplifters-site-builder-blocks')}
						help={__('Longer reviews are cut off on the card; 0 shows them whole.', 'uplifters-site-builder-blocks')}
						value={textLines}
						onChange={(value) => setAttributes({ textLines: Math.max(0, Number(value) || 0) })}
						min={0}
						max={20}
						step={1}
					/>

					<ToggleControl
						label={__('Show Store Rating Summary', 'uplifters-site-builder-blocks')}
						checked={Boolean(showSummary)}
						onChange={(value) => setAttributes({ showSummary: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Show Product Link', 'uplifters-site-builder-blocks')}
						checked={Boolean(showProduct)}
						onChange={(value) => setAttributes({ showProduct: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Show Date', 'uplifters-site-builder-blocks')}
						checked={Boolean(showDate)}
						onChange={(value) => setAttributes({ showDate: Boolean(value) })}
					/>

					<p className="uplifters-site-builder-blocks-review-highlights__panel-help">
						{__('Only real, approved reviews show, as they were written. Reviewers are named by first name and initial.', 'uplifters-site-builder-blocks')}
					</p>
				</PanelBody>

				{carousel && (
					<PanelBody
						title={__('Slider', 'uplifters-site-builder-blocks')}
						initialOpen={false}
						opened={openSettingsPanel === 'slider'}
						onToggle={() => toggleSettingsPanel('slider')}
					>
							<ToggleControl
								label={__('Play by Itself', 'uplifters-site-builder-blocks')}
								help={__('With a pause button. It also waits while a visitor points at it, touches it or tabs into it.', 'uplifters-site-builder-blocks')}
								checked={Boolean(autoplay)}
								onChange={(value) => setAttributes({ autoplay: Boolean(value) })}
							/>

							{autoplay && (
								<RangeControl
									label={__('Seconds per Review', 'uplifters-site-builder-blocks')}
									value={Math.round(speed / 1000)}
									onChange={(value) => setAttributes({ speed: Math.max(2, Number(value) || 6) * 1000 })}
									min={2}
									max={20}
									step={1}
								/>
							)}

							<ToggleControl
								label={__('Show Arrows', 'uplifters-site-builder-blocks')}
								checked={showArrows}
								onChange={(value) => setResponsiveValue(attributes, setAttributes, 'showArrows', device, Boolean(value))}
							/>

							<ToggleControl
								label={__('Show Dots', 'uplifters-site-builder-blocks')}
								checked={showDots}
								onChange={(value) => setResponsiveValue(attributes, setAttributes, 'showDots', device, Boolean(value))}
							/>
					</PanelBody>
				)}
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Layout', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'layout'}
					onToggle={() => toggleStylesPanel('layout')}
				>
					<SelectControl
						label={__('Layout', 'uplifters-site-builder-blocks')}
						value={layout}
						options={[
							{ label: __('Grid', 'uplifters-site-builder-blocks'), value: 'grid' },
							{ label: __('Carousel', 'uplifters-site-builder-blocks'), value: 'carousel' },
						]}
						onChange={(value) => setAttributes({ layout: value })}
					/>

					{rangeControl(carousel ? __('Reviews per View', 'uplifters-site-builder-blocks') : __('Columns', 'uplifters-site-builder-blocks'), 'columns', columns, 3, 1, 6)}
					{rangeControl(__('Gap (px)', 'uplifters-site-builder-blocks'), 'gap', gap, 24, 0, 80)}
				</PanelBody>

				<PanelBody
					title={__('Cards', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'cards'}
					onToggle={() => toggleStylesPanel('cards')}
				>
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

					{colorControl(__('Background', 'uplifters-site-builder-blocks'), 'cardBgColor', cardBgColor, '#ffffff')}
					{colorControl(__('Border', 'uplifters-site-builder-blocks'), 'cardBorderColor', cardBorderColor, '#e5e7eb')}
					{rangeControl(__('Corner Radius (px)', 'uplifters-site-builder-blocks'), 'cardRadius', cardRadius, 14, 0, 60)}
					{rangeControl(__('Padding (px)', 'uplifters-site-builder-blocks'), 'cardPadding', cardPadding, 24, 0, 80)}
					{colorControl(__('Stars', 'uplifters-site-builder-blocks'), 'starColor', starColor, '#f59e0b')}
					{colorControl(__('Verified Owner', 'uplifters-site-builder-blocks'), 'verifiedColor', verifiedColor, '#15803d')}
				</PanelBody>

				<PanelBody
					title={__('Typography', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'typography'}
					onToggle={() => toggleStylesPanel('typography')}
				>
					<ResponsiveFontFamilyControl
						label={__('Review Font Family', 'uplifters-site-builder-blocks')}
						device={device}
						attributes={attributes}
						setAttributes={setAttributes}
						attributeName="textFontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>

					{rangeControl(__('Review Size (px)', 'uplifters-site-builder-blocks'), 'textFontSize', textFontSize, 16, 10, 32)}
					{colorControl(__('Review Text', 'uplifters-site-builder-blocks'), 'textColor', textColor, '#374151')}
					{rangeControl(__('Name Size (px)', 'uplifters-site-builder-blocks'), 'nameFontSize', nameFontSize, 15, 10, 30)}
					{colorControl(__('Names and Links', 'uplifters-site-builder-blocks'), 'nameColor', nameColor, '#111827')}
					{colorControl(__('Details', 'uplifters-site-builder-blocks'), 'mutedColor', mutedColor, '#6b7280')}
					{showSummary && rangeControl(__('Average Rating Size (px)', 'uplifters-site-builder-blocks'), 'summaryFontSize', summaryFontSize, 40, 16, 96)}
				</PanelBody>

				{carousel && (
					<PanelBody
						title={__('Arrows and Dots', 'uplifters-site-builder-blocks')}
						initialOpen={false}
						opened={openStylesPanel === 'arrows'}
						onToggle={() => toggleStylesPanel('arrows')}
					>
						{colorControl(__('Arrow Background', 'uplifters-site-builder-blocks'), 'arrowBgColor', arrowBgColor, '#ffffff')}
						{colorControl(__('Arrow', 'uplifters-site-builder-blocks'), 'arrowColor', arrowColor, '#111827')}
						{colorControl(__('Dot', 'uplifters-site-builder-blocks'), 'dotColor', dotColor, '#d1d5db')}
						{colorControl(__('Current Dot', 'uplifters-site-builder-blocks'), 'dotActiveColor', dotActiveColor, '#111827')}
					</PanelBody>
				)}
			</InspectorControls>

			<div {...blockProps}>
				{!reviewsOn && (
					<Notice status="warning" isDismissible={false}>
						{__('Product reviews are switched off in WooCommerce → Settings → Products, so the block shows nothing.', 'uplifters-site-builder-blocks')}
					</Notice>
				)}

				{loading && <div style={message}>{__('Loading reviews…', 'uplifters-site-builder-blocks')}</div>}

				{!loading && reviews.length === 0 && (
					<div style={message}>
						{__('No approved reviews match yet, so the block shows nothing on the site.', 'uplifters-site-builder-blocks')}
					</div>
				)}

				{!loading && reviews.length > 0 && (
					<>
						{showSummary && summary.count > 0 && average > 0 && (
							<div className="uplifters-site-builder-blocks-review-highlights__summary">
								<span className="uplifters-site-builder-blocks-review-highlights__average" style={{ fontSize: `${summaryFontSize}px`, color: nameColor }}>
									{average.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
								</span>
								<span
									className="uplifters-site-builder-blocks-review-highlights__stars is-large"
									style={{ '--uplifters-site-builder-blocks-review-rating': `${(average / 5) * 100}%` }}
								/>
								<span className="uplifters-site-builder-blocks-review-highlights__count" style={{ color: mutedColor }}>
									{sprintf(
										/* translators: %s: number of reviews. */
										_n('Based on %s review', 'Based on %s reviews', summary.count, 'uplifters-site-builder-blocks'),
										summary.count.toLocaleString()
									)}
								</span>
							</div>
						)}

						<div className="uplifters-site-builder-blocks-review-highlights__viewport">
							<ul
								className="uplifters-site-builder-blocks-review-highlights__list"
								style={{ gridTemplateColumns: `repeat(${Math.max(1, Math.min(columns, visible.length))}, minmax(0, 1fr))`, gap: `${gap}px` }}
							>
								{visible.map((review) => (
									<li key={review.id} className="uplifters-site-builder-blocks-review-highlights__item" style={card}>
										<span
											className="uplifters-site-builder-blocks-review-highlights__stars"
											style={{ '--uplifters-site-builder-blocks-review-rating': `${(Number(review.rating) || 0) * 20}%` }}
										/>

										<RawHTML
											className="uplifters-site-builder-blocks-review-highlights__text"
											style={{ color: textColor, fontFamily: getFontFamilyCss(textFontFamily), fontSize: `${textFontSize}px`, ...clamp }}
										>
											{review.content}
										</RawHTML>

										<div className="uplifters-site-builder-blocks-review-highlights__meta" style={{ color: mutedColor }}>
											<span className="uplifters-site-builder-blocks-review-highlights__author" style={{ color: nameColor, fontSize: `${nameFontSize}px` }}>
												{review.author}
											</span>

											{review.verified && (
												<span className="uplifters-site-builder-blocks-review-highlights__verified" style={{ color: verifiedColor }}>
													{__('Verified owner', 'uplifters-site-builder-blocks')}
												</span>
											)}

											{showDate && <span>{review.date}</span>}

											{showProduct && (
												<span className="uplifters-site-builder-blocks-review-highlights__product" style={{ color: nameColor }}>
													{sprintf(
														/* translators: %s: product name. */
														__('On %s', 'uplifters-site-builder-blocks'),
														review.product
													)}
												</span>
											)}
										</div>
									</li>
								))}
							</ul>

							{carousel && showArrows && reviews.length > columns && (
								<>
									<span className="uplifters-site-builder-blocks-review-highlights__arrow is-prev" style={{ backgroundColor: arrowBgColor, color: arrowColor }}>‹</span>
									<span className="uplifters-site-builder-blocks-review-highlights__arrow is-next" style={{ backgroundColor: arrowBgColor, color: arrowColor }}>›</span>
								</>
							)}
						</div>

						{carousel && reviews.length > columns && (
							<div className="uplifters-site-builder-blocks-review-highlights__controls" style={{ color: mutedColor }}>
								{autoplay && <span className="uplifters-site-builder-blocks-review-highlights__pause">❚❚</span>}
								{showDots && (
									<span className="uplifters-site-builder-blocks-review-highlights__dots">
										{Array.from({ length: Math.ceil(reviews.length / Math.max(1, columns)) }, (unused, index) => (
											<span
												key={index}
												className="uplifters-site-builder-blocks-review-highlights__dot"
												style={{ backgroundColor: index === 0 ? dotActiveColor : dotColor, width: index === 0 ? '24px' : '10px' }}
											/>
										))}
									</span>
								)}
							</div>
						)}
					</>
				)}
			</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="review-highlights" /> : <Editor {...props} />;
}
