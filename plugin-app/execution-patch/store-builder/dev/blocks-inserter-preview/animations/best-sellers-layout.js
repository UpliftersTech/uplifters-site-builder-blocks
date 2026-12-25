import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * The whole section: the heading and the View all button over a line, then the
 * ranked cards arriving one after another.
 */
const CARDS = [ '#c7d2fe', '#fbcfe8', '#bbf7d0' ];

export default function BestSellersLayoutPreview() {
	const shown = useLoopIndex( CARDS.length + 1, 900 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch', gap: '0.5em' } }>
				<div style={ { display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.35em', borderBottom: '1px solid #e2e8f0' } }>
					<span style={ { fontSize: '0.8em', fontWeight: 800 } }>Best Sellers</span>
					<span style={ { padding: '0.3em 0.8em', borderRadius: '999px', background: '#111827', color: '#fff', fontSize: '0.45em', fontWeight: 600 } }>View all →</span>
				</div>
				<div style={ { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.4em' } }>
					{ CARDS.map( ( tone, i ) => (
						<motion.div
							key={ tone }
							animate={ { opacity: i < shown ? 1 : 0, y: i < shown ? '0em' : '0.5em' } }
							transition={ { duration: 0.35, ease: EASE } }
							style={ { border: '1px solid #e2e8f0', borderRadius: '0.4em', overflow: 'hidden', background: '#fff', boxShadow: '0 0.15em 0.5em rgba(17,24,39,.08)' } }
						>
							<div style={ { position: 'relative', aspectRatio: '1/1', background: tone } }>
								<span style={ { position: 'absolute', top: '0.3em', left: '0.3em', width: '1.3em', height: '1.3em', borderRadius: '999px', background: '#111827', color: '#fff', fontSize: '0.4em', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' } }>{ i + 1 }</span>
							</div>
							<div style={ { padding: '0.35em' } }>
								<div style={ { height: '0.35em', width: '80%', borderRadius: '999px', background: '#cbd5e1' } } />
							</div>
						</motion.div>
					) ) }
				</div>
			</div>
		</div>
	);
}
