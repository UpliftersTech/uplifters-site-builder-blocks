import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

const MENU = [
	{ name: 'Clothing', subs: [ 'T-shirts', 'Jackets', 'Jeans' ] },
	{ name: 'Shoes', subs: [ 'Sneakers', 'Boots', 'Sandals' ] },
	{ name: 'Bags', subs: [ 'Totes', 'Backpacks', 'Wallets' ] },
	{ name: 'Decor', subs: [ 'Lamps', 'Vases', 'Rugs' ] },
];

/*
 * A bar of categories; each in turn drops down its subcategories.
 */
export default function AllCategoriesMenuPreview() {
	const active = useLoopIndex( MENU.length, 1400 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, justifyContent: 'flex-start', alignItems: 'stretch' } }>
				<div
					style={ {
						display: 'flex',
						justifyContent: 'center',
						gap: '1.1em',
						padding: '0.55em 0',
						borderBottom: '1px solid #e2e8f0',
					} }
				>
					{ MENU.map( ( item, index ) => (
						<div key={ item.name } style={ { position: 'relative' } }>
							<span
								style={ {
									display: 'inline-flex',
									alignItems: 'center',
									gap: '0.3em',
									fontSize: '0.72em',
									fontWeight: 650,
									color: index === active ? '#2563eb' : '#111827',
									transition: 'color 0.3s ease',
								} }
							>
								{ item.name }
								<svg viewBox="0 0 16 16" width="0.7em" height="0.7em" fill="currentColor" aria-hidden="true">
									<path d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708" />
								</svg>
							</span>

							<motion.div
								animate={ {
									opacity: index === active ? 1 : 0,
									y: index === active ? '0em' : '0.4em',
								} }
								transition={ { duration: 0.3, ease: EASE } }
								style={ {
									position: 'absolute',
									top: 'calc(100% + 0.55em)',
									left: '-0.4em',
									zIndex: index === active ? 1 : 0,
									width: '6.2em',
									padding: '0.3em',
									border: '1px solid #e2e8f0',
									borderRadius: '0.45em',
									background: '#fff',
									boxShadow: '0 0.5em 1.2em rgba(15, 23, 42, 0.12)',
								} }
							>
								{ item.subs.map( ( sub ) => (
									<div key={ sub } style={ { padding: '0.35em 0.5em', fontSize: '0.6em', color: '#334155' } }>
										{ sub }
									</div>
								) ) }
							</motion.div>
						</div>
					) ) }
				</div>
			</div>
		</div>
	);
}
