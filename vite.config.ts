import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2022',
    // three.js is the whole reason the hero visual sits behind React.lazy: it
    // never reaches the initial payload. Raise the warning past its real size so
    // the build stays quiet about the chunk it is supposed to be, and still warns
    // if anything unexpected grows.
    chunkSizeWarningLimit: 900,
  },
})
