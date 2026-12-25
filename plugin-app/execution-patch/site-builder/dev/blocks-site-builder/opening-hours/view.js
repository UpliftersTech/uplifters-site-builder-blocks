/**
 * Frontend module for the Opening Hours block (Interactivity API).
 *
 * render.php says whether the place is open as the page was made; a page
 * kept in a cache could be hours old. This works it out again in the
 * browser, in the site's time zone, and again at every new minute: the
 * "Open now" line and which row is today.
 */

import { getElement, store } from '@wordpress/interactivity';

import { fill, siteNow, stateAt } from './schedule';

const P = 'uplifters-site-builder-blocks-opening-hours__';

function createInstance(root) {
	let schedule;

	try {
		schedule = JSON.parse(root.dataset.schedule || '');
	} catch {
		return;
	}

	if (!schedule || !Array.isArray(schedule.days) || 7 !== schedule.days.length) {
		return;
	}

	const state = root.querySelector(`.${P}state`);
	const next = root.querySelector(`.${P}next`);
	const rows = Array.from(root.querySelectorAll(`.${P}row`));

	function update() {
		const now = siteNow(schedule.zone, schedule.offset);
		const found = stateAt(schedule.days, now.day, now.minute);

		if (schedule.status && state && next) {
			let line = '';

			if (found.open) {
				line = fill(schedule.texts.until, schedule.labels[found.until][1]);
			} else if (0 === found.ahead) {
				line = fill(schedule.texts.opensToday, schedule.labels[found.opens][0]);
			} else if (1 === found.ahead) {
				line = fill(schedule.texts.opensTomorrow, schedule.labels[found.opens][0]);
			} else if (undefined !== found.opens) {
				line = fill(schedule.texts.opensDay, schedule.names[found.opens], schedule.labels[found.opens][0]);
			}

			root.classList.toggle('is-open', found.open);
			root.classList.toggle('is-closed', !found.open);
			state.textContent = found.open ? schedule.open : schedule.closed;
			next.textContent = line;
		}

		if (schedule.today) {
			rows.forEach((row) => {
				row.classList.toggle('is-today', String(row.dataset.days || '').split(',').map(Number).includes(now.day));
			});
		}
	}

	update();

	// At the turn of each minute, then every minute.
	window.setTimeout(() => {
		update();
		window.setInterval(update, 60000);
	}, 60000 - (Date.now() % 60000) + 50);

	document.addEventListener('visibilitychange', () => {
		if ('visible' === document.visibilityState) {
			update();
		}
	});
}

store('uplifters-site-builder-blocks/opening-hours', {
	callbacks: {
		start() {
			const { ref } = getElement();

			if (ref) {
				createInstance(ref);
			}
		},
	},
});
