// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/product-facts.js (WooCommerce Store API wc/store/v1/products/{id})
//
// The Product Facts preview's parts: the SKU, categories, tags and brand
// ProductFacts gives render.php, read from the product's Store API entry. A
// variation shows its own SKU and its parent's terms, as on the site. A
// Store API version without brands just shows none.

import { clampInt, storeUrl, fetchJson, stripHtml } from './store-products';

const PARTS = { categories: 'categories', tags: 'tags', brand: 'brands' };

const termsOf = (terms) =>
  (Array.isArray(terms) ? terms : [])
    .map((term) => ({ text: stripHtml(term?.name), url: String(term?.link || '') }))
    .filter((term) => term.text !== '');

/**
 * A product's facts, keyed by part.
 *
 * @param {Object} args
 * @param {number} args.productId Product id from block context.
 * @return {Promise<Object<string, Array<{text: string, url: string}>>>} Facts.
 */
export const fetchProductFacts = async ({ productId } = {}) => {
  const id = clampInt(productId, 0, Number.MAX_SAFE_INTEGER, 0);

  if (!id) {
    throw new Error('No product id.');
  }

  const item = await fetchJson(storeUrl(`products/${id}`));
  const owner = item?.type === 'variation' && Number(item?.parent) > 0
    ? await fetchJson(storeUrl(`products/${Number(item.parent)}`))
    : item;

  const sku = String(item?.sku || '').trim();
  const facts = { sku: sku ? [{ text: sku, url: '' }] : [] };

  Object.entries(PARTS).forEach(([part, field]) => {
    facts[part] = termsOf(owner?.[field]);
  });

  return facts;
};
