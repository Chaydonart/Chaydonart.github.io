import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [vue()],

  server: {
    host: true,

    watch: {
      usePolling: true,
      interval: 100,
    },

    hmr: true,
  },
})