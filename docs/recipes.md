# Recipes and conventions

## Keep command handlers thin

A command handler should parse intent, call an application service, and report its result. Avoid coupling domain operations to Commander or TUI components.

## Ask only when necessary

When stdin is interactive, use prompts to fill in missing non-dangerous values. Prefer sensible defaults. When stdin is not interactive, fail with a useful explanation or require explicit flags. Never prompt inside a CI job.

## Protect destructive actions

For destructive operations, default confirmation to `false`, show the target path/resource and the impact, and make cancellation a safe no-op. Treat `--yes` or `--force` as explicit user consent only when the CLI documents its scope.

## Make output scriptable

Keep human summaries on stderr when the command emits machine data on stdout. JSON output must remain valid JSON without banners, spinners, color codes or incidental logging mixed into stdout.

## Report actionable errors

Use `EthermError` with a stable code, a concise explanation, an optional recovery hint, and optional documentation URL. Do not leak secrets, tokens, full environment dumps or raw backend stack traces by default.

## Support graceful cancellation

Long-running commands must observe `context.signal`, stop child work, release file handles and restore terminal state. Do not call `process.exit()` from reusable package code.

## Use one service layer for CLI and TUI

A CLI subcommand and a TUI action that perform the same operation should invoke the same service. Keep UI state separate from durable domain state.
