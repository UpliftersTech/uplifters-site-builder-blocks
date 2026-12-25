/**
 * The block cards' footer on Apps → Site & Store Builder, site and store
 * blocks alike: where the block is used, and whether the inserter offers it.
 * BlockLibrary (backend-kit/sidebar-dashboard/apps-item/
 * block-library.php) counts the places when the list opens and keeps the
 * hidden list.
 */

import apiFetch from '@wordpress/api-fetch';
import { useCallback, useEffect, useState } from '@wordpress/element';
import { __, _n, sprintf } from '@wordpress/i18n';

const ROUTE = '/uplifters-site-builder-blocks/v1/block-library';

/**
 * The hidden list and the usage, loaded once a block list opens.
 *
 * @param {boolean} open Whether it has.
 * @return {{hidden: string[], usage: Object|null, failed: boolean, setHidden: Function}} The list, the usage and a way to change the list.
 */
export function useBlockLibrary( open ) {
	const [ hidden, setHiddenList ] = useState( [] );
	const [ usage, setUsage ] = useState( null );
	const [ failed, setFailed ] = useState( false );

	useEffect( () => {
		if ( ! open ) {
			return undefined;
		}

		let live = true;

		apiFetch({ path: ROUTE })
			.then((data) => {
				if (live) {
					setHiddenList(data.hidden || []);
					setUsage(data.usage || {});
				}
			})
			.catch(() => live && setFailed(true));

		return () => {
			live = false;
		};
	}, [ open ] );

	const setHidden = useCallback((slug, next) => {
		setHiddenList((list) => (next ? [...list, slug] : list.filter((item) => item !== slug)));
		apiFetch({ path: ROUTE, method: 'POST', data: { slug, hidden: next } })
			.then((data) => setHiddenList(data.hidden || []))
			.catch(() => setHiddenList((list) => (next ? list.filter((item) => item !== slug) : [...list, slug])));
	}, []);

	return { hidden, usage, failed, setHidden };
}

/**
 * Whether a block is used anywhere; null while the count is loading.
 *
 * @param {Object} library useBlockLibrary()'s result.
 * @param {string} slug    Block slug.
 * @return {boolean|null} Whether it is used.
 */
export function isUsed(library, slug) {
	return library.usage ? Boolean(library.usage[slug]) : null;
}

/**
 * @param {Object} props
 * @param {string} props.slug    Block slug.
 * @param {string} props.name    Block title.
 * @param {Object} props.library useBlockLibrary()'s result.
 */
export function BlockCardFooter({ slug, name, library }) {
	const used = library.usage ? library.usage[slug] : null;
	const isHidden = library.hidden.includes(slug);
	let where = __('Counting where it is used…', 'uplifters-site-builder-blocks');

	if (library.failed) {
		where = __('Where it is used couldn\'t be counted.', 'uplifters-site-builder-blocks');
	} else if (library.usage && !used) {
		where = __('Not used yet', 'uplifters-site-builder-blocks');
	}

	return (
		<div className="uplifters-site-builder-blocks-block-usage">
			{used ? (
				<details>
					<summary>
						{sprintf(
							/* translators: %d: how many pages, templates and patterns use the block. */
							_n('Used in %d place', 'Used in %d places', used.count, 'uplifters-site-builder-blocks'),
							used.count
						)}
					</summary>
					<ul>
						{used.places.map((place) => (
							<li key={place.url || place.title}>
								{place.url ? <a href={place.url}>{place.title}</a> : place.title}
								<span> · {place.type}</span>
							</li>
						))}
						{used.count > used.places.length ? (
							<li>
								{sprintf(
									/* translators: %d: how many more places use the block. */
									__('and %d more', 'uplifters-site-builder-blocks'),
									used.count - used.places.length
								)}
							</li>
						) : null}
					</ul>
				</details>
			) : (
				<span className="uplifters-site-builder-blocks-block-usage-none">
					{ where }
				</span>
			) }
			{ /* A switch per block: on, the block is offered in the editor's inserter;
			    off, it is hidden there (pages that use it keep showing it). No
			    name, so the settings form never posts it; it saves at once. */ }
			<span
				className={ `uplifters-site-builder-blocks-block-inserter${ isHidden ? ' is-hidden' : '' }` }
			>
				<span aria-hidden="true">
					{ __( 'In the inserter', 'uplifters-site-builder-blocks' ) }
				</span>
				<label className="uplifters-site-builder-blocks-switch is-small">
					<input
						type="checkbox"
						role="switch"
						checked={ ! isHidden }
						onChange={ () => library.setHidden( slug, ! isHidden ) }
						aria-label={ sprintf(
							/* translators: %s: block name. */
							__(
								'Show %s in the inserter',
								'uplifters-site-builder-blocks'
							),
							name
						) }
					/>
					<span className="uplifters-site-builder-blocks-slider" />
				</label>
			</span>
		</div>
	);
}
