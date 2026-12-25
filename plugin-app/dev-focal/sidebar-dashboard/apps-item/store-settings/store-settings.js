import { __ } from '@wordpress/i18n';

import { SectionHeading } from '../../dashboard-header';
import { NewsletterPart } from '../store-switch';
import { StoreShipping } from './store-shipping';

/*
 * Site & Store Builder → Store settings, as one folded list under two
 * headings:
 *
 *   Your store      WooCommerce's own settings, the ones a store needs most
 *                   (StoreOptions, and Shipping over WooCommerce's REST
 *                   API). They live in WooCommerce; nothing is copied.
 *   Store features  The store blocks' own settings, and the newsletter's
 *                   subscribers.
 *
 * Each row says how it is set now (the section's summary), and opens in
 * place (dashboard-form.js folds them). Styled by store-settings.css.
 */

/** Shipping comes after payments. */
const AFTER = 'store-payments';

/**
 * @param {Array}  sections The store's settings sections, less the page templates.
 * @param {Object} data     Dashboard data.
 * @return {Array} Items for FormScreen: { id, label, icon, group, summary, section | content }.
 */
export function storeSettingsItems(sections, data) {
	const store = __('Your store', 'uplifters-site-builder-blocks');
	const features = __('Store features', 'uplifters-site-builder-blocks');
	const items = [];

	sections.filter((section) => section.external).forEach((section) => {
		items.push({ id: section.id, label: section.title, icon: section.icon, summary: section.summary, group: store, section });

		if (AFTER === section.id && data.storeShipping) {
			items.push({
				id: 'store-shipping',
				label: __('Shipping', 'uplifters-site-builder-blocks'),
				icon: 'car',
				summary: data.storeShipping.zones ? '' : __('Not set up', 'uplifters-site-builder-blocks'),
				group: store,
				content: <StoreShipping shipping={data.storeShipping} />,
			});
		}
	});

	sections.filter((section) => !section.external).forEach((section) => {
		items.push({ id: section.id, label: section.title, icon: section.icon, summary: section.summary, group: features, section });
	});

	if (data.newsletter) {
		items.push({ id: 'newsletter', label: __('Newsletter subscribers', 'uplifters-site-builder-blocks'), icon: 'email', group: features, content: <NewsletterPart newsletter={data.newsletter} /> });
	}

	return items;
}

/**
 * The line over the list.
 */
export function StoreSettingsIntro() {
	return (
		<SectionHeading title={__('Store settings', 'uplifters-site-builder-blocks')}>
			{__('Everything your store runs on, in one place. WooCommerce keeps these settings, so they stay whatever you do here.', 'uplifters-site-builder-blocks')}
		</SectionHeading>
	);
}
