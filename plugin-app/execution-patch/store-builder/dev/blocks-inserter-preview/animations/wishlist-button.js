import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * The heart button saving a product, then taking it off again.
 */
const OUTLINE = 'm8 2.748-.717-.737C5.6.281 2.514.878 1.4 3.053c-.523 1.023-.641 2.5.314 4.385.92 1.815 2.834 3.989 6.286 6.357 3.452-2.368 5.365-4.542 6.286-6.357.955-1.886.838-3.362.314-4.385C13.486.878 10.4.28 8.717 2.01zM8 15C-7.333 4.868 3.279-3.04 7.824 1.143q.09.083.176.171a3 3 0 0 1 .176-.17C12.72-3.042 23.333 4.867 8 15';
const FILLED = 'M8 1.314C12.438-3.248 23.534 4.735 8 15-7.534 4.736 3.562-3.248 8 1.314';

export default function WishlistButtonPreview() {
	const saved = useLoopIndex( 2, 1300 ) === 1;

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'center', gap: '0.45em' } }>
				<motion.span
					animate={ { borderColor: saved ? '#dc2626' : '#d1d5db', color: saved ? '#dc2626' : '#111827', scale: saved ? 1.04 : 1 } }
					transition={ { duration: 0.3, ease: EASE } }
					style={ { display: 'inline-flex', alignItems: 'center', gap: '0.4em', padding: '0.4em 0.8em', border: '1px solid', borderRadius: '999px', background: '#fff' } }
				>
					<svg viewBox="0 0 16 16" style={ { width: '0.9em', height: '0.9em', fill: 'currentColor' } }>
						<path fillRule="evenodd" d={ saved ? FILLED : OUTLINE } />
					</svg>
					<span style={ { fontSize: '0.6em', fontWeight: 700, color: '#111827' } }>{ saved ? 'Saved to wishlist' : 'Add to wishlist' }</span>
				</motion.span>
				<motion.span
					animate={ { opacity: saved ? 1 : 0 } }
					transition={ { duration: 0.3, ease: EASE } }
					style={ { fontSize: '0.45em', color: '#4b5563' } }
				>
					Saved to your wishlist. <u>View wishlist</u>
				</motion.span>
			</div>
		</div>
	);
}
