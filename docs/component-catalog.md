# Component catalogue

The catalogue is the product contract for the shared terminal design system. “Implemented” means a working export exists in this foundation release. “Planned” is a scope definition, not a claim that code is already present.

## Implemented in 0.1.3

| Component | Package | Purpose |
|---|---|---|
| `AppShell` | `@etherm/tui-react` | Fixed header, independently scrollable content, fixed prompt and footer slots |
| `ScrollArea` | `@etherm/tui-react` | Clipped vertical/horizontal viewport with optional sticky scrolling |
| `ActionButton` | `@etherm/tui-react` | Hover-aware mouse action surface |
| `Panel` | `@etherm/tui-react` | Bordered content surface |
| `Badge` | `@etherm/tui-react` | Semantic status label |
| `KeyHint` / `KeyHints` | `@etherm/tui-react` | Keyboard affordance |
| `ProgressBar` | `@etherm/tui-react` | Progress visualization |
| `ActivityFeed` | `@etherm/tui-react` | Conversation, tool and system activity |
| `PromptBar` | `@etherm/tui-react` | Keyboard input and submit |
| `SplitPane` | `@etherm/tui-react` | Two-region layout |
| `Metric` | `@etherm/tui-react` | Compact KPI |
| `Alert` | `@etherm/tui-react` | Information, warning and error message |
| `EmptyState` | `@etherm/tui-react` | Empty data guidance |
| `DataTable` | `@etherm/tui-react` | Basic tabular output |
| `Divider` | `@etherm/tui-react` | Region separator |
| `ThemeProvider` | `@etherm/tui-react` | Theme context |
| `Reporter` / `renderTable` | `@etherm/core` | CLI output and tabular rendering |
| `EthermError` | `@etherm/core` | Actionable error contract |
| `createProcessSignalScope` | `@etherm/core` | Signal-to-abort bridge |

## Planned component families

### Layout and navigation

`Stack`, `Inline`, `Grid`, `Tabs`, `TabPanel`, `Accordion`, `Breadcrumbs`, `CommandPalette`, `Menu`, `Tree`, `VirtualList`, `ResizableSplitPane`.

### Inputs and selection

`TextInput`, `TextArea`, `SearchInput`, `Select`, `MultiSelect`, `Autocomplete`, `Checkbox`, `RadioGroup`, `Toggle`, `Slider`, `DateInput`, `FilePicker`, `FormField`, `ValidationMessage`.

### Feedback and activity

`Spinner`, `Progress`, `TaskList`, `TaskGroup`, `Toast`, `AlertDialog`, `ConfirmDialog`, `StatusLine`, `LogViewer`, `EventTimeline`, `NotificationCenter`.

### Data and developer tooling

`DataTable` with sorting/filtering, `KeyValueList`, `CodeViewer`, `DiffViewer`, `Markdown`, `SyntaxHighlight`, `FileTree`, `GitStatus`, `TraceViewer`, `ResourceMonitor`, `BarChart`, `Sparkline`.

### CLI helpers

`table`, `keyValue`, `summary`, `step`, `task`, `progress`, `spinner`, `confirm`, `prompt`, `errorPanel`, `nextStep`, `shellCompletion`, `configLoader`, `logger`, `diagnosticReporter`.

## Acceptance contract for new components

Every interactive component must include:

- controlled value/state API when state is meaningful;
- keyboard navigation and an explicit focus model;
- empty, loading, disabled, error and cancellation behavior;
- terminal resizing and narrow-width behavior;
- Unicode and ASCII-safe rendering;
- deterministic test coverage using a test renderer or memory streams;
- semantic theme tokens only; no hard-coded presentation values outside the token layer;
- accessible labels and clear shortcut hints.


## Interaction and scrolling contract

- Long-form activity and log content must live inside `ScrollArea` or another bounded scroll container; never let intrinsic content height push fixed controls off-screen.
- `AppShell` reserves its `input` and `footer` slots outside the scroll viewport. Place a `PromptBar` in `input`, not in the scrollable children.
- Text content should use word wrapping and `minWidth={0}` on flex children that need to shrink.
- `ActionButton` responds to left mouse-button presses and hover. `mountTui()` enables mouse input and pointer movement by default; set `useMouse: false` for keyboard-only sessions. Provide an equivalent keyboard shortcut or prompt command for every important pointer action. ScrollBox is focusable by default; click the scroll area to focus it before using Page Up/Down or Home/End.
- OpenTUI handles mouse input when supported by the terminal; mouse protocols and pointer feedback vary by terminal emulator.
- A focused `ScrollArea` supports arrow keys, Page Up/Down, Home/End; the mouse wheel scrolls the viewport.
