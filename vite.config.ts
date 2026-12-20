import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath, URL } from 'node:url';
import svgLoader from 'vite-svg-loader';

export default defineConfig({
  base: '/gainz/',
  plugins: [
    vue(),
    svgLoader(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'favicon.ico', 'robots.txt', 'apple-touch-icon.png'],
      manifest: {
        name: 'Gainz',
        short_name: 'Gainz',
        description: 'Fitness Tracker',
        theme_color: '#0A0C22',
        background_color: '#0A0C22',
        icons: [
          { src: 'gainz-icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'gainz-icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'gainz-icon-512-maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      }
    })
  ],
  css: {
    preprocessorOptions: {
      scss: {
        // Makes the glass/gloss/eyebrow mixins available in every <style lang="scss"> block.
        additionalData: `@use "@/styles/mixins" as *;\n`
      }
    }
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      src: fileURLToPath(new URL('./src', import.meta.url))
    }
  }
});
