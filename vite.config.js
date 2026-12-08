import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
    proxy: {
      '/task': { target: 'http://127.0.0.1:2026', changeOrigin: true },
      '/task_list': { target: 'http://127.0.0.1:2026', changeOrigin: true },
      '/task_detail': { target: 'http://127.0.0.1:2026', changeOrigin: true },
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    // API nodejsAPIservicesRofiq tidak mengirim header CORS, sehingga request
    // diteruskan lewat dev server (same-origin) saat pengembangan.
    proxy: {
      '/task': { target: 'http://127.0.0.1:2026', changeOrigin: true },
      '/task_list': { target: 'http://127.0.0.1:2026', changeOrigin: true },
      '/task_detail': { target: 'http://127.0.0.1:2026', changeOrigin: true },
    },
  },
})
