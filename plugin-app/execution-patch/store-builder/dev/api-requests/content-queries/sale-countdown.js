// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/sale-countdown.js (uplifters-site-builder-blocks/v1/sale-countdown)
//
// When the product's scheduled sale ends, as ProductSale works it out for
// render.php. The Store API gives no sale dates.

import { clampInt } from './store-products';
import { fetchEditorRoute } from './editor-routes';

/**
 * A product's sale end.
 *
 * @param {Object} args
 * @param {number} args.productId Product id from block context.
 * @return {Promise<{onSale: boolean, end: ?number, endText: string}>} `end` is a Unix timestamp, or null without a scheduled end.
 */
export const fetchSaleCountdown = async ({ productId } = {}) => {
  const id = clampInt(productId, 0, Number.MAX_SAFE_INTEGER, 0);

  if (!id) {
    throw new Error('No product id.');
  }

  const data = await fetchEditorRoute('sale-countdown', { product: id });
  const end = Number(data?.end) || 0;

  return {
    onSale: Boolean(data?.onSale),
    end: end > 0 ? end : null,
    endText: String(data?.endText || ''),
  };
};
