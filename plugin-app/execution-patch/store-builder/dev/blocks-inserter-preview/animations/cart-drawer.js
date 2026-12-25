import { AnimatePresence, motion, frame, stage, row, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * A product goes into the cart: the count bumps, then the drawer slides in.
 */
export default function CartDrawerPreview() {
	const step = useLoopIndex( 3, 1300 );
	const count = step === 0 ? 1 : 2;
	const drawerOpen = step === 2;

	return (
		<div style={ { ...frame, position: 'relative' } }>
			<div style={ { ...stage, alignItems: 'flex-end', justifyContent: 'flex-start' } }>
				<div style={ row }>
					<span style={ { position: 'relative', display: 'inline-flex', fontSize: '1.6em', color: '#111827' } }>
						<svg viewBox="0 0 16 16" width="1em" height="1em" fill="currentColor" aria-hidden="true">
							<path d="M0 1.5A.5.5 0 0 1 .5 1H2a.5.5 0 0 1 .485.379L2.89 3H14.5a.5.5 0 0 1 .49.598l-1 5a.5.5 0 0 1-.465.401l-9.397.472L4.415 11H13a.5.5 0 0 1 0 1H4a.5.5 0 0 1-.491-.408L2.01 3.607 1.61 2H.5a.5.5 0 0 1-.5-.5M3.102 4l.84 4.479 9.144-.459L13.89 4zM5 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4m7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4m-7 1a1 1 0 1 1 0 2 1 1 0 0 1 0-2m7 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2" />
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
									top: '-0.35em',
									right: '-0.45em',
									minWidth: '1.1em',
									height: '1.1em',
									borderRadius: '999px',
									background: '#dc2626',
									color: '#fff',
									fontSize: '0.45em',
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

			<motion.div
				animate={ { x: drawerOpen ? '0%' : '105%' } }
				transition={ { duration: 0.45, ease: EASE } }
				style={ {
					position: 'absolute',
					top: 0,
					right: 0,
					bottom: 0,
					width: '58%',
					padding: '0.7em',
					background: '#fff',
					borderLeft: '1px solid #e2e8f0',
					boxShadow: '-0.4em 0 1.2em rgba(15, 23, 42, 0.14)',
					display: 'flex',
					flexDirection: 'column',
					gap: '0.45em',
				} }
			>
				<strong style={ { fontSize: '0.78em' } }>Your cart</strong>
				{ [ 'Canvas Tote', 'Linen Shirt' ].map( ( name ) => (
					<div key={ name } style={ { ...row, gap: '0.45em' } }>
						<span style={ { width: '1.8em', height: '1.8em', borderRadius: '0.3em', background: '#e0e7ff', flexShrink: 0 } } />
						<span style={ { fontSize: '0.62em', fontWeight: 600 } }>{ name }</span>
					</div>
				) ) }
				<span
					style={ {
						marginTop: 'auto',
						padding: '0.45em',
						borderRadius: '0.35em',
						background: '#111827',
						color: '#fff',
						fontSize: '0.62em',
						fontWeight: 650,
						textAlign: 'center',
					} }
				>
					Checkout
				</span>
			</motion.div>
		</div>
	);
}
