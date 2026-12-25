import { useEffect, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

import { cn, Dashicon, SectionHeading } from '../../dashboard-header';
import {
	ColorField,
	RangeField,
	SectionMarker,
	TextField,
	ToggleField,
} from '../settings-form';

/*
 * Apps → Login Customizer: the dashboard side of the login
 * customizer. Its core (the module, its settings section and the login
 * screen it styles) is in this folder.
 *
 * While the module is on, the tab is LoginCustomizerTab, drawn from the
 * section PHP sends, kept short on purpose:
 *
 *   - the settings in five small tabs (Background, Logo, Form, Button and
 *     links, Extras) down the left of their card, with Reset all at the
 *     foot of them, and one tab's few rows at a time beside them;
 *   - LoginCustomizerPreview at the side, the wider column: any of the
 *     three login screens (Log in, Lost password, Register) on a desktop or
 *     a phone, picked in the card's header bar, outlining the part the
 *     open tab styles, with the link to the real login page in its
 *     browser bar.
 *
 * The two cards share one row: the same top, the same bottom, and header
 * bars of one height, whichever tab is open.
 *
 * Every tab's inputs stay in the form while hidden, so one Save sends them
 * all. PHP sends the section whether the module is on or off, and
 * LoginCustomizerSection follows the switch as it stands in the form, saved
 * or not: switched on, LoginCustomizerTab shows at once; switched off,
 * LoginCustomizerOff, with no inputs, so nothing of the section is saved.
 * The login screen takes the new look only once Save stores the switch and
 * the settings together. apps-screen.js names LoginCustomizerSection for the
 * section, and puts LoginCustomizerSwitch, the module's own switch, at the
 * top of the app. Styled by login-customizer-app.css.
 */

/*
 * The switch as it stands in the form, saved or not, so the tab under it
 * can follow it at once. The page draws one Login Customizer switch, so one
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
 * The Login Customizer switch, at the top of its tab whether the module is
 * on or off. It posts with the settings form; PHP saves it in
 * SidebarMenuRegister::save_module_settings().
 *
 * A link can point at it (Home's Enable button does, with the URL's module
 * argument): while it is named and this tab is in view, the card is scrolled
 * to, outlined and its switch focused.
 *
 * @param {Object}  props
 * @param {Object}  props.product   Login Customizer, from PHP (DashboardApps).
 * @param {boolean} props.highlight Whether the URL points at this switch.
 * @param {boolean} props.visible   Whether this tab is the one in view.
 */
export function LoginCustomizerSwitch({ product, highlight = false, visible = false }) {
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
				'uplifters-site-builder-blocks-login-customizer-switch',
				`uplifters-site-builder-blocks-product-${product.id}`,
				highlight && 'is-highlighted'
			)}
		>
			{/* Tells PHP this switch was in the form, so unchecked means "off". */}
			<input type="hidden" name="uplifters_site_builder_blocks_modules_present[]" value={product.id} />

			<div className="uplifters-site-builder-blocks-toggle-container">
				<div className="uplifters-site-builder-blocks-login-customizer-switch-name">
					<span className="uplifters-site-builder-blocks-login-customizer-switch-icon" aria-hidden="true"><Dashicon icon={product.icon} /></span>
					<div>
						<h3 className="uplifters-site-builder-blocks-toggle-label">{__('Login Customizer Switch', 'uplifters-site-builder-blocks')}</h3>
						{product.description ? (
							<p className="uplifters-site-builder-blocks-toggle-desc">{product.description}</p>
						) : null}
						{!product.available && product.notice ? (
							<p className="uplifters-site-builder-blocks-toggle-desc uplifters-site-builder-blocks-login-customizer-switch-notice">{product.notice}</p>
						) : null}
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
 * Products → Login Customizer's section: the settings while the switch is
 * on, the note while it is off, swapped the moment the switch is clicked.
 *
 * @param {Object} props
 * @param {Object} props.product Login Customizer, from PHP (DashboardApps).
 */
export function LoginCustomizerSection({ product = {}, ...props }) {
	const on = useSwitchOn(Boolean(product.available && product.enabled));

	return on ? <LoginCustomizerTab {...props} /> : <LoginCustomizerOff />;
}

/**
 * Products → Login Customizer while the switch is off. Under its switch the
 * tab only says what switching it on gives. It holds no inputs of its own.
 */
export function LoginCustomizerOff() {
	return (
		<div className="uplifters-site-builder-blocks-settings-section" id="uplifters-site-builder-blocks-settings-login-customizer">
			<SectionHeading title={__('The login customizer is switched off.', 'uplifters-site-builder-blocks')}>
				{__('Switch it on above and save to style the WordPress login screens.', 'uplifters-site-builder-blocks')}
			</SectionHeading>
		</div>
	);
}

/*
 * A scaled mock of wp-login.php. It redraws from the field values as they
 * change, before anything is saved. Pure markup and inline styles: no
 * iframe, and nothing is requested from the site except the images already
 * chosen in the media library.
 *
 * Proportions are loosened on purpose. At a true scale the login column
 * would be a thumbnail on this card, so it is drawn wider than it really is
 * relative to the screen; position, width, colors, corners, overlay and
 * shadow are what the preview is for.
 */

const LOGO_BASE = 84;

/*
 * The width, in CSS pixels, each device's screen contents are drawn at.
 * They are then zoomed to the screen's width, so text, fields and outlines
 * grow with the card instead of staying thumbnail-sized in a wide one.
 * The desktop background is not zoomed: it fills the screen at any height,
 * so the preview card can match the settings card beside it.
 */
const SCREEN_BASE = { desktop: 360, phone: 190 };

/**
 * How far to zoom a screen's contents so they fill its width.
 *
 * @param {number} base Width the contents are drawn at.
 * @return {Array} [ref for the screen, zoom].
 */
function useScreenZoom(base) {
	const screenRef = useRef(null);
	const [zoom, setZoom] = useState(1);

	useEffect(() => {
		const screen = screenRef.current;

		if (!screen || !('ResizeObserver' in window)) {
			setZoom(1);
			return undefined;
		}

		const observer = new window.ResizeObserver(([entry]) => {
			// A hidden tab measures 0; keep the last zoom until it shows.
			const width = entry.contentRect.width;

			if (width > 0) {
				setZoom(width / base);
			}
		});

		observer.observe(screen);

		return () => observer.disconnect();
	}, [base]);

	return [screenRef, zoom];
}

/** The three login screens the preview can show, as core titles them. */
const SCREENS = {
	login: __('Log In', 'uplifters-site-builder-blocks'),
	lostpassword: __('Lost Password', 'uplifters-site-builder-blocks'),
	register: __('Registration Form', 'uplifters-site-builder-blocks'),
};

function numberOr(value, fallback) {
	const number = Number(value);

	return Number.isFinite(number) ? number : fallback;
}

/**
 * @param {Object} props
 * @param {Object} props.values  Field values, by field id.
 * @param {Object} props.images  Chosen images, by field id.
 * @param {string} props.focus   Part to outline: 'background', 'logo', 'form',
 *                               'button' or 'extras', for the open tab.
 * @param {string} props.screen  'login', 'lostpassword' or 'register'.
 * @param {string} props.device  'desktop' or 'phone'.
 * @param {Array}  props.links   Links to show at the end of the browser bar,
 *                               as { label, url, newTab }.
 * @param {*}      props.toolbar The card's header bar, over the browser bar:
 *                               the controls that pick screen and device.
 */
export function LoginCustomizerPreview({ values = {}, images = {}, focus = '', screen = 'login', device = 'desktop', links = [], toolbar = null }) {
	const background = images.background_image || {};
	const logo = images.logo_image || {};
	const phone = 'phone' === device;
	const base = phone ? SCREEN_BASE.phone : SCREEN_BASE.desktop;
	const [screenRef, zoom] = useScreenZoom(base);
	const overlay = Math.max(0, Math.min(90, numberOr(values.overlay_opacity, 0)));
	// Phones always center the form, as the login screen does below 600px.
	const position = !phone && ['left', 'right'].includes(values.form_position) ? values.form_position : 'center';

	// The mock draws the column at roughly 45% scale, wider as the form is.
	const scale = 0.45;
	const columnWidth = phone ? 88 : Math.min(92, 62 * (numberOr(values.form_width, 320) / 320));
	const logoWidth = numberOr(values.logo_width, 180) * scale;
	const logoHeight = logo.url && logo.width && logo.height
		? (logoWidth * logo.height) / logo.width
		: logoWidth;

	const screenStyle = {
		backgroundColor: values.background_color || '#f0f0f1',
		backgroundImage: background.url ? `url("${background.url}")` : undefined,
	};

	const canvasStyle = { width: `${base}px`, zoom };

	const cardStyle = {
		background: values.form_background || '#ffffff',
		color: values.form_text_color || '#3c434a',
		borderRadius: `${numberOr(values.form_radius, 0) * scale}px`,
		boxShadow: values.form_shadow ? '0 1px 3px rgba(0, 0, 0, 0.12)' : 'none',
	};

	const buttonStyle = {
		background: values.button_background || '#2271b1',
		color: values.button_text || '#ffffff',
		borderRadius: `${numberOr(values.button_radius, 3) * scale}px`,
	};

	const tabTitle = `${SCREENS[screen] || SCREENS.login} ‹ ${__('Your site', 'uplifters-site-builder-blocks')}${values.clean_title ? '' : ' — WordPress'}`;

	let button = __('Log In', 'uplifters-site-builder-blocks');

	if ('lostpassword' === screen) {
		button = __('Get New Password', 'uplifters-site-builder-blocks');
	} else if ('register' === screen) {
		button = __('Register', 'uplifters-site-builder-blocks');
	}

	return (
		<div className={cn('uplifters-site-builder-blocks-login-preview', focus && `is-focus-${focus}`, phone && 'is-phone')}>
			{toolbar ? <div className="uplifters-site-builder-blocks-login-preview-toolbar">{toolbar}</div> : null}

			{/* The browser tab, with the title the login screen gives it. */}
			<div className="uplifters-site-builder-blocks-login-preview-chrome">
				<i /><i /><i />
				<span className="uplifters-site-builder-blocks-login-preview-tab">{tabTitle}</span>
				{links.map((link) => (
					<a
						key={link.url}
						className="uplifters-site-builder-blocks-login-preview-link"
						href={link.url}
						target={link.newTab ? '_blank' : undefined}
						rel={link.newTab ? 'noopener noreferrer' : undefined}
					>
						{link.label}
						{link.newTab ? <Dashicon icon="external" /> : null}
					</a>
				))}
			</div>

			<div className="uplifters-site-builder-blocks-login-preview-stage">
				<div ref={screenRef} className="uplifters-site-builder-blocks-login-preview-screen" style={screenStyle} aria-hidden="true">
					{overlay > 0 ? (
						<span
							className="uplifters-site-builder-blocks-login-preview-overlay"
							style={{ background: values.overlay_color || '#000000', opacity: overlay / 100 }}
						/>
					) : null}

					{/* The login screen's contents, zoomed to the screen's width. */}
					<div className="uplifters-site-builder-blocks-login-preview-canvas" style={canvasStyle}>
						<div className={cn('uplifters-site-builder-blocks-login-preview-column', `is-${position}`)} style={{ width: `${columnWidth}%` }}>
							<div className="uplifters-site-builder-blocks-login-preview-logo">
								{logo.url ? (
									<img src={logo.url} alt="" style={{ width: `${logoWidth}px`, height: `${logoHeight}px` }} />
								) : (
									<span className="uplifters-site-builder-blocks-login-preview-mark" style={{ width: `${LOGO_BASE * scale}px`, height: `${LOGO_BASE * scale}px` }}>
										<Dashicon icon="wordpress" />
									</span>
								)}
							</div>

							{/* Extras: the error a wrong password gets, before and after. */}
							{'extras' === focus && 'login' === screen ? (
								<div className="uplifters-site-builder-blocks-login-preview-error">
									<b>{__('Error:', 'uplifters-site-builder-blocks')}</b>{' '}
									{values.generic_errors
										? __('The username or password you entered is incorrect.', 'uplifters-site-builder-blocks')
										: __('The password you entered for the username admin is incorrect.', 'uplifters-site-builder-blocks')}
								</div>
							) : null}

							<div className="uplifters-site-builder-blocks-login-preview-card" style={cardStyle}>
								{'register' === screen ? (
									<>
										<span className="uplifters-site-builder-blocks-login-preview-label">{__('Username', 'uplifters-site-builder-blocks')}</span>
										<span className="uplifters-site-builder-blocks-login-preview-input" />
										<span className="uplifters-site-builder-blocks-login-preview-label">{__('Email', 'uplifters-site-builder-blocks')}</span>
										<span className="uplifters-site-builder-blocks-login-preview-input" />
										<span className="uplifters-site-builder-blocks-login-preview-note">{__('Registration confirmation will be emailed to you.', 'uplifters-site-builder-blocks')}</span>
									</>
								) : (
									<>
										<span className="uplifters-site-builder-blocks-login-preview-label">{__('Username or Email Address', 'uplifters-site-builder-blocks')}</span>
										<span className="uplifters-site-builder-blocks-login-preview-input" />
									</>
								)}
								{'login' === screen ? (
									<>
										<span className="uplifters-site-builder-blocks-login-preview-label">{__('Password', 'uplifters-site-builder-blocks')}</span>
										<span className="uplifters-site-builder-blocks-login-preview-input" />
									</>
								) : null}
								<span className="uplifters-site-builder-blocks-login-preview-row">
									{'login' === screen ? (
										<span className={cn('uplifters-site-builder-blocks-login-preview-remember', values.remember_me && 'is-checked')}>
											<i />
											{__('Remember Me', 'uplifters-site-builder-blocks')}
										</span>
									) : <span />}
									<span className="uplifters-site-builder-blocks-login-preview-button" style={buttonStyle}>{button}</span>
								</span>
							</div>

							<div className="uplifters-site-builder-blocks-login-preview-links" style={{ color: values.link_color || '#50575e' }}>
								<span>{'login' === screen ? __('Lost your password?', 'uplifters-site-builder-blocks') : __('Log in', 'uplifters-site-builder-blocks')}</span>
								<span>{__('← Go to site', 'uplifters-site-builder-blocks')}</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}

/*
 * The settings in five tabs, each tied to the part of the login screen it
 * styles, so the preview outlines that part while its tab is open. A field
 * PHP adds later and no tab names lands in the last tab.
 */
const GROUPS = [
	{ part: 'background', icon: 'format-image', title: __('Background', 'uplifters-site-builder-blocks'), fields: ['background_image', 'background_color', 'overlay_color', 'overlay_opacity'] },
	{ part: 'logo', icon: 'wordpress', title: __('Logo', 'uplifters-site-builder-blocks'), fields: ['logo_image', 'logo_width', 'logo_url'] },
	{ part: 'form', icon: 'feedback', title: __('Form', 'uplifters-site-builder-blocks'), fields: ['form_position', 'form_width', 'form_background', 'form_text_color', 'form_radius', 'form_shadow'] },
	{ part: 'button', icon: 'button', title: __('Button & links', 'uplifters-site-builder-blocks'), fields: ['button_background', 'button_text', 'button_radius', 'link_color'] },
	{ part: 'extras', icon: 'admin-generic', title: __('Extras', 'uplifters-site-builder-blocks'), fields: ['generic_errors', 'remember_me', 'clean_title'] },
];

/** Fields whose help line stays: the preview cannot show what they mean. */
const KEEP_HELP = ['logo_url', 'generic_errors', 'remember_me', 'clean_title'];

/**
 * Whether two values are the same setting (colors in any case, numbers as
 * numbers or strings).
 *
 * @param {*} a One value.
 * @param {*} b The other.
 * @return {boolean} Same.
 */
function same(a, b) {
	return String(a ?? '').toLowerCase() === String(b ?? '').toLowerCase();
}

/**
 * Apps → Login Customizer, while the module is on.
 * The settings form (dashboard-form.js) holds the values and the form, so
 * one Save still sends this tab with every other part.
 *
 * @param {Object}   props
 * @param {Object}   props.section  The login customizer section, from PHP.
 * @param {Object}   props.state    the form's values and images.
 * @param {Function} props.setValue Stores a value under its key.
 * @param {Function} props.setImage Stores a chosen image under its key.
 */
export function LoginCustomizerTab({ section, state, setValue, setImage }) {
	const [tab, setTab] = useState(GROUPS[0].part);
	const [screen, setScreen] = useState('login');
	const [device, setDevice] = useState('desktop');

	const fields = Array.isArray(section.fields) ? section.fields : [];
	const links = Array.isArray(section.links) ? section.links : [];
	const key = (field) => `${section.id}.${field.id}`;
	const domId = (field) => `uplifters-site-builder-blocks-setting-${section.id}-${field.id}`.replace(/_/g, '-');
	const tabId = (part) => `uplifters-site-builder-blocks-lc-tab-${part}`;

	const values = {};
	const images = {};

	fields.forEach((field) => {
		values[field.id] = state.values[key(field)];

		if (field.type === 'image') {
			images[field.id] = state.images[key(field)] || {};
		}
	});

	const known = new Set(GROUPS.flatMap((group) => group.fields));
	const grouped = GROUPS.map((group, index) => ({
		...group,
		items: [
			...group.fields.map((id) => fields.find((field) => field.id === id)).filter(Boolean),
			...(index === GROUPS.length - 1 ? fields.filter((field) => !known.has(field.id)) : []),
		],
	}));

	// Reset all: every setting back to the standard login screen, images,
	// the form's place and the extras included. Nothing changes until Save.
	const atDefaults = fields.every((field) => ('image' === field.type ? !Number(values[field.id]) : same(values[field.id], field.default)));

	const resetAll = () => {
		fields.forEach((field) => {
			if ('image' === field.type) {
				setImage(key(field), { id: 0, url: '', width: 0, height: 0 });
			} else {
				setValue(key(field), field.default);
			}
		});
	};

	const renderField = (field) => {
		// The tabs and the preview say what most controls do, so their long
		// help lines stay out of the way.
		const props = {
			field: KEEP_HELP.includes(field.id) ? field : { ...field, help: '' },
			id: domId(field),
			value: state.values[key(field)],
			onChange: (value) => setValue(key(field), value),
		};

		switch (field.type) {
			case 'color':
				return <ColorField key={field.id} {...props} />;
			case 'range':
				return <RangeField key={field.id} {...props} />;
			case 'toggle':
				return <ToggleField key={field.id} {...props} />;
			case 'url':
			case 'text':
				return <TextField key={field.id} {...props} />;
			case 'select':
				return <PositionField key={field.id} {...props} />;
			case 'image':
				return <ImageField key={field.id} {...props} image={state.images[key(field)] || {}} onChange={(image) => setImage(key(field), image)} />;
			default:
				return null;
		}
	};

	// Arrow keys move along the tabs, as a tab list expects: up and down
	// while they stand in a column, left and right once a narrow tab lays
	// them in a row.
	const onTabKey = (event, index) => {
		const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];

		if (!step) {
			return;
		}

		event.preventDefault();

		const next = grouped[(index + step + grouped.length) % grouped.length];

		setTab(next.part);
		window.document.getElementById(tabId(next.part))?.focus();
	};

	return (
		<div className="uplifters-site-builder-blocks-settings-section" id={`uplifters-site-builder-blocks-settings-${section.id}`}>
			<SectionMarker section={section} state={state} />

			<div className="uplifters-site-builder-blocks-lc">
				<div className="uplifters-site-builder-blocks-lc-layout">
					<div className="uplifters-site-builder-blocks-lc-main">
						<div className="uplifters-site-builder-blocks-lc-editor">
							{/* The tabs down the left, Reset all at the foot of them. */}
							<div className="uplifters-site-builder-blocks-lc-rail">
								<div className="uplifters-site-builder-blocks-lc-rail-head">{__('Settings', 'uplifters-site-builder-blocks')}</div>
								<div className="uplifters-site-builder-blocks-lc-tabs" role="tablist" aria-orientation="vertical" aria-label={__('Login Customizer settings', 'uplifters-site-builder-blocks')}>
									{grouped.map((group, index) => (
										<button
											key={group.part}
											type="button"
											role="tab"
											id={tabId(group.part)}
											className={cn('uplifters-site-builder-blocks-lc-tab', tab === group.part && 'is-active')}
											aria-selected={tab === group.part}
											aria-controls={`${tabId(group.part)}-panel`}
											tabIndex={tab === group.part ? 0 : -1}
											onClick={() => setTab(group.part)}
											onKeyDown={(event) => onTabKey(event, index)}
										>
											<Dashicon icon={group.icon} />
											<span>{group.title}</span>
										</button>
									))}
								</div>

								<button type="button" className="uplifters-site-builder-blocks-lc-reset" disabled={atDefaults} onClick={resetAll}>
									<Dashicon icon="image-rotate" />
									{__('Reset all', 'uplifters-site-builder-blocks')}
								</button>
							</div>

							{/* Every panel stays in the form; only the open one shows. */}
							{grouped.map((group) => (
								<div
									key={group.part}
									id={`${tabId(group.part)}-panel`}
									className="uplifters-site-builder-blocks-lc-panel"
									role="tabpanel"
									aria-labelledby={tabId(group.part)}
									hidden={tab !== group.part}
								>
									{/* The open tab's name, on a bar level with the preview's. */}
									<div className="uplifters-site-builder-blocks-lc-panel-head">
										<Dashicon icon={group.icon} />
										<span>{group.title}</span>
									</div>
									<div className="uplifters-site-builder-blocks-lc-panel-rows">
										{group.items.map(renderField)}
									</div>
								</div>
							))}
						</div>
					</div>

					<aside className="uplifters-site-builder-blocks-lc-side" aria-label={__('Preview', 'uplifters-site-builder-blocks')}>
						<LoginCustomizerPreview
							values={values}
							images={images}
							focus={tab}
							screen={screen}
							device={device}
							links={links}
							toolbar={
								<>
									<Segmented
										label={__('Login screen', 'uplifters-site-builder-blocks')}
										value={screen}
										onChange={setScreen}
										options={[
											{ value: 'login', label: __('Log in', 'uplifters-site-builder-blocks') },
											{ value: 'lostpassword', label: __('Lost password', 'uplifters-site-builder-blocks') },
											{ value: 'register', label: __('Register', 'uplifters-site-builder-blocks') },
										]}
									/>
									<Segmented
										label={__('Device', 'uplifters-site-builder-blocks')}
										value={device}
										onChange={setDevice}
										options={[
											{ value: 'desktop', label: __('Desktop', 'uplifters-site-builder-blocks'), icon: 'desktop' },
											{ value: 'phone', label: __('Phone', 'uplifters-site-builder-blocks'), icon: 'smartphone' },
										]}
									/>
								</>
							}
						/>
					</aside>
				</div>
			</div>
		</div>
	);
}

/**
 * A row of small buttons, one pressed: the preview's screen and device.
 * Options with an icon show only the icon, with the label for screen
 * readers and as a tooltip.
 *
 * @param {Object}   props
 * @param {string}   props.label    Name of the group, for screen readers.
 * @param {string}   props.value    The pressed option's value.
 * @param {Function} props.onChange Called with an option's value.
 * @param {Array}    props.options  As { value, label, icon }.
 */
function Segmented({ label, value, onChange, options }) {
	return (
		<div className="uplifters-site-builder-blocks-lc-segmented" role="group" aria-label={label}>
			{options.map((option) => (
				<button
					key={option.value}
					type="button"
					className={cn(value === option.value && 'is-active')}
					aria-pressed={value === option.value}
					title={option.icon ? option.label : undefined}
					onClick={() => onChange(option.value)}
				>
					{option.icon ? (
						<>
							<Dashicon icon={option.icon} />
							<span className="screen-reader-text">{option.label}</span>
						</>
					) : option.label}
				</button>
			))}
		</div>
	);
}

/**
 * Form position as three tiny screens, the form left, center or right.
 * Real radios carry the value.
 *
 * @param {Object}   props          Props.
 * @param {Object}   props.field    The setting's field.
 * @param {string}   props.id       The field's id.
 * @param {string}   props.value    left, center or right.
 * @param {Function} props.onChange Called with the position picked.
 */
function PositionField({ field, id, value, onChange }) {
	const options = Array.isArray(field.options) ? field.options : [];
	const current = String(value ?? field.default);

	return (
		<div className="uplifters-site-builder-blocks-settings-field is-type-position">
			<span className="uplifters-site-builder-blocks-card-title" id={`${id}-label`}>{field.label}</span>
			<div className="uplifters-site-builder-blocks-lc-positions" role="radiogroup" aria-labelledby={`${id}-label`}>
				{options.map((option) => (
					<label key={option.value} htmlFor={`${id}-${option.value}`} className={cn('uplifters-site-builder-blocks-lc-position', `is-${option.value}`, option.value === current && 'is-selected')}>
						<input
							type="radio"
							className="screen-reader-text"
							name={field.name}
							id={`${id}-${option.value}`}
							value={option.value}
							checked={option.value === current}
							onChange={() => onChange(option.value)}
						/>
						<span className="uplifters-site-builder-blocks-lc-position-screen" aria-hidden="true"><i /></span>
						{option.label}
					</label>
				))}
			</div>
		</div>
	);
}

/**
 * A compact image picker for a tab's row: a thumbnail, then Choose or
 * Change, and Remove once an image is set.
 *
 * @param {Object}        props          Props.
 * @param {Object}        props.field    The setting's field.
 * @param {string}        props.id       The hidden input's id.
 * @param {number|string} props.value    The image's attachment ID.
 * @param {Object}        props.image    The image as PHP sent it, with its url.
 * @param {Function}      props.onChange Called with the image picked, or none.
 */
function ImageField({ field, id, value, image, onChange }) {
	const url = Number(value) ? image.url : '';

	const open = () => {
		if (typeof window.wp === 'undefined' || !window.wp.media) {
			return;
		}

		const frame = window.wp.media({
			title: field.label,
			button: { text: __('Use this image', 'uplifters-site-builder-blocks') },
			multiple: false,
			library: { type: 'image' },
		});

		frame.on('select', () => {
			const attachment = frame.state().get('selection').first().toJSON();

			onChange({ id: Number(attachment.id) || 0, url: attachment.url || '', width: Number(attachment.width) || 0, height: Number(attachment.height) || 0 });
		});

		frame.open();
	};

	return (
		<div className="uplifters-site-builder-blocks-settings-field is-type-image">
			<span className="uplifters-site-builder-blocks-card-title" id={`${id}-label`}>{field.label}</span>
			<div className="uplifters-site-builder-blocks-settings-field-control">
				<span className="uplifters-site-builder-blocks-lc-thumb" style={url ? { backgroundImage: `url("${url}")` } : undefined} aria-hidden="true">
					{url ? null : <Dashicon icon="format-image" />}
				</span>
				<input type="hidden" name={field.name} id={id} value={Number(value) || ''} readOnly />
				<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" aria-describedby={`${id}-label`} onClick={open}>
					{url ? __('Change', 'uplifters-site-builder-blocks') : __('Choose', 'uplifters-site-builder-blocks')}
				</button>
				{url ? (
					<button type="button" className="uplifters-site-builder-blocks-lc-remove" aria-label={__('Remove image', 'uplifters-site-builder-blocks')} onClick={() => onChange({ id: 0, url: '', width: 0, height: 0 })}>
						<Dashicon icon="no-alt" />
					</button>
				) : null}
			</div>
		</div>
	);
}
