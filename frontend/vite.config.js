import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'


// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),tailwindcss(),],
  server: {
    // Allow specific hostnames or wildcard subdomains
    allowedHosts: [
      '.trycloudflare.com',
      'indicators-silver-positive-construction.trycloudflare.com',
    ],
  },
})
