import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * The products just viewed, newest first: each new one slides in at the
 * front of the row.
 */
const PRODUCTS = [
	[ '#c7d2fe', 'Linen shirt', '$24' ],
	[ '#fde68a', 'Canvas tote', '$18' ],
	[ '#bbf7d0', 'Clay mug', '$12' ],
	[ '#fbcfe8', 'Wool scarf', '$30' ],
];

export default function RecentlyViewedPreview() {
	const shown = useLoopIndex( PRODUCTS.length, 1000 ) + 1;

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch', gap: '0.45em' } }>
				<span style={ { fontSize: '0.7em', fontWeight: 800 } }>Recently viewed</span>
				<div style={ { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.4em' } }>
					{ PRODUCTS.map( ( [ tone, name, price ], i ) => (
						<motion.div
							key={ name }
							animate={ { opacity: i < shown ? 1 : 0, y: i < shown ? '0em' : '0.4em' } }
							transition={ { duration: 0.3, ease: EASE } }
							style={ { border: '1px solid #e2e8f0', borderRadius: '0.45em', overflow: 'hidden', background: '#fff' } }
						>
							<div style={ { aspectRatio: '1/1', background: tone } } />
							<div style={ { padding: '0.3em' } }>
								<div style={ { fontSize: '0.45em', fontWeight: 700 } }>{ name }</div>
								<div style={ { fontSize: '0.42em', color: '#111827' } }>{ price }</div>
							</div>
						</motion.div>
					) ) }
				</div>
			</div>
		</div>
	);
}
