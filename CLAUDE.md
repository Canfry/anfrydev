# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Personal website served at https://www.anfrydev.com: Astro 7, Tailwind 4 with daisyUI 5, server-rendered on Vercel (Node 26, set by `engines` in `package.json`). The blog at blog.anfrydev.com is a separate repo (`Canfry/blog-git-issue`).

## Commands

```sh
npm install
npm run dev            # dev server at localhost:4321
npm run build          # astro check (type check), then astro build
npm run astro -- check # type check only
```

- There is no test suite, linter or formatter configured.
- `npm run preview` does not work: the installed `@astrojs/vercel` adapter has no preview support. Use `npm run dev`.

The contact form needs `RESEND_API_KEY` and `FROM_EMAIL` in `.env`; `TO_EMAIL` is optional. They are declared in `env.schema` in `astro.config.mjs` and read at runtime through `astro:env/server`.

## Architecture

### Localization

The site is in English (unprefixed URLs), Spanish (`/es/`) and French (`/fr/`). There is no translation dictionary; text lives in three places:

- **Pages** are duplicated per locale: `src/pages/`, `src/pages/es/`, `src/pages/fr/`. A change to a page's markup or logic must be made in all three copies.
- **Shared components** (`Navbar.astro`, `Project.astro`) choose text inline with ternaries on `Astro.url.pathname.startsWith('/es')` and `'/fr'`.
- **Project descriptions** have one field per language in the content collection.

Adding a page means creating the three files, and updating `Navbar.astro`: the desktop menu, the separate mobile menu, and the language switcher's path mapping. The navbar's active-link checks compare exact paths, with a trailing slash for `es`/`fr` and none for English.

### Projects (Work page)

`src/content/projects/projects.json` is an array of projects, loaded by `src/content.config.ts` as one collection entry per project. Entry ids are array positions, and `ProjectsList.astro` sorts by them so cards follow the file's order. To add a project, add it to the array and put its image in `src/content/projects/images/`. The schema requires `description`, `descriptionEs` and `descriptionFr`.

### Contact form

Each `contact/index.astro` handles its own POST in the page frontmatter, which relies on `output: 'server'`. It calls `sendContactEmail` in `src/lib/contact.ts` (Resend) and redirects to that locale's `contact/success` or `contact/error`. Mail goes to `TO_EMAIL`, falling back to `FROM_EMAIL`. Before sending, it rejects likely bots using the fields from `SpamProtection.astro`: a hidden field, a minimum fill time, and Cloudflare Turnstile. Turnstile is skipped unless both `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` are set.

To test without sending real mail, set `RESEND_BASE_URL` to a local mock server.

### Styling

Colors are hard-coded as arbitrary Tailwind values (`text-[#07b6D5]`, `bg-[#18181b]`), not theme tokens. Tailwind is configured in `src/styles/global.css`; there is no `tailwind.config` file.

Icons come from `astro-icon` and the installed `@iconify-json/*` packs. A new icon must also be added to the `include` list in `astro.config.mjs`.
