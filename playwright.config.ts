import { defineConfig } from '@playwright/test'

// Prueba el sitio ya construido (out/), no el servidor de desarrollo.
export default defineConfig({
  testDir: 'e2e',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    // Para usar un Chromium ya instalado: CHROMIUM_PATH=/ruta npm run e2e
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: { command: 'npm run build && python3 -m http.server 4173 -b 127.0.0.1 -d out', url: 'http://127.0.0.1:4173', reuseExistingServer: false, timeout: 180_000 },
})
