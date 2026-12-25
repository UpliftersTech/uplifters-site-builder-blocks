import apiFetch from '@wordpress/api-fetch';
import { createContext, useContext, useEffect, useRef, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';

import { cn, Dashicon, SectionHeading, useSeen } from '../dashboard-header';
import { PageTemplates } from './templates/page-template-card';

/*
 * The settings sections and their fields, drawn the same way on Apps
 * and Settings. PHP describes every section (DashboardSettingsSchema,
 * settings-schema.php); a section is drawn here from its fields, where each
 * field type has one component, unless a page names a component of its own
 * for it (Login Customizer, Coming Soon & Maintenance). Every value travels
 * to PHP in a named input of the dashboard's one form (dashboard-form.js).
 *
 * Inputs are never given the `disabled` attribute while they hold a value.
 * A disabled input is left out of the form submission, so a field that
 * depends on a switch that is off would lose its saved value on the next
 * save. Dependent fields are dimmed with `is-disabled` instead.
 *
 * A section is sent only once something in it was changed here
 * (SectionMarker), so a save leaves every other section the way a setup, the
 * Site Editor or someone else has made it since this page opened.
 */

const HEX_COLOR = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

function fieldKey(section, field) {
	return `${section.id}.${field.id}`;
}

/**
 * Tells PHP a section is part of what is saved, so its missing checkboxes
 * mean "off". Without it PHP leaves the section alone, whatever else the form
 * holds of it. Every component that draws a section holds one.
 *
 * @param {Object} props
 * @param {Object} props.section The section.
 * @param {Object} props.state   The form's values.
 */
export function SectionMarker({ section, state }) {
	const changed = section.fields.some((field) => String(state.values[fieldKey(section, field)] ?? '') !== String(field.value ?? ''));

	return changed ? <input type="hidden" name={section.presentName} value={section.id} /> : null;
}

function fieldDomId(section, field) {
	return `uplifters-site-builder-blocks-setting-${section.id}-${field.id}`.replace(/_/g, '-');
}

/**
 * Six-digit form of a hex color, which is all a native color input accepts
 * (a see-through color's alpha pair is left off).
 *
 * @param {string} value    Color.
 * @param {string} fallback Used when value is not a valid hex color.
 * @return {string} #rrggbb.
 */
function toSixDigitHex(value, fallback = '#000000') {
	const color = HEX_COLOR.test(value || '') ? value : fallback;

	if (color.length === 4) {
		return `#${color[1]}${color[1]}${color[2]}${color[2]}${color[3]}${color[3]}`.toLowerCase();
	}

	return color.slice(0, 7).toLowerCase();
}

function initialState(sections) {
	const values = {};
	const images = {};

	sections.forEach((section) => {
		(section.fields || []).forEach((field) => {
			const key = fieldKey(section, field);

			values[key] = field.value;

			if (field.type === 'image') {
				images[key] = { url: field.url || '', width: field.width || 0, height: field.height || 0 };
			}
		});
	});

	return { values, images };
}

/**
 * Split a section's fields into render groups, keeping their order: a
 * switch other fields depend on gets a card of its own, neighbouring
 * image fields share a grid of media cards, neighbouring fields with a live
 * look (page templates) share a grid of cards, and everything else is a row
 * inside one settings card.
 *
 * @param {Array} fields Section fields.
 * @return {Array} Groups as { kind, fields }.
 */
function groupFields(fields) {
	const masters = new Set(fields.map((field) => field.dependsOn).filter(Boolean));
	const groups = [];

	fields.forEach((field) => {
		let kind = 'rows';

		if (masters.has(field.id)) {
			kind = 'master';
		} else if (field.type === 'image') {
			kind = 'media';
		} else if (field.look) {
			kind = 'looks';
		}

		const last = groups[groups.length - 1];

		if (kind !== 'master' && last && last.kind === kind) {
			last.fields.push(field);
			return;
		}

		groups.push({ kind, fields: [field] });
	});

	return groups;
}

/**
 * Every section's values and images, kept for the dashboard's one form:
 * Apps and Settings both read and write here.
 *
 * @param {Array} sections Every section, as PHP sends them.
 * @return {{state: Object, setValue: Function, setImage: Function}} The values and how to change them.
 */
export function useSettingsState(sections) {
	const [state, setState] = useState(() => initialState(sections));

	const setValue = (key, value) => setState((prev) => ({ ...prev, values: { ...prev.values, [key]: value } }));
	const setImage = (key, image) => setState((prev) => ({
		values: { ...prev.values, [key]: image.id },
		images: { ...prev.images, [key]: image },
	}));

	return { state, setValue, setImage };
}

export function SettingsSection({ section, state, setValue, setImage, previews }) {
	const fields = Array.isArray(section.fields) ? section.fields : [];
	const links = Array.isArray(section.links) ? section.links : [];
	const Preview = previews[section.preview] || null;

	const isDisabled = (field) => Boolean(field.dependsOn) && !state.values[`${section.id}.${field.dependsOn}`];

	const sectionValues = {};
	const sectionImages = {};

	fields.forEach((field) => {
		sectionValues[field.id] = state.values[fieldKey(section, field)];

		if (field.type === 'image') {
			sectionImages[field.id] = state.images[fieldKey(section, field)] || {};
		}
	});

	const renderField = (field) => {
		const props = {
			field,
			id: fieldDomId(section, field),
			value: state.values[fieldKey(section, field)],
			onChange: (value) => setValue(fieldKey(section, field), value),
			disabled: isDisabled(field),
		};

		switch (field.type) {
			case 'toggle':
				return <ToggleField key={field.id} {...props} />;
			case 'color':
				return <ColorField key={field.id} {...props} />;
			case 'range':
				return <RangeField key={field.id} {...props} />;
			case 'number':
				return <NumberField key={field.id} {...props} />;
			case 'select':
				return <SelectField key={field.id} {...props} />;
			case 'text':
			case 'url':
				return <TextField key={field.id} {...props} />;
			case 'textarea':
				return <TextareaField key={field.id} {...props} />;
			case 'date':
				return <DateField key={field.id} {...props} />;
			case 'info':
				return <InfoField key={field.id} {...props} />;
			case 'state':
				return <StateField key={field.id} {...props} country={sectionValues[field.countryField] || ''} />;
			default:
				return null;
		}
	};

	return (
		<div className="uplifters-site-builder-blocks-settings-section" id={`uplifters-site-builder-blocks-settings-${section.id}`}>
			<SectionHeading title={section.title}>{section.description}</SectionHeading>

			<SectionMarker section={section} state={state} />

			{/* What needs fixing in the section now, such as a value that can't be used. */}
			{(Array.isArray(section.warnings) ? section.warnings : []).map((warning) => (
				<div key={warning.message} className="uplifters-site-builder-blocks-settings-warning" role="status">
					<Dashicon icon="warning" />
					<p>
						{warning.message}
						{warning.url ? <> <a href={warning.url}>{warning.label}</a></> : null}
					</p>
				</div>
			))}

			{links.length ? (
				<div className="uplifters-site-builder-blocks-settings-links">
					{links.map((link) => (
						<a
							key={link.url}
							className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary"
							href={link.url}
							target={link.newTab ? '_blank' : undefined}
							rel={link.newTab ? 'noopener noreferrer' : undefined}
						>
							{link.label}
							{link.newTab ? <Dashicon icon="external" /> : null}
						</a>
					))}
				</div>
			) : null}

			<div className={cn('uplifters-site-builder-blocks-settings-layout', Preview && 'has-preview')}>
				<div className="uplifters-site-builder-blocks-settings-fields">
					{groupFields(fields).map((group) => {
						if (group.kind === 'master') {
							const field = group.fields[0];

							return (
								<div key={field.id} className="uplifters-site-builder-blocks-settings-card">
									<ToggleField
										field={field}
										id={fieldDomId(section, field)}
										value={state.values[fieldKey(section, field)]}
										onChange={(value) => setValue(fieldKey(section, field), value)}
										disabled={isDisabled(field)}
										prominent
									/>
								</div>
							);
						}

						if (group.kind === 'looks') {
							return (
								<PageTemplates
									key={group.fields[0].id}
									fields={group.fields}
									value={(field) => state.values[fieldKey(section, field)]}
									onChange={(field, value) => setValue(fieldKey(section, field), value)}
									idOf={(field) => fieldDomId(section, field)}
									isDisabled={isDisabled}
								/>
							);
						}

						if (group.kind === 'media') {
							return (
								<div key={group.fields[0].id} className="uplifters-site-builder-blocks-settings-grid">
									{group.fields.map((field) => (
										<MediaField
											key={field.id}
											field={field}
											id={fieldDomId(section, field)}
											value={state.values[fieldKey(section, field)]}
											image={state.images[fieldKey(section, field)] || {}}
											onChange={(image) => setImage(fieldKey(section, field), image)}
											disabled={isDisabled(field)}
										/>
									))}
								</div>
							);
						}

						return (
							<div key={group.fields[0].id} className="uplifters-site-builder-blocks-settings-card uplifters-site-builder-blocks-settings-rows">
								{group.fields.map(renderField)}
							</div>
						);
					})}
				</div>

				{Preview ? (
					<aside className="uplifters-site-builder-blocks-settings-preview" aria-label={__('Preview', 'uplifters-site-builder-blocks')}>
						<Preview values={sectionValues} images={sectionImages} />
					</aside>
				) : null}
			</div>
		</div>
	);
}

/**
 * How fields show their help: 'inline', under the label (Settings), or
 * 'tip', behind a small ⓘ beside it (Apps, kept clean). The page's
 * FormScreen says which.
 */
export const HintsContext = createContext('inline');

/**
 * A field's help as a tip: an ⓘ that shows it on hover or focus. The text
 * stays in the page with its id, so the field's aria-describedby still
 * reads it.
 *
 * @param {Object} props
 * @param {string} props.id   The help's id.
 * @param {string} props.text The help.
 */
function Hint({ id, text }) {
	return (
		<span className="uplifters-site-builder-blocks-hint">
			<button type="button" aria-label={__('About this setting', 'uplifters-site-builder-blocks')} aria-describedby={id}>
				<Dashicon icon="info-outline" />
			</button>
			<span role="tooltip" id={id}>{text}</span>
		</span>
	);
}

/**
 * Label and help text shared by every row.
 *
 * @param {Object} props       Props.
 * @param {string} props.id    The control's id.
 * @param {Object} props.field The field, with its label and help.
 */
function FieldText({ id, field }) {
	const hints = useContext(HintsContext);

	if ('tip' === hints) {
		return (
			<div className="uplifters-site-builder-blocks-settings-field-text">
				<label className="uplifters-site-builder-blocks-card-title" htmlFor={id}>{field.label}</label>
				{field.help ? <Hint id={`${id}-help`} text={field.help} /> : null}
			</div>
		);
	}

	return (
		<div className="uplifters-site-builder-blocks-settings-field-text">
			<label className="uplifters-site-builder-blocks-card-title" htmlFor={id}>{field.label}</label>
			{field.help ? <p className="uplifters-site-builder-blocks-card-desc" id={`${id}-help`}>{field.help}</p> : null}
		</div>
	);
}

export function ToggleField({ field, id, value, onChange, disabled, prominent = false }) {
	const hints = useContext(HintsContext);
	const control = (
		<label className="uplifters-site-builder-blocks-switch" htmlFor={id}>
			<input
				type="checkbox"
				name={field.name}
				id={id}
				value="1"
				checked={Boolean(value)}
				// The prominent layout shows its label as a heading, so the
				// checkbox needs its name spelled out.
				aria-label={prominent ? field.label : undefined}
				aria-describedby={field.help ? `${id}-help` : undefined}
				onChange={(event) => onChange(event.target.checked)}
			/>
			<span className="uplifters-site-builder-blocks-slider" />
		</label>
	);

	if (prominent) {
		return (
			<div className={cn('uplifters-site-builder-blocks-toggle-container', disabled && 'is-disabled')}>
				<div>
					<h3 className="uplifters-site-builder-blocks-toggle-label">
						{field.label}
						{field.help && 'tip' === hints ? <Hint id={`${id}-help`} text={field.help} /> : null}
					</h3>
					{field.help && 'tip' !== hints ? <p className="uplifters-site-builder-blocks-toggle-desc" id={`${id}-help`}>{field.help}</p> : null}
				</div>
				{control}
			</div>
		);
	}

	return (
		<div className={cn('uplifters-site-builder-blocks-settings-field', 'is-type-toggle', disabled && 'is-disabled')}>
			<FieldText id={id} field={field} />
			<div className="uplifters-site-builder-blocks-settings-field-control">
				<FieldActions actions={field.actions} />
				{control}
			</div>
		</div>
	);
}

/**
 * A field with nothing to set: its label and links, and its help in a row
 * under them.
 *
 * @param {Object} props
 * @param {Object} props.field Field from PHP.
 * @param {string} props.id    The label's id.
 */
function InfoField({ field, id }) {
	return (
		<div className="uplifters-site-builder-blocks-settings-field is-type-info">
			<FieldText id={id} field={{ ...field, help: '' }} />
			<div className="uplifters-site-builder-blocks-settings-field-control">
				<FieldActions actions={field.actions} />
			</div>
			{field.help ? (
				<p className="uplifters-site-builder-blocks-field-off-note" id={`${id}-help`}>
					<Dashicon icon="admin-page" />
					<span>{field.help}</span>
				</p>
			) : null}
		</div>
	);
}

/**
 * Links a field carries beside its control, from PHP (a field's
 * `actions`: label, url, icon, newTab), such as a page template's Edit
 * and Preview.
 *
 * @param {Object} props
 * @param {Array}  props.actions Actions, or nothing.
 */
function FieldActions({ actions }) {
	if (!Array.isArray(actions) || !actions.length) {
		return null;
	}

	return (
		<span className="uplifters-site-builder-blocks-field-actions">
			{actions.map((action) => (
				<a
					key={action.label}
					className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-ghost"
					href={action.url}
					target={action.newTab ? '_blank' : undefined}
					rel={action.newTab ? 'noopener noreferrer' : undefined}
					title={action.hint || undefined}
				>
					{action.icon ? <Dashicon icon={action.icon} /> : null}
					{action.label}
				</a>
			))}
		</span>
	);
}

export function ColorField({ field, id, value, onChange, disabled }) {
	const text = typeof value === 'string' ? value : '';
	const swatch = toSixDigitHex(text, toSixDigitHex(field.default));
	// Opacity in percent, from a see-through color's alpha pair (#rrggbbaa).
	const opacity = field.alpha && 9 === text.length && HEX_COLOR.test(text) ? Math.round((parseInt(text.slice(7), 16) / 255) * 100) : 100;
	const withOpacity = (percent) => swatch + (percent < 100 ? Math.round((percent / 100) * 255).toString(16).padStart(2, '0') : '');

	return (
		<div className={cn('uplifters-site-builder-blocks-settings-field', 'is-type-color', disabled && 'is-disabled')}>
			<FieldText id={id} field={field} />
			<div className="uplifters-site-builder-blocks-settings-field-control uplifters-site-builder-blocks-color-control">
				{/* The swatch picks; the text box carries the value. */}
				<input
					type="color"
					className="uplifters-site-builder-blocks-color-swatch"
					value={swatch}
					aria-label={field.label}
					tabIndex={-1}
					// It knows no transparency, so a see-through color keeps its own.
					onChange={(event) => onChange(event.target.value + (field.alpha && 9 === text.length && HEX_COLOR.test(text) ? text.slice(7).toLowerCase() : ''))}
				/>
				<input
					type="text"
					className="uplifters-site-builder-blocks-color-text"
					name={field.name}
					id={id}
					value={text}
					maxLength={field.alpha ? 9 : 7}
					spellCheck={false}
					autoComplete="off"
					pattern={field.alpha ? '#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})' : '#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})'}
					aria-describedby={field.help ? `${id}-help` : undefined}
					onChange={(event) => onChange(event.target.value.trim())}
				/>
				{field.alpha ? (
					<input
						type="range"
						className="uplifters-site-builder-blocks-color-opacity"
						style={{ '--uplifters-site-builder-blocks-swatch': swatch }}
						min={0}
						max={100}
						value={opacity}
						aria-label={sprintf(
							/* translators: %s: the color's name, e.g. "Primary". */
							__('%s opacity', 'uplifters-site-builder-blocks'),
							field.label
						)}
						aria-valuetext={`${opacity}%`}
						title={`${opacity}%`}
						onChange={(event) => onChange(withOpacity(Number(event.target.value)))}
					/>
				) : null}
				<button
					type="button"
					className="uplifters-site-builder-blocks-color-reset"
					disabled={text === field.default}
					aria-label={sprintf(
						/* translators: 1: the color's name, e.g. "Primary"; 2: its default, e.g. "#2563eb". */
						__('Reset %1$s to %2$s', 'uplifters-site-builder-blocks'),
						field.label,
						field.default
					)}
					title={field.default}
					onClick={() => onChange(field.default)}
				>
					<Dashicon icon="image-rotate" />
				</button>
			</div>
		</div>
	);
}

export function RangeField({ field, id, value, onChange, disabled }) {
	const number = Number.isFinite(Number(value)) ? Number(value) : Number(field.default);

	return (
		<div className={cn('uplifters-site-builder-blocks-settings-field', 'is-type-range', disabled && 'is-disabled')}>
			<FieldText id={id} field={field} />
			<div className="uplifters-site-builder-blocks-settings-field-control uplifters-site-builder-blocks-range-control">
				<input
					type="range"
					min={field.min}
					max={field.max}
					step={field.step}
					value={number}
					aria-label={field.label}
					tabIndex={-1}
					onChange={(event) => onChange(Number(event.target.value))}
				/>
				<input
					type="number"
					className="uplifters-site-builder-blocks-range-number"
					name={field.name}
					id={id}
					min={field.min}
					max={field.max}
					step={field.step}
					value={value === '' ? '' : number}
					aria-describedby={field.help ? `${id}-help` : undefined}
					onChange={(event) => onChange(event.target.value === '' ? '' : Number(event.target.value))}
				/>
				{field.unit ? <span className="uplifters-site-builder-blocks-range-unit">{field.unit}</span> : null}
			</div>
		</div>
	);
}

function SelectField({ field, id, value, onChange, disabled }) {
	const options = Array.isArray(field.options) ? field.options : [];

	return (
		<div className={cn('uplifters-site-builder-blocks-settings-field', 'is-type-select', disabled && 'is-disabled')}>
			<FieldText id={id} field={field} />
			<div className="uplifters-site-builder-blocks-settings-field-control">
				<select
					className="uplifters-site-builder-blocks-select-control"
					name={field.name}
					id={id}
					value={String(value ?? field.default)}
					aria-describedby={field.help ? `${id}-help` : undefined}
					onChange={(event) => onChange(event.target.value)}
				>
					{options.map((option) => (
						<option key={option.value} value={option.value}>{option.label}</option>
					))}
				</select>
			</div>
		</div>
	);
}

/**
 * A number typed in a box, between the field's min and max, with its unit.
 *
 * @param {Object}        props          Props.
 * @param {Object}        props.field    The field, with its min, max and unit.
 * @param {string}        props.id       The input's id.
 * @param {number|string} props.value    The number, or an empty string while the box is empty.
 * @param {Function}      props.onChange Called with the new value.
 * @param {boolean}       props.disabled Whether the box is off.
 */
export function NumberField({ field, id, value, onChange, disabled }) {
	return (
		<div className={cn('uplifters-site-builder-blocks-settings-field', 'is-type-number', disabled && 'is-disabled')}>
			<FieldText id={id} field={field} />
			<div className="uplifters-site-builder-blocks-settings-field-control uplifters-site-builder-blocks-range-control">
				<input
					type="number"
					className="uplifters-site-builder-blocks-range-number"
					name={field.name}
					id={id}
					min={field.min}
					max={field.max}
					step={field.step}
					value={value === '' || value === undefined ? '' : Number(value)}
					aria-describedby={field.help ? `${id}-help` : undefined}
					onChange={(event) => onChange(event.target.value === '' ? '' : Number(event.target.value))}
				/>
				{field.unit ? <span className="uplifters-site-builder-blocks-range-unit">{field.unit}</span> : null}
			</div>
		</div>
	);
}

/**
 * Text over several lines.
 *
 * @param {Object}   props          Props.
 * @param {Object}   props.field    The field.
 * @param {string}   props.id       The input's id.
 * @param {string}   props.value    The text.
 * @param {Function} props.onChange Called with the new text.
 * @param {boolean}  props.disabled Whether the box is off.
 */
export function TextareaField({ field, id, value, onChange, disabled }) {
	return (
		<div className={cn('uplifters-site-builder-blocks-settings-field', 'is-type-textarea', disabled && 'is-disabled')}>
			<FieldText id={id} field={field} />
			<div className="uplifters-site-builder-blocks-settings-field-control">
				<textarea
					className="uplifters-site-builder-blocks-textarea-control"
					name={field.name}
					id={id}
					rows={4}
					value={String(value ?? '')}
					maxLength={field.maxLength || undefined}
					placeholder={field.placeholder || undefined}
					aria-describedby={field.help ? `${id}-help` : undefined}
					onChange={(event) => onChange(event.target.value)}
				/>
			</div>
		</div>
	);
}

export function TextField({ field, id, value, onChange, disabled }) {
	return (
		<div className={cn('uplifters-site-builder-blocks-settings-field', `is-type-${field.type}`, disabled && 'is-disabled')}>
			<FieldText id={id} field={field} />
			<div className="uplifters-site-builder-blocks-settings-field-control">
				<input
					type={'url' === field.type ? 'url' : 'text'}
					className="uplifters-site-builder-blocks-text-control"
					name={field.name}
					id={id}
					value={String(value ?? '')}
					maxLength={field.maxLength || undefined}
					placeholder={field.placeholder || undefined}
					aria-describedby={field.help ? `${id}-help` : undefined}
					onChange={(event) => onChange(event.target.value)}
				/>
			</div>
		</div>
	);
}

function DateField({ field, id, value, onChange, disabled }) {
	return (
		<div className={cn('uplifters-site-builder-blocks-settings-field', 'is-type-date', disabled && 'is-disabled')}>
			<FieldText id={id} field={field} />
			<div className="uplifters-site-builder-blocks-settings-field-control">
				<input
					type="date"
					className="uplifters-site-builder-blocks-text-control"
					name={field.name}
					id={id}
					value={String(value ?? '')}
					aria-describedby={field.help ? `${id}-help` : undefined}
					onChange={(event) => onChange(event.target.value)}
				/>
			</div>
		</div>
	);
}

/** Each country's states, once WooCommerce has sent them. */
const STATES = {};

/**
 * A state or region of the country chosen in another field: a list where
 * WooCommerce knows the country's states, nothing where it has none.
 *
 * @param {Object}   props          Props.
 * @param {Object}   props.field    The field.
 * @param {string}   props.id       The input's id.
 * @param {string}   props.value    The state's code, or what was typed.
 * @param {Function} props.onChange Called with the new value.
 * @param {boolean}  props.disabled Whether the field is off.
 * @param {string}   props.country  The country picked in the other field.
 */
function StateField({ field, id, value, onChange, disabled, country }) {
	const box = useRef(null);
	const seen = useSeen(box);
	const [states, setStates] = useState(() => STATES[country] || null);

	useEffect(() => {
		if (!seen) { return undefined; }

		if (!country || STATES[country]) {
			setStates(STATES[country] || []);
			return undefined;
		}

		let gone = false;

		setStates(null);
		apiFetch({ path: `/wc/v3/data/countries/${country}` })
			.then((place) => {
				STATES[country] = (place.states || []).map((state) => ({ code: String(state.code), name: new window.DOMParser().parseFromString(state.name, 'text/html').body.textContent }));

				if (!gone) { setStates(STATES[country]); }
			})
			.catch(() => {
				if (!gone) { setStates([]); }
			});

		return () => {
			gone = true;
		};
	}, [country, seen]);

	const known = (states || []).some((state) => state.code === value);

	return (
		<div ref={box} className={cn('uplifters-site-builder-blocks-settings-field', 'is-type-select', disabled && 'is-disabled')} hidden={null !== states && !states.length}>
			<FieldText id={id} field={field} />
			<div className="uplifters-site-builder-blocks-settings-field-control">
				<select className="uplifters-site-builder-blocks-select-control" name={field.name} id={id} value={String(value ?? '')} onChange={(event) => onChange(event.target.value)}>
					<option value="">{__('None', 'uplifters-site-builder-blocks')}</option>
					{/* Until the list is here, and where the country changed, the value keeps its place. */}
					{value && !known ? <option value={value}>{null === states ? '…' : value}</option> : null}
					{(states || []).map((state) => <option key={state.code} value={state.code}>{state.name}</option>)}
				</select>
			</div>
		</div>
	);
}

function MediaField({ field, id, value, image, onChange, disabled }) {
	function openMedia() {
		if (disabled || typeof window.wp === 'undefined' || !window.wp.media) { return; }

		const frame = window.wp.media({
			title: field.label,
			button: { text: __('Use this image', 'uplifters-site-builder-blocks') },
			multiple: false,
			library: { type: 'image' },
		});

		frame.on('select', () => {
			const attachment = frame.state().get('selection').first().toJSON();

			onChange({
				id: Number(attachment.id) || 0,
				url: attachment.url || '',
				width: Number(attachment.width) || 0,
				height: Number(attachment.height) || 0,
			});
		});

		frame.open();
	}

	return (
		<MediaSettingCard
			title={field.label}
			description={field.help}
			previewId={`${id}-preview`}
			inputName={field.name}
			inputId={id}
			imageId={Number(value) || 0}
			imageUrl={Number(value) ? image.url : ''}
			isLogo={/logo/.test(field.id)}
			onChoose={openMedia}
			onRemove={() => onChange({ id: 0, url: '', width: 0, height: 0 })}
			className={disabled ? 'is-disabled' : ''}
		/>
	);
}

function MediaSettingCard({ title, description, previewId, inputName, inputId, imageId, imageUrl, isLogo = false, onChoose, onRemove, className }) {
	return (
		<div className={cn('uplifters-site-builder-blocks-settings-card', className)}>
			<h3 className="uplifters-site-builder-blocks-card-title">{title}</h3>
			{description ? <p className="uplifters-site-builder-blocks-card-desc">{description}</p> : null}
			<div
				className={cn('uplifters-site-builder-blocks-preview-box', isLogo && 'uplifters-site-builder-blocks-preview-logo')}
				id={previewId}
				style={!isLogo && imageUrl ? { backgroundImage: `url('${imageUrl}')` } : undefined}
			>
				{isLogo && imageUrl ? <img src={imageUrl} alt={__('Logo Preview', 'uplifters-site-builder-blocks')} /> : null}
				{!imageUrl ? <Dashicon icon={isLogo ? 'wordpress' : 'format-image'} /> : null}
			</div>
			<input type="hidden" name={inputName} id={inputId} value={imageId || ''} readOnly />
			<div className="uplifters-site-builder-blocks-card-actions">
				<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary uplifters-site-builder-blocks-upload-btn" onClick={onChoose}>
					{isLogo ? __('Choose Logo', 'uplifters-site-builder-blocks') : __('Choose Image', 'uplifters-site-builder-blocks')}
				</button>
				{imageUrl ? (
					<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-remove" onClick={onRemove}>
						{__('Remove', 'uplifters-site-builder-blocks')}
					</button>
				) : null}
			</div>
		</div>
	);
}
