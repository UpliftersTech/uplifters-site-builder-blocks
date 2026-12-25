import apiFetch from '@wordpress/api-fetch';
import { useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';

import { cn, confirmed, Dashicon, SectionHeading } from '../dashboard-header';
import { ControlsTransfer } from './settings-transfer';
import { SavedSetups } from './saved-setups';

/*
 * The Settings page: how the site looks, what applies to every app and
 * block, Import & export with saved setups, and the change history, under
 * plain headings.
 *
 * The change history (ChangeHistory, change-history.php) lists every
 * change made from the dashboard, newest first: settings saved, saved setups
 * used, Launch, setups. Restore puts a change's settings back as they
 * were before it, and is listed itself, so it can be restored too. Setups
 * are undone with their own Undo. Styled by change-history.css.
 */

/*
 * Look's parts, in order: the Site Editor's Identity and Styles (SiteLook)
 * beside the plugin's own brand colors, font and width. A part may hold
 * several sections; its id is the first's, for links.
 */
const LOOK = [
	{ sections: ['site-identity'] },
	{ sections: ['site-style'] },
	{ sections: ['brand-colors', 'theme-colors'], label: __('Colors', 'uplifters-site-builder-blocks') },
	{ sections: ['brand-font', 'theme-fonts'], label: __('Fonts', 'uplifters-site-builder-blocks') },
	{ sections: ['site-layout'] },
];

/** Where each other plugin-wide section goes; any other joins "More". */
const PLACES = {
	...Object.fromEntries(LOOK.flatMap((part) => part.sections).map((id) => [id, 'look'])),
	'plugin-data': 'data',
	'design-lock': 'data',
};

/**
 * The Settings page's groups.
 *
 * @param {Object} data     Dashboard data.
 * @param {Array}  sections Every settings section.
 * @return {Array} Groups for FormScreen.
 */
export function buildSettingsGroups(data, sections) {
	const own = sections.filter((section) => 'settings' === section.tab);
	const part = (section) => ({ id: section.id, label: section.title, icon: section.icon, section });
	const look = LOOK.map(({ sections: ids, label }) => {
		const held = ids.map((id) => own.find((section) => section.id === id)).filter(Boolean);

		if (!held.length) { return null; }

		return 1 === held.length ? part(held[0]) : { id: held[0].id, label: label || held[0].title, icon: held[0].icon, sections: held };
	}).filter(Boolean);
	const inPlace = (place) => own.filter((section) => (PLACES[section.id] || 'more') === place).map(part);

	return [
		{ id: 'look', label: __('Look', 'uplifters-site-builder-blocks'), parts: look },
		{ id: 'more', label: __('More', 'uplifters-site-builder-blocks'), parts: inPlace('more') },
		{
			id: 'data',
			label: __('Data & safety', 'uplifters-site-builder-blocks'),
			parts: [
				...inPlace('data'),
				{
					id: 'transfer',
					label: __('Import & export', 'uplifters-site-builder-blocks'),
					icon: 'migrate',
					content: (
						<>
							<ControlsTransfer />
							<SavedSetups setups={data.savedSetups} />
						</>
					),
				},
				{ id: 'history', label: __('History', 'uplifters-site-builder-blocks'), icon: 'backup', badge: data.history.length ? String(data.history.length) : '', content: <ChangeHistory entries={data.history} /> },
			],
		},
	].filter((group) => group.parts.length);
}

/** Each kind of change: its icon. */
const KIND_ICONS = {
	settings: 'admin-settings',
	launch: 'megaphone',
	'saved-setup': 'portfolio',
	restore: 'backup',
	setup: 'superhero-alt',
};

/**
 * The change history.
 *
 * @param {Object} props
 * @param {Array}  props.entries From PHP, newest first.
 * @param {number} props.limit   Show only the newest few (Home).
 */
export function ChangeHistory({ entries: initial = [], limit = 0 }) {
	const [entries, setEntries] = useState(initial);
	const [busy, setBusy] = useState('');
	const [notice, setNotice] = useState(null);
	const shown = limit ? entries.slice(0, limit) : entries;

	const restore = async (entry) => {
		if (!confirmed(sprintf(
			/* translators: %s: what the change was, e.g. "Settings saved". */
			__('Restore everything "%s" changed to how it was before? This is kept in the history too, so you can change your mind.', 'uplifters-site-builder-blocks'),
			entry.title
		))) {
			return;
		}

		setBusy(entry.id);
		setNotice(null);

		try {
			const result = await apiFetch({ path: '/uplifters-site-builder-blocks/v1/history/restore', method: 'POST', data: { id: entry.id } });

			setEntries(result.entries || []);
			setNotice({ tone: 'ok', text: __('Restored. Reloading so every page shows it…', 'uplifters-site-builder-blocks') });
			window.setTimeout(() => window.location.reload(), 900);
		} catch (error) {
			setNotice({ tone: 'error', text: error?.message || __('Something went wrong. Please try again.', 'uplifters-site-builder-blocks') });
		}

		setBusy('');
	};

	const list = shown.length ? (
		<ol className="uplifters-site-builder-blocks-history">
			{shown.map((entry) => (
				<li key={entry.id} className={cn(`is-${entry.kind}`, entry.restored && 'is-restored')}>
					<span className="uplifters-site-builder-blocks-history-icon" aria-hidden="true"><Dashicon icon={KIND_ICONS[entry.kind] || 'admin-generic'} /></span>
					<div className="uplifters-site-builder-blocks-history-text">
						<strong>{entry.title}</strong>
						{entry.items.length ? <span className="uplifters-site-builder-blocks-history-items">{entry.items.join(' · ')}</span> : null}
						<small>
							<time dateTime={new Date(entry.time * 1000).toISOString()} title={entry.date}>{entry.ago}</time>
							{entry.user ? ` · ${entry.user}` : ''}
							{entry.restored ? ` · ${__('restored', 'uplifters-site-builder-blocks')}` : ''}
						</small>
					</div>
					{entry.restorable && !limit ? (
						<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" onClick={() => restore(entry)} disabled={'' !== busy}>
							<Dashicon icon="backup" />
							{busy === entry.id ? __('Restoring…', 'uplifters-site-builder-blocks') : __('Restore', 'uplifters-site-builder-blocks')}
						</button>
					) : null}
				</li>
			))}
		</ol>
	) : (
		<div className="uplifters-site-builder-blocks-empty is-compact">
			<Dashicon icon="backup" />
			<h3>{__('No changes yet', 'uplifters-site-builder-blocks')}</h3>
			<p>{__('Every change you make here is kept, and can be put back in one click.', 'uplifters-site-builder-blocks')}</p>
		</div>
	);

	if (limit) {
		return list;
	}

	return (
		<div className="uplifters-site-builder-blocks-settings-section">
			<SectionHeading title={__('History', 'uplifters-site-builder-blocks')}>
				{__('Every change made here, newest first. Restore puts a change\'s settings back as they were before it. Pages you edited in the editor are never touched.', 'uplifters-site-builder-blocks')}
			</SectionHeading>
			{notice ? <p className={cn('uplifters-site-builder-blocks-inline-notice', `is-${notice.tone}`)} role="status">{notice.text}</p> : null}
			{list}
		</div>
	);
}
