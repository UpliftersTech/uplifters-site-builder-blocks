import { AnimatePresence, motion, frame, stage, row, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

const EMAIL = 'ann@example.com';

/*
 * An email address types itself in, the consent box is ticked, Subscribe is
 * pressed and the thank-you message appears.
 */
export default function NewsletterSignupPreview() {
	const step = useLoopIndex( 4, 1100 );
	const typed = step === 0 ? '' : EMAIL;

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch', gap: '0.5em' } }>
				<div style={ { ...row, gap: '0.4em' } }>
					<span style={ { flex: '1 1 auto', display: 'flex', alignItems: 'center', height: '2em', padding: '0 0.6em', border: '1px solid #d1d5db', borderRadius: '0.35em', color: typed ? '#111827' : '#9ca3af', fontSize: '0.65em' } }>
						{ typed || 'Your email address' }
					</span>
					<motion.span
						animate={ { scale: step === 2 ? 0.94 : 1 } }
						transition={ { duration: 0.2, ease: EASE } }
						style={ { display: 'flex', alignItems: 'center', height: '2em', padding: '0 0.9em', borderRadius: '0.35em', background: '#2563eb', color: '#fff', fontSize: '0.65em', fontWeight: 700 } }
					>
						Subscribe
					</motion.span>
				</div>
				<span style={ { ...row, gap: '0.4em', fontSize: '0.5em', color: '#4b5563' } }>
					<span style={ { display: 'grid', placeItems: 'center', width: '1.2em', height: '1.2em', border: '1px solid #9ca3af', borderRadius: '0.2em', background: step >= 1 ? '#2563eb' : '#fff', color: '#fff', fontSize: '0.9em' } }>
						{ step >= 1 ? '✓' : '' }
					</span>
					Yes, send me emails about new products and offers.
				</span>
				<AnimatePresence>
					{ step === 3 && (
						<motion.span
							key="thanks"
							initial={ { opacity: 0, y: 4 } }
							animate={ { opacity: 1, y: 0 } }
							exit={ { opacity: 0 } }
							transition={ { duration: 0.3, ease: EASE } }
							style={ { color: '#16a34a', fontSize: '0.55em', fontWeight: 600 } }
						>
							Thanks for subscribing!
						</motion.span>
					) }
				</AnimatePresence>
			</div>
		</div>
	);
}
