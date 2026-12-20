import { runCli } from "@etherm/cli";
import { confirmDestructiveAction, intro, outro, text } from "@etherm/prompts";

const exitCode = await runCli({
  name: "forge-demo",
  version: "0.1.2",
  description: "Example application built with Etherm.",
  commands: [
    {
      command: "hello",
      description: "Print a personalized greeting.",
      arguments: [{ syntax: "[name]", description: "Name to greet" }],
      options: [{ flags: "-u, --uppercase", description: "Uppercase the greeting" }],
      action: ({ context, args, options }) => {
        const name = args[0] ?? "developer";
        const message = `Hello, ${name}!`;
        context.reporter.success(options["uppercase"] ? message.toUpperCase() : message);
      }
    },
    {
      command: "init",
      description: "Demonstrate a guided setup flow.",
      action: async ({ context }) => {
        intro("forge-demo setup");
        const projectName = await text({ message: "Project name", placeholder: "my-cli" });
        if (typeof projectName !== "string") return;
        const shouldContinue = await confirmDestructiveAction("Write the starter configuration?");
        if (!shouldContinue) return;
        context.reporter.success(`Ready to scaffold ${projectName}.`);
        outro("Setup flow complete");
      }
    }
  ]
}, { argv: process.argv.slice(2) });

process.exitCode = exitCode;
