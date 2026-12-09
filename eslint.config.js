import globals from "globals";
import pluginJs from "@eslint/js";
import tseslint from "typescript-eslint";
import { defineConfig } from "eslint/config";
import eslintConfigPrettier from "eslint-config-prettier/flat";
import reliability from "eslint-plugin-reliability";

/** @type {import('eslint').Linter.Config[]} */
export default defineConfig([
  { files: ["**/*.{js,mjs,cjs,ts}"] },
  { ignores: ["dist/"] },
  { languageOptions: { globals: globals.node } },
  pluginJs.configs.recommended,
  ...tseslint.configs.recommended,
  eslintConfigPrettier,
  {
    files: ["src/**/*.ts"],
    ignores: ["**/*.test.ts"],
    plugins: { reliability },
    rules: { "reliability/require-network-timeout": "error" },
  },
]);
