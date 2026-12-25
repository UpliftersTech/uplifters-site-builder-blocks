/**
 * A per-device setting's value for one device: its own or, where it has none,
 * the next larger screen's. BlockValues::device_value() is the same on the
 * site.
 *
 * @param {*}      values   Device => value; a single value holds on every device.
 * @param {string} device   desktop, tablet or mobile.
 * @param {*}      fallback For a setting no larger screen has either.
 * @return {*} The value.
 */
export function deviceValue( values, device, fallback = '' ) {
	const perDevice = values && 'object' === typeof values ? values : { desktop: values };
	const order = [ 'desktop', 'tablet', 'mobile' ];

	for ( let index = Math.max( 0, order.indexOf( device ) ); index >= 0; index-- ) {
		const value = perDevice[ order[ index ] ];

		if ( undefined !== value && null !== value && '' !== value ) {
			return value;
		}
	}

	return fallback;
}
