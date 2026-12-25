import apiFetch from '@wordpress/api-fetch';
import { useEffect, useRef, useState } from '@wordpress/element';
import { __, _n, sprintf } from '@wordpress/i18n';

import { cn, confirmed, Dashicon } from '../../dashboard-header';

/*
 * "Set up my store"'s previews and its last step (StoreSetupLooks in PHP):
 *
 * - LivePreview: a page of the site that shows a header, footer, home layout
 *   or information page as the store would get it, in a color style, drawn
 *   at desktop width and scaled down to its card. It stays out of reach of
 *   the keyboard and the pointer; the card around it is what is chosen.
 * - LaunchPanel: what to check before the store opens to everyone, and the
 *   button that opens it (WooCommerce's "Coming soon" off).
 *
 * Styled by store-setup.css.
 */

const ROUTE = '/uplifters-site-builder-blocks/v1/store-setup';
const PAGE_WIDTH = 1280;

/**
 * A preview's address in the chosen color style, and a home layout's in the
 * words of what the store sells.
 *
 * @param {string} url             Preview address from PHP.
 * @param {Object} choices         The choices.
 * @param {string} choices.palette Color style id.
 * @param {string} choices.kind    What the store sells.
 * @return {string} Address.
 */
export function withLook(url, { palette, kind } = {}) {
	if (!url) {
		return '';
	}

	const next = new URL(url, window.location.href);
	next.searchParams.set('palette', palette || 'midnight');
	next.searchParams.set('kind', kind || 'home');

	return next.toString();
}

/**
 * @param {Object} props
 * @param {string} props.url   Preview address.
 * @param {string} props.title What it shows, for the frame's title.
 * @param {number} props.page  How much of the page to show, in desktop pixels.
 */
export function LivePreview({ url, title, page = 900 }) {
	const ref = useRef(null);
	const [scale, setScale] = useState(0.22);
	const [loaded, setLoaded] = useState(false);

	useEffect(() => {
		const box = ref.current;

		if (!box || 'function' !== typeof window.ResizeObserver) {
			return undefined;
		}

		const observer = new window.ResizeObserver(([entry]) => entry.contentRect.width && setScale(entry.contentRect.width / PAGE_WIDTH));
		observer.observe(box);

		return () => observer.disconnect();
	}, []);

	useEffect(() => setLoaded(false), [url]);

	return (
		<span ref={ref} className={cn('uplifters-site-builder-blocks-store-setup-live', loaded && 'is-loaded')} style={{ height: Math.round(page * scale) }} aria-hidden="true" inert="">
			<iframe src={url} title={title} loading="lazy" tabIndex={-1} scrolling="no" onLoad={() => setLoaded(true)} style={{ width: PAGE_WIDTH, height: page, transform: `scale(${scale})` }} />
		</span>
	);
}

/**
 * Opens the store to everyone.
 *
 * @return {Promise<boolean>} Whether it is open.
 */
export async function launchStore() {
	const result = await apiFetch({ path: `${ROUTE}/launch`, method: 'POST' });

	return Boolean(result?.launched);
}

/**
 * The step after building: what to check, then Launch.
 *
 * @param {Object} props
 * @param {Object} props.readiness { comingSoon, products, payments, shipping, demo }.
 * @param {Object} props.urls      Plan addresses: products, payments, shipping, home.
 */
export function LaunchPanel({ readiness, urls }) {
	const [state, setState] = useState(readiness.comingSoon ? 'ready' : 'live');
	const [error, setError] = useState('');

	const checks = [
		{
			ok: readiness.products > 0,
			text: readiness.products > 0
				? sprintf(
					/* translators: %d: number of products. */
					_n('%d product of your own', '%d products of your own', readiness.products, 'uplifters-site-builder-blocks'),
					readiness.products
				)
				: __('No products of your own yet', 'uplifters-site-builder-blocks'),
			fix: urls.products,
			fixLabel: __('Add products', 'uplifters-site-builder-blocks'),
		},
		{
			ok: readiness.payments > 0,
			text: readiness.payments > 0 ? __('A way to pay is switched on', 'uplifters-site-builder-blocks') : __('No way to pay is switched on yet', 'uplifters-site-builder-blocks'),
			fix: urls.payments,
			fixLabel: __('Set up payments', 'uplifters-site-builder-blocks'),
		},
		{
			ok: readiness.shipping > 0,
			text: readiness.shipping > 0 ? __('Shipping is set up', 'uplifters-site-builder-blocks') : __('No shipping zone has a method yet', 'uplifters-site-builder-blocks'),
			fix: urls.shipping,
			fixLabel: __('Set up shipping', 'uplifters-site-builder-blocks'),
		},
		{
			ok: 0 === readiness.demo,
			text: 0 === readiness.demo ? __('No demo products left', 'uplifters-site-builder-blocks') : __('The demo products are still in the shop', 'uplifters-site-builder-blocks'),
			fix: '',
			fixLabel: __('Remove them from the Store Setup card', 'uplifters-site-builder-blocks'),
		},
	];

	const launch = async () => {
		if (readiness.payments < 1 && !confirmed(__('No way to pay is switched on, so shoppers can\'t buy yet. Open the store anyway?', 'uplifters-site-builder-blocks'))) {
			return;
		}

		setState('busy');
		setError('');

		try {
			setState((await launchStore()) ? 'live' : 'ready');
		} catch (caught) {
			setError(caught?.message || __('The store could not be opened. Please try again.', 'uplifters-site-builder-blocks'));
			setState('ready');
		}
	};

	if ('live' === state) {
		return (
			<div className="uplifters-site-builder-blocks-store-setup-launch is-live" role="status">
				<Dashicon icon="megaphone" />
				<div>
					<strong>{__('Your store is open to everyone.', 'uplifters-site-builder-blocks')}</strong>
					<p>{__('Anyone can visit and buy now. WooCommerce → Settings → Site visibility puts it back in "Coming soon".', 'uplifters-site-builder-blocks')}</p>
				</div>
			</div>
		);
	}

	return (
		<div className="uplifters-site-builder-blocks-store-setup-launch">
			<div className="uplifters-site-builder-blocks-store-setup-launch-head">
				<Dashicon icon="hidden" />
				<div>
					<strong>{__('Only you see the store for now.', 'uplifters-site-builder-blocks')}</strong>
					<p>{__('It is in "Coming soon" mode. Check these, then open it to everyone.', 'uplifters-site-builder-blocks')}</p>
				</div>
			</div>
			<ul className="uplifters-site-builder-blocks-store-setup-checks">
				{checks.map((check) => (
					<li key={check.text} className={check.ok ? 'is-ok' : 'is-todo'}>
						<Dashicon icon={check.ok ? 'yes-alt' : 'warning'} />
						<span>{check.text}</span>
						{!check.ok && check.fix ? <a href={check.fix}>{check.fixLabel}</a> : null}
						{!check.ok && !check.fix ? <em>{check.fixLabel}</em> : null}
					</li>
				))}
			</ul>
			{error ? <p className="uplifters-site-builder-blocks-store-setup-error" role="alert">{error}</p> : null}
			<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-store-setup-primary" onClick={launch} disabled={'busy' === state}>
				<Dashicon icon="megaphone" />
				{'busy' === state ? __('Opening…', 'uplifters-site-builder-blocks') : __('Launch my store', 'uplifters-site-builder-blocks')}
			</button>
		</div>
	);
}
