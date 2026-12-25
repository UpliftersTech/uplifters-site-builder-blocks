/**
 * The sale countdown module (S19's), shared by the Sale Countdown block and
 * the Featured Product's countdown.
 *
 * Every countdown on the page reads one clock, which a single timer moves
 * each second; the time left is worked out from the end (a UTC timestamp)
 * and that clock, so it stays right after the tab sleeps, and a page cached
 * earlier still shows the real time left.
 *
 * Registered once as the script module @uplifters-site-builder-blocks/countdown-clock
 * (FrontModules); blocks import it by that id, so the page has one timer,
 * however many countdowns it shows.
 */

export const UNITS = [
	['day', 86400],
	['hour', 3600],
	['minute', 60],
	['second', 1],
];

export const pad = (value) => String(value).padStart(2, '0');

/**
 * The time left as numbers per unit, hours and smaller two digits long.
 *
 * @param {number} left Seconds left.
 * @return {{days: string, hours: string, minutes: string, seconds: string}} The numbers.
 */
export const numbers = (left) => ({
	days: String(Math.floor(left / 86400)),
	hours: pad(Math.floor((left % 86400) / 3600)),
	minutes: pad(Math.floor((left % 3600) / 60)),
	seconds: pad(left % 60),
});

/**
 * The two largest units left, e.g. "2 days 4 hours".
 *
 * @param {number} left  Seconds left.
 * @param {Object} forms Unit => [singular, plural], each with %d.
 * @return {string} Text.
 */
export function words(left, forms) {
	let rest = left;
	const parts = UNITS.map(([unit, size]) => {
		const value = Math.floor(rest / size);

		rest -= value * size;

		return [unit, value];
	});
	const first = Math.max(0, Math.min(parts.findIndex(([, value]) => value > 0), 3));

	return parts
		.slice(first, first + 2)
		.map(([unit, value]) => {
			const pair = forms[unit] || ['%d', '%d'];

			return (value === 1 ? pair[0] : pair[1]).replace('%d', String(value));
		})
		.join(' ');
}

function createClock() {
	const listeners = new Set();
	let timer = 0;

	const tick = () => {
		const now = Date.now() / 1000;

		listeners.forEach((listener) => listener(now));
	};

	return {
		/**
		 * Run a listener now and every second after, with the time in
		 * seconds.
		 *
		 * @param {Function} listener Gets the current Unix time.
		 * @return {Function} Stops it.
		 */
		subscribe(listener) {
			listeners.add(listener);
			listener(Date.now() / 1000);

			if (!timer) {
				timer = window.setInterval(tick, 1000);
			}

			return () => listeners.delete(listener);
		},
	};
}

const clock = createClock();

/**
 * The page's one countdown clock.
 */
export const countdownClock = () => clock;
