import { describe, expect, it } from "vitest";
import { PassThrough } from "node:stream";
import { createReporter, renderTable } from "./reporter.js";
import { visibleLength } from "./terminal.js";
import type { TerminalIO, TerminalOutput } from "./types.js";

function createIo(): { io: TerminalIO; stdout: PassThrough; stderr: PassThrough } {
  const stdout = new PassThrough();
  const stderr = new PassThrough();
  const io = {
    stdin: new PassThrough(),
    stdout: stdout as TerminalOutput,
    stderr: stderr as TerminalOutput
  } satisfies TerminalIO;
  return { io, stdout, stderr };
}

function contents(stream: PassThrough): string {
  return stream.read()?.toString() ?? "";
}

describe("reporter", () => {
  it("writes structured data as JSON", () => {
    const { io, stdout } = createIo();
    const reporter = createReporter({ io, mode: "json", color: false });
    reporter.data({ ok: true, count: 2 });
    expect(contents(stdout)).toBe('{\n  "ok": true,\n  "count": 2\n}\n');
  });

  it("renders compact tables with column-aligned separators", () => {
    expect(renderTable(["name", "state"], [["worker-1", "ready"], ["api", "running"]]))
      .toBe("name      state\n────────  ───────\nworker-1  ready\napi       running");
  });

  it("does not crash when a table cell contains a cyclic object", () => {
    const value: { self?: unknown } = {};
    value.self = value;
    expect(renderTable(["value"], [[value]])).toContain("[object Object]");
  });

  it("measures ANSI, CJK and emoji content in terminal cells", () => {
    expect(visibleLength("\u001B[32mready\u001B[0m")).toBe(5);
    expect(visibleLength("你好")).toBe(4);
    expect(visibleLength("👩‍💻")).toBe(2);
  });
});
