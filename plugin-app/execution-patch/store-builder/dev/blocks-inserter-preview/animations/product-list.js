import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * Horizontal cards slide in one by one: the image on the left, the name,
 * stars, price, a line of description and the button beside it.
 */
const ROWS = [ '#c7d2fe', '#fde68a', '#bbf7d0' ];

export default function ProductListPreview() {
	const shown = useLoopIndex( ROWS.length + 1, 800 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch', gap: '0.4em' } }>
				{ ROWS.map( ( tone, i ) => (
					<motion.div
						key={ tone }
						animate={ { opacity: i < shown ? 1 : 0, x: i < shown ? '0em' : '-0.6em' } }
						transition={ { duration: 0.35, ease: EASE } }
						style={ { display: 'flex', gap: '0.5em', alignItems: 'center', padding: '0.35em', border: '1px solid #e2e8f0', borderRadius: '0.45em', background: '#fff' } }
					>
						<div style={ { flex: '0 0 2.6em', height: '2.6em', borderRadius: '0.3em', background: tone } } />
						<div style={ { flex: 1, display: 'flex', flexDirection: 'column', gap: '0.2em' } }>
							<div style={ { height: '0.32em', width: '55%', borderRadius: '999px', background: '#111827' } } />
							<span style={ { fontSize: '0.45em', color: '#f59e0b', letterSpacing: '0.05em' } }>★★★★★</span>
							<div style={ { height: '0.25em', width: '85%', borderRadius: '999px', background: '#cbd5e1' } } />
						</div>
						<span style={ { padding: '0.25em 0.5em', borderRadius: '0.3em', background: '#111827', color: '#fff', fontSize: '0.45em', fontWeight: 650 } }>Add to cart</span>
					</motion.div>
				) ) }
			</div>
		</div>
	);
}
