import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * The page links under a product listing, moving from page to page.
 */
const PAGES = [ 1, 2, 3, 4, 5 ];

const link = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: '1.8em', height: '1.8em', padding: '0 0.4em', border: '1px solid #d1d5db', borderRadius: '0.35em', boxSizing: 'border-box', fontSize: '0.5em' };

export default function ProductPaginationPreview() {
	const current = PAGES[ useLoopIndex( 3, 1200 ) ];

	return (
		<div style={ frame }>
			<div style={ { ...stage, gap: '0.8em' } }>
				<div style={ { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.4em', width: '100%' } }>
					{ [ '#bfdbfe', '#fde68a', '#bbf7d0', '#fecaca' ].map( ( tone, index ) => (
						<motion.div
							key={ `${ current }-${ index }` }
							initial={ { opacity: 0 } }
							animate={ { opacity: 1 } }
							transition={ { duration: 0.3, delay: index * 0.05, ease: EASE } }
							style={ { aspectRatio: '1 / 1', borderRadius: '0.35em', background: tone } }
						/>
					) ) }
				</div>
				<div style={ { display: 'flex', gap: '0.3em' } }>
					<span style={ { ...link, color: current === 1 ? '#d1d5db' : '#111827' } }>‹</span>
					{ PAGES.map( ( page ) => (
						<motion.span
							key={ page }
							animate={ { background: page === current ? '#111827' : '#ffffff', color: page === current ? '#ffffff' : '#111827' } }
							transition={ { duration: 0.25, ease: EASE } }
							style={ link }
						>
							{ page }
						</motion.span>
					) ) }
					<span style={ link }>›</span>
				</div>
			</div>
		</div>
	);
}
