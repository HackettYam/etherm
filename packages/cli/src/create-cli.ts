import { Command, CommanderError } from "commander";
import { createCommandContext, EthermError, toErrorDiagnostic } from "@etherm/core";
import { createCompletionScript, type CompletionShell } from "./completions.js";
import type { CliCommandDefinition, CliDefinition, RunCliOptions } from "./types.js";

function getOrCreateNestedCommand(parent: Command, name: string): Command {
  const existing = parent.commands.find((candidate) => candidate.name() === name);
  return existing ?? parent.command(name);
}

function addCommand(program: Command, definition: CliCommandDefinition, options: RunCliOptions): void {
  const pathSegments = definition.command.trim().split(/\s+/).filter(Boolean);
  if (pathSegments.length === 0) throw new Error("A command name is required.");

  let parent = program;
  for (const segment of pathSegments.slice(0, -1)) parent = getOrCreateNestedCommand(parent, segment);
  const command = parent.command(pathSegments.at(-1) as string).description(definition.description);
  if (definition.aliases?.length) command.aliases([...definition.aliases]);
  for (const argument of definition.arguments ?? []) command.argument(argument.syntax, argument.description);
  for (const option of definition.options ?? []) {
    if (option.required) {
      command.requiredOption(option.flags, option.description, option.defaultValue);
    } else if (option.defaultValue === undefined) {
      command.option(option.flags, option.description);
    } else {
      command.option(option.flags, option.description, option.defaultValue);
    }
  }

  command.action(async (...received: unknown[]) => {
    const invokingCommand = received.pop() as Command;
    const args = received.map((value) => String(value));
    const mergedOptions = invokingCommand.optsWithGlobals() as Record<string, unknown>;
    const outputMode = mergedOptions["json"] ? "json" : mergedOptions["ndjson"] ? "ndjson" : "human";
    const context = createCommandContext({
      appName: program.name(),
      ...(typeof mergedOptions["cwd"] === "string" ? { cwd: mergedOptions["cwd"] } : options.cwd ? { cwd: options.cwd } : {}),
      ...(options.env ? { env: options.env } : {}),
      ...(options.signal ? { signal: options.signal } : {}),
      ...(options.io ? { io: options.io } : {}),
      outputMode,
      quiet: Boolean(mergedOptions["quiet"]),
      verbose: Boolean(mergedOptions["verbose"]),
      ...((options.argv ?? process.argv.slice(2)).includes("--no-color") ? { color: false } : {})
    });

    const result = await definition.action({ context, args, options: mergedOptions });
    if (result === undefined) return;

    if (result !== null && typeof result === "object" && ("data" in result || "message" in result || "exitCode" in result)) {
      const commandResult = result as { data?: unknown; message?: string; exitCode?: number };
      if (commandResult.message) context.reporter.success(commandResult.message);
      if (commandResult.data !== undefined) context.reporter.data(commandResult.data);
      if (commandResult.exitCode !== undefined) program.setOptionValue("ethermExitCode", commandResult.exitCode);
      return;
    }

    context.reporter.data(result);
  });
}

export function createCli(definition: CliDefinition, options: RunCliOptions = {}): Command {
  const program = new Command();
  program
    .name(definition.name)
    .description(definition.description)
    .version(definition.version)
    .showHelpAfterError()
    .showSuggestionAfterError()
    .exitOverride();

  program
    .option("-q, --quiet", "Only print errors and requested data")
    .option("-v, --verbose", "Print diagnostic details")
    .option("--json", "Emit JSON output")
    .option("--ndjson", "Emit newline-delimited JSON output")
    .option("--no-color", "Disable ANSI colors")
    .option("-C, --cwd <path>", "Run as if started in this directory");

  for (const command of definition.commands) addCommand(program, command, options);

  program
    .command("completion <shell>")
    .description("Print shell completion setup (bash, zsh, or fish)")
    .action((shell: string) => {
      if (!["bash", "zsh", "fish"].includes(shell)) {
        throw new EthermError(`Unsupported completion shell: ${shell}`, {
          code: "CLI_UNSUPPORTED_SHELL",
          hint: "Choose one of: bash, zsh, fish."
        });
      }
      const commandNames = definition.commands.map((entry) => entry.command.split(" ")[0] ?? entry.command);
      const output = createCompletionScript(shell as CompletionShell, definition.name, [...new Set(commandNames)]);
      (options.io?.stdout ?? process.stdout).write(output);
    });

  return program;
}

export async function runCli(definition: CliDefinition, options: RunCliOptions = {}): Promise<number> {
  const program = createCli(definition, options);
  const io = options.io ?? { stdin: process.stdin, stdout: process.stdout, stderr: process.stderr };
  const argv = [...(options.argv ?? process.argv.slice(2))];
  const fallbackContext = createCommandContext({
    appName: definition.name,
    ...(options.cwd ? { cwd: options.cwd } : {}),
    ...(options.env ? { env: options.env } : {}),
    ...(options.signal ? { signal: options.signal } : {}),
    io,
    outputMode: argv.includes("--json") ? "json" : argv.includes("--ndjson") ? "ndjson" : "human",
    quiet: argv.includes("--quiet") || argv.includes("-q"),
    verbose: argv.includes("--verbose") || argv.includes("-v"),
    ...(argv.includes("--no-color") ? { color: false } : {})
  });

  program.configureOutput({
    writeOut: (message) => io.stdout.write(message),
    writeErr: (message) => io.stderr.write(message)
  });

  try {
    await program.parseAsync(argv, { from: "user" });
    return Number(program.getOptionValue("ethermExitCode") ?? 0);
  } catch (error) {
    if (error instanceof CommanderError) return error.exitCode;

    const diagnostic = toErrorDiagnostic(error);
    fallbackContext.reporter.error(`${diagnostic.message}${diagnostic.code ? ` [${diagnostic.code}]` : ""}`);
    if (diagnostic.hint) fallbackContext.reporter.info(`Hint: ${diagnostic.hint}`);
    if (diagnostic.docsUrl) fallbackContext.reporter.info(`Docs: ${diagnostic.docsUrl}`);
    if (error instanceof Error && fallbackContext.verbose && error.stack) {
      io.stderr.write(`${error.stack}\n`);
    }
    return diagnostic.exitCode;
  }
}
