/**
 * Frontend module for the Before / After block (Interactivity API).
 *
 * Moves the handle where the frame is pressed and while it is dragged, by
 * mouse, pen or finger, and with the keyboard through the frame's range
 * input, which screen readers announce. The handle's place is a CSS custom
 * property on the block, which render.php's CSS clips the before photo by.
 */

import { getElement, store } from '@wordpress/interactivity';

const P = 'uplifters-site-builder-blocks-before-after';
const AT = `--${P}-at`;

function createInstance(root) {
	const frame = root.querySelector(`.${P}__frame`);
	const range = root.querySelector(`.${P}__range`);

	if (!frame || !range) {
		return;
	}

	const up = root.classList.contains('is-up');
	let pointer = null;

	function place(value) {
		const at = Math.max(0, Math.min(100, Math.round(value * 10) / 10));

		root.style.setProperty(AT, `${at}%`);
		range.value = String(Math.round(at));
	}

	function placeAt(event) {
		const box = frame.getBoundingClientRect();
		const size = up ? box.height : box.width;

		if (size > 0) {
			place((((up ? event.clientY - box.top : event.clientX - box.left) / size) * 100));
		}
	}

	frame.addEventListener('pointerdown', (event) => {
		if (event.button > 0) {
			return;
		}

		pointer = event.pointerId;
		frame.setPointerCapture(pointer);
		root.classList.add('is-dragging');
		placeAt(event);
	});

	frame.addEventListener('pointermove', (event) => {
		if (event.pointerId === pointer) {
			placeAt(event);
		}
	});

	const release = (event) => {
		if (event.pointerId === pointer) {
			pointer = null;
			root.classList.remove('is-dragging');
		}
	};

	frame.addEventListener('pointerup', release);
	frame.addEventListener('pointercancel', release);
	range.addEventListener('input', () => place(Number(range.value)));

	// Top and bottom: the down arrow moves the handle down, as it looks.
	range.addEventListener('keydown', (event) => {
		const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];

		if (up && step) {
			event.preventDefault();
			place(Number(range.value) + step * (event.shiftKey ? 10 : 1));
		}
	});
}

store('uplifters-site-builder-blocks/before-after', {
	callbacks: {
		start() {
			const { ref } = getElement();

			if (ref) {
				createInstance(ref);
			}
		},
	},
});
