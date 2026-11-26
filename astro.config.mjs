// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';
import tina from '@tinacms/astro/integration';
import { tinaAdminDevRedirect } from '@tinacms/astro/vite';
import contentReload from './scripts/content-reload.mjs';

// https://astro.build/config
export default defineConfig({
  session: false,
  adapter: cloudflare({
    imageService: 'compile',
    prerenderEnvironment: 'node',
  }),
  integrations: [tina()],
  vite: {
    plugins: [tinaAdminDevRedirect(), tailwindcss(), contentReload()],
    ssr: { noExternal: ['@tinacms/astro', '@tinacms/bridge'] },
  },
});
