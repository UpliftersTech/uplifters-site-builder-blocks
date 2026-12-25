import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * An order number and email go in; the order comes back with its status.
 */
const field = { flex: '1 1 0', height: '1.4em', border: '1px solid #d1d5db', borderRadius: '0.3em', display: 'flex', alignItems: 'center', padding: '0 0.4em', fontSize: '0.4em', background: '#fff' };

export default function OrderTrackingPreview() {
	const found = useLoopIndex( 2, 1700 ) === 1;

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch', gap: '0.45em', padding: '0.6em', border: '1px solid #e5e7eb', borderRadius: '0.6em' } }>
				<span style={ { fontSize: '0.6em', fontWeight: 800 } }>Track your order</span>
				{ found ? (
					<motion.div
						key="found"
						initial={ { opacity: 0, y: 4 } }
						animate={ { opacity: 1, y: 0 } }
						transition={ { duration: 0.35, ease: EASE } }
						style={ { display: 'flex', flexDirection: 'column', gap: '0.3em' } }
					>
						<span style={ { display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.45em', fontWeight: 700 } }>
							Order #1024
							<span style={ { padding: '0.15em 0.6em', borderRadius: '999px', background: '#dcfce7', color: '#15803d' } }>Completed</span>
						</span>
						{ [ [ 'Linen Shirt × 1', '$48.00' ], [ 'Canvas Tote × 2', '$30.00' ] ].map( ( [ name, total ] ) => (
							<span key={ name } style={ { display: 'flex', justifyContent: 'space-between', paddingBottom: '0.25em', borderBottom: '1px solid #e5e7eb', fontSize: '0.4em' } }>
								<span>{ name }</span>
								<span>{ total }</span>
							</span>
						) ) }
					</motion.div>
				) : (
					<motion.div key="form" initial={ { opacity: 0 } } animate={ { opacity: 1 } } transition={ { duration: 0.3, ease: EASE } } style={ { display: 'flex', flexDirection: 'column', gap: '0.4em' } }>
						<div style={ { display: 'flex', gap: '0.4em' } }>
							<span style={ field }>1024</span>
							<span style={ field }>alex@example.com</span>
						</div>
						<span style={ { alignSelf: 'flex-start', padding: '0.3em 0.8em', borderRadius: '0.3em', background: '#111827', color: '#fff', fontSize: '0.4em', fontWeight: 700 } }>Track order</span>
					</motion.div>
				) }
			</div>
		</div>
	);
}
