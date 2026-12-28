import { drizzle } from "drizzle-orm/netlify-db";

// The connection is opened on first use, not on import: `next build` imports every
// route module, and that must not depend on a database being reachable.
function connect() {
  return drizzle();
}

let instance: ReturnType<typeof connect> | undefined;

export function getDb() {
  return (instance ??= connect());
}
