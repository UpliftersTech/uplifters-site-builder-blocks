// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/store-categories.js (WooCommerce Store API wc/store/v1/products/categories, /tags, /brands)
//
// Shared by the content queries and block editors that list a product
// taxonomy: the category, tag and brand pickers of the listing blocks, and
// the Category Grid, Brands Grid, All Categories Menu and Shop Banner previews,
// which filter and order the list the way their render.php asks get_terms()
// to.

import { storeUrl, fetchJson, stripHtml } from './store-products';

const normalizeTerm = (term) => ({
  id: Number(term?.id) || 0,
  name: stripHtml(term?.name),
  slug: String(term?.slug || ''),
  description: String(term?.description || ''),
  parent: Number(term?.parent) || 0,
  count: Number(term?.count) || 0,
  permalink: String(term?.permalink || ''),
  imageUrl: String(term?.image?.thumbnail || term?.image?.src || ''),
  imageSrc: String(term?.image?.src || ''),
  imageSrcset: String(term?.image?.srcset || ''),
  imageAlt: String(term?.image?.alt || ''),
});

// One request per taxonomy for the whole editor session.
const cache = new Map();

const fetchTerms = (route) => {
  if (!cache.has(route)) {
    const request = fetchJson(
      storeUrl(route, { hide_empty: 'false', orderby: 'name', order: 'asc', per_page: 100 })
    ).then((items) => (Array.isArray(items) ? items : []).map(normalizeTerm));

    // A failed request is not cached, so the next render can retry it.
    request.catch(() => cache.delete(route));
    cache.set(route, request);
  }

  return cache.get(route);
};

/**
 * Every product category, empty ones included.
 *
 * @return {Promise<Array<{id: number, name: string, slug: string, description: string, parent: number, count: number, permalink: string, imageUrl: string, imageSrc: string, imageSrcset: string, imageAlt: string}>>} The categories.
 */
export const fetchProductCategories = () => fetchTerms('products/categories');

/**
 * Every product tag, empty ones included.
 *
 * @return {Promise<Array<Object>>} Terms, as fetchProductCategories() gives them.
 */
export const fetchProductTags = () => fetchTerms('products/tags');

/**
 * Every brand (WooCommerce's product_brand, WooCommerce 9.6 and later),
 * empty ones included. Without Brands the Store API has no such route, and
 * this gives an empty list.
 *
 * @return {Promise<Array<Object>>} Terms, as fetchProductCategories() gives them.
 */
export const fetchProductBrands = () => fetchTerms('products/brands').catch(() => []);

/**
 * Terms in tree order, each with its depth, so a checkbox list reads like
 * the taxonomy screen. A term whose parent is not in the list counts as top
 * level.
 *
 * @param {Array<Object>} terms Terms from the functions above.
 * @return {Array<Object>} The same terms, each with depth.
 */
export const flattenTerms = (terms) => {
  const ids = new Set(terms.map((term) => term.id));
  const children = new Map();

  terms.forEach((term) => {
    const parent = ids.has(term.parent) ? term.parent : 0;

    if (!children.has(parent)) {
      children.set(parent, []);
    }

    children.get(parent).push(term);
  });

  const flat = [];
  const walk = (parent, depth) => {
    (children.get(parent) || []).forEach((term) => {
      flat.push({ ...term, depth });
      walk(term.id, depth + 1);
    });
  };

  walk(0, 0);

  return flat;
};
