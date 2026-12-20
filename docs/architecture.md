# Architecture

## Dependency direction

```text
Application
  ├─ @etherm/cli ───────┐
  ├─ @etherm/prompts    │
  └─ @etherm/tui-react  │
                           ▼
                      @etherm/core
                           ▲
                           │
                   @etherm/testing
```

`core` owns terminal-neutral contracts. The CLI adapter owns argument parsing and process-oriented command behavior. The prompts package delegates interactive questionnaire mechanics to Clack. The TUI adapter delegates layout, input and rendering to OpenTUI React. The testing package supplies memory streams and is not a runtime dependency of applications.

## Core runtime

`CommandContext` is passed to every command handler. It provides:

- application identity and resolved working directory;
- environment and cancellation signal;
- input/output streams;
- terminal capability snapshot;
- structured reporter;
- selected output mode and verbosity settings.

Business logic should live in application services. Do not put filesystem writes, Git operations, network calls, or domain rules inside a Commander action or React component. The CLI and TUI should call the same services.

## Output contract

- `human`: concise, scannable terminal feedback.
- `json`: one JSON value for machine processing.
- `ndjson`: one JSON value per line for event streams and pipelines.

Progress and diagnostic messages in machine modes go to stderr; command data goes to stdout. This keeps shell pipelines predictable.

## Runtime ownership

- A command handler receives an `AbortSignal`; long-running services should observe it.
- The application entrypoint owns `process.exitCode`; library code should not call `process.exit()`.
- A TUI runtime owns terminal state and must destroy the renderer on normal shutdown and setup failure.
- Do not leave raw mode, alternate-screen buffers, cursor visibility, or signal handlers changed after exit.

## Extension model

Future extension points should be explicit interfaces, not global mutable registries:

1. command groups and plugins;
2. input providers and prompt adapters;
3. renderer adapters (`OpenTUI React`, `OpenTUI Core`, other terminal backends);
4. themes and semantic tokens;
5. output serializers;
6. telemetry and lifecycle hooks.

A plugin must declare its command contributions, required capabilities, side effects, and cleanup resources.
