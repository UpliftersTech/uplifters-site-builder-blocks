import { useEffect, useRef, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { AnimatePresence, motion } from 'motion/react';

import { cn, confirmed, Dashicon, EASE } from './dashboard-header';
import { useNav } from './dashboard-nav';
import { HintsContext, SettingsSection } from './apps-item/settings-form';

/*
 * The dashboard's one settings form, and the two ways a page lays out its
 * part of it.
 *
 * Apps and Settings both draw their sections inside the same <form>,
 * so one Save saves every section that was changed, whichever page it was
 * changed on (SectionMarker, settings-form.js), and moving between pages
 * never loses what was typed. Every part stays mounted, only hidden, for
 * the same reason.
 *
 * Nothing is ever more than two levels deep:
 *
 *   'apps'  A rail of apps (the builder large, the tools small), then the
 *           open app's sections as one row of pills.
 *   'list'  One list of sections down the side, grouped under headings.
 *
 * A part with many sections (Store settings) lists them folded, each row
 * saying how it is set now; the open one is the URL's section.
 *
 * The Save bar appears only once something differs from what was saved,
 * with Discard beside it.
 */

/**
 * The form around Apps and Settings.
 *
 * @param {Object}  props
 * @param {Object}  props.settings   { nonceName, nonce }.
 * @param {string}  props.formAction Where the form posts.
 * @param {Array}   props.children   The pages.
 * @param {boolean} props.active     Whether a page with inputs is in view.
 */
export function SettingsFormShell({ settings, formAction, children, active }) {
	const { location } = useNav();
	const formRef = useRef(null);
	const savedRef = useRef(null);
	const [tick, setTick] = useState(0);
	const [dirty, setDirty] = useState(false);
	const [saving, setSaving] = useState(false);

	/*
	 * Whether the form differs from what was saved, measured on what it would
	 * post, so a switch, a field, an image or Reset all count, and changing
	 * them back counts as unchanged. Where the form returns to is left out:
	 * moving around changes nothing.
	 */
	useEffect(() => {
		const form = formRef.current;

		if (!form) { return; }

		const data = new FormData(form);

		['uplifters_site_builder_blocks_form_screen', 'uplifters_site_builder_blocks_form_app', 'uplifters_site_builder_blocks_form_section'].forEach((key) => data.delete(key));

		const snapshot = new URLSearchParams(data).toString();

		if (null === savedRef.current) {
			savedRef.current = snapshot;
		}

		setDirty(snapshot !== savedRef.current);
	}, [tick, children]);

	// Leaving with unsaved changes asks first.
	useEffect(() => {
		if (!dirty || saving) { return undefined; }

		const warn = (event) => {
			event.preventDefault();
			event.returnValue = '';
		};

		window.addEventListener('beforeunload', warn);

		return () => window.removeEventListener('beforeunload', warn);
	}, [dirty, saving]);

	return (
		<form
			ref={formRef}
			method="post"
			action={formAction}
			className="uplifters-site-builder-blocks-settings-form"
			id="uplifters-site-builder-blocks-settings-form"
			// React fires change for every kind of field: text as it is
			// typed, boxes and selects as they change. The check runs once the
			// change has rendered.
			onChange={() => window.requestAnimationFrame(() => setTick((value) => value + 1))}
			onSubmit={() => setSaving(true)}
			hidden={!active}
		>
			{/* Pressing Enter in a text field submits with the first submit
			    button in the form. This one saves, so Enter can never press
			    a "create page" button further down. */}
			<button type="submit" className="screen-reader-text" tabIndex={-1} aria-hidden="true">
				{__('Save changes', 'uplifters-site-builder-blocks')}
			</button>
			<input type="hidden" name={settings.nonceName || 'uplifters_site_builder_blocks_settings_nonce'} value={settings.nonce || ''} />
			{/* Saving comes back to the page, app and section in view. */}
			<input type="hidden" name="uplifters_site_builder_blocks_form_screen" value={location.screen} />
			<input type="hidden" name="uplifters_site_builder_blocks_form_app" value={location.app} />
			<input type="hidden" name="uplifters_site_builder_blocks_form_section" value={location.section} />

			{children}

			<AnimatePresence>
				{dirty ? (
					<motion.div
						className="uplifters-site-builder-blocks-save-bar"
						role="region"
						aria-label={__('Unsaved changes', 'uplifters-site-builder-blocks')}
						initial={{ y: 80, opacity: 0 }}
						animate={{ y: 0, opacity: 1 }}
						exit={{ y: 80, opacity: 0 }}
						transition={{ duration: 0.28, ease: EASE }}
					>
						<span className="uplifters-site-builder-blocks-save-bar-text">
							<i aria-hidden="true" />
							{__('You have unsaved changes', 'uplifters-site-builder-blocks')}
						</span>
						<button
							type="button"
							className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary"
							onClick={() => {
								if (confirmed(__('Discard your changes? Everything goes back to how it was saved.', 'uplifters-site-builder-blocks'))) {
									setSaving(true);
									window.location.reload();
								}
							}}
						>
							{__('Discard', 'uplifters-site-builder-blocks')}
						</button>
						<button type="submit" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-save is-dirty" disabled={saving}>
							{saving ? __('Saving…', 'uplifters-site-builder-blocks') : __('Save changes', 'uplifters-site-builder-blocks')}
						</button>
					</motion.div>
				) : null}
			</AnimatePresence>
		</form>
	);
}

/**
 * One page's part of the form.
 *
 * Each group has { id, label, icon, tagline, size, className, status, lead,
 * actions, parts }, and each part { id, label, icon, section | content }.
 * A part with a section is drawn from its fields (or by sectionTabs), one
 * with sections draws them one under another, one with items folds them
 * ({ id, label, icon, group, summary, section | content }), and any other
 * part shows its content.
 *
 * @param {Object}  props
 * @param {string}  props.screen      apps or settings.
 * @param {string}  props.layout      'apps' or 'list'.
 * @param {string}  props.title       The page's heading.
 * @param {string}  props.intro       One line under it.
 * @param {Array}   props.groups      Groups, in order.
 * @param {boolean} props.hidden      Whether another page is in view.
 * @param {Object}  props.form        { state, setValue, setImage } shared by every page.
 * @param {Object}  props.sectionTabs Section id => component that draws it.
 */
export function FormScreen({ screen, layout, title, intro, groups, hidden, form, sectionTabs = {} }) {
	const { location, navigate } = useNav();
	const here = location.screen === screen;
	// An app answers to its own id and to the ids it took over (aliases), and
	// a section to its own id or that of any settings section or item it holds.
	const findGroup = (id) => groups.find((group) => group.id === id || (group.aliases || []).includes(id));
	const findPart = (parts, id) => parts.find((item) => item.id === id || item.section?.id === id || (item.sections || []).some((section) => section.id === id) || (item.items || []).some((held) => held.id === id));

	// The open group and part: the URL's, or the first.
	let group;
	let part;

	if ('apps' === layout) {
		group = (here && findGroup(location.app)) || groups[0];
		part = (here && group && findPart(group.parts, location.section)) || group?.parts[0];
	} else {
		const all = groups.flatMap((item) => item.parts.map((entry) => ({ group: item, part: entry })));
		const found = (here && all.find((item) => findPart([item.part], location.section))) || all[0];

		group = found?.group;
		part = found?.part;
	}

	const open = (groupId, partId = '') => navigate('apps' === layout
		? { screen, app: groupId, section: partId }
		: { screen, section: partId });

	return (
		<section className={cn('uplifters-site-builder-blocks-form-screen', `is-${layout}`, `is-screen-${screen}`)} hidden={hidden} aria-labelledby={`uplifters-site-builder-blocks-${screen}-title`}>
			{/* Apps keeps its fields' help behind a small ⓘ, so each app reads clean. */}
			<HintsContext.Provider value={'apps' === layout ? 'tip' : 'inline'}>
			<div className="uplifters-site-builder-blocks-form-screen-body">
				{/* A panel of its own color; in it, the page's name and its list stay in view together while the rest scrolls. */}
				<div className="uplifters-site-builder-blocks-form-screen-side">
					<div className="uplifters-site-builder-blocks-form-screen-side-in">
						<h1 id={`uplifters-site-builder-blocks-${screen}-title`}>{title}</h1>
						{'apps' === layout ? (
							<AppRail groups={groups} current={group} onOpen={(id) => open(id)} />
						) : (
							<SectionList groups={groups} current={part} onOpen={(groupId, partId) => open(groupId, partId)} />
						)}
					</div>
				</div>

				<div className="uplifters-site-builder-blocks-form-screen-main">
					{intro ? <p className="uplifters-site-builder-blocks-form-screen-intro">{intro}</p> : null}
					{groups.map((item) => (
						<div
							key={item.id}
							className={cn('uplifters-site-builder-blocks-form-group', item.className)}
							hidden={item !== group}
							id={`uplifters-site-builder-blocks-${screen}-${item.id}`}
						>
							{'apps' === layout ? (
								<AppHeader group={item} active={item === group} parts={item.parts} part={item === group ? part : item.parts[0]} onPart={(partId) => open(item.id, partId)} />
							) : null}

							{item.parts.map((entry) => {
								const draw = (section) => {
									const Section = sectionTabs[section.id] || SettingsSection;

									return <Section key={section.id} section={section} product={item.app} state={form.state} setValue={form.setValue} setImage={form.setImage} previews={{}} />;
								};
								let body = entry.content;

								if (entry.section) {
									body = draw(entry.section);
								} else if (entry.items) {
									body = (
										<>
											{entry.intro || null}
											<FoldedItems
												items={entry.items}
												draw={draw}
												open={here && entry === part ? location.section : ''}
												onOpen={(id) => navigate({ screen, app: item.id, section: id || entry.id, quiet: true })}
											/>
										</>
									);
								} else if (entry.sections) {
									body = (
										<div className="uplifters-site-builder-blocks-form-stack">
											{entry.sections.map(draw)}
											{entry.after || null}
										</div>
									);
								}

								return (
									<div
										key={entry.id}
										className="uplifters-site-builder-blocks-form-part"
										id={`uplifters-site-builder-blocks-part-${entry.id}`}
										role={'apps' === layout && item.parts.length > 1 ? 'tabpanel' : undefined}
										aria-labelledby={'apps' === layout && item.parts.length > 1 ? `uplifters-site-builder-blocks-pill-${entry.id}` : undefined}
										hidden={entry !== part}
									>
										{entry.wrap ? entry.wrap(body) : body}
									</div>
								);
							})}
						</div>
					))}
				</div>
			</div>
			</HintsContext.Provider>
		</section>
	);
}

/**
 * A part's items as folded rows under their groups' headings. A section's
 * fields stay in the form while folded; other content is drawn the first
 * time its row opens, so it loads nothing before.
 *
 * @param {Object}   props
 * @param {Array}    props.items  Items.
 * @param {Function} props.draw   Draws a section.
 * @param {string}   props.open   The open item's id.
 * @param {Function} props.onOpen Opens an item, by id, or '' to fold it.
 */
function FoldedItems({ items, draw, open, onOpen }) {
	const [seen, setSeen] = useState([]);
	const groups = [...new Set(items.map((item) => item.group))];

	useEffect(() => {
		if (!open) { return; }

		setSeen((list) => (list.includes(open) ? list : [...list, open]));

		// Folding the row above can move the opened one out of view.
		window.requestAnimationFrame(() => {
			const row = document.getElementById(`uplifters-site-builder-blocks-fold-${open}`)?.parentNode;
			const top = row?.getBoundingClientRect().top;

			if (undefined !== top && (top < 100 || top > window.innerHeight * 0.75)) {
				row.scrollIntoView({ block: 'start', behavior: 'smooth' });
			}
		});
	}, [open]);

	return groups.map((group) => (
		<div key={group} className="uplifters-site-builder-blocks-fold-group">
			<h3>{group}</h3>
			<div className="uplifters-site-builder-blocks-fold-list">
				{items.filter((item) => item.group === group).map((item) => {
					const isOpen = item.id === open;
					const id = `uplifters-site-builder-blocks-fold-${item.id}`;

					return (
						<div key={item.id} className={cn('uplifters-site-builder-blocks-fold', isOpen && 'is-open')}>
							<button type="button" className="uplifters-site-builder-blocks-fold-head" aria-expanded={isOpen} aria-controls={id} onClick={() => onOpen(isOpen ? '' : item.id)}>
								<span className="uplifters-site-builder-blocks-fold-icon" aria-hidden="true"><Dashicon icon={item.icon || 'admin-generic'} /></span>
								<strong>{item.label}</strong>
								{item.summary ? <small>{item.summary}</small> : null}
								<Dashicon icon="arrow-down-alt2" />
							</button>
							<div id={id} className="uplifters-site-builder-blocks-fold-body" hidden={!isOpen}>
								{item.section ? draw(item.section) : null}
								{!item.section && (isOpen || seen.includes(item.id)) ? item.content : null}
							</div>
						</div>
					);
				})}
			</div>
		</div>
	));
}

/**
 * The apps down the side: the builder as a large card, then the tools.
 *
 * @param {Object}   props
 * @param {Array}    props.groups  The apps.
 * @param {Object}   props.current The app open.
 * @param {Function} props.onOpen  Opens an app, by id.
 */
function AppRail({ groups, current, onOpen }) {
	const builders = groups.filter((group) => 'builder' === group.size);
	const tools = groups.filter((group) => 'builder' !== group.size);
	const item = (group) => (
		<li key={group.id}>
			<button
				type="button"
				className={cn('uplifters-site-builder-blocks-rail-item', `is-${group.size || 'tool'}`, group.className, group === current && 'is-active')}
				aria-current={group === current ? 'page' : undefined}
				onClick={() => onOpen(group.id)}
			>
				<span className="uplifters-site-builder-blocks-rail-icon" aria-hidden="true"><Dashicon icon={group.icon} /></span>
				<span className="uplifters-site-builder-blocks-rail-text">
					<strong>{group.label}</strong>
					{'builder' === group.size && group.tagline ? <small>{group.tagline}</small> : null}
				</span>
				{group.status ? <span className="screen-reader-text">{group.status.label}</span> : null}
			</button>
		</li>
	);

	return (
		<nav className="uplifters-site-builder-blocks-rail" aria-label={__('Apps', 'uplifters-site-builder-blocks')}>
			<ul>{builders.map(item)}</ul>
			{tools.length ? (
				<>
					<p className="uplifters-site-builder-blocks-rail-heading">{__('More apps', 'uplifters-site-builder-blocks')}</p>
					<ul>{tools.map(item)}</ul>
				</>
			) : null}
		</nav>
	);
}

/**
 * The open app's top, in three pieces: its name, state and buttons, then
 * its switch in a panel of its own, then its sections as a bar of pills, so
 * the switch never reads as part of the sections.
 *
 * @param {Object}   props
 * @param {Object}   props.group  The app.
 * @param {boolean}  props.active Whether it is the app in view.
 * @param {Array}    props.parts  Its sections.
 * @param {Object}   props.part   The section open.
 * @param {Function} props.onPart Opens a section, by id.
 */
function AppHeader({ group, active, parts, part, onPart }) {
	return (
		<>
			<div className="uplifters-site-builder-blocks-app-header">
				<span className="uplifters-site-builder-blocks-app-header-icon" aria-hidden="true"><Dashicon icon={group.icon} /></span>
				<div className="uplifters-site-builder-blocks-app-header-text" title={group.tagline || undefined}>
					<h2>
						{group.label}
						{group.status && 'on' !== group.status.tone ? <span className={cn('uplifters-site-builder-blocks-app-badge', `is-${group.status.tone}`)}>{group.status.label}</span> : null}
					</h2>
				</div>
				{group.actions ? <div className="uplifters-site-builder-blocks-app-header-actions">{group.actions}</div> : null}
			</div>

			{/* The app's switch stays in the form whichever app is in view. */}
			{group.lead && group.ownSwitch ? <div className="uplifters-site-builder-blocks-app-panel is-own">{group.lead}</div> : null}
			{group.lead && !group.ownSwitch ? (
				<div className="uplifters-site-builder-blocks-app-panel">
					<span className="uplifters-site-builder-blocks-app-panel-text">
						<strong>{sprintf(
							/* translators: %s: app name. */
							__('Use %s on this site', 'uplifters-site-builder-blocks'),
							group.label
						)}</strong>
					</span>
					{group.lead}
				</div>
			) : null}

			{parts.length > 1 ? (
				<div className="uplifters-site-builder-blocks-pills" role="tablist" aria-label={sprintf(
					/* translators: %s: app name. */
					__('%s sections', 'uplifters-site-builder-blocks'),
					group.label
				)}>
					{parts.map((item) => {
						const selected = item === part;

						return (
							<button
								key={item.id}
								type="button"
								role="tab"
								id={`uplifters-site-builder-blocks-pill-${item.id}`}
								aria-selected={selected}
								aria-controls={`uplifters-site-builder-blocks-part-${item.id}`}
								tabIndex={selected ? 0 : -1}
								className={cn('uplifters-site-builder-blocks-pill', selected && 'is-active')}
								onClick={() => onPart(item.id)}
								onKeyDown={(event) => {
									const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];

									if (!step || !active) { return; }

									event.preventDefault();
									const next = parts[(parts.indexOf(item) + step + parts.length) % parts.length];

									onPart(next.id);
									window.requestAnimationFrame(() => document.getElementById(`uplifters-site-builder-blocks-pill-${next.id}`)?.focus());
								}}
							>
								<Dashicon icon={item.icon || 'admin-generic'} />
								{item.label}
								{item.badge || null}
							</button>
						);
					})}
				</div>
			) : null}
		</>
	);
}

/**
 * The sections down the side of Settings, under their headings.
 *
 * @param {Object}   props
 * @param {Array}    props.groups  Groups of sections.
 * @param {Object}   props.current The section open.
 * @param {Function} props.onOpen  Opens a section: (group id, part id).
 */
function SectionList({ groups, current, onOpen }) {
	return (
		<nav className="uplifters-site-builder-blocks-section-list" aria-label={__('Sections', 'uplifters-site-builder-blocks')}>
			{groups.map((group) => (
				<div key={group.id} className="uplifters-site-builder-blocks-section-list-group">
					{group.label ? <p className="uplifters-site-builder-blocks-rail-heading">{group.label}</p> : null}
					<ul>
						{group.parts.map((part) => (
							<li key={part.id}>
								<button
									type="button"
									className={cn('uplifters-site-builder-blocks-section-list-item', part === current && 'is-active')}
									aria-current={part === current ? 'page' : undefined}
									onClick={() => onOpen(group.id, part.id)}
								>
									<Dashicon icon={part.icon || 'admin-generic'} />
									<span>{part.label}</span>
									{part.badge ? <em>{part.badge}</em> : null}
								</button>
							</li>
						))}
					</ul>
				</div>
			))}
		</nav>
	);
}
