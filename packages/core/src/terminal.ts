import type { ColorLevel, TerminalCapabilities, TerminalIO } from "./types.js";

const ANSI_PATTERN = /\u001B(?:\[[0-?]*[ -/]*[@-~]|\][^\u0007]*(?:\u0007|\u001B\\))/g;
const GRAPHEME_SEGMENTER = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const EXTENDED_PICTOGRAPHIC = /\p{Extended_Pictographic}/u;

function isWideCodePoint(codePoint: number): boolean {
  return codePoint >= 0x1100 && (
    codePoint <= 0x115f || codePoint === 0x2329 || codePoint === 0x232a ||
    (codePoint >= 0x2e80 && codePoint <= 0xa4cf && codePoint !== 0x303f) ||
    (codePoint >= 0xac00 && codePoint <= 0xd7a3) ||
    (codePoint >= 0xf900 && codePoint <= 0xfaff) ||
    (codePoint >= 0xfe10 && codePoint <= 0xfe19) ||
    (codePoint >= 0xfe30 && codePoint <= 0xfe6f) ||
    (codePoint >= 0xff00 && codePoint <= 0xff60) ||
    (codePoint >= 0xffe0 && codePoint <= 0xffe6) ||
    (codePoint >= 0x1f300 && codePoint <= 0x1faff) ||
    (codePoint >= 0x20000 && codePoint <= 0x3fffd)
  );
}

export function stripAnsi(value: string): string {
  return value.replace(ANSI_PATTERN, "");
}

export function detectTerminalCapabilities(
  io: TerminalIO,
  env: NodeJS.ProcessEnv = process.env
): TerminalCapabilities {
  const interactive = Boolean(io.stdin.isTTY && io.stdout.isTTY);
  const forcedColor = env["FORCE_COLOR"];
  const colorDisabled = Object.hasOwn(env, "NO_COLOR") || env["TERM"] === "dumb";
  let colorLevel: ColorLevel = 0;

  if (!colorDisabled && forcedColor !== "0") {
    if (forcedColor !== undefined) {
      const parsed = Number.parseInt(forcedColor, 10);
      colorLevel = parsed >= 3 ? 3 : parsed >= 2 ? 2 : parsed >= 1 ? 1 : 0;
    } else if (io.stdout.isTTY) {
      colorLevel = env["COLORTERM"] === "truecolor" || env["COLORTERM"] === "24bit" ? 3 : 1;
      if (env["TERM"]?.includes("256color")) colorLevel = 2;
    }
  }

  const unicode = env["TERM"] !== "dumb" && env["TERM"] !== "vt100";
  const hyperlinks = Boolean(interactive && (env["TERM_PROGRAM"] || env["WT_SESSION"] || env["KONSOLE_VERSION"]));

  return {
    interactive,
    colorLevel,
    unicode,
    hyperlinks,
    width: io.stdout.columns ?? 80,
    height: io.stdout.rows ?? 24
  };
}

export function ansi(code: number, value: string, enabled = true): string {
  return enabled ? `\u001B[${code}m${value}\u001B[0m` : value;
}

/** Measures terminal cells rather than UTF-16 code units, including CJK and emoji graphemes. */
export function visibleLength(value: string): number {
  let width = 0;
  for (const { segment } of GRAPHEME_SEGMENTER.segment(stripAnsi(value))) {
    const codePoints = [...segment].map((character) => character.codePointAt(0) ?? 0);
    const hasVisibleCodePoint = codePoints.some((codePoint) =>
      codePoint !== 0x200d && !(codePoint >= 0xfe00 && codePoint <= 0xfe0f)
    );
    if (!hasVisibleCodePoint) continue;
    width += codePoints.some(isWideCodePoint) || EXTENDED_PICTOGRAPHIC.test(segment) ? 2 : 1;
  }
  return width;
}
