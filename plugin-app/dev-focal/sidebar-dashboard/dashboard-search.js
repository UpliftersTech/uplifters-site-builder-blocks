import { createPortal, useEffect, useMemo, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { motion } from 'motion/react';

import { cn, Dashicon, EASE } from './dashboard-header';
import { useNav } from './dashboard-nav';
import { openStoreSetup } from './apps-item/store-setup/store-setup';
import { openSiteSetup } from './apps-item/site-setup/site-setup';
import { TEMPLATE_SECTIONS } from './apps-item/templates/templates-app';

/*
 * Search, with Ctrl+K (⌘K on a Mac) on every page or from Home's bar: one box for
 * everything the dashboard can do. It finds tasks in plain words ("Hide my
 * site while I build"), apps, every settings section and every field by its
 * label and help, and every block by name. Choosing a result goes there and
 * points at it; a task can also start a setup.
 *
 * The tasks are Home's "What do you want to do?" too (tasks()).
 */

/**
 * The everyday tasks, in plain words, each going where it is done.
 *
 * @param {Object} data Dashboard data.
 * @return {Array} Tasks as { id, label, help, icon, app, to | run }.
 */
export function tasks(data) {
	const app = (id) => data.apps.find((item) => item.id === id);
	const store = app('site-builder')?.store;
	const list = [
		data.siteSetup?.available && { id: 'build-website', label: __('Build my website', 'uplifters-site-builder-blocks'), help: __('A restaurant, portfolio, club, events or blog site in a few choices', 'uplifters-site-builder-blocks'), icon: 'superhero-alt', app: 'site-builder', run: () => openSiteSetup('website') },
		data.siteSetup?.available && { id: 'build-service-site', label: __('Build my service site', 'uplifters-site-builder-blocks'), help: __('Services, pricing, team and contact pages for your business', 'uplifters-site-builder-blocks'), icon: 'businessperson', app: 'site-builder', run: () => openSiteSetup('services') },
		data.storeSetup?.available && { id: 'setup-store', label: __('Set up my store', 'uplifters-site-builder-blocks'), help: __('Shop, product, cart and account pages', 'uplifters-site-builder-blocks'), icon: 'store', app: 'site-builder', run: openStoreSetup },
		app('mode-manager') && { id: 'hide-site', label: __('Hide my site while I build', 'uplifters-site-builder-blocks'), help: __('Coming Soon or Maintenance page', 'uplifters-site-builder-blocks'), icon: 'hidden', app: 'mode-manager', to: { screen: 'apps', app: 'mode-manager' } },
		app('login-customizer') && { id: 'brand-login', label: __('Brand my login page', 'uplifters-site-builder-blocks'), help: __('Your logo, colors and background', 'uplifters-site-builder-blocks'), icon: 'lock', app: 'login-customizer', to: { screen: 'apps', app: 'login-customizer' } },
		{ id: 'change-header', label: __('Change my header or footer', 'uplifters-site-builder-blocks'), help: __('Once, for every page', 'uplifters-site-builder-blocks'), icon: 'align-full-width', app: 'templates', to: { screen: 'apps', app: 'templates', section: 'headers-footers' } },
		{ id: 'menus', label: __('Change my menu', 'uplifters-site-builder-blocks'), help: __('Add, rename and reorder its links', 'uplifters-site-builder-blocks'), icon: 'menu-alt3', app: 'templates', to: { screen: 'apps', app: 'templates', section: 'menus' } },
		{ id: 'sections', label: __('Add a ready-made section', 'uplifters-site-builder-blocks'), help: __('To a new page, a page you have or a template', 'uplifters-site-builder-blocks'), icon: 'screenoptions', app: 'templates', to: { screen: 'apps', app: 'templates', section: 'sections' } },
		data.siteStyle && { id: 'site-style', label: __('Change my whole site\'s look', 'uplifters-site-builder-blocks'), help: __('Colors and fonts in one click', 'uplifters-site-builder-blocks'), icon: 'admin-appearance', to: { screen: 'settings', section: 'site-style' } },
		data.siteStyle && { id: 'site-identity', label: __('Change my logo or site name', 'uplifters-site-builder-blocks'), help: __('Shown in your header and browser tabs', 'uplifters-site-builder-blocks'), icon: 'admin-site-alt3', to: { screen: 'settings', section: 'site-identity' } },
		{ id: 'brand-colors', label: __('Pick my brand colors', 'uplifters-site-builder-blocks'), help: __('Offered in every color picker', 'uplifters-site-builder-blocks'), icon: 'art', to: { screen: 'settings', section: 'brand-colors' } },
		{ id: 'chat', label: __('Add WhatsApp and chat buttons', 'uplifters-site-builder-blocks'), help: __('How visitors reach you', 'uplifters-site-builder-blocks'), icon: 'format-chat', app: 'site-builder', to: { screen: 'apps', app: 'site-builder', section: 'contact-channels' } },
		store?.available && { id: 'store-templates', label: __('Design my product and shop pages', 'uplifters-site-builder-blocks'), help: __('Templates → Store templates', 'uplifters-site-builder-blocks'), icon: 'cart', app: 'templates', to: { screen: 'apps', app: 'templates', section: 'store-templates' } },
		data.storeShipping && { id: 'payments', label: __('Choose how customers pay', 'uplifters-site-builder-blocks'), help: __('Bank transfer, cash and more', 'uplifters-site-builder-blocks'), icon: 'money-alt', app: 'site-builder', to: { screen: 'apps', app: 'site-builder', section: 'store-payments' } },
		data.storeShipping && { id: 'shipping', label: __('Set my shipping prices', 'uplifters-site-builder-blocks'), help: __('Where you ship and what it costs', 'uplifters-site-builder-blocks'), icon: 'car', app: 'site-builder', to: { screen: 'apps', app: 'site-builder', section: 'store-shipping' } },
		{ id: 'lock-design', label: __('Lock the design for a client', 'uplifters-site-builder-blocks'), help: __('They edit content, not the design', 'uplifters-site-builder-blocks'), icon: 'lock', to: { screen: 'settings', section: 'design-lock' } },
		{ id: 'save-setup', label: __('Save how this site is set up', 'uplifters-site-builder-blocks'), help: __('Use it again or on another site', 'uplifters-site-builder-blocks'), icon: 'portfolio', to: { screen: 'settings', section: 'transfer' } },
		{ id: 'undo', label: __('Undo a change', 'uplifters-site-builder-blocks'), help: __('Every change is kept in the history', 'uplifters-site-builder-blocks'), icon: 'backup', to: { screen: 'settings', section: 'history' } },
		{ id: 'move', label: __('Move my settings to another site', 'uplifters-site-builder-blocks'), help: __('Import & export', 'uplifters-site-builder-blocks'), icon: 'migrate', to: { screen: 'settings', section: 'transfer' } },
	];

	return list.filter(Boolean);
}

/**
 * Where a section is drawn.
 *
 * @param {Object} section Section from PHP.
 * @return {Object} Location.
 */
function sectionLocation(section) {
	if ('apps' === section.tab) {
		return { screen: 'apps', app: sectionApp(section), section: section.group ? section.id : '' };
	}

	return { screen: section.tab, section: section.id };
}

/**
 * The app a section shows in: the page templates are Templates', and the
 * store's other sections the builder's, which carries the store.
 *
 * @param {Object} section Section from PHP.
 * @return {string} App id.
 */
function sectionApp(section) {
	if (TEMPLATE_SECTIONS.includes(section.id)) {
		return 'templates';
	}

	return ['site-builder', 'store-builder'].includes(section.group) ? 'site-builder' : section.group || section.id;
}

/**
 * Everything search can find.
 *
 * @param {Object} data Dashboard data.
 * @return {Array} Results as { kind, id, label, detail, icon, words, to | run, target }.
 */
function buildIndex(data) {
	const items = [];
	const appLabel = (id) => data.apps.find((app) => app.id === id)?.label || '';

	tasks(data).forEach((task) => items.push({ kind: 'task', id: `task-${task.id}`, label: task.label, detail: task.help, icon: task.icon, words: `${task.label} ${task.help}`, to: task.to, run: task.run }));

	data.apps.forEach((app) => items.push({ kind: 'app', id: `app-${app.id}`, label: app.label, detail: app.tagline, icon: app.icon, words: `${app.label} ${app.tagline} app`, to: { screen: 'apps', app: app.id } }));

	data.settings.sections.forEach((section) => {
		const to = sectionLocation(section);
		const where = 'apps' === section.tab ? appLabel(sectionApp(section)) : (data.screens[section.tab]?.label || '');

		items.push({ kind: 'section', id: `section-${section.id}`, label: section.title, detail: where, icon: section.icon || 'admin-generic', words: `${section.title} ${section.description} ${where}`, to });

		section.fields.forEach((field) => {
			if (!field.label || 'hidden' === field.type) { return; }

			items.push({
				kind: 'field',
				id: `field-${section.id}-${field.id}`,
				label: field.label,
				detail: `${where ? `${where} · ` : ''}${section.title}`,
				icon: 'admin-generic',
				words: `${field.label} ${field.help || ''} ${section.title}`,
				to,
				target: `uplifters-site-builder-blocks-setting-${section.id}-${field.id}`.replace(/_/g, '-'),
			});
		});
	});

	Object.values(data.catalogs).forEach((catalog) => {
		catalog.blocks.forEach((block) => items.push({ kind: 'block', id: `block-${block.slug}`, label: block.name, detail: appLabel('site-builder'), icon: 'block-default', words: `${block.name} ${block.description} block`, to: { screen: 'apps', app: 'site-builder', section: 'blocks' } }));
	});

	return items;
}

const KIND_LABELS = {
	task: __('Do it', 'uplifters-site-builder-blocks'),
	app: __('Apps', 'uplifters-site-builder-blocks'),
	section: __('Settings', 'uplifters-site-builder-blocks'),
	field: __('Options', 'uplifters-site-builder-blocks'),
	block: __('Blocks', 'uplifters-site-builder-blocks'),
};

/**
 * Opens the search with Ctrl+K or ⌘K.
 *
 * WordPress opens its own command palette with the same keys, so this takes
 * them first: one press opens one search. The palette's button in the admin
 * bar still opens it, and while it is open the keys are its own.
 *
 * @param {Function} open    Opens it.
 * @param {boolean}  enabled Whether search is offered.
 */
export function useSearchShortcut(open, enabled = true) {
	useEffect(() => {
		if (!enabled) { return undefined; }

		const onKey = (event) => {
			if ((event.ctrlKey || event.metaKey) && 'k' === event.key?.toLowerCase() && !document.querySelector('.commands-command-menu')) {
				event.preventDefault();
				event.stopPropagation();
				open();
			}
		};

		window.addEventListener('keydown', onKey, true);

		return () => window.removeEventListener('keydown', onKey, true);
	}, [open, enabled]);
}

/**
 * Points at a field once its page is drawn: scrolls to it and outlines it.
 *
 * @param {string} id The field's element id.
 */
export function pointAt(id) {
	window.setTimeout(() => {
		const input = document.getElementById(id);
		const row = input?.closest('.uplifters-site-builder-blocks-settings-field, .uplifters-site-builder-blocks-settings-card, .uplifters-site-builder-blocks-toggle-container') || input;

		if (!row) { return; }

		row.scrollIntoView({ block: 'center', behavior: 'smooth' });
		row.classList.add('is-found');
		input?.focus?.({ preventScroll: true });
		window.setTimeout(() => row.classList.remove('is-found'), 2400);
	}, 120);
}

/**
 * Runs a task or result: starts it, or goes where it is.
 *
 * @param {Object}   item     Task or result.
 * @param {Function} navigate The dashboard's navigate().
 */
export function runItem(item, navigate) {
	if (item.run) {
		item.run();
		return;
	}

	if (item.to) {
		navigate(item.to);

		if (item.target) {
			pointAt(item.target);
		}
	}
}

/**
 * @param {Object}   props
 * @param {Object}   props.data    Dashboard data.
 * @param {Function} props.onClose Closes it.
 */
export function SearchPalette({ data, onClose }) {
	const { navigate } = useNav();
	const [query, setQuery] = useState('');
	const [active, setActive] = useState(0);
	const inputRef = useRef(null);
	const listRef = useRef(null);
	const index = useMemo(() => buildIndex(data), [data]);

	const results = useMemo(() => {
		const words = query.toLowerCase().split(/\s+/).filter(Boolean);

		if (!words.length) {
			return index.filter((item) => 'task' === item.kind || 'app' === item.kind);
		}

		return index
			.map((item) => {
				const label = item.label.toLowerCase();
				const haystack = `${label} ${String(item.words).toLowerCase()}`;

				if (!words.every((word) => haystack.includes(word))) { return null; }

				// Names that start with the words come first, then names that hold them; tasks and apps before the rest.
				let rank = 2;
				if (label.startsWith(words[0])) { rank = 0; } else if (label.includes(words[0])) { rank = 1; }
				const score = rank * 10 + ['task', 'app', 'section', 'field', 'block'].indexOf(item.kind);

				return { item, score };
			})
			.filter(Boolean)
			.sort((a, b) => a.score - b.score)
			.slice(0, 40)
			.map(({ item }) => item)
			// One heading per kind: tasks, apps, settings, then blocks, best first in each.
			.map((item, position) => ({ item, group: ['task', 'app', 'section', 'field', 'block'].indexOf(item.kind), position }))
			.sort((a, b) => a.group - b.group || a.position - b.position)
			.map(({ item }) => item);
	}, [index, query]);

	useEffect(() => {
		inputRef.current?.focus();

		const previous = document.body.style.overflow;

		document.body.style.overflow = 'hidden';

		return () => {
			document.body.style.overflow = previous;
		};
	}, []);

	// Esc closes it wherever the focus went, such as after a click on a heading.
	useEffect(() => {
		const onKey = (event) => {
			if ('Escape' === event.key) {
				event.preventDefault();
				onClose();
			}
		};

		window.addEventListener('keydown', onKey);

		return () => window.removeEventListener('keydown', onKey);
	}, [onClose]);

	useEffect(() => setActive(0), [query]);

	useEffect(() => {
		listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
	}, [active]);

	const choose = (item) => {
		onClose();
		runItem(item, navigate);
	};

	const onKeyDown = (event) => {
		if ('ArrowDown' === event.key) {
			event.preventDefault();
			setActive((value) => Math.min(results.length - 1, value + 1));
		} else if ('ArrowUp' === event.key) {
			event.preventDefault();
			setActive((value) => Math.max(0, value - 1));
		} else if ('Enter' === event.key && results[active]) {
			event.preventDefault();
			choose(results[active]);
		}
	};

	let lastKind = '';

	return createPortal(
		<div className="uplifters-site-builder-blocks-search-overlay" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
			<motion.div
				className="uplifters-site-builder-blocks-search-dialog"
				role="dialog"
				aria-modal="true"
				aria-label={__('Search', 'uplifters-site-builder-blocks')}
				initial={{ opacity: 0, y: -12, scale: 0.98 }}
				animate={{ opacity: 1, y: 0, scale: 1 }}
				transition={{ duration: 0.2, ease: EASE }}
			>
				<div className="uplifters-site-builder-blocks-search-field">
					<Dashicon icon="search" />
					<input
						ref={inputRef}
						type="search"
						role="combobox"
						aria-expanded="true"
						aria-controls="uplifters-site-builder-blocks-search-results"
						aria-activedescendant={results[active] ? `uplifters-site-builder-blocks-search-${results[active].id}` : undefined}
						placeholder={__('What do you want to do? Try "logo", "checkout" or "sticky"', 'uplifters-site-builder-blocks')}
						value={query}
						onChange={(event) => setQuery(event.target.value)}
						onKeyDown={onKeyDown}
					/>
					<kbd>Esc</kbd>
				</div>

				<ul ref={listRef} id="uplifters-site-builder-blocks-search-results" className="uplifters-site-builder-blocks-search-results" role="listbox">
					{results.map((item, position) => {
						const heading = item.kind !== lastKind ? KIND_LABELS[item.kind] : '';

						lastKind = item.kind;

						return (
							<li key={item.id} role="presentation">
								{heading ? <p className="uplifters-site-builder-blocks-search-heading" aria-hidden="true">{heading}</p> : null}
								<button
									type="button"
									id={`uplifters-site-builder-blocks-search-${item.id}`}
									role="option"
									aria-selected={position === active}
									className={cn('uplifters-site-builder-blocks-search-result', position === active && 'is-active')}
									onMouseEnter={() => setActive(position)}
									onClick={() => choose(item)}
								>
									<Dashicon icon={item.icon} />
									<span>
										<strong>{item.label}</strong>
										{item.detail ? <small>{item.detail}</small> : null}
									</span>
									<Dashicon icon={item.run ? 'controls-play' : 'arrow-right-alt2'} />
								</button>
							</li>
						);
					})}
					{!results.length ? (
						<li className="uplifters-site-builder-blocks-search-empty">{__('Nothing found. Try other words.', 'uplifters-site-builder-blocks')}</li>
					) : null}
				</ul>
			</motion.div>
		</div>,
		document.body
	);
}
