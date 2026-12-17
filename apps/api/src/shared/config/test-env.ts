import { loadEnv, type Env } from "./env.js";
export function testEnv(values: Partial<Env> = {}): Env {
  return {
    ...loadEnv({
      NODE_ENV: "test",
      WEB_ORIGIN: "http://localhost:5173",
      DATABASE_URL: "postgresql://localhost/closet_test",
    }),
    ...values,
  };
}
