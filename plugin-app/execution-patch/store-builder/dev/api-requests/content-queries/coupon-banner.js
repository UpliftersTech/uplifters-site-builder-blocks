// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/coupon-banner.js (uplifters-site-builder-blocks/v1/coupon-banner)
//
// The Coupon Banner's picker: the store's published coupons, each with what
// the banner shows for it (CartCoupons) and whether a shopper could still
// use it. Coupons are not in the public Store API, and the route is for
// people who can edit coupons only.

import { fetchEditorRoute } from './editor-routes';

/**
 * @return {Promise<{coupons: Array<{code: string, title: string, description: string, expiry: string, usable: boolean}>, enabled: boolean}>} The coupons, and whether coupons are on.
 */
export const fetchCouponBanner = async () => {
  const data = await fetchEditorRoute('coupon-banner');

  return {
    coupons: Array.isArray(data?.coupons) ? data.coupons : [],
    enabled: data?.enabled !== false,
  };
};
