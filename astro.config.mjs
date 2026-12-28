import { defineConfig, envField } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import vercel from '@astrojs/vercel';
import icon from 'astro-icon';

const secret = () =>
  envField.string({ context: 'server', access: 'secret', optional: true });

// https://astro.build/config
export default defineConfig({
  site: 'https://www.anfrydev.com',
  output: 'server',
  adapter: vercel(),
  // Keep whitespace between inline elements (Astro 7 strips it by default)
  compressHTML: true,
  integrations: [
    icon({
      // Only bundle the icons the site uses
      include: {
        jam: ['menu'],
        logos: [
          'bootstrap',
          'javascript',
          'postgresql',
          'python',
          'react',
          'tailwindcss-icon',
        ],
        ri: ['github-fill'],
        'simple-icons': ['astro', 'git'],
        teenyicons: ['nodejs-outline'],
        'vscode-icons': [
          'file-type-astro',
          'file-type-css',
          'file-type-html',
          'file-type-typescript',
        ],
      },
    }),
  ],
  vite: { plugins: [tailwindcss()] },
  env: {
    schema: {
      RESEND_API_KEY: secret(),
      FROM_EMAIL: secret(),
      TO_EMAIL: secret(),
    },
  },
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es', 'fr'],
    routing: { prefixDefaultLocale: false },
  },
});
