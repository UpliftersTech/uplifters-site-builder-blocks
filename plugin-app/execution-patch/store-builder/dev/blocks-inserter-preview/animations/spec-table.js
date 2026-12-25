import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * A striped table, one row lighting up after another.
 */
const ROWS = [
	[ 'Weight', '1.2 kg' ],
	[ 'Dimensions', '40 × 30 × 12 cm' ],
	[ 'Material', 'Organic cotton' ],
	[ 'Color', 'Navy, Sand' ],
];

export default function SpecTablePreview() {
	const active = useLoopIndex( ROWS.length, 1100 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch', gap: 0 } }>
				{ ROWS.map( ( [ label, value ], i ) => (
					<motion.div
						key={ label }
						animate={ { backgroundColor: i === active ? '#e0f2fe' : '#f8fafc' } }
						transition={ { duration: 0.35, ease: EASE } }
						style={ { display: 'flex', padding: '0.45em 0.6em', borderBottom: '1px solid #e2e8f0', fontSize: '0.58em' } }
					>
						<span style={ { flex: '0 0 40%', fontWeight: 700 } }>{ label }</span>
						<span style={ { color: '#475569' } }>{ value }</span>
					</motion.div>
				) ) }
			</div>
		</div>
	);
}
