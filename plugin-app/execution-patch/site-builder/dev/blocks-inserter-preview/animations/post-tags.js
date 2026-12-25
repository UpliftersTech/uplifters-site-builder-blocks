import { motion, frame, stage, chip, EASE } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

const TAGS = [ 'Design', 'Travel', 'News' ];

export default function PostTagsPreview() {
	return (
		<div style={ frame }>
			<div style={ { ...stage, gap: '0.5em', flexWrap: 'wrap' } }>
				{ TAGS.map( ( tag, index ) => (
					<motion.span
						key={ tag }
						animate={ { opacity: [ 0, 1, 1, 0 ], y: [ '0.5em', '0em', '0em', '0.5em' ] } }
						transition={ {
							duration: 2.6,
							repeat: Infinity,
							delay: index * 0.12,
							times: [ 0, 0.2, 0.85, 1 ],
							ease: EASE,
						} }
						style={ {
							...chip,
							border: '1px solid #e5e7eb',
							background: '#f3f4f6',
							color: '#374151',
						} }
					>
						{ tag }
					</motion.span>
				) ) }
			</div>
		</div>
	);
}
