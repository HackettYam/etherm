import { describe, expect, it } from "vitest";
import { createCompletionScript } from "./completions.js";

describe("shell completions", () => {
  it("generates Bash completion for top-level commands", () => {
    const script = createCompletionScript("bash", "my-tool", ["project", "status"]);
    expect(script).toContain("_my_tool_complete()");
    expect(script).toContain("project status");
    expect(script).toContain("complete -F _my_tool_complete 'my-tool'");
  });

  it("quotes untrusted command labels in Fish output", () => {
    const script = createCompletionScript("fish", "my-tool", ["safe'; touch /tmp/pwned; '"]);
    expect(script).not.toContain("-c my-tool -f -a 'help completion safe'; touch");
    expect(script).toContain("\\'");
  });
});
