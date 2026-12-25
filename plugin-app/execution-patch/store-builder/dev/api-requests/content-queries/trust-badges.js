// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/trust-badges.js (uplifters-site-builder-blocks/v1/trust-badges)
//
// The Trust Badges preview in "Match enabled gateways" mode: the payment
// icons of the gateways switched on in WooCommerce, as
// TrustBadges::gateway_icons() works them out for render.php.

import { fetchEditorRoute } from './editor-routes';

/**
 * @return {Promise<{gateways: string[]}>} The payment methods on.
 */
export const fetchTrustBadgesGateways = async () => {
  const data = await fetchEditorRoute('trust-badges');

  return { gateways: Array.isArray(data?.gateways) ? data.gateways.map(String) : [] };
};
