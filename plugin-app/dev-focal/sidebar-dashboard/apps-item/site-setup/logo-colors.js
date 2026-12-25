/*
 * The colors of a logo, for the site setup's "From your logo" colors.
 *
 * The image is drawn small and its pixels sorted by hue, counting only
 * colorful ones: white, black and greys say nothing about a brand. The
 * most common hue is the main color, and the most common one far enough
 * from it the accent. A main color too pale for white text on it is
 * darkened. A logo with no color at all gives none, and the chosen colors
 * stay as they are.
 */

const SIZE = 64;
const BUCKETS = 24;

/**
 * @param {number} r Red, 0–255.
 * @param {number} g Green, 0–255.
 * @param {number} b Blue, 0–255.
 * @return {number[]} [hue 0–360, saturation 0–1, lightness 0–1].
 */
function toHsl(r, g, b) {
	const red = r / 255;
	const green = g / 255;
	const blue = b / 255;
	const max = Math.max(red, green, blue);
	const min = Math.min(red, green, blue);
	const light = (max + min) / 2;

	if (max === min) {
		return [0, 0, light];
	}

	const delta = max - min;
	const sat = light > 0.5 ? delta / (2 - max - min) : delta / (max + min);
	let hue;

	if (max === red) { hue = (green - blue) / delta + (green < blue ? 6 : 0); }
	else if (max === green) { hue = (blue - red) / delta + 2; }
	else { hue = (red - green) / delta + 4; }

	return [hue * 60, sat, light];
}

/**
 * @param {number} h Hue, 0–360.
 * @param {number} s Saturation, 0–1.
 * @param {number} l Lightness, 0–1.
 * @return {string} #rrggbb.
 */
function toHex(h, s, l) {
	const k = (n) => (n + h / 30) % 12;
	const a = s * Math.min(l, 1 - l);
	const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));

	return `#${[f(0), f(8), f(4)].map((value) => Math.round(value * 255).toString(16).padStart(2, '0')).join('')}`;
}

/**
 * @param {string} url Image URL on this site.
 * @return {Promise<{primary: string, accent: string}|null>} The colors, or null.
 */
export function colorsFromImage(url) {
	return new Promise((resolve, reject) => {
		if (!url) {
			resolve(null);
			return;
		}

		const image = new window.Image();

		image.crossOrigin = 'anonymous';
		image.onerror = () => reject(new Error('image'));
		image.onload = () => {
			const canvas = document.createElement('canvas');

			canvas.width = SIZE;
			canvas.height = SIZE;

			const context = canvas.getContext('2d', { willReadFrequently: true });

			context.drawImage(image, 0, 0, SIZE, SIZE);

			let pixels;

			try {
				pixels = context.getImageData(0, 0, SIZE, SIZE).data;
			} catch {
				// An image from another site without permission can't be read.
				resolve(null);
				return;
			}

			const buckets = Array.from({ length: BUCKETS }, () => ({ weight: 0, h: 0, s: 0, l: 0 }));

			for (let index = 0; index < pixels.length; index += 4) {
				if (pixels[index + 3] < 128) { continue; }

				const [h, s, l] = toHsl(pixels[index], pixels[index + 1], pixels[index + 2]);

				if (s < 0.25 || l > 0.9 || l < 0.1) { continue; }

				const bucket = buckets[Math.floor(h / (360 / BUCKETS)) % BUCKETS];
				const weight = s;

				bucket.weight += weight;
				bucket.h += h * weight;
				bucket.s += s * weight;
				bucket.l += l * weight;
			}

			const ranked = buckets
				.map((bucket, position) => ({ ...bucket, position }))
				.filter((bucket) => bucket.weight > 0)
				.sort((a, b) => b.weight - a.weight);

			if (!ranked.length) {
				resolve(null);
				return;
			}

			const color = (bucket, maxLight) => toHex(bucket.h / bucket.weight, Math.min(0.85, bucket.s / bucket.weight), Math.min(maxLight, bucket.l / bucket.weight));
			const main = ranked[0];
			const far = ranked.find((bucket) => {
				const apart = Math.abs(bucket.position - main.position);

				return Math.min(apart, BUCKETS - apart) >= 3;
			});

			resolve({
				primary: color(main, 0.45),
				accent: far ? color(far, 0.6) : toHex(((main.h / main.weight) + 40) % 360, 0.75, 0.55),
			});
		};
		image.src = url;
	});
}
