import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' funciona para GitHub Pages con nombre de repositorio arbitrario.
// Si tu repo se llama "tabla-periodica", puedes usar '/tabla-periodica/' en su lugar.
export default defineConfig({
  plugins: [react()],
  base: './',
});
