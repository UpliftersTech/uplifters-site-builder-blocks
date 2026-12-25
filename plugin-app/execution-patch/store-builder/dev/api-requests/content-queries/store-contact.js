// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/store-contact.js (uplifters-site-builder-blocks/v1/store-contact)
//
// The Store Contact preview: the store address set in WooCommerce →
// Settings → General, as StoreContact::address() formats it for render.php.

import { fetchEditorRoute } from './editor-routes';

/**
 * @return {Promise<{address: string}>} The store's address.
 */
export const fetchStoreContact = async () => {
  const data = await fetchEditorRoute('store-contact');

  return { address: String(data?.address || '') };
};
