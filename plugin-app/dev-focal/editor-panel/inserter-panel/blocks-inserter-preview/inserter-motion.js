/**
 * The slice of Motion (`motion/react`) the inserter previews use, rebuilt on
 * the Web Animations API, so the editor's preview bundle carries no
 * animation library. Motion itself stays in the dashboard only. Previews
 * import `motion` and `AnimatePresence` from inserter-shared.js, which
 * re-exports them from here.
 *
 * Every preview has to look and move exactly as it did with Motion, so this
 * file follows Motion 13's own rules, copied from its source:
 *
 * - Transitions: duration, delay, ease, times, repeat, repeatType ('loop',
 *   'reverse') and repeatDelay, and springs (type 'spring' with stiffness,
 *   damping and mass). A transition that leaves them out gets Motion's
 *   defaults (defaultTransition()).
 * - Easing: cubic Béziers and Motion's named easings. Anything CSS has no
 *   name for (a spring, circ, anticipate, a function) becomes a CSS
 *   linear() curve, sampled the way Motion samples one for WAAPI.
 * - Values: numbers, lengths, calc() and clip-path are left to the browser,
 *   which interpolates them the same way Motion does. Colors, and strings
 *   with colors in them (box-shadow, a background), are mixed the way Motion
 *   mixes them in JS (mixColor(), mixComplex()), sampled into keyframes.
 * - x, y, scale and rotate drive the CSS translate, scale and rotate
 *   properties, which compose like Motion's transform does here: uniform
 *   scale and rotation commute.
 * - Opacity and transforms run through registered custom properties, so the
 *   browser animates them on the page, as Motion's JS did, rather than on the
 *   GPU, where text loses its subpixel sharpness (PAINTED).
 * - SVG path data (d) has no CSS property every browser animates, so it is
 *   played in JS, on requestAnimationFrame, with the same timing.
 * - AnimatePresence with mode 'sync', 'wait' and 'popLayout' and
 *   initial={false}; and layoutId: the element moves from where it showed
 *   when it remounts in a new place (a highlight hopping between items) or
 *   an update moves it.
 *
 * Anything else Motion offers is not here. In development builds the
 * stand-in says so in the console (warn()), so a new preview that reaches
 * for it cannot break silently.
 */

import {
	Children,
	Component,
	cloneElement,
	createContext,
	createElement,
	forwardRef,
	isValidElement,
	useCallback,
	useContext,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';

const DEV = process.env.NODE_ENV !== 'production';
const warned = new Set();

/**
 * Warn once, in development builds only, about something a preview asks of
 * Motion that this stand-in does not do.
 *
 * @param {string} message What is not supported.
 */
function warn( message ) {
	if ( DEV && ! warned.has( message ) ) {
		warned.add( message );
		// eslint-disable-next-line no-console
		console.warn( `Inserter previews: ${ message } The Motion stand-in (inserter-motion.js) does not support it, so this preview will not move as it would with Motion.` );
	}
}

const clamp = ( min, max, v ) => Math.min( Math.max( v, min ), max );
const sanitize = ( v ) => Math.round( v * 100000 ) / 100000;

/** One frame at 60fps, in ms. */
const FRAME = 1000 / 60;

/* ── Easing ─────────────────────────────────────────────────────────────── */

/**
 * Motion's cubic Bézier (binary subdivision, 12 steps), so sampled curves
 * match Motion's to the same precision.
 *
 * @param {number} x1 First control point x.
 * @param {number} y1 First control point y.
 * @param {number} x2 Second control point x.
 * @param {number} y2 Second control point y.
 * @return {Function} Progress => eased progress.
 */
function cubicBezier( x1, y1, x2, y2 ) {
	if ( x1 === y1 && x2 === y2 ) {
		return ( p ) => p;
	}
	const calc = ( t, a1, a2 ) => ( ( ( 1 - ( 3 * a2 ) + ( 3 * a1 ) ) * t + ( ( 3 * a2 ) - ( 6 * a1 ) ) ) * t + ( 3 * a1 ) ) * t;
	return ( x ) => {
		if ( 0 === x || 1 === x ) {
			return x;
		}
		let lower = 0;
		let upper = 1;
		let t;
		let current;
		let i = 0;
		do {
			t = lower + ( ( upper - lower ) / 2 );
			current = calc( t, x1, x2 ) - x;
			if ( current > 0 ) {
				upper = t;
			} else {
				lower = t;
			}
		} while ( Math.abs( current ) > 0.0000001 && ++i < 12 );
		return calc( t, y1, y2 );
	};
}

const reverseEasing = ( easing ) => ( p ) => 1 - easing( 1 - p );
const mirrorEasing = ( easing ) => ( p ) => ( p <= 0.5 ? easing( 2 * p ) / 2 : ( 2 - easing( 2 * ( 1 - p ) ) ) / 2 );

/**
 * An easing as both a function (for sampling) and, when CSS can name it, a
 * CSS timing function. `bezier` keeps the control points, so the easing can
 * be reversed exactly.
 *
 * @param {Array} points Cubic Bézier control points.
 * @return {Object} { fn, css, bezier }.
 */
const bezierEasing = ( points ) => ( { fn: cubicBezier( ...points ), css: `cubic-bezier(${ points.join( ', ' ) })`, bezier: points } );
const functionEasing = ( fn ) => ( { fn, css: null } );

const BACK_OUT = [ 0.33, 1.53, 0.69, 0.99 ];
const backIn = reverseEasing( cubicBezier( ...BACK_OUT ) );
const circIn = ( p ) => 1 - Math.sin( Math.acos( p ) );

/** Motion's named easings (motion-utils easing/utils/map). */
const NAMED_EASINGS = {
	linear: () => ( { fn: ( p ) => p, css: 'linear' } ),
	easeIn: () => bezierEasing( [ 0.42, 0, 1, 1 ] ),
	easeOut: () => bezierEasing( [ 0, 0, 0.58, 1 ] ),
	easeInOut: () => bezierEasing( [ 0.42, 0, 0.58, 1 ] ),
	backOut: () => bezierEasing( BACK_OUT ),
	backIn: () => bezierEasing( [ 1 - BACK_OUT[ 2 ], 1 - BACK_OUT[ 3 ], 1 - BACK_OUT[ 0 ], 1 - BACK_OUT[ 1 ] ] ),
	backInOut: () => functionEasing( mirrorEasing( backIn ) ),
	circIn: () => functionEasing( circIn ),
	circOut: () => functionEasing( reverseEasing( circIn ) ),
	circInOut: () => functionEasing( mirrorEasing( circIn ) ),
	anticipate: () => functionEasing( ( p ) => {
		if ( p >= 1 ) {
			return 1;
		}
		const q = p * 2;
		return q < 1 ? 0.5 * backIn( q ) : 0.5 * ( 2 - Math.pow( 2, -10 * ( q - 1 ) ) );
	} ),
};

/**
 * One easing definition, as Motion accepts it, resolved.
 *
 * @param {Array|string|Function} definition Bézier points, a name or a function.
 * @return {Object} { fn, css, bezier }.
 */
function resolveEasing( definition ) {
	if ( Array.isArray( definition ) && 'number' === typeof definition[ 0 ] ) {
		return bezierEasing( definition );
	}
	if ( 'function' === typeof definition ) {
		return functionEasing( definition );
	}
	if ( NAMED_EASINGS[ definition ] ) {
		return NAMED_EASINGS[ definition ]();
	}
	warn( `Easing "${ definition }" is not one of Motion's names.` );
	return NAMED_EASINGS.easeInOut();
}

/**
 * The same easing played backwards in time, for the reversed half of a
 * repeatType 'reverse' loop.
 *
 * @param {Object} easing Resolved easing.
 * @return {Object} Resolved easing.
 */
function reversedEasing( easing ) {
	const b = easing.bezier;
	return b ? bezierEasing( [ 1 - b[ 2 ], 1 - b[ 3 ], 1 - b[ 0 ], 1 - b[ 1 ] ] ) : functionEasing( reverseEasing( easing.fn ) );
}

/**
 * A curve CSS has no name for, as a CSS linear() function: Motion's
 * generateLinearEasing(), one point per 10ms.
 *
 * @param {Function} fn       Progress => eased progress.
 * @param {number}   duration Milliseconds the curve plays over.
 * @return {string} CSS linear() easing.
 */
function linearEasing( fn, duration ) {
	const count = Math.max( Math.round( duration / 10 ), 2 );
	const points = [];
	for ( let i = 0; i < count; i++ ) {
		points.push( Math.round( fn( i / ( count - 1 ) ) * 10000 ) / 10000 );
	}
	return `linear(${ points.join( ', ' ) })`;
}

const cssEasing = ( easing, duration ) => easing.css || linearEasing( easing.fn, duration );

/* ── Colors and complex values (Motion's mix) ───────────────────────────── */

const SINGLE_COLOR = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu;
const HAS_COLOR = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/iu;
const HAS_FLOAT = /-?(?:\d+(?:\.\d+)?|\.\d+)/u;
const FLOATS = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
const TOKENS = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
const UNIT_VALUE = /^(-?(?:\d+(?:\.\d+)?|\.\d+))([a-z%]*)$/iu;

const isColor = ( v ) => ( 'string' === typeof v && SINGLE_COLOR.test( v ) ) || ( !! v && 'object' === typeof v && 'red' in v );

function hueToRgb( p, q, t ) {
	if ( t < 0 ) {
		t += 1;
	}
	if ( t > 1 ) {
		t -= 1;
	}
	if ( t < 1 / 6 ) {
		return p + ( ( q - p ) * 6 * t );
	}
	if ( t < 1 / 2 ) {
		return q;
	}
	if ( t < 2 / 3 ) {
		return p + ( ( q - p ) * ( ( 2 / 3 ) - t ) * 6 );
	}
	return p;
}

/**
 * A color as { red, green, blue, alpha }, as Motion parses hex, rgb(a) and
 * hsl(a).
 *
 * @param {string|Object} v Color.
 * @return {Object} RGBA.
 */
function parseColor( v ) {
	if ( 'object' === typeof v ) {
		return v;
	}
	if ( '#' === v[ 0 ] ) {
		const long = v.length > 5;
		const part = ( i ) => ( long ? v.substring( 1 + ( i * 2 ), 3 + ( i * 2 ) ) : v.substring( 1 + i, 2 + i ).repeat( 2 ) );
		const a = part( 3 );
		return { red: parseInt( part( 0 ), 16 ), green: parseInt( part( 1 ), 16 ), blue: parseInt( part( 2 ), 16 ), alpha: a ? parseInt( a, 16 ) / 255 : 1 };
	}
	const [ a, b, c, alpha ] = v.match( FLOATS ).map( parseFloat );
	if ( v.startsWith( 'hsl' ) ) {
		const h = a / 360;
		const s = b / 100;
		const l = c / 100;
		let red = l;
		let green = l;
		let blue = l;
		if ( s ) {
			const q = l < 0.5 ? l * ( 1 + s ) : l + s - ( l * s );
			const p = ( 2 * l ) - q;
			red = hueToRgb( p, q, h + ( 1 / 3 ) );
			green = hueToRgb( p, q, h );
			blue = hueToRgb( p, q, h - ( 1 / 3 ) );
		}
		return { red: Math.round( red * 255 ), green: Math.round( green * 255 ), blue: Math.round( blue * 255 ), alpha: undefined === alpha ? 1 : alpha };
	}
	return { red: a, green: b, blue: c, alpha: undefined === alpha ? 1 : alpha };
}

const colorString = ( { red, green, blue, alpha = 1 } ) => `rgba(${ Math.round( clamp( 0, 255, red ) ) }, ${ Math.round( clamp( 0, 255, green ) ) }, ${ Math.round( clamp( 0, 255, blue ) ) }, ${ sanitize( clamp( 0, 1, alpha ) ) })`;
const mixNumber = ( a, b ) => ( p ) => a + ( ( b - a ) * p );
const mixImmediate = ( a, b ) => ( p ) => ( p > 0 ? b : a );

/**
 * Motion's color mix: each channel in linear light (the square root of the
 * mixed squares), alpha straight.
 *
 * @param {string|Object} from Color.
 * @param {string|Object} to   Color.
 * @return {Function} Progress => rgba() string.
 */
function mixColor( from, to ) {
	const a = parseColor( from );
	const b = parseColor( to );
	const channel = ( x, y, p ) => {
		const expo = ( p * ( ( y * y ) - ( x * x ) ) ) + ( x * x );
		return expo < 0 ? 0 : Math.sqrt( expo );
	};
	return ( p ) => colorString( {
		red: channel( a.red, b.red, p ),
		green: channel( a.green, b.green, p ),
		blue: channel( a.blue, b.blue, p ),
		alpha: a.alpha + ( ( b.alpha - a.alpha ) * p ),
	} );
}

/**
 * A string split into its numbers, colors and CSS variables, and what lies
 * between them (Motion's analyseComplexValue()).
 *
 * @param {string} value String.
 * @return {Object} { values, types, split }.
 */
function analyse( value ) {
	const values = [];
	const types = [];
	const split = String( value ).replace( TOKENS, ( token ) => {
		if ( SINGLE_COLOR.test( token ) ) {
			types.push( 'color' );
			values.push( parseColor( token ) );
		} else if ( token.startsWith( 'var(' ) ) {
			types.push( 'var' );
			values.push( token );
		} else {
			types.push( 'number' );
			values.push( parseFloat( token ) );
		}
		return '${}';
	} ).split( '${}' );
	return { values, types, split };
}

function buildComplex( { split, types }, values ) {
	let out = '';
	split.forEach( ( part, i ) => {
		out += part;
		if ( undefined !== values[ i ] ) {
			const v = values[ i ];
			if ( 'number' === types[ i ] ) {
				out += sanitize( v );
			} else if ( 'color' === types[ i ] ) {
				out += 'string' === typeof v ? v : colorString( v );
			} else {
				out += v;
			}
		}
	} );
	return out;
}

/**
 * Motion's mix of two strings with numbers and colors in them, in the
 * target's shape. Ones too different to mix switch at once, as in Motion.
 *
 * @param {string} from Value.
 * @param {string} to   Value.
 * @return {Function} Progress => value.
 */
function mixComplex( from, to ) {
	const a = analyse( from );
	const b = analyse( to );
	const count = ( info, type ) => info.types.filter( ( t ) => t === type ).length;
	if ( count( a, 'var' ) !== count( b, 'var' ) || count( a, 'color' ) !== count( b, 'color' ) || count( a, 'number' ) < count( b, 'number' ) ) {
		return mixImmediate( from, to );
	}
	const indexes = { color: [], number: [], var: [] };
	a.types.forEach( ( type, i ) => indexes[ type ].push( i ) );
	const pointers = { color: 0, number: 0, var: 0 };
	const mixers = b.types.map( ( type, i ) => {
		const origin = a.values[ indexes[ type ][ pointers[ type ]++ ] ];
		return mixer( undefined === origin ? 0 : origin, b.values[ i ] );
	} );
	return ( p ) => buildComplex( b, mixers.map( ( mix ) => mix( p ) ) );
}

/**
 * Motion's mix() for one pair of values.
 *
 * @param {*} a From.
 * @param {*} b To.
 * @return {Function} Progress => value.
 */
function mixer( a, b ) {
	if ( 'number' === typeof a && 'number' === typeof b ) {
		return mixNumber( a, b );
	}
	// A bare number next to a length takes the length's unit.
	if ( 'number' === typeof a && 'string' === typeof b && UNIT_VALUE.test( b ) ) {
		a = a + UNIT_VALUE.exec( b )[ 2 ];
	} else if ( 'string' === typeof a && 'number' === typeof b && UNIT_VALUE.test( a ) ) {
		b = b + UNIT_VALUE.exec( a )[ 2 ];
	}
	if ( 'string' === typeof a && 'string' === typeof b ) {
		const ua = UNIT_VALUE.exec( a );
		const ub = UNIT_VALUE.exec( b );
		if ( ua && ub && ua[ 2 ] === ub[ 2 ] ) {
			const mix = mixNumber( parseFloat( ua[ 1 ] ), parseFloat( ub[ 1 ] ) );
			return ( p ) => sanitize( mix( p ) ) + ua[ 2 ];
		}
	}
	if ( isColor( a ) ) {
		return isColor( b ) ? mixColor( a, b ) : mixImmediate( a, b );
	}
	if ( 'string' === typeof a && ! a.startsWith( 'var(' ) ) {
		return mixComplex( a, b );
	}
	return mixImmediate( a, b );
}

/**
 * Whether Motion can animate a value (its isAnimatable()).
 *
 * @param {*}      v   Value.
 * @param {string} key Value key.
 * @return {boolean} Animatable.
 */
function isAnimatable( v, key ) {
	if ( 'zIndex' === key ) {
		return false;
	}
	if ( 'number' === typeof v ) {
		return true;
	}
	return 'string' === typeof v && ( '0' === v || HAS_FLOAT.test( v ) || HAS_COLOR.test( v ) ) && ! v.startsWith( 'url(' );
}

/**
 * Motion's stand-in for "none" next to a value with numbers in it: the
 * same shape with every number 0 and every color transparent.
 *
 * @param {string} template A keyframe that is not "none".
 * @return {string} Value.
 */
function animatableNone( template ) {
	const info = analyse( template );
	return buildComplex( info, info.values.map( ( v, i ) => {
		if ( 'number' === info.types[ i ] ) {
			return info.split[ i ].trim().endsWith( '/' ) ? v : 0;
		}
		return 'color' === info.types[ i ] ? { ...v, alpha: 0 } : v;
	} ) );
}

/* ── Springs (Motion's spring generator) ────────────────────────────────── */

/**
 * Motion's spring, solved analytically, over milliseconds.
 *
 * @param {Object} options           Spring options.
 * @param {number} options.from      Start value.
 * @param {number} options.to        End value.
 * @param {number} options.stiffness Stiffness.
 * @param {number} options.damping   Damping.
 * @param {number} options.mass      Mass.
 * @param {number} options.velocity  Starting velocity, per second.
 * @param {number} options.restSpeed Speed under which it may settle.
 * @param {number} options.restDelta Distance under which it may settle.
 * @return {Function} Milliseconds => { value, done }.
 */
function springGenerator( { from, to, stiffness = 100, damping = 10, mass = 1, velocity = 0, restSpeed, restDelta } ) {
	const delta = to - from;
	const granular = Math.abs( delta ) < 5;
	const speedLimit = restSpeed || ( granular ? 0.01 : 2 );
	const deltaLimit = restDelta || ( granular ? 0.005 : 0.5 );
	const ratio = damping / ( 2 * Math.sqrt( stiffness * mass ) );
	const w0 = Math.sqrt( stiffness / mass ) / 1000;
	const decay = ratio * w0;
	const v0 = -velocity / 1000;
	let position;
	let speed;

	if ( ratio < 1 ) {
		const w = w0 * Math.sqrt( 1 - ( ratio * ratio ) );
		const A = ( v0 + ( decay * delta ) ) / w;
		const sinC = ( decay * A ) + ( delta * w );
		const cosC = ( decay * delta ) - ( A * w );
		position = ( t ) => to - ( Math.exp( -decay * t ) * ( ( A * Math.sin( w * t ) ) + ( delta * Math.cos( w * t ) ) ) );
		speed = ( t ) => Math.exp( -decay * t ) * ( ( sinC * Math.sin( w * t ) ) + ( cosC * Math.cos( w * t ) ) );
	} else if ( 1 === ratio ) {
		const C = v0 + ( w0 * delta );
		position = ( t ) => to - ( Math.exp( -w0 * t ) * ( delta + ( C * t ) ) );
		speed = ( t ) => Math.exp( -w0 * t ) * ( ( w0 * C * t ) - v0 );
	} else {
		const wd = w0 * Math.sqrt( ( ratio * ratio ) - 1 );
		const slow = decay - wd;
		const fast = decay + wd;
		const limit = 300 / wd;
		const decayAt = ( rate, t ) => Math.exp( t > limit ? ( -rate * limit ) - ( decay * ( t - limit ) ) : -rate * t );
		const P = ( v0 + ( decay * delta ) ) / wd;
		const S = ( delta + P ) / 2;
		const F = ( delta - P ) / 2;
		position = ( t ) => to - ( S * decayAt( slow, t ) ) - ( F * decayAt( fast, t ) );
		speed = ( t ) => ( slow * S * decayAt( slow, t ) ) + ( fast * F * decayAt( fast, t ) );
	}

	return ( t ) => {
		const value = position( t );
		const done = Math.abs( speed( t ) * 1000 ) <= speedLimit && Math.abs( to - value ) <= deltaLimit;
		return { value: done ? to : value, done };
	};
}

/**
 * A spring as an easing over the time it takes to settle, measured the
 * way Motion measures it (50ms steps, at most 20s). Values Motion animates
 * on WAAPI, and values that are not plain numbers, run the spring from 0
 * to 100, as Motion does; plain numbers run it between the real values.
 *
 * @param {Array}   keyframes  [from, to].
 * @param {Object}  transition Spring options.
 * @param {boolean} scaled     Run the spring from 0 to 100.
 * @return {Object} { duration, easing }.
 */
function springEasing( keyframes, transition, scaled ) {
	const [ from, to ] = scaled ? [ 0, 100 ] : keyframes;
	const generator = springGenerator( { ...transition, from, to } );
	let duration = 0;
	while ( ! generator( duration ).done && duration < 20000 ) {
		duration += 50;
	}
	return {
		duration,
		easing: functionEasing( ( p ) => ( to === from ? 1 : ( generator( duration * p ).value - from ) / ( to - from ) ) ),
	};
}

/* ── Values ─────────────────────────────────────────────────────────────── */

/** Motion keys that drive the CSS translate, scale and rotate properties. */
const TRANSFORM_PROPERTY = { x: 'translate', y: 'translate', scale: 'scale', rotate: 'rotate' };
const ALIASES = { translateX: 'x', translateY: 'y' };

/** Motion's transform keys, for its default transitions. */
const TRANSFORM_KEYS = new Set( [ 'x', 'y', 'z', 'translateX', 'translateY', 'translateZ', 'scale', 'scaleX', 'scaleY', 'rotate', 'rotateX', 'rotateY', 'rotateZ', 'skew', 'skewX', 'skewY', 'transformPerspective' ] );

/** Motion keys this stand-in does not animate. */
const UNSUPPORTED_KEYS = new Set( [ 'z', 'translateZ', 'scaleX', 'scaleY', 'rotateX', 'rotateY', 'rotateZ', 'skew', 'skewX', 'skewY', 'originX', 'originY', 'originZ', 'perspective', 'transformPerspective', 'pathLength', 'pathOffset', 'pathSpacing' ] );

/** Values Motion hands to WAAPI, where the browser does the mixing. */
const ACCELERATED = new Set( [ 'opacity', 'clipPath', 'filter', 'transform', 'backgroundColor' ] );

/** Color values Motion hands to WAAPI too, when they use a color only the browser can mix. */
const COLOR_PROPERTIES = new Set( [ 'color', 'backgroundColor', 'outlineColor', 'fill', 'stroke', 'borderColor', 'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor' ] );
const BROWSER_ONLY_COLOR = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;

/** Motion's easing names on WAAPI (motion-dom waapi/easing/supported). */
const WAAPI_EASINGS = {
	linear: 'linear',
	ease: 'ease',
	easeIn: 'ease-in',
	easeOut: 'ease-out',
	easeInOut: 'ease-in-out',
	circIn: 'cubic-bezier(0, 0.65, 0.55, 1)',
	circOut: 'cubic-bezier(0.55, 0, 1, 0.45)',
	backIn: 'cubic-bezier(0.31, 0.01, 0.66, -0.59)',
	backOut: 'cubic-bezier(0.33, 1.53, 0.69, 0.99)',
};

const UNITLESS = new Set( [ 'opacity', 'zIndex', 'fontWeight', 'lineHeight', 'flex', 'flexGrow', 'flexShrink', 'order', 'zoom', 'scale' ] );
const ATTRIBUTES = new Set( [ 'd' ] );

const px = ( v ) => ( 'number' === typeof v ? `${ v }px` : v );

/**
 * One value as CSS.
 *
 * @param {string} key Value key.
 * @param {*}      v   Value.
 * @return {string} CSS value.
 */
function toCss( key, v ) {
	if ( 'number' !== typeof v ) {
		return v;
	}
	if ( 'rotate' === key ) {
		return `${ v }deg`;
	}
	return UNITLESS.has( key ) ? String( v ) : `${ v }px`;
}

const translateCss = ( x, y ) => `${ px( undefined === x ? 0 : x ) } ${ px( undefined === y ? 0 : y ) }`;
const propertyOf = ( key ) => TRANSFORM_PROPERTY[ key ] || key;

/* ── Drawn on the page, not on the GPU ──────────────────────────────────── */

/*
 * The browser runs a WAAPI animation of opacity or a transform on the GPU:
 * the element is drawn once into a layer of its own and moved there. Text in
 * such a layer loses subpixel anti-aliasing, so it looks soft, for as long as
 * the animation lasts (forever, for a loop, even while it holds still), and
 * what is drawn after it can be pulled into layers too. Motion ran these
 * values in JS, so the page redrew them crisply each frame. The stand-in
 * does the same with WAAPI: it animates a registered custom property, which
 * the browser animates on the page, and the real property reads it.
 */
const VAR_PREFIX = '--uplifters-site-builder-blocks-motion-';
const PAINTED = {
	opacity: { syntax: '<number>', initial: '1' },
	scale: { syntax: '<number>', initial: '1' },
	rotate: { syntax: '<angle>', initial: '0deg' },
	x: { syntax: '<length-percentage>', initial: '0px' },
	y: { syntax: '<length-percentage>', initial: '0px' },
	transform: { syntax: '<transform-list>', initial: 'translate(0px)' },
	layout: { syntax: '<transform-list>', initial: 'translate(0px)' },
};

/** Each painted property, as the real property reads it. */
const PAINTED_STYLE = {
	opacity: `var(${ VAR_PREFIX }opacity)`,
	scale: `var(${ VAR_PREFIX }scale)`,
	rotate: `var(${ VAR_PREFIX }rotate)`,
	translate: `var(${ VAR_PREFIX }x) var(${ VAR_PREFIX }y)`,
	transform: `var(${ VAR_PREFIX }transform)`,
};

/** Browsers without registered custom properties keep the plain route. */
const PAINT_ON_PAGE = 'undefined' !== typeof window && !! window.CSS && 'function' === typeof window.CSS.registerProperty;

const registeredIn = new WeakSet();

/**
 * Register the custom properties in an element's document (the inserter
 * preview's iframe has its own), once.
 *
 * @param {Element} el Element.
 */
function registerPainted( el ) {
	const win = el.ownerDocument.defaultView;
	if ( ! PAINT_ON_PAGE || registeredIn.has( win ) || ! win.CSS || ! win.CSS.registerProperty ) {
		return;
	}
	registeredIn.add( win );
	Object.keys( PAINTED ).forEach( ( name ) => {
		try {
			win.CSS.registerProperty( { name: VAR_PREFIX + name, syntax: PAINTED[ name ].syntax, inherits: false, initialValue: PAINTED[ name ].initial } );
		} catch {
			// Registered already.
		}
	} );
}

/**
 * A property's value as it goes on the element: through its custom
 * properties when it is painted on the page, else as it is.
 *
 * @param {string} property CSS property (camelCase).
 * @param {string} value    CSS value.
 * @return {Object} Property => value.
 */
function cssEntries( property, value ) {
	if ( ! PAINT_ON_PAGE || ! PAINTED_STYLE[ property ] ) {
		return { [ property ]: value };
	}
	if ( 'translate' === property ) {
		const [ x = '0px', y = '0px' ] = 'none' === value ? [] : splitTopLevel( value );
		return { [ `${ VAR_PREFIX }x` ]: x, [ `${ VAR_PREFIX }y` ]: y };
	}
	if ( 'transform' === property && 'none' === value ) {
		return { [ `${ VAR_PREFIX }transform` ]: PAINTED.transform.initial };
	}
	return { [ VAR_PREFIX + property ]: value };
}

/**
 * Set a property's value on the element directly, as a commit does, the
 * painted way when it is painted.
 *
 * @param {Element} el       Element.
 * @param {string}  property CSS property (camelCase).
 * @param {string}  value    CSS value.
 */
function setCss( el, property, value ) {
	if ( ! PAINT_ON_PAGE || ! PAINTED_STYLE[ property ] ) {
		el.style[ property ] = value;
		return;
	}
	registerPainted( el );
	el.style.setProperty( property, PAINTED_STYLE[ property ] );
	const entries = cssEntries( property, value );
	Object.keys( entries ).forEach( ( name ) => el.style.setProperty( name, entries[ name ] ) );
}
const lastOf = ( v ) => ( Array.isArray( v ) ? v[ v.length - 1 ] : v );

/**
 * The inline style for an element's current values.
 *
 * @param {Object} latest Current values by key.
 * @return {Object} Style.
 */
function styleOf( latest ) {
	const style = {};
	Object.keys( latest ).forEach( ( key ) => {
		if ( ATTRIBUTES.has( key ) ) {
			return;
		}
		const property = propertyOf( key );
		const value = 'translate' === property ? translateCss( latest.x, latest.y ) : toCss( key, latest[ key ] );
		// A painted property always reads its custom properties, so React
		// never writes over it while an animation drives them.
		if ( PAINT_ON_PAGE && PAINTED_STYLE[ property ] ) {
			style[ property ] = PAINTED_STYLE[ property ];
		}
		Object.assign( style, cssEntries( property, value ) );
	} );
	return style;
}

/**
 * A value as the page has it now: mid-animation if one is running, else
 * the last value set, else what the browser computes (Motion reads the
 * same).
 *
 * @param {Element} el    Element.
 * @param {Object}  state Element state.
 * @param {string}  key   Value key.
 * @return {*} Value.
 */
function readValue( el, state, key ) {
	const running = state.animations.has( propertyOf( key ) );
	if ( ! running && undefined !== state.latest[ key ] ) {
		return state.latest[ key ];
	}
	if ( ATTRIBUTES.has( key ) ) {
		return el.getAttribute( key );
	}
	const computed = el.ownerDocument.defaultView.getComputedStyle( el );
	if ( 'x' === key || 'y' === key ) {
		const parts = splitTopLevel( computed.translate || 'none' );
		if ( 'none' === parts[ 0 ] ) {
			return 0;
		}
		return 'x' === key ? parts[ 0 ] : parts[ 1 ] || '0px';
	}
	if ( 'scale' === key ) {
		return computed.scale && 'none' !== computed.scale ? parseFloat( computed.scale ) : 1;
	}
	if ( 'rotate' === key ) {
		return computed.rotate && 'none' !== computed.rotate ? computed.rotate : 0;
	}
	const value = computed[ key ];
	return 'string' === typeof value && value ? value.trim() : 0;
}

/**
 * A value split at its top-level spaces, so calc() stays whole.
 *
 * @param {string} value CSS value.
 * @return {Array} Parts.
 */
function splitTopLevel( value ) {
	const parts = [ '' ];
	let depth = 0;
	for ( const c of value ) {
		depth += ( '(' === c ) - ( ')' === c );
		if ( ' ' === c && ! depth ) {
			parts.push( '' );
		} else {
			parts[ parts.length - 1 ] += c;
		}
	}
	return parts.filter( Boolean );
}

/**
 * The size an element would have at width or height 'auto'.
 *
 * @param {Element} el  Element.
 * @param {string}  key 'width' or 'height'.
 * @return {string} Size in px.
 */
function measureAuto( el, key ) {
	const before = el.style[ key ];
	el.style[ key ] = 'auto';
	const computed = el.ownerDocument.defaultView.getComputedStyle( el );
	const box = el.getBoundingClientRect();
	const size = 'height' === key
		? box.height - parseFloat( computed.paddingTop ) - parseFloat( computed.paddingBottom )
		: box.width - parseFloat( computed.paddingLeft ) - parseFloat( computed.paddingRight );
	el.style[ key ] = before;
	return `${ size }px`;
}

/* ── Transitions ────────────────────────────────────────────────────────── */

const ORCHESTRATION = new Set( [ 'when', 'delay', 'delayChildren', 'staggerChildren', 'staggerDirection', 'repeat', 'repeatType', 'repeatDelay', 'from', 'elapsed' ] );
const SUPPORTED_TRANSITION = new Set( [ 'duration', 'delay', 'ease', 'times', 'repeat', 'repeatType', 'repeatDelay', 'type', 'stiffness', 'damping', 'mass', 'velocity', 'restSpeed', 'restDelta' ] );

/**
 * Motion's default transition for a value whose transition sets none of
 * its own (motion-dom animation/utils/default-transitions).
 *
 * @param {string} key       Value key.
 * @param {Array}  keyframes Keyframes.
 * @return {Object} Transition.
 */
function defaultTransition( key, keyframes ) {
	if ( keyframes.length > 2 ) {
		return { type: 'keyframes', duration: 0.8 };
	}
	if ( TRANSFORM_KEYS.has( key ) ) {
		return key.startsWith( 'scale' )
			? { type: 'spring', stiffness: 550, damping: 0 === keyframes[ 1 ] ? 2 * Math.sqrt( 550 ) : 30, restSpeed: 10 }
			: { type: 'spring', stiffness: 500, damping: 25, restSpeed: 10 };
	}
	return { type: 'keyframes', ease: [ 0.25, 0.1, 0.35, 1 ], duration: 0.3 };
}

/**
 * The transition one value animates with: its own entry, `default`, or
 * the whole transition, filled in with Motion's defaults.
 *
 * @param {Object} transition Transition prop.
 * @param {string} key        Value key.
 * @param {Array}  keyframes  Keyframes.
 * @return {Object} Transition.
 */
function valueTransition( transition = {}, key, keyframes ) {
	const own = transition[ key ] || transition.default || transition;
	const resolved = { ...own };
	if ( ! Object.keys( resolved ).some( ( k ) => ! ORCHESTRATION.has( k ) ) ) {
		Object.assign( resolved, defaultTransition( key, keyframes ) );
	}
	if ( DEV ) {
		Object.keys( resolved ).forEach( ( k ) => {
			if ( ! SUPPORTED_TRANSITION.has( k ) && ! ( 'object' === typeof resolved[ k ] && ! Array.isArray( resolved[ k ] ) ) ) {
				warn( `Transition option "${ k }" is not supported.` );
			}
		} );
		if ( resolved.type && ! [ 'spring', 'tween', 'keyframes' ].includes( resolved.type ) ) {
			warn( `Transition type "${ resolved.type }" is not supported.` );
		}
		if ( 'spring' === resolved.type && ( undefined !== own.duration || undefined !== own.bounce || undefined !== own.visualDuration ) ) {
			warn( 'A spring set by duration, bounce or visualDuration is not supported; set stiffness, damping and mass.' );
		}
		if ( 'mirror' === resolved.repeatType ) {
			warn( 'repeatType "mirror" is not supported; it plays as "reverse".' );
		}
	}
	return resolved;
}

/**
 * Timing for one value: durations in milliseconds, the per-segment
 * easings, and the keyframe offsets.
 *
 * @param {Object}  t         Transition, from valueTransition().
 * @param {Array}   keyframes Keyframes.
 * @param {boolean} scaled    For a spring: run it from 0 to 100.
 * @return {Object} Timing.
 */
function timing( t, keyframes, scaled ) {
	const segments = keyframes.length - 1;
	let duration = 1000 * ( undefined === t.duration ? 0.3 : t.duration );
	let easings;
	if ( 'spring' === t.type ) {
		if ( DEV && keyframes.length > 2 ) {
			warn( 'A spring through more than two keyframes is not supported.' );
		}
		const spring = springEasing( [ keyframes[ 0 ], keyframes[ keyframes.length - 1 ] ], t, scaled );
		duration = spring.duration;
		easings = Array.from( { length: segments }, () => spring.easing );
	} else {
		// Motion's components start every value from ease 'easeOut'
		// (animateMotionValue()), on either path.
		const ease = undefined === t.ease ? 'easeOut' : t.ease;
		const isList = Array.isArray( ease ) && 'number' !== typeof ease[ 0 ];
		easings = Array.from( { length: segments }, ( _, i ) => resolveEasing( isList ? ease[ i ] || 'linear' : ease ) );
	}
	const times = t.times && t.times.length === keyframes.length
		? t.times
		: keyframes.map( ( _, i ) => ( segments ? i / segments : 0 ) );
	return {
		duration,
		delay: 1000 * ( t.delay || 0 ),
		repeat: t.repeat || 0,
		repeatType: t.repeatType || 'loop',
		repeatDelay: 1000 * ( t.repeatDelay || 0 ),
		easings,
		times,
	};
}

/**
 * Where in its own run a value is, at a time since it started (after the
 * delay): Motion's repeat logic from JSAnimation.tick().
 *
 * @param {Object} tm Timing.
 * @param {number} ms Milliseconds since the delay ended.
 * @return {number} Milliseconds into the keyframes.
 */
function elapsedAt( tm, ms ) {
	if ( ! tm.repeat ) {
		return ms;
	}
	const resolved = tm.duration + tm.repeatDelay;
	const total = tm.repeat === Infinity ? Infinity : ( resolved * ( tm.repeat + 1 ) ) - tm.repeatDelay;
	const progress = Math.min( ms, total ) / resolved;
	let iteration = Math.floor( progress );
	let iterationProgress = progress % 1;
	if ( ! iterationProgress && progress >= 1 ) {
		iterationProgress = 1;
	}
	if ( 1 === iterationProgress ) {
		iteration--;
	}
	if ( iteration % 2 && 'loop' !== tm.repeatType ) {
		iterationProgress = 1 - iterationProgress;
		if ( tm.repeatDelay ) {
			iterationProgress -= tm.repeatDelay / resolved;
		}
	}
	return clamp( 0, 1, iterationProgress ) * resolved;
}

/**
 * The value at a time into the keyframes (Motion's keyframes generator and
 * interpolate()).
 *
 * @param {Array}  keyframes Keyframes.
 * @param {Object} tm        Timing.
 * @return {Function} Milliseconds => value.
 */
function interpolator( keyframes, tm ) {
	const mixers = keyframes.slice( 1 ).map( ( v, i ) => mixer( keyframes[ i ], v ) );
	const at = tm.times.map( ( t ) => t * tm.duration );
	return ( ms ) => {
		if ( 1 === keyframes.length || ! tm.duration ) {
			return keyframes[ keyframes.length - 1 ];
		}
		const t = clamp( at[ 0 ], at[ at.length - 1 ], ms );
		let i = 0;
		for ( ; i < at.length - 2; i++ ) {
			if ( t < at[ i + 1 ] ) {
				break;
			}
		}
		const span = at[ i + 1 ] - at[ i ];
		const p = span ? ( t - at[ i ] ) / span : 1;
		return mixers[ i ]( tm.easings[ i ].fn( p ) );
	};
}

/* ── Playing ────────────────────────────────────────────────────────────── */

/**
 * The length of one WAAPI iteration and how many there are, so the delay
 * between repeats and the reversed half of a 'reverse' loop live inside
 * the keyframes.
 *
 * @param {Object} tm Timing.
 * @return {Object} { cycle, iterations, endDelay }.
 */
function cycleOf( tm ) {
	const resolved = tm.duration + tm.repeatDelay;
	if ( ! tm.repeat ) {
		return { cycle: tm.duration, iterations: 1, endDelay: 0 };
	}
	if ( tm.repeat === Infinity ) {
		return { cycle: 'loop' === tm.repeatType ? resolved : 2 * resolved, iterations: Infinity, endDelay: 0 };
	}
	return { cycle: ( resolved * ( tm.repeat + 1 ) ) - tm.repeatDelay, iterations: 1, endDelay: 0 };
}

/**
 * WAAPI keyframes that play the keyframes through, with the browser doing
 * the in-between: each keyframe carries the easing of the segment after
 * it, as Motion eases each segment.
 *
 * @param {Array}  values CSS values.
 * @param {Object} tm     Timing.
 * @return {Array|null} Keyframes, or null when the run needs sampling.
 */
function nativeFrames( values, tm ) {
	const { duration, repeatDelay } = tm;
	const { cycle } = cycleOf( tm );
	if ( ! cycle ) {
		return null;
	}
	const segment = ( i ) => duration * ( tm.times[ i + 1 ] - tm.times[ i ] );
	const forward = ( start ) => values.map( ( value, i ) => ( {
		value,
		offset: ( start + ( tm.times[ i ] * duration ) ) / cycle,
		easing: i < values.length - 1 ? cssEasing( tm.easings[ i ], segment( i ) ) : 'linear',
	} ) );

	if ( ! tm.repeat || 'loop' === tm.repeatType ) {
		if ( tm.repeat && tm.repeat !== Infinity ) {
			return null;
		}
		const frames = forward( 0 );
		if ( repeatDelay && tm.repeat ) {
			frames.push( { value: values[ values.length - 1 ], offset: 1, easing: 'linear' } );
		}
		return frames;
	}
	if ( tm.repeat !== Infinity ) {
		return null;
	}

	// 'reverse', forever: forward, hold, backward, hold.
	const half = duration + repeatDelay;
	const frames = forward( 0 );
	for ( let i = values.length - 1; i >= 0; i-- ) {
		frames.push( {
			value: values[ i ],
			offset: ( half + ( ( 1 - tm.times[ i ] ) * duration ) ) / cycle,
			easing: i > 0 ? cssEasing( reversedEasing( tm.easings[ i - 1 ] ), segment( i - 1 ) ) : 'linear',
		} );
	}
	frames.push( { value: values[ 0 ], offset: 1, easing: 'linear' } );
	return frames;
}

/**
 * WAAPI keyframes sampled from Motion's own interpolation, for values the
 * browser would mix differently (colors) and runs the native frames cannot
 * express.
 *
 * Motion can mix its way to CSS the browser rejects (a shadow mixed into
 * the shape of a keyframe without units, say). It writes it anyway and the
 * browser keeps the last value it accepted, so a sample that is not valid
 * CSS repeats the last one that was.
 *
 * @param {Element}  el       Element.
 * @param {string}   property CSS property.
 * @param {Function} valueAt  Milliseconds into the keyframes => CSS value.
 * @param {Object}   tm       Timing.
 * @return {Array} Keyframes.
 */
function sampledFrames( el, property, valueAt, tm ) {
	const { cycle } = cycleOf( tm );
	const count = Math.max( 2, Math.ceil( cycle / Math.min( 1000 / 60, Math.max( tm.duration, 1 ) / 24 ) ) + 1 );
	const css = el.ownerDocument.defaultView.CSS;
	const name = property.replace( /[A-Z]/g, ( c ) => `-${ c.toLowerCase() }` );
	const valid = ( v ) => ! css || css.supports( name, v );
	const frames = Array.from( { length: count }, ( _, i ) => {
		const ms = ( cycle * i ) / ( count - 1 );
		return { value: valueAt( elapsedAt( tm, ms ) ), offset: i / ( count - 1 ) };
	} );
	// Until a valid value comes, the element keeps the one it shows now.
	let last = valid( frames[ 0 ].value ) ? frames[ 0 ].value : el.ownerDocument.defaultView.getComputedStyle( el ).getPropertyValue( name );
	frames.forEach( ( frame ) => {
		if ( valid( frame.value ) ) {
			last = frame.value;
		} else {
			frame.value = last;
		}
	} );
	return frames;
}

let heldTime = null;

/**
 * The time now, held until the current task's microtasks run, as Motion's
 * time.now() is: everything started in one go (a layout effect and the
 * passive effects React runs straight after it) shares one start time,
 * however long starting it all takes. It is performance.now(), on the
 * same clock as the document timeline but current between frames too
 * (the timeline's own time stands still while the page is idle).
 *
 * @param {Window} win Window.
 * @return {number} Time, in ms.
 */
function now( win ) {
	if ( ! heldTime || heldTime.win !== win ) {
		heldTime = { win, time: win.performance.now() };
		win.queueMicrotask( () => ( heldTime = null ) );
	}
	return heldTime.time;
}

/**
 * Start a WAAPI animation now, rather than whenever the browser gets round
 * to it: Motion starts its own from the moment they are made, so values
 * started together stay together.
 *
 * @param {Animation} animation Animation.
 * @param {Element}   el        Its element.
 * @return {Animation} The animation.
 */
function startNow( animation, el ) {
	if ( el.ownerDocument.timeline ) {
		animation.startTime = now( el.ownerDocument.defaultView );
	}
	return animation;
}

/**
 * Run WAAPI keyframes for one CSS property.
 *
 * @param {Element} el       Element.
 * @param {string}  property CSS property.
 * @param {Array}   frames   { value, offset, easing }.
 * @param {Object}  tm       Timing.
 * @return {Animation} Animation.
 */
function play( el, property, frames, tm ) {
	const { cycle, iterations, endDelay } = cycleOf( tm );
	setCss( el, property, frames[ 0 ].value );
	return startNow( el.animate(
		frames.map( ( { value, offset, easing } ) => ( { ...cssEntries( property, value ), offset, easing: easing || 'linear' } ) ),
		{ duration: Math.max( cycle, 0 ), delay: tm.delay, endDelay, iterations, fill: 'both', easing: 'linear' }
	), el );
}

/**
 * Whether Motion would run a value on WAAPI rather than in JS (its
 * supportsBrowserAnimation()). It matters: on WAAPI the browser mixes the
 * values, one `ease` covers the whole run rather than each segment, the
 * default ease is easeOut, and 'reverse' alternates whole runs.
 *
 * Motion tests the element against this window's HTMLElement and
 * SVGElement, so an element of another document fails: the inserter shows
 * previews in an iframe, where Motion runs every value in JS.
 *
 * @param {Element} el        Element.
 * @param {string}  key       Value key.
 * @param {Array}   keyframes Keyframes.
 * @param {Object}  t         Transition, from valueTransition().
 * @return {boolean} Whether Motion uses WAAPI.
 */
function motionUsesWaapi( el, key, keyframes, t ) {
	if ( ! ( el instanceof window.HTMLElement || el instanceof window.SVGElement ) ) {
		return false;
	}
	const kind = ACCELERATED.has( key ) || ( COLOR_PROPERTIES.has( key ) && keyframes.some( ( v ) => 'string' === typeof v && BROWSER_ONLY_COLOR.test( v ) ) );
	return kind && ! t.repeatDelay && 'mirror' !== t.repeatType && 0 !== t.damping && 'inertia' !== t.type;
}

/**
 * One easing as Motion passes it to WAAPI (its mapEasingToNativeEasing()).
 *
 * @param {*}      ease     Easing definition.
 * @param {number} duration Milliseconds, for a linear() curve.
 * @return {string|undefined} CSS easing.
 */
function waapiEasing( ease, duration ) {
	if ( 'string' === typeof ease && [ 'anticipate', 'backInOut', 'circInOut' ].includes( ease ) ) {
		return linearEasing( NAMED_EASINGS[ ease ]().fn, duration );
	}
	if ( 'function' === typeof ease ) {
		return linearEasing( ease, duration );
	}
	if ( Array.isArray( ease ) && 'number' === typeof ease[ 0 ] ) {
		return `cubic-bezier(${ ease.join( ', ' ) })`;
	}
	return WAAPI_EASINGS[ ease ];
}

/**
 * Run a value the way Motion runs it on WAAPI (startWaapiAnimation()).
 *
 * @param {Element} el        Element.
 * @param {string}  property  CSS property.
 * @param {Array}   values    CSS values.
 * @param {Object}  t         Transition, from valueTransition().
 * @param {Array}   keyframes Keyframes, for a spring.
 * @return {Object} { animation, tm }.
 */
function playAsMotionWaapi( el, property, values, t, keyframes ) {
	let duration = 1000 * ( undefined === t.duration ? 0.3 : t.duration );
	let ease = undefined === t.ease ? 'easeOut' : t.ease;
	if ( 'spring' === t.type ) {
		const spring = springEasing( [ keyframes[ 0 ], keyframes[ keyframes.length - 1 ] ], t, true );
		duration = spring.duration;
		ease = spring.easing.fn;
	}
	const list = Array.isArray( ease ) && 'number' !== typeof ease[ 0 ];
	const easing = list ? ease.map( ( e ) => waapiEasing( e, duration ) || 'ease-out' ) : waapiEasing( ease, duration );
	setCss( el, property, values[ 0 ] );
	const frames = values.map( ( value, i ) => {
		const frame = cssEntries( property, value );
		if ( t.times && t.times.length === values.length ) {
			frame.offset = t.times[ i ];
		}
		if ( list ) {
			frame.easing = easing[ i ] || 'linear';
		}
		return frame;
	} );
	const repeat = t.repeat || 0;
	const animation = startNow( el.animate( frames, {
		delay: 1000 * ( t.delay || 0 ),
		duration,
		easing: ! list && easing ? easing : 'linear',
		fill: 'both',
		iterations: repeat + 1,
		direction: 'reverse' === t.repeatType ? 'alternate' : 'normal',
	} ), el );
	return { animation, tm: { repeat, repeatType: t.repeatType || 'loop' } };
}

/**
 * Play an SVG attribute (path data) on requestAnimationFrame, with the
 * same timing and Motion's mixing.
 *
 * @param {Element}  el      Element.
 * @param {string}   name    Attribute.
 * @param {Function} valueAt Milliseconds into the keyframes => value.
 * @param {Object}   tm      Timing.
 * @return {Object} An Animation-like handle: { finished, cancel() }.
 */
function playAttribute( el, name, valueAt, tm ) {
	const win = el.ownerDocument.defaultView;
	const { cycle, iterations } = cycleOf( tm );
	const total = iterations === Infinity ? Infinity : cycle;
	let frame = 0;
	let resolve;
	const finished = new Promise( ( r ) => ( resolve = r ) );
	const start = now( win ) + tm.delay;
	const tick = ( time ) => {
		const ms = time - start;
		el.setAttribute( name, valueAt( elapsedAt( tm, Math.min( Math.max( ms, 0 ), total ) ) ) );
		if ( ms < total ) {
			frame = win.requestAnimationFrame( tick );
		} else {
			resolve();
		}
	};
	tick( now( win ) );
	return { finished, cancel: () => win.cancelAnimationFrame( frame ), attribute: true };
}

/**
 * The value a run ends on (Motion's getFinalKeyframe()).
 *
 * @param {Array}  keyframes Keyframes, as given.
 * @param {Object} tm        Timing.
 * @return {*} Value.
 */
function finalKeyframe( keyframes, tm ) {
	const useFirst = tm.repeat && 'loop' !== tm.repeatType && 1 === tm.repeat % 2;
	return keyframes[ useFirst ? 0 : keyframes.length - 1 ];
}

/**
 * The keyframes one value animates through, from where it is now: a
 * leading null (or a single target) starts from the current value,
 * 'auto' sizes are measured, and "none" next to a complex value becomes
 * its transparent, zeroed shape.
 *
 * @param {Element} el    Element.
 * @param {Object}  state Element state.
 * @param {string}  key   Value key.
 * @param {*}       value Target or keyframes.
 * @return {Object} { keyframes, given }: what plays, and what was asked
 *                  for ('auto' kept), to end on.
 */
function keyframesFor( el, state, key, value ) {
	const asked = Array.isArray( value ) ? [ ...value ] : [ null, value ];
	const keyframes = asked.map( ( v, i ) => ( null === v && 0 === i ? readValue( el, state, key ) : v ) );
	const given = [ ...keyframes ];
	keyframes.forEach( ( v, i ) => {
		if ( 'auto' === v && ( 'width' === key || 'height' === key ) ) {
			keyframes[ i ] = measureAuto( el, key );
		}
	} );
	const template = keyframes.find( ( v ) => 'string' === typeof v && ! [ 'auto', 'none', '0' ].includes( v ) && ( HAS_FLOAT.test( v ) || HAS_COLOR.test( v ) ) );
	if ( template ) {
		keyframes.forEach( ( v, i ) => {
			if ( 'none' === v ) {
				keyframes[ i ] = animatableNone( template );
			}
		} );
	}
	return { keyframes, given };
}

/**
 * Animate an element's values towards targets, from where they are now,
 * each on the path Motion would take: its WAAPI path for the values it
 * runs there, its JS path for the rest.
 *
 * @param {Element} el         Element.
 * @param {Object}  state      Element state.
 * @param {Object}  targets    Key => target or keyframes.
 * @param {Object}  transition Transition prop.
 * @return {Array} Promises for the runs that end.
 */
function animateValues( el, state, targets, transition ) {
	const pending = [];
	const handled = new Set();

	Object.keys( targets ).forEach( ( key ) => {
		if ( handled.has( key ) ) {
			return;
		}
		const property = propertyOf( key );
		const isTranslate = 'translate' === property;
		const group = isTranslate ? [ 'x', 'y' ].filter( ( k ) => k in targets ) : [ key ];
		group.forEach( ( k ) => handled.add( k ) );

		const runs = group.map( ( k ) => ( { key: k, ...keyframesFor( el, state, k, targets[ k ] ) } ) );
		const lead = runs[ 0 ];
		const previous = state.animations.get( property );

		const commit = ( tm ) => {
			runs.forEach( ( run ) => {
				state.latest[ run.key ] = tm ? finalKeyframe( run.given, tm ) : lastOf( run.given );
			} );
			if ( ATTRIBUTES.has( key ) ) {
				el.setAttribute( key, state.latest[ key ] );
			} else {
				setCss( el, property, isTranslate ? translateCss( state.latest.x, state.latest.y ) : toCss( key, state.latest[ key ] ) );
			}
		};

		// Nothing that can move: set the value, as Motion does.
		const changes = runs.some( ( run ) => 1 === run.keyframes.length || run.keyframes.some( ( v ) => v !== run.keyframes[ 0 ] ) );
		const animatable = runs.every( ( run ) => isAnimatable( run.keyframes[ 0 ], run.key ) && isAnimatable( run.keyframes[ run.keyframes.length - 1 ], run.key ) );
		if ( ! changes || ! animatable ) {
			if ( previous ) {
				previous.cancel();
				state.animations.delete( property );
			}
			commit( null );
			return;
		}

		if ( DEV && isTranslate && 2 === runs.length && runs[ 0 ].keyframes.length !== runs[ 1 ].keyframes.length ) {
			warn( 'x and y with different numbers of keyframes are not supported.' );
		}

		const tr = valueTransition( transition, lead.key, lead.keyframes );
		// A spring sets off at the speed the value is already moving, as
		// Motion's does (its motion value's velocity).
		if ( 'spring' === tr.type && undefined === tr.velocity && previous && previous.speedOf ) {
			tr.velocity = previous.speedOf( lead.key );
		}
		let animation;
		let tm;
		if ( ! ATTRIBUTES.has( key ) && ! isTranslate && motionUsesWaapi( el, key, lead.keyframes, tr ) ) {
			( { animation, tm } = playAsMotionWaapi( el, property, lead.keyframes.map( ( v ) => toCss( key, v ) ), tr, lead.keyframes ) );
		} else {
			// Motion's JS path: a spring between plain numbers runs on the
			// real values, anything else from 0 to 100.
			const numeric = 'number' === typeof lead.keyframes[ 0 ] && 'number' === typeof lead.keyframes[ lead.keyframes.length - 1 ];
			tm = timing( tr, lead.keyframes, ! numeric );
			const at = runs.map( ( run ) => ( { key: run.key, value: interpolator( run.keyframes, tm ) } ) );

			if ( ATTRIBUTES.has( key ) ) {
				animation = playAttribute( el, key, at[ 0 ].value, tm );
			} else {
				const valueAt = isTranslate
					? ( ms ) => {
						const v = { x: state.latest.x, y: state.latest.y };
						at.forEach( ( run ) => ( v[ run.key ] = run.value( ms ) ) );
						return translateCss( v.x, v.y );
					}
					: ( ms ) => toCss( key, at[ 0 ].value( ms ) );
				const cssFrames = lead.keyframes.map( ( _, i ) => {
					if ( ! isTranslate ) {
						return toCss( key, lead.keyframes[ i ] );
					}
					const v = { x: state.latest.x, y: state.latest.y };
					runs.forEach( ( run ) => ( v[ run.key ] = run.keyframes[ Math.min( i, run.keyframes.length - 1 ) ] ) );
					return translateCss( v.x, v.y );
				} );
				// Motion mixes colors itself here; the browser would mix them
				// differently, so those are sampled from Motion's mix.
				const colored = runs.some( ( run ) => run.keyframes.some( ( v ) => 'string' === typeof v && HAS_COLOR.test( v ) ) );
				const native = ! colored && nativeFrames( cssFrames, tm );
				animation = play( el, property, native || sampledFrames( el, property, valueAt, tm ), tm );
			}

			// Motion tracks how fast a value it runs in JS is moving, per
			// second, from its last frame (getVelocity()).
			const win = el.ownerDocument.defaultView;
			const startedAt = now( win ) + tm.delay;
			const { cycle, iterations } = cycleOf( tm );
			const total = iterations === Infinity ? Infinity : cycle;
			animation.speedOf = ( k ) => {
				const run = at.find( ( r ) => r.key === k );
				const ms = now( win ) - startedAt;
				if ( ! run || ms <= 0 || ms > total ) {
					return 0;
				}
				const valueAt = ( t ) => parseFloat( run.value( elapsedAt( tm, Math.max( t, 0 ) ) ) );
				const speed = ( ( valueAt( ms ) - valueAt( ms - FRAME ) ) / FRAME ) * 1000;
				return Number.isFinite( speed ) ? speed : 0;
			};
		}

		if ( previous ) {
			previous.cancel();
		}
		state.animations.set( property, animation );

		if ( tm.repeat !== Infinity ) {
			pending.push( animation.finished.then(
				() => {
					if ( state.animations.get( property ) === animation ) {
						commit( tm );
						state.animations.delete( property );
						animation.cancel();
					}
				},
				() => {}
			) );
		}
	} );

	return pending;
}

/* ── Components ─────────────────────────────────────────────────────────── */

const PresenceContext = createContext( null );

/** Ids for motion elements, so a presence can tell its members apart. */
let motionIds = 0;

/** Last places of elements with a layoutId, as they unmount. */
const layoutPlaces = new Map();

/** Motion props this stand-in does not support. */
const UNSUPPORTED_PROP = /^(?:variants|custom|inherit|layout|layoutDependency|layoutScroll|layoutRoot|transformTemplate|viewport|drag|drag(?:Constraints|Elastic|Momentum|Transition|Propagation|Controls|Listener|SnapToOrigin|DirectionLock)|while[A-Z]\w*|on(?:AnimationStart|AnimationComplete|LayoutAnimationStart|LayoutAnimationComplete|Update|ViewportEnter|ViewportLeave|HoverStart|HoverEnd|Tap|TapStart|TapCancel|Pan|PanStart|PanEnd|DirectionLock|DragTransitionEnd))$/;

const shallowEqual = ( a, b ) => a === b || ( Array.isArray( a ) && Array.isArray( b ) && a.length === b.length && a.every( ( v, i ) => v === b[ i ] ) );

/**
 * A target (animate, exit) as key => value, with Motion's aliases applied
 * and unsupported keys dropped.
 *
 * @param {*}      target Target prop.
 * @param {string} prop   Prop name, for warnings.
 * @return {Object} { values, transition }.
 */
function readTarget( target, prop ) {
	if ( undefined === target || false === target ) {
		return { values: {}, transition: undefined };
	}
	if ( ! target || 'object' !== typeof target || Array.isArray( target ) ) {
		warn( `${ prop } given as a variant name or animation controls is not supported.` );
		return { values: {}, transition: undefined };
	}
	const { transition, transitionEnd, ...rest } = target;
	if ( undefined !== transitionEnd ) {
		warn( `transitionEnd in ${ prop } is not supported.` );
	}
	const values = {};
	Object.keys( rest ).forEach( ( key ) => {
		const k = ALIASES[ key ] || key;
		if ( UNSUPPORTED_KEYS.has( k ) ) {
			warn( `Animating "${ k }" is not supported.` );
			return;
		}
		if ( rest[ key ] && 'object' === typeof rest[ key ] && ! Array.isArray( rest[ key ] ) ) {
			warn( `A motion value for "${ k }" is not supported.` );
			return;
		}
		values[ k ] = rest[ key ];
	} );
	return { values, transition };
}

/**
 * The translate and scale of the layout move an element may be part way
 * through.
 *
 * @param {Element} el Element.
 * @return {DOMMatrixReadOnly} Matrix.
 */
function moveMatrixOf( el ) {
	const win = el.ownerDocument.defaultView;
	return new win.DOMMatrixReadOnly( win.getComputedStyle( el ).transform );
}

/**
 * An element's box as laid out: its box on screen, less the layout move it
 * may be part way through (a translate and scale from its top left corner).
 *
 * @param {Element} el    Element.
 * @param {Object}  state Its state.
 * @return {Object} { left, top, width, height }.
 */
function layoutBoxOf( el, state ) {
	const box = el.getBoundingClientRect();
	if ( ! state.layoutMove ) {
		return box;
	}
	const m = moveMatrixOf( el );
	return { left: box.left - m.e, top: box.top - m.f, width: box.width / m.a, height: box.height / m.d };
}

/**
 * Where an element laid out at `box` shows now, with the layout move it may
 * be part way through. Needs no layout, so it holds while React is
 * changing the page.
 *
 * @param {Element} el    Element.
 * @param {Object}  state Its state.
 * @param {Object}  box   Its box as laid out.
 * @return {Object} { left, top, width, height }.
 */
function shownBoxOf( el, state, box ) {
	if ( ! state.layoutMove ) {
		return box;
	}
	const m = moveMatrixOf( el );
	return { left: box.left + m.e, top: box.top + m.f, width: box.width * m.a, height: box.height * m.d };
}

const sameBox = ( a, b ) => [ 'left', 'top', 'width', 'height' ].every( ( side ) => Math.abs( a[ side ] - b[ side ] ) < 0.01 );

/**
 * Move an element from where it showed to where it is now laid out, as
 * Motion's layout animation does: translate and scale from the old box to
 * the new, from wherever a move already under way had got to.
 *
 * @param {Element} el         Element.
 * @param {Object}  state      Its state.
 * @param {Object}  from       Box it showed in.
 * @param {Object}  to         Box it is laid out in.
 * @param {Object}  transition Transition prop.
 */
function moveLayout( el, state, from, to, transition ) {
	if ( state.layoutMove ) {
		state.layoutMove.cancel();
		state.layoutMove = null;
	}
	if ( ! to.width || ! to.height ) {
		return;
	}
	const dx = from.left - to.left;
	const dy = from.top - to.top;
	const sx = from.width / to.width;
	const sy = from.height / to.height;
	if ( ! dx && ! dy && 1 === sx && 1 === sy ) {
		return;
	}
	const own = ( transition && transition.layout ) || transition || { duration: 0.45, ease: [ 0.4, 0, 0.1, 1 ] };
	const tm = timing( valueTransition( own, 'layout', [ 0, 1 ] ), [ 0, 1 ], true );
	const win = el.ownerDocument.defaultView;
	const radius = win.getComputedStyle( el ).borderTopLeftRadius;
	const r = parseFloat( radius ) || 0;
	// On the page, not the GPU (see PAINTED): the move runs through a custom
	// property, before any transform the element has of its own.
	const move = PAINT_ON_PAGE ? `${ VAR_PREFIX }layout` : 'transform';
	const frames = [
		{ [ move ]: `translate(${ dx }px, ${ dy }px) scale(${ sx }, ${ sy })`, transformOrigin: '0 0', easing: cssEasing( tm.easings[ 0 ], tm.duration ) },
		{ [ move ]: PAINT_ON_PAGE ? 'translate(0px, 0px) scale(1, 1)' : 'none', transformOrigin: '0 0' },
	];
	if ( PAINT_ON_PAGE ) {
		registerPainted( el );
		if ( undefined === state.ownTransform ) {
			state.ownTransform = el.style.transform;
		}
		const base = state.ownTransform && 'none' !== state.ownTransform ? ` ${ state.ownTransform }` : '';
		el.style.transform = `var(${ move })${ base }`;
	}
	if ( r && ( 1 !== sx || 1 !== sy ) ) {
		frames[ 0 ].borderRadius = `${ r / sx }px / ${ r / sy }px`;
		frames[ 1 ].borderRadius = radius;
	}
	// Motion holds the old place and starts the move on the next frame
	// (its frame.update step), clocked from that frame's time.
	const animation = el.animate( frames, { duration: tm.duration, delay: tm.delay, fill: 'both' } );
	animation.pause();
	win.requestAnimationFrame( ( time ) => {
		if ( 'paused' === animation.playState ) {
			animation.startTime = time;
		}
	} );
	state.layoutMove = animation;
	animation.finished.then( () => {
		if ( state.layoutMove === animation ) {
			state.layoutMove = null;
			animation.cancel();
			if ( undefined !== state.ownTransform ) {
				el.style.transform = state.ownTransform;
				state.ownTransform = undefined;
			}
		}
	}, () => {} );
}

/**
 * Create `motion.<tag>`.
 *
 * @param {string} tag Element name.
 * @return {Function} Component.
 */
function createMotionComponent( tag ) {
	const MotionComponent = forwardRef( function Motion( props, forwardedRef ) {
		const { initial, animate, exit, transition, layoutId, style, children, ...rest } = props;
		const presence = useContext( PresenceContext );
		const ref = useRef( null );
		const stateRef = useRef( null );

		Object.keys( rest ).forEach( ( key ) => {
			if ( UNSUPPORTED_PROP.test( key ) ) {
				warn( `The "${ key }" prop is not supported.` );
				delete rest[ key ];
			}
		} );

		if ( ! stateRef.current ) {
			const blocked = false === initial || ( presence && false === presence.initial );
			const start = blocked ? readTarget( animate, 'animate' ).values : readTarget( initial, 'initial' ).values;
			const latest = {};
			Object.keys( start ).forEach( ( key ) => {
				latest[ key ] = lastOf( start[ key ] );
			} );
			stateRef.current = { id: ++motionIds, latest, animations: new Map(), targets: null, blocked, exiting: false, exitRun: 0, exitKeys: [], layoutBox: null, layoutMove: null, before: null };
		}
		const state = stateRef.current;

		// As Motion does before each update, note where a layoutId element
		// shows and is laid out, to move it from there if the update moves it.
		if ( layoutId && state.layoutBox && ref.current ) {
			state.before = { shown: ref.current.getBoundingClientRect(), layout: layoutBoxOf( ref.current, state ) };
		}

		const setRef = useCallback( ( node ) => {
			ref.current = node;
			if ( 'function' === typeof forwardedRef ) {
				forwardedRef( node );
			} else if ( forwardedRef ) {
				forwardedRef.current = node;
			}
		}, [ forwardedRef ] );

		// Unmount: leave the layoutId's place for the next element, and stop.
		// The place is where it shows: as laid out after the last update,
		// while the layout was settled (mid-unmount, the page may be half
		// changed), plus any move under way.
		useLayoutEffect( () => () => {
			const el = ref.current;
			if ( layoutId && state.layoutBox && el ) {
				layoutPlaces.set( layoutId, { box: shownBoxOf( el, state, state.layoutBox ), time: now( el.ownerDocument.defaultView ) } );
			}
			state.animations.forEach( ( animation ) => animation.cancel() );
			state.animations.clear();
			if ( state.layoutMove ) {
				state.layoutMove.cancel();
				state.layoutMove = null;
			}
		}, [] ); // eslint-disable-line react-hooks/exhaustive-deps

		// Join the presence it is in, at any depth: its child is removed once
		// every member has finished its exit (Motion's exit feature).
		const register = presence && presence.register;
		useLayoutEffect( () => ( register ? register( state.id ) : undefined ), [ register ] ); // eslint-disable-line react-hooks/exhaustive-deps

		// Exits and layout moves start before the browser paints, as Motion's
		// do (its features update in a layout effect).
		useLayoutEffect( () => {
			const el = ref.current;
			if ( ! el ) {
				return;
			}

			if ( presence && ! presence.isPresent ) {
				if ( ! state.exiting ) {
					state.exiting = true;
					const run = ++state.exitRun;
					const target = readTarget( exit, 'exit' );
					state.exitKeys = Object.keys( target.values );
					const runs = animateValues( el, state, target.values, target.transition || transition );
					Promise.all( runs ).then( () => {
						if ( state.exiting && run === state.exitRun ) {
							presence.onExitComplete( state.id );
						}
					} );
				}
				return;
			}

			// Back before it had left: what the exit moved goes back to its
			// animate target, as in Motion.
			if ( state.exiting ) {
				state.exiting = false;
				const target = readTarget( animate, 'animate' );
				const back = {};
				state.exitKeys.forEach( ( key ) => {
					if ( key in target.values ) {
						back[ key ] = target.values[ key ];
					} else {
						warn( `Returning "${ key }" from an exit to a value that animate does not set is not supported.` );
					}
				} );
				animateValues( el, state, back, target.transition || transition );
			}

			if ( layoutId ) {
				const box = layoutBoxOf( el, state );
				if ( ! state.layoutBox ) {
					// Just mounted: move from where the last element with this
					// layoutId showed, if it left in this same update (not
					// long ago, as when the preview is closed and opened again).
					const last = layoutPlaces.get( layoutId );
					layoutPlaces.delete( layoutId );
					if ( last && now( el.ownerDocument.defaultView ) - last.time <= 100 ) {
						moveLayout( el, state, last.box, box, transition );
					}
				} else if ( state.before && ! sameBox( state.before.layout, box ) ) {
					moveLayout( el, state, state.before.shown, box, transition );
				}
				state.layoutBox = box;
				state.before = null;
			}
		} );

		// Everything else starts in a passive effect, as Motion's
		// animateChanges() does: after the commit, at times after a paint.
		useEffect( () => {
			const el = ref.current;
			if ( ! el || state.exiting ) {
				return;
			}

			const target = readTarget( animate, 'animate' );
			if ( ! state.targets ) {
				state.targets = {};
				if ( state.blocked ) {
					state.targets = target.values;
					return;
				}
			}
			const changed = {};
			Object.keys( target.values ).forEach( ( key ) => {
				if ( ! ( key in state.targets ) || ! shallowEqual( state.targets[ key ], target.values[ key ] ) ) {
					changed[ key ] = target.values[ key ];
				}
			} );
			state.targets = { ...state.targets, ...target.values };
			if ( Object.keys( changed ).length ) {
				animateValues( el, state, changed, target.transition || transition );
			}
		} );

		const attributes = {};
		ATTRIBUTES.forEach( ( name ) => {
			if ( undefined !== state.latest[ name ] ) {
				attributes[ name ] = state.latest[ name ];
			}
		} );

		return createElement(
			tag,
			{ ...rest, ...attributes, ref: setRef, style: { ...style, ...styleOf( state.latest ) } },
			children
		);
	} );
	MotionComponent.displayName = `motion.${ tag }`;
	return MotionComponent;
}

const components = new Map();

/**
 * `motion.div`, `motion.span`, `motion.path`… made on first use, as in
 * Motion.
 */
export const motion = new Proxy( {}, {
	get( _target, tag ) {
		if ( 'string' !== typeof tag ) {
			return undefined;
		}
		if ( 'create' === tag ) {
			return ( Inner ) => {
				warn( 'motion.create() is not supported.' );
				return Inner;
			};
		}
		if ( ! components.has( tag ) ) {
			components.set( tag, createMotionComponent( tag ) );
		}
		return components.get( tag );
	},
} );

/** The properties PopChild pins a leaving child with. */
const PINNED = [ 'position', 'width', 'height', 'top', 'left', 'right' ];

/**
 * For mode 'popLayout': once its child is leaving, takes it out of the
 * layout where it stands, so what replaces it lays out at once (Motion's
 * PopChild). Measured before the update changes anything.
 *
 * Motion pins the child with a style rule it adds to this document's head,
 * which cannot reach an element in another document: in the inserter's
 * preview iframe, a leaving child stays in the layout, so it does here too.
 */
class PopChild extends Component {
	constructor( props ) {
		super( props );
		this.element = null;
		this.size = null;
		this.saved = null;
		this.setElement = ( node ) => {
			this.element = node;
		};
	}

	getSnapshotBeforeUpdate( previous ) {
		const el = this.element;
		this.size = null;
		if ( el && previous.isPresent && ! this.props.isPresent && el.ownerDocument === document ) {
			const parent = el.offsetParent;
			const computed = el.ownerDocument.defaultView.getComputedStyle( el );
			const width = parseFloat( computed.width );
			const left = el.offsetLeft;
			this.size = {
				width,
				height: parseFloat( computed.height ),
				top: el.offsetTop,
				left,
				right: ( parent ? parent.offsetWidth || 0 : 0 ) - width - left,
				rtl: 'rtl' === computed.direction,
			};
		}
		return null;
	}

	componentDidUpdate( previous ) {
		const { element: el, size } = this;
		// Back before it had left: unpinned, as Motion removes its rule.
		if ( el && this.saved && this.props.isPresent && ! previous.isPresent ) {
			this.saved.forEach( ( [ property, value, priority ] ) => el.style.setProperty( property, value, priority ) );
			this.saved = null;
		}
		if ( this.props.isPresent || ! el || ! size || ! size.width || ! size.height ) {
			return;
		}
		this.saved = PINNED.map( ( property ) => [ property, el.style.getPropertyValue( property ), el.style.getPropertyPriority( property ) ] );
		el.style.setProperty( 'position', 'absolute', 'important' );
		el.style.setProperty( 'width', `${ size.width }px`, 'important' );
		el.style.setProperty( 'height', `${ size.height }px`, 'important' );
		el.style.setProperty( 'top', `${ size.top }px`, 'important' );
		el.style.setProperty( size.rtl ? 'right' : 'left', `${ size.rtl ? size.right : size.left }px`, 'important' );
	}

	render() {
		return cloneElement( this.props.children, { ref: this.setElement } );
	}
}

/**
 * One child of AnimatePresence (Motion's PresenceChild). Every motion
 * element inside it, at any depth, shares its presence: when it leaves, all
 * of them play their exit, and it is removed once the last has finished (at
 * once, if it holds none).
 *
 * @param {Object}   props
 * @param {*}        props.children       The child.
 * @param {boolean}  props.isPresent      Whether it is still in the children.
 * @param {boolean}  props.initial        false to skip entrances.
 * @param {Function} props.onExitComplete Called once it may be removed.
 * @param {boolean}  props.pop            Mode 'popLayout'.
 * @return {*} The child.
 */
function PresenceChild( { children, isPresent, initial, onExitComplete, pop } ) {
	const members = useRef( new Map() ).current;
	const done = useRef( onExitComplete );
	done.current = onExitComplete;

	// Leaving or coming back, everyone starts over, as in Motion.
	const wasPresent = useRef( isPresent );
	if ( wasPresent.current !== isPresent ) {
		wasPresent.current = isPresent;
		members.forEach( ( _, id ) => members.set( id, false ) );
	}

	const register = useCallback( ( id ) => {
		members.set( id, false );
		return () => members.delete( id );
	}, [ members ] );
	const memberDone = useCallback( ( id ) => {
		members.set( id, true );
		if ( [ ...members.values() ].every( Boolean ) && done.current ) {
			done.current();
		}
	}, [ members ] );
	const value = useMemo(
		() => ( { isPresent, initial, register, onExitComplete: memberDone } ),
		[ isPresent, initial, register, memberDone ]
	);

	useEffect( () => {
		if ( ! isPresent && ! members.size && done.current ) {
			done.current();
		}
	}, [ isPresent ] ); // eslint-disable-line react-hooks/exhaustive-deps

	return createElement(
		PresenceContext.Provider,
		{ value },
		pop ? createElement( PopChild, { isPresent }, children ) : children
	);
}

const childKey = ( child ) => child.key || '';
const onlyElements = ( children ) => {
	const out = [];
	Children.forEach( children, ( child ) => isValidElement( child ) && out.push( child ) );
	return out;
};

/**
 * Motion's AnimatePresence, for keyed children that come and go: a child
 * that leaves plays its `exit` before it is removed. mode 'wait' brings the
 * next child in once the last has left; 'popLayout' takes the leaving one
 * out of the layout so the next lays out at once; initial={ false } skips
 * the children's entrance on the first render.
 *
 * @param {Object}  props
 * @param {*}       props.children Children.
 * @param {string}  props.mode     'sync', 'wait' or 'popLayout'.
 * @param {boolean} props.initial  Whether children animate in on the first render.
 * @return {*} Children.
 */
export function AnimatePresence( { children, mode = 'sync', initial = true, ...rest } ) {
	Object.keys( rest ).forEach( ( key ) => warn( `AnimatePresence's "${ key }" prop is not supported.` ) );

	const present = useMemo( () => onlyElements( children ), [ children ] );
	const presentKeys = present.map( childKey );
	const isInitialRender = useRef( true );
	const exitComplete = useRef( new Map() ).current;
	const [ diffed, setDiffed ] = useState( present );
	const [ rendered, setRendered ] = useState( present );

	useLayoutEffect( () => {
		isInitialRender.current = false;
		rendered.forEach( ( child ) => {
			const key = childKey( child );
			if ( ! presentKeys.includes( key ) ) {
				if ( true !== exitComplete.get( key ) ) {
					exitComplete.set( key, false );
				}
			} else {
				exitComplete.delete( key );
			}
		} );
	}, [ rendered, presentKeys.join( '\u0000' ) ] ); // eslint-disable-line react-hooks/exhaustive-deps

	if ( present !== diffed ) {
		let next = [ ...present ];
		const exiting = [];
		let insertAt = 0;
		rendered.forEach( ( child ) => {
			const index = presentKeys.indexOf( childKey( child ) );
			if ( -1 === index ) {
				next.splice( insertAt++, 0, child );
				exiting.push( child );
			} else {
				insertAt = index + exiting.length + 1;
			}
		} );
		if ( exiting.every( ( child ) => exitComplete.get( childKey( child ) ) ) ) {
			next = present;
		} else if ( 'wait' === mode ) {
			next = exiting;
		}
		setRendered( onlyElements( next ) );
		setDiffed( present );
		return null;
	}

	return rendered.map( ( child ) => {
		const key = childKey( child );
		const isPresent = present === rendered || presentKeys.includes( key );
		const onExitComplete = () => {
			if ( ! exitComplete.has( key ) || true === exitComplete.get( key ) ) {
				return;
			}
			exitComplete.set( key, true );
			if ( [ ...exitComplete.values() ].every( Boolean ) ) {
				setDiffed( [] );
			}
		};
		return createElement(
			PresenceChild,
			{
				key,
				isPresent,
				initial: ! isInitialRender.current || initial ? undefined : false,
				onExitComplete: isPresent ? undefined : onExitComplete,
				pop: 'popLayout' === mode,
			},
			child
		);
	} );
}
