import apiFetch from '@wordpress/api-fetch';
import { useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';

import { cn, confirmed, Dashicon, tell } from '../../dashboard-header';
import { changedLooks } from './looks';
import { ScaledFrame } from './scaled-frame';
import { CopyBar, useYourCopy } from './your-copy';

/*
 * Templates → Other templates: every page template the site has besides
 * the plugin's (TemplatesTheme, templates-theme.php, sends them), grouped by
 * who made it: the theme, WooCommerce, other plugins, and the person.
 *
 * A page shows one of these whenever no Uplifters template is switched on
 * for it, so each card says when it shows: not now, while an Uplifters
 * template takes its place; now, until that one is switched on; on the
 * pages that choose it; or wherever nothing else fits. The cards show a real
 * page drawn with the template, and a saved copy says so on it, with the way
 * back to the original (your-copy.js). Edit opens it in the Site Editor, in a
 * new tab, and Delete removes a template someone made (WordPress's own REST
 * API).
 * Styled by templates-app.css.
 */

/**
 * The name of a template's look (looks.js).
 *
 * @param {Object} template A template.
 * @return {string} Its look's name.
 */
export const templateLook = (template) => `template:${template.id}`;

/**
 * When a template shows, as a badge.
 *
 * @param {Object} props
 * @param {Object} props.template Template from PHP.
 */
function WhenShown({ template }) {
	let icon = 'visibility';
	let tone = 'is-on';
	let text = '';

	if (template.replacedBy) {
		icon = 'hidden';
		tone = 'is-off';
		text = sprintf(
			/* translators: %s: an Uplifters template's name, such as "Uplifters Page". */
			__('Not shown now: %s is on', 'uplifters-site-builder-blocks'),
			template.replacedBy
		);
	} else if (template.couldBe) {
		text = sprintf(
			/* translators: %s: an Uplifters template's name, such as "Uplifters Page". */
			__('Shows while %s is off', 'uplifters-site-builder-blocks'),
			template.couldBe
		);
	} else if ('index' === template.slug) {
		text = __('Shows where no other template fits', 'uplifters-site-builder-blocks');
	} else if (template.custom && !template.store) {
		icon = 'admin-page';
		tone = '';
		text = __('Shows on pages that choose it in their Template menu', 'uplifters-site-builder-blocks');
	}

	return text ? (
		<span className={tone}>
			<Dashicon icon={icon} />
			{text}
		</span>
	) : null;
}

/** Who made a template, in the order the groups are listed. */
const MAKERS = ['theme', 'woocommerce', 'plugin', 'you'];

/**
 * @param {Object} template Template from PHP.
 * @param {string} theme    The theme's name.
 * @return {string} One of MAKERS.
 */
function makerOf(template, theme) {
	if (template.made) {
		return 'you';
	}

	if (template.owner === theme) {
		return 'theme';
	}

	return 'WooCommerce' === template.owner ? 'woocommerce' : 'plugin';
}

/**
 * @param {Object}   props
 * @param {Object}   props.template Template from PHP.
 * @param {Function} props.onChange Called with the template after a change, or null once deleted.
 */
function TemplateCard({ template, onChange }) {
	const [busy, setBusy] = useState(false);
	const version = useYourCopy(template.copy, template.title);

	const remove = async () => {
		/* translators: %s: a template's name. */
		if (!confirmed(sprintf(__('Delete the template "%s"? Pages that use it go back to the template they would have without it.', 'uplifters-site-builder-blocks'), template.title))) { return; }

		setBusy(true);

		try {
			await apiFetch({ path: `/wp/v2/templates/${template.id}`, method: 'DELETE' });
			changedLooks();
			onChange(null);
		} catch (error) {
			tell(error?.message || __('Something went wrong. Please try again.', 'uplifters-site-builder-blocks'));
		}

		setBusy(false);
	};

	return (
		<article className={cn('uplifters-site-builder-blocks-section-card', 'is-template', template.replacedBy && 'is-replaced')}>
			<div className="uplifters-site-builder-blocks-section-card-look">
				{template.frameUrl ? (
					<ScaledFrame look={templateLook(template)} src={template.frameUrl} title={template.title} />
				) : (
					<div className="uplifters-site-builder-blocks-template-blank" aria-hidden="true"><Dashicon icon={template.store ? 'store' : 'layout'} /></div>
				)}
				<CopyBar version={version} title={template.title} />
			</div>
			<div className="uplifters-site-builder-blocks-section-card-body">
				<h4>{template.title}</h4>
				<p>{template.description || sprintf(
					/* translators: %s: who supplies a template, e.g. a theme's name. */
					__('From %s', 'uplifters-site-builder-blocks'),
					template.owner
				)}</p>
				<div className="uplifters-site-builder-blocks-hf-badges">
					<WhenShown template={template} />
				</div>
			</div>
			<div className="uplifters-site-builder-blocks-section-card-actions">
				<a className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" href={template.editUrl} target="_blank" rel="noopener noreferrer">
					<Dashicon icon="edit" />
					{__('Edit', 'uplifters-site-builder-blocks')}
				</a>
				{template.previewUrl ? (
					<a className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-ghost" href={template.previewUrl} target="_blank" rel="noopener noreferrer">
						<Dashicon icon="visibility" />
						{__('Preview', 'uplifters-site-builder-blocks')}
					</a>
				) : null}
				{template.made ? (
					<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-ghost" onClick={remove} disabled={busy}>
						<Dashicon icon="trash" />
						{__('Delete', 'uplifters-site-builder-blocks')}
					</button>
				) : null}
			</div>
		</article>
	);
}

/**
 * @param {Object} props
 * @param {Object} props.data The Templates app's data.
 */
export function OtherTemplates({ data }) {
	const [templates, setTemplates] = useState(() => data.others || []);

	if (!templates.length) {
		return null;
	}

	const groups = [];

	// The theme first, then WooCommerce, other plugins one by one, and yours.
	MAKERS.forEach((maker) => {
		const mine = templates.filter((template) => makerOf(template, data.theme) === maker);

		[...new Set(mine.map((template) => template.owner))].forEach((owner) => {
			let heading = owner;

			if ('theme' === maker) {
				/* translators: %s: the theme's name. */
				heading = sprintf(__('%s (your theme)', 'uplifters-site-builder-blocks'), owner);
			} else if ('you' === maker) {
				heading = __('Made by you', 'uplifters-site-builder-blocks');
			}

			groups.push({ key: `${maker}:${owner}`, heading, list: mine.filter((template) => template.owner === owner) });
		});
	});

	const change = (id, next) => setTemplates((list) => list.map((item) => (item.id === id ? next : item)).filter(Boolean));

	return (
		<section className="uplifters-site-builder-blocks-sections uplifters-site-builder-blocks-other-templates">
			<header>
				<div>
					<h3>{__('Other templates on your site', 'uplifters-site-builder-blocks')}</h3>
					<p>{__('From your theme, WooCommerce and other plugins, and any you made. A page shows one of these whenever no Uplifters template is switched on for it, so each says when it shows. Edit any of them here too.', 'uplifters-site-builder-blocks')}</p>
				</div>
				<a className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" href={data.templatesUrl}>
					<Dashicon icon="plus-alt2" />
					{__('Make a template', 'uplifters-site-builder-blocks')}
				</a>
			</header>
			{groups.map((group) => (
				<div key={group.key} className="uplifters-site-builder-blocks-sections-group">
					<h3>{group.heading}</h3>
					<div className="uplifters-site-builder-blocks-sections-grid">
						{group.list.map((template) => (
							<TemplateCard key={template.id} template={template} onChange={(next) => change(template.id, next)} />
						))}
					</div>
				</div>
			))}
		</section>
	);
}
