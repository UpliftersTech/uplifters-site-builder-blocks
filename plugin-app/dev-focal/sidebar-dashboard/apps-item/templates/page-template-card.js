import apiFetch from '@wordpress/api-fetch';
import { useState } from '@wordpress/element';
import { __, _n, sprintf } from '@wordpress/i18n';

import { cn, confirmed, Dashicon, tell } from '../../dashboard-header';
import { changedLooks } from './looks';
import { ScaledFrame } from './scaled-frame';
import { CopyBar, ResetAll, useYourCopy } from './your-copy';

/*
 * One of the plugin's page templates as a card on Templates → Site templates
 * and Store templates, like the cards of Other templates: a real page of its
 * kind drawn with it on top (the field's `look`, from SiteTemplates), with
 * the line about its own saved version (your-copy.js), then its name and
 * switch, what it covers, what its pages show while it is off (the field's
 * `offNote`, which templates-app.js adds), and Edit and Preview, each in a
 * new tab.
 *
 * A template a page picks in its Template menu (Blank, Full width) has no
 * switch, and says so in its place. The switch is the settings form's own
 * checkbox, saved with the form, named by aria-label: the name above it is
 * no label, so a click on it switches nothing.
 *
 * The cards stand in a grid (PageTemplates) under three buttons for the
 * whole tab, each with one job. Switch all on and Switch all off set the
 * switches, which wait for Save, as each one does. Reset all to original
 * leaves the switches alone: it shows the original of every template the
 * person has their own version of, at once (POST /templates/copies), each
 * version kept in the trash, so Bring back my version on its card works.
 * Styled by templates-app.css.
 */

const COPIES_ROUTE = '/uplifters-site-builder-blocks/v1/templates/copies';

/**
 * What a page template's pages show while it is off, each a link to edit
 * it in a new tab.
 *
 * @param {Object} props
 * @param {Array}  props.items [{ title, owner, url }].
 */
function OffNote({ items }) {
	return (
		<p className="uplifters-site-builder-blocks-field-off-note">
			<Dashicon icon="randomize" />
			<span>
				{__('While off, these pages use:', 'uplifters-site-builder-blocks')}{' '}
				{items.map((item, index) => (
					<span key={item.url}>
						{index ? ', ' : null}
						<a href={item.url} target="_blank" rel="noopener noreferrer">{item.title}</a>
						{item.owner ? ` (${item.owner})` : null}
					</span>
				))}
			</span>
		</p>
	);
}

/**
 * @param {Object}   props
 * @param {Object}   props.field    Field from PHP, with its look.
 * @param {string}   props.id       The switch's id.
 * @param {boolean}  props.value    Whether it is on.
 * @param {Function} props.onChange Called with the switch's new value.
 * @param {boolean}  props.disabled Whether it is dimmed.
 * @param {Function} props.onCopy   Called with its version's new state.
 */
export function PageTemplateCard({ field, id, value, onChange, disabled, onCopy }) {
	const version = useYourCopy(field.copy, field.label, onCopy);
	const toggle = 'toggle' === field.type;
	const actions = Array.isArray(field.actions) ? field.actions : [];

	return (
		<article className={cn('uplifters-site-builder-blocks-section-card', 'is-page-template', toggle && value && 'is-on', disabled && 'is-disabled')}>
			<div className="uplifters-site-builder-blocks-section-card-look">
				{field.look.src ? (
					<ScaledFrame look={field.look.key} src={field.look.src} title={field.label} />
				) : (
					<div className="uplifters-site-builder-blocks-template-blank" aria-hidden="true"><Dashicon icon="layout" /></div>
				)}
				<CopyBar version={version} title={field.label} />
			</div>
			<div className="uplifters-site-builder-blocks-section-card-body">
				<div className="uplifters-site-builder-blocks-page-template-head">
					<h4>{field.label}</h4>
					{toggle ? (
						<label className="uplifters-site-builder-blocks-switch" htmlFor={id}>
							<input
								type="checkbox"
								name={field.name}
								id={id}
								value="1"
								checked={Boolean(value)}
								aria-label={field.label}
								aria-describedby={field.help ? `${id}-help` : undefined}
								onChange={(event) => onChange(event.target.checked)}
							/>
							<span className="uplifters-site-builder-blocks-slider" />
						</label>
					) : (
						<span className="uplifters-site-builder-blocks-page-template-picked">
							<Dashicon icon="admin-page" />
							{__('Picked per page', 'uplifters-site-builder-blocks')}
						</span>
					)}
				</div>
				{field.help ? <p id={`${id}-help`}>{field.help}</p> : null}
				{toggle && field.offNote?.length ? <OffNote items={field.offNote} /> : null}
			</div>
			<div className="uplifters-site-builder-blocks-section-card-actions">
				{actions.map((action, index) => (
					<a
						key={action.label}
						className={cn('uplifters-site-builder-blocks-btn', index ? 'uplifters-site-builder-blocks-btn-ghost' : 'uplifters-site-builder-blocks-btn-secondary')}
						href={action.url}
						target={action.newTab ? '_blank' : undefined}
						rel={action.newTab ? 'noopener noreferrer' : undefined}
						title={action.hint || undefined}
					>
						{action.icon ? <Dashicon icon={action.icon} /> : null}
						{action.label}
					</a>
				))}
			</div>
		</article>
	);
}

/**
 * A tab's page templates: the buttons for all of them, then the cards.
 *
 * @param {Object}   props
 * @param {Array}    props.fields     The tab's fields, each with its look.
 * @param {Function} props.value      field => its switch's value now.
 * @param {Function} props.onChange   (field, value) => sets its switch.
 * @param {Function} props.idOf       field => its switch's id.
 * @param {Function} props.isDisabled field => whether it is dimmed.
 */
export function PageTemplates({ fields, value, onChange, idOf, isDisabled }) {
	// Versions changed here since the page loaded, by field id.
	const [copies, setCopies] = useState({});
	const [busy, setBusy] = useState(false);
	const copyOf = (field) => (field.id in copies ? copies[field.id] : field.copy);
	const switches = fields.filter((field) => 'toggle' === field.type && !isDisabled(field));
	const on = switches.filter((field) => Boolean(value(field))).length;
	const owned = fields.filter((field) => copyOf(field)?.own);

	const switchAll = (next) => switches.forEach((field) => onChange(field, next));

	const resetAll = async () => {
		const days = copyOf(owned[0]).days;
		const question = days
			? sprintf(
				/* translators: 1: a number of templates, 2: a number of days. */
				_n('Reset %1$d template to its original design now? Your version is kept for %2$d days, and Bring back my version on its card puts it back.', 'Reset %1$d templates to their original designs now? Each of your versions is kept for %2$d days, and Bring back my version on its card puts it back.', owned.length, 'uplifters-site-builder-blocks'),
				owned.length,
				days
			)
			: sprintf(
				/* translators: %d: a number of templates. */
				_n('Reset %d template to its original design now? Your version is removed for good.', 'Reset %d templates to their original designs now? Your versions are removed for good.', owned.length, 'uplifters-site-builder-blocks'),
				owned.length
			);

		if (!confirmed(question)) { return; }

		setBusy(true);

		try {
			const states = await apiFetch({ path: COPIES_ROUTE, method: 'POST', data: { type: 'wp_template', slugs: owned.map((field) => copyOf(field).slug) } });
			const next = {};

			owned.forEach((field) => {
				const slug = copyOf(field).slug;

				if (states && slug in states) {
					// The way to the original stays: the route sends it only where there is one.
					next[field.id] = states[slug] ? { ...states[slug], originalUrl: states[slug].originalUrl || copyOf(field).originalUrl } : null;
				}
			});

			changedLooks();
			setCopies((before) => ({ ...before, ...next }));
		} catch (error) {
			tell(error?.message || __('Something went wrong. Please try again.', 'uplifters-site-builder-blocks'));
		}

		setBusy(false);
	};

	return (
		<div className="uplifters-site-builder-blocks-page-templates">
			{switches.length > 1 ? (
				<div className="uplifters-site-builder-blocks-page-templates-bar">
					<p>
						{sprintf(
							/* translators: 1: how many templates are switched on, 2: how many have a switch. */
							__('%1$d of %2$d switched on', 'uplifters-site-builder-blocks'),
							on,
							switches.length
						)}
					</p>
					<div>
						<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" onClick={() => switchAll(true)} disabled={on === switches.length}>
							<Dashicon icon="yes-alt" />
							{__('Switch all on', 'uplifters-site-builder-blocks')}
						</button>
						<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" onClick={() => switchAll(false)} disabled={!on}>
							<Dashicon icon="dismiss" />
							{__('Switch all off', 'uplifters-site-builder-blocks')}
						</button>
						<ResetAll
							className="uplifters-site-builder-blocks-btn-ghost"
							count={owned.length}
							busy={busy}
							about={__('Shows the original design of every template you changed. Your switches stay as they are.', 'uplifters-site-builder-blocks')}
							nothing={__('Nothing to reset: every template shows its original design.', 'uplifters-site-builder-blocks')}
							onClick={resetAll}
						/>
					</div>
				</div>
			) : null}
			<div className="uplifters-site-builder-blocks-sections-grid">
				{fields.map((field) => (
					<PageTemplateCard
						key={field.id}
						field={{ ...field, copy: copyOf(field) }}
						id={idOf(field)}
						value={value(field)}
						onChange={(next) => onChange(field, next)}
						disabled={isDisabled(field)}
						onCopy={(next) => setCopies((before) => ({ ...before, [field.id]: next }))}
					/>
				))}
			</div>
		</div>
	);
}
