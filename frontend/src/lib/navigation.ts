/**
 * Hard navigation for code that runs outside React (the API client's refresh failure).
 * Components use `router.replace`. Kept in its own module so tests can mock it.
 */
export function navigateTo(url: string): void {
  window.location.replace(url);
}
