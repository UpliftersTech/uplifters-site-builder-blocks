// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/product-badges.js (WooCommerce Store API wc/store/v1/products/{id})
//
// The badge rules here mirror ProductBadges in
// store-builder/backend/blocks-helper/product-enhance/product-badges.php,
// which decides the badge on the site. A change to one belongs in both.

import { __, sprintf } from '@wordpress/i18n';

import {
  clampInt,
  storeUrl,
  fetchJson,
  normalizeStoreProduct,
  fetchBadgeFlags,
} from './store-products';

export const BADGE_TYPES = ['auto', 'sale', 'new', 'featured', 'out-of-stock'];

// Same order as ProductBadges::AUTO_ORDER.
const AUTO_ORDER = ['out-of-stock', 'sale', 'new', 'featured'];

/**
 * Whether a product earns a badge state, as ProductBadges::earns() decides.
 *
 * @param {Object} product Normalized product with isNew and isFeatured.
 * @param {string} state   'sale', 'new', 'featured' or 'out-of-stock'.
 * @return {boolean} Whether it is earned.
 */
export const earnsBadge = (product, state) => {
  switch (state) {
    case 'sale':
      return Boolean(product?.onSale);
    case 'out-of-stock':
      return product?.inStock === false;
    case 'featured':
      return Boolean(product?.isFeatured);
    case 'new':
      return Boolean(product?.isNew);
    default:
      return false;
  }
};

/**
 * The badge state a product earns for the requested type.
 *
 * @param {Object} product Normalized product.
 * @param {string} type    One of BADGE_TYPES.
 * @return {string} 'sale', 'new', 'featured', 'out-of-stock', or ''.
 */
export const getBadgeState = (product, type) => {
  const safeType = BADGE_TYPES.includes(type) ? type : 'auto';
  const candidates = safeType === 'auto' ? AUTO_ORDER : [safeType];

  return candidates.find((state) => earnsBadge(product, state)) || '';
};

export const getDefaultBadgeLabel = (state) => {
  switch (state) {
    case 'sale':
      return __('Sale', 'uplifters-site-builder-blocks');
    case 'new':
      return __('New', 'uplifters-site-builder-blocks');
    case 'featured':
      return __('Featured', 'uplifters-site-builder-blocks');
    case 'out-of-stock':
      return __('Out of Stock', 'uplifters-site-builder-blocks');
    default:
      return '';
  }
};

/**
 * Text for a badge state.
 *
 * @param {string} state      State from getBadgeState().
 * @param {Object} texts      Custom labels keyed by state.
 * @param {string} saleFormat 'text', 'percent' for "−20%", or 'amount' for
 *                            "Save $30" (the percentage when there is no
 *                            single amount).
 * @param {Object} product    Normalized product, for the sale percentage.
 * @return {string} The badge text.
 */
export const getBadgeLabel = (state, texts = {}, saleFormat = 'text', product = null) => {
  if (state === 'sale' && saleFormat === 'amount' && product?.saleAmount) {
    /* translators: %s: the money saved, with its currency. */
    return sprintf(__('Save %s', 'uplifters-site-builder-blocks'), product.saleAmount);
  }

  if (state === 'sale' && (saleFormat === 'percent' || saleFormat === 'amount') && Number(product?.salePercent) > 0) {
    /* translators: %d: discount percentage. */
    return sprintf(__('−%d%%', 'uplifters-site-builder-blocks'), Number(product.salePercent));
  }

  const custom = String(texts?.[state] || '').trim();

  return custom || getDefaultBadgeLabel(state);
};

/**
 * The Sale badge's text from its template, as ProductBadges::sale_text()
 * builds it: {percent} becomes the discount ("−20%"). The preview cannot
 * tell whether a variable product's variations save different amounts, so
 * it never says "Up to"; the site does.
 *
 * @param {Object} product  Normalized product, for the sale percentage.
 * @param {string} template Merchant's text; '' is "{percent}".
 * @return {string} The badge text.
 */
export const getSaleText = (product, template = '') => {
  const text = String(template || '').trim() || '{percent}';
  let percent = '';

  if (Number(product?.salePercent) > 0) {
    /* translators: %d: discount percentage. */
    percent = sprintf(__('−%d%%', 'uplifters-site-builder-blocks'), Number(product.salePercent));
  }

  if (!percent) {
    return text.replace('{percent}', '').trim() || getDefaultBadgeLabel('sale');
  }

  return text.replace('{percent}', percent).trim();
};

// One request per product and newDays for the whole editor session. A
// Product Template preview mounts the same badge for every item, and again
// whenever the collection re-renders.
const cache = new Map();

/**
 * The product the badges sit with, with its featured/new flags.
 *
 * @param {Object} args
 * @param {number} args.productId Product id from block context.
 * @param {number} args.newDays   Days a product counts as new.
 * @return {Promise<Object>} Normalized product.
 */
export const fetchProductBadges = ({ productId, newDays = 30 } = {}) => {
  const id = clampInt(productId, 0, Number.MAX_SAFE_INTEGER, 0);
  const days = clampInt(newDays, 1, 365, 30);
  const key = `${id}:${days}`;

  if (!id) {
    return Promise.reject(new Error('No product id.'));
  }

  if (!cache.has(key)) {
    const request = (async () => {
      const item = await fetchJson(storeUrl(`products/${id}`));
      const product = normalizeStoreProduct(item);
      const { featured, fresh } = await fetchBadgeFlags([product.id], days);

      return {
        ...product,
        isFeatured: featured.has(product.id),
        isNew: fresh.has(product.id),
      };
    })();

    // A failed request is not cached, so the next render can retry it.
    request.catch(() => cache.delete(key));
    cache.set(key, request);
  }

  return cache.get(key);
};
