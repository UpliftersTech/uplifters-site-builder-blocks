import { motion, frame, stage, muted, row, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

const TRAILS = [
	[ 'Home', 'Guides', 'Getting started' ],
	[ 'Home', 'Shop', 'Shoes', 'Trail runner' ],
	[ 'Home', 'Blog', 'Search results' ],
];

export default function BreadcrumbsPreview() {
	const index = useLoopIndex( TRAILS.length, 2200 );
	const trail = TRAILS[ index ];

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'flex-start', justifyContent: 'center', gap: '0.9em' } }>
				<div
					key={ index }
					style={ {
						...row,
						flexWrap: 'wrap',
						gap: '0.5em',
						padding: '0.7em 0.9em',
						borderRadius: '0.5em',
						background: '#f1f5f9',
						fontSize: '0.95em',
					} }
				>
					{ trail.map( ( label, i ) => {
						const isLast = i === trail.length - 1;

						return (
							<motion.span
								key={ label }
								initial={ { opacity: 0, x: '-0.4em' } }
								animate={ { opacity: 1, x: '0em' } }
								transition={ { duration: 0.35, delay: i * 0.12, ease: EASE } }
								style={ { ...row, gap: '0.5em' } }
							>
								{ i > 0 ? <span style={ { color: '#94a3b8' } }>›</span> : null }
								<span
									style={ {
										color: isLast ? '#172033' : '#2563eb',
										fontWeight: isLast ? 650 : 500,
										textDecoration: isLast ? 'none' : 'underline',
										textUnderlineOffset: '0.2em',
									} }
								>
									{ label }
								</span>
							</motion.span>
						);
					} ) }
				</div>
				<p style={ { ...muted, maxWidth: '85%' } }>
					Follows every page type automatically, with structured data for search engines.
				</p>
			</div>
		</div>
	);
}
