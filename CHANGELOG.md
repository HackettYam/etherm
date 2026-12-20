# Changelog

## 0.2.0 — Rebrand to Etherm

- Renamed the framework and workspace from Termforge to Etherm.
- Renamed package scope from `@termforge/*` to `@etherm/*`.
- Renamed `TermforgeError` to `EthermError` and `useTermforgeTheme` to `useEthermTheme`.
- Renamed the internal Commander exit-code option to `ethermExitCode`.
- Updated examples, documentation, component catalogue, runtime diagnostics and license attribution.
- Etherm remains a terminal-focused companion to Ether UI; it does not depend on the web Design System runtime.

## 0.1.3 — TUI interaction and layout hardening

- Fixed CLI test stream collection so multi-write command output is fully asserted; the CLI runtime already emitted both the result message and structured data.
- Corrected compact table separator spacing so columns align with two-cell gutters.
- Added `ScrollArea`, backed by OpenTUI `scrollbox`, with bounded flex layout, vertical/horizontal scrolling and optional sticky-to-bottom behavior.
- Updated `AppShell` with independent fixed `input` and `footer` slots; header, prompt and footer no longer scroll away with the content.
- Hardened `ActivityFeed` for narrow terminals and long content with word wrapping, minimum-width constraints and non-shrinking activity rows.
- Added `ActionButton` with hover and mouse-press interactions.
- Made `PromptBar` a controlled input that clears after successful submission while preserving the optional `onInput` callback.
- Styled scrollbars from semantic theme tokens and documented mouse-wheel plus focused keyboard scrolling.
- Reworked the TUI example into an interactive local showcase with help, status, inspect, long-history and clear actions, keyboard shortcuts, responsive layout and scrollable history.
- Updated the component catalogue and usage documentation.

## 0.1.2

- Corrected strict TypeScript index-signature access in the CLI.
- Aligned OpenTUI React component props with OpenTUI 0.9.18.

## 0.1.1

- Declared Node.js type dependencies explicitly in Node-facing packages.
- Corrected terminal input and output stream contracts.

## 0.1.0

- Initial modular CLI/TUI framework foundation.
