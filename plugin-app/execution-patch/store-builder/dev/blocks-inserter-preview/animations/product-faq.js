import { AnimatePresence, motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * Questions open one after another, the arrow turning as each answer
 * slides out.
 */
const ITEMS = [
	[ 'How do I pick my size?', 'Measure a piece you love and compare.' ],
	[ 'How long is delivery?', 'Most orders arrive in 3–5 days.' ],
	[ 'Can I return it?', 'Yes, within 30 days.' ],
];

export default function ProductFaqPreview() {
	const open = useLoopIndex( ITEMS.length, 1500 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch', gap: '0.35em' } }>
				{ ITEMS.map( ( [ question, answer ], i ) => (
					<div key={ question } style={ { border: '1px solid #e2e8f0', borderRadius: '0.45em', overflow: 'hidden' } }>
						<div style={ { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.45em 0.65em', fontSize: '0.6em', fontWeight: 700 } }>
							{ question }
							<motion.span animate={ { rotate: i === open ? 180 : 0 } } transition={ { duration: 0.3, ease: EASE } } style={ { color: '#94a3b8' } }>▾</motion.span>
						</div>
						<AnimatePresence initial={ false }>
							{ i === open && (
								<motion.div
									key="answer"
									initial={ { opacity: 0, y: '-0.3em' } }
									animate={ { opacity: 1, y: '0em' } }
									exit={ { opacity: 0 } }
									transition={ { duration: 0.3, ease: EASE } }
									style={ { padding: '0 0.65em 0.5em', fontSize: '0.55em', color: '#64748b' } }
								>
									{ answer }
								</motion.div>
							) }
						</AnimatePresence>
					</div>
				) ) }
			</div>
		</div>
	);
}
