import { useEffect, useRef, useState } from '@wordpress/element';

import { useSeen } from '../../dashboard-header';
import { useLook } from './looks';

/*
 * A live look at a page of the site, drawn at desktop width and scaled down
 * to fit its box: the Templates app's previews of templates, sections,
 * headers, footers and sidebars. looks.js brings the page, from this browser
 * when it has it. It is asked for a little before the box is scrolled to,
 * and stays once shown.
 */

/** How far from the screen a look is asked for. */
const NEAR = '500px 0px';

/**
 * @param {Object} props
 * @param {string} props.look  The look's name (looks.js).
 * @param {string} props.src   The address of a look that is a page of its own.
 * @param {string} props.title What it shows, for screen readers.
 * @param {number} props.width The width the page is drawn at.
 * @param {string} props.ratio The box's aspect ratio, as CSS.
 */
export function ScaledFrame({ look, src = '', title, width = 1280, ratio = '16 / 10' }) {
	const box = useRef(null);
	const near = useSeen(box, NEAR);
	const [ready, setReady] = useState(false);
	const [size, setSize] = useState({ width: 0, height: 0 });
	const html = useLook(look, src, near);

	useEffect(() => {
		const node = box.current;

		if (!node || !('ResizeObserver' in window)) { return undefined; }

		const observer = new window.ResizeObserver(() => setSize({ width: node.clientWidth, height: node.clientHeight }));

		observer.observe(node);

		return () => observer.disconnect();
	}, []);

	const scale = size.width ? size.width / width : 0;

	return (
		<div ref={box} className={`uplifters-site-builder-blocks-scaled-frame${ready ? ' is-ready' : ''}`} style={{ aspectRatio: ratio }}>
			{near && html && scale ? (
				<iframe
					srcDoc={html}
					title={title}
					tabIndex={-1}
					onLoad={() => setReady(true)}
					style={{ width: `${width}px`, height: `${Math.ceil(size.height / scale)}px`, transform: `scale(${scale})` }}
				/>
			) : null}
			<span className="uplifters-site-builder-blocks-scaled-frame-loading" aria-hidden="true"><i /><i /><i /></span>
		</div>
	);
}
