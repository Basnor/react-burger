import react from "@eslint-react/eslint-plugin";
import cypress from "eslint-plugin-cypress";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["build/**", "dist/**", "coverage/**"] },
  ...tseslint.configs.recommended,
  {
    files: ["src/**/*.{ts,tsx}"],
    extends: [react.configs["recommended-typescript"]],
  },
  {
    files: ["cypress/e2e/**/*.ts"],
    extends: [cypress.configs.recommended],
    rules: { "cypress/no-unnecessary-waiting": "off" },
  },
);
