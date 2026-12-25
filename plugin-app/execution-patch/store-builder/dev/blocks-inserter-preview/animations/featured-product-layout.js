import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * The whole section: the heading and the View all button over a line, then the
 * featured products in large cards arriving one after another.
 */
const CARDS = [ '#c7d2fe', '#fde68a' ];

export default function FeaturedProductLayoutPreview() {
	const shown = useLoopIndex( CARDS.length + 1, 900 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch', gap: '0.5em' } }>
				<div style={ { display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.35em', borderBottom: '1px solid #e2e8f0' } }>
					<span style={ { fontSize: '0.8em', fontWeight: 800 } }>Featured Products</span>
					<span style={ { padding: '0.3em 0.8em', borderRadius: '999px', background: '#111827', color: '#fff', fontSize: '0.45em', fontWeight: 600 } }>View all →</span>
				</div>
				<div style={ { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.45em' } }>
					{ CARDS.map( ( tone, i ) => (
						<motion.div
							key={ tone }
							animate={ { opacity: i < shown ? 1 : 0, y: i < shown ? '0em' : '0.5em' } }
							transition={ { duration: 0.35, ease: EASE } }
							style={ { position: 'relative', border: '1px solid #e2e8f0', borderRadius: '0.55em', overflow: 'hidden', background: '#fff', boxShadow: '0 0.15em 0.5em rgba(17,24,39,.08)' } }
						>
							<div style={ { height: '3.4em', background: tone } } />
							<span style={ { position: 'absolute', top: '0.3em', left: '0.3em', padding: '0.1em 0.35em', borderRadius: '0.2em', background: '#dc2626', color: '#fff', fontSize: '0.38em', fontWeight: 700 } }>−20%</span>
							<div style={ { padding: '0.4em', display: 'flex', flexDirection: 'column', gap: '0.25em' } }>
								<div style={ { height: '0.35em', width: '70%', borderRadius: '999px', background: '#111827' } } />
								<span style={ { alignSelf: 'flex-start', padding: '0.25em 0.5em', borderRadius: '0.3em', background: '#111827', color: '#fff', fontSize: '0.42em', fontWeight: 650 } }>Add to cart</span>
							</div>
						</motion.div>
					) ) }
				</div>
			</div>
		</div>
	);
}
