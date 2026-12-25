// plugin-app/execution-patch/store-builder/dev/api-requests/content-queries/login-register-form.js (uplifters-site-builder-blocks/v1/login-register-form)
//
// The Login / Register Form preview: whether WooCommerce lets shoppers
// register on the account page, whether it makes up their username and
// password, and its privacy text, as LoginRegisterForm reads them for
// render.php.

import { fetchEditorRoute } from './editor-routes';

/**
 * @return {Promise<{registration: boolean, generateUsername: boolean, generatePassword: boolean, privacy: string, shopUrl: string, accountUrl: string}>} The store's account settings the form follows.
 */
export const fetchLoginRegisterFormPreview = async () => {
  const data = await fetchEditorRoute('login-register-form');

  return {
    registration: Boolean(data?.registration),
    generateUsername: Boolean(data?.generateUsername),
    generatePassword: Boolean(data?.generatePassword),
    privacy: String(data?.privacy || ''),
    shopUrl: String(data?.shopUrl || ''),
    accountUrl: String(data?.accountUrl || ''),
  };
};
