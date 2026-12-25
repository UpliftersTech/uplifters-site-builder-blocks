/**
 * Frontend module for the Order on WhatsApp block (Interactivity API): keeps
 * the link's message in step with what the shopper chooses in Buy Box.
 *
 * render.php prints the href with the product's own message, and puts the
 * template, the product's values and what each variation changes in the
 * context. The chosen variation and quantity come from the product store
 * (uplifters-site-builder-blocks/product), which Buy Box writes; the href is
 * rewritten as they change, so copying the link still works and nothing
 * opens a window from script.
 */

import { getContext, getElement, store } from '@wordpress/interactivity';
import { productChoice } from '@uplifters-site-builder-blocks/product-store';

/**
 * A template with its {placeholders} replaced, as ContactChannels::fill() does
 * it: placeholders without a value stay as typed, and a line whose given
 * placeholders all come out empty is left out.
 *
 * @param {string}                 template Template.
 * @param {Object<string, string>} values   Placeholder name => value.
 * @return {string} Message.
 */
const fill = (template, values) =>
	String(template)
		.split(/\r\n|\r|\n/)
		.reduce((lines, line) => {
			let found = 0;
			let filled = 0;

			const text = line.replace(/\{([a-z_]+)\}/g, (match, name) => {
				if (!Object.prototype.hasOwnProperty.call(values, name)) {
					return match;
				}

				const value = String(values[name] ?? '');
				found++;
				filled += value !== '' ? 1 : 0;

				return value;
			});

			if (found === 0 || filled > 0) {
				lines.push(text.replace(/\s+$/, ''));
			}

			return lines;
		}, [])
		.join('\n')
		.trim();

store('uplifters-site-builder-blocks/order-on-whatsapp', {
	callbacks: {
		// Runs again whenever the product's chosen variation or quantity changes.
		follow() {
			const { productId, number, template, values, variations } = getContext();
			const { variationId, quantity } = productChoice(productId);
			const link = getElement().ref.querySelector('.uplifters-site-builder-blocks-order-on-whatsapp__button');

			if (!link || !number) {
				return;
			}

			const message = fill(template, {
				...values,
				...(variationId ? variations?.[String(variationId)] ?? {} : {}),
				quantity: String(quantity || values.quantity || 1),
			});

			link.href = `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
		},
	},
});
