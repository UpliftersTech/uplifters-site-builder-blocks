import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * A simple header on a light band: the breadcrumb and the title, which change
 * with the page.
 */
const PAGES = [ 'Clothing', 'Garden' ];

export default function ShopBannerPreview() {
	const index = useLoopIndex( PAGES.length, 2000 );
	const name = PAGES[ index ];

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch' } }>
				<div style={ { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.2em', padding: '0.7em', borderRadius: '0.4em', background: '#f3f4f6', color: '#111827' } }>
					<span style={ { fontSize: '0.4em', opacity: 0.75 } }>Home / Shop / { name }</span>
					<motion.strong key={ name } initial={ { opacity: 0, y: '0.3em' } } animate={ { opacity: 1, y: '0em' } } transition={ { duration: 0.4, ease: EASE } } style={ { fontSize: '1.1em' } }>
						{ name }
					</motion.strong>
				</div>
			</div>
		</div>
	);
}
