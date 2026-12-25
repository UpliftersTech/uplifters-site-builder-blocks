import apiFetch from '@wordpress/api-fetch';
import { createPortal, useCallback, useEffect, useMemo, useRef, useState } from '@wordpress/element';
import { __, _n, sprintf } from '@wordpress/i18n';
import { motion } from 'motion/react';

import { cn, confirmed, Dashicon, EASE, SectionHeading, tell, useInView } from '../../dashboard-header';
import { useStoreSwitch } from '../store-switch';
import { changedLooks, drawAhead, keptUntilChanged, lookAddress } from './looks';
import { ScaledFrame } from './scaled-frame';
import { CopyBar, ResetAll, useYourCopy } from './your-copy';

/*
 * Templates → Sections: the plugin's section and page designs, the site's
 * and the store's, and the person's own patterns, as a gallery
 * (TemplatesSections, templates-sections.php, sends them when the gallery is
 * first seen; they are kept until the site changes).
 *
 * Add to… puts a design in a new draft page, or opens a page or template
 * with it added at the top or the bottom (section-add-entry.js), so nothing
 * changes until Save. Edit makes the person's own version of a design, which
 * takes its place here and in the editor; the card then says so, with the
 * way back to the original (your-copy.js). Preview shows it alone. Each
 * opens in a new tab, so the gallery stays where it was. Reset all to
 * original shows the original of every design the person has a version of,
 * each version kept in the trash for its card to bring back. The store's
 * designs show only while the online store is on in the form.
 * Styled by templates-app.css.
 */

const ROUTE = '/uplifters-site-builder-blocks/v1/templates';

/** The editor's query arguments (TemplatesSections::ADD_ARG and the rest). */
const ARGS = {
	add: 'uplifters-site-builder-blocks-add',
	where: 'uplifters-site-builder-blocks-where',
	at: 'uplifters-site-builder-blocks-at',
};

let patternsAsked = null;
let targetsAsked = null;

/** Every design, asked for once. */
function loadPatterns() {
	if (!patternsAsked) {
		patternsAsked = keptUntilChanged('patterns', () => apiFetch({ path: `${ROUTE}/patterns` })).then((list) => (Array.isArray(list) ? list : []));
		patternsAsked.catch(() => {
			patternsAsked = null;
		});
	}

	return patternsAsked;
}

/** Every template a design can be added to, asked for once. */
function loadTargets() {
	if (!targetsAsked) {
		targetsAsked = apiFetch({ path: `${ROUTE}/targets` }).then((list) => (Array.isArray(list) ? list : []));
		targetsAsked.catch(() => {
			targetsAsked = null;
		});
	}

	return targetsAsked;
}

/** Draws the designs ahead, in the order they are listed. */
export function drawSectionsAhead() {
	loadPatterns()
		.then((list) => drawAhead(list.map((pattern) => ({ key: pattern.look }))))
		.catch(() => {});
}

/**
 * Opens an editor with a design to add (section-add-entry.js).
 *
 * @param {string} url   The editor's address.
 * @param {string} name  The design.
 * @param {string} where top or bottom.
 */
function openWith(url, name, where) {
	const address = new URL(url, window.location.href);

	address.searchParams.set(ARGS.add, name);
	address.searchParams.set(ARGS.where, where);
	address.searchParams.set(ARGS.at, String(Date.now()));
	window.open(address.toString(), '_blank', 'noopener');
}

/**
 * A new tab, opened on the click itself so the browser lets it open, and
 * sent on once the address is known (after a request). close() takes it
 * away again when there is nowhere to go.
 */
function openTab() {
	const tab = window.open('', '_blank');

	if (tab) {
		tab.opener = null;
		tab.document.title = __('Opening…', 'uplifters-site-builder-blocks');
	}

	return {
		go(url) {
			if (tab && !tab.closed) {
				tab.location.href = url;
			} else {
				window.open(url, '_blank', 'noopener');
			}
		},
		close() {
			tab?.close();
		},
	};
}

/** A page's state, when it is not published. */
const STATUSES = {
	draft: __('Draft', 'uplifters-site-builder-blocks'),
	pending: __('Pending', 'uplifters-site-builder-blocks'),
	private: __('Private', 'uplifters-site-builder-blocks'),
	future: __('Scheduled', 'uplifters-site-builder-blocks'),
};

const Loading = () => (
	<p className="uplifters-site-builder-blocks-ship-loading" aria-busy="true">
		<i />
		<i />
		<i />
		<span className="screen-reader-text">{__('Loading…', 'uplifters-site-builder-blocks')}</span>
	</p>
);

/**
 * Add to…: a new page, a page the site has, or a template.
 *
 * @param {Object}   props
 * @param {Object}   props.pattern The design.
 * @param {Function} props.onClose Closes it.
 */
function AddTo({ pattern, onClose }) {
	const [step, setStep] = useState('choose');
	const [where, setWhere] = useState('bottom');
	const [busy, setBusy] = useState(false);
	const [query, setQuery] = useState('');
	const [pages, setPages] = useState(null);
	const [targets, setTargets] = useState(null);
	const [failed, setFailed] = useState(false);
	const dialog = useRef(null);
	const asked = useRef(0);

	// Esc closes it, and the page behind keeps still.
	useEffect(() => {
		const previous = document.body.style.overflow;
		const onKey = (event) => {
			if ('Escape' === event.key) {
				onClose();
			}
		};

		document.body.style.overflow = 'hidden';
		document.addEventListener('keydown', onKey);

		return () => {
			document.body.style.overflow = previous;
			document.removeEventListener('keydown', onKey);
		};
	}, [onClose]);

	useEffect(() => {
		setFailed(false);
		(dialog.current?.querySelector('input') || dialog.current)?.focus();
	}, [step]);

	// The site's pages, the latest changed first, or those matching the search.
	useEffect(() => {
		if ('page' !== step) {
			return undefined;
		}

		const words = query.trim();
		const timer = window.setTimeout(() => {
			const ask = ++asked.current;
			const args = new URLSearchParams({
				per_page: '30',
				context: 'edit',
				status: 'publish,future,draft,pending,private',
				_fields: 'id,title,status',
				...(words ? { search: words } : { orderby: 'modified' }),
			});

			apiFetch({ path: `/wp/v2/pages?${args}` })
				.then((list) => ask === asked.current && setPages(Array.isArray(list) ? list : []))
				.catch(() => ask === asked.current && setFailed(true));
		}, words ? 250 : 0);

		return () => window.clearTimeout(timer);
	}, [step, query]);

	useEffect(() => {
		if ('template' === step && !targets) {
			loadTargets()
				.then(setTargets)
				.catch(() => setFailed(true));
		}
	}, [step, targets]);

	const newPage = async () => {
		const tab = openTab();

		setBusy(true);

		try {
			const result = await apiFetch({ path: `${ROUTE}/use`, method: 'POST', data: { name: pattern.name } });

			tab.go(result.editUrl);
			onClose();
		} catch (error) {
			tab.close();
			setBusy(false);
			tell(error?.message || __('Something went wrong. Please try again.', 'uplifters-site-builder-blocks'));
		}
	};

	const texts = {
		choose: __('Where should it go? A page or template opens in the editor with the section added, and nothing changes until you save.', 'uplifters-site-builder-blocks'),
		page: __('Pick a page. It opens in the editor with the section added, ready to change.', 'uplifters-site-builder-blocks'),
		template: __('Pick a template. It opens in the Site Editor with the section added. Once you save, every page that uses the template shows it.', 'uplifters-site-builder-blocks'),
	};

	const whereChoice = (
		<div className="uplifters-site-builder-blocks-add-to-where" role="radiogroup" aria-label={__('Where on it', 'uplifters-site-builder-blocks')}>
			<span>{__('Add it at the', 'uplifters-site-builder-blocks')}</span>
			{[
				['top', __('Top', 'uplifters-site-builder-blocks')],
				['bottom', __('Bottom', 'uplifters-site-builder-blocks')],
			].map(([id, label]) => (
				<button key={id} type="button" role="radio" aria-checked={where === id} className={cn('uplifters-site-builder-blocks-sections-filter', where === id && 'is-active')} onClick={() => setWhere(id)}>
					{label}
				</button>
			))}
		</div>
	);

	const problem = failed ? (
		<p className="uplifters-site-builder-blocks-library-note">
			<Dashicon icon="info-outline" />
			{__('That list could not be loaded. Please try again.', 'uplifters-site-builder-blocks')}
		</p>
	) : null;

	let body = null;

	if ('choose' === step) {
		body = (
			<div className="uplifters-site-builder-blocks-add-to-choices">
				<button type="button" onClick={newPage} disabled={busy}>
					<Dashicon icon="welcome-add-page" />
					<span>
						<strong>{busy ? __('Making the page…', 'uplifters-site-builder-blocks') : __('A new page', 'uplifters-site-builder-blocks')}</strong>
						<small>{__('A draft page made of this section, opened in the editor.', 'uplifters-site-builder-blocks')}</small>
					</span>
				</button>
				<button type="button" onClick={() => setStep('page')} disabled={busy}>
					<Dashicon icon="admin-page" />
					<span>
						<strong>{__('A page on your site', 'uplifters-site-builder-blocks')}</strong>
						<small>{__('Add it to a page you have, at its top or bottom.', 'uplifters-site-builder-blocks')}</small>
					</span>
				</button>
				<button type="button" onClick={() => setStep('template')} disabled={busy}>
					<Dashicon icon="layout" />
					<span>
						<strong>{__('A template', 'uplifters-site-builder-blocks')}</strong>
						<small>{__('Add it to a template, and every page that uses it shows it.', 'uplifters-site-builder-blocks')}</small>
					</span>
				</button>
			</div>
		);
	} else if ('page' === step) {
		let list = <Loading />;

		if (pages && pages.length) {
			list = (
				<ul className="uplifters-site-builder-blocks-add-to-list">
					{pages.map((page) => (
						<li key={page.id}>
							<button type="button" onClick={() => {
								openWith(`post.php?post=${page.id}&action=edit`, pattern.name, where);
								onClose();
							}}>
								<Dashicon icon="admin-page" />
								<span>{page.title?.raw || page.title?.rendered || __('(no title)', 'uplifters-site-builder-blocks')}</span>
								{STATUSES[page.status] ? <em>{STATUSES[page.status]}</em> : null}
							</button>
						</li>
					))}
				</ul>
			);
		} else if (pages) {
			list = (
				<p className="uplifters-site-builder-blocks-add-to-empty">
					{query.trim()
						? sprintf(
							/* translators: %s: what was searched for. */
							__('No page matches "%s".', 'uplifters-site-builder-blocks'),
							query.trim()
						)
						: __('No pages yet. Add it to a new page instead.', 'uplifters-site-builder-blocks')}
				</p>
			);
		}

		body = (
			<>
				{whereChoice}
				<input
					type="search"
					className="uplifters-site-builder-blocks-add-to-search"
					value={query}
					placeholder={__('Search pages…', 'uplifters-site-builder-blocks')}
					aria-label={__('Search pages', 'uplifters-site-builder-blocks')}
					onChange={(event) => setQuery(event.target.value)}
				/>
				{problem || list}
			</>
		);
	} else {
		let list = <Loading />;

		if (targets && targets.length) {
			list = targets.map((group) => (
				<div key={group.group} className="uplifters-site-builder-blocks-add-to-group">
					<h3>{group.group}</h3>
					<ul className="uplifters-site-builder-blocks-add-to-list">
						{group.templates.map((template) => (
							<li key={template.url}>
								<button type="button" onClick={() => {
										openWith(template.url, pattern.name, where);
										onClose();
									}}>
									<Dashicon icon="layout" />
									<span>{template.title}</span>
									{template.off ? <em title={__('Switched off: your pages show it once you switch it on in Templates.', 'uplifters-site-builder-blocks')}>{__('Off', 'uplifters-site-builder-blocks')}</em> : null}
								</button>
							</li>
						))}
					</ul>
				</div>
			));
		} else if (targets) {
			list = <p className="uplifters-site-builder-blocks-add-to-empty">{__('Your theme has no templates to add it to.', 'uplifters-site-builder-blocks')}</p>;
		}

		body = (
			<>
				{whereChoice}
				{problem || list}
			</>
		);
	}

	return createPortal(
		<div className="uplifters-site-builder-blocks-search-overlay" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
			<motion.div
				ref={dialog}
				tabIndex={-1}
				className="uplifters-site-builder-blocks-search-dialog uplifters-site-builder-blocks-add-to"
				role="dialog"
				aria-modal="true"
				aria-labelledby="uplifters-site-builder-blocks-add-to-title"
				initial={{ opacity: 0, y: -12, scale: 0.98 }}
				animate={{ opacity: 1, y: 0, scale: 1 }}
				transition={{ duration: 0.2, ease: EASE }}
			>
				<header>
					{'choose' === step ? null : (
						<button type="button" className="uplifters-site-builder-blocks-add-to-icon" onClick={() => setStep('choose')} aria-label={__('Back', 'uplifters-site-builder-blocks')}>
							<Dashicon icon="arrow-left-alt2" />
						</button>
					)}
					<div>
						<h2 id="uplifters-site-builder-blocks-add-to-title">
							{sprintf(
								/* translators: %s: a section's name. */
								__('Add "%s" to…', 'uplifters-site-builder-blocks'),
								pattern.title
							)}
						</h2>
						<p>{texts[step]}</p>
					</div>
					<button type="button" className="uplifters-site-builder-blocks-add-to-icon" onClick={onClose} aria-label={__('Close', 'uplifters-site-builder-blocks')}>
						<Dashicon icon="no-alt" />
					</button>
				</header>
				<div className="uplifters-site-builder-blocks-add-to-body">{body}</div>
			</motion.div>
		</div>,
		document.body
	);
}

/**
 * One design.
 *
 * @param {Object}   props
 * @param {Object}   props.pattern Pattern from PHP.
 * @param {Function} props.onCopy  Called with its version's new state.
 */
function SectionCard({ pattern, onCopy }) {
	const [copy, setCopy] = useState(pattern.copy);
	const [adding, setAdding] = useState(false);
	const [busy, setBusy] = useState(false);
	const close = useCallback(() => setAdding(false), []);
	const mine = 'mine' === pattern.source;
	const own = Boolean(copy?.own);
	// The person's version shows in the design's place.
	const look = own ? `mine:${copy.id}` : pattern.original || pattern.look;

	// A pattern of the person's opens as it is; one of the plugin's, as their version of it.
	const edit = async () => {
		if (mine) {
			window.open(pattern.editUrl, '_blank', 'noopener');
			return;
		}

		const tab = openTab();

		setBusy(true);

		try {
			const result = await apiFetch({ path: `${ROUTE}/edit`, method: 'POST', data: { name: pattern.name } });

			tab.go(result.editUrl);
			setBusy(false);

			// The card shows the new version now, as the gallery stays open.
			if (result.copy && !own) {
				changed(result.copy);
			}
		} catch (error) {
			tab.close();
			setBusy(false);
			tell(error?.message || __('Something went wrong. Please try again.', 'uplifters-site-builder-blocks'));
		}
	};

	const changed = (next) => {
		// The list kept here is out of date now.
		patternsAsked = null;
		setCopy(next);
		onCopy(next);
	};
	const version = useYourCopy(copy ? { ...copy, originalUrl: lookAddress(pattern.original) } : null, pattern.title, changed);

	return (
		<article className="uplifters-site-builder-blocks-section-card">
			<div className="uplifters-site-builder-blocks-section-card-look">
				<ScaledFrame look={look} title={pattern.title} />
				<CopyBar version={version} title={pattern.title} />
			</div>
			<div className="uplifters-site-builder-blocks-section-card-body">
				<h4>
					{pattern.title}
					{pattern.synced ? <em className="uplifters-site-builder-blocks-section-synced">{__('Synced', 'uplifters-site-builder-blocks')}</em> : null}
				</h4>
				{pattern.description ? <p>{pattern.description}</p> : null}
			</div>
			<div className="uplifters-site-builder-blocks-section-card-actions">
				<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-primary" onClick={() => setAdding(true)} disabled={busy}>
					<Dashicon icon="plus-alt2" />
					{__('Add to…', 'uplifters-site-builder-blocks')}
				</button>
				<button
					type="button"
					className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary"
					onClick={edit}
					disabled={busy}
					title={mine || own ? undefined : __('Make your own version of this section. It takes this one\'s place here and in the editor, and the original stays one click away.', 'uplifters-site-builder-blocks')}
				>
					<Dashicon icon="edit" />
					{busy ? __('Opening…', 'uplifters-site-builder-blocks') : __('Edit', 'uplifters-site-builder-blocks')}
				</button>
				<a className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-ghost" href={lookAddress(look)} target="_blank" rel="noopener noreferrer">
					<Dashicon icon="visibility" />
					{__('Preview', 'uplifters-site-builder-blocks')}
				</a>
			</div>
			{adding ? <AddTo pattern={pattern} onClose={close} /> : null}
		</article>
	);
}

/**
 * @param {Object}  props
 * @param {boolean} props.storeLive Whether the online store runs now.
 */
export function SectionsGallery({ storeLive }) {
	const box = useRef(null);
	const inView = useInView(box);
	const storeOn = useStoreSwitch(storeLive);
	const [all, setAll] = useState(null);
	const [failed, setFailed] = useState(false);
	const [chosen, setChosen] = useState('');
	const [fits, setFits] = useState('');
	const [query, setQuery] = useState('');
	// Versions changed here since the list came, by design; and a count that
	// draws the cards anew once Reset all to original has changed them.
	const [copies, setCopies] = useState({});
	const [round, setRound] = useState(0);
	const [resetting, setResetting] = useState(false);
	const asked = useRef(false);

	useEffect(() => {
		if (!inView || asked.current) {
			return;
		}

		asked.current = true;
		loadPatterns()
			.then(setAll)
			.catch(() => setFailed(true));
	}, [inView]);

	const patterns = useMemo(() => (all || []).filter((pattern) => storeOn || !pattern.store), [all, storeOn]);
	const copyOf = (pattern) => (pattern.name in copies ? copies[pattern.name] : pattern.copy);
	const owned = patterns.filter((pattern) => copyOf(pattern)?.own);

	const resetAll = async () => {
		const days = copyOf(owned[0]).days;
		const question = days
			? sprintf(
				/* translators: 1: a number of sections, 2: a number of days. */
				_n('Reset %1$d section to its original design now? Your version is kept for %2$d days, and Bring back my version on its card puts it back.', 'Reset %1$d sections to their original designs now? Each of your versions is kept for %2$d days, and Bring back my version on its card puts it back.', owned.length, 'uplifters-site-builder-blocks'),
				owned.length,
				days
			)
			: sprintf(
				/* translators: %d: a number of sections. */
				_n('Reset %d section to its original design now? Your version is removed for good.', 'Reset %d sections to their original designs now? Your versions are removed for good.', owned.length, 'uplifters-site-builder-blocks'),
				owned.length
			);

		if (!confirmed(question)) { return; }

		setResetting(true);

		try {
			const states = await apiFetch({ path: `${ROUTE}/pattern-copies`, method: 'POST', data: { names: owned.map((pattern) => pattern.name) } });

			patternsAsked = null;
			changedLooks();
			setCopies((before) => ({ ...before, ...states }));
			setRound((value) => value + 1);
		} catch (error) {
			tell(error?.message || __('Something went wrong. Please try again.', 'uplifters-site-builder-blocks'));
		}

		setResetting(false);
	};

	const filters = useMemo(() => {
		const count = (source) => patterns.filter((pattern) => source === pattern.source).length;
		const list = [
			{ id: 'site', label: __('Site sections and pages', 'uplifters-site-builder-blocks'), count: count('site') },
			{ id: 'store', label: __('Store sections', 'uplifters-site-builder-blocks'), count: count('store') },
			// Chosen with nothing in it, "My patterns" says how to make one.
			{ id: 'mine', label: __('My patterns', 'uplifters-site-builder-blocks'), count: count('mine') },
			{ id: 'all', label: __('All', 'uplifters-site-builder-blocks'), count: patterns.length },
		];

		return list.filter((item) => item.count || 'mine' === item.id);
	}, [patterns]);

	// Who the site designs suit, in the order they first come: the chips under "Site sections and pages".
	const chips = useMemo(() => {
		const list = [];

		patterns.forEach((pattern) => {
			const item = pattern.fits && list.find((chip) => chip.id === pattern.fits.id);

			if (item) {
				item.count++;
			} else if (pattern.fits) {
				list.push({ ...pattern.fits, count: 1 });
			}
		});

		return list;
	}, [patterns]);

	// The first kind there is, until one is chosen.
	const filter = filters.some((item) => item.id === chosen) ? chosen : filters[0]?.id || 'site';
	const words = query.trim().toLowerCase();
	const fit = 'site' === filter && chips.some((chip) => chip.id === fits) ? fits : '';
	const shown = patterns.filter((pattern) => (words
		? `${pattern.title} ${pattern.description} ${pattern.group} ${pattern.fits?.label || ''}`.toLowerCase().includes(words)
		: ('all' === filter || pattern.source === filter) && (!fit || fit === pattern.fits?.id)));
	const groups = [...new Set(shown.map((pattern) => pattern.group))];

	let body = <Loading />;
	let empty = '';

	if (failed) {
		empty = __('The sections could not be loaded. Reload the page to try again.', 'uplifters-site-builder-blocks');
	} else if (all && !shown.length) {
		if (words) {
			empty = sprintf(
				/* translators: %s: what was searched for. */
				__('No section matches "%s".', 'uplifters-site-builder-blocks'),
				query.trim()
			);
		} else if ('mine' === filter) {
			empty = __('No patterns of your own yet. In the editor, select blocks and choose Create pattern, and it shows here.', 'uplifters-site-builder-blocks');
		} else {
			empty = __('No sections to show yet.', 'uplifters-site-builder-blocks');
		}
	}

	if (empty) {
		body = (
			<p className="uplifters-site-builder-blocks-library-note">
				<Dashicon icon="info-outline" />
				{empty}
			</p>
		);
	} else if (all) {
		body = groups.map((group) => (
			<section key={group} className="uplifters-site-builder-blocks-sections-group">
				<h3>{group}</h3>
				<div className="uplifters-site-builder-blocks-sections-grid">
					{shown.filter((pattern) => pattern.group === group).map((pattern) => (
						<SectionCard
							key={`${pattern.name}:${round}`}
							pattern={{ ...pattern, copy: copyOf(pattern) }}
							onCopy={(next) => setCopies((before) => ({ ...before, [pattern.name]: next }))}
						/>
					))}
				</div>
			</section>
		));
	}

	return (
		<div className="uplifters-site-builder-blocks-sections">
			<header className="uplifters-site-builder-blocks-sections-head">
				<SectionHeading title={__('Sections', 'uplifters-site-builder-blocks')}>
					{__('Ready-made sections and pages, all blocks and all yours to change. Add one to a new page, a page you have or a template. Edit makes your own version, which takes the original\'s place here and in the editor\'s Patterns.', 'uplifters-site-builder-blocks')}
				</SectionHeading>
				{all ? (
					<ResetAll
						className="uplifters-site-builder-blocks-btn-secondary"
						count={owned.length}
						busy={resetting}
						about={__('Shows the original design of every section you changed.', 'uplifters-site-builder-blocks')}
						nothing={__('Nothing to reset: every section shows its original design. Edit on a card makes your own version.', 'uplifters-site-builder-blocks')}
						onClick={resetAll}
					/>
				) : null}
			</header>

			<div ref={box} className="uplifters-site-builder-blocks-sections-bar">
				<div role="group" aria-label={__('Which sections', 'uplifters-site-builder-blocks')}>
					{all ? filters.map((item) => (
						<button
							key={item.id}
							type="button"
							className={cn('uplifters-site-builder-blocks-sections-filter', !words && item.id === filter && 'is-active')}
							aria-pressed={!words && item.id === filter}
							onClick={() => {
								setChosen(item.id);
								setFits('');
								setQuery('');
							}}
						>
							{item.label}
							<i>{item.count}</i>
						</button>
					)) : null}
				</div>
				<input
					type="search"
					value={query}
					placeholder={__('Search sections…', 'uplifters-site-builder-blocks')}
					aria-label={__('Search sections', 'uplifters-site-builder-blocks')}
					onChange={(event) => setQuery(event.target.value)}
					onKeyDown={(event) => {
						if ('Enter' === event.key) {
							event.preventDefault();
						}
					}}
				/>
			</div>

			{all && !words && 'site' === filter && chips.length > 1 ? (
				<div className="uplifters-site-builder-blocks-sections-chips" role="group" aria-label={__('Who they suit', 'uplifters-site-builder-blocks')}>
					{[{ id: '', label: __('All', 'uplifters-site-builder-blocks'), count: chips.reduce((sum, chip) => sum + chip.count, 0) }, ...chips].map((chip) => (
						<button
							key={chip.id || 'all'}
							type="button"
							className={cn('uplifters-site-builder-blocks-sections-chip', chip.id === fit && 'is-active')}
							aria-pressed={chip.id === fit}
							onClick={() => setFits(chip.id)}
						>
							{chip.label}
							<i>{chip.count}</i>
						</button>
					))}
				</div>
			) : null}

			{body}
		</div>
	);
}
