// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://detaymultimedia.com',
  // "/tr" ana sayfanın kopyası, site haritasına girmesin
  integrations: [sitemap({ filter: (page) => !page.includes('/tr') })],
});
