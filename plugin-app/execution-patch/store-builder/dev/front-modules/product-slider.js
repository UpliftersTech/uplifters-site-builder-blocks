/**
 * The product slider (S06's slider module), shared by the Product Carousel,
 * Best Sellers and Review Highlights (their Carousel layouts).
 *
 * The track is a CSS scroll-snap row, so it already scrolls by touch,
 * trackpad and keyboard. This adds what scrolling alone does not: the arrow
 * buttons, a dot per page, endless looping and optional autoplay.
 *
 * Arrows and autoplay move one product at a time, or a whole page with
 * data-slide-by="page"; with focus on the track the arrow keys do the same.
 * A dot jumps to a page,
 * which is however many cards fit in the viewport at the current breakpoint,
 * measured from the layout rather than read from the block settings, so it
 * follows the CSS.
 *
 * Looping puts copies of the cards on either side of the real ones. Once the
 * track settles on a copy it jumps one whole set back onto the real card for
 * the same product. Both show exactly the same cards, so the jump cannot be
 * seen and the carousel keeps sliding the same way with no rewind.
 *
 * The block's markup gives the root the classes {prefix}__track,
 * {prefix}__arrow (is-prev, is-next) and {prefix}__dots, and its options as
 * data attributes: data-loop, data-autoplay, data-speed (ms), data-slide-by
 * ("one" or "page") and data-dot-label ("Go to page %d"); an optional
 * {prefix}__pause button stops autoplay.
 *
 * Registered once as the script module @uplifters-site-builder-blocks/product-slider
 * (FrontModules); blocks import it by that id, so a page with several
 * carousels loads it once.
 */

// render.php allows up to 6 cards per view; looping keeps at least that many
// copies on each side, so the view never runs past them.
const MAX_PER_VIEW = 6;

// Keyboard focus only: a mouse click also focuses the button it hits, and
// that focus would otherwise hold autoplay paused after the pointer leaves.
const isFocusVisible = (element) => {
	try {
		return element.matches(':focus-visible');
	} catch {
		return true;
	}
};

/**
 * A copy of a card for looping. It stays clickable, since it is on screen
 * once the carousel has moved on, but screen readers and the Tab key skip it:
 * they reach the real card instead.
 *
 * @param {Element} item A card.
 */
const makeClone = (item) => {
	const clone = item.cloneNode(true);

	clone.hidden = true;
	clone.dataset.clone = '';
	clone.setAttribute('aria-hidden', 'true');
	clone.removeAttribute('id');
	clone.querySelectorAll('[id]').forEach((element) => element.removeAttribute('id'));
	clone
		.querySelectorAll('a, button, input, select, textarea, [tabindex]')
		.forEach((element) => element.setAttribute('tabindex', '-1'));

	return clone;
};

export function initProductSlider(root, prefix) {
	const P = `${prefix}__`;
	const track = root.querySelector(`.${P}track`);
	if (!track || !track.children.length || root.dataset.carouselReady) {
		return;
	}

	const prev = root.querySelector(`.${P}arrow.is-prev`);
	const next = root.querySelector(`.${P}arrow.is-next`);
	const dots = root.querySelector(`.${P}dots`);

	root.dataset.carouselReady = '1';

	const originals = Array.from(track.children);
	const count = originals.length;

	const autoplay = root.dataset.autoplay === '1' && count > 1;
	const loop = (root.dataset.loop === '1' || autoplay) && count > 1;
	const dotLabel = root.dataset.dotLabel || 'Go to page %d';
	const byPage = root.dataset.slideBy === 'page';

	// Whole sets of copies before and after the real cards. They stay hidden
	// while every product fits in the view (see layout()).
	const lead = loop ? Math.ceil(MAX_PER_VIEW / count) * count : 0;
	const clones = [];

	if (loop) {
		const before = document.createDocumentFragment();
		const after = document.createDocumentFragment();

		for (let copied = 0; copied < lead; copied += count) {
			originals.forEach((item) => {
				const first = makeClone(item);
				const last = makeClone(item);

				before.appendChild(first);
				after.appendChild(last);
				clones.push(first, last);
			});
		}

		track.insertBefore(before, track.firstChild);
		track.appendChild(after);
	}

	// Right-to-left pages scroll towards negative scrollLeft.
	const direction = () => (window.getComputedStyle(track).direction === 'rtl' ? -1 : 1);
	const position = () => Math.abs(track.scrollLeft);
	const maxScroll = () => Math.max(0, track.scrollWidth - track.clientWidth);

	const gap = () => parseFloat(window.getComputedStyle(track).columnGap) || 0;
	const slideWidth = () => (originals[0].getBoundingClientRect().width || track.clientWidth) + gap();
	const perView = () => Math.max(1, Math.round((track.clientWidth + gap()) / slideWidth()));

	// Autoplay may rotate a set that exactly fills the view; with fewer
	// products than that, the same product would show twice.
	const slidable = () => count > perView() || (autoplay && count === perView());

	// True while the copies are shown and the track runs endlessly.
	let looping = false;
	// Track index (copies included) a programmatic slide is heading for.
	let target = null;
	// Real card at the start edge, 0 … count - 1, kept across resizes.
	let realIndex = 0;
	let touching = false;

	const offset = () => (looping ? lead : 0);
	const indexAt = () => Math.round(position() / slideWidth());
	const lastIndex = () => Math.round(maxScroll() / slideWidth());

	const current = () => {
		const index = indexAt() - offset();

		return looping ? ((index % count) + count) % count : index;
	};

	const setPosition = (left, smooth) => {
		const to = direction() * Math.min(Math.max(0, left), maxScroll());

		if (smooth) {
			track.scrollTo({ left: to, behavior: 'smooth' });
			return;
		}

		// The track's CSS asks for smooth scrolling; a jump must not animate.
		track.style.scrollBehavior = 'auto';
		track.scrollLeft = to;
		track.style.scrollBehavior = '';
	};

	/**
	 * Moves the track by whole sets until the given index is a real card, and
	 * returns that card's index. Called with the index a slide is about to
	 * start from, so the slide itself always runs over cards that exist.
	 *
	 * @param {number} index Where a slide is about to start.
	 */
	const rebase = (index) => {
		if (!looping) {
			return index;
		}

		const shift = Math.floor((index - lead) / count) * count;

		if (shift) {
			setPosition(position() - shift * slideWidth(), false);
		}

		return index - shift;
	};

	const goTo = (index) => {
		const width = slideWidth();
		const to = looping ? index : Math.min(Math.max(0, index), lastIndex());

		if (Math.abs(to * width - position()) < 2) {
			target = null;
			return;
		}

		target = to;
		setPosition(to * width, true);
	};

	// From where a running slide is heading, so quick clicks add up.
	const moveBy = (step) => {
		goTo(rebase(target ?? indexAt()) + step);
	};

	const pageCount = () => (slidable() ? Math.ceil(count / perView()) : 1);

	const currentPage = () => {
		if (!looping && position() >= maxScroll() - 2) {
			return pageCount() - 1;
		}
		return Math.min(pageCount() - 1, Math.floor(current() / perView()));
	};

	const goToPage = (page) => {
		goTo(offset() + Math.min(page * perView(), count - 1));
	};

	// Autoplay swaps this for its own, so a click restarts its countdown.
	let restartAutoplay = () => {};

	let renderedPages = -1;

	const renderDots = () => {
		const pages = pageCount();

		if (!dots || pages === renderedPages) {
			return;
		}

		renderedPages = pages;
		dots.replaceChildren();

		// One page needs no navigation.
		if (pages < 2) {
			return;
		}

		for (let page = 0; page < pages; page++) {
			const dot = document.createElement('button');
			dot.type = 'button';
			dot.className = `${P}dot`;
			// Translated in render.php and handed over as data-dot-label.
			dot.setAttribute('aria-label', dotLabel.replace('%d', String(page + 1)));
			dot.addEventListener('click', () => {
				goToPage(page);
				restartAutoplay();
			});
			dots.appendChild(dot);
		}
	};

	const update = () => {
		renderDots();

		const canSlide = slidable();

		[prev, next].forEach((arrow) => {
			if (arrow) {
				arrow.hidden = !canSlide;
			}
		});

		if (!loop && prev && next) {
			prev.disabled = position() <= 2;
			next.disabled = position() >= maxScroll() - 2;
		}

		const active = currentPage();

		dots?.querySelectorAll(`.${P}dot`).forEach((dot, index) => {
			if (index === active) {
				dot.setAttribute('aria-current', 'true');
			} else {
				dot.removeAttribute('aria-current');
			}
		});
	};

	let frame = 0;
	const scheduleUpdate = () => {
		window.cancelAnimationFrame(frame);
		frame = window.requestAnimationFrame(update);
	};

	// Shows or hides the copies as the breakpoint changes, keeping the same
	// real card at the start edge.
	const layout = () => {
		const shouldLoop = loop && slidable();

		if (shouldLoop !== looping) {
			looping = shouldLoop;
			clones.forEach((clone) => {
				clone.hidden = !looping;
			});
		}

		target = null;
		setPosition((offset() + realIndex) * slideWidth(), false);
		update();
	};

	// Runs once the track stops moving: back onto the real cards, if needed.
	const settle = () => {
		// Still on its way, or the visitor's finger is still on it.
		if (touching || (target !== null && Math.abs(position() - target * slideWidth()) > 2)) {
			return;
		}

		target = null;
		rebase(indexAt());
		realIndex = current();
		update();
	};

	const hasScrollEnd = 'onscrollend' in track;
	let settleTimer = 0;

	const queueSettle = () => {
		if (!hasScrollEnd) {
			window.clearTimeout(settleTimer);
			settleTimer = window.setTimeout(settle, 150);
		}
	};

	// One product, or a whole page of them.
	const step = () => (byPage ? perView() : 1);

	prev?.addEventListener('click', () => {
		moveBy(-step());
		restartAutoplay();
	});
	next?.addEventListener('click', () => {
		moveBy(step());
		restartAutoplay();
	});

	// The track is a scrolling region: reachable with Tab, and the arrow keys
	// slide it like the buttons (left and right swap on right-to-left pages).
	if (!track.hasAttribute('tabindex')) {
		track.tabIndex = 0;
	}

	track.addEventListener('keydown', (event) => {
		if (event.target !== track || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') || !slidable()) {
			return;
		}

		event.preventDefault();

		const forward = event.key === 'ArrowRight' ? 1 : -1;

		moveBy(forward * direction() * step());
		restartAutoplay();
	});

	track.addEventListener(
		'scroll',
		() => {
			scheduleUpdate();
			queueSettle();
		},
		{ passive: true }
	);

	if (hasScrollEnd) {
		track.addEventListener('scrollend', settle);
	}

	// The visitor takes over from a slide in progress.
	track.addEventListener('wheel', () => (target = null), { passive: true });
	track.addEventListener(
		'touchstart',
		() => {
			touching = true;
			target = null;
		},
		{ passive: true }
	);

	['touchend', 'touchcancel'].forEach((type) =>
		track.addEventListener(
			type,
			() => {
				touching = false;
				queueSettle();
			},
			{ passive: true }
		)
	);

	// Only a change of width moves the cards; heights change as images load.
	let width = track.clientWidth;

	if ('ResizeObserver' in window) {
		new window.ResizeObserver(() => {
			if (track.clientWidth !== width) {
				width = track.clientWidth;
				layout();
			}
		}).observe(track);
	} else {
		window.addEventListener('resize', layout);
	}

	layout();

	if (!autoplay) {
		return;
	}

	const speed = Math.max(2000, Number(root.dataset.speed) || 4000);

	// Autoplay waits while the visitor points at, touches or tabs into the
	// carousel, while it is off screen, and while the tab is in the background.
	const paused = new Set();
	let timer = 0;

	const schedule = () => {
		window.clearTimeout(timer);
		timer = 0;

		if (!paused.size && !document.hidden) {
			timer = window.setTimeout(() => {
				if (looping) {
					moveBy(1);
				}
				schedule();
			}, speed);
		}
	};

	const pause = (reason) => {
		paused.add(reason);
		schedule();
	};

	const resume = (reason) => {
		paused.delete(reason);
		schedule();
	};

	restartAutoplay = schedule;

	root.addEventListener('pointerenter', (event) => {
		if (event.pointerType !== 'touch') {
			pause('hover');
		}
	});
	root.addEventListener('pointerleave', () => resume('hover'));

	track.addEventListener('touchstart', () => pause('touch'), { passive: true });
	['touchend', 'touchcancel'].forEach((type) =>
		track.addEventListener(type, () => resume('touch'), { passive: true })
	);

	root.addEventListener('focusin', (event) => {
		if (isFocusVisible(event.target)) {
			pause('focus');
		}
	});
	root.addEventListener('focusout', (event) => {
		if (!root.contains(event.relatedTarget)) {
			resume('focus');
		}
	});

	if ('IntersectionObserver' in window) {
		new window.IntersectionObserver(([entry]) =>
			entry.isIntersecting ? resume('offscreen') : pause('offscreen')
		).observe(root);
	}

	document.addEventListener('visibilitychange', schedule);

	// A pause button, for blocks that print one ({prefix}__pause, with
	// data-label-pause and data-label-play): it stops autoplay until pressed
	// again, and is the one pause that does not end on its own. Its name says
	// what it will do; data-paused lets the CSS swap its icon.
	const pauseButton = root.querySelector(`.${P}pause`);

	if (pauseButton) {
		const sync = () => {
			const stopped = paused.has('button');
			const label = stopped ? pauseButton.dataset.labelPlay : pauseButton.dataset.labelPause;

			pauseButton.dataset.paused = stopped ? '1' : '0';

			if (label) {
				pauseButton.setAttribute('aria-label', label);
				pauseButton.title = label;
			}
		};

		pauseButton.addEventListener('click', () => {
			if (paused.has('button')) {
				resume('button');
			} else {
				pause('button');
			}

			sync();
		});

		pauseButton.hidden = false;
		sync();
	}

	schedule();
}
