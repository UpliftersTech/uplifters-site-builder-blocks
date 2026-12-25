import { AnimatePresence, motion, frame, stage, row, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * "Sale ends in" over boxes that count down each second, the seconds box
 * rolling to its next number.
 */
const pad = ( value ) => String( value ).padStart( 2, '0' );

export default function SaleCountdownPreview() {
	const tick = useLoopIndex( 60, 1000 );
	const seconds = 59 - tick;
	const units = [
		{ label: 'Days', value: '2' },
		{ label: 'Hours', value: '05' },
		{ label: 'Min', value: '12' },
		{ label: 'Sec', value: pad( seconds ), rolls: true },
	];

	return (
		<div style={ frame }>
			<div style={ { ...stage, gap: '0.55em' } }>
				<strong style={ { fontSize: '0.78em', color: '#dc2626' } }>Sale ends in</strong>

				<div style={ { ...row, gap: '0.4em' } }>
					{ units.map( ( unit ) => (
						<div
							key={ unit.label }
							style={ {
								display: 'flex',
								flexDirection: 'column',
								alignItems: 'center',
								justifyContent: 'center',
								gap: '0.25em',
								minWidth: '2.6em',
								padding: '0.4em 0.35em',
								border: '1px solid #fecaca',
								borderRadius: '0.45em',
								background: '#fef2f2',
							} }
						>
							<span
								style={ {
									// One grid cell, so the number leaving and the one coming in
									// overlap wherever the preview renders.
									position: 'relative',
									display: 'grid',
									height: '1em',
									overflow: 'hidden',
									fontSize: '1.15em',
									fontWeight: 800,
									lineHeight: 1,
									fontVariantNumeric: 'tabular-nums',
								} }
							>
								{ unit.rolls ? (
									<AnimatePresence mode="popLayout" initial={ false }>
										<motion.span
											key={ unit.value }
											initial={ { y: '-1em', opacity: 0 } }
											animate={ { y: '0em', opacity: 1 } }
											exit={ { y: '1em', opacity: 0 } }
											transition={ { duration: 0.3, ease: EASE } }
											style={ { gridArea: '1 / 1' } }
										>
											{ unit.value }
										</motion.span>
									</AnimatePresence>
								) : (
									unit.value
								) }
							</span>
							<span style={ { fontSize: '0.46em', letterSpacing: '0.06em', textTransform: 'uppercase', color: '#6b7280' } }>
								{ unit.label }
							</span>
						</div>
					) ) }
				</div>
			</div>
		</div>
	);
}
