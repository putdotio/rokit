import { Effect, FileSystem, Path } from "effect";

const textEncoder = new TextEncoder();

export const writeTextFileEffect = Effect.fn("writeTextFile")(function* (
  path: string,
  contents: string,
) {
  const fs = yield* FileSystem.FileSystem;
  const pathService = yield* Path.Path;

  yield* fs.makeDirectory(pathService.dirname(path), { recursive: true });
  yield* fs.writeFile(path, textEncoder.encode(contents));

  return path;
});
