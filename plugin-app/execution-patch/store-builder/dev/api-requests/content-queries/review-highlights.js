// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/review-highlights.js (uplifters-site-builder-blocks/v1/review-highlights)
//
// The Review Highlights preview: the reviews and the store summary
// ProductReviewHighlights gives render.php (reviewers named by first name and
// initial, the verified label, the summary counted from the reviews). The
// public Store API lists reviews, but not with those names or that summary.

import { fetchEditorRoute } from './editor-routes';

/**
 * @param {Object} args
 * @param {number} args.number     How many reviews.
 * @param {number} args.minRating  Lowest rating, 1 to 5.
 * @param {number} args.categoryId product_cat term id; 0 for every product.
 * @return {Promise<{reviews: Array<Object>, summary: {average: number, count: number}, reviewsOn: boolean}>} The reviews, their summary, and whether reviews are on.
 */
export const fetchReviewHighlights = async ({ number = 6, minRating = 4, categoryId = 0 } = {}) => {
  const data = await fetchEditorRoute('review-highlights', {
    number: Math.min(24, Math.max(1, Number(number) || 6)),
    min_rating: Math.min(5, Math.max(1, Number(minRating) || 4)),
    category: Math.max(0, Number(categoryId) || 0),
  });

  return {
    reviews: Array.isArray(data?.reviews) ? data.reviews : [],
    summary: {
      average: Number(data?.summary?.average) || 0,
      count: Number(data?.summary?.count) || 0,
    },
    reviewsOn: data?.reviewsOn !== false,
  };
};
