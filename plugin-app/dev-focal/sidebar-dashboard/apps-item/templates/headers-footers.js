import { __, sprintf } from '@wordpress/i18n';

import { cn, Dashicon, SectionHeading } from '../../dashboard-header';
import { SectionMarker } from '../settings-form';
import { useStoreSwitch } from '../store-switch';
import { lookAddress } from './looks';
import { ScaledFrame } from './scaled-frame';
import { CopyBar, useYourCopy } from './your-copy';

/*
 * Templates → Headers & footers: every header and footer the site can show,
 * in one place (TemplatesApp, templates-app.php, sends them).
 *
 * Each is a template part, edited once in the Site Editor and changed on
 * every page that shows it. The plugin's own come first, named plainly
 * (Site header, Store footer); the theme's follow, set apart, with who made
 * them. A card per part shows it live, where it shows and whether it sticks
 * to the top, with Edit and Preview, each in a new tab; a saved copy of it
 * says so under its picture, with the way back to the original
 * (your-copy.js). Under them, how to do the things people come here for.
 *
 * Each of the plugin's headers and footers has an "On every page" switch
 * (PartsEverywhere, parts-everywhere.php): on, it shows on every page of the
 * site, in place of the theme's or a plugin's. The switches are the
 * headers-footers settings section, saved by the form, so the tab is drawn as
 * that section (HeadersFootersSection); the cards say where each shows,
 * before Save too. While the store runs with only the site header on, its
 * card says that store pages show it as well, and that it has no cart icon
 * (NoCartNote). Sidebars and Menus draw their switches the same way
 * (useSwitches()).
 * The store's header and footer follow the online store's switch as it
 * stands in the form, saved or not (useStoreSwitch()).
 * Styled by headers-footers.css.
 */

/**
 * One part's card; Sidebars (sidebars.js) uses it too.
 *
 * @param {Object} props
 * @param {Object} props.part     Part from PHP.
 * @param {string} props.shape    'wide' (a header or footer) or 'tall' (a sidebar).
 * @param {string} props.notShown What to say when no template shows it.
 * @param {Object} props.toggle   Its "On every page" switch: { id, name, value, onChange }, or none.
 * @param {string} props.shows    Where it shows while switched on for every page, or ''.
 * @param {string} props.replaced What shows instead of it on every page, or ''.
 * @param {*}      props.extra    More under its badges, such as the sidebar's "Also on".
 */
export function PartCard({ part, shape = 'wide', notShown = __('Not shown yet: switch on a template that uses it', 'uplifters-site-builder-blocks'), toggle = null, shows = '', replaced = '', extra = null }) {
	const tall = 'tall' === shape;
	const version = useYourCopy(part.copy, part.title);

	return (
		<article className={cn('uplifters-site-builder-blocks-hf-card', part.theme && 'is-theme', tall && 'is-tall', toggle?.value && 'is-on')}>
			<div className="uplifters-site-builder-blocks-hf-preview">
				<ScaledFrame look={part.look} title={part.title} width={tall ? 360 : 1280} ratio={tall ? '360 / 300' : '1280 / 260'} />
				<CopyBar version={version} title={part.title} />
			</div>
			<div className="uplifters-site-builder-blocks-hf-card-body">
				<div className="uplifters-site-builder-blocks-hf-card-head">
					<h4>{part.title}</h4>
					{toggle ? (
						<label className="uplifters-site-builder-blocks-hf-everywhere" htmlFor={toggle.id}>
							<span>{__('On every page', 'uplifters-site-builder-blocks')}</span>
							<span className="uplifters-site-builder-blocks-switch">
								<input type="checkbox" name={toggle.name} id={toggle.id} value="1" checked={Boolean(toggle.value)} onChange={(event) => toggle.onChange(event.target.checked)} />
								<span className="uplifters-site-builder-blocks-slider" />
							</span>
						</label>
					) : null}
				</div>
				{part.owner ? (
					<p className="uplifters-site-builder-blocks-hf-owner">
						{sprintf(
							/* translators: %s: who made the part: a theme's name, or "you". */
							__('From %s', 'uplifters-site-builder-blocks'),
							part.owner
						)}
					</p>
				) : null}
				<div className="uplifters-site-builder-blocks-hf-badges">
					{shows ? (
						<span className="is-on">
							<Dashicon icon="visibility" />
							{sprintf(
								/* translators: %s: where it shows, e.g. "every page". */
								__('Shows on: %s', 'uplifters-site-builder-blocks'),
								shows
							)}
						</span>
					) : null}
					{replaced ? (
						<span className="is-off">
							<Dashicon icon="randomize" />
							{sprintf(
								/* translators: %s: names of headers, footers or sidebars, e.g. "Site header". */
								__('Replaced by %s', 'uplifters-site-builder-blocks'),
								replaced
							)}
						</span>
					) : null}
					{!shows && !replaced && part.usedBy.length ? (
						<span className="is-on">
							<Dashicon icon="visibility" />
							{sprintf(
								/* translators: %s: names of templates, e.g. "Pages, Front page". */
								__('Shows on: %s', 'uplifters-site-builder-blocks'),
								part.usedBy.join(', ')
							)}
						</span>
					) : null}
					{!shows && !replaced && !part.usedBy.length ? (
						<span className="is-off">
							<Dashicon icon="hidden" />
							{notShown}
						</span>
					) : null}
					{part.sticky ? <span><Dashicon icon="sticky" />{__('Sticks to the top', 'uplifters-site-builder-blocks')}</span> : null}
					{part.ours ? <span><Dashicon icon="layout" />{__('Uplifters blocks', 'uplifters-site-builder-blocks')}</span> : null}
				</div>
				{extra}
			</div>
			<div className="uplifters-site-builder-blocks-hf-actions">
				<a className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" href={part.editUrl} target="_blank" rel="noopener noreferrer">
					<Dashicon icon="edit" />
					{__('Edit', 'uplifters-site-builder-blocks')}
				</a>
				<a className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-ghost" href={lookAddress(part.look)} target="_blank" rel="noopener noreferrer">
					<Dashicon icon="visibility" />
					{__('Preview', 'uplifters-site-builder-blocks')}
				</a>
			</div>
		</article>
	);
}

/**
 * A section's "On every page" switches, for cards to draw: value(id) and
 * toggle(id), and keep(shown), the inputs that keep the switches on whose
 * cards are not shown (the store's, while the store is off).
 *
 * @param {Object}   section  The section.
 * @param {Object}   state    The form's values.
 * @param {Function} setValue Changes a value.
 * @return {Object} { value, toggle, keep }.
 */
export function useSwitches(section, state, setValue) {
	const key = (field) => `${section.id}.${field.id}`;
	const fields = Object.fromEntries(section.fields.map((field) => [field.id, field]));

	return {
		value: (id) => (fields[id] ? Boolean(state.values[key(fields[id])]) : false),
		toggle: (id) => fields[id] && {
			id: `uplifters-site-builder-blocks-setting-${section.id}-${id}`.replace(/_/g, '-'),
			name: fields[id].name,
			value: Boolean(state.values[key(fields[id])]),
			onChange: (value) => setValue(key(fields[id]), value),
		},
		keep: (shown) => section.fields.filter((field) => 'toggle' === field.type && !shown.has(field.id) && state.values[key(field)]).map((field) => <input key={field.id} type="hidden" name={field.name} value="1" />),
	};
}

/**
 * A short note over the cards: what the switches do.
 *
 * @param {Object} props
 * @param {Array}  props.lines Lines, each [ what, says ].
 */
export function SwitchNote({ lines }) {
	return (
		<ul className="uplifters-site-builder-blocks-hf-note">
			{lines.map(([what, says]) => (
				<li key={what}>
					<strong>{what}</strong> {says}
				</li>
			))}
		</ul>
	);
}

/**
 * On the site header's card: store pages show it too, and it has no cart icon.
 */
function NoCartNote() {
	return (
		<p className="uplifters-site-builder-blocks-field-off-note">
			<Dashicon icon="cart" />
			<span>{__('Store pages show this header too, and it has no cart icon. Switch on the Store header as well and they show that one.', 'uplifters-site-builder-blocks')}</span>
		</p>
	);
}

/**
 * The tab as the headers-footers settings section: the cards with their
 * switches, and what the form must send.
 *
 * @param {Object}   props
 * @param {Object}   props.section  The section, with { data, urls, storeLive } as hf.
 * @param {Object}   props.state    The form's values.
 * @param {Function} props.setValue Changes a value.
 */
export function HeadersFootersSection({ section, state, setValue }) {
	const switches = useSwitches(section, state, setValue);

	return (
		<>
			<SectionMarker section={section} state={state} />
			<HeadersFooters {...section.hf} switches={switches} keep={switches.keep} />
		</>
	);
}

/**
 * @param {Object}   props
 * @param {Object}   props.data      { blockTheme, parts, partsUrl, templatesUrl }.
 * @param {Object}   props.urls      Dashboard URLs.
 * @param {boolean}  props.storeLive Whether the online store runs now.
 * @param {Object}   props.switches  The "On every page" switches, when the tab is a section.
 * @param {Function} props.keep      The inputs that keep the switches not shown, by the ids shown.
 */
export function HeadersFooters({ data, urls = {}, storeLive = true, switches = null, keep = null }) {
	const storeOn = useStoreSwitch(storeLive);

	if (!data.blockTheme) {
		return (
			<div className="uplifters-site-builder-blocks-settings-section">
				<SectionHeading title={__('Your theme draws its own header and footer', 'uplifters-site-builder-blocks')}>
					{__('This theme is a classic theme, so it has no template parts for a header or footer. Switch to a block theme, such as Twenty Twenty-Five, to use the Uplifters headers and footers and edit one header for every page.', 'uplifters-site-builder-blocks')}
				</SectionHeading>
			</div>
		);
	}

	const ours = data.parts.filter((part) => !part.theme && (storeOn || !part.store));
	const headers = ours.filter((part) => 'header' === part.area);
	const footers = ours.filter((part) => 'footer' === part.area);
	const others = data.parts.filter((part) => part.theme);

	// Where each of ours shows while switched on for every page, and which stand in for the theme's.
	const everywhere = (part) => Boolean(switches && part.field && switches.value(part.field));
	const onIn = (area) => ours.filter((part) => part.area === area && everywhere(part));
	const shows = (part) => {
		if (!everywhere(part)) { return ''; }

		if (onIn(part.area).length < 2) { return __('every page', 'uplifters-site-builder-blocks'); }

		return part.store ? __('store pages', 'uplifters-site-builder-blocks') : __('every page but store pages', 'uplifters-site-builder-blocks');
	};
	const noCart = (part) => 'header' === part.area && !part.store && !part.cart && everywhere(part) && onIn('header').length < 2 && headers.some((item) => item.store);
	const card = (part) => <PartCard key={part.id} part={part} toggle={switches && part.field ? switches.toggle(part.field) : null} shows={shows(part)} extra={noCart(part) ? <NoCartNote /> : null} />;
	const shown = new Set(ours.map((part) => part.field).filter(Boolean));

	return (
		<div className="uplifters-site-builder-blocks-hf">
			{keep ? keep(shown) : null}
			<div className="uplifters-site-builder-blocks-hf-intro">
				<div>
					<h3>{__('Change it once. It changes everywhere.', 'uplifters-site-builder-blocks')}</h3>
					<p>{__('Every page shows one of the headers and footers below, and every block in them is yours to change. Edit one and every page that shows it follows at once, on desktop, tablet and phone.', 'uplifters-site-builder-blocks')}</p>
				</div>
				<div className="uplifters-site-builder-blocks-hf-intro-art" aria-hidden="true">
					<i /><i /><i />
				</div>
			</div>

			{switches ? (
				<SwitchNote
					lines={[
						[__('On every page:', 'uplifters-site-builder-blocks'), __('replaces the headers and footers of your theme and other plugins. Switch it off to bring theirs back.', 'uplifters-site-builder-blocks')],
						...(storeOn ? [[__('Site and store both on:', 'uplifters-site-builder-blocks'), __('store pages get the store\'s, all other pages the site\'s.', 'uplifters-site-builder-blocks')]] : []),
					]}
				/>
			) : null}

			<section className="uplifters-site-builder-blocks-hf-list" aria-labelledby="uplifters-site-builder-blocks-hf-headers">
				<h3 id="uplifters-site-builder-blocks-hf-headers">{__('Headers', 'uplifters-site-builder-blocks')}</h3>
				{headers.map(card)}
			</section>

			<section className="uplifters-site-builder-blocks-hf-list" aria-labelledby="uplifters-site-builder-blocks-hf-footers">
				<h3 id="uplifters-site-builder-blocks-hf-footers">{__('Footers', 'uplifters-site-builder-blocks')}</h3>
				{footers.map(card)}
			</section>

			{others.length ? (
				<section className="uplifters-site-builder-blocks-hf-list is-others" aria-labelledby="uplifters-site-builder-blocks-hf-others">
					<h3 id="uplifters-site-builder-blocks-hf-others">{__('Other headers & footers on your site', 'uplifters-site-builder-blocks')}</h3>
					<p className="uplifters-site-builder-blocks-hf-list-intro">{__('From your theme and other plugins. They show wherever none of yours is on.', 'uplifters-site-builder-blocks')}</p>
					{others.map((part) => <PartCard key={part.id} part={part} replaced={onIn(part.area).map((item) => item.title).join(', ')} />)}
				</section>
			) : null}

			<section className="uplifters-site-builder-blocks-hf-tips" aria-labelledby="uplifters-site-builder-blocks-hf-tips">
				<h3 id="uplifters-site-builder-blocks-hf-tips">{__('How to…', 'uplifters-site-builder-blocks')}</h3>
				<ul>
					<li>
						<Dashicon icon="sticky" />
						<div>
							<strong>{__('Make the header stick to the top', 'uplifters-site-builder-blocks')}</strong>
							<span>{__('Edit a header and select its first layer in the List View (Header Layout or Store Header Layout). Under Stay on screen, choose to keep it at the top.', 'uplifters-site-builder-blocks')}</span>
						</div>
					</li>
					<li>
						<Dashicon icon="menu" />
						<div>
							<strong>{__('Change the menu', 'uplifters-site-builder-blocks')}</strong>
							<span>{__('Add, rename, nest and reorder links in the Menus tab.', 'uplifters-site-builder-blocks')}</span>
						</div>
					</li>
				</ul>
				<div className="uplifters-site-builder-blocks-hf-tips-links">
					<a className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" href={data.templatesUrl}>
						<Dashicon icon="layout" />
						{__('Templates in the Site Editor', 'uplifters-site-builder-blocks')}
					</a>
					{urls.site ? (
						<a className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" href={urls.site} target="_blank" rel="noopener noreferrer">
							<Dashicon icon="external" />
							{__('See it on your site', 'uplifters-site-builder-blocks')}
						</a>
					) : null}
				</div>
			</section>
		</div>
	);
}
