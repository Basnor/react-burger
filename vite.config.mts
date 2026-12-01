import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig(({ command, isPreview }) => ({
  base: command === "build" || isPreview ? "/react-burger/" : "/",
  plugins: [react()],
  server: {
    port: 3000,
    strictPort: true,
  },
  test: {
    environment: "node",
    globals: true,
    include: ["src/**/*.test.ts"],
  },
}));
