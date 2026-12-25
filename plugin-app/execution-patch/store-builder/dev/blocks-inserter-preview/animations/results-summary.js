import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * The count follows the shopper through the pages and filters.
 */
const TEXTS = [
	'Showing 1–12 of 48 products',
	'Showing 13–24 of 48 products',
	'Showing all 9 products',
];

export default function ResultsSummaryPreview() {
	const index = useLoopIndex( TEXTS.length, 1400 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, gap: '0.6em' } }>
				<motion.p
					key={ TEXTS[ index ] }
					initial={ { opacity: 0, y: 4 } }
					animate={ { opacity: 1, y: 0 } }
					transition={ { duration: 0.3, ease: EASE } }
					style={ { margin: 0, color: '#4b5563', fontSize: '0.75em', fontWeight: 500 } }
				>
					{ TEXTS[ index ] }
				</motion.p>
				<span style={ { padding: '0.3em 0.8em', borderRadius: '999px', background: '#f3f4f6', color: '#111827', fontSize: '0.55em', fontWeight: 600 } }>
					{ index === 2 ? '9 products' : '48 products' }
				</span>
			</div>
		</div>
	);
}
