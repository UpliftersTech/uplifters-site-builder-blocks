// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/product-review-list.js (uplifters-site-builder-blocks/v1/product-review-list)
//
// The Product Review List preview: the same summary (with WooCommerce's
// per-star counts) and first page of reviews ProductReviews gives
// render.php, and whether reviews are on for the store and the product.

import { clampInt } from './store-products';
import { fetchEditorRoute } from './editor-routes';

/**
 * A product's rating summary and first page of reviews.
 *
 * @param {Object} args
 * @param {number} args.productId Product id from block context.
 * @param {number} args.perPage   Reviews per page.
 * @return {Promise<{summary: Object, reviews: Array, total: number, reviewsOn: boolean, reviewsOpen: boolean}>} Review content is HTML.
 */
export const fetchProductReviewList = async ({ productId, perPage = 5 } = {}) => {
  const id = clampInt(productId, 0, Number.MAX_SAFE_INTEGER, 0);

  if (!id) {
    throw new Error('No product id.');
  }

  const data = await fetchEditorRoute('product-review-list', {
    product: id,
    number: clampInt(perPage, 1, 50, 5),
  });

  return {
    summary: data?.summary || { average: 0, count: 0, counts: {} },
    reviews: Array.isArray(data?.reviews) ? data.reviews : [],
    total: Number(data?.total) || 0,
    reviewsOn: data?.reviewsOn !== false,
    reviewsOpen: data?.reviewsOpen !== false,
  };
};
