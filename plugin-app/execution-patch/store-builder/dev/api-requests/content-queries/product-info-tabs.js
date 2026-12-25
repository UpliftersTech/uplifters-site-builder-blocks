// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/product-info-tabs.js (uplifters-site-builder-blocks/v1/product-info-tabs, and WooCommerce Store API products/reviews)
//
// What the Product Info Tabs editor preview needs to draw the tabs the site
// shows: every tab ProductInfoTabs collects for the product (WooCommerce's,
// other plugins', the FAQ and Shipping & Returns), with its title and HTML,
// and the latest reviews, which WooCommerce only fills in on the product's
// own page.

import {
  clampInt,
  storeUrl,
  fetchJson,
  stripHtml,
} from './store-products';
import { fetchEditorRoute } from './editor-routes';

// One request per product for the whole editor session.
const cache = new Map();

/**
 * The tabs a product shows, with its three latest reviews.
 *
 * @param {Object} args
 * @param {number} args.productId Product id from block context.
 * @return {Promise<{tabs: Array<{key: string, title: string, html: string}>, reviewCount: number, reviews: Array}>} Titles and HTML as the site prints them.
 */
export const fetchProductInfoTabs = ({ productId } = {}) => {
  const id = clampInt(productId, 0, Number.MAX_SAFE_INTEGER, 0);

  if (!id) {
    return Promise.reject(new Error('No product id.'));
  }

  if (!cache.has(id)) {
    const request = Promise.all([
      fetchEditorRoute('product-info-tabs', { product: id }),
      // A store with reviews switched off answers with an error; that just
      // means no reviews to preview.
      fetchJson(storeUrl('products/reviews', { product_id: id, per_page: 3 })).catch(() => []),
    ]).then(([data, reviews]) => ({
      tabs: (Array.isArray(data?.tabs) ? data.tabs : []).map((tab) => ({
        key: String(tab?.key || ''),
        title: String(tab?.title || ''),
        html: String(tab?.html || ''),
      })),
      reviewCount: Number(data?.reviewCount) || 0,
      reviews: (Array.isArray(reviews) ? reviews : []).map((review) => ({
        id: Number(review?.id) || 0,
        reviewer: stripHtml(review?.reviewer),
        review: stripHtml(review?.review),
        rating: Number(review?.rating) || 0,
      })),
    }));

    // A failed request is not cached, so the next render can retry it.
    request.catch(() => cache.delete(id));
    cache.set(id, request);
  }

  return cache.get(id);
};
