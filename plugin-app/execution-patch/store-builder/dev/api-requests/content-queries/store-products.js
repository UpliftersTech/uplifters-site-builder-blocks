// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/store-products.js (WooCommerce Store API wc/store/v1)
//
// Shared by the product content queries. The Store API is public and needs no
// nonce for reads, so the editor previews the real catalogue the same way the
// site-builder content queries read wp/v2.

import { formatStorePrice } from './store-price';

export const clampInt = (value, min, max, fallback) => {
  const n = Number(value);
  const safe = Number.isFinite(n) ? Math.trunc(n) : fallback;
  return Math.min(max, Math.max(min, safe));
};

const getRestBase = () => {
  const wp = window.wpApiSettings ?? {};
  const base =
    wp.root ||
    document.querySelector('link[rel="https://api.w.org/"]')?.href ||
    `${window.location.origin}/wp-json/`;
  return base.endsWith('/') ? base : `${base}/`;
};

export const stripHtml = (html) => {
  if (!html) { return ''; }
  const doc = new window.DOMParser().parseFromString(String(html), 'text/html');
  return (doc.body?.textContent || '').replace(/\s+/g, ' ').trim();
};

/**
 * Build a Store API URL.
 *
 * @param {string} route  Route after wc/store/v1/, e.g. 'products'.
 * @param {Object} params Query parameters; empty values are skipped.
 * @return {string} Absolute URL.
 */
export const storeUrl = (route, params = {}) => {
  const url = new URL(`${getRestBase()}wc/store/v1/${route}`);

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') { return; }
    url.searchParams.set(key, String(value));
  });

  return url.toString();
};

export const fetchJson = async (url) => {
  const res = await fetch(url, {
    method: 'GET',
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
  });

  if (res.ok) { return res.json(); }

  const text = await res.text().catch(() => '');
  throw new Error(`HTTP ${res.status}${text ? `: ${text}` : ''}`);
};

/**
 * Store API product → the shape the product blocks render.
 *
 * isFeatured and isNew are not part of the Store API product response; they
 * start false and fetchBadgeFlags() fills them in.
 *
 * @param {Object} item A Store API product.
 */
export const normalizeStoreProduct = (item) => {
  const prices = item?.prices || {};
  const regular = Number(prices.regular_price) || 0;
  const price = Number(prices.price) || 0;
  const image = Array.isArray(item?.images) ? item.images[0] : null;

  return {
    id: Number(item?.id) || 0,
    name: stripHtml(item?.name),
    permalink: String(item?.permalink || ''),
    imageUrl: String(image?.thumbnail || image?.src || ''),
    // Every size of the image, for previews whose cards outgrow the thumbnail.
    imageSrcset: String(image?.srcset || ''),
    imageAlt: String(image?.alt || ''),
    priceHtml: String(item?.price_html || ''),
    onSale: Boolean(item?.on_sale),
    inStock: item?.is_in_stock !== false,
    averageRating: Number(item?.average_rating) || 0,
    reviewCount: Number(item?.review_count) || 0,
    addToCartText: stripHtml(item?.add_to_cart?.text),
    // Plain text, for the cards that show an excerpt (Product List).
    shortDescription: stripHtml(item?.short_description || item?.description),
    type: String(item?.type || 'simple'),
    salePercent:
      item?.on_sale && regular > 0 && price > 0 && price < regular
        ? Math.round(((regular - price) / regular) * 100)
        : 0,
    // The money saved, for the "Save $30" badge; '' for a variable
    // product, whose variations save different amounts.
    saleAmount:
      item?.on_sale && item?.type !== 'variable' && regular > 0 && price > 0 && price < regular
        ? formatStorePrice({ ...prices, price: regular - price })
        : '',
    isFeatured: false,
    isNew: false,
  };
};

/**
 * Which of these products are featured, and which were created in the last
 * `newDays` days.
 *
 * The Store API product response carries neither flag, but its collection
 * filters do, so each is one request limited to the given ids. A failed
 * request just means no badge of that kind in the preview.
 *
 * @param {number[]} ids     Product ids.
 * @param {number}   newDays Days a product counts as new.
 * @return {Promise<{featured: Set<number>, fresh: Set<number>}>} The featured and the new product IDs.
 */
export const fetchBadgeFlags = async (ids, newDays = 30) => {
  const clean = Array.from(new Set(ids.map(Number).filter((id) => id > 0)));

  if (clean.length === 0) {
    return { featured: new Set(), fresh: new Set() };
  }

  const days = clampInt(newDays, 1, 365, 30);
  const after = new Date(Date.now() - days * 86400000)
    .toISOString()
    .replace(/\.\d{3}Z$/, 'Z');

  const base = {
    include: clean.join(','),
    per_page: Math.min(100, clean.length),
    _fields: 'id',
  };

  const idsOf = (url) =>
    fetchJson(url)
      .then((items) => new Set((Array.isArray(items) ? items : []).map((p) => Number(p?.id) || 0)))
      .catch(() => new Set());

  const [featured, fresh] = await Promise.all([
    idsOf(storeUrl('products', { ...base, featured: 'true' })),
    idsOf(storeUrl('products', { ...base, after, date_column: 'date_gmt' })),
  ]);

  return { featured, fresh };
};
