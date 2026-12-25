import { useEffect, useRef, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';

import { cn, Dashicon, SectionHeading, useInView } from '../dashboard-header';
import { SectionMarker } from '../apps-item/settings-form';
import { useSiteStyle } from './site-style-data';

/*
 * Settings → Site style: the theme's style variations as cards (SiteLook,
 * site-look.php, sends them), and the site in the style picked, live, before
 * anything is saved.
 *
 * A whole look takes the place of everything; colors or fonts change only
 * those, and the two go together. The choices are the section's fields, sent
 * by the one settings form. Styled by site-style.css.
 */

const CHOICES = [
	{
		id: 'look',
		icon: 'admin-appearance',
		label: __('Whole look', 'uplifters-site-builder-blocks'),
		help: __('Colors, fonts and shapes together, in one click.', 'uplifters-site-builder-blocks'),
	},
	{
		id: 'palette',
		icon: 'art',
		label: __('Colors only', 'uplifters-site-builder-blocks'),
		help: __('A ready-made set of colors that go together; your fonts stay. To change one color on its own, use the Colors tab.', 'uplifters-site-builder-blocks'),
	},
	{
		id: 'typeset',
		icon: 'editor-textcolor',
		label: __('Fonts only', 'uplifters-site-builder-blocks'),
		help: __('A ready-made pair of fonts that go together; your colors stay. To choose a font on its own, use the Fonts tab.', 'uplifters-site-builder-blocks'),
	},
];

/**
 * One choice, as a card in its own colors and fonts.
 *
 * @param {Object}   props
 * @param {string}   props.kind     look, palette or typeset.
 * @param {string}   props.label    Its name.
 * @param {Object}   props.swatch   { background, text, colors, body, heading }.
 * @param {boolean}  props.selected Whether it is picked.
 * @param {Function} props.onPick   Picks it.
 */
function StyleCard({ kind, label, swatch, selected, onPick }) {
	const colors = 'typeset' !== kind;
	const fonts = 'palette' !== kind;

	return (
		<button
			type="button"
			className={cn('uplifters-site-builder-blocks-style-card', `is-${kind}`, selected && 'is-selected')}
			aria-pressed={selected}
			onClick={onPick}
		>
			<span
				className="uplifters-site-builder-blocks-style-card-art"
				style={colors ? { background: swatch.background, color: swatch.text } : undefined}
				aria-hidden="true"
			>
				{fonts ? <strong style={{ fontFamily: swatch.heading }}>Aa</strong> : null}
				{'typeset' === kind ? <em style={{ fontFamily: swatch.body }}>{__('Text', 'uplifters-site-builder-blocks')}</em> : null}
				{colors ? <span>{swatch.colors.map((color) => <i key={color} style={{ background: color }} />)}</span> : null}
			</span>
			<span className="uplifters-site-builder-blocks-style-card-name">
				{label}
				{selected ? <Dashicon icon="yes-alt" /> : null}
			</span>
		</button>
	);
}

/**
 * The site in the style picked, drawn at desktop width and scaled down. The
 * page in view stays until the next one is drawn, so picking never flashes.
 *
 * @param {Object} props
 * @param {string} props.src Address of the live look.
 */
function StylePreview({ src }) {
	const box = useRef(null);
	const inView = useInView(box);
	const [load, setLoad] = useState(false);
	const [shown, setShown] = useState('');
	const [width, setWidth] = useState(0);

	useEffect(() => {
		if (inView) { setLoad(true); }
	}, [inView]);

	useEffect(() => {
		const node = box.current;

		if (!node || !('ResizeObserver' in window)) { return undefined; }

		const observer = new window.ResizeObserver(() => setWidth(node.clientWidth));

		observer.observe(node);

		return () => observer.disconnect();
	}, []);

	const scale = width / 1280;
	const frames = [...new Set([shown, src].filter(Boolean))];

	return (
		<div ref={box} className={cn('uplifters-site-builder-blocks-style-preview', shown && 'is-ready', shown !== src && 'is-loading')}>
			{load && width ? frames.map((address) => (
				<iframe
					key={address}
					src={address}
					title={__('Your site in this style', 'uplifters-site-builder-blocks')}
					tabIndex={-1}
					className={address === shown ? 'is-shown' : ''}
					onLoad={() => setShown(address)}
					style={{ transform: `scale(${scale})` }}
				/>
			)) : null}
			<span className="uplifters-site-builder-blocks-style-preview-loading" aria-hidden="true"><i /><i /><i /></span>
		</div>
	);
}

/**
 * @param {Object}   props
 * @param {Object}   props.section  The section, from PHP.
 * @param {Object}   props.state    The form's values.
 * @param {Function} props.setValue Changes one.
 */
export function SiteStyleSection({ section, state, setValue }) {
	const style = useSiteStyle();
	const key = (id) => `${section.id}.${id}`;
	const value = (id) => state.values[key(id)] || '';
	const [open, setOpen] = useState('look');

	if (!style) {
		return null;
	}

	const choices = CHOICES
		.map((choice) => ({ ...choice, field: section.fields.find((field) => field.id === choice.id) }))
		.filter((choice) => choice.field);

	// A whole look brings its own colors and fonts, so it takes back a pick of either; they are kept apart from it the same way.
	const pick = (id, next, field) => {
		setValue(key(id), next === value(id) ? field.value : next);

		choices.filter((choice) => choice.id !== id && ('look' === id || 'look' === choice.id)).forEach((choice) => setValue(key(choice.id), choice.field.value));
	};

	const changed = choices.filter((choice) => value(choice.id) !== choice.field.value);
	const src = changed.reduce((url, choice) => `${url}&${encodeURIComponent(`${style.previewArg}[${choice.id}]`)}=${encodeURIComponent(value(choice.id))}`, style.previewUrl);
	const current = choices.find((choice) => choice.id === open) || choices[0];

	return (
		<div className="uplifters-site-builder-blocks-settings-section" id={`uplifters-site-builder-blocks-settings-${section.id}`}>
			<SectionHeading title={section.title}>{section.description}</SectionHeading>

			<SectionMarker section={section} state={state} />
			{choices.map((choice) => <input key={choice.id} type="hidden" name={choice.field.name} value={value(choice.id)} readOnly />)}

			<div className="uplifters-site-builder-blocks-style-layout">
				<div className="uplifters-site-builder-blocks-settings-card uplifters-site-builder-blocks-style-picker">
					<div className="uplifters-site-builder-blocks-style-kinds" role="group" aria-label={__('What to change', 'uplifters-site-builder-blocks')}>
						{choices.map((choice) => (
							<button key={choice.id} type="button" aria-pressed={choice === current} className={cn(choice === current && 'is-active')} onClick={() => setOpen(choice.id)}>
								<Dashicon icon={choice.icon} />
								{choice.label}
							</button>
						))}
					</div>
					{current ? <p className="uplifters-site-builder-blocks-style-kind-help">{current.help}</p> : null}
					<div className="uplifters-site-builder-blocks-style-cards">
						{'look' === current?.id && !current.field.value ? (
							<StyleCard kind="look" label={__('Yours, as it is now', 'uplifters-site-builder-blocks')} swatch={style.now} selected={!value('look')} onPick={() => pick('look', '', current.field)} />
						) : null}
						{current?.field.options.filter((option) => option.value).map((option) => (style.looks[option.value] ? (
							<StyleCard
								key={option.value}
								kind={current.id}
								label={option.label}
								swatch={style.looks[option.value]}
								selected={value(current.id) === option.value}
								onPick={() => pick(current.id, option.value, current.field)}
							/>
						) : null))}
					</div>
					<p className="uplifters-site-builder-blocks-style-note">
						{'look' === current?.id && changed.length
							? __('A whole look replaces the theme colors and fonts you changed. Colors and fonts you added yourself stay, and History can put everything back.', 'uplifters-site-builder-blocks')
							: sprintf(
								/* translators: %s: theme name. */
								__('From %s, your theme.', 'uplifters-site-builder-blocks'),
								style.theme
							)}
						{' '}
						<a href={style.editUrl}>{__('Every style, in the Site Editor', 'uplifters-site-builder-blocks')}</a>
					</p>
				</div>

				<div className="uplifters-site-builder-blocks-style-live">
					<p>
						<i aria-hidden="true" />
						{changed.length ? __('Trying it on your site · not saved yet', 'uplifters-site-builder-blocks') : __('Your site now', 'uplifters-site-builder-blocks')}
					</p>
					<StylePreview src={src} />
				</div>
			</div>
		</div>
	);
}
