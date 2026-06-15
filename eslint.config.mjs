import nextVitals from "eslint-config-next/core-web-vitals";

export default [
  {
    ignores: ["whatsapp/**", "drizzle/**", "node_modules/**", ".next/**", "coverage/**", "tests/e2e/**"]
  },
  ...nextVitals,
  {
    rules: {
      "@next/next/no-html-link-for-pages": "off"
    }
  }
];
