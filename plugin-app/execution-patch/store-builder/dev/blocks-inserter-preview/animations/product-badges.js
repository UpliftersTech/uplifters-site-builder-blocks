import { AnimatePresence, motion, frame, stage, imageTile, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * A product image whose badges follow the product: on sale, then new as
 * well, then new only.
 */
const STATES = [
	[ { key: 'sale', text: '-20%', color: '#dc2626' } ],
	[ { key: 'sale', text: '-20%', color: '#dc2626' }, { key: 'new', text: 'New', color: '#2563eb' } ],
	[ { key: 'new', text: 'New', color: '#2563eb' } ],
];

export default function ProductBadgesPreview() {
	const active = useLoopIndex( STATES.length, 1500 );

	return (
		<div style={ frame }>
			<div style={ stage }>
				<div style={ { ...imageTile, position: 'relative', width: '72%', fontSize: '2.2em' } }>
					▧
					<div style={ { position: 'absolute', top: '0.35em', left: '0.35em', display: 'flex', gap: '0.15em' } }>
						<AnimatePresence initial={ false }>
							{ STATES[ active ].map( ( badge ) => (
								<motion.span
									key={ badge.key }
									initial={ { opacity: 0, scale: 0.6 } }
									animate={ { opacity: 1, scale: 1 } }
									exit={ { opacity: 0, scale: 0.6 } }
									transition={ { duration: 0.3, ease: EASE } }
									style={ {
										padding: '0.2em 0.45em',
										borderRadius: '0.25em',
										background: badge.color,
										color: '#fff',
										fontSize: '0.3em',
										fontWeight: 700,
										lineHeight: 1.2,
									} }
								>
									{ badge.text }
								</motion.span>
							) ) }
						</AnimatePresence>
					</div>
				</div>
			</div>
		</div>
	);
}
