/**
 * Frontend module for the Single Product Gallery block (Interactivity API).
 *
 * render.php prints every slide (only the first one shown), the thumbnails
 * and, with the lightbox on, a <dialog>; data-images lists each image's
 * large and full-size files, alt text and caption. Here:
 * - thumbnails, arrows and a swipe change the shown image;
 * - the hover zoom follows the pointer;
 * - the large image opens the lightbox (showModal(): focus stays in it and
 *   Escape closes it), with arrows, arrow keys, swipe and captions; page
 *   scroll is locked while it is open and focus goes back to the image;
 * - choosing a variation in Buy Box shows its image (the product store,
 *   uplifters-site-builder-blocks/product): the gallery's own copy of it when
 *   it has one, else the variation's image in place of the first; resetting
 *   the choice goes back to the first image.
 */

import { getContext, getElement, store, withSyncEvent } from '@wordpress/interactivity';
import { productChoice } from '@uplifters-site-builder-blocks/product-store';

const P = 'uplifters-site-builder-blocks-single-product-gallery__';
const SWIPE = 40;

// One gallery per block element.
const galleries = new WeakMap();

const galleryOf = (element) => galleries.get(element.closest('.uplifters-site-builder-blocks-single-product-gallery'));

function onSwipe(element, move) {
	let startX = null;

	element.addEventListener('touchstart', (event) => {
		startX = event.changedTouches?.[0]?.clientX ?? null;
	}, { passive: true });

	element.addEventListener('touchend', (event) => {
		const endX = event.changedTouches?.[0]?.clientX;

		if (startX !== null && endX !== undefined && Math.abs(endX - startX) >= SWIPE) {
			move(endX < startX ? 1 : -1);
		}

		startX = null;
	}, { passive: true });
}

function createGallery(root) {
	let images = [];

	try {
		images = JSON.parse(root.dataset.images || '[]') || [];
	} catch {
		images = [];
	}

	const slides = Array.from(root.querySelectorAll(`.${P}slide`));
	const thumbs = Array.from(root.querySelectorAll(`.${P}thumb`));
	const dialog = root.querySelector(`.${P}lightbox`);
	const full = dialog?.querySelector(`.${P}full`);
	const caption = dialog?.querySelector(`.${P}caption`);
	const counter = dialog?.querySelector(`.${P}counter`);
	const firstImage = slides[0]?.querySelector(`.${P}image`);

	// The first slide's own image, for going back after a variation's.
	const own = firstImage
		? { src: firstImage.getAttribute('src') || '', srcset: firstImage.getAttribute('srcset') || '', alt: firstImage.getAttribute('alt') || '' }
		: null;

	let index = 0;
	// A variation's image shown in place of the first, when the gallery has none of its own.
	let swap = null;
	let followed = false;
	let followedId = 0;
	let savedOverflow = '';
	let returnFocus = null;

	const shown = () => (index === 0 && swap ? swap : images[index]);

	function renderLightbox() {
		if (!dialog?.open) {
			return;
		}

		const image = shown();

		if (full) {
			full.src = image?.full || image?.src || '';
			full.alt = image?.alt || '';
		}

		if (caption) {
			caption.textContent = image?.caption || '';
			caption.hidden = !image?.caption;
		}

		if (counter) {
			counter.textContent = `${index + 1} / ${images.length}`;
		}
	}

	function show(next) {
		index = (next + images.length) % images.length;

		slides.forEach((slide, i) => {
			slide.hidden = i !== index;
		});

		thumbs.forEach((thumb, i) => {
			thumb.classList.toggle('is-active', i === index);
			thumb.setAttribute('aria-current', i === index ? 'true' : 'false');
		});

		renderLightbox();
	}

	const step = (direction) => show(index + direction);

	function setFirst(image) {
		if (!firstImage || !image) {
			return;
		}

		firstImage.src = image.src;

		if (image.srcset) {
			firstImage.srcset = image.srcset;
		} else {
			firstImage.removeAttribute('srcset');
		}

		firstImage.alt = image.alt || '';
	}

	return {
		images,
		dialog,
		show,
		step,
		rtl: () => window.getComputedStyle(root).direction === 'rtl',

		open(frame) {
			if (!dialog || typeof dialog.showModal !== 'function') {
				return false;
			}

			returnFocus = frame;
			savedOverflow = document.documentElement.style.overflow;
			document.documentElement.style.overflow = 'hidden';
			dialog.showModal();
			renderLightbox();

			return true;
		},

		// Escape, the close button and a click on the dark area all end here.
		// Focus goes back to the large image now shown: the arrows may have
		// moved past the one that opened the lightbox.
		closed() {
			document.documentElement.style.overflow = savedOverflow;
			full?.removeAttribute('src');

			const target = returnFocus?.closest('[hidden]') ? slides[index]?.querySelector(`.${P}frame`) : returnFocus;

			if (target?.isConnected) {
				target.focus();
			}

			returnFocus = null;
		},

		// The variation chosen in Buy Box. The store also reports quantity
		// changes; only a different variation moves the gallery.
		follow(variationId, variation) {
			if (variationId === followedId) {
				return;
			}

			followedId = variationId;

			const imageId = Number(variation?.imageId) || 0;

			if (!imageId) {
				// Back to the product's own first image after a variation's.
				if (followed) {
					followed = false;
					swap = null;
					setFirst(own);
					show(0);
				}

				return;
			}

			followed = true;

			const found = images.findIndex((image) => Number(image.id) === imageId);

			if (found !== -1) {
				swap = null;
				setFirst(own);
				show(found);

				return;
			}

			swap = {
				src: variation.image?.src || '',
				srcset: variation.image?.srcset || '',
				full: variation.image?.fullSrc || variation.image?.src || '',
				alt: variation.image?.alt || '',
				caption: '',
			};
			setFirst(swap);
			show(0);
		},
	};
}

store('uplifters-site-builder-blocks/single-product-gallery', {
	actions: {
		// Arrows on the large image and in the lightbox.
		step() {
			const button = getElement().ref;

			galleryOf(button)?.step(Number(button.dataset.step) || 1);
		},

		select: withSyncEvent((event) => {
			const thumb = getElement().ref;

			event.preventDefault();
			galleryOf(thumb)?.show(Number(thumb.dataset.index) || 0);
		}),

		open: withSyncEvent((event) => {
			const frame = getElement().ref;

			if (galleryOf(frame)?.open(frame)) {
				event.preventDefault();
			}
		}),

		closed() {
			galleryOf(getElement().ref)?.closed();
		},

		lightboxClick(event) {
			const dialog = getElement().ref;

			if (event.target.closest('[data-close]') || event.target === dialog || event.target.classList.contains(`${P}figure`)) {
				dialog.close();
			}
		},

		lightboxKey: withSyncEvent((event) => {
			const gallery = galleryOf(getElement().ref);

			if (!gallery || gallery.images.length < 2 || (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft')) {
				return;
			}

			event.preventDefault();

			const forward = event.key === 'ArrowRight' ? 1 : -1;

			gallery.step(gallery.rtl() ? -forward : forward);
		}),

		// Hover zoom with a mouse: the image grows where the pointer is.
		zoom(event) {
			const frame = getElement().ref;
			const box = frame.getBoundingClientRect();

			frame.style.setProperty('--uplifters-site-builder-blocks-zoom-x', `${((event.clientX - box.left) / box.width) * 100}%`);
			frame.style.setProperty('--uplifters-site-builder-blocks-zoom-y', `${((event.clientY - box.top) / box.height) * 100}%`);
		},
	},

	callbacks: {
		start() {
			const root = getElement().ref;
			const gallery = createGallery(root);

			galleries.set(root, gallery);

			// Swipes listen passively, so scrolling never waits for them.
			if (gallery.images.length > 1) {
				const stage = root.querySelector(`.${P}stage`);

				if (stage) {
					onSwipe(stage, gallery.step);
				}

				if (gallery.dialog) {
					onSwipe(gallery.dialog, gallery.step);
				}
			}

			const { variationId, variation } = productChoice(getContext().productId);

			gallery.follow(variationId, variation);
		},

		// Runs again whenever the product's choice changes.
		follow() {
			const root = getElement().ref;
			const { variationId, variation } = productChoice(getContext().productId);

			galleries.get(root)?.follow(variationId, variation);
		},
	},
});
