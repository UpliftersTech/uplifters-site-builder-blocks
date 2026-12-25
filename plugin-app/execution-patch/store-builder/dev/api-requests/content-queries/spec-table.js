// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/spec-table.js (uplifters-site-builder-blocks/v1/spec-table)
//
// The Spec Table preview's rows: weight and dimensions in the store's units
// and the visible attributes, as ProductSpecs gives render.php. Weight and
// dimensions are only in newer Store API versions, so this asks the block's
// editors-only route.

import { clampInt } from './store-products';
import { fetchEditorRoute } from './editor-routes';

/**
 * A product's rows, weight and dimensions included (the preview drops them
 * when the block's settings do).
 *
 * @param {Object} args
 * @param {number} args.productId Product id from block context.
 * @return {Promise<Array<{key: string, label: string, value: string}>>} Rows; values are HTML.
 */
export const fetchSpecTable = async ({ productId } = {}) => {
  const id = clampInt(productId, 0, Number.MAX_SAFE_INTEGER, 0);

  if (!id) {
    throw new Error('No product id.');
  }

  const data = await fetchEditorRoute('spec-table', { product: id });

  return Array.isArray(data?.rows) ? data.rows : [];
};
