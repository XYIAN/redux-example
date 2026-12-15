import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// https://vite.dev/config/ and https://vitest.dev/config/
export default defineConfig({
  // The Pages deploy workflow sets VITE_BASE so assets resolve under
  // /redux-example/; local dev and builds keep the root base.
  base: process.env.VITE_BASE ?? "/",
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        // Keep large, rarely changing dependencies in their own long-cacheable
        // chunks instead of one bundle that is invalidated by every app change.
        codeSplitting: {
          groups: [
            {
              name: "mui",
              test: /node_modules[\\/](@mui|@emotion)[\\/]/,
              priority: 2,
            },
            { name: "vendor", test: /node_modules[\\/]/, priority: 1 },
          ],
        },
      },
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    restoreMocks: true,
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/main.tsx", "src/test/**", "src/**/*.test.{ts,tsx}"],
      reporter: ["text", "html", "lcov"],
      thresholds: {
        lines: 90,
        functions: 90,
        statements: 90,
        branches: 85,
      },
    },
  },
});
