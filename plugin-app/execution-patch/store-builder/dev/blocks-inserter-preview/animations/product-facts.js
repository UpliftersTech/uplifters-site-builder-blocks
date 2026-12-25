import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * The facts line up one after another: SKU, category, tags, brand.
 */
const FACTS = [
	[ 'SKU', 'SKU-1042' ],
	[ 'Category', 'Shirts' ],
	[ 'Tags', 'Cotton, Summer' ],
	[ 'Brand', 'Northwind' ],
];

export default function ProductFactsPreview() {
	const shown = useLoopIndex( FACTS.length + 1, 900 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'flex-start', gap: '0.4em' } }>
				{ FACTS.map( ( [ label, value ], i ) => (
					<motion.div
						key={ label }
						animate={ { opacity: i < shown ? 1 : 0, x: i < shown ? '0em' : '-0.4em' } }
						transition={ { duration: 0.3, ease: EASE } }
						style={ { display: 'flex', gap: '0.4em', fontSize: '0.62em' } }
					>
						<span style={ { fontWeight: 700, opacity: 0.65 } }>{ label }</span>
						<span style={ { color: '#475569', textDecoration: i ? 'underline' : 'none' } }>{ value }</span>
					</motion.div>
				) ) }
			</div>
		</div>
	);
}
