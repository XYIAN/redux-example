import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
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
});
