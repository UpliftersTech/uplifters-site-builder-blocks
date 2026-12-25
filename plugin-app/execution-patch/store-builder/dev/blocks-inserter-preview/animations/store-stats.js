import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * The store's real numbers in a row, rising into place one after another.
 */
const STATS = [
	[ '12,400+', 'Orders delivered' ],
	[ '8,900+', 'Customers' ],
	[ '4.8', 'Average rating' ],
];

export default function StoreStatsPreview() {
	const shown = useLoopIndex( STATS.length + 1, 700 );

	return (
		<div style={ frame }>
			<div style={ { ...stage } }>
				<div style={ { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)' } }>
					{ STATS.map( ( [ number, label ], i ) => (
						<div key={ label } style={ { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2em', borderLeft: i ? '1px solid #e5e7eb' : 'none' } }>
							<motion.span
								animate={ { opacity: i < shown ? 1 : 0.15, y: i < shown ? '0em' : '0.3em' } }
								transition={ { duration: 0.35, ease: EASE } }
								style={ { fontSize: '1.15em', fontWeight: 800 } }
							>
								{ number }
							</motion.span>
							<span style={ { fontSize: '0.45em', color: '#6b7280' } }>{ label }</span>
						</div>
					) ) }
				</div>
			</div>
		</div>
	);
}
