# <img src="public/icon.svg" width="48" style="margin-bottom:-16px"> Translator AI App

> Empowered by advanced AI model APIs (the provider and model are configurable by the administrator), this application facilitates seamless translations of technical documentation based on context.

[![Netlify Status](https://api.netlify.com/api/v1/badges/09c4753f-2155-4757-8e8a-d49bb5911f72/deploy-status)](https://app.netlify.com/sites/translator-app-ts-front/deploys)

The translator app is an essential tool for businesses that require accurate translations of technical documentation. While popular text translation tools like Google Translate and commercial deep-learning-based solutions are effective for common communication topics, they often fall short when it comes to less commonly used languages or highly specialized terminology.

For instance, the bi-lingual international company the application was initially designed for requires all technical documents to be provided in both Russian and Vietnamese languages. Unfortunately, existing translation tools frequently produce unreadable gibberish due to the narrow-field terminology involved. This results in a significant amount of manual labor being required on what should otherwise be an automatable task.

To address this issue, we have developed an AI-powered application designed specifically for enhancing the accuracy of translations by utilizing private databases with pre-existing samples from various fields and industries. By doing so, we can significantly improve efficiency while also reducing costs associated with manual corrections - ultimately providing better quality service overall!

[**View Live** _(\* the server might need up to a minute to wake up)_](https://geotranslate.app/ "Translator App")

## Key Features

- Mobile-first responsive design and animations

![](preview/image-3.png)
&nbsp;

- JWT-based secure authentication to protect sensitive data

![](preview/image.png)
![](preview/image-2.png)
&nbsp;

- Effortless work with documents and monitoring of usage statistics

![](preview/Animation.gif)
&nbsp;

- One-click translation experience, extremely straightforward and user-friendly

![](preview/Animation-2.gif)
&nbsp;

- Translation of .docx documents without losses in formatting or structure

![](preview/Animation-3.gif)
&nbsp;

- User profile management

![](preview/image-6.png)
&nbsp;

- Simple role-based administration

![](preview/image-7.png)
&nbsp;

## Designed and Build with

![Figma](https://img.shields.io/badge/figma-%23F24E1E.svg?style=for-the-badge&logo=figma&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![Chart.js](https://img.shields.io/badge/chart.js-F5788D.svg?style=for-the-badge&logo=chart.js&logoColor=white)

## Roadmap

- [ ] Night Theme
- [ ] Accessibility
- [ ] Multi-language UI Support
  - [ ] Vietnamese
  - [ ] Russian
- [ ] Undo/Redo Editor Functionality

## Installation

Linux & Windows:

```bash
npm install     # Install dependencies
npm run build   # Build production version
npm run dev     # Run in development mode
```

This will run the frontend (client) part of the application, the backend (api) is [here](https://github.com/AnnaBurd/translator-app-ts-api)

The API url is configured with Vite environment variables (see below). For local development `.env.development` points to `http://localhost:3000/api`; to override it, create an untracked `.env.development.local`.

## Configuration

| Variable                | Description                                                                                                                                                                                                    |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_API_BASE_URL`     | API base url. May contain a `{host}` placeholder, replaced at runtime with the current hostname without `www.` (e.g. `https://api.{host}/api` → `https://api.geotranslate.app/api` on `www.geotranslate.app`). |
| `VITE_API_PREVIEW_URL`  | API base url used on Netlify deploy previews (`*.netlify.app`).                                                                                                                                                |
| `VITE_UMAMI_URL`        | Umami tracker script url (`https://<umami-host>/script.js`). Analytics is loaded only when this and `VITE_UMAMI_WEBSITE_ID` are set.                                                                           |
| `VITE_UMAMI_WEBSITE_ID` | Umami website id.                                                                                                                                                                                              |

The same build is served on `geotranslate.app` (and `www.`) and `translate.annaburd.me`; each host talks to the API on its own `api.` subdomain, so the refresh-token cookie (`SameSite=Lax; Secure`) stays same-site.

### Netlify

Build settings live in [`netlify.toml`](netlify.toml): `npm run build` with Node 22, publish `dist`, the production values of the variables above in `[build.environment]`, and an SPA redirect of all routes to `index.html`. Fill in `VITE_UMAMI_URL` / `VITE_UMAMI_WEBSITE_ID` there after adding the site in Umami.

The API runs on a free tier that sleeps when idle, so the sign-in, sign-up and password restore pages send a background request to `/health` on load to wake it up (the first request can take 30-60 s).

## Contributing

1. Fork project (<https://github.com/annaburd/translator-app-ts-front/fork>)
2. Create your feature branch (`git checkout -b feature/fooBar`)
3. Commit your changes (`git commit -am 'Add some fooBar'`)
4. Push to the branch (`git push origin feature/fooBar`)
5. Create a new Pull Request

## Support

<a href="https://github.com/annaburd/translator-app-ts-front/issues">Report Bug</a>
·
<a href="https://www.linkedin.com/in/anna-burdanova-b91453218/">Discuss Issues</a>
