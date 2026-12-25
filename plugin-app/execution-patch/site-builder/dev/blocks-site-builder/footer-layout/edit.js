import './editor.scss';
import LayoutFrame from '../../blocks-section-layout-frame/layout-frame';

/*
 * Footer Layout: the frame of the Uplifters Site Footer template part,
 * its first layer in the List View. See layout-frame.js.
 */
export default function Edit( props ) {
	return <LayoutFrame kind="footer" { ...props } />;
}
