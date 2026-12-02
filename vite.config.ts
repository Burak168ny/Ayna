import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => {
  const single = mode === 'single'
  return {
    base: './',
    plugins: [
      react(),
      single
        ? viteSingleFile()
        : VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['icon.svg'],
            manifest: {
              name: 'Ayna',
              short_name: 'Ayna',
              description: 'Nefs muhasebesi için sade bir ayna',
              theme_color: '#0f1626',
              background_color: '#0f1626',
              display: 'standalone',
              lang: 'tr',
              icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
            },
            workbox: { globPatterns: ['**/*.{js,css,html,svg,woff2}'] },
          }),
    ],
    build: { outDir: single ? 'dist-single' : 'dist', assetsInlineLimit: single ? 100000000 : 4096 },
    test: { environment: 'node', include: ['tests/**/*.test.ts'] },
  }
})
