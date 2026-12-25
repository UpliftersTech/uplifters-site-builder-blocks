/**
 * Frontend module for the Featured Product block (Interactivity API).
 *
 * The add-to-cart buttons are WooCommerce's own (its add-to-cart script adds
 * simple products without a reload). Here only the sale countdowns run:
 * render.php prints the time left as the page was built and the sale's end
 * (a UTC timestamp) in data-ends; the page's one countdown clock (the
 * countdown module, @uplifters-site-builder-blocks/countdown-clock, shared
 * with the Sale Countdown) moves them each second, from that end, so a page
 * cached earlier still shows the real time left. At zero a countdown hides.
 */

import { getElement, store } from '@wordpress/interactivity';
import { countdownClock, numbers } from '@uplifters-site-builder-blocks/countdown-clock';

const P = 'uplifters-site-builder-blocks-featured-product__';

store('uplifters-site-builder-blocks/featured-product', {
	callbacks: {
		start() {
			const countdowns = Array.from(getElement().ref.querySelectorAll(`.${P}countdown[data-ends]`)).map((element) => ({
				element,
				end: Number(element.dataset.ends) || 0,
				units: Array.from(element.querySelectorAll(`.${P}number[data-unit]`)),
			}));

			if (!countdowns.length) {
				return;
			}

			countdownClock().subscribe((now) => {
				countdowns.forEach(({ element, end, units }) => {
					const left = end ? Math.max(0, Math.floor(end - now)) : 0;

					element.hidden = left <= 0;

					if (left <= 0) {
						return;
					}

					const values = numbers(left);

					units.forEach((unit) => {
						const value = values[unit.dataset.unit] ?? '';

						if (unit.textContent !== value) {
							unit.textContent = value;
						}
					});
				});
			});
		},
	},
});
