import { useEffect, useRef, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';

import { cn, confirmed, Dashicon, SectionHeading } from '../dashboard-header';
import { useNav } from '../dashboard-nav';

/*
 * Apps → Site & Store Builder: the online store's switch, and the store's
 * Newsletter section.
 *
 * The switch turns the store module (store-builder) on or off: off, none
 * of its blocks, templates, sections, header, footer, settings or code
 * load at all, here or in the editor (what the person saved of them is
 * kept, out of sight: ModuleStoreBuilder::boot_off()). Its panel says so in
 * plain words, names what it covers and asks before switching it off. It posts with the settings form; PHP saves it in
 * SidebarMenuRegister::save_module_settings(). The parts that belong to the
 * store (its blocks in the library, Set up my store, Store settings, and
 * Templates' Store templates, store sections and store header and footer)
 * follow the switch as it stands
 * in the form, saved or not, through useStoreSwitch(); turnOnStore() lets
 * another part flip it. Styled by store-switch.css.
 */

/** The store module's id, and so its switch's. */
const STORE = 'store-builder';
const SWITCH_ID = `uplifters-site-builder-blocks-toggle-module-${STORE}`;

/** What the switch covers, as the app's sections and Templates name them. */
const COVERS = [
	{ icon: 'block-default', label: __('Store blocks', 'uplifters-site-builder-blocks') },
	{ icon: 'layout', label: __('Store templates', 'uplifters-site-builder-blocks') },
	{ icon: 'screenoptions', label: __('Store sections', 'uplifters-site-builder-blocks') },
	{ icon: 'align-full-width', label: __('Store header & footer', 'uplifters-site-builder-blocks') },
	{ icon: 'superhero-alt', label: __('Set up my store', 'uplifters-site-builder-blocks') },
	{ icon: 'store', label: __('Store settings', 'uplifters-site-builder-blocks') },
];

/*
 * The switch as it stands in the form. The page draws one store switch, so
 * one value does.
 */
const listeners = new Set();
let current = null;

function publish(on) {
	current = on;
	listeners.forEach((listener) => listener(on));
}

/**
 * Whether the online store is switched on in the form right now.
 *
 * @param {boolean} initial Whether the switch starts on, before it is touched.
 * @return {boolean} Whether it is on now.
 */
export function useStoreSwitch(initial) {
	const [on, setOn] = useState(() => (null === current ? initial : current));

	useEffect(() => {
		listeners.add(setOn);

		return () => {
			listeners.delete(setOn);
		};
	}, []);

	return on;
}

/**
 * Switches the online store on in the form, as a click on its switch
 * would, so the Save bar shows; and brings the switch into view.
 */
export function turnOnStore() {
	const input = document.getElementById(SWITCH_ID);

	if (!input || input.disabled) {
		return;
	}

	input.closest('.uplifters-site-builder-blocks-store-switch')?.scrollIntoView({ block: 'center', behavior: 'smooth' });

	if (!input.checked) {
		input.click();
	}

	input.focus({ preventScroll: true });
}

/**
 * The online store's panel: what the switch covers, what on and off mean,
 * and the switch. While WooCommerce is not active the switch is disabled,
 * and the panel says why and offers to install or activate it.
 *
 * A link can point at it (a "Turn on" button does, with the URL's module
 * argument): while it is named and the app is in view, the panel is
 * scrolled to and its switch focused.
 *
 * @param {Object}  props
 * @param {Object}  props.product   The store module's state, from PHP (DashboardApps).
 * @param {boolean} props.highlight Whether the URL points at this switch.
 * @param {boolean} props.visible   Whether the app is the one in view.
 */
export function StoreSwitch({ product, highlight = false, visible = false }) {
	const [enabled, setEnabled] = useState(Boolean(product.enabled));
	const panelRef = useRef(null);
	const on = product.available && enabled;
	// Switched in the form, not saved yet.
	const pending = product.available && enabled !== Boolean(product.enabled);

	useEffect(() => {
		const panel = visible && highlight ? panelRef.current : null;

		if (!panel) {
			return;
		}

		panel.scrollIntoView({ block: 'center', behavior: 'smooth' });
		panel.querySelector('input:not([disabled])')?.focus({ preventScroll: true });
	}, [visible, highlight]);

	const change = (event) => {
		const next = event.target.checked;

		if (
			!next &&
			!confirmed(
				[
					__('Switch off the online store?', 'uplifters-site-builder-blocks'),
					__('Once you save, these stop loading, here and in the editor, until you switch it on again:', 'uplifters-site-builder-blocks'),
					COVERS.map((item) => `• ${item.label}`).join('\n'),
					__('Nothing is deleted: your own versions of them are kept for when it is back on. WooCommerce itself, your products and your orders are not touched.', 'uplifters-site-builder-blocks'),
				].join('\n\n')
			)
		) {
			return;
		}

		setEnabled(next);
		publish(next);
	};

	let state = __('Off', 'uplifters-site-builder-blocks');

	if (!product.available) {
		state = __('Needs WooCommerce', 'uplifters-site-builder-blocks');
	} else if (on) {
		state = __('On', 'uplifters-site-builder-blocks');
	}

	return (
		<div ref={panelRef} className={cn('uplifters-site-builder-blocks-store-switch', on ? 'is-on' : 'is-off', highlight && 'is-highlighted')}>
			{/* Tells PHP this switch was in the form, so unchecked means "off". */}
			<input type="hidden" name="uplifters_site_builder_blocks_modules_present[]" value={product.id} />

			<span className="uplifters-site-builder-blocks-store-switch-mark" aria-hidden="true"><Dashicon icon="cart" /></span>
			<div className="uplifters-site-builder-blocks-store-switch-body">
				<p className="uplifters-site-builder-blocks-store-switch-title">
					<strong>{__('Online store', 'uplifters-site-builder-blocks')}</strong>
					<span>{__('WooCommerce', 'uplifters-site-builder-blocks')}</span>
					<em className="uplifters-site-builder-blocks-store-switch-state">{state}</em>
				</p>
				<ul className="uplifters-site-builder-blocks-store-switch-covers" aria-label={__('This switch covers', 'uplifters-site-builder-blocks')}>
					{COVERS.map((item) => (
						<li key={item.label}>
							<Dashicon icon={item.icon} />
							{item.label}
						</li>
					))}
				</ul>
				<p className="uplifters-site-builder-blocks-store-switch-help">
					{product.available
						? __('On: they all load and work. Off: they stop loading. Nothing is deleted; switch on again to get everything back.', 'uplifters-site-builder-blocks')
						: product.notice}
				</p>
				{pending ? (
					<p className="uplifters-site-builder-blocks-store-switch-pending" role="status">
						{enabled
							? __('Save changes to switch the online store on.', 'uplifters-site-builder-blocks')
							: __('Save changes to switch the online store off.', 'uplifters-site-builder-blocks')}
					</p>
				) : null}
			</div>
			{!product.available && product.requires?.actionUrl ? (
				<a className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" href={product.requires.actionUrl}>
					{product.requires.installed
						? sprintf(
							/* translators: %s: plugin name, such as WooCommerce. */
							__('Activate %s', 'uplifters-site-builder-blocks'),
							product.requires.name
						)
						: sprintf(
							/* translators: %s: plugin name, such as WooCommerce. */
							__('Install %s', 'uplifters-site-builder-blocks'),
							product.requires.name
						)}
				</a>
			) : null}
			<label className="uplifters-site-builder-blocks-switch" htmlFor={SWITCH_ID}>
				{/* While WooCommerce is not active the switch carries no value
				    to lose, so here the disabled attribute is exactly right. */}
				<input
					type="checkbox"
					name="uplifters_site_builder_blocks_module_enabled[]"
					id={SWITCH_ID}
					value={product.id}
					aria-label={__('Online store', 'uplifters-site-builder-blocks')}
					disabled={!product.available}
					checked={on}
					onChange={change}
				/>
				<span className="uplifters-site-builder-blocks-slider" />
			</label>
		</div>
	);
}

/**
 * The store's Newsletter section: how many people signed up with the
 * Newsletter Signup block, and the list as a CSV file. Nothing to save
 * (NewsletterSubscribers sends the counts and the export link).
 *
 * @param {Object} props
 * @param {Object} props.newsletter { subscribed, pending, exportUrl }.
 */
export function NewsletterPart({ newsletter }) {
	const count = (number) => Number(number || 0).toLocaleString();

	return (
		<div className="uplifters-site-builder-blocks-settings-section">
			<SectionHeading title={__('Newsletter subscribers', 'uplifters-site-builder-blocks')}>
				{__('People who signed up with the Newsletter Signup block. They are kept on this site with the consent they gave and when, and WordPress\'s personal data export and erase tools include them.', 'uplifters-site-builder-blocks')}
			</SectionHeading>
			<div className="uplifters-site-builder-blocks-newsletter-stats">
				<p><strong>{count(newsletter.subscribed)}</strong><span>{__('subscribed', 'uplifters-site-builder-blocks')}</span></p>
				<p><strong>{count(newsletter.pending)}</strong><span>{__('waiting to confirm', 'uplifters-site-builder-blocks')}</span></p>
			</div>
			{newsletter.exportUrl ? (
				<a className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" href={newsletter.exportUrl}>
					<Dashicon icon="download" />
					{sprintf(
						/* translators: %s: number of subscribers. */
						__('Export %s as CSV', 'uplifters-site-builder-blocks'),
						count(Number(newsletter.subscribed || 0) + Number(newsletter.pending || 0))
					)}
				</a>
			) : null}
		</div>
	);
}

/**
 * Parts of the store, shown only while the online store is switched on in
 * the form; kept in the form while hidden, so a save never drops a value.
 *
 * @param {Object}   props
 * @param {boolean}  props.initial  Whether the online store runs now.
 * @param {string}   props.note     What to say while it is off.
 * @param {boolean}  props.toSwitch Whether to offer a way to the switch, from another app.
 * @param {Function} props.children Drawn while on.
 */
export function WhileStoreOn({ initial, note, toSwitch = false, children }) {
	const on = useStoreSwitch(initial);
	const { navigate } = useNav();

	return (
		<>
			{on ? null : (
				<p className="uplifters-site-builder-blocks-library-note">
					<Dashicon icon="cart" />
					{note}
					{toSwitch ? (
						<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" onClick={() => navigate({ screen: 'apps', app: 'site-builder' })}>
							{__('Go to the switch', 'uplifters-site-builder-blocks')}
						</button>
					) : null}
				</p>
			)}
			<div hidden={!on}>{children}</div>
		</>
	);
}
