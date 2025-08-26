import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
   plugins: [
    laravel({
      input: ['resources/js/app.tsx'], // atau 'resources/react/main.jsx' kalau pakai Blade
      ssr: 'resources/js/ssr.tsx',     // hapus baris ini kalau kamu tidak pakai SSR
      refresh: true,
    }),
    react(),
     tailwindcss(),
  ],
  server: {
    // Saat DEV, arahkan request /api ke backend Laravel di Nginx (ubah port sesuai punyamu)
    proxy: { '/api': 'http://localhost:8080' },
  },
})