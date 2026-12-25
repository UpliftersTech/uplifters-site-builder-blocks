// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/store-stats.js (uplifters-site-builder-blocks/v1/store-stats)
//
// The Store Stats preview: the counts StoreStats keeps for render.php
// (completed orders, customers, products, the store's rating and reviews).
// None of them are in the public Store API.

import { fetchEditorRoute } from './editor-routes';

/**
 * @return {Promise<{values: Object<string, number>, refreshed: string}>} The figures and when they were counted.
 */
export const fetchStoreStats = async () => {
  const data = await fetchEditorRoute('store-stats');

  return {
    values: data?.values && typeof data.values === 'object' ? data.values : {},
    refreshed: String(data?.refreshed || ''),
  };
};

/**
 * Whole years since a Y-m-d date, as StoreStats::years_since() counts them.
 *
 * @param {string} date Start date.
 * @return {number} The years.
 */
export const yearsSince = (date) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(date || '').trim());

  if (!match) {
    return 0;
  }

  const now = new Date();
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  let years = now.getFullYear() - year;

  if (now.getMonth() + 1 < month || (now.getMonth() + 1 === month && now.getDate() < day)) {
    years -= 1;
  }

  return Math.max(0, years);
};

/**
 * A number as the block shows it, as StoreStats::format() rounds it: counts
 * down to the chosen figure with a "+", the rating down to one decimal.
 *
 * @param {string} type  Stat type.
 * @param {number} value The real number.
 * @param {string} round 'none', '10', '100' or '1000'.
 * @return {string} The number as shown.
 */
export const formatStoreStat = (type, value, round) => {
  if (type === 'rating') {
    return (Math.floor((Number(value) || 0) * 10) / 10).toLocaleString(undefined, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
  }

  const real = Math.max(0, Math.trunc(Number(value) || 0));
  const unit = type === 'years' || round === 'none' ? 0 : Number(round) || 0;
  const shown = unit > 0 && real >= unit ? Math.floor(real / unit) * unit : real;

  return `${shown.toLocaleString()}${shown < real ? '+' : ''}`;
};
