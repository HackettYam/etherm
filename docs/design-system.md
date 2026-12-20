# CLI / TUI design system

## Visual direction

The default `agent-console` direction uses a near-black background, restrained graphite borders, warm off-white text, muted supporting text, and a single green accent for primary progress and success. It follows the visual grammar of contemporary developer CLIs: compact but not cramped, hierarchical activity, visible tool states, and a stable command input area.

The Qoder reference is treated as a pattern reference, not a visual clone: greeting/context header; concise onboarding tips; prompt/response flow; collapsible or grouped tool activity; command labels; nested output; status markers; persistent input affordances.

## Design principles translated into the framework

The CLI layer turns the reference principles into implementation conventions:

| Principle | Etherm mechanism |
|---|---|
| Follow familiar conventions | Commander-based command tree, short/long flags and standard exit codes |
| Make help discoverable | Generated `--help`, `--version`, usage and invalid-command suggestions |
| Show progress for long work | Clack spinner, progress and task primitives exposed by `@etherm/prompts` |
| Acknowledge actions | Reporter levels (`info`, `success`, `warn`, `error`) and machine-readable events |
| Make errors recoverable | `EthermError` carries a stable code, hint, documentation URL and exit code |
| Make output skimmable | Concise human output, aligned tables, grouped activity and semantic status labels |
| Suggest a next action | Recipe guidance encourages explicit follow-up hints and actionable error recovery |
| Ask for missing required information | Clack prompts with defaults, validation and cancellation guards |
| Make cancellation safe | `AbortSignal`, signal scopes, prompt cancellation and idempotent TUI cleanup |
| Prefer explicit flags for automation | Typed option definitions, `--cwd`, `--quiet`, `--json`, `--ndjson` and `--no-color` |

The interaction and visual rules also follow terminal-native constraints: text is measured in character cells, metadata is visually subordinate, and status is communicated with both text and symbols rather than color alone. Keep the default theme subdued and reserve the accent for active or successful states.

## Semantic tokens

The default tokens are in `packages/core/src/theme.ts`:

| Token | Default | Usage |
|---|---|---|
| `background` | `#0B0D0C` | Full-screen surface |
| `surface` | `#121714` | Nested panel |
| `border` | `#29332E` | Separators and outlines |
| `text` | `#E7ECE8` | Primary content |
| `muted` | `#8E9A92` | Metadata, timestamps, helper text |
| `primary` | `#39C978` | Focus, active action, progress |
| `success` | `#39C978` | Successful state |
| `warning` | `#E9B44C` | Recoverable warning |
| `danger` | `#EF6A6A` | Destructive/error state |
| `info` | `#77A9FF` | Neutral information |

Do not use color as the only indicator. Pair status color with a symbol and readable label. Provide an ASCII fallback for custom glyph sets when `capabilities.unicode` is false.

## Spatial system

Terminal layout is measured in cells rather than pixels. Use a one-cell baseline:

- 1 cell: inline spacing, compact controls;
- 2 cells: section separation;
- 3–4 cells: major region separation;
- keep horizontal alignment column-based;
- use a monospaced font assumption and avoid decorative text wrapping that breaks alignment.

Prefer a small number of spacing levels. Keep panels, tables, trees, logs and progress rows aligned to the same columns.

## Typography and density

- Use normal weight for body output; bold is reserved for headings, active selection and important values.
- Use dim/muted styling for timestamps, paths, IDs and explanatory metadata.
- Keep paragraphs short; prefer lists, summaries and progressive disclosure.
- Allow compact, comfortable and spacious density presets in the full theme API as it expands.
- Respect terminal width and wrap long paths, stack traces and tool output deliberately.

## Interaction states

Every interactive component must define: idle, focused, selected, disabled, pending, success, warning, error, and cancelled states where applicable.

Keyboard behavior must be predictable:

- `↑` / `↓`: move selection;
- `Enter`: confirm or submit;
- `Esc`: dismiss or go back;
- `Tab` / `Shift+Tab`: move focus;
- `Ctrl+C`: cancel current work and restore terminal state;
- show contextual shortcut hints near the interaction.

## CLI output hierarchy

1. outcome or current state;
2. concise summary;
3. relevant details (paths, IDs, counts, duration);
4. next best action;
5. optional verbose diagnostics.

Use a small, stable icon set. Never animate a spinner when stderr/stdout is redirected or the process is running in CI.
