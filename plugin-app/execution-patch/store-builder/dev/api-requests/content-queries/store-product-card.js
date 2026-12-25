// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/store-product-card.js
//
// No imports on purpose: front-end scripts import this file directly, and
// anything it imported would ship with them.

/**
 * The shared product card (ProductCard::render() in
 * store-builder/backend/blocks-helper/product-enhance/product-card.php),
 * drawn in the browser from a WooCommerce Store API product, for the blocks
 * whose products are only known there: Recently Viewed and, for guests, the
 * Wishlist Page. Same classes and structure, so the CSS render.php prints
 * for the card styles both.
 *
 * Its add-to-cart button is the one WooCommerce's loop template builds, so
 * WooCommerce's add-to-cart script handles it as in the shop (with AJAX for
 * simple products, while the store allows it); its heart is the wishlist's
 * (wishlist-store.js).
 */

const WISHLIST_ICON =
	'm8 2.748-.717-.737C5.6.281 2.514.878 1.4 3.053c-.523 1.023-.641 2.5.314 4.385.92 1.815 2.834 3.989 6.286 6.357 3.452-2.368 5.365-4.542 6.286-6.357.955-1.886.838-3.362.314-4.385C13.486.878 10.4.28 8.717 2.01zM8 15C-7.333 4.868 3.279-3.04 7.824 1.143q.09.083.176.171a3 3 0 0 1 .176-.17C12.72-3.042 23.333 4.867 8 15';
const WISHLIST_ICON_FILL = 'M8 1.314C12.438-3.248 23.534 4.735 8 15-7.534 4.736 3.562-3.248 8 1.314';

export const decodeText = (html) =>
	(new window.DOMParser().parseFromString(String(html ?? ''), 'text/html').body.textContent || '').trim();

const format = (template, value) => String(template || '').replace(/%[sd]/, value);

function el(tag, className, text) {
	const element = document.createElement(tag);

	if (className) {
		element.className = className;
	}

	if (text !== undefined) {
		element.textContent = text;
	}

	return element;
}

/**
 * The add-to-cart button WooCommerce's loop template builds
 * (ProductCard::add_to_cart_button()).
 *
 * @param {Object}  item   Store API product.
 * @param {string}  prefix Block class prefix.
 * @param {boolean} ajax   The store adds to the cart without a reload.
 * @return {HTMLAnchorElement} The button.
 */
export function addToCartButton(item, prefix, ajax) {
	const purchasable = Boolean(item.is_purchasable) && Boolean(item.is_in_stock);
	const button = el('a', '', decodeText(item.add_to_cart?.text));

	button.href = item.add_to_cart?.url || item.permalink || '#';
	button.rel = 'nofollow';
	button.dataset.quantity = '1';
	button.dataset.product_id = String(item.id);
	button.dataset.product_sku = String(item.sku || '');
	button.setAttribute('aria-label', decodeText(item.add_to_cart?.description || item.add_to_cart?.text));
	button.className = [
		`${prefix}__button`,
		'button',
		'wp-element-button',
		`product_type_${item.type || 'simple'}`,
		purchasable ? 'add_to_cart_button' : '',
		purchasable && ajax && item.type === 'simple' ? 'ajax_add_to_cart' : '',
	]
		.filter(Boolean)
		.join(' ');

	return button;
}

/**
 * The wishlist heart (data-uplifters-wishlist-toggle), hidden until the
 * wishlist store shows it.
 *
 * @param {Object} item   A product, as normalizeStoreProduct() makes it.
 * @param {string} prefix The block's class prefix.
 * @param {Object} labels The heart's words.
 */
export function wishlistToggle(item, prefix, labels) {
	const name = decodeText(item.name);
	const button = el('button', `${prefix}__wishlist`);

	button.type = 'button';
	button.hidden = true;
	button.dataset.upliftersWishlistToggle = '';
	button.dataset.productId = String(item.id);
	button.dataset.labelAdd = format(labels.wishlistAdd, name);
	button.dataset.labelRemove = format(labels.wishlistRemove, name);
	button.setAttribute('aria-label', button.dataset.labelAdd);
	button.setAttribute('aria-pressed', 'false');
	button.innerHTML =
		`<svg class="is-off" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="${WISHLIST_ICON}"></path></svg>` +
		`<svg class="is-on" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="${WISHLIST_ICON_FILL}"></path></svg>`;

	return button;
}

/**
 * The product's image: its thumbnail, with every size for the browser to
 * choose from, or WooCommerce's placeholder.
 *
 * @param {Object} item        A product, as normalizeStoreProduct() makes it.
 * @param {string} placeholder WooCommerce's placeholder image URL.
 */
export function productImage(item, placeholder) {
	const image = Array.isArray(item.images) ? item.images[0] : null;
	const img = el('img');

	img.src = image?.thumbnail || image?.src || placeholder || '';
	img.alt = decodeText(item.name);
	img.loading = 'lazy';

	if (image?.srcset) {
		img.srcset = image.srcset;
		img.sizes = image.sizes || '';
	}

	return img;
}

/**
 * One product card, as an <li>.
 *
 * @param {Object} item    Store API product.
 * @param {string} prefix  Block class prefix.
 * @param {Object} options labels (sale, outOfStock, rated, wishlistAdd,
 *                         wishlistRemove), wishlist (bool), ajax (bool),
 *                         ratings (bool: the store shows star ratings),
 *                         placeholder (image URL).
 * @return {HTMLLIElement} The card.
 */
export function renderStoreProductCard(item, prefix, options = {}) {
	const labels = options.labels || {};
	const name = decodeText(item.name);
	const permalink = item.permalink || '#';

	const li = el('li', `${prefix}__item`);
	const media = el('div', `${prefix}__media`);
	const imageLink = el('a', `${prefix}__image`);

	imageLink.href = permalink;
	imageLink.tabIndex = -1;
	imageLink.setAttribute('aria-hidden', 'true');
	imageLink.appendChild(productImage(item, options.placeholder));
	media.appendChild(imageLink);

	if (item.is_in_stock === false) {
		media.appendChild(el('span', `${prefix}__badge is-out-of-stock`, labels.outOfStock));
	} else if (item.on_sale) {
		media.appendChild(el('span', `${prefix}__badge is-sale`, labels.sale));
	}

	if (options.wishlist) {
		media.appendChild(wishlistToggle(item, prefix, labels));
	}

	const body = el('div', `${prefix}__body`);
	const title = el('h3', `${prefix}__title`);
	const titleLink = el('a', '', name);

	titleLink.href = permalink;
	title.appendChild(titleLink);
	body.appendChild(title);

	const rating = Number(item.average_rating) || 0;

	if (options.ratings && rating > 0 && Number(item.review_count) > 0) {
		const box = el('div', `${prefix}__rating`);
		const stars = el('span', `${prefix}__stars`);

		box.setAttribute('role', 'img');
		box.setAttribute('aria-label', format(labels.rated, rating.toFixed(2)));
		stars.style.setProperty('--uplifters-site-builder-blocks-product-rating', `${Math.round((rating / 5) * 10000) / 100}%`);
		box.appendChild(stars);
		body.appendChild(box);
	}

	if (item.price_html) {
		const price = el('div', `${prefix}__price`);

		// The store's own price markup, as the Store API gives it (WooCommerce
		// passes it through wp_kses_post()).
		price.innerHTML = item.price_html;
		body.appendChild(price);
	}

	const actions = el('div', `${prefix}__actions`);
	actions.appendChild(addToCartButton(item, prefix, options.ajax));
	body.appendChild(actions);

	li.append(media, body);

	return li;
}
