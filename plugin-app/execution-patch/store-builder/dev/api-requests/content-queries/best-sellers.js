// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/best-sellers.js (uplifters-site-builder-blocks/v1/best-sellers, then WooCommerce Store API wc/store/v1/products)
//
// The Best Sellers preview: the route says which products ProductBestSellers
// ranks for render.php (WooCommerce's total sales, only products that sold,
// best first), and the Store API gives their cards, in the shape the Product
// Catalog preview uses. Sales counts are not in the public Store API.

import { clampInt, storeUrl, fetchJson, normalizeStoreProduct } from './store-products';
import { fetchEditorRoute } from './editor-routes';

/**
 * The products a Best Sellers block ranks, best first.
 *
 * @param {Object}   args
 * @param {number}   args.perPage     How many products.
 * @param {number[]} args.categoryIds product_cat term ids; empty for all.
 * @param {boolean}  args.inStock     Leave out products that are out of stock.
 * @return {Promise<Object[]>} Normalized products, each with its rank.
 */
export const fetchBestSellers = async ({ perPage = 8, categoryIds = [], inStock = false } = {}) => {
  const data = await fetchEditorRoute('best-sellers', {
    number: clampInt(perPage, 1, 24, 8),
    categories: (Array.isArray(categoryIds) ? categoryIds : []).map(Number).filter((id) => id > 0),
    in_stock: inStock,
  });

  const ids = (Array.isArray(data?.ids) ? data.ids : []).map(Number).filter((id) => id > 0);

  if (ids.length === 0) {
    return [];
  }

  const items = await fetchJson(storeUrl('products', { include: ids.join(','), per_page: ids.length }));
  const byId = new Map((Array.isArray(items) ? items : []).map((item) => [Number(item?.id), normalizeStoreProduct(item)]));

  return ids
    .map((id, index) => {
      const product = byId.get(id);

      return product ? { ...product, rank: index + 1 } : null;
    })
    .filter(Boolean);
};
