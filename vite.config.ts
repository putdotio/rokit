import { correctness, strict } from "@effect/tsgo/oxlint-presets";
import uinaf, { env, ignorePatterns } from "@uinaf/oxlint-config/effect/vite-plus";
import { defineConfig } from "vite-plus";

export default defineConfig({
  lint: {
    extends: [uinaf, correctness, strict],
    env,
    ignorePatterns,
    rules: {
      "anti-slop/no-runtime-typeof": "off",
      "anti-slop/no-unknown-parameters": "off",
      "quality/no-known-value-widening": "off",
      "quality/no-unknown-returns": "off",
      "quality/no-unsafe-dictionary-type": "off",
    },
    overrides: [
      {
        files: ["src/cli.ts", "src/cli-output.ts"],
        rules: {
          "no-console": "off",
        },
      },
      {
        files: ["test/roku-capture.test.ts"],
        rules: {
          "@nkzw/no-instanceof": "off",
        },
      },
    ],
  },
  pack: {
    deps: { alwaysBundle: ["jpeg-js"], onlyBundle: ["jpeg-js"] },
    dts: true,
    entry: ["src/index.ts", "src/rokit.ts"],
  },
  staged: {
    "*": "effect-tsgo vp check --fix",
  },
  test: {
    coverage: {
      exclude: ["src/**/*.d.ts", "src/rokit.ts"],
      include: ["src/**/*.ts"],
      provider: "v8",
      reporter: ["text", "lcov"],
      thresholds: {
        branches: 53,
        functions: 58,
        lines: 66,
        statements: 66,
      },
    },
    exclude: ["dist/**", "node_modules/**", ".repos/**"],
    fileParallelism: false,
    include: ["test/**/*.test.ts"],
  },
});
