/*
 * docsify-dark-mode-toggle boot script.
 *
 * Load it synchronously in <head> (no async/defer) to set the dark-mode class
 * on <html> before the page is painted, so a dark page never flashes light.
 * It reads the same localStorage key as index.js; a custom key can be given
 * with data-storage-key on the script tag or window.$docsify.darkMode.
 */
(function () {
  var script = document.currentScript;
  var docsify = window.$docsify;
  var key =
    (script && script.getAttribute("data-storage-key")) ||
    (docsify && docsify.darkMode && docsify.darkMode.storageKey) ||
    "color-scheme";
  var stored = null;
  try {
    stored = localStorage.getItem(key);
  } catch (e) {}
  var dark =
    stored !== null
      ? stored === "dark"
      : !!(
          window.matchMedia &&
          window.matchMedia("(prefers-color-scheme: dark)").matches
        );
  document.documentElement.classList.toggle("dark-mode", dark);
})();
