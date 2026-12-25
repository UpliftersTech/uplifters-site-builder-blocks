// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/shop-filters.js (WooCommerce Store API wc/store/v1)
//
// The Shop Filters preview: the store's top-level categories, its product
// attributes with their values, and the price range, all from the public
// Store API (products/attributes, products/attributes/<id>/terms,
// products/collection-data), so the preview shows the shop's real options.

import { storeUrl, fetchJson, stripHtml } from './store-products';
import { fetchProductCategories } from './store-categories';

let request = null;

/**
 * @return {Promise<{categories: Array<{id: number, name: string}>, attributes: Array<{slug: string, name: string, terms: Array<string>}>, price: ?{min: number, max: number}}>}
 *         Prices in the store currency's major units.
 */
export const fetchShopFiltersPreview = () => {
  if (!request) {
    request = (async () => {
      const [categories, attributes, collection] = await Promise.all([
        fetchProductCategories().catch(() => []),
        fetchJson(storeUrl('products/attributes')).catch(() => []),
        fetchJson(storeUrl('products/collection-data', { calculate_price_range: 'true' })).catch(() => null),
      ]);

      const withTerms = await Promise.all(
        (Array.isArray(attributes) ? attributes : []).map(async (attribute) => {
          const terms = await fetchJson(storeUrl(`products/attributes/${Number(attribute?.id) || 0}/terms`, { per_page: 20 })).catch(() => []);

          return {
            slug: String(attribute?.taxonomy || '').replace(/^pa_/, ''),
            name: stripHtml(attribute?.name),
            terms: (Array.isArray(terms) ? terms : []).filter((term) => Number(term?.count) > 0).map((term) => stripHtml(term?.name)),
          };
        })
      );

      const range = collection?.price_range;
      const unit = Number.isFinite(range?.currency_minor_unit) ? range.currency_minor_unit : 2;

      return {
        categories: (Array.isArray(categories) ? categories : [])
          .filter((term) => !Number(term?.parent) && Number(term?.count) > 0)
          .map((term) => ({ id: Number(term.id), name: stripHtml(term.name) })),
        attributes: withTerms.filter((attribute) => attribute.slug && attribute.terms.length),
        price: range
          ? { min: Math.floor(Number(range.min_price) / 10 ** unit), max: Math.ceil(Number(range.max_price) / 10 ** unit) }
          : null,
      };
    })();

    request.catch(() => {
      request = null;
    });
  }

  return request;
};
