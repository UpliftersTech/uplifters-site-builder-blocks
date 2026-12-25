import { useEffect, useState } from '@wordpress/element';

/*
 * The live looks of the Templates app, made to show at once.
 *
 * A look is a whole page of HTML. Asking the site for one per card means
 * starting WordPress once per card, so:
 *
 *   Together   Sections, headers, footers and sidebars are asked for several
 *              at a time (TemplatesApp::render_looks()). A template's look is
 *              a real page of the site, so it is asked for alone.
 *   Kept       Every look is kept in this browser (IndexedDB) with the stamp
 *              of the site it was drawn from (SiteCache::version()). It
 *              shows at once the next time; with an older stamp it shows at
 *              once too, and is drawn again behind it.
 *   Ahead      While nothing else is asked for, the looks of the other tabs
 *              are drawn ahead, one request at a time.
 *
 * Nothing is kept on the server. Where the browser keeps nothing (a private
 * window), looks last as long as the page.
 */

const DATABASE = 'uplifters-site-builder-blocks';
const STORE = 'looks';

/** Requests at a time for looks on screen. */
const LANES = 4;

/** How long a look that nothing asks for is kept. */
const KEEP_FOR = 14 * 24 * 60 * 60 * 1000;

let config = null;
let stamp = '';
let database = null;

const memory = new Map(); // key => { stamp, html }
const listeners = new Map(); // key => Set of functions
const urgent = []; // Looks asked for by cards on screen, in order.
const ahead = []; // Looks to draw ahead.
const asked = new Set();

let running = 0;
let timer = 0;

/** Opens the database, once; null where the browser keeps nothing. */
function open() {
	if (!database) {
		database = new Promise((resolve) => {
			try {
				const request = window.indexedDB.open(DATABASE, 1);

				request.onupgradeneeded = () => request.result.createObjectStore(STORE);
				request.onsuccess = () => resolve(request.result);
				request.onerror = () => resolve(null);
				request.onblocked = () => resolve(null);
			} catch {
				resolve(null);
			}
		});
	}

	return database;
}

/**
 * The name a look is kept by: its own site's and person's only.
 *
 * @param {string} key The look's name.
 * @return {string} Name.
 */
const nameOf = (key) => `${config.site} ${config.user} ${key}`;

async function keep(key, entry) {
	const db = await open();

	if (!db) { return; }

	try {
		db.transaction(STORE, 'readwrite').objectStore(STORE).put({ ...entry, at: Date.now() }, nameOf(key));
	} catch {
		// A full disk: the look shows, and is drawn again next time.
	}
}

async function kept(key) {
	const db = await open();

	if (!db) { return null; }

	return new Promise((resolve) => {
		try {
			const request = db.transaction(STORE).objectStore(STORE).get(nameOf(key));

			request.onsuccess = () => resolve(request.result || null);
			request.onerror = () => resolve(null);
		} catch {
			resolve(null);
		}
	});
}

/** Lets go of looks nothing asked for in a long time. */
async function sweep() {
	const db = await open();

	if (!db) { return; }

	try {
		const request = db.transaction(STORE, 'readwrite').objectStore(STORE).openCursor();

		request.onsuccess = () => {
			const cursor = request.result;

			if (!cursor) { return; }
			if (KEEP_FOR < Date.now() - (cursor.value?.at || 0)) { cursor.delete(); }

			cursor.continue();
		};
	} catch {
		// Nothing to let go of.
	}
}

/**
 * Keeps a look and shows it wherever it is on screen.
 *
 * @param {string}  key   The look's name.
 * @param {Object}  entry { stamp, html }.
 * @param {boolean} save  Whether to keep it in the browser too.
 */
function store(key, entry, save = true) {
	memory.set(key, entry);
	(listeners.get(key) || []).forEach((listener) => listener(entry.html));

	if (save) { keep(key, entry); }
}

/** A look is a picture: its blocks' scripts run, but ask the site for nothing. */
const QUIET = '<script>window.fetch=()=>new Promise(()=>{});XMLHttpRequest.prototype.send=()=>{};navigator.sendBeacon=()=>true;</script>';

/**
 * The whole page of a section or part, from what a request of several gave.
 *
 * @param {Object} shared The head, foot and classes the request gave.
 * @param {string} html   The section's or part's own HTML.
 * @return {string} Page.
 */
const pageOf = (shared, html) => `<!DOCTYPE html><html ${shared.html}><head>${QUIET}${shared.head}</head><body class="${shared.body}"><div class="wp-site-blocks">${html}</div>${shared.foot}</body></html>`;

/**
 * A look of its own: a real page of the site.
 *
 * @param {Object} look { key, src }.
 * @return {Promise<Object>} key => page.
 */
async function drawPage(look) {
	const response = await window.fetch(look.src, { credentials: 'same-origin' });

	// The 404 template's own look says 404.
	if (500 <= response.status) { throw new Error(response.status); }

	return { [look.key]: (await response.text()).replace(/<head[^>]*>/i, (head) => head + QUIET) };
}

async function drawTogether(looks) {
	const url = looks.reduce((address, look) => `${address}&${encodeURIComponent(config.arg)}=${encodeURIComponent(look.key)}`, config.url);
	const response = await window.fetch(url, { credentials: 'same-origin' });

	if (!response.ok) { throw new Error(response.status); }

	const shared = await response.json();

	return Object.fromEntries(looks.map((look) => [look.key, pageOf(shared, shared.looks?.[look.key] || '')]));
}

/** The next request: one template, or several sections and parts. */
function next() {
	const queue = urgent.length ? urgent : ahead;
	const first = queue.shift();

	if (!first || first.src) { return first ? [first] : []; }

	const batch = [first];

	for (let index = 0; index < queue.length && batch.length < Math.min(config.most, urgent === queue ? 6 : config.most);) {
		if (queue[index].src) {
			index += 1;
		} else {
			batch.push(...queue.splice(index, 1));
		}
	}

	return batch;
}

function run() {
	timer = 0;

	// What is drawn ahead goes one request at a time, with the tab in view.
	while (urgent.length ? running < LANES : ahead.length && !running && 'visible' === document.visibilityState) {
		const batch = next();
		const now = stamp;

		running += 1;

		(batch[0].src ? drawPage(batch[0]) : drawTogether(batch))
			.then((pages) => Object.entries(pages).forEach(([key, html]) => store(key, { stamp: now, html })))
			// Failed: a look kept from before stays; a card without one shows its loading dots.
			.catch(() => {})
			.then(() => {
				batch.forEach((look) => asked.delete(look.key));
				running -= 1;
				run();
			});
	}
}

/** Runs the queue once everything on screen has asked. */
function soon() {
	if (!timer) { timer = window.setTimeout(run, 60); }
}

/**
 * Asks for a look, unless it is kept with today's stamp.
 *
 * @param {Object} look  { key, src }.
 * @param {Array}  queue urgent or ahead.
 */
async function ask(look, queue) {
	if (asked.has(look.key)) {
		// Being drawn ahead, and now on screen: its turn is now.
		const waiting = ahead.findIndex((item) => item.key === look.key);

		if (queue === urgent && -1 < waiting) { urgent.push(...ahead.splice(waiting, 1)); }

		soon();
		return;
	}

	asked.add(look.key);

	let entry = memory.get(look.key);

	if (!entry) {
		entry = await kept(look.key);

		if (entry?.html) { store(look.key, entry, false); }
	}

	if (entry?.html && entry.stamp === stamp) {
		asked.delete(look.key);
		return;
	}

	queue.push(look);
	soon();
}

/**
 * Starts the looks, once.
 *
 * @param {Object} settings { version, user, arg, preview, most, url } from PHP, and site.
 */
export function startLooks(settings) {
	if (config || !settings?.url) { return; }

	config = settings;
	stamp = settings.version;
	sweep();
	document.addEventListener('visibilitychange', soon);
}

/**
 * The address of one section's or part's look alone, for Preview.
 *
 * @param {string} key The look's name.
 * @return {string} Address.
 */
export function lookAddress(key) {
	return config ? `${config.url}&${config.preview}=${encodeURIComponent(key)}` : '';
}

/**
 * Something kept like a look: the list of every pattern.
 *
 * @param {string}   key  Its name.
 * @param {Function} load Asks for it; a promise.
 * @return {Promise} What was asked for.
 */
export async function keptUntilChanged(key, load) {
	const now = stamp;
	const entry = memory.get(key) || (config ? await kept(key) : null);

	if (entry?.value && entry.stamp === now) { return entry.value; }

	const value = await load();

	if (config) {
		memory.set(key, { stamp: now, value });
		keep(key, { stamp: now, value });
	}

	return value;
}

/**
 * The site's design was changed on this screen: every look is drawn again
 * when it is next on screen.
 */
export function changedLooks() {
	stamp = `${config?.version} ${Date.now()}`;
	listeners.forEach((set) => set.forEach((listener) => listener(null)));
}

/**
 * Draws looks ahead, in order, while nothing else is asked for.
 *
 * @param {Array<{key: string, src: string}>} looks Looks; src for a page of its own.
 */
export function drawAhead(looks) {
	if (!config) { return; }

	looks.filter((look) => look.key).forEach((look) => ask(look, ahead));
}

/**
 * Does something once no look on screen is waited for.
 *
 * @param {Function} task What to do.
 */
export function whenQuiet(task) {
	if (urgent.length || running || timer) {
		window.setTimeout(() => whenQuiet(task), 500);
	} else {
		task();
	}
}

/**
 * A look's page, '' until there is one.
 *
 * @param {string}  key    The look's name: kind:name.
 * @param {string}  src    The address of a look that is a page of its own.
 * @param {boolean} wanted Whether it is on screen, or nearly.
 * @return {string} HTML.
 */
export function useLook(key, src, wanted) {
	const [html, setHtml] = useState(() => memory.get(key)?.html || '');
	const [round, setRound] = useState(0);

	useEffect(() => {
		const listener = (page) => (null === page ? setRound((value) => value + 1) : setHtml(page));

		if (!listeners.has(key)) { listeners.set(key, new Set()); }

		listeners.get(key).add(listener);

		return () => listeners.get(key).delete(listener);
	}, [key]);

	useEffect(() => {
		if (wanted && config) { ask({ key, src }, urgent); }
	}, [key, src, wanted, round]);

	return html;
}
