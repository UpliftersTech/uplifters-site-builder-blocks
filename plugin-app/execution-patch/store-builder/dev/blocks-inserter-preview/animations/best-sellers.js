import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * The top three products, ranked #1, #2, #3, each with its "Best seller"
 * badge, rising into place in rank order.
 */
const CARDS = [ '#fde68a', '#c7d2fe', '#bbf7d0' ];

export default function BestSellersPreview() {
	const shown = useLoopIndex( CARDS.length + 1, 900 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch', gap: '0.45em' } }>
				<span style={ { fontSize: '0.8em', fontWeight: 800 } }>Best Sellers</span>
				<div style={ { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.4em' } }>
					{ CARDS.map( ( tone, i ) => (
						<motion.div
							key={ tone }
							animate={ { opacity: i < shown ? 1 : 0, y: i < shown ? '0em' : '0.6em' } }
							transition={ { duration: 0.35, ease: EASE } }
							style={ { border: '1px solid #e2e8f0', borderRadius: '0.4em', overflow: 'hidden', background: '#fff' } }
						>
							<div style={ { position: 'relative', aspectRatio: '1/1', background: tone } }>
								<span style={ { position: 'absolute', top: '0.25em', left: '0.25em', padding: '0.1em 0.35em', borderRadius: '0.2em', background: '#f59e0b', color: '#111827', fontSize: '0.36em', fontWeight: 700 } }>Best seller</span>
								<span style={ { position: 'absolute', bottom: '0.25em', left: '0.25em', minWidth: '1.4em', height: '1.4em', borderRadius: '999px', background: '#111827', color: '#fff', fontSize: '0.45em', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' } }>#{ i + 1 }</span>
							</div>
							<div style={ { padding: '0.3em' } }>
								<div style={ { height: '0.3em', width: '75%', borderRadius: '999px', background: '#cbd5e1' } } />
							</div>
						</motion.div>
					) ) }
				</div>
			</div>
		</div>
	);
}
