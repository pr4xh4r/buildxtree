import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/buildxtree/' : '/',
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    port: 4001,
    strictPort: true,
  },
  preview: {
    host: true,
    port: 4175,
    strictPort: true,
  },
});
