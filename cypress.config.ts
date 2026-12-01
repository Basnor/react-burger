import { defineConfig } from "cypress";

export default defineConfig({
  defaultCommandTimeout: 5000,
  e2e: {
    baseUrl: "http://localhost:3000",
    supportFile: false,
  },
});
