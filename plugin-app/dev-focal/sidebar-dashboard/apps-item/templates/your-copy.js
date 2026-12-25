import apiFetch from '@wordpress/api-fetch';
import { useEffect, useRef, useState } from '@wordpress/element';
import { __, _n, sprintf } from '@wordpress/i18n';

import { cn, confirmed, Dashicon, tell } from '../../dashboard-header';
import { changedLooks } from './looks';

/*
 * A template's, part's or section's own saved version, said plainly
 * (TemplateCopies, template-copies.php, sends its state with each card).
 *
 * Once someone saves a template or part, WordPress shows their copy and an
 * update to the design no longer reaches it. A card says which version shows,
 * with what can be done about it, in one line on the bottom edge of its
 * picture (CopyBar): in the open, so nobody has to look for it, and in the
 * picture's own room, so a card with a version is as tall as the cards
 * beside it.
 *
 *   Your version   See original, and Reset: the design as shipped shows
 *                  again; the copy goes to the trash, kept as long as
 *                  WordPress keeps it.
 *   New design     When an update changed the design the copy was made from:
 *                  See it, Use it, or Keep mine (no more notice until the
 *                  next one).
 *   Original       While the earlier copy is kept: Bring back my version.
 *
 * Reset all to original (ResetAll) does Reset for every version of a tab's
 * templates, or of the sections, at once.
 *
 * The Site Editor says the same (template-copy-notice.js). A section's own
 * version (type pattern, TemplatesSections) works the same way, through a
 * route of its own. Styled by your-copy.css.
 */

const ROUTE = '/uplifters-site-builder-blocks/v1/templates/copy';
const PATTERN_ROUTE = '/uplifters-site-builder-blocks/v1/templates/pattern-copy';

/**
 * A card's version and what can be done with it.
 *
 * @param {Object}   copy     State from PHP, or null.
 * @param {string}   title    The template's, part's or section's name.
 * @param {Function} onChange Optional: called with the new state.
 * @return {{state: Object, busy: boolean, shown: boolean, run: Function}} The version.
 */
export function useYourCopy(copy, title, onChange) {
	const [state, setState] = useState(copy);
	const [busy, setBusy] = useState(false);
	// The card can hand over a new state too (a section's first own version).
	const mark = copy ? `${copy.id}|${copy.own}|${copy.newer}|${copy.kept}` : '';
	const [seen, setSeen] = useState(mark);

	if (seen !== mark) {
		setSeen(mark);
		setState(copy);
	}

	const run = async (action) => {
		if ('original' === action) {
			const question = state.days
				? sprintf(
					/* translators: 1: a template's or part's name, 2: a number of days. */
					__('Show the original "%1$s" instead of your version? Your version is kept for %2$d days, and Bring back my version on its card puts it back.', 'uplifters-site-builder-blocks'),
					title,
					state.days
				)
				: sprintf(
					/* translators: %s: a template's or part's name. */
					__('Show the original "%s" instead of your version? Your version is removed for good.', 'uplifters-site-builder-blocks'),
					title
				);

			if (!confirmed(question)) { return; }
		}

		setBusy(true);

		try {
			const next = await apiFetch(
				'pattern' === state.type
					? { path: PATTERN_ROUTE, method: 'POST', data: { name: state.slug, action } }
					: { path: ROUTE, method: 'POST', data: { type: state.type, slug: state.slug, action } }
			);

			changedLooks();
			// The way to the original stays: the route does not send it.
			next.originalUrl = next.originalUrl || state.originalUrl;
			setState(next);
			onChange?.(next);
		} catch (error) {
			tell(error?.message || __('Something went wrong. Please try again.', 'uplifters-site-builder-blocks'));
		}

		setBusy(false);
	};

	return { state, busy, run, shown: Boolean(state && (state.own || state.kept)) };
}

/**
 * Which version shows: in a word or two for the card, and in full for its tip.
 *
 * @param {Object} state The version's state.
 * @return {{tone: string, short: string, long: string}} Words.
 */
function said(state) {
	if (!state.own) {
		return {
			tone: 'is-kept',
			short: __('Original', 'uplifters-site-builder-blocks'),
			long: state.keptUntil
				? sprintf(
					/* translators: %s: a date. */
					__('Your version is kept until %s.', 'uplifters-site-builder-blocks'),
					state.keptUntil
				)
				: __('Your version is kept for now.', 'uplifters-site-builder-blocks'),
		};
	}

	if (state.newer) {
		return {
			tone: 'is-newer',
			short: __('New design', 'uplifters-site-builder-blocks'),
			long: __('An update brought a newer design. Your own version is showing, so the update did not change it.', 'uplifters-site-builder-blocks'),
		};
	}

	return {
		tone: 'is-own',
		short: __('Your version', 'uplifters-site-builder-blocks'),
		long: __('It shows in place of the original, so updates to this design don\'t reach it.', 'uplifters-site-builder-blocks'),
	};
}

/**
 * The line on the bottom edge of a card's picture: which version shows, and
 * what can be done with it. Nothing for a card with no version of its own.
 *
 * @param {Object} props
 * @param {Object} props.version From useYourCopy().
 * @param {string} props.title   The template's, part's or section's name.
 */
export function CopyBar({ version, title }) {
	const { state, busy, run, shown } = version;
	const bar = useRef(null);
	const pressed = useRef(false);

	// The option pressed is gone once it has worked: the keyboard stays in the line.
	useEffect(() => {
		if (!busy && pressed.current) {
			pressed.current = false;
			bar.current?.focus({ preventScroll: true });
		}
	}, [busy]);

	if (!shown) {
		return null;
	}

	const words = said(state);
	const kept = state.days
		? sprintf(
			/* translators: %d: a number of days. */
			_n('Your version is kept for %d day.', 'Your version is kept for %d days.', state.days, 'uplifters-site-builder-blocks'),
			state.days
		)
		: __('Your version is removed for good.', 'uplifters-site-builder-blocks');

	const see = (label, tip) => state.originalUrl && (
		<a href={state.originalUrl} target="_blank" rel="noopener noreferrer" title={tip}>{label}</a>
	);

	const option = (action, label, tip) => (
		<button
			type="button"
			title={tip}
			onClick={() => {
				pressed.current = true;
				run(action);
			}}
			disabled={busy}
		>
			{label}
		</button>
	);

	let options;

	if (!state.own) {
		options = option('bring-back', __('Bring back my version', 'uplifters-site-builder-blocks'), words.long);
	} else if (state.newer) {
		options = (
			<>
				{see(__('See it', 'uplifters-site-builder-blocks'), __('Opens the new design in a new tab.', 'uplifters-site-builder-blocks'))}
				{option('original', __('Use it', 'uplifters-site-builder-blocks'), `${__('Shows the new design.', 'uplifters-site-builder-blocks')} ${kept}`)}
				{option('keep', __('Keep mine', 'uplifters-site-builder-blocks'), __('Your version stays, with no more notice until the next new design.', 'uplifters-site-builder-blocks'))}
			</>
		);
	} else {
		options = (
			<>
				{see(__('See original', 'uplifters-site-builder-blocks'), __('Opens the original design in a new tab.', 'uplifters-site-builder-blocks'))}
				{option('original', __('Reset', 'uplifters-site-builder-blocks'), `${__('Shows the original design again.', 'uplifters-site-builder-blocks')} ${kept}`)}
			</>
		);
	}

	return (
		<div
			ref={bar}
			className={cn('uplifters-site-builder-blocks-copy-bar', words.tone)}
			role="group"
			aria-label={sprintf(
				/* translators: 1: a template's, part's or section's name, 2: which version of it shows, such as "Your version". */
				__('%1$s: %2$s', 'uplifters-site-builder-blocks'),
				title,
				words.short
			)}
			aria-busy={busy}
			tabIndex={-1}
		>
			<span title={words.long}>{words.short}</span>
			<div>{options}</div>
		</div>
	);
}

/**
 * Reset all to original, for the templates of a tab or for the sections,
 * with how many it would reset. Dimmed, saying why, while there is none.
 *
 * @param {Object}   props
 * @param {string}   props.className How it stands: a button's kind.
 * @param {number}   props.count     How many have a version of the person's.
 * @param {boolean}  props.busy      Whether it is at work.
 * @param {string}   props.about     What it does.
 * @param {string}   props.nothing   Why there is nothing to reset.
 * @param {Function} props.onClick   Called when it is pressed.
 */
export function ResetAll({ className, count, busy, about, nothing, onClick }) {
	return (
		<button
			type="button"
			className={cn('uplifters-site-builder-blocks-btn', className, 'uplifters-site-builder-blocks-reset-all')}
			onClick={onClick}
			disabled={!count || busy}
			title={count ? about : nothing}
		>
			<Dashicon icon="image-rotate" />
			{busy ? __('Resetting…', 'uplifters-site-builder-blocks') : __('Reset all to original', 'uplifters-site-builder-blocks')}
			{count ? <i>{count}</i> : null}
		</button>
	);
}
