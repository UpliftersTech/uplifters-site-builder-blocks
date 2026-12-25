// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/product-faq.js (uplifters-site-builder-blocks/v1/product-faq)
//
// The questions of the Product FAQ preview: the same ones ProductFaq gives
// render.php, from the product and its categories.

import { clampInt } from './store-products';
import { fetchEditorRoute } from './editor-routes';

/**
 * A product's questions and answers.
 *
 * @param {Object} args
 * @param {number} args.productId Product id from block context.
 * @param {string} args.source    'both', 'product' or 'category'.
 * @return {Promise<{items: Array<{question: string, answer: string, from: string}>, editUrl: string}>} Answers are HTML.
 */
export const fetchProductFaq = async ({ productId, source = 'both' } = {}) => {
  const id = clampInt(productId, 0, Number.MAX_SAFE_INTEGER, 0);

  if (!id) {
    throw new Error('No product id.');
  }

  const data = await fetchEditorRoute('product-faq', { product: id, source });

  return {
    items: Array.isArray(data?.items) ? data.items : [],
    editUrl: String(data?.editUrl || ''),
  };
};
