// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/brands-grid.js (WooCommerce Store API wc/store/v1/products/brands)
//
// The Brands Grid preview's brands, picked and ordered the way its
// render.php does: every brand, brands with visible products (WooCommerce's
// count, which the Store API gives too), or hand-picked ones in the order
// they were picked.

import { clampInt } from './store-products';
import { fetchProductBrands } from './store-categories';

/**
 * The brands a Brands Grid shows.
 *
 * @param {Object}   args
 * @param {string}   args.source      'all', 'with-products' or 'picked'.
 * @param {number[]} args.selectedIds For 'picked': the brands, in order.
 * @param {string}   args.orderBy     'name' or 'count'.
 * @param {number}   args.perPage     Most brands.
 * @return {Promise<Object[]>} Brands, as fetchProductBrands() gives them.
 */
export const fetchBrandsGrid = async ({
  source = 'with-products',
  selectedIds = [],
  orderBy = 'name',
  perPage = 12,
} = {}) => {
  const brands = await fetchProductBrands();
  const limit = clampInt(perPage, 1, 60, 12);

  if (source === 'picked') {
    const byId = new Map(brands.map((brand) => [brand.id, brand]));

    return (Array.isArray(selectedIds) ? selectedIds : [])
      .map((id) => byId.get(Number(id)))
      .filter(Boolean)
      .slice(0, limit);
  }

  const shown = brands.filter((brand) => source === 'all' || brand.count > 0);

  if (orderBy === 'count') {
    shown.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }

  return shown.slice(0, limit);
};
