import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * The cart: two lines beside the totals; the second line's quantity steps
 * up and the totals follow it.
 */
const QUANTITIES = [ 1, 2, 3 ];

const money = ( value ) => `$${ value.toFixed( 2 ) }`;

export default function FullCartPreview() {
	const step = useLoopIndex( QUANTITIES.length, 1300 );
	const quantity = QUANTITIES[ step ];
	const total = 24 + 18 * quantity;

	const line = ( tone, name, price, qty, key ) => (
		<div key={ key } style={ { display: 'grid', gridTemplateColumns: '1.8em 1fr auto auto', gap: '0.4em', alignItems: 'center', padding: '0.35em 0', borderBottom: '1px solid #e5e7eb' } }>
			<span style={ { width: '1.8em', height: '1.8em', borderRadius: '0.3em', background: tone } } />
			<span style={ { fontSize: '0.5em', fontWeight: 700 } }>{ name }</span>
			<span style={ { display: 'inline-flex', alignItems: 'center', gap: '0.35em', padding: '0.1em 0.35em', border: '1px solid #d1d5db', borderRadius: '0.3em', fontSize: '0.45em' } }>
				<span>−</span>
				<motion.span key={ qty } initial={ { opacity: 0, y: '-0.3em' } } animate={ { opacity: 1, y: '0em' } } transition={ { duration: 0.25, ease: EASE } }>
					{ qty }
				</motion.span>
				<span>+</span>
			</span>
			<span style={ { fontSize: '0.5em', fontWeight: 800, minWidth: '3.2em', textAlign: 'right' } }>{ money( price * qty ) }</span>
		</div>
	);

	return (
		<div style={ frame }>
			<div style={ { ...stage, flexDirection: 'row', alignItems: 'flex-start', gap: '0.6em' } }>
				<div style={ { flex: '1 1 auto', borderTop: '1px solid #e5e7eb' } }>
					{ line( '#c7d2fe', 'Linen shirt', 24, 1, 'a' ) }
					{ line( '#fde68a', 'Canvas tote', 18, quantity, 'b' ) }
				</div>
				<div style={ { flex: '0 0 38%', display: 'flex', flexDirection: 'column', gap: '0.3em', padding: '0.5em', border: '1px solid #e5e7eb', borderRadius: '0.45em', background: '#f9fafb' } }>
					<span style={ { fontSize: '0.55em', fontWeight: 800 } }>Cart totals</span>
					<span style={ { display: 'flex', justifyContent: 'space-between', fontSize: '0.45em' } }>
						<span>Subtotal</span>
						<span>{ money( total ) }</span>
					</span>
					<span style={ { display: 'flex', justifyContent: 'space-between', fontSize: '0.5em', fontWeight: 800, paddingTop: '0.3em', borderTop: '1px solid #e5e7eb' } }>
						<span>Total</span>
						<motion.span key={ total } initial={ { color: '#16a34a' } } animate={ { color: '#111827' } } transition={ { duration: 0.8, ease: EASE } }>
							{ money( total ) }
						</motion.span>
					</span>
					<span style={ { marginTop: '0.2em', padding: '0.4em', borderRadius: '0.3em', background: '#111827', color: '#fff', fontSize: '0.42em', fontWeight: 700, textAlign: 'center' } }>Proceed to checkout</span>
				</div>
			</div>
		</div>
	);
}
