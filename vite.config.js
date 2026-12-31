import { defineConfig } from 'vite'

export default defineConfig({
  publicDir: false,
  base: './',
  build: {
    outDir: 'public/build',
    emptyOutDir: true,
    cssCodeSplit: false,
    rollupOptions: {
      input: 'frontend/main.jsx',
      output: { entryFileNames: 'portal.js', assetFileNames: '[name][extname]' }
    }
  }
})
