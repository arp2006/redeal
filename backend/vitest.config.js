import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    clearMocks: true,
    env: {
      JWT_SECRET: "test-jwt-secret-for-ci",
      RESEND_API_KEY: "re_test_dummy",
      NODE_ENV: "test",
    },
  },
});
