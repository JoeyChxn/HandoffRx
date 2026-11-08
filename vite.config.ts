import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  // amazon-cognito-identity-js expects the Node `global`.
  define: { global: 'globalThis' },
  // The API's CORS allowlist only includes http://localhost:3000.
  server: { port: 3000, strictPort: true },
})
