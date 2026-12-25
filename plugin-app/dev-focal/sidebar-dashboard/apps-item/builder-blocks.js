import { useMemo, useRef, useState } from '@wordpress/element';
import { __, _n, sprintf } from '@wordpress/i18n';

import * as SiteIcons from '../../../execution-patch/site-builder/src';
import * as StoreIcons from '../../../execution-patch/store-builder/src';
import { cn, Dashicon, useSeen } from '../dashboard-header';
import { BlockCardFooter, isUsed, useBlockLibrary } from './block-library';
import { useStoreSwitch } from './store-switch';

/*
 * Apps → Site & Store Builder → Blocks: every block of the builder in one
 * library, the site's and the store's, with search, a chip per inserter
 * category (the site's first, then the store's) and "Not used".
 *
 * The store blocks follow the online store's switch at the top of the app
 * as it stands in the form, saved or not: switched off, they leave the library
 * and its chips, and a line says how to bring them back.
 *
 * Nothing here is hand-maintained: PHP sends each module's blocks and the
 * categories they are in (SidebarMenuRegister::blocks_data(),
 * blocks_on_disk(), categories_for()), with each block's title and
 * description from its block.json. Styled by builder-blocks.css.
 */

/**
 * The icon for a block, resolved from its slug: the source's icon exports
 * are named after the block slug ('posts-title' is PostsTitle). A block
 * whose icon has not been drawn yet gets a generic one.
 *
 * @param {string} slug Block slug.
 * @return {Element} Icon element.
 */
function iconForSlug( slug ) {
	const name = String( slug )
		.split( '-' )
		.filter( Boolean )
		.map( ( part ) => part.charAt( 0 ).toUpperCase() + part.slice( 1 ) )
		.join( '' );
	const Icon = SiteIcons[ name ] || StoreIcons[ name ];

	return Icon ? <Icon /> : <Dashicon icon="block-default" />;
}

/**
 * The search sits inside the settings form, where Enter would submit it.
 * Searching is live, so Enter has nothing to do.
 *
 * @param {KeyboardEvent} event Key press in the search field.
 */
function keepEnterFromSaving( event ) {
	if ( 'Enter' === event.key ) {
		event.preventDefault();
	}
}

/**
 * @param {Object} props
 * @param {Object} props.site  The site blocks: { blocks, categories }.
 * @param {Object} props.store The store blocks: { blocks, categories }.
 * @param {Object} props.app   The builder app, with its store state in `store`.
 */
export function BuilderBlocks( { site, store, app } ) {
	const storeState = app.store;
	const storeOn = useStoreSwitch(
		Boolean( storeState && storeState.available && storeState.enabled )
	);
	const [ filter, setFilter ] = useState( 'all' );
	const [ query, setQuery ] = useState( '' );
	const box = useRef( null );
	const library = useBlockLibrary( useSeen( box ) );

	const categories = useMemo(
		() => [
			...site.categories.map( ( category ) => ( {
				...category,
				store: false,
			} ) ),
			...( storeOn
				? store.categories.map( ( category ) => ( {
						...category,
						store: true,
					} ) )
				: [] ),
		],
		[ site.categories, store.categories, storeOn ]
	);

	const catalog = useMemo( () => {
		const label = ( id ) =>
			categories.find( ( category ) => category.id === id )?.label || '';

		return [ ...site.blocks, ...( storeOn ? store.blocks : [] ) ].map(
			( block ) => ( {
				...block,
				icon: iconForSlug( block.slug ),
				search: `${ String( block.slug ).replaceAll( '-', ' ' ) } ${ block.name } ${ block.description } ${ label( block.category ) }`.toLowerCase(),
			} )
		);
	}, [ site.blocks, store.blocks, storeOn, categories ] );

	const active =
		'all' === filter ||
		'unused' === filter ||
		categories.some( ( category ) => category.id === filter )
			? filter
			: 'all';

	const visible = useMemo( () => {
		const words = query
			.trim()
			.toLowerCase()
			.split( /\s+/ )
			.filter( Boolean );

		return catalog.filter( ( block ) => {
			const inFilter =
				'all' === active ||
				block.category === active ||
				( 'unused' === active &&
					false === isUsed( library, block.slug ) );

			return (
				inFilter &&
				words.every( ( word ) => block.search.includes( word ) )
			);
		} );
	}, [ active, catalog, query, library ] );

	const chip = ( id, label, extra = '' ) => (
		<button
			key={ id }
			type="button"
			className={ cn( id === active && 'is-active', extra ) }
			aria-pressed={ id === active }
			onClick={ () => setFilter( id ) }
		>
			{ label }
		</button>
	);

	return (
		<div ref={ box } id="uplifters-site-builder-blocks-block-library">
			<div className="uplifters-site-builder-blocks-section-heading uplifters-site-builder-blocks-library-heading">
				<div>
					<h2>{ __( 'Blocks', 'uplifters-site-builder-blocks' ) }</h2>
					<p className="uplifters-site-builder-blocks-library-count">
						{ sprintf(
							/* translators: %d: number of blocks. */
							_n(
								'%d block',
								'%d blocks',
								catalog.length,
								'uplifters-site-builder-blocks'
							),
							catalog.length
						) }
					</p>
				</div>
				<label className="uplifters-site-builder-blocks-search">
					<Dashicon icon="search" />
					<span className="screen-reader-text">
						{ __(
							'Search blocks',
							'uplifters-site-builder-blocks'
						) }
					</span>
					<input
						type="search"
						value={ query }
						onChange={ ( event ) => setQuery( event.target.value ) }
						onKeyDown={ keepEnterFromSaving }
						placeholder={ __(
							'Search blocks…',
							'uplifters-site-builder-blocks'
						) }
					/>
				</label>
			</div>

			<div className="uplifters-site-builder-blocks-library-bar">
				<div
					className="uplifters-site-builder-blocks-filters"
					role="group"
					aria-label={ __(
						'Filter blocks',
						'uplifters-site-builder-blocks'
					) }
				>
					{ chip(
						'all',
						__( 'All', 'uplifters-site-builder-blocks' )
					) }
					{ categories
						.filter( ( category ) => ! category.store )
						.map( ( category ) =>
							chip( category.id, category.label )
						) }
					{ categories.some( ( category ) => category.store ) ? (
						<span
							className="uplifters-site-builder-blocks-filters-divider"
							aria-hidden="true"
						/>
					) : null }
					{ /* After the divider and in green, "Store" goes without saying. */ }
					{ categories
						.filter( ( category ) => category.store )
						.map( ( category ) =>
							chip(
								category.id,
								category.label.replace( /^Store\s+/, '' ),
								'is-store'
							)
						) }
					{ library.usage
						? chip(
								'unused',
								__(
									'Not used',
									'uplifters-site-builder-blocks'
								),
								'is-unused'
							)
						: null }
				</div>
				<span className="uplifters-site-builder-blocks-result-count">
					<strong>{ visible.length }</strong>{ ' ' }
					{ __( 'shown', 'uplifters-site-builder-blocks' ) }
				</span>
			</div>

			{ storeState && ! storeOn ? (
				<p className="uplifters-site-builder-blocks-library-note">
					<Dashicon icon="cart" />
					{ storeState.available
						? __(
								'The online store is off, so its blocks are not listed here. Switch it on at the top of this app to add them.',
								'uplifters-site-builder-blocks'
							)
						: __(
								'The online store needs WooCommerce. Activate it to add shop, product, cart and account blocks.',
								'uplifters-site-builder-blocks'
							) }
				</p>
			) : null }

			<div className="uplifters-site-builder-blocks-block-grid">
				{ visible.map( ( block ) => (
					<article
						key={ block.slug }
						className="uplifters-site-builder-blocks-block-card is-visible"
						data-category={block.category}
						data-block={block.slug}
					>
						<div className="uplifters-site-builder-blocks-block-icon" aria-hidden="true">{block.icon}</div>
						<div><h3>{block.name}</h3><p>{block.description}</p></div>
						<span className="uplifters-site-builder-blocks-card-arrow dashicons dashicons-arrow-up-alt2" aria-hidden="true" />
						<BlockCardFooter slug={block.slug} name={block.name} library={library} />
					</article>
				))}
			</div>

			{ ! visible.length ? (
				<div className="uplifters-site-builder-blocks-empty">
					<Dashicon icon="search" />
					<h3>
						{ __(
							'No blocks found',
							'uplifters-site-builder-blocks'
						) }
					</h3>
					<p>
						{ __(
							'Try another search or category.',
							'uplifters-site-builder-blocks'
						) }
					</p>
				</div>
			) : null}
		</div>
	);
}
