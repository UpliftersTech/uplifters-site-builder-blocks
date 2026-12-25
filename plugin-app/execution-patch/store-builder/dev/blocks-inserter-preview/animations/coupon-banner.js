import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * A coupon ticket: the code and its copy button, which says "Copied!" for a
 * moment.
 */
export default function CouponBannerPreview() {
	const copied = useLoopIndex( 2, 1300 ) === 1;

	return (
		<div style={ frame }>
			<div style={ { ...stage } }>
				<div style={ { display: 'flex', alignItems: 'stretch', border: '2px dashed #fb923c', borderRadius: '0.6em', background: '#fff7ed', overflow: 'hidden' } }>
					<div style={ { flex: '1 1 auto', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '0.2em', padding: '0.6em' } }>
						<span style={ { fontSize: '0.75em', fontWeight: 800 } }>15% off</span>
						<span style={ { fontSize: '0.45em', color: '#4b5563' } }>Your first order, any product.</span>
						<span style={ { fontSize: '0.38em', color: '#6b7280' } }>Expires December 31, 2026</span>
					</div>
					<div style={ { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.35em', padding: '0.6em', borderLeft: '2px dashed #fb923c' } }>
						<span style={ { padding: '0.2em 0.5em', border: '2px dashed #c2410c', borderRadius: '0.3em', background: '#fff', color: '#c2410c', fontFamily: 'monospace', fontSize: '0.6em', fontWeight: 800, letterSpacing: '0.08em' } }>WELCOME15</span>
						<motion.span
							animate={ { background: copied ? '#15803d' : '#ea580c' } }
							transition={ { duration: 0.25, ease: EASE } }
							style={ { padding: '0.3em 0.6em', borderRadius: '0.3em', color: '#fff', fontSize: '0.45em', fontWeight: 700 } }
						>
							{ copied ? 'Copied!' : 'Copy code' }
						</motion.span>
					</div>
				</div>
			</div>
		</div>
	);
}
