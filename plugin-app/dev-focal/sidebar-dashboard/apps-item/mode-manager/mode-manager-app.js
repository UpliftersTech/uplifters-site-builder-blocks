import { useEffect, useRef, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';

import { cn, Dashicon, SectionHeading } from '../../dashboard-header';
import { SectionMarker } from '../settings-form';

/*
 * Apps → Coming Soon & Maintenance. PHP describes the section
 * (ModuleModeManager::section(), in this folder). The tab is
 * drawn so it can be used without reading. One column, top to bottom:
 *
 *   - the pages visitors see: a row per site mode (Coming Soon,
 *     Maintenance, Under Construction, Private), each with its page, picked
 *     from the mode's own (two each, one for Private), Edit, Preview and
 *     Active, which switches that mode on. Only one can be on: the mode is
 *     a single value, and unticking Active turns it off;
 *   - Store Mode: Holiday, greyed out without WooCommerce.
 *
 * The mode travels in one hidden input, so it posts even while no row is
 * Active (Off). The Active boxes carry no name. Every other input is always
 * in the form, folded or not, so a save never drops a value.
 *
 * Styled by mode-manager-app.css, on top of the card
 * styles in settings-form.css. Pictures are CSS and dashicons, no images.
 *
 * The settings form (dashboard-form.js) holds the values and the form and hands
 * them in, so one Save still sends this tab together with every other part.
 * PHP sends the section whether the module is on or off, and
 * ModeManagerSection follows the switch as it stands in the form, saved or
 * not: switched on, ModeManagerTab shows at once; switched off,
 * ModeManagerOff, with no inputs, so nothing of the section is saved.
 * dashboard-controller.js hands ModeManagerSection to the settings form in
 * `sectionTabs`, with ModeManagerSwitch, the module's own switch, over it as
 * the part's lead.
 */

const PAGE_STATUS_LABELS = {
	draft: __('Draft', 'uplifters-site-builder-blocks'),
	private: __('Private', 'uplifters-site-builder-blocks'),
};

/*
 * The site modes in the order their rows are listed, with the field that
 * holds each one's page (ModuleModeManager::PAGE_FIELDS), and the badge
 * between its page and Edit: a dashicon, a few words on what the mode does,
 * and a longer line for the tooltip.
 */
const PAGE_ROWS = [
	{
		mode: 'coming-soon',
		field: 'coming_soon_page',
		icon: 'clock',
		note: __('Pre-launch', 'uplifters-site-builder-blocks'),
		hint: __('Visitors see this page until you launch. Search engines are asked not to index it.', 'uplifters-site-builder-blocks'),
	},
	{
		mode: 'maintenance',
		field: 'maintenance_page',
		icon: 'admin-tools',
		note: __('Back shortly', 'uplifters-site-builder-blocks'),
		hint: __('Visitors see this page while you fix the site. Search engines are told to come back later (503).', 'uplifters-site-builder-blocks'),
	},
	{
		mode: 'under-construction',
		field: 'under_construction_page',
		icon: 'hammer',
		note: __('Being built', 'uplifters-site-builder-blocks'),
		hint: __('Visitors see this page while the site is built. Search engines are asked not to index it.', 'uplifters-site-builder-blocks'),
	},
	{
		mode: 'private',
		field: 'private_page',
		icon: 'lock',
		note: __('Team only', 'uplifters-site-builder-blocks'),
		hint: __('Only administrators, editors and authors see the site. Everyone else sees this page.', 'uplifters-site-builder-blocks'),
	},
];

/*
 * The query argument a Preview link takes for the page its row has picked
 * (ModuleModeManager::PREVIEW_PAGE_ARG), 0 for none.
 */
const PREVIEW_PAGE_ARG = 'uplifters_site_builder_blocks_mode_manager_preview_page';

/**
 * A row's Preview link, opening the page the row has picked, saved or not.
 *
 * @param {string} url    The mode's preview link, from PHP.
 * @param {number} pageId Page picked in the row, or 0.
 * @return {string} Link.
 */
function previewUrl(url, pageId) {
	try {
		const link = new window.URL(url);

		link.searchParams.set(PREVIEW_PAGE_ARG, String(pageId));

		return link.toString();
	} catch {
		return url;
	}
}

/**
 * A Y-m-d date as the browser would write it, for the notice preview.
 *
 * @param {string} value Y-m-d.
 * @return {string} Readable date, or ''.
 */
function readableDate(value) {
	const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');

	if (!parts) {
		return '';
	}

	return new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
}

/*
 * The switch as it stands in the form, saved or not, so the tab under it
 * can follow it at once. The page draws one Coming Soon & Maintenance switch, so one
 * value does.
 */
const switchListeners = new Set();
let switchOn = null;

function publishSwitch(on) {
	switchOn = on;
	switchListeners.forEach((listener) => listener(on));
}

/**
 * @param {boolean} initial Whether the switch starts on, before it is touched.
 * @return {boolean} Whether the switch is on now.
 */
function useSwitchOn(initial) {
	const [on, setOn] = useState(() => (null === switchOn ? initial : switchOn));

	useEffect(() => {
		switchListeners.add(setOn);

		return () => {
			switchListeners.delete(setOn);
		};
	}, []);

	return on;
}

/**
 * The Coming Soon & Maintenance switch, at the top of its tab whether the module is on or
 * off. It posts with the settings form; PHP saves it in
 * SidebarMenuRegister::save_module_settings().
 *
 * A link can point at it (Home's Enable button does, with the URL's module
 * argument): while it is named and this tab is in view, the card is scrolled
 * to, outlined and its switch focused.
 *
 * @param {Object}  props
 * @param {Object}  props.product   Coming Soon & Maintenance, from PHP (DashboardApps).
 * @param {boolean} props.highlight Whether the URL points at this switch.
 * @param {boolean} props.visible   Whether this tab is the one in view.
 */
export function ModeManagerSwitch({ product, highlight = false, visible = false }) {
	const [enabled, setEnabled] = useState(Boolean(product.enabled));
	const cardRef = useRef(null);
	const inputId = `uplifters-site-builder-blocks-toggle-module-${product.id}`;

	useEffect(() => {
		const card = visible && highlight ? cardRef.current : null;
		if (!card) { return; }

		card.scrollIntoView({ block: 'center', behavior: 'smooth' });

		const input = card.querySelector('input:not([disabled])');
		if (input) { input.focus({ preventScroll: true }); }
	}, [visible, highlight]);

	return (
		<div
			ref={cardRef}
			className={cn(
				'uplifters-site-builder-blocks-settings-card',
				'uplifters-site-builder-blocks-mode-manager-switch',
				`uplifters-site-builder-blocks-product-${product.id}`,
				highlight && 'is-highlighted'
			)}
		>
			{/* Tells PHP this switch was in the form, so unchecked means "off". */}
			<input type="hidden" name="uplifters_site_builder_blocks_modules_present[]" value={product.id} />

			<div className="uplifters-site-builder-blocks-toggle-container">
				<div className="uplifters-site-builder-blocks-mode-manager-switch-name">
					<span className="uplifters-site-builder-blocks-mode-manager-switch-icon" aria-hidden="true"><Dashicon icon={product.icon} /></span>
					<div>
						<h3 className="uplifters-site-builder-blocks-toggle-label">
							{ __(
								'Coming Soon & Maintenance switch',
								'uplifters-site-builder-blocks'
							) }
						</h3>
						{ product.description ? (
							<p className="uplifters-site-builder-blocks-toggle-desc">
								{ product.description }
							</p>
						) : null }
						{ ! product.available && product.notice ? (
							<p className="uplifters-site-builder-blocks-toggle-desc uplifters-site-builder-blocks-mode-manager-switch-notice">
								{ product.notice }
							</p>
						) : null }
					</div>
				</div>

				<label className="uplifters-site-builder-blocks-switch" htmlFor={inputId}>
					{/* A module that is unavailable carries no value to lose, so
					    here the disabled attribute is exactly right. */}
					<input
						type="checkbox"
						name="uplifters_site_builder_blocks_module_enabled[]"
						id={inputId}
						value={product.id}
						aria-label={product.label}
						disabled={!product.available}
						checked={product.available && enabled}
						onChange={(event) => {
							setEnabled(event.target.checked);
							publishSwitch(event.target.checked);
						}}
					/>
					<span className="uplifters-site-builder-blocks-slider" />
				</label>
			</div>
		</div>
	);
}

/**
 * Products → Coming Soon & Maintenance's section: the settings while the switch is on,
 * the note while it is off, swapped the moment the switch is clicked.
 *
 * @param {Object} props
 * @param {Object} props.product Coming Soon & Maintenance, from PHP (DashboardApps).
 */
export function ModeManagerSection({ product = {}, ...props }) {
	const on = useSwitchOn(Boolean(product.available && product.enabled));

	return on ? <ModeManagerTab {...props} /> : <ModeManagerOff />;
}

/**
 * Products → Coming Soon & Maintenance while the switch is off. Under its switch the tab
 * only says what switching it on gives. It holds no inputs of its own.
 */
export function ModeManagerOff() {
	return (
		<div
			className="uplifters-site-builder-blocks-settings-section"
			id="uplifters-site-builder-blocks-settings-mode-manager"
		>
			<SectionHeading
				title={ __(
					'Coming Soon & Maintenance is switched off.',
					'uplifters-site-builder-blocks'
				) }
			>
				{ __(
					'Switch it on above and save to work on it.',
					'uplifters-site-builder-blocks'
				) }
			</SectionHeading>
		</div>
	);
}

/**
 * @param {Object}   props
 * @param {Object}   props.section  The mode-manager section, as sent by PHP.
 * @param {Object}   props.state    the form's values, keyed section.field.
 * @param {Function} props.setValue Stores a value under its key.
 */
export function ModeManagerTab({ section, state, setValue }) {
	const fields = Array.isArray(section.fields) ? section.fields : [];
	const links = Array.isArray(section.links) ? section.links : [];
	const field = (id) => fields.find((item) => item.id === id);
	const modeField = field('mode');
	const rows = PAGE_ROWS.map((row) => ({ ...row, pageField: field(row.field) })).filter((row) => row.pageField);

	if (!modeField || !rows.length) {
		return null;
	}

	const key = (id) => `${section.id}.${id}`;
	const domId = (id) => `uplifters-site-builder-blocks-setting-${section.id}-${id}`.replace(/_/g, '-');
	const value = (id) => state.values[key(id)];

	const mode = String(value('mode') ?? modeField.default);
	const setMode = (next) => setValue(key('mode'), next);

	const holidayField = field('holiday');
	const wooMet = !holidayField || !holidayField.requires || holidayField.requires.met;

	return (
		<div
			className="uplifters-site-builder-blocks-settings-section uplifters-site-builder-blocks-mode-manager-section"
			id={ `uplifters-site-builder-blocks-settings-${ section.id }` }
		>
			{ /* Set by PHP: a Coming Soon & Maintenance page that is also the site's front
			    page or posts page, which stays open to everyone. */ }
			{ ( Array.isArray( section.warnings ) ? section.warnings : [] ).map(
				( warning ) => (
					<div
						key={ warning.message }
						className="uplifters-site-builder-blocks-mode-manager-warning"
						role="status"
					>
						<Dashicon icon="warning" />
						<p>
							{ warning.message }
							{ warning.url ? (
								<>
									{ ' ' }
									<a href={ warning.url }>
										{ warning.label }
									</a>
								</>
							) : null }
						</p>
					</div>
				)
			) }

			<SectionMarker section={section} state={state} />
			{ /* The site mode itself, Off included. */ }
			<input type="hidden" name={ modeField.name } value={ mode } />

			<div className="uplifters-site-builder-blocks-mode-manager">
				<section className="uplifters-site-builder-blocks-settings-card uplifters-site-builder-blocks-mode-manager-group uplifters-site-builder-blocks-mode-manager-pages" aria-labelledby={`${domId('mode')}-label`}>
					<PagePanel
						rows={rows}
						id={domId('mode')}
						title={modeField.label}
						domId={domId}
						mode={mode}
						value={(row) => Number(value(row.field)) || 0}
						onChange={(row, next) => setValue(key(row.field), next)}
						setMode={setMode}
						previewLinks={links}
					/>
				</section>

				{holidayField ? (
					<HolidayGroup
						field={holidayField}
						messageField={field('holiday_message')}
						reopenField={field('holiday_reopen')}
						domId={domId}
						value={value}
						setValue={(id, next) => setValue(key(id), next)}
						wooMet={wooMet}
					/>
				) : null }
			</div>
		</div>
	);
}

/**
 * The pages a row lists: its mode's own, as PHP names them
 * (ModuleModeManager::PAGE_FIELDS), and no other.
 *
 * @param {Object} row A PAGE_ROWS entry with its pageField.
 * @return {Array} Pages.
 */
function rowPages(row) {
	return Array.isArray(row.pageField.options) ? row.pageField.options : [];
}

/**
 * One site mode's row: its name, then the page it shows, Edit, Preview and
 * Active on one line, Edit and Preview each an icon and a word, Active its
 * box and the word. The hidden input carries the page. The list holds the
 * mode's own pages only, two for Coming Soon, Maintenance and Under
 * Construction, one for Private, and starts with the first picked; it
 * offers "Select a page" only while none of them is. Edit opens the page
 * picked in the editor. Preview opens what visitors would get with the row
 * as it stands, saved or not: the page picked, or the mode's message
 * (Private: the login page) with none. Active switches the site mode to
 * this one, or off again; its box is drawn here, with the real checkbox
 * under it for the keyboard and screen readers.
 *
 * @param {Object}   props             Props.
 * @param {Object}   props.row         A PAGE_ROWS entry with its pageField.
 * @param {string}   props.id          The hidden input's id.
 * @param {number}   props.value       The ID of the page picked.
 * @param {boolean}  props.active      Whether this mode is the one on.
 * @param {Function} props.onChange    Called with the page ID picked.
 * @param {Function} props.onActive    Called with whether Active is ticked.
 * @param {Object}   props.previewLink The Preview link for this mode.
 */
function PageRow({ row, id, value, active, onChange, onActive, previewLink }) {
	const pages = rowPages(row);
	const selected = pages.find((page) => Number(page.id) === value);

	return (
		<div className={cn('uplifters-site-builder-blocks-mode-manager-page-item', `is-${row.mode}`, active && 'is-active')}>
			<label className="uplifters-site-builder-blocks-mode-manager-page-item-title" htmlFor={id}>{row.pageField.label}</label>
			<input type="hidden" name={row.pageField.name} value={value || ''} />

			<div className="uplifters-site-builder-blocks-mode-manager-page-row">
				<select
					className="uplifters-site-builder-blocks-select-control"
					id={id}
					value={selected ? String(value) : '0'}
					onChange={(event) => onChange(Number(event.target.value) || 0)}
				>
					{selected ? null : <option value="0">{__('— Select a page —', 'uplifters-site-builder-blocks')}</option>}
					{pages.map((page) => (
						<option key={page.id} value={String(page.id)}>
							{PAGE_STATUS_LABELS[page.status] ? `${page.title} (${PAGE_STATUS_LABELS[page.status]})` : page.title}
						</option>
					))}
				</select>

				{/* What the mode does, at a glance; the full line on hover. */}
				<span className="uplifters-site-builder-blocks-mode-manager-page-note" title={row.hint}>
					<Dashicon icon={row.icon} />
					{row.note}
				</span>

				{selected && selected.editUrl ? (
					<a className="uplifters-site-builder-blocks-mode-manager-link" href={selected.editUrl} target="_blank" rel="noopener noreferrer">
						<Dashicon icon="edit" />
						{__('Edit', 'uplifters-site-builder-blocks')}
					</a>
				) : (
					<button type="button" className="uplifters-site-builder-blocks-mode-manager-link" disabled title={__('Pick a page to edit.', 'uplifters-site-builder-blocks')}>
						<Dashicon icon="edit" />
						{__('Edit', 'uplifters-site-builder-blocks')}
					</button>
				)}

				{previewLink ? (
					<a
						className="uplifters-site-builder-blocks-mode-manager-link uplifters-site-builder-blocks-mode-manager-preview"
						href={previewUrl(previewLink.url, value)}
						target={previewLink.newTab ? '_blank' : undefined}
						rel={previewLink.newTab ? 'noopener noreferrer' : undefined}
					>
						<Dashicon icon="visibility" />
						{previewLink.label}
					</a>
				) : (
					// No link while the module is switched on but not saved yet:
					// a preview needs it running.
					<button
						type="button"
						className="uplifters-site-builder-blocks-mode-manager-link uplifters-site-builder-blocks-mode-manager-preview"
						disabled
						title={__('Save to preview.', 'uplifters-site-builder-blocks')}
					>
						<Dashicon icon="visibility" />
						{__('Preview', 'uplifters-site-builder-blocks')}
					</button>
				)}

				{/* Not posted: the mode travels in ModeManagerTab's hidden input. */}
				<label className={cn('uplifters-site-builder-blocks-mode-manager-link', 'uplifters-site-builder-blocks-mode-manager-active', active && 'is-checked')} htmlFor={`${id}-active`}>
					<input type="checkbox" className="screen-reader-text" id={`${id}-active`} checked={active} onChange={(event) => onActive(event.target.checked)} />
					<span className="uplifters-site-builder-blocks-mode-manager-active-box" aria-hidden="true">
						{active ? <Dashicon icon="yes" /> : null}
					</span>
					{__('Active', 'uplifters-site-builder-blocks')}
				</label>
			</div>
		</div>
	);
}

/**
 * The pages visitors see, under the mode setting's name (Site Mode) and a
 * line saying what to do: a row per site mode, each picking one of the
 * mode's own pages, which PHP makes as drafts from the mode's designs.
 *
 * @param {Object}   props              Props.
 * @param {Array}    props.rows         The PAGE_ROWS entries.
 * @param {string}   props.id           The group's id.
 * @param {string}   props.title        The mode setting's name.
 * @param {Function} props.domId        Makes an input's id from its field.
 * @param {string}   props.mode         The mode on now, or off.
 * @param {Function} props.value        Reads a row's page ID.
 * @param {Function} props.onChange     Called with a row and the page picked for it.
 * @param {Function} props.setMode      Sets the mode that is on.
 * @param {Array}    props.previewLinks The Preview links, each carrying the mode it shows.
 */
function PagePanel({ rows, id, title, domId, mode, value, onChange, setMode, previewLinks }) {
	const drafts = rows.some((row) => {
		const selected = rowPages(row).find((page) => Number(page.id) === value(row));

		return selected && 'publish' !== selected.status;
	});

	// Each Preview link's flag carries the mode it previews.
	const previewFor = (rowMode) => previewLinks.find((link) => {
		try {
			return [...new window.URL(link.url).searchParams.values()].includes(rowMode);
		} catch {
			return false;
		}
	});

	return (
		<div className="uplifters-site-builder-blocks-mode-manager-page">
			<header className="uplifters-site-builder-blocks-mode-manager-group-head">
				<div>
					<h3 className="uplifters-site-builder-blocks-mode-manager-group-title" id={`${id}-label`}>{title}</h3>
					<p className="uplifters-site-builder-blocks-mode-manager-group-text">{__('Pick the page visitors see', 'uplifters-site-builder-blocks')}</p>
				</div>
			</header>

			<div className="uplifters-site-builder-blocks-mode-manager-page-list">
				{rows.map((row) => (
					<PageRow
						key={row.mode}
						row={row}
						id={domId(row.field)}
						value={value(row)}
						active={row.mode === mode}
						onChange={(next) => onChange(row, next)}
						onActive={(on) => setMode(on ? row.mode : 'off')}
						previewLink={previewFor(row.mode)}
					/>
				))}
			</div>

			{ /* Coming Soon & Maintenance shows drafts to visitors, so there is nothing to publish. */ }
			{ drafts ? (
				<p className="uplifters-site-builder-blocks-mode-manager-draft-note">
					<Dashicon icon="yes-alt" />
					{__('Drafts work: no need to publish these pages.', 'uplifters-site-builder-blocks')}
				</p>
			) : null}
		</div>
	);
}

/**
 * Store Mode: Holiday. What still works at a glance, a switch, and, while
 * on, the message and reopening date with a live preview of the notice.
 * Without WooCommerce the row is greyed out with a link to activate it; its
 * inputs stay in the form so their values survive a save.
 *
 * @param {Object}   props              Props.
 * @param {Object}   props.field        The Holiday switch's field.
 * @param {Object}   props.messageField The message's field.
 * @param {Object}   props.reopenField  The reopening date's field.
 * @param {Function} props.domId        Makes an input's id from its field.
 * @param {Function} props.value        Reads a setting by its id.
 * @param {Function} props.setValue     Changes a setting.
 * @param {boolean}  props.wooMet       Whether WooCommerce is active.
 */
function HolidayGroup({ field, messageField, reopenField, domId, value, setValue, wooMet }) {
	const id = domId('holiday');
	const on = Boolean(value('holiday'));
	const message = String(value('holiday_message') ?? '');
	const reopen = String(value('holiday_reopen') ?? '');
	const shown = message.trim() || (messageField ? messageField.placeholder : '');
	const date = readableDate(reopen);
	const requires = field.requires || null;

	return (
		<section className="uplifters-site-builder-blocks-settings-card uplifters-site-builder-blocks-mode-manager-group" aria-labelledby={`${id}-group`}>
			<header className="uplifters-site-builder-blocks-mode-manager-group-head">
				<div>
					<h3 className="uplifters-site-builder-blocks-mode-manager-group-title" id={`${id}-group`}>{__('Store Mode', 'uplifters-site-builder-blocks')}</h3>
					<p className="uplifters-site-builder-blocks-mode-manager-group-text">{__('Your site stays open.', 'uplifters-site-builder-blocks')}</p>
				</div>
			</header>

			<div className={cn('uplifters-site-builder-blocks-mode-manager-store', 'is-holiday', on && wooMet && 'is-on', !wooMet && 'is-unavailable')}>
				<div className="uplifters-site-builder-blocks-mode-manager-store-row">
					<span className="uplifters-site-builder-blocks-mode-manager-store-icon" aria-hidden="true"><Dashicon icon="palmtree" /></span>
					<div className="uplifters-site-builder-blocks-mode-manager-store-text">
						<span className="uplifters-site-builder-blocks-mode-manager-store-title">
							{field.label}
							{requires ? <span className="uplifters-site-builder-blocks-mode-manager-badge">{requires.label}</span> : null}
						</span>
						{/* What still works while Holiday is on. */}
						<span className="uplifters-site-builder-blocks-mode-manager-works" id={`${id}-help`}>
							<span className="is-yes"><Dashicon icon="yes" />{__('Browsing', 'uplifters-site-builder-blocks')}</span>
							<span className="is-yes"><Dashicon icon="yes" />{__('Add to cart', 'uplifters-site-builder-blocks')}</span>
							<span className="is-no"><Dashicon icon="no-alt" />{__('Checkout', 'uplifters-site-builder-blocks')}</span>
						</span>
					</div>
					<label className="uplifters-site-builder-blocks-switch" htmlFor={id}>
						<input
							type="checkbox"
							name={field.name}
							id={id}
							value="1"
							checked={on}
							tabIndex={wooMet ? undefined : -1}
							aria-disabled={wooMet ? undefined : true}
							aria-describedby={`${id}-help`}
							onChange={(event) => wooMet && setValue('holiday', event.target.checked)}
						/>
						<span className="uplifters-site-builder-blocks-slider" />
						<span className="screen-reader-text">{field.label}</span>
					</label>
				</div>

				{!wooMet && requires ? (
					<p className="uplifters-site-builder-blocks-mode-manager-store-note">
						<Dashicon icon="info-outline" />
						{__('Activate WooCommerce to use Holiday.', 'uplifters-site-builder-blocks')}
						{requires.url ? <a href={requires.url}>{__('Go to Plugins', 'uplifters-site-builder-blocks')}</a> : null}
					</p>
				) : null}

				{/* Folded while off, but always in the form. */}
				<div className="uplifters-site-builder-blocks-mode-manager-store-body" hidden={!(on && wooMet)}>
					<div className="uplifters-site-builder-blocks-mode-manager-store-fields">
						{messageField ? (
							<label className="uplifters-site-builder-blocks-mode-manager-input is-wide" htmlFor={domId('holiday_message')}>
								<span>{messageField.label}</span>
								<input
									type="text"
									className="uplifters-site-builder-blocks-text-control"
									name={messageField.name}
									id={domId('holiday_message')}
									value={message}
									maxLength={messageField.maxLength || undefined}
									placeholder={messageField.placeholder || undefined}
									onChange={(event) => setValue('holiday_message', event.target.value)}
								/>
							</label>
						) : null}
						{reopenField ? (
							<label className="uplifters-site-builder-blocks-mode-manager-input" htmlFor={domId('holiday_reopen')}>
								<span>
									{reopenField.label}
									<small>{__('optional', 'uplifters-site-builder-blocks')}</small>
								</span>
								<input
									type="date"
									className="uplifters-site-builder-blocks-text-control"
									name={reopenField.name}
									id={domId('holiday_reopen')}
									value={reopen}
									onChange={(event) => setValue('holiday_reopen', event.target.value)}
								/>
							</label>
						) : null}
					</div>

					{/* The notice as shoppers will see it. */}
					<div className="uplifters-site-builder-blocks-mode-manager-notice-preview">
						<small>{__('Shoppers see', 'uplifters-site-builder-blocks')}</small>
						<p>
							{shown}
							{date ? ' ' + sprintf(
								/* translators: %s: reopening date. */
								__('We reopen on %s.', 'uplifters-site-builder-blocks'),
								date
							) : null}
						</p>
					</div>
				</div>
			</div>
		</section>
	);
}
