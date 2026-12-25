import { __, _n, sprintf } from '@wordpress/i18n';

import { demoBars as bars, demoPart as part } from '../../dashboard-header';

/*
 * The store module, as shown in Home's spotlight. Laid out by AppSpotlight in
 * app-spotlight.js; the demo is placed, drawn and timed in
 * store-builder-demo.css.
 */

/**
 * A grey shop page colours in block by block, each block named as it
 * lands: the header with its Cart Drawer, Category Grid, then a Product
 * Catalog whose cards get Sale badges. The cursor adds the middle product to
 * the cart, it arcs into the cart, and the cart drawer opens. Drawn
 * inside the demo window AppSpotlight gives it, which adds the cursor and
 * glow.
 */
function StoreBuilderDemo() {
	const sale = __('Sale', 'uplifters-site-builder-blocks');

	return (
		<>
			<div className={part('bar')}>{bars(3)}</div>
			<div className={part('canvas')} />

			<div className={part('page')}>
				{/* Cart Drawer: the header, with the cart and its count. */}
				<span className={part('slot')}>
					<b>
						{bars(4)}
						<s>
							<svg viewBox="0 0 24 24"><path d="M3 4h2.2l2.3 11h10.2L20 8H6.4" /><circle cx="9.5" cy="19.5" r="1.3" /><circle cx="16.5" cy="19.5" r="1.3" /></svg>
							<em>1</em>
							<span className={part('ripple')} />
						</s>
					</b>
				</span>
				{/* Category Grid: four pictures over their names. */}
				<span className={part('slot')}><b>{bars(4)}</b></span>
				{/* Product Catalog: three cards, two with a Sale badge; the middle one's button is clicked. */}
				<span className={part('slot')}>
					<b>
						<i><u>{sale}</u></i>
						<i><s><span className={part('ripple')} /></s></i>
						<i><u>{sale}</u></i>
					</b>
				</span>

				{/* The product on its way to the cart, then the cart's drawer: its title, the product, the subtotal and checkout. */}
				<em className={part('store-fly')} />
				<div className={part('store-drawer')}><b /><i /><s /><strong /></div>

				<span className={part('store-tag')}>{__('Cart Drawer', 'uplifters-site-builder-blocks')}</span>
				<span className={part('store-tag')}>{__('Categories', 'uplifters-site-builder-blocks')}</span>
				<span className={part('store-tag')}>{__('Product Catalog', 'uplifters-site-builder-blocks')}</span>
			</div>
		</>
	);
}

/**
 * @param {Object} context                 Dashboard data the spotlight draws on.
 * @param {Object} context.app             The app, from PHP (DashboardApps).
 * @param {number} context.storeBlockCount How many blocks the store module ships.
 * @return {Object} The app's pitch for AppSpotlight: its copy,
 *                  benefits, steps, status line and demo.
 */
export function storeBuilderPitch( { app: product, storeBlockCount } ) {
	const { requires } = product;
	let status = null;

	if (requires && !requires.active) {
		status = {
			tone: 'warning',
			/* translators: %s: plugin name, such as WooCommerce. */
			label: sprintf(__('Needs %s.', 'uplifters-site-builder-blocks'), requires.name),
		};
	} else if (!product.enabled) {
		status = { tone: 'warning', label: __('Switched off, so its blocks don’t load.', 'uplifters-site-builder-blocks') };
	}

	return {
		kicker: __('WooCommerce · Store blocks', 'uplifters-site-builder-blocks'),
		title: __('Your WooCommerce store, block by block.', 'uplifters-site-builder-blocks'),
		pitch: __('Product grids, carousels, categories, badges and a cart drawer, styled for every screen.', 'uplifters-site-builder-blocks'),
		benefits: [
			storeBlockCount ? sprintf(
				/* translators: %d: number of blocks. */
				_n('%d store block', '%d store blocks', storeBlockCount, 'uplifters-site-builder-blocks'),
				storeBlockCount
			) : '',
			__('Cart drawer that updates without a reload', 'uplifters-site-builder-blocks'),
			__('Add to Cart keeps variations working', 'uplifters-site-builder-blocks'),
		],
		steps: [
			__('Open a shop template', 'uplifters-site-builder-blocks'),
			__('Add store blocks', 'uplifters-site-builder-blocks'),
			__('Tune each screen', 'uplifters-site-builder-blocks'),
		],
		demoLabel: __('A grey shop page fills with products, one goes into the cart, and the cart drawer opens.', 'uplifters-site-builder-blocks'),
		status,
		// Its app page is the block list: once on, the main button starts building.
		blockList: true,
		Demo: StoreBuilderDemo,
	};
}
