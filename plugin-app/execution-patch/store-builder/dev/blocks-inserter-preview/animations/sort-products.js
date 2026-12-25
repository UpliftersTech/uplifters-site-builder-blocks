import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * The sort order changes, and the products line up by price.
 */
const ORDERS = [
	{ label: 'Default sorting', prices: [ 24, 58, 12, 40 ] },
	{ label: 'Price: low to high', prices: [ 12, 24, 40, 58 ] },
	{ label: 'Price: high to low', prices: [ 58, 40, 24, 12 ] },
];

const TONES = { 12: '#bfdbfe', 24: '#fde68a', 40: '#bbf7d0', 58: '#fecaca' };

export default function SortProductsPreview() {
	const order = ORDERS[ useLoopIndex( ORDERS.length, 1500 ) ];

	return (
		<div style={ frame }>
			<div style={ { ...stage, gap: '0.7em' } }>
				<div style={ { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.4em', width: '100%' } }>
					<span style={ { fontSize: '0.5em', fontWeight: 700 } }>Sort by</span>
					<motion.span
						key={ order.label }
						initial={ { opacity: 0 } }
						animate={ { opacity: 1 } }
						transition={ { duration: 0.3, ease: EASE } }
						style={ { display: 'inline-flex', justifyContent: 'space-between', gap: '0.8em', minWidth: '8.5em', padding: '0.35em 0.6em', border: '1px solid #d1d5db', borderRadius: '0.4em', background: '#fff', fontSize: '0.5em' } }
					>
						{ order.label }
						<span aria-hidden="true">▾</span>
					</motion.span>
				</div>
				<div style={ { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.45em', width: '100%' } }>
					{ order.prices.map( ( price, index ) => (
						<motion.div
							key={ `${ order.label }-${ index }` }
							initial={ { opacity: 0, y: 6 } }
							animate={ { opacity: 1, y: 0 } }
							transition={ { duration: 0.35, delay: index * 0.06, ease: EASE } }
							style={ { display: 'flex', flexDirection: 'column', gap: '0.25em' } }
						>
							<div style={ { aspectRatio: '1 / 1', borderRadius: '0.4em', background: TONES[ price ] } } />
							<span style={ { fontSize: '0.45em', fontWeight: 700 } }>${ price }.00</span>
						</motion.div>
					) ) }
				</div>
			</div>
		</div>
	);
}
