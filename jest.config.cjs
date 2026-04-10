/** @type {import("jest").Config} */
const config = {
  testEnvironment: "node",
  transform: {
    "^.+\\.tsx?$": ["ts-jest", { tsconfig: "tsconfig.test.json" }],
  },
  moduleNameMapper: {
    "^~/(.*)$": "<rootDir>/app/$1",
    "^server-only$": "<rootDir>/tests/__mocks__/server-only.cjs",
  },
  setupFiles: ["<rootDir>/tests/setup.ts"],
  testMatch: ["<rootDir>/tests/**/*.test.ts"],
  testTimeout: 30000,
};

module.exports = config;
