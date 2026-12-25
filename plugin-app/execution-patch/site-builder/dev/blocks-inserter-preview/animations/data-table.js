import { motion, frame, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * A pricing table that sorts itself by price, cheapest first and then most
 * expensive first, the rows sliding to their new places.
 */
const ROWS = [
	{ plan: 'Business', storage: '100 GB', price: 29 },
	{ plan: 'Starter', storage: '10 GB', price: 9 },
	{ plan: 'Enterprise', storage: 'Unlimited', price: 79 },
];

const COLUMNS = '1.3fr 1fr 0.8fr';

export default function DataTablePreview() {
	// 0: as entered, 1: price ascending, 2: price descending.
	const state = useLoopIndex( 3, 1700 );
	const rows = [ ...ROWS ];

	if ( state === 1 ) {
		rows.sort( ( a, b ) => a.price - b.price );
	} else if ( state === 2 ) {
		rows.sort( ( a, b ) => b.price - a.price );
	}

	let arrow = '↕';

	if ( state === 1 ) {
		arrow = '↑';
	} else if ( state === 2 ) {
		arrow = '↓';
	}

	return (
		<div style={ frame }>
			<div
				style={ {
					flex: '1 1 auto',
					minHeight: 0,
					display: 'flex',
					flexDirection: 'column',
					justifyContent: 'center',
				} }
			>
				<div
					style={ {
						border: '1px solid #e2e8f0',
						borderRadius: '0.55em',
						overflow: 'hidden',
						fontSize: '0.72em',
					} }
				>
					<div
						style={ {
							display: 'grid',
							gridTemplateColumns: COLUMNS,
							padding: '0.6em 0.8em',
							background: '#0f172a',
							color: '#fff',
							fontWeight: 650,
						} }
					>
						<span>Plan</span>
						<span>Storage</span>
						<span style={ { color: state ? '#93c5fd' : '#fff' } }>Price { arrow }</span>
					</div>
					{ rows.map( ( row, i ) => (
						<motion.div
							key={ row.plan }
							layoutId={ `data-table-row-${ row.plan }` }
							transition={ { duration: 0.45, ease: EASE } }
							style={ {
								display: 'grid',
								gridTemplateColumns: COLUMNS,
								padding: '0.55em 0.8em',
								borderTop: '1px solid #e2e8f0',
								background: i % 2 ? '#f8fafc' : '#fff',
								color: '#172033',
							} }
						>
							<strong style={ { fontWeight: 600 } }>{ row.plan }</strong>
							<span>{ row.storage }</span>
							<span>${ row.price }</span>
						</motion.div>
					) ) }
				</div>
			</div>
		</div>
	);
}
