/**
 * Frontend module for the Store Stats block (Interactivity API).
 *
 * Counts each number up from zero the first time the block scrolls into
 * view, ending on exactly the text render.php printed. The numbers are
 * hidden from screen readers (they read the final figure next to them), and
 * nothing moves when the block turned the count-up off, or where
 * IntersectionObserver is missing.
 */

import { getElement, store } from '@wordpress/interactivity';

const P = 'uplifters-site-builder-blocks-store-stats__';

const DURATION = 1400;

const easeOut = (t) => 1 - Math.pow(1 - t, 3);

function formatter(root) {
	const thousands = root.dataset.thousands ?? ',';
	const decimal = root.dataset.decimal ?? '.';

	// Same grouping as number_format_i18n().
	return (value, decimals) => {
		const [whole, fraction] = value.toFixed(decimals).split('.');
		const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, thousands);

		return fraction ? `${grouped}${decimal}${fraction}` : grouped;
	};
}

function countUp(numbers, format) {
	const targets = numbers.map((element) => ({
		element,
		final: element.textContent,
		value: Number(element.dataset.value) || 0,
		decimals: Number(element.dataset.decimals) || 0,
		suffix: element.dataset.suffix || '',
	}));

	const start = performance.now();

	const step = (now) => {
		const progress = Math.min(1, (now - start) / DURATION);
		const eased = easeOut(progress);

		targets.forEach((target) => {
			target.element.textContent =
				progress < 1 ? format(target.value * eased, target.decimals) + target.suffix : target.final;
		});

		if (progress < 1) {
			window.requestAnimationFrame(step);
		}
	};

	window.requestAnimationFrame(step);
}

function createInstance( root ) {
	if (
		root.dataset.animate !== '1' ||
		! ( 'IntersectionObserver' in window )
	) {
		return;
	}

	const numbers = Array.from(root.querySelectorAll(`.${P}number`));
	if (!numbers.length) {
		return;
	}

	// Already on screen when the page opens: nothing to count up into.
	const rect = root.getBoundingClientRect();

	if (rect.top < window.innerHeight && rect.bottom > 0) {
		return;
	}

	const format = formatter(root);

	numbers.forEach((element) => {
		element.dataset.final = element.textContent;
		element.textContent = format(0, Number(element.dataset.decimals) || 0);
	});

	const observer = new window.IntersectionObserver(
		(entries) => {
			if (entries.some((entry) => entry.isIntersecting)) {
				observer.disconnect();
				numbers.forEach((element) => {
					element.textContent = element.dataset.final;
				});
				countUp(numbers, format);
			}
		},
		{ threshold: 0.35 }
	);

	observer.observe(root);
}

store('uplifters-site-builder-blocks/store-stats', {
	callbacks: {
		start() {
			createInstance(getElement().ref);
		},
	},
});
