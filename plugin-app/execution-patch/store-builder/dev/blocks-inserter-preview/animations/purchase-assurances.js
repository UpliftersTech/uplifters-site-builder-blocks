import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * Three promises light up in turn: free returns, secure payment, support.
 */
const ITEMS = [ '30-day free returns', 'Secure payment', 'Friendly support' ];

export default function PurchaseAssurancesPreview() {
	const active = useLoopIndex( ITEMS.length, 1200 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch', gap: '0.35em' } }>
				{ ITEMS.map( ( item, i ) => (
					<motion.div
						key={ item }
						animate={ { borderColor: i === active ? '#16a34a' : '#e2e8f0' } }
						transition={ { duration: 0.3, ease: EASE } }
						style={ { display: 'flex', alignItems: 'center', gap: '0.5em', padding: '0.45em 0.6em', border: '1px solid #e2e8f0', borderRadius: '0.45em', background: '#f9fafb', fontSize: '0.6em', fontWeight: 600 } }
					>
						<span style={ { color: '#16a34a' } }>✓</span>
						{ item }
					</motion.div>
				) ) }
			</div>
		</div>
	);
}
