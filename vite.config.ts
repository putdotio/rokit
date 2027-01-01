import { correctness, strict } from "@effect/tsgo/oxlint-presets";
import uinaf, { env, ignorePatterns } from "@uinaf/oxlint-config/effect/vite-plus";
import { defineConfig } from "vite-plus";

export default defineConfig({
  lint: {
    extends: [uinaf, correctness, strict],
    env,
    ignorePatterns,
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
    // SAFETY: npm consumers do not apply the pnpm jpeg-js decoder patch; ship the patched code.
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
