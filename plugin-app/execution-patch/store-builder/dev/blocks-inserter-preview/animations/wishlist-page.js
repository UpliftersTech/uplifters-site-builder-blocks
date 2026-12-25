import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * The saved products in a table, each with its price, stock and buttons;
 * one is added to the cart.
 */
const ROWS = [
	[ '#c7d2fe', 'Linen shirt', '$24.00', 'In stock' ],
	[ '#fde68a', 'Canvas tote', '$18.00', 'In stock' ],
	[ '#bbf7d0', 'Clay mug', '$12.00', 'Only 2 left' ],
];

export default function WishlistPagePreview() {
	const active = useLoopIndex( ROWS.length, 1100 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch' } }>
				<div style={ { border: '1px solid #e5e7eb', borderRadius: '0.45em', overflow: 'hidden', background: '#fff' } }>
					{ ROWS.map( ( [ tone, name, price, stock ], i ) => (
						<div key={ name } style={ { display: 'grid', gridTemplateColumns: '1.6em 1fr auto auto auto', gap: '0.45em', alignItems: 'center', padding: '0.35em 0.45em', borderTop: i ? '1px solid #e5e7eb' : 'none' } }>
							<span style={ { width: '1.6em', height: '1.6em', borderRadius: '0.3em', background: tone } } />
							<span style={ { fontSize: '0.48em', fontWeight: 700 } }>{ name }</span>
							<span style={ { fontSize: '0.45em', fontWeight: 700 } }>{ price }</span>
							<span style={ { fontSize: '0.4em', fontWeight: 700, color: '#15803d' } }>{ stock }</span>
							<motion.span
								animate={ { background: i === active ? '#15803d' : '#111827' } }
								transition={ { duration: 0.25, ease: EASE } }
								style={ { padding: '0.3em 0.5em', borderRadius: '0.3em', color: '#fff', fontSize: '0.4em', fontWeight: 700 } }
							>
								{ i === active ? 'Added ✓' : 'Add to cart' }
							</motion.span>
						</div>
					) ) }
				</div>
			</div>
		</div>
	);
}
