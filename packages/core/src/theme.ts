import type { ThemeTokens } from "./types.js";

/** A restrained dark-terminal preset inspired by modern agent CLIs. */
export const defaultTheme: ThemeTokens = {
  colors: {
    background: "#0B0D0C",
    surface: "#121714",
    border: "#29332E",
    text: "#E7ECE8",
    muted: "#8E9A92",
    primary: "#39C978",
    success: "#39C978",
    warning: "#E9B44C",
    danger: "#EF6A6A",
    info: "#77A9FF"
  },
  symbols: {
    success: "✓",
    warning: "!",
    error: "×",
    info: "›",
    bullet: "•",
    branch: "└─",
    vertical: "│",
    horizontal: "─",
    spinner: ["◐", "◓", "◑", "◒"]
  }
};

export type ThemeOverrides = {
  colors?: Partial<ThemeTokens["colors"]>;
  symbols?: Partial<ThemeTokens["symbols"]>;
};

export function resolveTheme(overrides: ThemeOverrides = {}): ThemeTokens {
  return {
    colors: { ...defaultTheme.colors, ...overrides.colors },
    symbols: { ...defaultTheme.symbols, ...overrides.symbols }
  };
}

export function resolveSymbols(theme: ThemeTokens = defaultTheme, unicode = true): ThemeTokens["symbols"] {
  if (unicode) return theme.symbols;
  return {
    success: "OK",
    warning: "!",
    error: "X",
    info: ">",
    bullet: "*",
    branch: "|-",
    vertical: "|",
    horizontal: "-",
    spinner: ["|", "/", "-", "\\"]
  };
}
