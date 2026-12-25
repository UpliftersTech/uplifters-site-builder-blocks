// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/all-categories-menu.js (uplifters-site-builder-blocks/v1/all-categories-menu)
//
// The All Categories Menu preview: every product category (for "Exclude")
// and the menu the block's settings show, as CategoryTree builds it for
// render.php.

import { fetchEditorRoute } from './editor-routes';

/**
 * @param {Object}   args
 * @param {string}   args.orderBy   "menu_order", "name" or "count".
 * @param {boolean}  args.hideEmpty Leave empty categories out.
 * @param {number[]} args.exclude   Category ids to leave out.
 * @param {number}   args.depth     Levels to show.
 * @return {Promise<{categories: Array<{id: number, parent: number, name: string}>, tree: Array}>} The categories, flat and as a tree.
 */
export const fetchAllCategoriesMenu = async ({ orderBy = 'menu_order', hideEmpty = true, exclude = [], depth = 3 } = {}) => {
  const data = await fetchEditorRoute('all-categories-menu', {
    order_by: orderBy,
    hide_empty: hideEmpty,
    exclude: (Array.isArray(exclude) ? exclude : []).map(Number).filter((id) => id > 0),
    depth: Math.max(1, Math.min(5, Number(depth) || 3)),
  });

  return {
    categories: Array.isArray(data?.categories) ? data.categories : [],
    tree: Array.isArray(data?.tree) ? data.tree : [],
  };
};
