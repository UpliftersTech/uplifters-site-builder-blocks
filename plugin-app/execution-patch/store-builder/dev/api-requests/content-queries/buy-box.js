// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/buy-box.js (uplifters-site-builder-blocks/v1/buy-box)
//
// What the Buy Box preview shows: the same selectors, quantity rules and
// grouped children ProductBuyBox gives render.php, with each attribute's
// swatch type and the colors and images set on its terms, and the notice
// for a product whose form comes from another plugin.

import { clampInt } from './store-products';
import { fetchEditorRoute } from './editor-routes';

/**
 * A product's Buy Box data.
 *
 * @param {Object} args
 * @param {number} args.productId Product id from block context.
 * @return {Promise<Object>} {type, notice, attributes, buttonText, stockText, inStock, purchasable, soldIndividually, min, children}.
 */
export const fetchBuyBox = async ({ productId } = {}) => {
  const id = clampInt(productId, 0, Number.MAX_SAFE_INTEGER, 0);

  if (!id) {
    throw new Error('No product id.');
  }

  const data = await fetchEditorRoute('buy-box', { product: id });

  return {
    type: String(data?.type || 'simple'),
    notice: String(data?.notice || ''),
    attributes: Array.isArray(data?.attributes) ? data.attributes : [],
    buttonText: String(data?.buttonText || ''),
    stockText: String(data?.stockText || ''),
    inStock: data?.inStock !== false,
    purchasable: data?.purchasable !== false,
    soldIndividually: Boolean(data?.soldIndividually),
    min: Number(data?.min) || 1,
    children: Array.isArray(data?.children) ? data.children : [],
  };
};
