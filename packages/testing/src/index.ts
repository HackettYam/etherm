import { Readable, Writable } from "node:stream";
import type { TerminalIO, TerminalOutput } from "@etherm/core";

class MemoryOutput extends Writable implements TerminalOutput {
  readonly isTTY = false;
  readonly columns = 100;
  readonly rows = 40;
  private contents = "";

  override _write(chunk: Buffer | string, _encoding: BufferEncoding, callback: (error?: Error | null) => void): void {
    this.contents += chunk.toString();
    callback();
  }

  read(): string {
    return this.contents;
  }

  clear(): void {
    this.contents = "";
  }
}

export interface MemoryTerminal {
  io: TerminalIO;
  stdout: MemoryOutput;
  stderr: MemoryOutput;
  readStdout(): string;
  readStderr(): string;
  clear(): void;
}

/** Creates isolated terminal streams for deterministic unit and integration tests. */
export function createMemoryTerminal(): MemoryTerminal {
  const stdout = new MemoryOutput();
  const stderr = new MemoryOutput();
  const io: TerminalIO = { stdin: Readable.from([]), stdout, stderr };
  return {
    io,
    stdout,
    stderr,
    readStdout: () => stdout.read(),
    readStderr: () => stderr.read(),
    clear: () => {
      stdout.clear();
      stderr.clear();
    }
  };
}
