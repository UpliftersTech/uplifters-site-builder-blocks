import apiFetch from '@wordpress/api-fetch';
import { useEffect, useRef, useState } from '@wordpress/element';
import { __, _n, sprintf } from '@wordpress/i18n';
import { addQueryArgs } from '@wordpress/url';
import { AnimatePresence, motion } from 'motion/react';

import { cn, confirmed, Dashicon, EASE, SectionHeading } from '../../dashboard-header';

/*
 * Site & Store Builder → Messages: what visitors sent with the Contact Form
 * block (FormMessages, form-messages.php, keeps them and answers the list
 * routes). New, Read and Spam, a search, each message opened in place (which
 * marks it read), Reply by email, Mark as new, Spam / Not spam, Delete, and
 * the CSV export. The tab's badge counts new messages and follows changes
 * made here (COUNTS_EVENT). Nothing here is in the settings form: inputs have
 * no name. Styled by form-messages.css.
 */

const ROUTE = '/uplifters-site-builder-blocks/v1/form-messages';
const COUNTS_EVENT = 'uplifters-site-builder-blocks-message-counts';

const tellCounts = (counts) => window.dispatchEvent(new window.CustomEvent(COUNTS_EVENT, { detail: counts }));

/**
 * How many new messages there are, on the Messages tab's pill.
 *
 * @param {Object} props
 * @param {number} props.initial New messages when the page opened.
 * @return {Element|null} Badge.
 */
export function NewMessagesBadge({ initial }) {
	const [count, setCount] = useState(Number(initial) || 0);

	useEffect(() => {
		const follow = (event) => setCount(Number(event.detail?.new) || 0);

		window.addEventListener(COUNTS_EVENT, follow);

		return () => window.removeEventListener(COUNTS_EVENT, follow);
	}, []);

	return count > 0 ? (
		<em
			className="uplifters-site-builder-blocks-pill-badge"
			aria-label={sprintf(
				/* translators: %d: number of new messages. */
				_n('%d new message', '%d new messages', count, 'uplifters-site-builder-blocks'),
				count
			)}
		>
			{count > 99 ? '99+' : count}
		</em>
	) : null;
}

/**
 * The Messages tab.
 *
 * @param {Object} props
 * @param {Object} props.info { counts, to, toFrom, exportUrl } from PHP.
 * @return {Element} Tab.
 */
export function FormMessagesPart({ info }) {
	const [status, setStatus] = useState('inbox');
	const [search, setSearch] = useState('');
	const [query, setQuery] = useState('');
	const [page, setPage] = useState(1);
	const [list, setList] = useState(null);
	const [counts, setCounts] = useState(info?.counts || { new: 0, read: 0, spam: 0 });
	const [open, setOpen] = useState(0);
	const [error, setError] = useState('');
	const request = useRef(0);

	// Wait for a pause in typing before searching.
	useEffect(() => {
		const timer = window.setTimeout(() => {
			setQuery(search.trim());
			setPage(1);
		}, 300);

		return () => window.clearTimeout(timer);
	}, [search]);

	useEffect(() => {
		const mine = ++request.current;

		setError('');
		apiFetch({ path: addQueryArgs(ROUTE, { status, search: query, page }) })
			.then((data) => {
				if (mine !== request.current) {
					return;
				}

				setList(data);
				setCounts(data.counts);
				tellCounts(data.counts);
			})
			.catch((caught) => mine === request.current && setError(caught?.message || __('The messages could not be loaded.', 'uplifters-site-builder-blocks')));
	}, [status, query, page]);

	const changed = (next) => {
		setCounts(next);
		tellCounts(next);
	};

	const setItem = (id, patch) => setList((current) => (current ? { ...current, items: current.items.map((item) => (item.id === id ? { ...item, ...patch } : item)) } : current));

	const dropItem = (id) => setList((current) => (current ? { ...current, items: current.items.filter((item) => item.id !== id), total: Math.max(0, current.total - 1) } : current));

	const mark = (item, next) =>
		apiFetch({ path: `${ROUTE}/${item.id}`, method: 'POST', data: { status: next } })
			.then((data) => {
				changed(data.counts);

				// A message moved out of the view it was in leaves the list.
				const stays = 'inbox' === status ? 'spam' !== next : next === status;

				if (stays) {
					setItem(item.id, { status: next });
				} else {
					dropItem(item.id);
					setOpen(0);
				}
			})
			.catch((caught) => setError(caught?.message || ''));

	const toggle = (item) => {
		setOpen(open === item.id ? 0 : item.id);

		if (open !== item.id && 'new' === item.status) {
			mark(item, 'read');
		}
	};

	const remove = (item) => {
		if (!confirmed(sprintf(
			/* translators: %s: sender's name. */
			__('Delete the message from %s? This cannot be undone.', 'uplifters-site-builder-blocks'),
			item.name
		))) {
			return;
		}

		apiFetch({ path: `${ROUTE}/${item.id}`, method: 'DELETE' })
			.then((data) => {
				changed(data.counts);
				dropItem(item.id);
				setOpen(0);
			})
			.catch((caught) => setError(caught?.message || ''));
	};

	const views = [
		{ id: 'inbox', label: __('Inbox', 'uplifters-site-builder-blocks'), count: counts.new + counts.read },
		{ id: 'new', label: __('New', 'uplifters-site-builder-blocks'), count: counts.new },
		{ id: 'read', label: __('Read', 'uplifters-site-builder-blocks'), count: counts.read },
		{ id: 'spam', label: __('Spam', 'uplifters-site-builder-blocks'), count: counts.spam },
	];
	const total = counts.new + counts.read + counts.spam;

	return (
		<div className="uplifters-site-builder-blocks-settings-section uplifters-site-builder-blocks-messages">
			<SectionHeading title={__('Messages', 'uplifters-site-builder-blocks')}>
				{info?.to
					? sprintf(
						/* translators: %s: email address. */
						__('What visitors sent with the Contact Form block. Each message is emailed to %s and kept here; WordPress\'s personal data export and erase tools include them.', 'uplifters-site-builder-blocks'),
						info.to
					)
					: __('What visitors sent with the Contact Form block, kept here.', 'uplifters-site-builder-blocks')}
				{'admin' === info?.toFrom ? ` ${__('Add a business email in Contact channels to have them sent there instead of the site\'s admin email.', 'uplifters-site-builder-blocks')}` : ''}
			</SectionHeading>

			<div className="uplifters-site-builder-blocks-messages-bar">
				<div className="uplifters-site-builder-blocks-messages-views" role="group" aria-label={__('Show', 'uplifters-site-builder-blocks')}>
					{views.map((view) => (
						<button
							key={view.id}
							type="button"
							className={cn('uplifters-site-builder-blocks-messages-view', status === view.id && 'is-active')}
							aria-pressed={status === view.id}
							onClick={() => {
								setStatus(view.id);
								setPage(1);
								setOpen(0);
							}}
						>
							{view.label}
							<span>{view.count}</span>
						</button>
					))}
				</div>
				<label className="uplifters-site-builder-blocks-messages-search">
					<Dashicon icon="search" />
					<span className="screen-reader-text">{__('Search messages', 'uplifters-site-builder-blocks')}</span>
					<input type="search" value={search} placeholder={__('Search messages', 'uplifters-site-builder-blocks')} onChange={(event) => setSearch(event.target.value)} />
				</label>
				{info?.exportUrl && total > counts.spam ? (
					<a className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" href={info.exportUrl}>
						<Dashicon icon="download" />
						{__('Export as CSV', 'uplifters-site-builder-blocks')}
					</a>
				) : null}
			</div>

			{error ? <p className="uplifters-site-builder-blocks-messages-error">{error}</p> : null}

			{!list ? (
				<p className="uplifters-site-builder-blocks-messages-empty">{__('Loading messages…', 'uplifters-site-builder-blocks')}</p>
			) : null}

			{list && !list.items.length ? (
				<div className="uplifters-site-builder-blocks-messages-empty">
					<Dashicon icon="email-alt" />
					<p>
						{query
							? __('No messages match your search.', 'uplifters-site-builder-blocks')
							: {
								inbox: __('No messages yet. Add the Contact Form block to a page, or build your site with Start here: its Contact page has one.', 'uplifters-site-builder-blocks'),
								new: __('No new messages.', 'uplifters-site-builder-blocks'),
								read: __('No read messages.', 'uplifters-site-builder-blocks'),
								spam: __('No spam. Messages with many links are kept here, unsent.', 'uplifters-site-builder-blocks'),
							}[status]}
					</p>
				</div>
			) : null}

			{list && list.items.length ? (
				<ul className="uplifters-site-builder-blocks-messages-list">
					{list.items.map((item) => {
						const opened = open === item.id;

						return (
							<li key={item.id} className={cn('uplifters-site-builder-blocks-message', `is-${item.status}`, opened && 'is-open')}>
								<button type="button" className="uplifters-site-builder-blocks-message-head" aria-expanded={opened} onClick={() => toggle(item)}>
									<span className="uplifters-site-builder-blocks-message-avatar" aria-hidden="true">{(item.name || '?').trim().charAt(0).toUpperCase()}</span>
									<span className="uplifters-site-builder-blocks-message-who">
										<strong>{item.name}</strong>
										<span>{item.email}</span>
									</span>
									<span className="uplifters-site-builder-blocks-message-snippet">{item.message}</span>
									<time title={item.date}>{item.ago}</time>
									{'new' === item.status ? <span className="screen-reader-text">{__('New', 'uplifters-site-builder-blocks')}</span> : null}
								</button>
								<AnimatePresence initial={false}>
									{opened ? (
										<motion.div
											key="body"
											className="uplifters-site-builder-blocks-message-body"
											initial={{ height: 0, opacity: 0 }}
											animate={{ height: 'auto', opacity: 1 }}
											exit={{ height: 0, opacity: 0 }}
											transition={{ duration: 0.25, ease: EASE }}
										>
											<div className="uplifters-site-builder-blocks-message-inner">
												<p className="uplifters-site-builder-blocks-message-text">{item.message}</p>
												<dl>
													{item.phone ? (
														<>
															<dt>{__('Phone', 'uplifters-site-builder-blocks')}</dt>
															<dd><a href={`tel:${item.phone.replace(/[^0-9+]/g, '')}`}>{item.phone}</a></dd>
														</>
													) : null}
													<dt>{__('Sent', 'uplifters-site-builder-blocks')}</dt>
													<dd>{item.date}</dd>
													{item.form ? (
														<>
															<dt>{__('Form', 'uplifters-site-builder-blocks')}</dt>
															<dd>{item.source ? <a href={item.source} target="_blank" rel="noopener noreferrer">{item.form}</a> : item.form}</dd>
														</>
													) : null}
													{item.consent ? (
														<>
															<dt>{__('Agreed to', 'uplifters-site-builder-blocks')}</dt>
															<dd>{item.consent}</dd>
														</>
													) : null}
												</dl>
												{'spam' !== item.status && !item.emailed ? (
													<p className="uplifters-site-builder-blocks-message-note">
														<Dashicon icon="warning" />
														{__('This message could not be emailed: your site could not send email. It is kept here all the same.', 'uplifters-site-builder-blocks')}
													</p>
												) : null}
												<div className="uplifters-site-builder-blocks-message-actions">
													<a
														className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-primary"
														href={`mailto:${item.email}?subject=${encodeURIComponent(sprintf(
															/* translators: %s: form name. */
															__('Re: %s', 'uplifters-site-builder-blocks'),
															item.form || __('your message', 'uplifters-site-builder-blocks')
														))}`}
													>
														<Dashicon icon="email-alt" />
														{__('Reply by email', 'uplifters-site-builder-blocks')}
													</a>
													{'read' === item.status ? (
														<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" onClick={() => mark(item, 'new')}>
															{__('Mark as new', 'uplifters-site-builder-blocks')}
														</button>
													) : null}
													{'spam' === item.status ? (
														<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" onClick={() => mark(item, 'read')}>
															{__('Not spam', 'uplifters-site-builder-blocks')}
														</button>
													) : (
														<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" onClick={() => mark(item, 'spam')}>
															{__('Spam', 'uplifters-site-builder-blocks')}
														</button>
													)}
													<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary is-danger" onClick={() => remove(item)}>
														<Dashicon icon="trash" />
														{__('Delete', 'uplifters-site-builder-blocks')}
													</button>
												</div>
											</div>
										</motion.div>
									) : null}
								</AnimatePresence>
							</li>
						);
					})}
				</ul>
			) : null}

			{list && list.pages > 1 ? (
				<nav className="uplifters-site-builder-blocks-messages-pages" aria-label={__('Pages of messages', 'uplifters-site-builder-blocks')}>
					<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>
						{__('Newer', 'uplifters-site-builder-blocks')}
					</button>
					<span>
						{sprintf(
							/* translators: 1: page number, 2: number of pages. */
							__('Page %1$d of %2$d', 'uplifters-site-builder-blocks'),
							page,
							list.pages
						)}
					</span>
					<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" disabled={page >= list.pages} onClick={() => setPage(page + 1)}>
						{__('Older', 'uplifters-site-builder-blocks')}
					</button>
				</nav>
			) : null}
		</div>
	);
}
