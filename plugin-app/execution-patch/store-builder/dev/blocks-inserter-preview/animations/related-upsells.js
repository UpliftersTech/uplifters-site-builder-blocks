import { AnimatePresence, motion, frame, stage, imageTile, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * "You may also like" under a product: the set of cards changes with the
 * product it is shown for, upsells first.
 */
const SETS = [
	[
		{ name: 'Canvas Tote', price: '$24', badge: 'Sale' },
		{ name: 'Linen Shirt', price: '$48', badge: '' },
		{ name: 'Desk Lamp', price: '$65', badge: 'New' },
	],
	[
		{ name: 'Wool Scarf', price: '$32', badge: '' },
		{ name: 'Travel Mug', price: '$18', badge: 'Sale' },
		{ name: 'Notebook', price: '$12', badge: '' },
	],
];

export default function RelatedUpsellsPreview() {
	const active = useLoopIndex( SETS.length, 2400 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch', gap: '0.45em' } }>
				<strong style={ { fontSize: '0.8em', lineHeight: 1.2 } }>You may also like</strong>

				<div style={ { flex: 1, minHeight: 0, display: 'flex', gap: '0.5em' } }>
					<AnimatePresence mode="wait" initial={ false }>
						{ SETS[ active ].map( ( product, i ) => (
							<motion.article
								key={ product.name }
								initial={ { opacity: 0, y: '0.6em' } }
								animate={ { opacity: 1, y: '0em' } }
								exit={ { opacity: 0, y: '-0.4em', transition: { duration: 0.2, ease: EASE } } }
								transition={ { duration: 0.4, delay: i * 0.08, ease: EASE } }
								style={ {
									position: 'relative',
									flex: 1,
									minWidth: 0,
									minHeight: 0,
									display: 'flex',
									flexDirection: 'column',
									border: '1px solid #e2e8f0',
									borderRadius: '0.6em',
									overflow: 'hidden',
								} }
							>
								<div style={ { ...imageTile, borderRadius: 0, fontSize: '1.2em' } }>▧</div>

								{ product.badge && (
									<span
										style={ {
											position: 'absolute',
											top: '0.45em',
											left: '0.45em',
											padding: '0.2em 0.5em',
											borderRadius: '0.3em',
											background: product.badge === 'Sale' ? '#dc2626' : '#2563eb',
											color: '#fff',
											fontSize: '0.56em',
											fontWeight: 700,
										} }
									>
										{ product.badge }
									</span>
								) }

								<div style={ { padding: '0.35em 0.45em', display: 'flex', flexDirection: 'column', gap: '0.2em' } }>
									<strong
										style={ {
											fontSize: '0.62em',
											whiteSpace: 'nowrap',
											overflow: 'hidden',
											textOverflow: 'ellipsis',
										} }
									>
										{ product.name }
									</strong>
									<span style={ { fontSize: '0.58em', color: '#64748b' } }>{ product.price }</span>
								</div>
							</motion.article>
						) ) }
					</AnimatePresence>
				</div>
			</div>
		</div>
	);
}
