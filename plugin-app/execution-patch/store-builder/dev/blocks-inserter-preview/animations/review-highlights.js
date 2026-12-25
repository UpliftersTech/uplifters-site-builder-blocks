import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * The store's rating over three real-looking reviews; each in turn comes
 * forward.
 */
const REVIEWS = [
	[ 'Soft and fits perfectly. Ordering another colour.', 'Jane D.' ],
	[ 'Arrived in two days, beautifully packed.', 'Omar K.' ],
	[ 'Great quality for the price. Recommended!', 'Lena M.' ],
];

export default function ReviewHighlightsPreview() {
	const active = useLoopIndex( REVIEWS.length, 1300 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch', gap: '0.45em' } }>
				<div style={ { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4em' } }>
					<span style={ { fontSize: '1.05em', fontWeight: 800 } }>4.8</span>
					<span style={ { color: '#f59e0b', fontSize: '0.65em', letterSpacing: '0.1em' } }>★★★★★</span>
					<span style={ { fontSize: '0.42em', color: '#6b7280' } }>Based on 1,284 reviews</span>
				</div>
				<div style={ { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.4em' } }>
					{ REVIEWS.map( ( [ text, name ], i ) => (
						<motion.div
							key={ name }
							animate={ { y: i === active ? '-0.25em' : '0em', boxShadow: i === active ? '0 0.4em 0.9em rgba(17,24,39,.15)' : '0 0 0 rgba(0,0,0,0)' } }
							transition={ { duration: 0.3, ease: EASE } }
							style={ { display: 'flex', flexDirection: 'column', gap: '0.25em', padding: '0.45em', border: '1px solid #e2e8f0', borderRadius: '0.45em', background: '#fff' } }
						>
							<span style={ { color: '#f59e0b', fontSize: '0.45em', letterSpacing: '0.08em' } }>★★★★★</span>
							<span style={ { fontSize: '0.42em', lineHeight: 1.4, color: '#374151' } }>{ text }</span>
							<span style={ { fontSize: '0.4em', fontWeight: 700 } }>
								{ name } <span style={ { color: '#15803d', fontWeight: 600 } }>· Verified owner</span>
							</span>
						</motion.div>
					) ) }
				</div>
			</div>
		</div>
	);
}
