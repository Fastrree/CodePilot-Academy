/** Id of the language-neutral first-paint splash declared in `index.html`. */
export const SPLASH_ELEMENT_ID = "app-splash";

/** Removes the splash once the app has mounted. Safe to call when absent. */
export function removeSplash(): void {
  document.getElementById(SPLASH_ELEMENT_ID)?.remove();
}
