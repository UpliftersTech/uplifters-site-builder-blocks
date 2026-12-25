/**
 * Entrance animations of the store module's blocks, on the site.
 *
 * BlockAnimation (PHP) marks each animated block and loads this with the
 * first one. The hidden start state is in animation.scss, under a class
 * this adds to <html> once it runs, so without it every block shows as it
 * is. Blocks already in view are shown at once, with no animation; the
 * others play as they come into view: once, or every time with
 * data-upl-repeat. Each data-upl-offset (a percentage of the screen) gets
 * one IntersectionObserver.
 */

import './animation.scss';

const ITEM = '.uplifters-site-builder-blocks-animate';
const READY = 'uplifters-site-builder-blocks-animation-ready';

function inView(element, offset) {
	const rect = element.getBoundingClientRect();
	const height = window.innerHeight || document.documentElement.clientHeight;

	return rect.top < height * (1 - offset / 100) && rect.bottom > 0;
}

function init() {
	const items = Array.from(document.querySelectorAll(ITEM));

	if (!items.length || !('IntersectionObserver' in window)) {
		return;
	}

	const observers = new Map();

	const observer = (offset) => {
		if (!observers.has(offset)) {
			observers.set(
				offset,
				new window.IntersectionObserver(
					(entries, self) => {
						entries.forEach((entry) => {
							const repeat = entry.target.hasAttribute('data-upl-repeat');

							if (entry.isIntersecting) {
								entry.target.classList.add('is-in');

								if (!repeat) {
									self.unobserve(entry.target);
								}
							} else if (repeat) {
								entry.target.classList.remove('is-in');
							}
						});
					},
					{ rootMargin: `0px 0px -${offset}% 0px` }
				)
			);
		}

		return observers.get(offset);
	};

	items.forEach((item) => {
		const offset = Math.max(0, Math.min(50, Number(item.dataset.uplOffset) || 0));

		// In view already: shown as it is, without a transition.
		if (inView(item, offset)) {
			item.classList.add('is-in', 'is-instant');
		}

		observer(offset).observe(item);
	});

	document.documentElement.classList.add(READY);

	window.requestAnimationFrame(() =>
		window.requestAnimationFrame(() => items.forEach((item) => item.classList.remove('is-instant')))
	);
}

if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', init);
} else {
	init();
}
