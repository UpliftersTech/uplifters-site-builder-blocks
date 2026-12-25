import { createBlock } from '@wordpress/blocks';
import { useBlockProps } from '@wordpress/block-editor';
import { Modal } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { useEffect, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

const LAYOUT_BLOCK = 'uplifters-site-builder-blocks/best-sellers-layout';

// The layout is built from the site module's blocks, which can be switched off.
const LAYOUT_NEEDS = 'uplifters-site-builder-blocks/group-layout';

const CARD_TONES = ['#c7d2fe', '#fbcfe8', '#bbf7d0', '#fde68a'];
const CARD_WIDTH = 70;
const CARD_HEIGHT = 128;
const CARD_GAP = 9;
const ART_LEFT = 16;

/**
 * One product card in the art: its image with a rank circle and, for the first
 * three, a Best seller badge, a name and price as bars, and the add-to-cart
 * button.
 *
 * @param {Object} props       Props.
 * @param {number} props.index The card's place in the row, from 0.
 * @param {number} props.top   How far down the art the row sits.
 */
function ArtCard({ index, top }) {
	const left = ART_LEFT + index * (CARD_WIDTH + CARD_GAP);

	return (
		<g transform={`translate(${left} ${top})`}>
			<rect x="0" y="3" width={CARD_WIDTH} height={CARD_HEIGHT} rx="7" fill="#111827" opacity="0.07" />
			<rect width={CARD_WIDTH} height={CARD_HEIGHT} rx="7" fill="#ffffff" stroke="#e5e7eb" />
			<path d={`M0.5 7a6.5 6.5 0 0 1 6.5-6.5h${CARD_WIDTH - 14}a6.5 6.5 0 0 1 6.5 6.5v61h-${CARD_WIDTH - 1}z`} fill={CARD_TONES[index]} />
			<circle cx={CARD_WIDTH / 2} cy="38" r="17" fill="#ffffff" opacity="0.55" />
			<circle cx="14" cy="14" r="8" fill="#111827" />
			<text x="14" y="17.2" fontSize="9" fontWeight="700" fill="#ffffff" textAnchor="middle" fontFamily="inherit">
				{index + 1}
			</text>
			<rect x={CARD_WIDTH - 30} y="6" width="24" height="9" rx="3" fill="#f59e0b" />
			<rect x="8" y="78" width="46" height="5" rx="2.5" fill="#cbd5e1" />
			<rect x="8" y="89" width="28" height="5" rx="2.5" fill="#111827" />
			<rect x="8" y="103" width="40" height="15" rx="4" fill="#111827" />
			<rect x="15" y="109.5" width="26" height="2" rx="1" fill="#ffffff" />
		</g>
	);
}

// Only the product cards: the stand-alone block.
function ProductsArt() {
	return (
		<svg className="uplifters-site-builder-blocks-best-sellers-choose__art" viewBox="0 0 340 200" aria-hidden="true" focusable="false">
			<rect width="340" height="200" fill="#f8fafc" />
			{CARD_TONES.map((tone, index) => (
				<ArtCard key={tone} index={index} top={34} />
			))}
		</svg>
	);
}

// The heading and View all button over a line, then the same cards.
function LayoutArt() {
	return (
		<svg className="uplifters-site-builder-blocks-best-sellers-choose__art" viewBox="0 0 340 200" aria-hidden="true" focusable="false">
			<rect width="340" height="200" fill="#f8fafc" />
			<text x={ART_LEFT} y="31" fontSize="15" fontWeight="700" fill="#111827" fontFamily="inherit">
				{__('Best Sellers', 'uplifters-site-builder-blocks')}
			</text>
			<rect x="262" y="16" width="62" height="20" rx="10" fill="#111827" />
			<text x="293" y="29.5" fontSize="8.5" fontWeight="600" fill="#ffffff" textAnchor="middle" fontFamily="inherit">
				{__('View all →', 'uplifters-site-builder-blocks')}
			</text>
			<line x1={ART_LEFT} y1="46" x2="324" y2="46" stroke="#e5e7eb" />
			{CARD_TONES.map((tone, index) => (
				<ArtCard key={tone} index={index} top={58} />
			))}
		</svg>
	);
}

/**
 * What a Best Sellers block shows when it has just come from the inserter:
 * a choice between staying the stand-alone block and becoming the Best Sellers
 * Layout section. Closing the window cancels the insert.
 *
 * Only the inserter sets chooseOnInsert (the default variation in index.js), so
 * saved blocks, patterns and the layout's own template never open this.
 *
 * @param {Object}   props               Props.
 * @param {string}   props.clientId      The block's client ID.
 * @param {Function} props.setAttributes Sets the block's attributes.
 */
export default function ChooseBlock({ clientId, setAttributes }) {
	const canUseLayout = useSelect(
		(select) => {
			const { getBlockRootClientId, canInsertBlockType } = select('core/block-editor');
			const { getBlockType } = select('core/blocks');

			return Boolean(getBlockType(LAYOUT_BLOCK))
				&& Boolean(getBlockType(LAYOUT_NEEDS))
				&& canInsertBlockType(LAYOUT_BLOCK, getBlockRootClientId(clientId));
		},
		[clientId]
	);

	const {
		removeBlock,
		replaceBlocks,
		__unstableMarkNextChangeAsNotPersistent: markNextChangeAsNotPersistent,
	} = useDispatch('core/block-editor');

	// Not an undo step of its own: undoing goes back to before the insert.
	const keepStandAlone = () => {
		markNextChangeAsNotPersistent();
		setAttributes({ chooseOnInsert: false });
	};

	// With only one thing it could be, there is nothing to ask.
	useEffect(() => {
		if (!canUseLayout) {
			keepStandAlone();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [canUseLayout]);

	/*
	 * A block just added takes the focus for itself as it mounts, after the
	 * window would have taken it. Without it in the window, Esc and the keyboard
	 * do nothing here, so the first card takes it back a frame later.
	 */
	const firstCardRef = useRef(null);

	useEffect(() => {
		const frame = window.requestAnimationFrame(() => firstCardRef.current?.focus());

		return () => window.cancelAnimationFrame(frame);
	}, []);

	const blockProps = useBlockProps({ style: { minHeight: '120px' } });

	return (
		<>
			<div {...blockProps} />

			{canUseLayout && (
				<Modal
					className="uplifters-site-builder-blocks-best-sellers-choose"
					title={__('Choose how to add Best Sellers', 'uplifters-site-builder-blocks')}
					size="large"
					focusOnMount={false}
					onRequestClose={() => removeBlock(clientId, false)}
				>
					<div className="uplifters-site-builder-blocks-best-sellers-choose__cards">
						<button
							ref={firstCardRef}
							type="button"
							className="uplifters-site-builder-blocks-best-sellers-choose__card"
							onClick={keepStandAlone}
						>
							<ProductsArt />
							<span className="uplifters-site-builder-blocks-best-sellers-choose__text">
								<span className="uplifters-site-builder-blocks-best-sellers-choose__title">
									{__('Best Sellers', 'uplifters-site-builder-blocks')}
								</span>
								<span className="uplifters-site-builder-blocks-best-sellers-choose__description">
									{__('Just the ranked product cards, as one block to place anywhere.', 'uplifters-site-builder-blocks')}
								</span>
							</span>
						</button>

						<button
							type="button"
							className="uplifters-site-builder-blocks-best-sellers-choose__card"
							onClick={() => replaceBlocks(clientId, createBlock(LAYOUT_BLOCK))}
						>
							<LayoutArt />
							<span className="uplifters-site-builder-blocks-best-sellers-choose__text">
								<span className="uplifters-site-builder-blocks-best-sellers-choose__title">
									{__('Best Sellers Layout', 'uplifters-site-builder-blocks')}
								</span>
								<span className="uplifters-site-builder-blocks-best-sellers-choose__description">
									{__('A ready-made section: a heading and a View all button over the products, in editable layers.', 'uplifters-site-builder-blocks')}
								</span>
							</span>
						</button>
					</div>
				</Modal>
			)}
		</>
	);
}
