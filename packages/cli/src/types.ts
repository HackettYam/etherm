import type { CommandContext, CommandResult, MaybePromise } from "@etherm/core";

export interface CliArgumentDefinition {
  syntax: string;
  description: string;
}

export interface CliOptionDefinition {
  flags: string;
  description: string;
  defaultValue?: string | boolean;
  required?: boolean;
}

export interface CliActionInput {
  context: CommandContext;
  args: readonly string[];
  options: Readonly<Record<string, unknown>>;
}

export interface CliCommandDefinition {
  /** Commander command path, e.g. "project create". */
  command: string;
  description: string;
  aliases?: readonly string[];
  arguments?: readonly CliArgumentDefinition[];
  options?: readonly CliOptionDefinition[];
  action(input: CliActionInput): MaybePromise<CommandResult | unknown | void>;
}

export interface CliDefinition {
  name: string;
  description: string;
  version: string;
  commands: readonly CliCommandDefinition[];
}

export interface RunCliOptions {
  argv?: readonly string[];
  cwd?: string;
  env?: NodeJS.ProcessEnv;
  io?: CommandContext["io"];
  signal?: AbortSignal;
}
