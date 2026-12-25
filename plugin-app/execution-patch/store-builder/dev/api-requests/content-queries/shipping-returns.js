// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/shipping-returns.js (uplifters-site-builder-blocks/v1/shipping-returns)
//
// The lines of the Shipping & Returns preview: the same ones
// ShippingReturnsInfo gives render.php, the store's texts with the product's
// own where it has them.

import { clampInt } from './store-products';
import { fetchEditorRoute } from './editor-routes';

/**
 * A product's delivery, shipping and returns lines, or the store's own
 * without a product.
 *
 * @param {Object} args
 * @param {number} args.productId Product id from block context; 0 for the store's texts.
 * @return {Promise<{delivery: string, shipping: string, returns: string, policyUrl: string, policyTitle: string, settingsUrl: string, isVirtual: boolean}>} Lines are HTML.
 */
export const fetchShippingReturns = async ({ productId = 0 } = {}) => {
  const data = await fetchEditorRoute('shipping-returns', { product: clampInt(productId, 0, Number.MAX_SAFE_INTEGER, 0) });

  return {
    delivery: String(data?.delivery || ''),
    shipping: String(data?.shipping || ''),
    returns: String(data?.returns || ''),
    policyUrl: String(data?.policyUrl || ''),
    policyTitle: String(data?.policyTitle || ''),
    settingsUrl: String(data?.settingsUrl || ''),
    isVirtual: Boolean(data?.isVirtual),
  };
};
