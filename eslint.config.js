import eslint from "@eslint/js";
import tseslint from "typescript-eslint";
import prettier from "eslint-config-prettier";

/** @type {import('eslint').Linter.Config[]} */
export default [
  // Base config - use recommended but disable strict no-explicit-any
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },
  ...tseslint.configs.recommended,
  prettier,

  // Global browser and node globals
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      globals: {
        // Browser APIs
        navigator: "readonly",
        window: "readonly",
        document: "readonly",
        console: "readonly",
        self: "readonly",
        caches: "readonly",
        // Node.js APIs (for build scripts)
        process: "readonly",
      },
    },
  },

  // TypeScript source files - specific rules
  {
    files: ["src/**/*.ts"],
    languageOptions: {
      globals: {
        // Only browser globals for TS files
        navigator: "readonly",
        window: "readonly",
        document: "readonly",
        console: "readonly",
      },
    },
    rules: {
      "@typescript-eslint/explicit-function-return-type": ["warn", { allowExpressions: true }],
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      // Make prefer-const a warning to avoid breaking many files at once
      "prefer-const": "warn",
      "no-useless-assignment": "warn",
      // Disable the strict no-explicit-any rule for this codebase
      "@typescript-eslint/no-explicit-any": "off",
    },
  },

  // CommonJS build scripts - disable most rules
  {
    files: ["scripts/*.cjs"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
      "@typescript-eslint/no-unused-vars": "off",
      "no-undef": "off",
      "prefer-const": "off",
    },
  },

  // Service worker - browser-specific globals
  {
    files: ["src/sw.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        self: "readonly",
        caches: "readonly",
      },
    },
    rules: {
      "@typescript-eslint/no-undef": "off",
    },
  },
];
