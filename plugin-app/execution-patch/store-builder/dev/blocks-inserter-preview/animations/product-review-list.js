import { motion, frame, stage, EASE } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * The rating summary: the average, then a bar per star filling to its
 * share, beside a review card.
 */
const BARS = [ 72, 18, 6, 2, 2 ];
const CYCLE = 3;

export default function ProductReviewListPreview() {
	return (
		<div style={ frame }>
			<div style={ { ...stage, flexDirection: 'row', alignItems: 'center', gap: '0.8em' } }>
				<div style={ { flex: '0 0 42%', display: 'flex', flexDirection: 'column', gap: '0.25em' } }>
					<strong style={ { fontSize: '1.4em', lineHeight: 1 } }>4.6</strong>
					<span style={ { fontSize: '0.6em', color: '#f59e0b', letterSpacing: '0.05em' } }>★★★★★</span>
					{ BARS.map( ( share, i ) => (
						<div key={ i } style={ { display: 'flex', alignItems: 'center', gap: '0.3em', fontSize: '0.45em' } }>
							<span style={ { width: '1.5em' } }>{ 5 - i }★</span>
							<span style={ { flex: 1, height: '0.6em', borderRadius: '999px', background: '#f1f5f9', overflow: 'hidden' } }>
								<motion.span
									animate={ { width: [ '0%', `${ share }%`, `${ share }%`, '0%' ] } }
									transition={ { duration: CYCLE, repeat: Infinity, delay: i * 0.08, times: [ 0, 0.3, 0.9, 1 ], ease: EASE } }
									style={ { display: 'block', height: '100%', borderRadius: '999px', background: '#f59e0b' } }
								/>
							</span>
						</div>
					) ) }
				</div>

				<div style={ { flex: 1, minWidth: 0, padding: '0.55em', border: '1px solid #e2e8f0', borderRadius: '0.5em', display: 'flex', flexDirection: 'column', gap: '0.3em' } }>
					<div style={ { display: 'flex', alignItems: 'center', gap: '0.35em' } }>
						<span style={ { width: '1.3em', height: '1.3em', borderRadius: '50%', background: '#c7d2fe', flexShrink: 0 } } />
						<strong style={ { fontSize: '0.55em' } }>Alex</strong>
						<span style={ { fontSize: '0.45em', color: '#16a34a', fontWeight: 700 } }>✓ Verified</span>
					</div>
					<span style={ { fontSize: '0.5em', color: '#f59e0b' } }>★★★★★</span>
					<span style={ { height: '0.4em', width: '90%', borderRadius: '0.2em', background: '#e2e8f0' } } />
					<span style={ { height: '0.4em', width: '70%', borderRadius: '0.2em', background: '#e2e8f0' } } />
				</div>
			</div>
		</div>
	);
}
