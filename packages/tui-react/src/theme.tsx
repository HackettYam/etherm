import { createContext, useContext, type ReactNode } from "react";
import { defaultTheme, resolveTheme } from "@etherm/core";
import type { ThemeOverrides, ThemeTokens } from "@etherm/core";

const ThemeContext = createContext<ThemeTokens>(defaultTheme);

export interface ThemeProviderProps {
  children: ReactNode;
  theme?: ThemeOverrides;
}

export function ThemeProvider({ children, theme }: ThemeProviderProps) {
  return <ThemeContext.Provider value={resolveTheme(theme)}>{children}</ThemeContext.Provider>;
}

export function useEthermTheme(): ThemeTokens {
  return useContext(ThemeContext);
}
