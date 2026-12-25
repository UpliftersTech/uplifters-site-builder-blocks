// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/product-listing.js (WooCommerce Store API wc/store/v1/products)
//
// The products of a listing block's Query setting, for the Product Catalog,
// Product List and Product Carousel previews (and Related & Upsells without
// a product). Mirrors ProductQuery::args_from() and ProductQuery::query() in
// store-builder/backend/blocks-helper/product-enhance: the same query types,
// orders and catalog visibility, on the public Store API.

import {
  clampInt,
  storeUrl,
  normalizeStoreProduct,
  fetchBadgeFlags,
} from './store-products';

// The listing's orderBy values → Store API orderby/order, as
// ProductQuery::ORDERING orders them through WC_Query. The Store API has no
// random order, so the preview shows newest first for 'rand'.
const ORDERING = {
  date: { orderby: 'date', order: 'desc' },
  popularity: { orderby: 'popularity', order: 'desc' },
  rating: { orderby: 'rating', order: 'desc' },
  price: { orderby: 'price', order: 'asc' },
  'price-desc': { orderby: 'price', order: 'desc' },
  title: { orderby: 'title', order: 'asc' },
  menu_order: { orderby: 'menu_order', order: 'asc' },
  rand: { orderby: 'date', order: 'desc' },
};

// Query types whose order is their own, whatever Order by says.
const FIXED_ORDER = {
  'best-selling': 'popularity',
  'top-rated': 'rating',
};

const ids = (list) =>
  (Array.isArray(list) ? list : []).map(Number).filter((id) => id > 0);

/**
 * Products for a listing block's preview, with how many pages the site
 * would page them over.
 *
 * @param {Object}   args
 * @param {string}   args.queryType   latest, category, tag, on-sale, featured,
 *                                    best-selling or top-rated.
 * @param {number[]} args.categoryIds product_cat term ids; empty for all.
 * @param {number[]} args.tagIds      product_tag term ids, for 'tag'.
 * @param {string}   args.orderBy     Key of ORDERING.
 * @param {number}   args.perPage     How many products.
 * @param {boolean}  args.withFlags   Also resolve featured/new for badges.
 * @param {number}   args.newDays     Days a product counts as new.
 * @return {Promise<{products: Object[], pages: number}>} The products and the number of pages.
 */
export const fetchProductListing = async ({
  queryType = 'latest',
  categoryIds = [],
  tagIds = [],
  orderBy = 'date',
  perPage = 8,
  withFlags = false,
  newDays = 30,
} = {}) => {
  const ordering = ORDERING[FIXED_ORDER[queryType] || orderBy] || ORDERING.date;
  const categories = queryType === 'tag' ? [] : ids(categoryIds);
  const tags = queryType === 'tag' ? ids(tagIds) : [];

  const url = storeUrl('products', {
    per_page: clampInt(perPage, 1, 48, 8),
    orderby: ordering.orderby,
    order: ordering.order,
    catalog_visibility: 'catalog',
    featured: queryType === 'featured' ? 'true' : '',
    on_sale: queryType === 'on-sale' ? 'true' : '',
    category: categories.join(','),
    tag: tags.join(','),
  });

  const response = await fetch(url, {
    method: 'GET',
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const items = await response.json();
  const pages = Number(response.headers.get('X-WP-TotalPages')) || 1;
  const products = (Array.isArray(items) ? items : []).map(normalizeStoreProduct);

  if (!withFlags || products.length === 0) {
    return { products, pages };
  }

  const { featured, fresh } = await fetchBadgeFlags(
    products.map((product) => product.id),
    newDays
  );

  return {
    products: products.map((product) => ({
      ...product,
      isFeatured: queryType === 'featured' || featured.has(product.id),
      isNew: fresh.has(product.id),
    })),
    pages,
  };
};

/**
 * Just the products, for the previews that do not page.
 *
 * @param {Object} args As fetchProductListing().
 * @return {Promise<Object[]>} Normalized products.
 */
export const fetchListingProducts = async (args = {}) => (await fetchProductListing(args)).products;
