import { useState, type ReactNode } from "react";
import { TextAttributes } from "@opentui/core";
import { useEthermTheme } from "./theme.js";

export interface AppShellProps {
  title: string;
  subtitle?: string;
  status?: string;
  /** Fixed slot rendered below the scrollable content (typically a PromptBar). */
  input?: ReactNode;
  /** Fixed footer slot for shortcuts or session metadata. */
  footer?: ReactNode;
  children: ReactNode;
}

/**
 * Full-screen application frame. Header, input and footer stay fixed while the
 * main content scrolls independently as it grows.
 */
export function AppShell({ title, subtitle, status = "Ready", input, footer, children }: AppShellProps) {
  const theme = useEthermTheme();
  return (
    <box
      flexDirection="column"
      width="100%"
      height="100%"
      minWidth={0}
      minHeight={0}
      padding={1}
      gap={1}
      backgroundColor={theme.colors.background}
    >
      <box flexDirection="row" flexWrap="wrap" justifyContent="space-between" alignItems="center" gap={1} flexShrink={0} minWidth={0}>
        <box flexDirection="column" gap={0} minWidth={0}>
          <text fg={theme.colors.primary} attributes={TextAttributes.BOLD} wrapMode="word">{title}</text>
          {subtitle ? <text fg={theme.colors.muted} wrapMode="word">{subtitle}</text> : null}
        </box>
        <text fg={theme.colors.success} wrapMode="word">● {status}</text>
      </box>
      <box height={1} width="100%" flexShrink={0} backgroundColor={theme.colors.border} />
      <ScrollArea flexGrow={1} sticky>
        {children}
      </ScrollArea>
      {input ? <box width="100%" minWidth={0} flexShrink={0}>{input}</box> : null}
      {footer ? (
        <box
          width="100%"
          minWidth={0}
          flexDirection="row"
          flexWrap="wrap"
          justifyContent="space-between"
          border={true}
          borderStyle="single"
          borderColor={theme.colors.border}
          padding={1}
          flexShrink={0}
        >
          {footer}
        </box>
      ) : null}
    </box>
  );
}

export interface ScrollAreaProps {
  children: ReactNode;
  /** Grow within the parent; defaults to 1. */
  flexGrow?: number;
  /** Keep new content in view until the reader scrolls away from the bottom. */
  sticky?: boolean;
  /** Enable horizontal scrolling in addition to vertical scrolling. */
  horizontal?: boolean;
}

/** Scrollable, clipped viewport with a list-layout content tree. */
export function ScrollArea({ children, flexGrow = 1, sticky = false, horizontal = false }: ScrollAreaProps) {
  const theme = useEthermTheme();
  return (
    <scrollbox
      width="100%"
      minWidth={0}
      minHeight={0}
      flexGrow={flexGrow}
      flexBasis={0}
      scrollY={true}
      scrollX={horizontal}
      stickyScroll={sticky}
      {...(sticky ? { stickyStart: "bottom" as const } : {})}
      contentOptions={{ layoutMode: "list" }}
      scrollbarOptions={{
        trackOptions: {
          foregroundColor: theme.colors.muted,
          backgroundColor: theme.colors.surface
        }
      }}
    >
      <box width="100%" minWidth={0} flexDirection="column" gap={1} flexShrink={0}>
        {children}
      </box>
    </scrollbox>
  );
}

export interface PanelProps {
  title?: string;
  children: ReactNode;
  flexGrow?: number;
  borderColor?: string;
}

export function Panel({ title, children, flexGrow = 0, borderColor }: PanelProps) {
  const theme = useEthermTheme();
  return (
    <box
      flexDirection="column"
      width="100%"
      minWidth={0}
      gap={1}
      padding={1}
      border={true}
      borderStyle="rounded"
      borderColor={borderColor ?? theme.colors.border}
      {...(title !== undefined ? { title } : {})}
      flexGrow={flexGrow}
    >
      {children}
    </box>
  );
}

export type BadgeTone = "neutral" | "success" | "warning" | "danger" | "info";

export interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
}

export function Badge({ children, tone = "neutral" }: BadgeProps) {
  const theme = useEthermTheme();
  const colors: Record<BadgeTone, string> = {
    neutral: theme.colors.muted,
    success: theme.colors.success,
    warning: theme.colors.warning,
    danger: theme.colors.danger,
    info: theme.colors.info
  };
  return (
    <box border={true} borderStyle="single" borderColor={colors[tone]} padding={0} minWidth={0}>
      <text fg={colors[tone]} wrapMode="word">{children}</text>
    </box>
  );
}

export interface KeyHintProps {
  keys: string;
  label: string;
}

export function KeyHint({ keys, label }: KeyHintProps) {
  const theme = useEthermTheme();
  return (
    <box flexDirection="row" flexWrap="wrap" minWidth={0} gap={1} alignItems="center">
      <text fg={theme.colors.primary} attributes={TextAttributes.BOLD}>{`[${keys}]`}</text>
      <text fg={theme.colors.muted} wrapMode="word">{label}</text>
    </box>
  );
}

export interface ActionButtonProps {
  children: ReactNode;
  onPress(): void;
  tone?: BadgeTone;
  disabled?: boolean;
}

/** Mouse-aware action surface. OpenTUI dispatches a left-button down event for a click. */
export function ActionButton({ children, onPress, tone = "neutral", disabled = false }: ActionButtonProps) {
  const theme = useEthermTheme();
  const [hovered, setHovered] = useState(false);
  const toneColor: Record<BadgeTone, string> = {
    neutral: theme.colors.border,
    success: theme.colors.success,
    warning: theme.colors.warning,
    danger: theme.colors.danger,
    info: theme.colors.info
  };

  return (
    <box
      width="100%"
      minWidth={0}
      border={true}
      borderStyle="rounded"
      borderColor={disabled ? theme.colors.border : hovered ? toneColor[tone] : theme.colors.border}
      backgroundColor={hovered && !disabled ? theme.colors.surface : theme.colors.background}
      paddingX={1}
      paddingY={0}
      onMouseDown={(event) => {
        if (!disabled && event.button === 0) {
          event.preventDefault();
          onPress();
        }
      }}
      onMouseOver={() => setHovered(true)}
      onMouseOut={() => setHovered(false)}
    >
      <text
        width="100%"
        wrapMode="word"
        selectable={false}
        fg={disabled ? theme.colors.muted : toneColor[tone]}
        attributes={TextAttributes.BOLD}
      >
        {children}
      </text>
    </box>
  );
}

export interface ProgressBarProps {
  value: number;
  max?: number;
  width?: number;
  label?: string;
  unicode?: boolean;
}

export function ProgressBar({ value, max = 100, width = 24, label, unicode = true }: ProgressBarProps) {
  const theme = useEthermTheme();
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
  const safeValue = Number.isFinite(value) ? value : 0;
  const safeWidth = Math.max(1, Math.floor(Number.isFinite(width) ? width : 24));
  const ratio = Math.max(0, Math.min(1, safeValue / safeMax));
  const filled = Math.round(safeWidth * ratio);
  const full = unicode ? "█" : "#";
  const empty = unicode ? "░" : "-";
  const bar = `${full.repeat(filled)}${empty.repeat(Math.max(0, safeWidth - filled))}`;
  return (
    <box flexDirection="row" flexWrap="wrap" minWidth={0} gap={1}>
      <text fg={theme.colors.primary}>{bar}</text>
      <text fg={theme.colors.muted}>{Math.round(ratio * 100)}%</text>
      {label ? <text fg={theme.colors.text}>{label}</text> : null}
    </box>
  );
}

export type ActivityStatus = "running" | "success" | "warning" | "error" | "pending";
export type ActivityKind = "assistant" | "tool" | "user" | "system";

export interface ActivityItem {
  id: string;
  kind: ActivityKind;
  title: string;
  detail?: string;
  status?: ActivityStatus;
  meta?: string;
}

export interface ActivityFeedProps {
  items: readonly ActivityItem[];
  unicode?: boolean;
}

export function ActivityFeed({ items, unicode = true }: ActivityFeedProps) {
  const theme = useEthermTheme();
  const statusColor: Record<ActivityStatus, string> = {
    running: theme.colors.info,
    success: theme.colors.success,
    warning: theme.colors.warning,
    error: theme.colors.danger,
    pending: theme.colors.muted
  };
  const statusSymbol: Record<ActivityStatus, string> = unicode
    ? { running: "◌", success: "✓", warning: "!", error: "×", pending: "·" }
    : { running: "*", success: "OK", warning: "!", error: "X", pending: "-" };

  return (
    <box flexDirection="column" width="100%" minWidth={0} gap={1}>
      {items.map((item) => {
        const status = item.status ?? "pending";
        const identity = item.kind === "tool" ? "Tool" : item.kind === "assistant" ? "Assistant" : item.kind === "user" ? "You" : "System";
        return (
          <box key={item.id} flexDirection="column" width="100%" minWidth={0} gap={0} flexShrink={0}>
            <box flexDirection="row" flexWrap="wrap" width="100%" minWidth={0} gap={1} alignItems="center">
              <text fg={statusColor[status]}>{statusSymbol[status]}</text>
              <box flexGrow={1} flexBasis={0} minWidth={0}>
                <text width="100%" wrapMode="word" fg={theme.colors.text} attributes={item.kind === "assistant" ? TextAttributes.BOLD : 0}>{item.title}</text>
              </box>
              <text fg={theme.colors.muted} wrapMode="word">· {identity}</text>
            </box>
            {item.meta ? <text width="100%" wrapMode="word" fg={theme.colors.muted}>{item.meta}</text> : null}
            {item.detail ? (
              <box paddingLeft={2} minWidth={0}>
                <text width="100%" wrapMode="word" fg={theme.colors.muted}>{item.detail}</text>
              </box>
            ) : null}
          </box>
        );
      })}
    </box>
  );
}

export interface KeyHintsProps {
  items: readonly KeyHintProps[];
}

export function KeyHints({ items }: KeyHintsProps) {
  return (
    <box flexDirection="row" flexWrap="wrap" minWidth={0} gap={2}>
      {items.map((item) => <KeyHint key={`${item.keys}-${item.label}`} {...item} />)}
    </box>
  );
}

export interface PromptBarProps {
  placeholder?: string;
  onSubmit(value: string): void;
  onInput?(value: string): void;
  disabled?: boolean;
}

/** One-line, keyboard-focusable prompt backed by OpenTUI's native Input renderable. */
export function PromptBar({ placeholder = "Type a command or describe a task…", onSubmit, onInput, disabled = false }: PromptBarProps) {
  const theme = useEthermTheme();
  const [value, setValue] = useState("");

  const handleInput = (nextValue: string) => {
    setValue(nextValue);
    onInput?.(nextValue);
  };

  const handleSubmit = (submittedValue: string) => {
    const nextValue = submittedValue || value;
    if (disabled || !nextValue.trim()) return;
    setValue("");
    onSubmit(nextValue);
  };

  return (
    <box width="100%" minWidth={0} flexShrink={0} border={true} borderStyle="rounded" borderColor={theme.colors.border} padding={1} flexDirection="row" alignItems="center" gap={1}>
      <text fg={theme.colors.primary} attributes={TextAttributes.BOLD}>›</text>
      <input
        flexGrow={1}
        flexBasis={0}
        minWidth={0}
        value={value}
        placeholder={disabled ? "Input disabled" : placeholder}
        focused={!disabled}
        maxLength={disabled ? 0 : 1000}
        onInput={handleInput}
        onSubmit={handleSubmit}
      />
    </box>
  );
}

export interface SplitPaneProps {
  left: ReactNode;
  right: ReactNode;
  direction?: "row" | "column";
  leftGrow?: number;
  rightGrow?: number;
}

export function SplitPane({ left, right, direction = "row", leftGrow = 1, rightGrow = 1 }: SplitPaneProps) {
  const theme = useEthermTheme();
  return (
    <box width="100%" minWidth={0} minHeight={0} flexDirection={direction} flexGrow={1} gap={1}>
      <box flexGrow={leftGrow} flexBasis={0} minWidth={0} flexDirection="column">{left}</box>
      <box flexGrow={rightGrow} flexBasis={0} minWidth={0} flexDirection="column" border={true} borderStyle="single" borderColor={theme.colors.border} padding={1}>{right}</box>
    </box>
  );
}

export interface MetricProps {
  label: string;
  value: string | number;
  detail?: string;
  tone?: BadgeTone;
}

export function Metric({ label, value, detail, tone = "neutral" }: MetricProps) {
  const theme = useEthermTheme();
  const color = tone === "success" ? theme.colors.success
    : tone === "warning" ? theme.colors.warning
      : tone === "danger" ? theme.colors.danger
        : tone === "info" ? theme.colors.info : theme.colors.text;
  return (
    <box flexDirection="column" minWidth={0} gap={0}>
      <text wrapMode="word" fg={theme.colors.muted}>{label}</text>
      <text wrapMode="word" fg={color} attributes={TextAttributes.BOLD}>{String(value)}</text>
      {detail ? <text wrapMode="word" fg={theme.colors.muted}>{detail}</text> : null}
    </box>
  );
}

export interface AlertProps {
  title: string;
  description?: string;
  tone?: Exclude<BadgeTone, "neutral">;
}

export function Alert({ title, description, tone = "info" }: AlertProps) {
  const theme = useEthermTheme();
  const color = tone === "success" ? theme.colors.success
    : tone === "warning" ? theme.colors.warning
      : tone === "danger" ? theme.colors.danger : theme.colors.info;
  return (
    <box width="100%" minWidth={0} border={true} borderStyle="single" borderColor={color} padding={1} flexDirection="column" gap={0}>
      <text width="100%" wrapMode="word" fg={color} attributes={TextAttributes.BOLD}>{title}</text>
      {description ? <text width="100%" wrapMode="word" fg={theme.colors.text}>{description}</text> : null}
    </box>
  );
}

export interface EmptyStateProps {
  title: string;
  description?: string;
  hint?: string;
}

export function EmptyState({ title, description, hint }: EmptyStateProps) {
  const theme = useEthermTheme();
  return (
    <box width="100%" minWidth={0} flexDirection="column" alignItems="center" justifyContent="center" padding={2} gap={1}>
      <text width="100%" wrapMode="word" fg={theme.colors.text} attributes={TextAttributes.BOLD}>{title}</text>
      {description ? <text width="100%" wrapMode="word" fg={theme.colors.muted}>{description}</text> : null}
      {hint ? <text width="100%" wrapMode="word" fg={theme.colors.primary}>{hint}</text> : null}
    </box>
  );
}

export interface DataTableColumn {
  key: string;
  label: string;
  width?: number;
}

export interface DataTableProps {
  columns: readonly DataTableColumn[];
  rows: readonly Readonly<Record<string, string | number>>[];
}

export function DataTable({ columns, rows }: DataTableProps) {
  const theme = useEthermTheme();
  return (
    <box width="100%" minWidth={0} flexDirection="column" gap={0}>
      <box flexDirection="row" flexWrap="wrap" minWidth={0} gap={1}>
        {columns.map((column) => <box key={column.key} width={column.width ?? "auto"} flexGrow={column.width ? 0 : 1} minWidth={0}><text wrapMode="word" fg={theme.colors.muted} attributes={TextAttributes.BOLD}>{column.label}</text></box>)}
      </box>
      <box height={1} width="100%" backgroundColor={theme.colors.border} />
      {rows.map((row, rowIndex) => (
        <box key={String(row[columns[0]?.key ?? "id"] ?? rowIndex)} width="100%" minWidth={0} flexDirection="row" flexWrap="wrap" gap={1}>
          {columns.map((column) => <box key={column.key} width={column.width ?? "auto"} flexGrow={column.width ? 0 : 1} minWidth={0}><text wrapMode="word" fg={theme.colors.text}>{String(row[column.key] ?? "—")}</text></box>)}
        </box>
      ))}
    </box>
  );
}

export function Divider() {
  const theme = useEthermTheme();
  return <box height={1} width="100%" backgroundColor={theme.colors.border} />;
}
