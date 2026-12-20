export interface EthermErrorOptions {
  code: string;
  hint?: string;
  docsUrl?: string;
  exitCode?: number;
  cause?: unknown;
}

/** An actionable error intended to be safe and useful in terminal output. */
export class EthermError extends Error {
  readonly code: string;
  readonly hint: string | undefined;
  readonly docsUrl: string | undefined;
  readonly exitCode: number;

  constructor(message: string, options: EthermErrorOptions) {
    super(message, options.cause === undefined ? undefined : { cause: options.cause });
    this.name = "EthermError";
    this.code = options.code;
    this.hint = options.hint;
    this.docsUrl = options.docsUrl;
    this.exitCode = options.exitCode ?? 1;
  }
}

export interface ErrorDiagnostic {
  name: string;
  message: string;
  code?: string;
  hint?: string;
  docsUrl?: string;
  exitCode: number;
}

export function toErrorDiagnostic(error: unknown): ErrorDiagnostic {
  if (error instanceof EthermError) {
    return {
      name: error.name,
      message: error.message,
      code: error.code,
      ...(error.hint ? { hint: error.hint } : {}),
      ...(error.docsUrl ? { docsUrl: error.docsUrl } : {}),
      exitCode: error.exitCode
    };
  }

  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      exitCode: 1
    };
  }

  return {
    name: "Error",
    message: String(error),
    exitCode: 1
  };
}
