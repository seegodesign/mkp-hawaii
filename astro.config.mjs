// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import tina from '@tinacms/astro/integration';
import { tinaAdminDevRedirect } from '@tinacms/astro/vite';
import contentReload from './scripts/content-reload.mjs';

// https://astro.build/config
export default defineConfig({
  session: false,
  redirects: {
    "/circles/": { destination: "/groups/", status: 301 },
    "/get-involved/": { destination: "/contact/", status: 301 },
  },
  adapter: cloudflare({
    imageService: 'compile',
    prerenderEnvironment: 'node',
  }),
  integrations: [tina()],
  vite: {
    plugins: [tinaAdminDevRedirect(), contentReload()],
    ssr: { noExternal: ['@tinacms/astro', '@tinacms/bridge'] },
  },
});
