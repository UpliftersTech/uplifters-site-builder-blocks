const path = require('path');

/*
 * The blocks live under plugin-app/execution-patch (site-builder/dev/
 * blocks-site-builder and store-builder/dev/blocks-store-builder), not in
 * the src/ folder wp-scripts looks in by default. wp-scripts reads the source
 * path while its config loads, so it is set before the require below. Each
 * block keeps its path relative to this folder in build/, which is where
 * ModuleSiteBuilder::blocks_dir() and ModuleStoreBuilder::blocks_dir() look.
 * A --source-path given on the command line still wins.
 */
process.env.WP_SOURCE_PATH = process.env.WP_SOURCE_PATH || 'plugin-app/execution-patch';

const defaultConfig = require('@wordpress/scripts/config/webpack.config');
const DependencyExtractionWebpackPlugin = require('@wordpress/dependency-extraction-webpack-plugin');

/*
 * With --experimental-modules (package.json's build and start scripts),
 * wp-scripts returns two configs: one for classic scripts (editor scripts,
 * the dashboard) and one for script modules (block.json's viewScriptModule,
 * the Interactivity API's front-end code).
 */
const [ scriptConfig, moduleConfig ] = Array.isArray( defaultConfig )
	? defaultConfig
	: [ defaultConfig, null ];

const entriesOf = ( config ) =>
	typeof config.entry === 'function' ? config.entry() : config.entry || {};

/**
 * `wp-scripts build` prints compile errors but still exits 0, so a broken
 * build reads as a success in CI and in any `npm run build && ...` chain.
 * Setting process.exitCode from the done hook makes the exit code follow what
 * webpack actually reported.
 */
class FailOnErrorsPlugin {
	apply( compiler ) {
		compiler.hooks.done.tap( 'FailOnErrorsPlugin', ( stats ) => {
			if ( stats.hasErrors() ) {
				process.exitCode = 1;
			}
		} );
	}
}

/**
 * One stylesheet per module for the block editor: every block's
 * style-index.css, then every block's index.css. The editor loads the styles
 * of every block in its canvas and again in each pattern preview, so what are
 * hundreds of small files become one per module there (BlocksRegister). A page
 * of the site keeps loading only the files of its own blocks.
 */
class EditorStylesPlugin {
	apply( compiler ) {
		const { Compilation, sources } = compiler.webpack;

		compiler.hooks.thisCompilation.tap( 'EditorStylesPlugin', ( compilation ) => {
			compilation.hooks.processAssets.tap(
				// The last stage, once the right-to-left files are there too.
				{ name: 'EditorStylesPlugin', stage: Compilation.PROCESS_ASSETS_STAGE_REPORT },
				( assets ) => {
					const styles = {};

					for ( const part of [ 'style-index', 'index' ] ) {
						for ( const file of Object.keys( assets ).sort() ) {
							const [ , folder, name, rtl = '' ] =
								file.match( /^(.+\/dev)\/blocks-[^/]+\/[^/]+\/(style-index|index)(-rtl)?\.css$/ ) || [];

							if ( name === part ) {
								( styles[ `${ folder }/blocks-editor${ rtl }.css` ] ??= [] ).push( assets[ file ].source().toString() );
							}
						}
					}

					for ( const [ file, css ] of Object.entries( styles ) ) {
						compilation.emitAsset( file, new sources.RawSource( css.join( '\n' ) ) );
					}
				}
			);
		} );
	}
}

const scripts = {
	...scriptConfig,
	plugins: [ ...( scriptConfig.plugins || [] ), new EditorStylesPlugin(), new FailOnErrorsPlugin() ],
	entry: {
		...entriesOf( scriptConfig ),
		// Source stays in
		// plugin-app/dev-focal/sidebar-dashboard,
		// and output matches the PHP enqueue path:
		// build/sidebar-dashboard/dashboard-controller.js
		'sidebar-dashboard/dashboard-controller': path.resolve(
			process.cwd(),
			'plugin-app/dev-focal/sidebar-dashboard/dashboard-controller.js'
		),
		// The inserter previews are shared by every block. wp-scripts gives
		// each block its own webpack entry, and webpack cannot share a module
		// between entries, so importing the previews from a block's edit.js
		// would copy the whole preview set into every block bundle. Building
		// them once here and publishing the registry on a global keeps every
		// block bundle down to just its own code. The engine is editor-wide;
		// each product keeps its own blocks' previews in its own folder, and
		// the engine collects them (see inserter-preview.js).
		'blocks-inserter-preview/inserter-preview': path.resolve(
			process.cwd(),
			'plugin-app/dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-entry.js'
		),
		// The responsive-device store, shared the same way and for the same
		// reason: one store and one set of listeners for the whole editor,
		// instead of a private copy inside each block bundle.
		'responsive-device/responsive-device': path.resolve(
			process.cwd(),
			'plugin-app/dev-focal/editor-panel/editor-canvas/responsive-device/responsive-device-entry.js'
		),
		// The frame and the move / delete tab of every standalone block in the
		// editor canvas: one piece for all of them, mounted once.
		'blocks-frame-drag/blocks-frame-drag': path.resolve(
			process.cwd(),
			'plugin-app/dev-focal/editor-panel/editor-canvas/blocks-frame-drag/blocks-frame-drag-entry.js'
		),
		// The Uplifters editor tour in the post and Site Editor.
		'welcome-guide/welcome-guide': path.resolve(
			process.cwd(),
			'plugin-app/dev-focal/editor-panel/editor-canvas/welcome-guide/welcome-guide-entry.js'
		),
		// The Site Editor's notice about a template's own saved version and
		// whether the site shows it (TemplateCopies).
		'template-copy-notice/template-copy-notice': path.resolve(
			process.cwd(),
			'plugin-app/dev-focal/editor-panel/editor-canvas/template-copy-notice/template-copy-notice-entry.js'
		),
		// A real page in a template's Content block, in the Site Editor
		// (TemplatePage).
		'template-page/template-page': path.resolve(
			process.cwd(),
			'plugin-app/dev-focal/editor-panel/editor-canvas/template-page/template-page-entry.js'
		),
		// Adds a design from Templates → Sections' Add to… to the page or
		// template the editor opens with (TemplatesSections).
		'section-add/section-add': path.resolve(
			process.cwd(),
			'plugin-app/dev-focal/editor-panel/editor-canvas/section-add/section-add-entry.js'
		),
		// Store Builder's Animation panel, in the editor.
		'store-builder/block-animation/animation-editor': path.resolve(
			process.cwd(),
			'plugin-app/execution-patch/store-builder/dev/block-animation/animation-editor.js'
		),
	},
	output: {
		...scriptConfig.output,
		filename: '[name].js',
	},
};

/*
 * The front-end code several blocks share (the site module's overlay store,
 * the store module's F34 stores, slider and countdown clock) is script modules
 * of its own, registered once by SiteFrontModules and FrontModules under their @uplifters-site-builder-blocks/...
 * ids. A block's view module imports one by that id, and the import stays a
 * real module import, so every block on the page shares one copy instead of
 * bundling its own.
 */
const PLUGIN_MODULE_PREFIX = '@uplifters-site-builder-blocks/';

const frontModule = ( name, module = 'store-builder' ) =>
	path.resolve(
		process.cwd(),
		`plugin-app/execution-patch/${ module }/dev/front-modules/${ name }.js`
	);

const modules = moduleConfig && {
	...moduleConfig,
	plugins: [
		...( moduleConfig.plugins || [] ).filter(
			( plugin ) => ! ( plugin instanceof DependencyExtractionWebpackPlugin )
		),
		new DependencyExtractionWebpackPlugin( {
			requestToExternalModule( request ) {
				return request.startsWith( PLUGIN_MODULE_PREFIX ) ? `module ${ request }` : undefined;
			},
		} ),
		new FailOnErrorsPlugin(),
	],
	entry: {
		...entriesOf( moduleConfig ),
		'site-builder/front-modules/overlay-store': frontModule(
			'overlay-store',
			'site-builder'
		),
		'store-builder/front-modules/cart-store': frontModule( 'cart-store' ),
		'store-builder/front-modules/product-store':
			frontModule( 'product-store' ),
		'store-builder/front-modules/wishlist-store':
			frontModule( 'wishlist-store' ),
		'store-builder/front-modules/product-slider':
			frontModule( 'product-slider' ),
		'store-builder/front-modules/countdown-clock':
			frontModule( 'countdown-clock' ),
		// The entrance animations on the site, which BlockAnimation loads only
		// with an animated block.
		'store-builder/block-animation/animation-view': path.resolve(
			process.cwd(),
			'plugin-app/execution-patch/store-builder/dev/block-animation/animation-view.js'
		),
	},
	output: {
		...moduleConfig.output,
		filename: '[name].js',
	},
};

module.exports = modules ? [ scripts, modules ] : scripts;
