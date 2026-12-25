/**
 * Frontend module for the Sale Countdown block (Interactivity API).
 *
 * render.php prints the time left as the page was built. Here every
 * countdown on the page reads the page's one clock (countdown-clock.js, the
 * countdown module the Featured Product shares); the time left is worked
 * out from the end (a UTC timestamp in the context's ends) and that clock,
 * so it stays right after the tab sleeps, and a page cached earlier still
 * shows the real time left. At zero a countdown hides.
 *
 * A variable product's countdown follows the variation chosen in its Buy Box
 * (the product store, uplifters-site-builder-blocks/product): the context
 * holds one end per variation, and '0' for before a choice.
 */

import { getContext, getElement, store } from '@wordpress/interactivity';
import { productChoice } from '@uplifters-site-builder-blocks/product-store';
import { countdownClock, numbers, words } from '@uplifters-site-builder-blocks/countdown-clock';

const P = 'uplifters-site-builder-blocks-sale-countdown__';

// Per countdown: its context (plain values, read once), the variation it
// follows and the screen reader line it last set.
const countdowns = new WeakMap();

function render(root, now) {
	const countdown = countdowns.get(root);

	if (!countdown) {
		return;
	}

	const { ends, endTexts, hideBeyond, labels } = countdown.context;
	const which = countdown.variationId ? String(countdown.variationId) : '0';
	const end = Number(ends[which] || 0);
	const left = end ? Math.max(0, Math.floor(end - now)) : 0;
	const visible = left > 0 && (!hideBeyond || left <= hideBeyond);

	root.hidden = !visible;

	if (!visible) {
		return;
	}

	const values = numbers(left);

	root.querySelectorAll(`.${P}number[data-unit]`).forEach((element) => {
		const value = values[element.dataset.unit] ?? '';

		if (element.textContent !== value) {
			element.textContent = value;
		}
	});

	const time = root.querySelector(`.${P}time`);

	if (time) {
		time.textContent = words(left, labels.words || {});
	}

	// Screen readers hear when the sale ends, not every second: the line
	// only changes with the end itself.
	const date = String(endTexts[which] || '');
	const text = date ? String(labels.srTemplate || '%s').replace('%s', date) : '';
	const sr = root.querySelector(`.${P}sr`);

	if (sr && text !== countdown.sr) {
		sr.textContent = text;
		countdown.sr = text;
	}
}

store('uplifters-site-builder-blocks/sale-countdown', {
	callbacks: {
		// Join the page's one clock.
		start() {
			const root = getElement().ref;
			const context = getContext();

			countdowns.set(root, {
				context: JSON.parse(JSON.stringify(context)),
				variationId: productChoice(context.productId).variationId,
				sr: null,
			});

			countdownClock().subscribe((now) => render(root, now));
		},

		// Runs again whenever the product's chosen variation changes.
		follow() {
			const root = getElement().ref;
			const { variationId } = productChoice(getContext().productId);
			const countdown = countdowns.get(root);

			if (countdown) {
				countdown.variationId = variationId;
				render(root, Date.now() / 1000);
			}
		},
	},
});
