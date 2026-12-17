/** The development server runs at /, while public URLs point to GitHub Pages. */
export function publicHome(site?: URL) {
  return site
    ? new URL(import.meta.env.BASE_URL, site).href
    : 'https://rdbrg.github.io/product-design-sale-site/';
}
