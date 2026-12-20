import { describe, expect, it } from "vitest";
import { defaultTheme, resolveSymbols, resolveTheme } from "./theme.js";

describe("theme helpers", () => {
  it("merges partial semantic tokens without losing defaults", () => {
    const theme = resolveTheme({ colors: { primary: "#abcdef" }, symbols: { success: "PASS" } });
    expect(theme.colors.primary).toBe("#abcdef");
    expect(theme.colors.text).toBe(defaultTheme.colors.text);
    expect(theme.symbols.success).toBe("PASS");
    expect(theme.symbols.warning).toBe(defaultTheme.symbols.warning);
  });

  it("provides ASCII-safe symbols", () => {
    const symbols = resolveSymbols(defaultTheme, false);
    expect(symbols.success).toBe("OK");
    expect(symbols.branch).toBe("|-");
    expect(symbols.spinner).toEqual(["|", "/", "-", "\\"]);
  });
});
