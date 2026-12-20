import type { Readable, Writable } from "node:stream";

export type MaybePromise<T> = T | Promise<T>;
export type OutputMode = "human" | "json" | "ndjson";
export type LogLevel = "debug" | "info" | "success" | "warning" | "error";
export type ColorLevel = 0 | 1 | 2 | 3;

export interface TerminalInput extends Readable {
  readonly isTTY?: boolean;
}

export interface TerminalOutput extends Writable {
  readonly isTTY?: boolean;
  readonly columns?: number;
  readonly rows?: number;
}

export interface TerminalIO {
  stdin: TerminalInput;
  stdout: TerminalOutput;
  stderr: TerminalOutput;
}

export interface TerminalCapabilities {
  interactive: boolean;
  colorLevel: ColorLevel;
  unicode: boolean;
  hyperlinks: boolean;
  width: number;
  height: number;
}

export interface Reporter {
  readonly mode: OutputMode;
  readonly quiet: boolean;
  write(message: string): void;
  info(message: string): void;
  success(message: string): void;
  warn(message: string): void;
  error(message: string): void;
  debug(message: string): void;
  data(value: unknown): void;
  table(columns: readonly string[], rows: readonly (readonly unknown[])[]): void;
}

export interface CommandContext {
  readonly appName: string;
  readonly cwd: string;
  readonly env: NodeJS.ProcessEnv;
  readonly signal: AbortSignal;
  readonly io: TerminalIO;
  readonly capabilities: TerminalCapabilities;
  readonly reporter: Reporter;
  readonly outputMode: OutputMode;
  readonly quiet: boolean;
  readonly verbose: boolean;
}

export interface ContextOptions {
  appName: string;
  cwd?: string;
  env?: NodeJS.ProcessEnv;
  signal?: AbortSignal;
  io?: TerminalIO;
  outputMode?: OutputMode;
  quiet?: boolean;
  verbose?: boolean;
  color?: boolean;
}

export interface CommandResult<T = unknown> {
  data?: T;
  message?: string;
  exitCode?: number;
}

export interface ThemeTokens {
  colors: {
    background: string;
    surface: string;
    border: string;
    text: string;
    muted: string;
    primary: string;
    success: string;
    warning: string;
    danger: string;
    info: string;
  };
  symbols: {
    success: string;
    warning: string;
    error: string;
    info: string;
    bullet: string;
    branch: string;
    vertical: string;
    horizontal: string;
    spinner: readonly string[];
  };
}
