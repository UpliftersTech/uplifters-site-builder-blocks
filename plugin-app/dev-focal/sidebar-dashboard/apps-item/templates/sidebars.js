import { __ } from '@wordpress/i18n';

import { Dashicon, SectionHeading } from '../../dashboard-header';
import { SectionMarker } from '../settings-form';
import { useStoreSwitch } from '../store-switch';
import { PartCard, SwitchNote, useSwitches } from './headers-footers';

/*
 * Templates → Sidebars: every sidebar the site has (TemplatesApp::sidebars()
 * sends them): the plugin's Sidebar, then, set apart, the theme's and any
 * someone made.
 *
 * A sidebar is a template part like a header, but no template holds one
 * until someone adds it, so each card says which templates hold it, and the
 * tips say how to add one. The plugin's has an "On every page" switch
 * (PartsEverywhere, parts-everywhere.php): on, every page shows it beside its
 * content, in place of any other sidebar; the home page and the cart and
 * checkout only when ticked under it ("Also on"). The switch is the sidebars
 * settings section, so the tab is drawn as that section (SidebarsSection).
 * Styled by headers-footers.css.
 */

/**
 * The tab as the sidebars settings section.
 *
 * @param {Object}   props
 * @param {Object}   props.section  The section, with { data, storeLive } as sb.
 * @param {Object}   props.state    The form's values.
 * @param {Function} props.setValue Changes a value.
 */
export function SidebarsSection({ section, state, setValue }) {
	const switches = useSwitches(section, state, setValue);

	return (
		<>
			<SectionMarker section={section} state={state} />
			<Sidebars {...section.sb} switches={switches} />
		</>
	);
}

/**
 * @param {Object}  props
 * @param {Object}  props.data      { blockTheme, sidebars, templatesUrl }.
 * @param {boolean} props.storeLive Whether the online store runs now.
 * @param {Object}  props.switches  The "On every page" switch, when the tab is a section.
 */
export function Sidebars({ data, storeLive = true, switches = null }) {
	const storeOn = useStoreSwitch(storeLive);

	if (!data.blockTheme) {
		return (
			<div className="uplifters-site-builder-blocks-settings-section">
				<SectionHeading title={__('Your theme draws its own sidebars', 'uplifters-site-builder-blocks')}>
					{__('This theme is a classic theme, so its sidebars are widget areas, under Appearance → Widgets. Switch to a block theme, such as Twenty Twenty-Five, to use sidebars made of blocks.', 'uplifters-site-builder-blocks')}
				</SectionHeading>
			</div>
		);
	}

	const sidebars = data.sidebars || [];
	const ours = sidebars.filter((part) => !part.theme);
	const others = sidebars.filter((part) => part.theme);
	const notShown = __('Not on any page yet: add it to a template', 'uplifters-site-builder-blocks');
	const on = ours.filter((part) => switches && part.field && switches.value(part.field));
	// Pages most sidebars stay off, ticked under the switch while it is on; the cart and checkout while the store runs.
	const choices = [['on_home', __('Home page', 'uplifters-site-builder-blocks')], ...(storeOn ? [['on_checkout', __('Cart & checkout', 'uplifters-site-builder-blocks')]] : [])].filter(([id]) => switches?.toggle(id));
	const also = on.length ? (
		<div className="uplifters-site-builder-blocks-hf-also">
			<span>{__('Also on:', 'uplifters-site-builder-blocks')}</span>
			{choices.map(([id, label]) => {
				const choice = switches.toggle(id);

				return (
					<label key={id} htmlFor={choice.id}>
						<input type="checkbox" id={choice.id} name={choice.name} value="1" checked={choice.value} onChange={(event) => choice.onChange(event.target.checked)} />
						{label}
					</label>
				);
			})}
		</div>
	) : null;
	const card = (part) => <PartCard key={part.id} part={part} shape="tall" notShown={notShown} toggle={switches && part.field ? switches.toggle(part.field) : null} shows={on.includes(part) ? __('every page', 'uplifters-site-builder-blocks') : ''} extra={on.includes(part) ? also : null} />;
	const shown = new Set([...ours.map((part) => part.field).filter(Boolean), ...(on.length ? choices.map(([id]) => id) : [])]);

	return (
		<div className="uplifters-site-builder-blocks-hf">
			{switches ? switches.keep(shown) : null}
			{switches && ours.some((part) => part.field) ? (
				<SwitchNote
					lines={[
						[__('On every page:', 'uplifters-site-builder-blocks'), __('shows beside the content, under it on phones, in place of any other sidebar. Never on full-width pages.', 'uplifters-site-builder-blocks')],
					]}
				/>
			) : null}

			<section className="uplifters-site-builder-blocks-hf-list" aria-labelledby="uplifters-site-builder-blocks-hf-sidebars">
				<h3 id="uplifters-site-builder-blocks-hf-sidebars">{__('Sidebars', 'uplifters-site-builder-blocks')}</h3>
				{ours.length ? ours.map(card) : (
					<p className="uplifters-site-builder-blocks-library-note">
						<Dashicon icon="info-outline" />
						{__('No sidebars yet.', 'uplifters-site-builder-blocks')}
					</p>
				)}
			</section>

			{others.length ? (
				<section className="uplifters-site-builder-blocks-hf-list is-others" aria-labelledby="uplifters-site-builder-blocks-hf-other-sidebars">
					<h3 id="uplifters-site-builder-blocks-hf-other-sidebars">{__('Other sidebars on your site', 'uplifters-site-builder-blocks')}</h3>
					<p className="uplifters-site-builder-blocks-hf-list-intro">{__('Your theme\'s, and any you made.', 'uplifters-site-builder-blocks')}</p>
					{others.map((part) => <PartCard key={part.id} part={part} shape="tall" notShown={notShown} replaced={on.map((item) => item.title).join(', ')} />)}
				</section>
			) : null}

			<section className="uplifters-site-builder-blocks-hf-tips" aria-labelledby="uplifters-site-builder-blocks-sidebar-tips">
				<h3 id="uplifters-site-builder-blocks-sidebar-tips">{__('How to', 'uplifters-site-builder-blocks')}</h3>
				<ul>
					<li>
						<Dashicon icon="welcome-add-page" />
						<div>
							<strong>{__('Put a sidebar on your pages', 'uplifters-site-builder-blocks')}</strong>
							<span>{__('Open a template, such as Single Posts, and split the content with a Column Layout of two columns. In the second, add a Template Part block and pick the sidebar.', 'uplifters-site-builder-blocks')}</span>
						</div>
					</li>
					<li>
						<Dashicon icon="edit" />
						<div>
							<strong>{__('Change what it shows', 'uplifters-site-builder-blocks')}</strong>
							<span>{__('Edit a sidebar and add, remove or move its blocks. Every page that shows it follows at once.', 'uplifters-site-builder-blocks')}</span>
						</div>
					</li>
					<li>
						<Dashicon icon="smartphone" />
						<div>
							<strong>{__('On phones', 'uplifters-site-builder-blocks')}</strong>
							<span>{__('Turn on Mobile Stack in the Column Layout\'s Stacking and Order, and the sidebar moves under the content on small screens.', 'uplifters-site-builder-blocks')}</span>
						</div>
					</li>
				</ul>
				<div className="uplifters-site-builder-blocks-hf-tips-links">
					<a className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" href={data.templatesUrl}>
						<Dashicon icon="layout" />
						{__('Templates in the Site Editor', 'uplifters-site-builder-blocks')}
					</a>
				</div>
			</section>
		</div>
	);
}
