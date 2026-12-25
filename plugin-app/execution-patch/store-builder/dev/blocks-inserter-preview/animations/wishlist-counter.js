import { AnimatePresence, motion, frame, stage, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

const HEART = 'm8 2.748-.717-.737C5.6.281 2.514.878 1.4 3.053c-.523 1.023-.641 2.5.314 4.385.92 1.815 2.834 3.989 6.286 6.357 3.452-2.368 5.365-4.542 6.286-6.357.955-1.886.838-3.362.314-4.385C13.486.878 10.4.28 8.717 2.01zM8 15C-7.333 4.868 3.279-3.04 7.824 1.143q.09.083.176.171a3 3 0 0 1 .176-.17C12.72-3.042 23.333 4.867 8 15';

/*
 * The heart in the header counts the saved products; one more is saved and
 * the count goes up.
 */
export default function WishlistCounterPreview() {
	const count = useLoopIndex( 3, 1200 ) + 1;

	return (
		<div style={ frame }>
			<div style={ stage }>
				<span style={ { position: 'relative', display: 'inline-flex', fontSize: '2.4em', color: '#111827' } }>
					<svg viewBox="0 0 16 16" width="1em" height="1em" fill="currentColor" aria-hidden="true">
						<path d={ HEART } />
					</svg>
					<AnimatePresence mode="popLayout">
						<motion.span
							key={ count }
							initial={ { scale: 0.4, opacity: 0 } }
							animate={ { scale: 1, opacity: 1 } }
							exit={ { scale: 0.4, opacity: 0 } }
							transition={ { type: 'spring', stiffness: 420, damping: 18 } }
							style={ {
								position: 'absolute',
								top: '-0.3em',
								right: '-0.45em',
								minWidth: '1.1em',
								height: '1.1em',
								borderRadius: '999px',
								background: '#dc2626',
								color: '#fff',
								fontSize: '0.4em',
								fontWeight: 700,
								display: 'grid',
								placeItems: 'center',
							} }
						>
							{ count }
						</motion.span>
					</AnimatePresence>
				</span>
			</div>
		</div>
	);
}
