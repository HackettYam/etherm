export interface SignalScope {
  readonly signal: AbortSignal;
  dispose(): void;
}

/** Bridges process termination signals into an AbortSignal without exiting the process. */
export function createProcessSignalScope(
  signals: readonly NodeJS.Signals[] = ["SIGINT", "SIGTERM"]
): SignalScope {
  const controller = new AbortController();
  const handlers = new Map<NodeJS.Signals, () => void>();

  for (const signal of signals) {
    const handler = () => {
      if (!controller.signal.aborted) controller.abort(new Error(`Received ${signal}`));
    };
    handlers.set(signal, handler);
    process.once(signal, handler);
  }

  return {
    signal: controller.signal,
    dispose() {
      for (const [signal, handler] of handlers) process.off(signal, handler);
      handlers.clear();
    }
  };
}

export function throwIfAborted(signal: AbortSignal): void {
  if (signal.aborted) {
    throw signal.reason instanceof Error ? signal.reason : new Error("Operation cancelled");
  }
}
