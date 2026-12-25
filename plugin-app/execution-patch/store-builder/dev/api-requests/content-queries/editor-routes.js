// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/editor-routes.js (uplifters-site-builder-blocks/v1/<block>, through apiFetch)
//
// Shared by the content queries whose previews need what the public Store
// API does not give: the tabs a product shows, the FAQ written on it and its
// categories, the store's delivery and returns texts,
// swatches, weight and dimensions, per-star review counts, upsells, a
// scheduled sale's end and which products count as new.
// Each block's route is registered by the helper that works the same data
// out for its render.php (ProductInfoTabs, ProductFaq, ShippingReturnsInfo,
// ProductBuyBox, ProductSpecs, ProductReviews, ProductRelated,
// ProductSale, ProductNewArrivals), so the preview matches
// the site. The routes are for editors only, so this goes through apiFetch,
// which sends the REST nonce.

import apiFetch from '@wordpress/api-fetch';
import { addQueryArgs } from '@wordpress/url';

// One request per route and options for the whole editor session.
const cache = new Map();

/**
 * A block's preview data, as its render.php works it out.
 *
 * @param {string} route  The block's route, e.g. 'product-faq' or 'buy-box'.
 * @param {Object} params The product and the block's options.
 * @return {Promise<Object>} The route's answer.
 */
export const fetchEditorRoute = (route, params = {}) => {
  const path = addQueryArgs(`/uplifters-site-builder-blocks/v1/${route}`, params);

  if (!cache.has(path)) {
    const request = apiFetch({ path });

    // A failed request is not cached, so the next render can retry it.
    request.catch(() => cache.delete(path));
    cache.set(path, request);
  }

  return cache.get(path);
};
