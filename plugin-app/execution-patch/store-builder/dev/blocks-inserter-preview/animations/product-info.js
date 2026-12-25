import { AnimatePresence, motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * The price follows the chosen option: each step shows another variation's
 * sale price, its struck-through regular price and its saving.
 */
const PRICES = [
	[ '$80.00', '$64.00', 'Save 20%' ],
	[ '$90.00', '$63.00', 'Save 30%' ],
	[ '$70.00', '$59.50', 'Save 15%' ],
];

export default function ProductInfoPreview() {
	const active = useLoopIndex( PRICES.length, 1500 );
	const [ regular, sale, saving ] = PRICES[ active ];

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'flex-start', gap: '0.45em' } }>
				<div style={ { display: 'flex', alignItems: 'center', minHeight: '1.6em' } }>
					<AnimatePresence initial={ false }>
						<motion.span
							key={ sale }
							initial={ { y: '0.5em', opacity: 0 } }
							animate={ { y: '0em', opacity: 1 } }
							exit={ { opacity: 0 } }
							transition={ { duration: 0.3, ease: EASE } }
							style={ { display: 'flex', alignItems: 'baseline', gap: '0.4em' } }
						>
							<span style={ { color: '#94a3b8', fontSize: '0.7em', textDecoration: 'line-through' } }>{ regular }</span>
							<span style={ { color: '#dc2626', fontSize: '1.15em', fontWeight: 800 } }>{ sale }</span>
							<span style={ { padding: '0.2em 0.6em', borderRadius: '999px', background: '#fee2e2', color: '#b91c1c', fontSize: '0.5em', fontWeight: 700 } }>{ saving }</span>
						</motion.span>
					</AnimatePresence>
				</div>
				<div style={ { color: '#f59e0b', fontSize: '0.75em', letterSpacing: '0.1em' } }>
					★★★★<span style={ { opacity: 0.3 } }>★</span>
					<span style={ { marginLeft: '0.5em', color: '#64748b', fontSize: '0.8em', letterSpacing: 0 } }>(12)</span>
				</div>
				<div style={ { width: '80%', height: '0.4em', borderRadius: '999px', background: '#e2e8f0' } } />
				<div style={ { width: '60%', height: '0.4em', borderRadius: '999px', background: '#e2e8f0' } } />
				<span style={ { padding: '0.15em 0.5em', borderRadius: '0.3em', background: '#f1f5f9', color: '#475569', fontSize: '0.5em' } }>SKU: SKU-1042</span>
			</div>
		</div>
	);
}
