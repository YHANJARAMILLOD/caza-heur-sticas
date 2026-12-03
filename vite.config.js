import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';

export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        docente: resolve(import.meta.dirname, 'docente.html'),
        tablero: resolve(import.meta.dirname, 'tablero.html'),
      },
    },
  },
});
