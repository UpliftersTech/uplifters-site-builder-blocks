import './editor.scss';
import LayoutFrame from '../../blocks-section-layout-frame/layout-frame';

/*
 * Header Layout: the frame of the Uplifters Site Header template part,
 * its first layer in the List View. See layout-frame.js.
 */
export default function Edit( props ) {
	return <LayoutFrame kind="header" { ...props } />;
}
