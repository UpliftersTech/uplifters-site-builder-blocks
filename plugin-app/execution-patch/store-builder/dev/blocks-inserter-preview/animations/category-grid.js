import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * Category tiles, each with its image, name and product count; the one
 * pointed at lifts.
 */
const TILES = [
	[ '#c7d2fe', 'Clothing', '24 products' ],
	[ '#fde68a', 'Home', '18 products' ],
	[ '#bbf7d0', 'Garden', '9 products' ],
	[ '#fbcfe8', 'Beauty', '31 products' ],
];

export default function CategoryGridPreview() {
	const active = useLoopIndex( TILES.length, 1000 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch' } }>
				<div style={ { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.4em' } }>
					{ TILES.map( ( [ tone, name, count ], i ) => (
						<motion.div
							key={ name }
							animate={ { y: i === active ? '-0.25em' : '0em', boxShadow: i === active ? '0 0.4em 0.9em rgba(17,24,39,.15)' : '0 0 0 rgba(0,0,0,0)' } }
							transition={ { duration: 0.3, ease: EASE } }
							style={ { border: '1px solid #e2e8f0', borderRadius: '0.45em', overflow: 'hidden', background: '#fff', textAlign: 'center' } }
						>
							<div style={ { aspectRatio: '1/1', background: tone } } />
							<div style={ { padding: '0.3em 0.2em' } }>
								<div style={ { fontSize: '0.5em', fontWeight: 700 } }>{ name }</div>
								<div style={ { fontSize: '0.38em', color: '#6b7280' } }>{ count }</div>
							</div>
						</motion.div>
					) ) }
				</div>
			</div>
		</div>
	);
}
