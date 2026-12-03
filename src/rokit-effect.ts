import { NodeFileSystem, NodePath } from "@effect/platform-node";
import { Effect, Layer } from "effect";
import type { FileSystem, Path } from "effect";
import { InvalidInput, normalizeError } from "./errors.js";
import type { RokitError } from "./errors.js";

type RokitServices = FileSystem.FileSystem | Path.Path;

const rokitServices = Layer.merge(NodeFileSystem.layer, NodePath.layer);

export const syncRokit = <A>(trySync: () => A): Effect.Effect<A, RokitError> =>
  Effect.try({ catch: normalizeError, try: trySync });

export const failRokit = (message: string): Effect.Effect<never, InvalidInput> =>
  Effect.fail(new InvalidInput({ message }));

export const runRokit = async <A, E>(effect: Effect.Effect<A, E, RokitServices>): Promise<A> =>
  await Effect.runPromise(Effect.provide(effect, rokitServices));

export const runRokitSync = <A, E>(effect: Effect.Effect<A, E, RokitServices>): A =>
  Effect.runSync(Effect.provide(effect, rokitServices));
