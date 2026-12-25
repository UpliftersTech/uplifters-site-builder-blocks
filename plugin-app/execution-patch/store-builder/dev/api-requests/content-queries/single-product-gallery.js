// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/single-product-gallery.js (WooCommerce Store API wc/store/v1/products/{id})
//
// The images the Single Product Gallery preview shows: the product's main image
// and its gallery images, in WooCommerce's order, as render.php lists them.

import {
  clampInt,
  storeUrl,
  fetchJson,
  stripHtml,
} from './store-products';

// One request per product for the whole editor session.
const cache = new Map();

/**
 * A product's images.
 *
 * @param {Object} args
 * @param {number} args.productId Product id from block context.
 * @return {Promise<Array<{id: number, src: string, thumbnail: string, srcset: string, alt: string}>>} Images.
 */
export const fetchSingleProductGallery = ({ productId } = {}) => {
  const id = clampInt(productId, 0, Number.MAX_SAFE_INTEGER, 0);

  if (!id) {
    return Promise.reject(new Error('No product id.'));
  }

  if (!cache.has(id)) {
    const request = fetchJson(storeUrl(`products/${id}`)).then((item) =>
      (Array.isArray(item?.images) ? item.images : []).map((image) => ({
        id: Number(image?.id) || 0,
        src: String(image?.src || ''),
        thumbnail: String(image?.thumbnail || image?.src || ''),
        srcset: String(image?.srcset || ''),
        alt: stripHtml(image?.alt || image?.name || item?.name),
      }))
    );

    // A failed request is not cached, so the next render can retry it.
    request.catch(() => cache.delete(id));
    cache.set(id, request);
  }

  return cache.get(id);
};
