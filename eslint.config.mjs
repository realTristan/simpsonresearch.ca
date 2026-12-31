import stylistic from "@stylistic/eslint-plugin";
import coreWebVitals from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

// Braces on every block, and blank lines between steps
const style = {
  plugins: { "@stylistic": stylistic },
  rules: {
    curly: ["error", "all"],
    "@stylistic/max-statements-per-line": ["error", { max: 1 }],
    "@stylistic/padding-line-between-statements": [
      "error",
      {
        blankLine: "always",
        prev: "*",
        next: ["block-like", "return", "throw"],
      },
      { blankLine: "always", prev: ["block-like", "directive"], next: "*" },
      { blankLine: "always", prev: "import", next: "*" },
      { blankLine: "any", prev: "import", next: "import" },
    ],
  },
};

const config = [...coreWebVitals, ...typescript, style];

export default config;
