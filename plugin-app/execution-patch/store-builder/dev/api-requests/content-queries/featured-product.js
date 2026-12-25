// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/featured-product.js (WooCommerce Store API wc/store/v1/products)
//
// The Featured Product preview's products, picked the way its render.php
// picks them: the newest featured products, the newest on-sale ones, or the
// hand-picked ones in their order.

import { clampInt, storeUrl, fetchJson, stripHtml, normalizeStoreProduct } from './store-products';

/**
 * Products for a Featured Product.
 *
 * @param {Object}   args
 * @param {string}   args.source     'featured', 'on-sale' or 'picked'.
 * @param {number[]} args.productIds For 'picked': the products, in order.
 * @param {number}   args.number     How many.
 * @return {Promise<Object[]>} Normalized products, each with its large image.
 */
export const fetchFeaturedProduct = async ({ source = 'featured', productIds = [], number = 3 } = {}) => {
  const count = clampInt(number, 1, 12, 3);
  const picked = (Array.isArray(productIds) ? productIds : []).map(Number).filter((id) => id > 0).slice(0, count);

  if (source === 'picked' && picked.length === 0) {
    return [];
  }

  const items = await fetchJson(
    storeUrl(
      'products',
      source === 'picked'
        ? { include: picked.join(','), per_page: picked.length, orderby: 'include' }
        : {
          per_page: count,
          orderby: 'date',
          order: 'desc',
          catalog_visibility: 'catalog',
          featured: source === 'featured' ? 'true' : '',
          on_sale: source === 'on-sale' ? 'true' : '',
        }
    )
  );

  return (Array.isArray(items) ? items : []).map((item) => {
    const image = Array.isArray(item?.images) ? item.images[0] : null;

    return {
      ...normalizeStoreProduct(item),
      // The spotlight's image is large: the full file, with the srcset.
      imageLarge: String(image?.src || ''),
    };
  });
};

/**
 * Products matching a search, for the block's product picker.
 *
 * @param {string} search Search text; empty lists the newest products.
 * @return {Promise<Array<{id: number, name: string}>>} Matching products.
 */
export const searchFeaturedProducts = async (search = '') => {
  const items = await fetchJson(
    storeUrl('products', {
      search: String(search).trim(),
      per_page: 20,
      orderby: 'date',
      order: 'desc',
      _fields: 'id,name',
    })
  );

  return (Array.isArray(items) ? items : []).map((item) => ({
    id: Number(item?.id) || 0,
    name: stripHtml(item?.name),
  }));
};
