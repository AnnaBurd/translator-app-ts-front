/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** API base url, may contain a `{host}` placeholder, e.g. `https://api.{host}/api` */
  readonly VITE_API_BASE_URL?: string;
  /** API base url used on Netlify deploy previews (*.netlify.app) */
  readonly VITE_API_PREVIEW_URL?: string;
  /** Umami tracker script url, e.g. `https://<umami-host>/script.js` */
  readonly VITE_UMAMI_URL?: string;
  /** Umami website id */
  readonly VITE_UMAMI_WEBSITE_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
