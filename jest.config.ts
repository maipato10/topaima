import type { Config } from "jest";
import nextJest from "next/jest.js";

// next/jest wires up the Next.js SWC compiler, loads .env files and next.config.
const createJestConfig = nextJest({ dir: "./" });

const config: Config = {
  displayName: "topaima",
  testEnvironment: "node",
  roots: ["<rootDir>/tests"],
  testMatch: ["**/*.test.ts"],
  setupFiles: ["<rootDir>/tests/helpers/env.ts"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    // `server-only` throws outside React Server Components; harmless to stub in tests.
    "^server-only$": "<rootDir>/tests/helpers/empty-module.ts",
  },
  coverageProvider: "v8",
  collectCoverageFrom: [
    "src/lib/**/*.ts",
    "src/app/api/**/*.ts",
    "!src/lib/db/client.ts",
    "!src/lib/contact/send.ts",
    "!src/lib/enquiries/deps.ts",
  ],
  coverageThreshold: { global: { lines: 90, functions: 90, branches: 80 } },
  // PGlite boots a WebAssembly Postgres per suite; allow it a moment.
  testTimeout: 20_000,
};

export default createJestConfig(config);
