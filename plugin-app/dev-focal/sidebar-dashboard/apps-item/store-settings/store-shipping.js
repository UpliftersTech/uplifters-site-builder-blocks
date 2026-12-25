import apiFetch from '@wordpress/api-fetch';
import { useEffect, useMemo, useState } from '@wordpress/element';
import { __, _n, sprintf } from '@wordpress/i18n';
import { AnimatePresence, motion } from 'motion/react';

import { cn, confirmed, Dashicon, EASE } from '../../dashboard-header';

/*
 * Store settings → Shipping: where the store ships and what it costs, over
 * WooCommerce's own shipping zones (its REST API, wc/v3).
 *
 * A zone is a place and the ways to ship there: a flat price, free shipping
 * (from a minimum if wanted) and pickup. Every change is saved to
 * WooCommerce as it is made, so nothing here is in the settings form: inputs
 * have no name, and Enter in one never saves the form. A way to ship another
 * plugin adds is listed with its switch and a link to its own settings.
 * Styled by store-settings.css.
 */

const ZONES = '/wc/v3/shipping/zones';

/** The ways to ship that are edited here. */
const METHODS = {
	flat_rate: {
		icon: 'money-alt',
		label: __('Flat price', 'uplifters-site-builder-blocks'),
		amount: __('Price', 'uplifters-site-builder-blocks'),
		setting: 'cost',
	},
	free_shipping: {
		icon: 'heart',
		label: __('Free shipping', 'uplifters-site-builder-blocks'),
		amount: __('For orders over', 'uplifters-site-builder-blocks'),
		setting: 'min_amount',
	},
	local_pickup: {
		icon: 'store',
		label: __('Pickup', 'uplifters-site-builder-blocks'),
		amount: __('Price', 'uplifters-site-builder-blocks'),
		setting: 'cost',
	},
};

const isEnter = (event) => {
	if ('Enter' === event.key) {
		event.preventDefault();
		event.target.blur();
	}
};

/**
 * One way to ship.
 *
 * @param {Object}   props
 * @param {Object}   props.method   Method from WooCommerce.
 * @param {string}   props.currency Currency sign.
 * @param {string}   props.moreUrl  WooCommerce's shipping screen.
 * @param {Function} props.onSave   Saves changes to it.
 * @param {Function} props.onRemove Takes it away.
 */
function MethodRow({ method, currency, moreUrl, onSave, onRemove }) {
	const known = METHODS[method.method_id];
	const stored = known ? String(method.settings?.[known.setting]?.value ?? '') : '';
	const [amount, setAmount] = useState(stored);
	const [title, setTitle] = useState(method.title);
	// A cost can be a formula, such as "10 + [qty] * 2"; those are WooCommerce's to edit.
	const formula = '' !== stored && !/^\d+([.,]\d+)?$/.test(stored.trim());

	useEffect(() => setAmount(stored), [stored]);
	useEffect(() => setTitle(method.title), [method.title]);

	const saveAmount = () => {
		const next = amount.trim();

		if (next === stored) { return; }

		if ('' !== next && !/^\d+([.,]\d+)?$/.test(next)) {
			setAmount(stored);
			return;
		}

		const settings = { [known.setting]: next };

		// Free shipping asks for a minimum only once it has one.
		if ('free_shipping' === method.method_id) {
			settings.requires = '' === next || 0 === Number(next.replace(',', '.')) ? '' : 'min_amount';
		}

		onSave({ settings });
	};

	return (
		<li className={cn('uplifters-site-builder-blocks-ship-method', !method.enabled && 'is-off')}>
			<span className="uplifters-site-builder-blocks-ship-method-icon" aria-hidden="true"><Dashicon icon={known?.icon || 'car'} /></span>
			<span className="uplifters-site-builder-blocks-ship-method-text">
				{known ? (
					<input
						type="text"
						value={title}
						aria-label={__('Name customers see', 'uplifters-site-builder-blocks')}
						onChange={(event) => setTitle(event.target.value)}
						onKeyDown={isEnter}
						onBlur={() => (title.trim() && title.trim() !== method.title ? onSave({ settings: { title: title.trim() } }) : setTitle(method.title))}
					/>
				) : <strong>{method.title}</strong>}
				<small>{known ? known.label : method.method_title}</small>
			</span>
			{known && !formula ? (
				<label className="uplifters-site-builder-blocks-ship-amount">
					<span>{known.amount}</span>
					<span className="uplifters-site-builder-blocks-ship-amount-box">
						<i>{currency}</i>
						<input
							type="text"
							inputMode="decimal"
							value={amount}
							placeholder={'free_shipping' === method.method_id ? __('any', 'uplifters-site-builder-blocks') : '0'}
							onChange={(event) => setAmount(event.target.value)}
							onKeyDown={isEnter}
							onBlur={saveAmount}
						/>
					</span>
				</label>
			) : (
				<a className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-ghost" href={moreUrl}>{__('Set up in WooCommerce', 'uplifters-site-builder-blocks')}</a>
			)}
			<label className="uplifters-site-builder-blocks-switch is-small">
				<input type="checkbox" checked={Boolean(method.enabled)} aria-label={method.title} onChange={(event) => onSave({ enabled: event.target.checked })} />
				<span className="uplifters-site-builder-blocks-slider" />
			</label>
			<button
				type="button"
				className="uplifters-site-builder-blocks-ship-remove"
				onClick={onRemove}
				aria-label={sprintf(
					/* translators: %s: a way to ship, e.g. "Flat price". */
					__('Remove %s', 'uplifters-site-builder-blocks'),
					method.title
				)}
			>
				<Dashicon icon="no-alt" />
			</button>
		</li>
	);
}

/**
 * Picks countries by typing: the ones picked as chips, the rest as a list.
 *
 * @param {Object}   props
 * @param {Array}    props.countries Every country: { code, name }.
 * @param {string[]} props.value     Codes picked.
 * @param {Function} props.onChange  Changes them.
 */
function CountryPicker({ countries, value, onChange }) {
	const [query, setQuery] = useState('');
	const found = useMemo(() => {
		const words = query.trim().toLowerCase();

		return words ? countries.filter((country) => !value.includes(country.code) && country.name.toLowerCase().includes(words)).slice(0, 6) : [];
	}, [query, countries, value]);

	const add = (code) => {
		onChange([...value, code]);
		setQuery('');
	};

	return (
		<div className="uplifters-site-builder-blocks-country-picker">
			<div className="uplifters-site-builder-blocks-country-picker-box">
				{value.map((code) => (
					<span key={code}>
						{countries.find((country) => country.code === code)?.name || code}
						<button type="button" aria-label={__('Remove', 'uplifters-site-builder-blocks')} onClick={() => onChange(value.filter((item) => item !== code))}><Dashicon icon="no-alt" /></button>
					</span>
				))}
				<input
					type="text"
					value={query}
					placeholder={value.length ? '' : __('Type a country…', 'uplifters-site-builder-blocks')}
					aria-label={__('Add a country', 'uplifters-site-builder-blocks')}
					onChange={(event) => setQuery(event.target.value)}
					onKeyDown={(event) => {
						if ('Enter' === event.key) {
							event.preventDefault();

							if (found[0]) { add(found[0].code); }
						}

						if ('Backspace' === event.key && !query) { onChange(value.slice(0, -1)); }
					}}
				/>
			</div>
			{found.length ? (
				<ul>
					{found.map((country) => <li key={country.code}><button type="button" onClick={() => add(country.code)}>{country.name}</button></li>)}
				</ul>
			) : null}
		</div>
	);
}

/**
 * @param {Object} props
 * @param {Object} props.shipping { currency, country, moreUrl }, from PHP (StoreOptions).
 */
export function StoreShipping({ shipping }) {
	const [zones, setZones] = useState(null);
	const [countries, setCountries] = useState([]);
	const [notice, setNotice] = useState(null);
	const [adding, setAdding] = useState(null);

	const fail = (error) => setNotice({ tone: 'error', text: error?.message || __('Something went wrong. Please try again.', 'uplifters-site-builder-blocks') });
	const saved = () => setNotice({ tone: 'ok', text: __('Saved', 'uplifters-site-builder-blocks'), at: Date.now() });

	useEffect(() => {
		if ('ok' !== notice?.tone) { return undefined; }

		const timer = window.setTimeout(() => setNotice(null), 1800);

		return () => window.clearTimeout(timer);
	}, [notice]);

	const readZone = async (zone) => {
		const [locations, methods] = await Promise.all([
			0 === zone.id ? [] : apiFetch({ path: `${ZONES}/${zone.id}/locations` }),
			apiFetch({ path: `${ZONES}/${zone.id}/methods` }),
		]);

		return { ...zone, locations, methods };
	};

	useEffect(() => {
		Promise.all([
			apiFetch({ path: ZONES }).then((list) => Promise.all(list.map(readZone))),
			apiFetch({ path: '/wc/v3/data/countries?_fields=code,name' }),
		]).then(([list, places]) => {
			// "Everywhere else" comes last, as WooCommerce reads it.
			setZones([...list.filter((zone) => 0 !== zone.id), ...list.filter((zone) => 0 === zone.id)]);
			setCountries(places.map((place) => ({ code: place.code, name: new window.DOMParser().parseFromString(place.name, 'text/html').body.textContent })));
		}).catch((error) => {
			setZones([]);
			fail(error);
		});
	}, []);

	const refresh = async (id) => {
		const zone = zones.find((item) => item.id === id);
		const next = await readZone(zone);

		setZones((list) => list.map((item) => (item.id === id ? next : item)));
	};

	const change = async (id, request) => {
		try {
			await apiFetch(request);
			await refresh(id);
			saved();
		} catch (error) {
			fail(error);
		}
	};

	const addMethod = (zone, methodId) => change(zone.id, { path: `${ZONES}/${zone.id}/methods`, method: 'POST', data: { method_id: methodId } });

	const addZone = async () => {
		const picked = adding.countries;
		const name = 1 === picked.length
			? countries.find((country) => country.code === picked[0])?.name || picked[0]
			: sprintf(
				/* translators: %d: number of countries. */
				_n('%d country', '%d countries', picked.length, 'uplifters-site-builder-blocks'),
				picked.length
			);

		setAdding({ ...adding, busy: true });

		try {
			const zone = await apiFetch({ path: ZONES, method: 'POST', data: { name } });

			await apiFetch({ path: `${ZONES}/${zone.id}/locations`, method: 'PUT', data: picked.map((code) => ({ code, type: 'country' })) });
			await apiFetch({ path: `${ZONES}/${zone.id}/methods`, method: 'POST', data: { method_id: 'flat_rate' } });

			const next = await readZone(zone);

			setZones((list) => [...list.filter((item) => 0 !== item.id), next, ...list.filter((item) => 0 === item.id)]);
			setAdding(null);
			saved();
		} catch (error) {
			setAdding({ ...adding, busy: false });
			fail(error);
		}
	};

	const removeZone = async (zone) => {
		if (!confirmed(sprintf(
			/* translators: %s: a place the store ships to. */
			__('Stop shipping to %s? Its prices are removed from WooCommerce.', 'uplifters-site-builder-blocks'),
			zone.name
		))) {
			return;
		}

		try {
			await apiFetch({ path: `${ZONES}/${zone.id}?force=true`, method: 'DELETE' });
			setZones((list) => list.filter((item) => item.id !== zone.id));
			saved();
		} catch (error) {
			fail(error);
		}
	};

	const removeMethod = (zone, method) => {
		if (confirmed(sprintf(
			/* translators: 1: a way to ship, e.g. "Flat price"; 2: a place. */
			__('Remove %1$s from %2$s?', 'uplifters-site-builder-blocks'),
			method.title,
			0 === zone.id ? __('everywhere else', 'uplifters-site-builder-blocks') : zone.name
		))) {
			change(zone.id, { path: `${ZONES}/${zone.id}/methods/${method.instance_id}?force=true`, method: 'DELETE' });
		}
	};

	const places = (zone) => zone.locations.map((location) => ('country' === location.type ? countries.find((country) => country.code === location.code)?.name || location.code : location.code.split(':').pop())).join(', ');

	if (null === zones) {
		return <p className="uplifters-site-builder-blocks-ship-loading" aria-busy="true"><i /><i /><i /><span className="screen-reader-text">{__('Loading…', 'uplifters-site-builder-blocks')}</span></p>;
	}

	return (
		<div className="uplifters-site-builder-blocks-ship">
			<div className="uplifters-site-builder-blocks-ship-bar">
				<p>{__('Where you ship and what it costs. Saved as you change it.', 'uplifters-site-builder-blocks')}</p>
				<AnimatePresence>
					{notice ? (
						<motion.span key={notice.at || notice.text} className={cn('uplifters-site-builder-blocks-ship-notice', `is-${notice.tone}`)} role="status" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
							<Dashicon icon={'ok' === notice.tone ? 'yes' : 'warning'} />
							{notice.text}
						</motion.span>
					) : null}
				</AnimatePresence>
			</div>

			<AnimatePresence initial={false}>
				{zones.map((zone) => {
					const left = Object.keys(METHODS).filter((id) => !zone.methods.some((method) => method.method_id === id));

					return (
						<motion.section
							key={zone.id}
							layout
							className={cn('uplifters-site-builder-blocks-ship-zone', 0 === zone.id && 'is-rest')}
							initial={{ opacity: 0, y: 12 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, scale: 0.98 }}
							transition={{ duration: 0.3, ease: EASE }}
						>
							<header>
								<span aria-hidden="true"><Dashicon icon={0 === zone.id ? 'admin-site-alt3' : 'location-alt'} /></span>
								<div>
									<h4>{0 === zone.id ? __('Everywhere else', 'uplifters-site-builder-blocks') : zone.name}</h4>
									{0 === zone.id ? <small>{zone.methods.length ? __('Every place not listed above', 'uplifters-site-builder-blocks') : __('You do not ship here. Add a way to, if you want to.', 'uplifters-site-builder-blocks')}</small> : null}
									{0 !== zone.id && places(zone) !== zone.name ? <small>{places(zone)}</small> : null}
								</div>
								{0 === zone.id ? null : (
									<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-ghost" onClick={() => removeZone(zone)}>{__('Remove', 'uplifters-site-builder-blocks')}</button>
								)}
							</header>

							{zone.methods.length ? (
								<ul>
									{zone.methods.map((method) => (
										<MethodRow
											key={method.instance_id}
											method={method}
											currency={shipping.currency}
											moreUrl={`${shipping.moreUrl}&zone_id=${zone.id}`}
											onSave={(data) => change(zone.id, { path: `${ZONES}/${zone.id}/methods/${method.instance_id}`, method: 'PUT', data })}
											onRemove={() => removeMethod(zone, method)}
										/>
									))}
								</ul>
							) : null}

							{left.length ? (
								<div className="uplifters-site-builder-blocks-ship-add">
									{left.map((id) => (
										<button key={id} type="button" onClick={() => addMethod(zone, id)}>
											<Dashicon icon="plus-alt2" />
											{METHODS[id].label}
										</button>
									))}
								</div>
							) : null}
						</motion.section>
					);
				})}
			</AnimatePresence>

			{adding ? (
				<div className="uplifters-site-builder-blocks-ship-new">
					<strong>{__('Where do you ship?', 'uplifters-site-builder-blocks')}</strong>
					<CountryPicker countries={countries} value={adding.countries} onChange={(next) => setAdding({ ...adding, countries: next })} />
					<div>
						<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-primary" onClick={addZone} disabled={!adding.countries.length || adding.busy}>
							{adding.busy ? __('Adding…', 'uplifters-site-builder-blocks') : __('Add', 'uplifters-site-builder-blocks')}
						</button>
						<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" onClick={() => setAdding(null)}>{__('Cancel', 'uplifters-site-builder-blocks')}</button>
					</div>
				</div>
			) : (
				<div className="uplifters-site-builder-blocks-ship-foot">
					<button
						type="button"
						className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-primary"
						onClick={() => {
							const taken = zones.some((zone) => zone.locations.some((location) => location.code === shipping.country));

							setAdding({ countries: taken ? [] : [shipping.country], busy: false });
						}}
					>
						<Dashicon icon="plus-alt2" />
						{__('Ship somewhere new', 'uplifters-site-builder-blocks')}
					</button>
					<a className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-ghost" href={shipping.moreUrl}>{__('More in WooCommerce', 'uplifters-site-builder-blocks')}</a>
				</div>
			)}
		</div>
	);
}
