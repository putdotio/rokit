import { Predicate, Schema } from "effect";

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

export class EcpTransportError extends Schema.TaggedError<
  EcpTransportError,
  { readonly brand: unique symbol }
>()("EcpTransportError", {
  cause: Schema.Defect(),
  detail: Schema.String,
  method: Schema.String,
  path: Schema.String,
}) {
  override get message(): string {
    return `${this.method} ${this.path} failed: ${this.detail}`;
  }
}

export class EcpHttpError extends Schema.TaggedError<
  EcpHttpError,
  { readonly brand: unique symbol }
>()("EcpHttpError", {
  method: Schema.String,
  path: Schema.String,
  status: Schema.Finite,
}) {
  override get message(): string {
    return `${this.method} ${this.path} returned HTTP ${this.status}`;
  }
}

export class EcpPathError extends Schema.TaggedError<
  EcpPathError,
  { readonly brand: unique symbol }
>()("EcpPathError", {
  detail: Schema.String,
  path: Schema.String,
}) {
  override get message(): string {
    return this.detail;
  }
}

export type EcpError = EcpHttpError | EcpPathError | EcpTransportError;

export type RokitError =
  | DebugPortUnavailable
  | EcpHttpError
  | EcpPathError
  | EcpTransportError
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
    EcpHttpError,
    EcpPathError,
    EcpTransportError,
    InvalidInput,
    MissingPassword,
    MissingTarget,
    UnexpectedRokitFailure,
  ]),
);

const retryableClientStatuses: ReadonlySet<number> = new Set([408, 429]);

export const isPermanentEcpFailure = (error: RokitError): boolean =>
  Predicate.isTagged(error, "EcpPathError") ||
  (Predicate.isTagged(error, "EcpHttpError") &&
    error.status >= 400 &&
    error.status < 500 &&
    !retryableClientStatuses.has(error.status));
