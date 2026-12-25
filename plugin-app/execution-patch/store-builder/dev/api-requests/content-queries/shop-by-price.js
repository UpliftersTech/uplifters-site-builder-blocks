// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/shop-by-price.js (uplifters-site-builder-blocks/v1/shop-by-price)
//
// The Shop by Price preview's tiles: each range's label in the store's
// currency and its product count, as ProductPriceRanges works them out for
// render.php (WooCommerce's price formatting, and its price filter's own
// condition for the count). The block's editors-only route answers.

import { clampInt } from './store-products';
import { fetchEditorRoute } from './editor-routes';

/**
 * Labels and counts for a block's ranges.
 *
 * @param {Object}   args
 * @param {Object[]} args.ranges     The block's ranges: {min, max, label}.
 * @param {number}   args.categoryId Category the tiles open; 0 for the shop.
 * @return {Promise<Array<{min: number, max: ?number, label: string, count: number}>>} The ranges.
 */
export const fetchShopByPrice = async ({ ranges = [], categoryId = 0 } = {}) => {
  const data = await fetchEditorRoute('shop-by-price', {
    ranges: JSON.stringify(
      (Array.isArray(ranges) ? ranges : []).map((range) => ({
        min: range?.min ?? 0,
        max: range?.max ?? '',
        label: String(range?.label || ''),
      }))
    ),
    category: clampInt(categoryId, 0, Number.MAX_SAFE_INTEGER, 0),
  });

  return Array.isArray(data?.ranges) ? data.ranges : [];
};
