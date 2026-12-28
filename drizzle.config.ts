import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  // Netlify applies migrations from this directory on every deploy.
  out: "netlify/database/migrations",
});
