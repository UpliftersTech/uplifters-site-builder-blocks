import apiFetch from '@wordpress/api-fetch';
import { useEffect, useMemo, useRef, useState } from '@wordpress/element';
import { __, _n, sprintf } from '@wordpress/i18n';
import { addQueryArgs } from '@wordpress/url';
import { AnimatePresence, motion, Reorder, useDragControls } from 'motion/react';

import { cn, confirmed, Dashicon, EASE, SectionHeading, tell } from '../../dashboard-header';
import { SectionMarker } from '../settings-form';
import { SwitchNote } from './headers-footers';
import { changedLooks } from './looks';

/*
 * Templates → Menus: the site's menus (WordPress's own Navigation menus), as
 * lists of links: add a page, post, category or any address by typing, drag
 * or step a link up, down, in and out, rename it, and Save
 * (TemplatesMenus, templates-menus.php, reads and writes them).
 *
 * A link made here is the same block the Site Editor makes. A block that is
 * not a link, such as a search box, stays in its place and is only moved or
 * taken out. A menu's own inputs are not in the settings form: they have no
 * name, and Enter in one never saves the form.
 *
 * Each menu has an "In every header" switch, one menu at a time
 * (PartsEverywhere, parts-everywhere.php): on, every header's menu shows it,
 * the theme's and other plugins' headers included. The switch is the menus
 * settings section, saved by the form, so the tab is drawn as that section
 * (MenusSection). Styled by menus.css.
 */

const ROUTE = '/uplifters-site-builder-blocks/v1/templates/menu';
const MAX_DEPTH = 4;

let lastKey = 0;

/**
 * Items with a key each, for the list to follow them as they move.
 *
 * @param {Array} items Menu items.
 * @return {Array} The same items, each with a key.
 */
const withKeys = (items) => items.map((item) => ({ ...item, key: ++lastKey, children: withKeys(item.children || []) }));

/**
 * Items as PHP takes them.
 *
 * @param {Array} items Menu items with keys.
 * @return {Array} The items without their keys.
 */
const forSaving = (items) => items.map(({ key, children, ...item }) => ({ ...item, children: forSaving(children || []) }));

/**
 * Every item, changed by a function that takes a list and returns one.
 *
 * @param {Array}    items  Menu items.
 * @param {Function} change Takes a list of items and returns one.
 * @return {Array} The items, every list changed.
 */
const inEveryList = (items, change) => change(items.map((item) => (item.children.length ? { ...item, children: inEveryList(item.children, change) } : item)));

const replaceItem = (items, key, next) => inEveryList(items, (list) => list.flatMap((item) => (item.key === key ? next(item) : [item])));

const height = (item) => 1 + Math.max(0, ...item.children.map(height));

const countLinks = (items) => items.reduce((count, item) => count + 1 + countLinks(item.children || []), 0);

const hasBlank = (items) => items.some((item) => (['link', 'home'].includes(item.kind) && !item.label.trim()) || hasBlank(item.children));

/**
 * The list with an item moved.
 *
 * @param {Array}  items Items.
 * @param {number} key   Item's key.
 * @param {string} way   up, down, in (under the one above) or out (beside the one it is under).
 * @return {Array} Items.
 */
function moveItem(items, key, way) {
	const index = items.findIndex((item) => item.key === key);

	if (-1 !== index) {
		const list = [...items];
		const [item] = list.splice(index, 1);

		if ('in' === way) {
			list[index - 1] = { ...list[index - 1], children: [...list[index - 1].children, item] };
		} else {
			list.splice('up' === way ? index - 1 : index + 1, 0, item);
		}

		return list;
	}

	return items.flatMap((item) => {
		if (!item.children.length) { return [item]; }

		const child = item.children.find((entry) => entry.key === key);

		if (child && 'out' === way) {
			return [{ ...item, children: item.children.filter((entry) => entry !== child) }, child];
		}

		return [{ ...item, children: moveItem(item.children, key, way) }];
	});
}

const holdEnter = (event) => {
	if ('Enter' === event.key) { event.preventDefault(); }
};

/**
 * One step button of a row.
 *
 * @param {Object}   props
 * @param {string}   props.icon     Dashicon.
 * @param {string}   props.label    What it does.
 * @param {boolean}  props.disabled Whether it can do it now.
 * @param {Function} props.onClick  Does it.
 */
function Step({ icon, label, disabled, onClick }) {
	return (
		<button type="button" title={label} aria-label={label} disabled={disabled} onClick={onClick}>
			<Dashicon icon={icon} />
		</button>
	);
}

/**
 * One item, with the items under it.
 *
 * @param {Object} props
 * @param {Object} props.item  Item.
 * @param {Array}  props.list  The list it is in.
 * @param {number} props.depth Its level.
 * @param {Object} props.act   { change, remove, move, setList, expand }.
 */
function MenuRow({ item, list, depth, act }) {
	const [open, setOpen] = useState(false);
	const controls = useDragControls();
	const index = list.indexOf(item);
	const above = list[index - 1];
	const named = ['link', 'home'].includes(item.kind);
	const name = item.label || __('this link', 'uplifters-site-builder-blocks');
	const icons = { link: 'admin-links', home: 'admin-home', pages: 'admin-page', other: 'block-default' };
	const canGoIn = ['link', 'pages'].includes(item.kind) && 'link' === above?.kind && depth + height(item) <= MAX_DEPTH;

	return (
		<Reorder.Item as="li" value={item} dragListener={false} dragControls={controls} className={cn('uplifters-site-builder-blocks-menu-item', `is-${item.kind}`)}>
			<div className="uplifters-site-builder-blocks-menu-row">
				<span
					className="uplifters-site-builder-blocks-menu-grip"
					aria-hidden="true"
					onPointerDown={(event) => {
						event.preventDefault();
						controls.start(event);
					}}
				>
					<Dashicon icon="menu" />
				</span>
				<span className="uplifters-site-builder-blocks-menu-icon" aria-hidden="true"><Dashicon icon={icons[item.kind] || icons.other} /></span>
				{named ? (
					<input
						type="text"
						className={cn('uplifters-site-builder-blocks-menu-label', !item.label.trim() && 'is-blank')}
						value={item.label}
						placeholder={__('Give it a name', 'uplifters-site-builder-blocks')}
						aria-label={__('Link text', 'uplifters-site-builder-blocks')}
						onChange={(event) => act.change(item.key, { label: event.target.value })}
						onKeyDown={holdEnter}
					/>
				) : <strong className="uplifters-site-builder-blocks-menu-label">{item.label}</strong>}
				{'link' === item.kind && item.what ? <em>{item.what}</em> : null}
				{'pages' === item.kind ? (
					<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" onClick={() => act.expand(item.key)}>
						{__('Choose which pages', 'uplifters-site-builder-blocks')}
					</button>
				) : null}
				<span className="uplifters-site-builder-blocks-menu-steps">
					<Step icon="arrow-up-alt2" label={sprintf(/* translators: %s: a menu link. */ __('Move %s up', 'uplifters-site-builder-blocks'), name)} disabled={0 === index} onClick={() => act.move(item.key, 'up')} />
					<Step icon="arrow-down-alt2" label={sprintf(/* translators: %s: a menu link. */ __('Move %s down', 'uplifters-site-builder-blocks'), name)} disabled={index === list.length - 1} onClick={() => act.move(item.key, 'down')} />
					<Step icon="arrow-left-alt2" label={sprintf(/* translators: %s: a menu link. */ __('Move %s out of the dropdown', 'uplifters-site-builder-blocks'), name)} disabled={1 === depth} onClick={() => act.move(item.key, 'out')} />
					<Step icon="arrow-right-alt2" label={above ? sprintf(/* translators: 1: a menu link; 2: the link above it. */ __('Put %1$s in a dropdown under %2$s', 'uplifters-site-builder-blocks'), name, above.label) : __('Put in a dropdown', 'uplifters-site-builder-blocks')} disabled={!canGoIn} onClick={() => act.move(item.key, 'in')} />
					{'link' === item.kind ? <Step icon={open ? 'arrow-up' : 'admin-generic'} label={sprintf(/* translators: %s: a menu link. */ __('More about %s', 'uplifters-site-builder-blocks'), name)} onClick={() => setOpen(!open)} /> : null}
					<Step icon="no-alt" label={sprintf(/* translators: %s: a menu link. */ __('Remove %s', 'uplifters-site-builder-blocks'), name)} onClick={() => act.remove(item)} />
				</span>
			</div>
			{open && 'link' === item.kind ? (
				<div className="uplifters-site-builder-blocks-menu-more">
					<label>
						<span>{__('Goes to', 'uplifters-site-builder-blocks')}</span>
						<input
							type="text"
							inputMode="url"
							value={item.url}
							onChange={(event) => act.change(item.key, { url: event.target.value, what: __('Link', 'uplifters-site-builder-blocks'), object: undefined })}
							onKeyDown={holdEnter}
						/>
					</label>
					<label className="uplifters-site-builder-blocks-menu-newtab">
						<input type="checkbox" checked={Boolean(item.newTab)} onChange={(event) => act.change(item.key, { newTab: event.target.checked })} />
						{__('Open in a new tab', 'uplifters-site-builder-blocks')}
					</label>
				</div>
			) : null}
			{item.children.length ? <MenuList items={item.children} depth={depth + 1} act={act} onOrder={(next) => act.change(item.key, { children: next })} /> : null}
		</Reorder.Item>
	);
}

/**
 * One level of a menu.
 *
 * @param {Object}   props
 * @param {Array}    props.items   Items.
 * @param {number}   props.depth   Level.
 * @param {Object}   props.act     Actions.
 * @param {Function} props.onOrder Takes the items in a new order.
 */
function MenuList({ items, depth, act, onOrder }) {
	return (
		<Reorder.Group as="ol" axis="y" values={items} onReorder={onOrder} className={cn('uplifters-site-builder-blocks-menu-list', 1 < depth && 'is-sub')}>
			{items.map((item) => <MenuRow key={item.key} item={item} list={items} depth={depth} act={act} />)}
		</Reorder.Group>
	);
}

/**
 * Adds links by typing: what the site has by that name, or the address
 * itself.
 *
 * @param {Object}   props
 * @param {Array}    props.pages Pages, as items, offered before typing.
 * @param {Function} props.onAdd Adds an item.
 */
function AddLink({ pages, onAdd }) {
	const [query, setQuery] = useState('');
	const [found, setFound] = useState([]);
	const [focused, setFocused] = useState(false);
	const box = useRef(null);
	const words = query.trim();

	useEffect(() => {
		if (words.length < 2) {
			setFound([]);
			return undefined;
		}

		let current = true;
		const timer = window.setTimeout(() => {
			Promise.all(['post', 'term'].map((type) => apiFetch({ path: addQueryArgs('/wp/v2/search', { search: words, type, per_page: 6 }) }).catch(() => [])))
				.then(([posts, terms]) => {
					if (!current) { return; }

					const read = (kind) => (result) => ({
						ref: '',
						kind: 'link',
						label: new window.DOMParser().parseFromString(result.title || '', 'text/html').body.textContent,
						url: result.url,
						newTab: false,
						// The kind's own slug, unless it has a plainer name.
						what: { page: __('Page', 'uplifters-site-builder-blocks'), post: __('Post', 'uplifters-site-builder-blocks'), category: __('Category', 'uplifters-site-builder-blocks'), post_tag: __('Tag', 'uplifters-site-builder-blocks'), product: __('Product', 'uplifters-site-builder-blocks'), product_cat: __('Product category', 'uplifters-site-builder-blocks') }[result.subtype] || result.subtype.replace(/_/g, ' '),
						object: { id: result.id, kind, type: result.subtype },
						children: [],
					});

					setFound([...posts.map(read('post-type')), ...terms.map(read('taxonomy'))]);
				});
		}, 220);

		return () => {
			current = false;
			window.clearTimeout(timer);
		};
	}, [words]);

	const address = /^(https?:\/\/|\/|#|mailto:|tel:)/i.test(words) || /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(words);
	const custom = {
		ref: '',
		kind: 'link',
		label: words.replace(/^(https?:\/\/(www\.)?|mailto:|tel:|#|\/)/i, '').replace(/\/$/, '') || words,
		url: /^(https?:\/\/|\/|#|mailto:|tel:)/i.test(words) ? words : `https://${words}`,
		newTab: false,
		what: __('Link', 'uplifters-site-builder-blocks'),
		children: [],
	};
	let options = words ? found : pages.slice(0, 8);

	if (address) { options = [custom, ...found]; }

	const add = (item) => {
		onAdd({ ...item, children: [] });
		setQuery('');
		setFound([]);
		// The list would cover Save; typing or a click brings it back.
		setFocused(false);
	};

	return (
		<div
			ref={box}
			className="uplifters-site-builder-blocks-menu-add"
			onFocus={() => setFocused(true)}
			onBlur={(event) => {
				if (!box.current?.contains(event.relatedTarget)) { setFocused(false); }
			}}
		>
			<Dashicon icon="plus-alt2" />
			<input
				type="text"
				value={query}
				placeholder={__('Add a page, post, category or web address…', 'uplifters-site-builder-blocks')}
				aria-label={__('Add a link', 'uplifters-site-builder-blocks')}
				onChange={(event) => {
					setQuery(event.target.value);
					setFocused(true);
				}}
				onClick={() => setFocused(true)}
				onKeyDown={(event) => {
					if ('Enter' === event.key) {
						event.preventDefault();

						if (words && options[0]) { add(options[0]); }
					}

					if ('Escape' === event.key) { setFocused(false); }
				}}
			/>
			{focused && options.length ? (
				<ul>
					{options.map((item) => (
						<li key={`${item.object?.kind || ''}${item.object?.id || item.url}`}>
							<button type="button" onClick={() => add(item)}>
								<strong>{item.label}</strong>
								<em>{item.what}</em>
							</button>
						</li>
					))}
				</ul>
			) : null}
		</div>
	);
}

/**
 * One menu: its row, and its editor once opened.
 *
 * @param {Object}   props
 * @param {Object}   props.menu     Menu from PHP; id 0 is one not made yet.
 * @param {Array}    props.pages    Pages, as items.
 * @param {boolean}  props.open     Whether its editor is open.
 * @param {Function} props.onToggle Opens or closes it.
 * @param {Function} props.onSaved  Takes the menus after saving.
 * @param {Function} props.onDelete Deletes it.
 * @param {Object}   props.pick     The "In every header" switch: { value, set }, or none.
 */
function Menu({ menu, pages, open, onToggle, onSaved, onDelete, pick = null }) {
	const [title, setTitle] = useState(menu.title);
	const [items, setItems] = useState(() => withKeys(menu.items));
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const [saved, setSaved] = useState(0);
	const stored = useMemo(() => JSON.stringify([menu.title, forSaving(withKeys(menu.items))]), [menu]);
	const dirty = 0 === menu.id || JSON.stringify([title, forSaving(items)]) !== stored;

	useEffect(() => {
		setTitle(menu.title);
		setItems(withKeys(menu.items));
	}, [menu]);

	useEffect(() => {
		if (!dirty || 0 === menu.id) { return undefined; }

		const warn = (event) => event.preventDefault();

		window.addEventListener('beforeunload', warn);

		return () => window.removeEventListener('beforeunload', warn);
	}, [dirty, menu.id]);

	useEffect(() => {
		if (!saved) { return undefined; }

		const timer = window.setTimeout(() => setSaved(0), 2000);

		return () => window.clearTimeout(timer);
	}, [saved]);

	const act = {
		change: (key, next) => setItems((list) => replaceItem(list, key, (item) => [{ ...item, ...next }])),
		move: (key, way) => setItems((list) => moveItem(list, key, way)),
		expand: (key) => setItems((list) => replaceItem(list, key, () => withKeys(pages))),
		remove: (item) => {
			if (!item.children.length || confirmed(__('Remove this link and the ones under it?', 'uplifters-site-builder-blocks'))) {
				setItems((list) => replaceItem(list, item.key, () => []));
			}
		},
	};

	const save = async () => {
		setBusy(true);
		setError('');

		try {
			const result = await apiFetch({ path: ROUTE, method: 'POST', data: { id: menu.id, title, hash: menu.hash, items: forSaving(items) } });

			setSaved(Date.now());
			changedLooks();
			onSaved(result);
		} catch (problem) {
			setError(problem?.message || __('Something went wrong. Please try again.', 'uplifters-site-builder-blocks'));
		}

		setBusy(false);
	};

	const count = countLinks(menu.items);
	// While a menu is on for every header, the headers show it and no other.
	const taken = Boolean(pick?.title);
	const everywhere = taken && menu.id === pick.value;
	const headers = menu.headers || [];
	const elsewhere = taken ? menu.usedBy.filter((name) => !headers.includes(name)) : menu.usedBy;
	const places = everywhere ? [__('every header', 'uplifters-site-builder-blocks'), ...elsewhere] : elsewhere;
	const replaced = taken && !everywhere && headers.length > 0;

	return (
		<motion.article layout="position" className={cn('uplifters-site-builder-blocks-menu', open && 'is-open')} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.3, ease: EASE }}>
			<div className="uplifters-site-builder-blocks-menu-top">
				<button type="button" className="uplifters-site-builder-blocks-menu-head" aria-expanded={open} onClick={onToggle}>
					<span className="uplifters-site-builder-blocks-menu-head-icon" aria-hidden="true"><Dashicon icon="menu-alt3" /></span>
					<span className="uplifters-site-builder-blocks-menu-head-text">
						<strong>{0 === menu.id ? __('New menu', 'uplifters-site-builder-blocks') : menu.title}</strong>
						<small>
							{'pages' === menu.items[0]?.kind && 1 === menu.items.length
								? __('Lists all your pages', 'uplifters-site-builder-blocks')
								: sprintf(
									/* translators: %d: number of links. */
									_n('%d link', '%d links', count, 'uplifters-site-builder-blocks'),
									count
								)}
						</small>
					</span>
					{menu.id ? (
						<span className="uplifters-site-builder-blocks-hf-badges">
							{places.length ? (
								<span className="is-on">
									<Dashicon icon="visibility" />
									{sprintf(
										/* translators: %s: names of headers, footers and templates, or "every header". */
										__('In: %s', 'uplifters-site-builder-blocks'),
										places.join(', ')
									)}
								</span>
							) : null}
							{replaced ? (
								<span className="is-off">
									<Dashicon icon="randomize" />
									{sprintf(
										/* translators: %s: a menu's name. */
										__('Replaced in headers by %s', 'uplifters-site-builder-blocks'),
										pick.title
									)}
								</span>
							) : null}
							{!places.length && !replaced ? (
								<span className="is-off"><Dashicon icon="hidden" />{__('Not in any header or footer yet', 'uplifters-site-builder-blocks')}</span>
							) : null}
						</span>
					) : null}
					<Dashicon icon="arrow-down-alt2" />
				</button>
				{pick && menu.id ? (
					<label className="uplifters-site-builder-blocks-hf-everywhere" htmlFor={`uplifters-site-builder-blocks-menu-everywhere-${menu.id}`}>
						<span>{__('In every header', 'uplifters-site-builder-blocks')}</span>
						<span className="uplifters-site-builder-blocks-switch">
							<input type="checkbox" id={`uplifters-site-builder-blocks-menu-everywhere-${menu.id}`} checked={everywhere} onChange={(event) => pick.set(event.target.checked ? menu.id : 0)} />
							<span className="uplifters-site-builder-blocks-slider" />
						</span>
					</label>
				) : null}
			</div>

			{open ? (
				<div className="uplifters-site-builder-blocks-menu-body">
					<label className="uplifters-site-builder-blocks-menu-title">
						<span>{__('Name (only you see it)', 'uplifters-site-builder-blocks')}</span>
						<input type="text" value={title} onChange={(event) => setTitle(event.target.value)} onKeyDown={holdEnter} />
					</label>

					{items.length ? <MenuList items={items} depth={1} act={act} onOrder={setItems} /> : (
						<p className="uplifters-site-builder-blocks-menu-empty">{__('No links yet. Add the first one below.', 'uplifters-site-builder-blocks')}</p>
					)}

					<AddLink pages={pages} onAdd={(item) => setItems((list) => [...list, ...withKeys([item])])} />

					{error ? <p className="uplifters-site-builder-blocks-menu-error" role="alert"><Dashicon icon="warning" />{error}</p> : null}

					<div className="uplifters-site-builder-blocks-menu-foot">
						<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-primary" onClick={save} disabled={busy || !dirty || hasBlank(items)}>
							{busy ? __('Saving…', 'uplifters-site-builder-blocks') : __('Save menu', 'uplifters-site-builder-blocks')}
						</button>
						{dirty && menu.id ? (
							<button
								type="button"
								className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-ghost"
								onClick={() => {
									setTitle(menu.title);
									setItems(withKeys(menu.items));
									setError('');
								}}
							>
								{__('Discard changes', 'uplifters-site-builder-blocks')}
							</button>
						) : null}
						{saved && !dirty ? <span className="uplifters-site-builder-blocks-ship-notice is-ok" role="status"><Dashicon icon="yes" />{__('Saved', 'uplifters-site-builder-blocks')}</span> : null}
						<span className="uplifters-site-builder-blocks-menu-foot-end">
							{menu.id ? <a className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-ghost" href={menu.editUrl}>{__('Open in the Site Editor', 'uplifters-site-builder-blocks')}</a> : null}
							<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-ghost" onClick={onDelete}>
								{menu.id ? __('Delete', 'uplifters-site-builder-blocks') : __('Cancel', 'uplifters-site-builder-blocks')}
							</button>
						</span>
					</div>
				</div>
			) : null}
		</motion.article>
	);
}

/**
 * The tab as the menus settings section: the menus with their switches, and
 * the menu switched on, which the form sends.
 *
 * @param {Object}   props
 * @param {Object}   props.section  The section, with { data } as mn.
 * @param {Object}   props.state    The form's values.
 * @param {Function} props.setValue Changes a value.
 */
export function MenusSection({ section, state, setValue }) {
	const field = section.fields.find((item) => 'menu' === item.id);
	const key = `${section.id}.menu`;
	const value = Number(state.values[key]) || 0;

	return (
		<>
			<SectionMarker section={section} state={state} />
			{field ? <input type="hidden" name={field.name} value={value} /> : null}
			<Menus {...section.mn} pick={field ? { value, set: (id) => setValue(key, id) } : null} />
		</>
	);
}

/**
 * @param {Object} props
 * @param {Object} props.data The Templates app's data.
 * @param {Object} props.pick The "In every header" switch, when the tab is a section.
 */
export function Menus({ data, pick = null }) {
	const [menus, setMenus] = useState(data.menus.list);
	const [open, setOpen] = useState(1 === data.menus.list.length ? data.menus.list[0].id : null);
	const [draft, setDraft] = useState(null);

	const toggle = (id) => setOpen(open === id ? null : id);
	// The menu on for every header, with its name for the others to say so; none once it is deleted.
	const picked = pick && menus.find((menu) => menu.id === pick.value);
	const switches = pick ? { ...pick, title: picked ? picked.title : '' } : null;

	const remove = async (menu) => {
		const shows = picked === menu ? [__('every header', 'uplifters-site-builder-blocks'), ...menu.usedBy.filter((name) => !(menu.headers || []).includes(name))] : menu.usedBy;
		const text = shows.length ?
			/* translators: 1: a menu's name; 2: names of headers, footers and templates, or "every header". */
			__('Delete the menu "%1$s"? It shows in: %2$s. They will show another menu or your pages instead.', 'uplifters-site-builder-blocks') :
			/* translators: %1$s: a menu's name. */
			__('Delete the menu "%1$s"?', 'uplifters-site-builder-blocks');

		if (!confirmed(sprintf(text, menu.title, shows.join(', ')))) { return; }

		try {
			await apiFetch({ path: `/wp/v2/navigation/${menu.id}`, method: 'DELETE' });
			changedLooks();

			if (pick && pick.value === menu.id) { pick.set(0); }

			setMenus((list) => list.filter((item) => item.id !== menu.id));
		} catch (error) {
			tell(error?.message || __('Something went wrong. Please try again.', 'uplifters-site-builder-blocks'));
		}
	};

	return (
		<div className="uplifters-site-builder-blocks-menus">
			<SectionHeading title={__('Menus', 'uplifters-site-builder-blocks')}>
				{__('The links in your headers and footers. Change a menu once and every header that shows it follows.', 'uplifters-site-builder-blocks')}
			</SectionHeading>

			{data.blockTheme ? null : (
				<p className="uplifters-site-builder-blocks-library-note">
					<Dashicon icon="info-outline" />
					<span>
						{__('Your theme draws its menus itself.', 'uplifters-site-builder-blocks')}{' '}
						<a href={data.classicMenus}>{__('Change them under Appearance → Menus', 'uplifters-site-builder-blocks')}</a>{'. '}
						{__('The menus here are for the Navigation Menu block.', 'uplifters-site-builder-blocks')}
					</span>
				</p>
			)}

			{pick && data.blockTheme && menus.length ? (
				<SwitchNote
					lines={[
						[__('In every header:', 'uplifters-site-builder-blocks'), __('replaces the menu in every header, your theme\'s and other plugins\' too. One menu at a time. Switch it off to bring theirs back.', 'uplifters-site-builder-blocks')],
					]}
				/>
			) : null}

			<AnimatePresence initial={false}>
				{draft ? (
					<Menu
						key="new"
						menu={draft}
						pages={data.menus.pages}
						open
						onToggle={() => setDraft(null)}
						onSaved={(result) => {
							const known = menus.map((menu) => menu.id);

							setDraft(null);
							setMenus(result.list);
							setOpen(result.list.find((menu) => !known.includes(menu.id))?.id || null);
						}}
						onDelete={() => setDraft(null)}
					/>
				) : null}
				{menus.map((menu) => (
					<Menu
						key={menu.id}
						menu={menu}
						pages={data.menus.pages}
						open={open === menu.id}
						onToggle={() => toggle(menu.id)}
						// Only this menu's own: another may be open with changes not saved yet.
						onSaved={(result) => setMenus((list) => list.map((item) => (item.id === menu.id ? result.list.find((next) => next.id === menu.id) || item : item)))}
						onDelete={() => remove(menu)}
						pick={switches}
					/>
				))}
			</AnimatePresence>

			{draft ? null : (
				<button
					type="button"
					className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary uplifters-site-builder-blocks-menus-new"
					onClick={() => setDraft({ id: 0, title: __('Main menu', 'uplifters-site-builder-blocks'), hash: '', items: [], usedBy: [], headers: [], editUrl: '' })}
				>
					<Dashicon icon="plus-alt2" />
					{__('New menu', 'uplifters-site-builder-blocks')}
				</button>
			)}
		</div>
	);
}
