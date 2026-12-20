import type { ReactNode } from "react";
import { createCliRenderer } from "@opentui/core";
import { createRoot } from "@opentui/react";

export interface MountTuiOptions {
  exitOnCtrlC?: boolean;
  /** Mouse input is enabled by default; set false for strict keyboard-only sessions. */
  useMouse?: boolean;
  /** Enable pointer movement events used by hover-aware components. */
  enableMouseMovement?: boolean;
}

export interface MountedTui {
  dispose(): void;
}

/** Mounts an OpenTUI React tree and provides deterministic renderer cleanup. */
export async function mountTui(element: ReactNode, options: MountTuiOptions = {}): Promise<MountedTui> {
  const renderer = await createCliRenderer({
    exitOnCtrlC: options.exitOnCtrlC ?? true,
    useMouse: options.useMouse ?? true,
    enableMouseMovement: options.enableMouseMovement ?? true
  });
  let root: ReturnType<typeof createRoot> | undefined;
  let disposed = false;

  try {
    root = createRoot(renderer);
    root.render(element);
  } catch (error) {
    try {
      root?.unmount();
    } finally {
      renderer.destroy();
    }
    throw error;
  }

  const mountedRoot = root;
  if (!mountedRoot) {
    renderer.destroy();
    throw new Error("OpenTUI React root failed to initialize.");
  }

  return {
    dispose() {
      if (disposed) return;
      disposed = true;
      try {
        mountedRoot.unmount();
      } finally {
        renderer.destroy();
      }
    }
  };
}
