/**
 * Sanna Innovations — SEO Injector
 * Include on every page. Reads dynamic meta from SannaCMS and applies to the DOM.
 */
document.addEventListener('DOMContentLoaded', function () {
  if (window.SannaCMS && window.SannaCMS.seo) {
    window.SannaCMS.seo.injectCurrentPage();
  }
});
