import { defineConfig } from "orval";

export default defineConfig({
  api: {
    input: "./openapi.json",
    output: {
      target: "src/api/generated.ts",
      client: "fetch", // o "react-query" si usas TanStack Query
    },
  },
});
