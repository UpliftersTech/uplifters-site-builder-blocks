import { motion, frame, stage, EASE } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

const LINES = [ '100%', '94%', '98%', '88%', '60%' ];

export default function PostContentPreview() {
	return (
		<div style={ frame }>
			<div style={ { ...stage, flexDirection: 'column', alignItems: 'stretch', justifyContent: 'center', gap: '0.7em', width: '100%' } }>
				{ LINES.map( ( width, index ) => (
					<motion.div
						key={ width }
						animate={ { opacity: [ 0, 1, 1, 0 ], x: [ '-0.7em', '0em', '0em', '-0.7em' ] } }
						transition={ {
							duration: 2.6,
							repeat: Infinity,
							delay: index * 0.08,
							times: [ 0, 0.2, 0.85, 1 ],
							ease: EASE,
						} }
						style={ { width, height: '0.6em', borderRadius: '0.3em', background: '#94a3b8' } }
					/>
				) ) }
			</div>
		</div>
	);
}
