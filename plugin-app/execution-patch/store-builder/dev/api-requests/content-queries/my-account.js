// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/my-account.js (uplifters-site-builder-blocks/v1/my-account)
//
// The My Account preview: the account menu with the icon AccountPage gives
// each endpoint (other plugins' endpoints included), and the editor's own
// name and latest order, so the preview shows the store's real menu.

import { fetchEditorRoute } from './editor-routes';

/**
 * @return {Promise<{items: Array<{key: string, label: string, icon: string[]}>, name: string, latest: ?{number: string, date: string, status: string, group: string, total: string, items: number}}>} The menu, the customer's name and the latest order.
 */
export const fetchMyAccountPreview = async () => {
  const data = await fetchEditorRoute('my-account');

  return {
    items: (Array.isArray(data?.items) ? data.items : []).map((item) => ({
      key: String(item?.key || ''),
      label: String(item?.label || ''),
      icon: Array.isArray(item?.icon) ? item.icon.map(String) : [],
    })),
    name: String(data?.name || ''),
    latest: data?.latest && typeof data.latest === 'object' ? data.latest : null,
  };
};
