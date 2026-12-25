// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/cart.js (WooCommerce Store API wc/store/v1)
//
// The Full Cart block's editor preview: a sample cart of real products, since an
// editor's own cart is usually empty. The site draws the shopper's real cart.

import { storeUrl, fetchJson, stripHtml } from './store-products';

/**
 * Two of the store's best-selling products as cart lines, one of them twice,
 * with the subtotal and the sale savings they add up to.
 *
 * @return {Promise<{lines: Array<Object>, currency: Object, subtotal: number, savings: number}>}
 *         Amounts in minor units.
 */
export const fetchCartPreview = async () => {
  const products = await fetchJson(
    storeUrl('products', { per_page: 2, orderby: 'popularity', order: 'desc', stock_status: 'instock' })
  );

  const lines = (Array.isArray(products) ? products : []).map((product, index) => {
    const prices = product?.prices || {};
    const price = Number(prices.price) || 0;
    const regular = Number(prices.regular_price) || price;
    const quantity = index === 0 ? 1 : 2;
    const image = Array.isArray(product?.images) ? product.images[0] : null;

    return {
      key: String(product?.id || index),
      name: stripHtml(product?.name),
      permalink: String(product?.permalink || '#'),
      imageUrl: String(image?.thumbnail || image?.src || ''),
      quantity,
      price,
      regular,
      lineTotal: price * quantity,
      savings: Math.max(0, regular - price) * quantity,
      currency: prices,
    };
  });

  return {
    lines,
    currency: lines[0]?.currency || {},
    subtotal: lines.reduce((sum, line) => sum + line.lineTotal, 0),
    savings: lines.reduce((sum, line) => sum + line.savings, 0),
  };
};
