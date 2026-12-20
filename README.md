# Etherm

**Etherm** is a modular TypeScript toolkit for building command-line applications and interactive terminal interfaces. It provides a shared runtime, typed command definitions, structured output, prompt adapters, reusable TUI primitives, and test utilities without forcing every application into one rendering model.

> **Ether ecosystem:** `ether-ui` is the web Design System; `etherm` is its terminal-focused companion for CLI and TUI applications. They share a design philosophy, but remain independent packages and runtimes.

> Current package version: `0.2.0` — the renamed Etherm release. It retains the scroll-safe TUI layout, fixed input/footer slots, mouse-aware actions and interactive showcase from `0.1.3`. The CLI runtime and initial TUI component set are implemented; the expanded widget catalogue is tracked in `docs/component-catalog.md`.

## Naming and migration

The framework was previously named **Termforge**. In `0.2.0`, all workspace packages moved from `@termforge/*` to `@etherm/*`. Public branded symbols were renamed as well:

| Previous name | Etherm name |
|---|---|
| `@termforge/core` | `@etherm/core` |
| `@termforge/cli` | `@etherm/cli` |
| `@termforge/prompts` | `@etherm/prompts` |
| `@termforge/tui-react` | `@etherm/tui-react` |
| `@termforge/testing` | `@etherm/testing` |
| `TermforgeError` | `EthermError` |
| `useTermforgeTheme` | `useEthermTheme` |

Update workspace dependencies and imports when migrating. The rename does not change the CLI, prompt or TUI behavior.

## Design goals

- **CLI-first conventions:** predictable commands, short flags, discoverable help, safe defaults, and explicit exit behavior.
- **Progressive interaction:** scripts and CI can use non-interactive commands; prompts and TUI are opt-in.
- **Renderer independence:** shared domain and command context do not depend on React or OpenTUI.
- **Useful feedback:** every action should expose its outcome; errors should explain the problem and a recovery hint.
- **Keyboard-first TUI:** visible focus, shortcuts, cancellation, and clear selection states.
- **Machine-readable output:** JSON and NDJSON are first-class output modes.
- **Terminal resilience:** color, Unicode, dimensions, and interactivity are capabilities, not assumptions.
- **Reuse over reinvention:** Commander handles command parsing, Clack handles prompt interaction, and OpenTUI handles the native TUI renderer.

## Packages

| Package | Responsibility | Status |
|---|---|---|
| `@etherm/core` | Command context, terminal capabilities, reporting, themes, errors, cancellation | Implemented |
| `@etherm/cli` | Typed command registry, nested commands, help, flags, JSON/NDJSON, shell completion scripts | Implemented |
| `@etherm/prompts` | Validated interactive prompts, selection, autocomplete, progress and task flows through Clack | Implemented as a facade |
| `@etherm/tui-react` | OpenTUI React runtime, theme provider, scroll-safe layouts, action controls, activity feed and prompt primitives | Initial component set implemented |
| `@etherm/testing` | In-memory terminal I/O for isolated tests | Implemented |

## Requirements

- Node.js `>=26.4.0` for the complete workspace and OpenTUI adapter.
- ESM-only runtime.
- pnpm `12.30.1` workspaces.
- TypeScript 7.x.
- React `>=19.2` for the TUI React adapter.

The core and CLI packages declare Node.js `>=22.12.0`, but the complete workspace targets Node.js 26.4 or later. OpenTUI's Node runtime currently requires ESM and `--experimental-ffi`; use the matching native artifact for the target OS/architecture/libc. Bun is also supported by OpenTUI, but this starter standardizes on Node.js.

## Install the workspace

```bash
pnpm install
pnpm build
pnpm test
pnpm typecheck
```

## Build a CLI

```ts
import { runCli } from "@etherm/cli";

const exitCode = await runCli({
  name: "acme",
  version: "1.0.0",
  description: "Acme workspace tools",
  commands: [
    {
      command: "project create",
      description: "Create a project",
      options: [
        { flags: "-n, --name <name>", description: "Project name", required: true },
        { flags: "-t, --template <template>", description: "Project template", defaultValue: "basic" }
      ],
      action: async ({ context, options }) => {
        context.reporter.info(`Creating ${String(options["name"])} using ${String(options["template"])}…`);
        // Call the application service here. Keep business logic outside the CLI adapter.
        context.reporter.success("Project created.");
      }
    }
  ]
});

process.exitCode = exitCode;
```

The runtime adds global flags: `--help`, `--version`, `--quiet`, `--verbose`, `--json`, `--ndjson`, `--no-color`, and `--cwd`. The `completion` command prints basic Bash, Zsh, or Fish command completions.

Run the example:

```bash
pnpm --filter @etherm/example-cli dev -- hello Ada
pnpm --filter @etherm/example-cli dev -- hello Ada --json
pnpm --filter @etherm/example-cli dev -- --help
```

## Build an interactive TUI

```tsx
import { AppShell, Panel, ActivityFeed, PromptBar, ThemeProvider, mountTui } from "@etherm/tui-react";

function App() {
  return (
    <ThemeProvider>
      <AppShell
        title="ACME"
        subtitle="Workspace session"
        status="Ready"
        input={<PromptBar onSubmit={(value) => console.log(value)} />}
      >
        <Panel title="Activity">
          <ActivityFeed items={[
            { id: "1", kind: "assistant", title: "Inspecting workspace", status: "running" },
            { id: "2", kind: "tool", title: "Read package.json", status: "success" }
          ]} />
        </Panel>
      </AppShell>
    </ThemeProvider>
  );
}

await mountTui(<App />);
```

Run the example TUI on a supported Node.js 26 runtime:

```bash
pnpm --filter @etherm/example-tui dev
```

The `AppShell` keeps its header, `input` slot and footer fixed while its main content scrolls. Use `ScrollArea` for other bounded content regions and `ActionButton` for mouse-aware actions with keyboard alternatives. `mountTui()` enables mouse input and pointer movement by default; pass `useMouse: false` for a keyboard-only session. OpenTUI scroll containers support wheel scrolling and keyboard navigation when focused; click the scrollable content to focus it, then use Page Up/Down or Home/End. Scrollbars inherit the muted and surface theme tokens. The `mountTui` helper owns the renderer and exposes an idempotent `dispose()` method. Applications that manage their own renderer should still call `renderer.destroy()` on every shutdown path. `ProgressBar` and `ActivityFeed` accept `unicode={false}` for conservative terminal environments. The package also re-exports OpenTUI's `useKeyboard`, `useTerminalDimensions`, `useOnResize`, `useFocus`, `useBlur`, and `usePaste` hooks for keyboard-first, resize-aware experiences.

## Prompts

```ts
import { confirmDestructiveAction, select, text, isCancel } from "@etherm/prompts";

const name = await text({ message: "Workspace name" });
if (isCancel(name)) return;

const mode = await select({
  message: "Choose a mode",
  options: [
    { value: "safe", label: "Safe" },
    { value: "fast", label: "Fast" }
  ]
});
if (isCancel(mode)) return;

const proceed = await confirmDestructiveAction("Overwrite existing files?");
if (!proceed) return;
```

Use prompts only when stdin is interactive. In scripts and CI, require explicit flags or provide documented defaults rather than blocking for input.

## Testing

`@etherm/testing` exposes `createMemoryTerminal()` for command and reporter tests. Pure command logic should be tested without a renderer; use OpenTUI's testing utilities for TUI rendering and interaction tests.

## Design references

- [10 design principles for delightful CLIs — Atlassian](https://www.atlassian.com/blog/jira-service-management/10-design-principles-for-delightful-clis)
- [Designing for the Command Line Interface](https://yannglt.com/writing/designing-for-command-line-interface)
- [Qoder CLI visual reference](https://img.alicdn.com/imgextra/i2/O1CN01e1Pz3L1TAggPlt1G5_!!6000000002342-0-tps-2115-1410.jpg)

The reference principles and their corresponding framework conventions are mapped in [the design-system guide](docs/design-system.md).

## Documentation

- [Architecture](docs/architecture.md)
- [CLI and TUI design system](docs/design-system.md)
- [Component catalogue and implementation status](docs/component-catalog.md)
- [Recipes and conventions](docs/recipes.md)

## License

MIT. Third-party dependencies retain their own licenses.


## TypeScript and Node.js types

The Node-facing packages declare `@types/node` directly so strict pnpm installations do not depend on ambient type discovery from the workspace root. The shared TypeScript configuration explicitly loads the Node type library. `TerminalIO.stdin` is typed as a readable terminal input with an optional `isTTY` capability, while `stdout` and `stderr` retain the Node `Writable` contract.

For a clean workspace install, use `pnpm install` before running `pnpm build`.
