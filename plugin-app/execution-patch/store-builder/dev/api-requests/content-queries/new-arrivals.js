// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/new-arrivals.js (uplifters-site-builder-blocks/v1/new-arrivals, then WooCommerce Store API wc/store/v1/products)
//
// The New Arrivals preview: the route says which products ProductNewArrivals
// picks for render.php (the new ones, then the newest older ones filling the
// rest) and how long ago each new one was added, and the Store API gives
// their cards, in the shape the Product Catalog preview uses.

import { clampInt, storeUrl, fetchJson, normalizeStoreProduct } from './store-products';
import { fetchEditorRoute } from './editor-routes';

/**
 * The products a New Arrivals block shows.
 *
 * @param {Object}   args
 * @param {number}   args.days        Days a product counts as new.
 * @param {number}   args.perPage     How many products.
 * @param {number[]} args.categoryIds product_cat term ids; empty for all.
 * @param {boolean}  args.inStock     Leave out products that are out of stock.
 * @return {Promise<Object[]>} Normalized products, in the block's order, each with isNew and addedText.
 */
export const fetchNewArrivals = async ({ days = 30, perPage = 8, categoryIds = [], inStock = false } = {}) => {
  const data = await fetchEditorRoute('new-arrivals', {
    days: clampInt(days, 1, 365, 30),
    number: clampInt(perPage, 1, 24, 8),
    categories: (Array.isArray(categoryIds) ? categoryIds : []).map(Number).filter((id) => id > 0),
    in_stock: inStock,
  });

  const fresh = (Array.isArray(data?.new) ? data.new : []).map(Number);
  const fill = (Array.isArray(data?.fill) ? data.fill : []).map(Number);
  const ids = [...fresh, ...fill].filter((id) => id > 0);

  if (ids.length === 0) {
    return [];
  }

  const items = await fetchJson(storeUrl('products', { include: ids.join(','), per_page: ids.length }));
  const byId = new Map((Array.isArray(items) ? items : []).map((item) => [Number(item?.id), normalizeStoreProduct(item)]));

  return ids
    .map((id) => {
      const product = byId.get(id);

      return product
        ? { ...product, isNew: fresh.includes(id), addedText: String(data?.added?.[String(id)] || '') }
        : null;
    })
    .filter(Boolean);
};
