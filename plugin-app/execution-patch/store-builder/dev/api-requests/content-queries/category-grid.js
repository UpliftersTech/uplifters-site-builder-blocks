// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/category-grid.js (uplifters-site-builder-blocks/v1/category-grid)
//
// The Category Grid preview's tiles: the same categories, order and visible
// product counts ProductCategoryTiles gives render.php. The public Store API
// cannot sort categories by WooCommerce's own order, so this asks the
// block's editors-only route.

import { clampInt } from './store-products';
import { fetchEditorRoute } from './editor-routes';

/**
 * The tiles a Category Grid shows.
 *
 * @param {Object}   args
 * @param {string}   args.source      'top', 'children' or 'picked'.
 * @param {number}   args.parentId    For 'children': the parent category.
 * @param {number[]} args.selectedIds For 'picked': the categories, in order.
 * @param {boolean}  args.hideEmpty   Leave categories without visible products out.
 * @param {string}   args.orderBy     menu_order, name, count or slug.
 * @param {number}   args.perPage     Most tiles.
 * @return {Promise<Array<{id: number, name: string, count: number, imageUrl: string}>>} The tiles.
 */
export const fetchCategoryGrid = async ({
  source = 'top',
  parentId = 0,
  selectedIds = [],
  hideEmpty = true,
  orderBy = 'menu_order',
  perPage = 8,
} = {}) => {
  const ids = (Array.isArray(selectedIds) ? selectedIds : []).map(Number).filter((id) => id > 0);

  if (source === 'picked' && ids.length === 0) {
    return [];
  }

  const data = await fetchEditorRoute('category-grid', {
    source,
    parent: clampInt(parentId, 0, Number.MAX_SAFE_INTEGER, 0),
    ids,
    hide_empty: hideEmpty,
    order_by: orderBy,
    number: clampInt(perPage, 1, 48, 8),
  });

  return Array.isArray(data?.tiles) ? data.tiles : [];
};
