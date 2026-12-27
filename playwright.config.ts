import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "landing.spec.ts",
  use: {
    baseURL: "http://127.0.0.1:3100",
    contextOptions: { reducedMotion: "reduce" },
  },
  webServer: { command: "npm start -- -p 3100", url: "http://127.0.0.1:3100" },
  projects: [320, 390, 768, 1440, 1920].map((width) => ({
    name: String(width),
    use: { viewport: { width, height: width > 1000 ? 900 : 740 } },
  })),
});
