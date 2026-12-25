// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/related-upsells.js (uplifters-site-builder-blocks/v1/related-upsells, then WooCommerce Store API wc/store/v1/products)
//
// The Related & Upsells preview: the route says which products ProductRelated
// picks for render.php (the product's upsells first, then related ones), and
// the Store API gives their cards, in the shape the Product Catalog preview uses.

import {
  clampInt,
  storeUrl,
  fetchJson,
  normalizeStoreProduct,
  fetchBadgeFlags,
} from './store-products';
import { fetchEditorRoute } from './editor-routes';

/**
 * The products a Related & Upsells block shows for a product.
 *
 * @param {Object}  args
 * @param {number}  args.productId Product id from block context.
 * @param {string}  args.from      'upsells-related', 'upsells' or 'related'.
 * @param {number}  args.perPage   How many at most.
 * @param {boolean} args.inStock   Leave out products that are out of stock.
 * @param {boolean} args.withFlags Also resolve featured/new for badges.
 * @param {number}  args.newDays   Days a product counts as new.
 * @return {Promise<Object[]>} Normalized products, in the block's order.
 */
export const fetchRelatedUpsells = async ({
  productId,
  from = 'upsells-related',
  perPage = 4,
  inStock = false,
  withFlags = false,
  newDays = 30,
} = {}) => {
  const id = clampInt(productId, 0, Number.MAX_SAFE_INTEGER, 0);

  if (!id) {
    throw new Error('No product id.');
  }

  const data = await fetchEditorRoute('related-upsells', {
    product: id,
    from,
    number: clampInt(perPage, 1, 24, 4),
    in_stock: inStock,
  });

  const ids = (Array.isArray(data?.ids) ? data.ids : []).map(Number).filter((item) => item > 0);

  if (ids.length === 0) {
    return [];
  }

  const items = await fetchJson(storeUrl('products', { include: ids.join(','), per_page: ids.length }));
  const byId = new Map((Array.isArray(items) ? items : []).map((item) => [Number(item?.id), normalizeStoreProduct(item)]));
  const products = ids.map((item) => byId.get(item)).filter(Boolean);

  if (!withFlags || products.length === 0) {
    return products;
  }

  const { featured, fresh } = await fetchBadgeFlags(products.map((product) => product.id), newDays);

  return products.map((product) => ({
    ...product,
    isFeatured: featured.has(product.id),
    isNew: fresh.has(product.id),
  }));
};
