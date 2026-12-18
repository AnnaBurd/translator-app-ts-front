/** Domains on which Umami records visits (deploy previews and localhost are ignored) */
const UMAMI_DOMAINS =
  "geotranslate.app,www.geotranslate.app,translate.annaburd.me";

/**
 * Load the Umami analytics tracker, only when both VITE_UMAMI_URL and VITE_UMAMI_WEBSITE_ID are set.
 */
export const loadUmami = () => {
  const scriptUrl = import.meta.env.VITE_UMAMI_URL?.trim();
  const websiteId = import.meta.env.VITE_UMAMI_WEBSITE_ID?.trim();

  if (!scriptUrl || !websiteId) return;

  const script = document.createElement("script");
  script.defer = true;
  script.src = scriptUrl;
  script.dataset.websiteId = websiteId;
  script.dataset.domains = UMAMI_DOMAINS;

  document.head.appendChild(script);
};
