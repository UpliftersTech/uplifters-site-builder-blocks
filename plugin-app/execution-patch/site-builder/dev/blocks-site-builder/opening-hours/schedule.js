/**
 * The Opening Hours block's arithmetic, for the editor and view.js alike
 * (render.php does the same in PHP). Days are numbered from Monday, 0, to
 * Sunday, 6, and times are minutes after midnight. A day whose closing time
 * is not after its opening time runs past midnight; one that opens and
 * closes at the same time is open all day.
 */

/**
 * A day's open span, or null on a closed day.
 *
 * @param {Array<Array>} days  [open, close, closed] for each day.
 * @param {number}       index Day.
 * @return {?number[]} [open, close], close past 1440 when it runs over midnight.
 */
function span(days, index) {
	const [open, close, closed] = days[index];

	if (closed) {
		return null;
	}

	return [open, close <= open ? close + 1440 : close];
}

/**
 * Whether the place is open at a moment, and until when or when it opens.
 *
 * @param {Array<Array>} days   [open, close, closed] for each day.
 * @param {number}       today  Day.
 * @param {number}       minute Minutes after midnight.
 * @return {{open: boolean, until?: number, opens?: number, ahead?: number}} until: the day whose closing time it is; opens: the day it opens next, ahead days from today.
 */
export function stateAt(days, today, minute) {
	const day = span(days, today);

	if (day && minute >= day[0] && minute < day[1]) {
		return { open: true, until: today };
	}

	const before = (today + 6) % 7;
	const yesterday = span(days, before);

	if (yesterday && yesterday[1] > 1440 && minute < yesterday[1] - 1440) {
		return { open: true, until: before };
	}

	if (day && minute < day[0]) {
		return { open: false, opens: today, ahead: 0 };
	}

	for (let ahead = 1; ahead <= 7; ahead++) {
		const index = (today + ahead) % 7;

		if (span(days, index)) {
			return { open: false, opens: index, ahead };
		}
	}

	return { open: false };
}

const WEEKDAYS = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };

/**
 * The day and minute it is now where the site is: in a named time zone, or
 * at an offset from UTC.
 *
 * @param {string} zone   An IANA time zone, or ''.
 * @param {number} offset Minutes from UTC, used when zone is ''.
 * @return {{day: number, minute: number}} Now.
 */
export function siteNow(zone, offset) {
	if (zone) {
		try {
			const parts = {};

			new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
				.formatToParts(new Date())
				.forEach((part) => {
					parts[part.type] = part.value;
				});

			if (parts.weekday in WEEKDAYS) {
				return { day: WEEKDAYS[parts.weekday], minute: (Number(parts.hour) % 24) * 60 + Number(parts.minute) };
			}
		} catch {
			// An unknown zone: the offset stands in.
		}
	}

	const shifted = new Date(Date.now() + (Number(offset) || 0) * 60000);

	return { day: (shifted.getUTCDay() + 6) % 7, minute: shifted.getUTCHours() * 60 + shifted.getUTCMinutes() };
}

/**
 * Fills %s, or %1$s and %2$s, in a translated line.
 *
 * @param {string}   text   The line.
 * @param {string[]} values Values, in order.
 * @return {string} The line filled in.
 */
export function fill(text, ...values) {
	let next = 0;

	return String(text).replace(/%(\d)\$s|%s/g, (match, position) => String(values[position ? Number(position) - 1 : next++] ?? ''));
}
