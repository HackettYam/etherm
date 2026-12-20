export type CompletionShell = "bash" | "zsh" | "fish";

function functionName(commandName: string): string {
  return commandName.replace(/[^a-zA-Z0-9_]/g, "_");
}

function quotePosix(value: string): string {
  return `'${value.replace(/'/g, "'\\''")}'`;
}

function quoteBashDouble(value: string): string {
  return value.replace(/[\\"$`]/g, "\\$&");
}

function quoteFish(value: string): string {
  return `'${value.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;
}

export function createCompletionScript(
  shell: CompletionShell,
  commandName: string,
  commands: readonly string[]
): string {
  const words = [...new Set(["help", "completion", ...commands])].join(" ");
  const fn = functionName(commandName);

  switch (shell) {
    case "bash": {
      const escapedWords = quoteBashDouble(words);
      return `_${fn}_complete() {\n  local cur="\${COMP_WORDS[COMP_CWORD]}"\n  COMPREPLY=( $(compgen -W "${escapedWords}" -- "$cur") )\n}\ncomplete -F _${fn}_complete ${quotePosix(commandName)}\n`;
    }
    case "zsh":
      return `# Add this file to your fpath and run compinit.\n_${fn}() {\n  _describe 'command' ${quotePosix(`(${words})`)}\n}\ncompdef _${fn} ${quotePosix(commandName)}\n`;
    case "fish":
      return `complete -c ${quoteFish(commandName)} -f -a ${quoteFish(words)}\n`;
  }
}
