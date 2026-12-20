const [major, minor] = process.versions.node.split(".").map(Number);
const supported = major > 26 || (major === 26 && minor >= 4);

if (!supported) {
  console.error(`Etherm's OpenTUI adapter requires Node.js >=26.4.0. Current runtime: ${process.versions.node}`);
  console.error("The core and command packages can be used on Node.js >=22.12.0; use the documented runtime matrix for the TUI adapter.");
  process.exitCode = 1;
} else {
  console.log(`Runtime OK: Node.js ${process.versions.node}`);
}
