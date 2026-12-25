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

import { __, _n, sprintf } from '@wordpress/i18n';
import {
	RawHTML,
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

import { fetchProductReviewList } from '../../api-requests';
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

// What the preview shows where no product is in context (the Single Product
// template).
const SAMPLE = {
	summary: { average: 4.5, count: 4, counts: { 5: 3, 4: 0, 3: 1, 2: 0, 1: 0 } },
	reviews: [
		{ id: 1, author: 'Alex', date: '', rating: 5, verified: true, content: `<p>${__('Lovely quality, fits perfectly.', 'uplifters-site-builder-blocks')}</p>` },
		{ id: 2, author: 'Sam', date: '', rating: 5, verified: false, content: `<p>${__('Great value. Shipping was quick.', 'uplifters-site-builder-blocks')}</p>` },
		{ id: 3, author: 'Jordan', date: '', rating: 3, verified: true, content: `<p>${__('Nice, but runs a little small.', 'uplifters-site-builder-blocks')}</p>` },
	],
	total: 4,
	reviewsOn: true,
	reviewsOpen: true,
};

function Editor({ attributes, setAttributes, context }) {
	const device = useGlobalResponsiveDevice();

	const {
		showSummary = true,
		perPage = 5,
		loadMode = 'pagination',
		showVerified = true,
		showWriteReview = true,
		cardStyle = 'boxed',
	} = attributes;

	const productId = Number(context?.postId) || 0;
	const isProductContext =
		productId > 0 && (!context?.postType || context.postType === 'product');

	const starColor = getResponsiveValue(attributes, 'starColor', device, '#f59e0b');
	const barColor = getResponsiveValue(attributes, 'barColor', device, '#f59e0b');
	const barTrackColor = getResponsiveValue(attributes, 'barTrackColor', device, '#f3f4f6');
	const fontFamily = getResponsiveValue(attributes, 'fontFamily', device, 'inherit');
	const fontSize = Number(getResponsiveValue(attributes, 'fontSize', device, 15)) || 15;
	const authorColor = getResponsiveValue(attributes, 'authorColor', device, '#111827');
	const textColor = getResponsiveValue(attributes, 'textColor', device, '#4b5563');

	const [data, setData] = useState(null);
	const [loading, setLoading] = useState(isProductContext);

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
			setData(null);
			setLoading(false);

			return undefined;
		}

		setLoading(true);

		fetchProductReviewList({ productId, perPage })
			.then((result) => {
				if (alive) {
					setData(result);
				}
			})
			.catch(() => {
				if (alive) {
					setData(null);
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
	}, [productId, isProductContext, perPage]);

	const palette = useMemo(
		() => [
			{ name: __('Amber 500', 'uplifters-site-builder-blocks'), color: '#f59e0b' },
			{ name: __('Gray 900', 'uplifters-site-builder-blocks'), color: '#111827' },
			{ name: __('Gray 600', 'uplifters-site-builder-blocks'), color: '#4b5563' },
			{ name: __('Gray 100', 'uplifters-site-builder-blocks'), color: '#f3f4f6' },
			{ name: __('White', 'uplifters-site-builder-blocks'), color: '#ffffff' },
			{ name: __('Green 600', 'uplifters-site-builder-blocks'), color: '#16a34a' },
			{ name: __('Blue 600', 'uplifters-site-builder-blocks'), color: '#2563eb' },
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

	const source = isProductContext ? data : SAMPLE;

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-product-review-list',
			'uplifters-site-builder-blocks-product-review-list--editor',
			`uplifters-site-builder-blocks-product-review-list--device-${device}`,
			`is-card-${cardStyle}`,
		].join(' '),
		style: {
			color: textColor,
			fontFamily: getFontFamilyCss(fontFamily),
			fontSize: `${fontSize}px`,
		},
	});

	const stars = (rating) => (
		<span
			className="uplifters-site-builder-blocks-product-review-list__stars"
			style={{ color: starColor, '--uplifters-site-builder-blocks-product-rating': `${Math.max(0, Math.min(100, (rating / 5) * 100))}%` }}
			aria-hidden="true"
		/>
	);

	const renderPreview = () => {
		if (loading) {
			return <p className="uplifters-site-builder-blocks-product-review-list__note">{__('Loading reviews…', 'uplifters-site-builder-blocks')}</p>;
		}

		if (!source) {
			return <p className="uplifters-site-builder-blocks-product-review-list__note">{__('The reviews could not be loaded. On the site the block shows them as usual.', 'uplifters-site-builder-blocks')}</p>;
		}

		if (!source.reviewsOn || !source.reviewsOpen) {
			return <p className="uplifters-site-builder-blocks-product-review-list__note">{__('Reviews are switched off for the store or for this product, so the block shows nothing on the site.', 'uplifters-site-builder-blocks')}</p>;
		}

		const { summary, reviews, total } = source;
		const pages = Math.max(1, Math.ceil(total / (Number(perPage) || 5)));

		return (
			<>
				{showSummary && summary.count > 0 && (
					<div className="uplifters-site-builder-blocks-product-review-list__summary">
						<div className="uplifters-site-builder-blocks-product-review-list__average">
							<p className="uplifters-site-builder-blocks-product-review-list__score" style={{ color: authorColor }}>{Number(summary.average).toFixed(1)}</p>
							{stars(summary.average)}
							<p className="uplifters-site-builder-blocks-product-review-list__based">
								{sprintf(
									/* translators: %s: number of reviews. */
									_n('Based on %s review', 'Based on %s reviews', summary.count, 'uplifters-site-builder-blocks'),
									summary.count
								)}
							</p>
						</div>

						<ul className="uplifters-site-builder-blocks-product-review-list__bars">
							{[5, 4, 3, 2, 1].map((count) => {
								const amount = Number(summary.counts?.[count]) || 0;

								return (
									<li key={count} className="uplifters-site-builder-blocks-product-review-list__bar-row">
										<span>
											{sprintf(
												/* translators: %d: number of stars. */
												_n('%d star', '%d stars', count, 'uplifters-site-builder-blocks'),
												count
											)}
										</span>
										<span className="uplifters-site-builder-blocks-product-review-list__bar" style={{ backgroundColor: barTrackColor }}>
											<span className="uplifters-site-builder-blocks-product-review-list__bar-fill" style={{ width: `${summary.count ? (amount / summary.count) * 100 : 0}%`, backgroundColor: barColor }} />
										</span>
										<span className="uplifters-site-builder-blocks-product-review-list__bar-count">{amount}</span>
									</li>
								);
							})}
						</ul>
					</div>
				)}

				{reviews.length > 0 ? (
					<ol className="uplifters-site-builder-blocks-product-review-list__list">
						{reviews.map((review) => (
							<li key={review.id} className="uplifters-site-builder-blocks-product-review-list__review">
								{review.rating > 0 && stars(review.rating)}
								<p className="uplifters-site-builder-blocks-product-review-list__meta">
									<span className="uplifters-site-builder-blocks-product-review-list__author" style={{ color: authorColor }}>{review.author}</span>
									{showVerified && review.verified && (
										<span className="uplifters-site-builder-blocks-product-review-list__verified">{__('Verified owner', 'uplifters-site-builder-blocks')}</span>
									)}
									{review.date && <span>{review.date}</span>}
								</p>
								<div className="uplifters-site-builder-blocks-product-review-list__text">
									<RawHTML>{review.content}</RawHTML>
								</div>
							</li>
						))}
					</ol>
				) : (
					<p className="uplifters-site-builder-blocks-product-review-list__empty">{__('There are no reviews yet.', 'uplifters-site-builder-blocks')}</p>
				)}

				{pages > 1 && loadMode === 'load-more' && (
					<span className="uplifters-site-builder-blocks-product-review-list__more">{__('Load more reviews', 'uplifters-site-builder-blocks')}</span>
				)}

				{pages > 1 && loadMode !== 'load-more' && (
					<ul className="uplifters-site-builder-blocks-product-review-list__pages">
						{Array.from({ length: pages }, (_, index) => (
							<li key={index}>
								<span aria-current={index === 0 ? 'page' : undefined}>{index + 1}</span>
							</li>
						))}
					</ul>
				)}

				{showWriteReview && (
					<span className="uplifters-site-builder-blocks-product-review-list__write">{__('Write a review', 'uplifters-site-builder-blocks')}</span>
				)}

				{!isProductContext && (
					<p className="uplifters-site-builder-blocks-product-review-list__note">
						{__('Example reviews. On the site each product shows its own.', 'uplifters-site-builder-blocks')}
					</p>
				)}
			</>
		);
	};

	return (
		<>
			<InspectorControls group="settings">
				<PanelBody
					title={__('Reviews', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'reviews'}
					onToggle={() => toggleSettingsPanel('reviews')}
				>
					<p style={{ marginTop: 0, color: '#6b7280' }}>
						{__('The product\'s reviews, newest first. Follows WooCommerce\'s review settings: with reviews off, the block shows nothing.', 'uplifters-site-builder-blocks')}
					</p>

					<ToggleControl
						label={__('Show Summary', 'uplifters-site-builder-blocks')}
						help={__('The average rating, the number of reviews and a bar for each star.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showSummary)}
						onChange={(value) => setAttributes({ showSummary: Boolean(value) })}
					/>

					<RangeControl
						label={__('Reviews per Page', 'uplifters-site-builder-blocks')}
						value={Number(perPage) || 5}
						onChange={(value) => setAttributes({ perPage: Number(value) || 5 })}
						min={1}
						max={50}
						step={1}
					/>

					<SelectControl
						label={__('Load', 'uplifters-site-builder-blocks')}
						value={loadMode}
						options={[
							{ label: __('Pagination', 'uplifters-site-builder-blocks'), value: 'pagination' },
							{ label: __('Load more', 'uplifters-site-builder-blocks'), value: 'load-more' },
						]}
						onChange={(value) => setAttributes({ loadMode: value })}
					/>

					<ToggleControl
						label={__('Show Verified Label', 'uplifters-site-builder-blocks')}
						help={__('"Verified owner" on reviews from customers who bought the product.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showVerified)}
						onChange={(value) => setAttributes({ showVerified: Boolean(value) })}
					/>

					<ToggleControl
						label={__('Show "Write a review"', 'uplifters-site-builder-blocks')}
						help={__('A button that jumps to WooCommerce\'s review form.', 'uplifters-site-builder-blocks')}
						checked={Boolean(showWriteReview)}
						onChange={(value) => setAttributes({ showWriteReview: Boolean(value) })}
					/>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Stars and Bars', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'stars'}
					onToggle={() => toggleStylesPanel('stars')}
				>
					{colorControl(__('Star Color', 'uplifters-site-builder-blocks'), 'starColor', starColor, '#f59e0b')}
					{colorControl(__('Bar Color', 'uplifters-site-builder-blocks'), 'barColor', barColor, '#f59e0b')}
					{colorControl(__('Bar Track', 'uplifters-site-builder-blocks'), 'barTrackColor', barTrackColor, '#f3f4f6')}
				</PanelBody>

				<PanelBody
					title={__('Cards', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'cards'}
					onToggle={() => toggleStylesPanel('cards')}
				>
					<SelectControl
						label={__('Card Style', 'uplifters-site-builder-blocks')}
						value={cardStyle}
						options={[
							{ label: __('Boxed', 'uplifters-site-builder-blocks'), value: 'boxed' },
							{ label: __('Divided', 'uplifters-site-builder-blocks'), value: 'divided' },
							{ label: __('Plain', 'uplifters-site-builder-blocks'), value: 'plain' },
						]}
						onChange={(value) => setAttributes({ cardStyle: value })}
					/>
				</PanelBody>

				<PanelBody
					title={__('Typography', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'typography'}
					onToggle={() => toggleStylesPanel('typography')}
				>
					<ResponsiveFontFamilyControl
						label={__('Font Family', 'uplifters-site-builder-blocks')}
						device={device}
						attributes={attributes}
						setAttributes={setAttributes}
						attributeName="fontFamily"
						getResponsiveValue={getResponsiveValue}
						setResponsiveValue={setResponsiveValue}
					/>

					<RangeControl
						label={__('Text Size (px)', 'uplifters-site-builder-blocks')}
						value={fontSize}
						onChange={(next) => setResponsiveValue(attributes, setAttributes, 'fontSize', device, Number(next) || 15)}
						min={10}
						max={24}
						step={1}
					/>

					{colorControl(__('Name and Score', 'uplifters-site-builder-blocks'), 'authorColor', authorColor, '#111827')}
					{colorControl(__('Text', 'uplifters-site-builder-blocks'), 'textColor', textColor, '#4b5563')}
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>{renderPreview()}</div>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="product-review-list" /> : <Editor {...props} />;
}
