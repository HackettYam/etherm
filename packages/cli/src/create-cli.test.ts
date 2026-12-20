import { describe, expect, it } from "vitest";
import { PassThrough } from "node:stream";
import { runCli } from "./create-cli.js";
import type { TerminalIO, TerminalOutput } from "@etherm/core";

function memoryIo(): { io: TerminalIO; stdout: PassThrough; stderr: PassThrough } {
  const stdout = new PassThrough();
  const stderr = new PassThrough();
  return {
    io: { stdin: new PassThrough(), stdout: stdout as TerminalOutput, stderr: stderr as TerminalOutput },
    stdout,
    stderr
  };
}

function readAll(stream: PassThrough): string {
  const chunks: Buffer[] = [];
  let chunk: Buffer | string | null;
  while ((chunk = stream.read()) !== null) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf8");
}

describe("runCli", () => {
  it("executes a typed command and forwards positional arguments", async () => {
    const { io, stdout } = memoryIo();
    const exitCode = await runCli({
      name: "test-cli",
      version: "1.0.0",
      description: "Test CLI",
      commands: [{
        command: "hello",
        description: "Say hello",
        arguments: [{ syntax: "<name>", description: "Name" }],
        action: ({ context, args }) => context.reporter.success(`Hello ${args[0]}`)
      }]
    }, { argv: ["hello", "Ada"], io });

    const output = readAll(stdout);
    expect(exitCode).toBe(0);
    expect(output).toContain("Hello Ada");
    expect(output).not.toContain("\u001B[");
  });

  it("supports machine-readable JSON output", async () => {
    const { io, stdout } = memoryIo();
    const exitCode = await runCli({
      name: "test-cli",
      version: "1.0.0",
      description: "Test CLI",
      commands: [{ command: "status", description: "Get status", action: () => ({ ready: true }) }]
    }, { argv: ["status", "--json"], io });

    expect(exitCode).toBe(0);
    expect(readAll(stdout)).toContain('"ready": true');
  });

  it("supports nested command paths and propagates exit codes", async () => {
    const { io, stdout } = memoryIo();
    const exitCode = await runCli({
      name: "test-cli",
      version: "1.0.0",
      description: "Test CLI",
      commands: [{
        command: "project create",
        description: "Create a project",
        arguments: [{ syntax: "<name>", description: "Project name" }],
        action: ({ context, args }) => ({
          message: `Created ${args[0]}`,
          exitCode: 7,
          data: { project: args[0] }
        })
      }]
    }, { argv: ["project", "create", "demo"], io });

    const output = readAll(stdout);
    expect(exitCode).toBe(7);
    expect(output).toContain("Created demo");
    expect(output).toContain('"project": "demo"');
  });

});
