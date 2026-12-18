/**
 * Runtime API configuration.
 *
 * `VITE_API_BASE_URL` may contain a `{host}` placeholder, which is replaced at runtime with the current
 * hostname (without a leading `www.`). This lets one build serve several production domains, each talking
 * to the API on its own subdomain (e.g. geotranslate.app -> https://api.geotranslate.app/api), which is
 * required for the SameSite=Lax refresh cookie to work.
 *
 * Netlify deploy previews (*.netlify.app) use `VITE_API_PREVIEW_URL` instead.
 */

const DEFAULT_API_BASE_URL = "http://localhost:3000/api";

const resolveApiBaseUrl = (): string => {
  const hostname =
    typeof window !== "undefined" ? window.location.hostname : "localhost";
  const host = hostname.replace(/^www\./, "");

  const previewUrl = import.meta.env.VITE_API_PREVIEW_URL;
  const template =
    (hostname.endsWith(".netlify.app") && previewUrl) ||
    import.meta.env.VITE_API_BASE_URL ||
    DEFAULT_API_BASE_URL;

  return template.replace(/\{host\}/g, host).replace(/\/+$/, "");
};

/** Base URL of the API, e.g. `https://api.geotranslate.app/api` (no trailing slash) */
export const API_BASE_URL = resolveApiBaseUrl();

/** Origin of the API, e.g. `https://api.geotranslate.app` - used to resolve relative URLs returned by the API */
export const API_ORIGIN = new URL(API_BASE_URL, window.location.href).origin;

/**
 * Resolve a photo URL returned by the API.
 * - relative paths (e.g. `/api/users/<id>/photo?v=123`) are resolved against the API origin
 * - absolute http(s) URLs are returned as they are
 * - empty values return the provided fallback
 */
export const resolveApiUrl = (
  url: string | undefined | null,
  fallback = ""
) => {
  if (!url) return fallback;
  if (/^https?:\/\//i.test(url)) return url;

  try {
    return new URL(url, API_ORIGIN).href;
  } catch {
    return fallback;
  }
};
