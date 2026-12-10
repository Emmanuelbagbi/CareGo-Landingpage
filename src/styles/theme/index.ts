import blockLibrary from './block-library.min.css?url';
import elementorAll from './elementor-all.css?url';
import elementorBelowMax from './elementor-below-max.css?url';
import elementorMax from './elementor-max.css?url';
import elementorSmall from './elementor-small.css?url';

/**
 * Theme/plugin stylesheets that were previously fetched at runtime from
 * `/wp-content/themes/**` and `/wp-includes/**`. Those files are not shipped in
 * this React build, so their CSS is bundled by Vite and the emitted asset URL is
 * substituted into the original `<link rel="stylesheet">`, which keeps the exact
 * Elementor cascade position while removing the runtime dependency on the legacy
 * WordPress paths.
 *
 * Keys are the legacy WordPress hrefs still referenced by the page data.
 */
const BUNDLED_STYLESHEET_URL: Record<string, string> = {
  '/wp-content/cache/min/1/wp-content/themes/finovate/vamtam/assets/css/dist/elementor/elementor-all.css':
    elementorAll,
  '/wp-content/themes/finovate/vamtam/assets/css/dist/elementor/responsive/elementor-max.css':
    elementorMax,
  '/wp-content/themes/finovate/vamtam/assets/css/dist/elementor/responsive/elementor-below-max.css':
    elementorBelowMax,
  '/wp-content/themes/finovate/vamtam/assets/css/dist/elementor/responsive/elementor-small.css':
    elementorSmall,
  '/wp-includes/css/dist/block-library/style.min.css': blockLibrary,
};

/**
 * Returns the Vite-bundled asset URL for a legacy stylesheet href, or `undefined`
 * when the href should be loaded normally from its original location.
 */
export function getBundledStylesheetUrl(href: string): string | undefined {
  return BUNDLED_STYLESHEET_URL[href];
}
