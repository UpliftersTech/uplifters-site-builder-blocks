import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * Cards arrive one after another, each with its New badge and how long ago
 * it was added.
 */
const CARDS = [
	[ '#c7d2fe', 'Today' ],
	[ '#fbcfe8', '2 days ago' ],
	[ '#bbf7d0', '5 days ago' ],
];

export default function NewArrivalsPreview() {
	const shown = useLoopIndex( CARDS.length + 1, 900 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch', gap: '0.5em' } }>
				<div style={ { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.4em' } }>
					{ CARDS.map( ( [ tone, added ], i ) => (
						<motion.div
							key={ added }
							animate={ { opacity: i < shown ? 1 : 0, y: i < shown ? '0em' : '0.5em' } }
							transition={ { duration: 0.35, ease: EASE } }
							style={ { border: '1px solid #e2e8f0', borderRadius: '0.4em', overflow: 'hidden', background: '#fff' } }
						>
							<div style={ { position: 'relative', aspectRatio: '1/1', background: tone } }>
								<span style={ { position: 'absolute', top: '0.3em', left: '0.3em', padding: '0.1em 0.4em', borderRadius: '0.2em', background: '#2563eb', color: '#fff', fontSize: '0.4em', fontWeight: 700 } }>New</span>
							</div>
							<div style={ { padding: '0.35em' } }>
								<div style={ { height: '0.35em', width: '80%', borderRadius: '999px', background: '#cbd5e1' } } />
								<div style={ { marginTop: '0.25em', fontSize: '0.38em', color: '#64748b' } }>{ added }</div>
							</div>
						</motion.div>
					) ) }
				</div>
			</div>
		</div>
	);
}
