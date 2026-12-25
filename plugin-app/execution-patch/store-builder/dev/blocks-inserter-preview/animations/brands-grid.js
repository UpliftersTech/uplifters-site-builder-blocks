import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * A grid of brand logos in gray; the one pointed at turns to color.
 */
const BRANDS = [
	[ '#2563eb', 'NOVA' ],
	[ '#dc2626', 'ARC' ],
	[ '#16a34a', 'leaf' ],
	[ '#9333ea', 'Mode' ],
	[ '#ea580c', 'Kite' ],
	[ '#0891b2', 'Tide' ],
];

export default function BrandsGridPreview() {
	const active = useLoopIndex( BRANDS.length, 900 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch' } }>
				<div style={ { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.4em' } }>
					{ BRANDS.map( ( [ color, name ], i ) => (
						<motion.div
							key={ name }
							animate={ { color: i === active ? color : '#9ca3af', opacity: i === active ? 1 : 0.7 } }
							transition={ { duration: 0.3, ease: EASE } }
							style={ { display: 'flex', alignItems: 'center', justifyContent: 'center', height: '2.2em', border: '1px solid #e2e8f0', borderRadius: '0.4em', background: '#fff', fontSize: '0.7em', fontWeight: 800, letterSpacing: '0.04em' } }
						>
							{ name }
						</motion.div>
					) ) }
				</div>
			</div>
		</div>
	);
}
