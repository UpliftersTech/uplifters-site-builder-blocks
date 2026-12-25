import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * Price-range tiles light up in turn, from "Under $25" to "$100+".
 */
const TILES = [
	[ '#dbeafe', 'Under $25' ],
	[ '#dcfce7', '$25 – $50' ],
	[ '#fef3c7', '$50 – $100' ],
	[ '#ffe4e6', '$100+' ],
];

export default function ShopByPricePreview() {
	const active = useLoopIndex( TILES.length, 900 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch' } }>
				<div style={ { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.4em' } }>
					{ TILES.map( ( [ tone, label ], i ) => (
						<motion.div
							key={ label }
							animate={ { y: i === active ? '-0.2em' : '0em', borderColor: i === active ? '#111827' : '#e2e8f0' } }
							transition={ { duration: 0.3, ease: EASE } }
							style={ { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.15em', height: '2.6em', border: '1px solid #e2e8f0', borderRadius: '0.45em', background: tone } }
						>
							<span style={ { fontSize: '0.62em', fontWeight: 800 } }>{ label }</span>
							<span style={ { fontSize: '0.38em', color: '#4b5563' } }>12 products</span>
						</motion.div>
					) ) }
				</div>
			</div>
		</div>
	);
}
