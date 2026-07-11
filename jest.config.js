const dotEnv = require("dotenv");
const { expand } = require("dotenv-expand");
// Carrega TODOS os envs de dev nos testes, com interpolação resolvida ($VAR).
expand(dotEnv.config({ path: ".env.development" }));

const nextJest = require("next/jest");

const createJestConfig = nextJest({ dir: "." });

const jestConfig = createJestConfig({
  moduleDirectories: ["node_modules", "<rootDir>"],
  testEnvironment: "node",
  testTimeout: 60000,
  testPathIgnorePatterns: ["/node_modules/"],
});

module.exports = jestConfig;
