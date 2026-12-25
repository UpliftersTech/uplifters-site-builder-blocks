import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

const PERSON = 'M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6m2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0m4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4';

/*
 * Only the person icon: it lights up as if hovered, then rests.
 */
export default function AccountIconPreview() {
	const hover = useLoopIndex( 2, 1200 ) === 1;

	return (
		<div style={ frame }>
			<div style={ stage }>
				<motion.div
					animate={ { scale: hover ? 1.12 : 1, color: hover ? '#2563eb' : '#111827' } }
					transition={ { duration: 0.3, ease: EASE } }
					style={ { display: 'flex', alignItems: 'center', justifyContent: 'center' } }
				>
					<svg viewBox="0 0 16 16" width="2.6em" height="2.6em" fill="currentColor" aria-hidden="true">
						<path d={ PERSON } />
					</svg>
				</motion.div>
			</div>
		</div>
	);
}
