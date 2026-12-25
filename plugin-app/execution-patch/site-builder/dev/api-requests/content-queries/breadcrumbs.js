// plugin-app/execution-patch/site-builder/dev/api-requests/content-queries/breadcrumbs.js
// REST APIs used:
// - wp/v2/types/{postType}?_fields=name,slug,rest_base,hierarchical,has_archive
// - wp/v2/{rest_base}/{id}?_fields=id,parent,title,link   (parent chain)
// - wp/v2/categories?include=...&orderby=name             (a post's first category)
// - wp/v2/{taxonomy rest_base}/{id}?_fields=id,name,link,parent (term chain)
//
// The editor preview of the Breadcrumbs block: the trail of the post being
// edited, worked out the way BreadcrumbTrail::singular_items() in
// site-builder/backend/blocks-helper/breadcrumb-trail.php does it on the
// site. A change to one belongs in the other.

const MAX_DEPTH = 10;

const getRestBase = () => {
  const wp = window.wpApiSettings ?? {};
  const base =
    wp.root ||
    document.querySelector('link[rel="https://api.w.org/"]')?.href ||
    `${window.location.origin}/wp-json/`;
  return base.endsWith('/') ? base : `${base}/`;
};

const fetchJson = async (url) => {
  const res = await fetch(url, {
    method: 'GET',
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
  });

  if (res.ok) {
    return res.json();
  }

  const text = await res.text().catch(() => '');
  throw new Error(`HTTP ${res.status}${text ? `: ${text}` : ''}`);
};

const restUrl = (path, params = {}) => {
  const url = new URL(`${getRestBase()}${path}`);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, String(value)));
  return url.toString();
};

const text = (html) => {
  if (!html) {
    return '';
  }
  const doc = new window.DOMParser().parseFromString(String(html), 'text/html');
  return (doc.body?.textContent || '').replace(/\s+/g, ' ').trim();
};

const link = (label, url) => ({ label: text(label), url: String(url || ''), current: false });

// One lookup per post type, path or term for the whole editor session.
const cache = new Map();

const cached = (key, load) => {
  if (!cache.has(key)) {
    const request = load();
    // A failed request is not cached, so the next render can retry it.
    request.catch(() => cache.delete(key));
    cache.set(key, request);
  }

  return cache.get(key);
};

const fetchType = (postType) =>
  cached(`type:${postType}`, () =>
    fetchJson(restUrl(`wp/v2/types/${encodeURIComponent(postType)}`, { _fields: 'name,slug,rest_base,hierarchical,has_archive' }))
  );

/**
 * Linked ancestors of a post, outermost first.
 *
 * @param {string} restBase Post type's REST base.
 * @param {number} parentId First parent id.
 * @return {Promise<Array>} Items.
 */
const fetchPostAncestors = async (restBase, parentId) => {
  const items = [];
  let id = Number(parentId) || 0;

  for (let depth = 0; id && depth < MAX_DEPTH; depth++) {
    const post = await cached(`post:${restBase}:${id}`, () =>
      fetchJson(restUrl(`wp/v2/${restBase}/${id}`, { _fields: 'id,parent,title,link' }))
    );

    items.unshift(link(post?.title?.rendered, post?.link));
    id = Number(post?.parent) || 0;
  }

  return items;
};

/**
 * A term with its linked ancestors, outermost first.
 *
 * @param {string} restBase Taxonomy's REST base.
 * @param {number} termId   Term id.
 * @return {Promise<Array>} Items, the term last.
 */
const fetchTermChain = async (restBase, termId) => {
  const items = [];
  let id = Number(termId) || 0;

  for (let depth = 0; id && depth < MAX_DEPTH; depth++) {
    const term = await cached(`term:${restBase}:${id}`, () =>
      fetchJson(restUrl(`wp/v2/${restBase}/${id}`, { _fields: 'id,name,link,parent' }))
    );

    items.unshift(link(term?.name, term?.link));
    id = Number(term?.parent) || 0;
  }

  return items;
};

/**
 * The first of a post's terms by name, as get_the_category() and
 * get_the_terms() order them.
 *
 * @param {string}   restBase Taxonomy's REST base.
 * @param {number[]} termIds  Term ids.
 * @return {Promise<number>} Term id, or 0.
 */
const fetchFirstTermId = async (restBase, termIds) => {
  const ids = (Array.isArray(termIds) ? termIds : []).map(Number).filter(Boolean);

  if (!ids.length) {
    return 0;
  }

  const terms = await cached(`terms:${restBase}:${[...ids].sort().join(',')}`, () =>
    fetchJson(restUrl(`wp/v2/${restBase}`, { include: ids.join(','), orderby: 'name', order: 'asc', per_page: 100, _fields: 'id,name' }))
  );

  return Array.isArray(terms) && terms[0] ? Number(terms[0].id) || 0 : 0;
};

/**
 * The trail for the post being edited: home first, the post last with
 * current: true. Items are { label, url, current }.
 *
 * @param {Object}   args
 * @param {string}   args.postType    Post type slug.
 * @param {string}   args.title       The post's title, as edited.
 * @param {number}   args.parentId    Parent id, for hierarchical post types.
 * @param {number[]} args.categories  Category ids, for posts.
 * @param {number[]} args.productCats Product category ids, for products.
 * @param {string}   args.homeLabel   Home item text.
 * @param {string}   args.shopLabel   Shop item text, for products.
 * @return {Promise<Array>} Trail.
 */
export const fetchBreadcrumbTrail = async ({
  postType = 'post',
  title = '',
  parentId = 0,
  categories = [],
  productCats = [],
  homeLabel = 'Home',
  shopLabel = 'Shop',
} = {}) => {
  const trail = [link(homeLabel, '/')];
  const current = { label: text(title), url: '', current: true };

  if (postType === 'post') {
    const first = await fetchFirstTermId('categories', categories);

    if (first) {
      trail.push(...(await fetchTermChain('categories', first)));
    }
  } else if (postType === 'product') {
    trail.push(link(shopLabel, ''));

    const first = await fetchFirstTermId('product_cat', productCats);

    if (first) {
      trail.push(...(await fetchTermChain('product_cat', first)));
    }
  } else {
    const type = await fetchType(postType);
    const restBase = String(type?.rest_base || postType);

    if (postType !== 'page' && type?.has_archive) {
      trail.push(link(type?.name, ''));
    }

    if (type?.hierarchical && parentId) {
      trail.push(...(await fetchPostAncestors(restBase, parentId)));
    }
  }

  trail.push(current);

  return trail.filter((item) => item.label || item.current);
};
