import type { LogLevel, OutputMode, Reporter, TerminalIO } from "./types.js";
import { ansi, visibleLength } from "./terminal.js";
import { defaultTheme } from "./theme.js";

export interface ReporterOptions {
  io: TerminalIO;
  mode?: OutputMode;
  quiet?: boolean;
  color?: boolean;
  verbose?: boolean;
}

const styles: Record<LogLevel, { symbol: string; color: number }> = {
  debug: { symbol: "·", color: 2 },
  info: { symbol: "›", color: 36 },
  success: { symbol: "✓", color: 32 },
  warning: { symbol: "!", color: 33 },
  error: { symbol: "×", color: 31 }
};

function safeJsonStringify(value: unknown, space?: number): string {
  try {
    return JSON.stringify(value, null, space) ?? "null";
  } catch {
    return JSON.stringify(String(value));
  }
}

function stringifyCell(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string") return value;
  if (typeof value === "object") return safeJsonStringify(value);
  return String(value);
}

export function renderTable(columns: readonly string[], rows: readonly (readonly unknown[])[]): string {
  if (columns.length === 0) return "";
  const values = rows.map((row) => columns.map((_, index) => stringifyCell(row[index])));
  const widths = columns.map((column, index) => Math.max(
    visibleLength(column),
    ...values.map((row) => visibleLength(row[index] ?? ""))
  ));
  const line = (cells: readonly string[]) => cells.map((cell, index) => {
    const width = widths[index] ?? 0;
    return cell.padEnd(cell.length + Math.max(0, width - visibleLength(cell)));
  }).join("  ").trimEnd();
  const separator = widths.map((width) => "─".repeat(width)).join("  ");
  return [line(columns), separator, ...values.map(line)].join("\n");
}

export function createReporter(options: ReporterOptions): Reporter {
  const mode = options.mode ?? "human";
  const quiet = options.quiet ?? false;
  const color = options.color ?? Boolean(options.io.stdout.isTTY);
  const { io } = options;

  const write = (message: string) => io.stdout.write(message.endsWith("\n") ? message : `${message}\n`);
  const emit = (level: LogLevel, message: string) => {
    if (mode !== "human") {
      if (level === "error" || level === "warning") {
        io.stderr.write(`${JSON.stringify({ level, message })}\n`);
      } else if (level === "debug" && !options.verbose) {
        return;
      } else if (!quiet) {
        io.stderr.write(`${JSON.stringify({ level, message })}\n`);
      }
      return;
    }

    if (quiet && level !== "error") return;
    if (level === "debug" && !options.verbose) return;
    const style = styles[level];
    const symbol = color ? ansi(style.color, style.symbol, true) : style.symbol;
    io.stdout.write(`${symbol} ${message}\n`);
  };

  return {
    mode,
    quiet,
    write,
    info: (message) => emit("info", message),
    success: (message) => emit("success", message),
    warn: (message) => emit("warning", message),
    error: (message) => {
      if (mode === "human") {
        const symbol = color ? ansi(31, defaultTheme.symbols.error) : "Error:";
        io.stderr.write(`${symbol} ${message}\n`);
      } else {
        emit("error", message);
      }
    },
    debug: (message) => emit("debug", message),
    data: (value) => {
      if (mode === "json") write(safeJsonStringify(value, 2));
      else if (mode === "ndjson") write(safeJsonStringify(value));
      else if (!quiet) write(typeof value === "string" ? value : safeJsonStringify(value, 2));
    },
    table: (columns, rows) => {
      if (mode === "human" && !quiet) write(renderTable(columns, rows));
      else if (mode !== "human") {
        const records = rows.map((row) => Object.fromEntries(columns.map((column, index) => [column, row[index]])));
        if (mode === "json") write(safeJsonStringify(records, 2));
        else for (const record of records) write(safeJsonStringify(record));
      }
    }
  };
}
