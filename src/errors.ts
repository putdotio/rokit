import { Schema } from "effect";

export class InvalidInput extends Schema.TaggedError<
  InvalidInput,
  { readonly brand: unique symbol }
>()("InvalidInput", {
  message: Schema.String,
}) {}

export class MissingTarget extends Schema.TaggedError<
  MissingTarget,
  { readonly brand: unique symbol }
>()("MissingTarget", {}) {
  override get message(): string {
    return "ROKIT_TARGET is not set";
  }
}

export class MissingPassword extends Schema.TaggedError<
  MissingPassword,
  { readonly brand: unique symbol }
>()("MissingPassword", {}) {
  override get message(): string {
    return "ROKIT_PASSWORD is not set";
  }
}

export class DebugPortUnavailable extends Schema.TaggedError<
  DebugPortUnavailable,
  { readonly brand: unique symbol }
>()("DebugPortUnavailable", {
  detail: Schema.String,
  port: Schema.Finite,
}) {
  override get message(): string {
    return `Roku debug port ${this.port} unavailable: ${this.detail}`;
  }
}

export class UnexpectedRokitFailure extends Schema.TaggedError<
  UnexpectedRokitFailure,
  { readonly brand: unique symbol }
>()("UnexpectedRokitFailure", {
  message: Schema.String,
}) {}

export type RokitError =
  | DebugPortUnavailable
  | InvalidInput
  | MissingPassword
  | MissingTarget
  | UnexpectedRokitFailure;

export const renderError = (error: RokitError): string => error.message;

export const normalizeError = (error: unknown): RokitError => {
  if (isRokitError(error)) {
    return error;
  }

  return new UnexpectedRokitFailure({
    message: error instanceof Error ? error.message : String(error),
  });
};

const isRokitError = Schema.is(
  Schema.Union([
    DebugPortUnavailable,
    InvalidInput,
    MissingPassword,
    MissingTarget,
    UnexpectedRokitFailure,
  ]),
);
