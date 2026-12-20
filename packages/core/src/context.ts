import { resolve } from "node:path";
import { createReporter } from "./reporter.js";
import { detectTerminalCapabilities } from "./terminal.js";
import type { CommandContext, ContextOptions, TerminalIO } from "./types.js";

function getProcessIO(): TerminalIO {
  return {
    stdin: process.stdin,
    stdout: process.stdout,
    stderr: process.stderr
  };
}

export function createCommandContext(options: ContextOptions): CommandContext {
  const io = options.io ?? getProcessIO();
  const env = options.env ?? process.env;
  const outputMode = options.outputMode ?? "human";
  const quiet = options.quiet ?? false;
  const verbose = options.verbose ?? false;
  const capabilities = detectTerminalCapabilities(io, env);

  return {
    appName: options.appName,
    cwd: resolve(options.cwd ?? process.cwd()),
    env,
    signal: options.signal ?? new AbortController().signal,
    io,
    capabilities,
    reporter: createReporter({ io, mode: outputMode, quiet, verbose, color: options.color ?? capabilities.colorLevel > 0 }),
    outputMode,
    quiet,
    verbose
  };
}
