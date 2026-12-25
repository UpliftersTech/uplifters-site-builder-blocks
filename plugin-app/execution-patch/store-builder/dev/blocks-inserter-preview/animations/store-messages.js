import { AnimatePresence, motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

const MESSAGES = [
	[ 'success', '“Linen Shirt” has been added to your cart.', '#f0fdf4', '#14532d', '#86efac', '#16a34a' ],
	[ 'error', 'Only 2 left in stock.', '#fef2f2', '#7f1d1d', '#fca5a5', '#dc2626' ],
	[ 'info', 'Have a coupon? Add it at checkout.', '#eff6ff', '#1e3a8a', '#93c5fd', '#2563eb' ],
];

/*
 * The store's messages appear one after another in one design: success,
 * error and info.
 */
export default function StoreMessagesPreview() {
	const shown = useLoopIndex( MESSAGES.length + 1, 1000 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch', justifyContent: 'flex-start', gap: '0.45em' } }>
				<AnimatePresence>
					{ MESSAGES.slice( 0, shown ).map( ( [ type, text, background, color, border, icon ] ) => (
						<motion.div
							key={ type }
							initial={ { opacity: 0, y: -6 } }
							animate={ { opacity: 1, y: 0 } }
							exit={ { opacity: 0 } }
							transition={ { duration: 0.3, ease: EASE } }
							style={ { display: 'flex', alignItems: 'center', gap: '0.5em', padding: '0.55em 0.7em', border: `1px solid ${ border }`, borderRadius: '0.45em', background, color, fontSize: '0.6em' } }
						>
							<span style={ { display: 'grid', placeItems: 'center', width: '1.3em', height: '1.3em', borderRadius: '999px', background: icon, color: '#fff', fontSize: '0.8em', fontWeight: 800 } }>
								{ ({ success: '✓', error: '!' })[type] ?? 'i' }
							</span>
							{ text }
						</motion.div>
					) ) }
				</AnimatePresence>
			</div>
		</div>
	);
}
