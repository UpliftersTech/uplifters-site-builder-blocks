import { AnimatePresence, motion, frame, stage, row, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * A search is typed into the box, letter by letter, and matching products
 * drop in under it with their image and price.
 */
const QUERY = 'shirt';

const RESULTS = [
	{ name: 'Linen Shirt', price: '$48.00', tint: '#e0e7ff' },
	{ name: 'Denim Shirt', price: '$56.00', tint: '#dbeafe' },
	{ name: 'Oxford Shirt', price: '$42.00', tint: '#fce7f3' },
];

export default function ProductSearchPreview() {
	const step = useLoopIndex( 8, 450 );
	const typed = QUERY.slice( 0, Math.min( QUERY.length, step ) );
	const showResults = step >= 3;

	return (
		<div style={ frame }>
			<div style={ { ...stage, justifyContent: 'flex-start', gap: '0.35em' } }>
				<div
					style={ {
						...row,
						justifyContent: 'space-between',
						width: '86%',
						height: '1.9em',
						padding: '0 0.7em',
						border: '1px solid #cbd5e1',
						borderRadius: '0.4em',
						background: '#fff',
						fontSize: '0.7em',
						color: '#172033',
					} }
				>
					<span style={ { opacity: typed ? 1 : 0.5 } }>{ typed || 'Search products…' }</span>
					<svg viewBox="0 0 16 16" width="1em" height="1em" fill="currentColor" aria-hidden="true">
						<path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
					</svg>
				</div>

				<AnimatePresence>
					{ showResults && (
						<motion.div
							key="results"
							initial={ { opacity: 0, y: '-0.4em' } }
							animate={ { opacity: 1, y: 0 } }
							exit={ { opacity: 0, y: '-0.4em' } }
							transition={ { duration: 0.3, ease: EASE } }
							style={ {
								width: '86%',
								padding: '0.3em 0',
								border: '1px solid #e2e8f0',
								borderRadius: '0.45em',
								background: '#fff',
								boxShadow: '0 0.6em 1.2em rgba(15, 23, 42, 0.12)',
							} }
						>
							{ RESULTS.map( ( result, index ) => (
								<div
									key={ result.name }
									style={ {
										...row,
										gap: '0.5em',
										padding: '0.3em 0.6em',
										background: index === 0 ? '#f3f4f6' : 'transparent',
									} }
								>
									<span style={ { width: '1.5em', height: '1.5em', borderRadius: '0.25em', background: result.tint, flexShrink: 0 } } />
									<span style={ { display: 'grid' } }>
										<strong style={ { fontSize: '0.55em' } }>{ result.name }</strong>
										<span style={ { fontSize: '0.5em', color: '#475569' } }>{ result.price }</span>
									</span>
								</div>
							) ) }
						</motion.div>
					) }
				</AnimatePresence>
			</div>
		</div>
	);
}
