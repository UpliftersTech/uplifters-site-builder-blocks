import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * The order confirmation: a check and the thank-you line, then the next
 * steps lighting up one by one, from received to shipped.
 */
const STEPS = [ 'Order received', 'Packed', 'Shipped' ];

export default function OrderConfirmationPreview() {
	const done = useLoopIndex( STEPS.length + 1, 900 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch', gap: '0.45em' } }>
				<div style={ { display: 'flex', alignItems: 'center', gap: '0.45em', padding: '0.45em', border: '1px solid #e2e8f0', borderRadius: '0.45em', background: '#fff' } }>
					<span style={ { width: '1.5em', height: '1.5em', borderRadius: '50%', background: '#16a34a', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7em' } }>✓</span>
					<span style={ { fontSize: '0.62em', fontWeight: 800 } }>Thank you. Your order has been received.</span>
				</div>
				<div style={ { display: 'flex', flexDirection: 'column', gap: '0.3em', padding: '0.45em', border: '1px solid #e2e8f0', borderRadius: '0.45em', background: '#fff' } }>
					{ STEPS.map( ( step, i ) => (
						<div key={ step } style={ { display: 'flex', alignItems: 'center', gap: '0.4em' } }>
							<motion.span
								animate={ { background: i < done ? '#16a34a' : '#ffffff', color: i < done ? '#ffffff' : '#16a34a' } }
								transition={ { duration: 0.3, ease: EASE } }
								style={ { width: '1.1em', height: '1.1em', borderRadius: '50%', border: '2px solid #16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.45em', fontWeight: 800 } }
							>
								{ i < done ? '✓' : i + 1 }
							</motion.span>
							<span style={ { fontSize: '0.5em', fontWeight: 700 } }>{ step }</span>
						</div>
					) ) }
				</div>
			</div>
		</div>
	);
}
