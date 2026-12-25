import { AnimatePresence, motion, frame, stage, row, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * The three WooCommerce tabs, each taking its turn: the underline moves to
 * it and its panel's lines rise in.
 */
const TABS = [
	{ label: 'Description', lines: [ '92%', '78%', '85%' ] },
	{ label: 'Additional info', lines: [ '60%', '60%' ], table: true },
	{ label: 'Reviews (2)', lines: [ '70%', '88%' ], stars: true },
];

export default function ProductInfoTabsPreview() {
	const active = useLoopIndex( TABS.length, 1600 );
	const tab = TABS[ active ];

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch', justifyContent: 'flex-start', gap: '0.7em' } }>
				<div style={ { ...row, gap: '1em', borderBottom: '1px solid #e2e8f0' } }>
					{ TABS.map( ( item, i ) => (
						<span
							key={ item.label }
							style={ {
								position: 'relative',
								padding: '0.45em 0.1em',
								fontSize: '0.62em',
								fontWeight: 650,
								color: i === active ? '#172033' : '#94a3b8',
								whiteSpace: 'nowrap',
								transition: 'color .3s ease',
							} }
						>
							{ item.label }
							{ i === active && (
								<motion.span
									key={ `line-${ active }` }
									initial={ { scale: 0.3, opacity: 0 } }
									animate={ { scale: 1, opacity: 1 } }
									transition={ { duration: 0.35, ease: EASE } }
									style={ {
										position: 'absolute',
										left: 0,
										right: 0,
										bottom: '-1px',
										height: '0.18em',
										borderRadius: '0.1em',
										background: '#172033',
									} }
								/>
							) }
						</span>
					) ) }
				</div>

				<AnimatePresence mode="popLayout" initial={ false }>
					<motion.div
						key={ tab.label }
						initial={ { opacity: 0, y: '0.6em' } }
						animate={ { opacity: 1, y: '0em' } }
						exit={ { opacity: 0, y: '-0.4em' } }
						transition={ { duration: 0.35, ease: EASE } }
						style={ { display: 'flex', flexDirection: 'column', gap: '0.45em' } }
					>
						{ tab.lines.map( ( width, i ) => (
							<div key={ i } style={ { ...row, gap: '0.6em' } }>
								{ tab.table && <span style={ { width: '30%', height: '0.5em', borderRadius: '0.3em', background: '#cbd5e1' } } /> }
								{ tab.stars && <span style={ { fontSize: '0.55em', color: '#f59e0b', letterSpacing: '0.05em' } }>★★★★★</span> }
								<span style={ { width, height: '0.5em', borderRadius: '0.3em', background: '#e2e8f0' } } />
							</div>
						) ) }
					</motion.div>
				</AnimatePresence>
			</div>
		</div>
	);
}
