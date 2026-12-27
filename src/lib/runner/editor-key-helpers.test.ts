import { describe, it, expect } from "vitest";
import { computeEditorKeyEdit } from "./editor-key-helpers";

describe("computeEditorKeyEdit", () => {
  it("auto-closes (, [, {, and quotes placing cursor inside", () => {
    for (const [open, close] of [
      ["(", ")"],
      ["[", "]"],
      ["{", "}"],
      ['"', '"'],
      ["'", "'"],
      ["`", "`"],
    ] as const) {
      const res = computeEditorKeyEdit("x = ", 4, 4, open);
      expect(res).toEqual({
        nextValue: `x = ${open}${close}`,
        selectionStart: 5,
        selectionEnd: 5,
      });
    }
    // Single quote after word char (e.g. "don't") should not auto-close
    expect(computeEditorKeyEdit("don", 3, 3, "'")).toBeNull();
  });

  it("wraps selected text with matching brackets or quotes", () => {
    const res = computeEditorKeyEdit("foo bar baz", 4, 7, "(");
    expect(res).toEqual({
      nextValue: "foo (bar) baz",
      selectionStart: 5,
      selectionEnd: 8,
    });
  });

  it("skips over an already-present closing bracket instead of duplicating it", () => {
    const res = computeEditorKeyEdit("fn()", 3, 3, ")");
    expect(res).toEqual({
      nextValue: "fn()",
      selectionStart: 4,
      selectionEnd: 4,
    });
  });

  it("deletes an empty matching pair on Backspace", () => {
    const res = computeEditorKeyEdit("const a = [];", 11, 11, "Backspace");
    expect(res).toEqual({
      nextValue: "const a = ;",
      selectionStart: 10,
      selectionEnd: 10,
    });
  });

  it("expands Enter between {} into a 3-line indented block", () => {
    const res = computeEditorKeyEdit("  if (ok) {}", 11, 11, "Enter", { indentUnit: "  " });
    expect(res).toEqual({
      nextValue: "  if (ok) {\n    \n  }",
      selectionStart: 16,
      selectionEnd: 16,
    });
  });

  it("preserves current line indentation on plain Enter", () => {
    const res = computeEditorKeyEdit("    const x = 1;", 16, 16, "Enter", { indentUnit: "  " });
    expect(res).toEqual({
      nextValue: "    const x = 1;\n    ",
      selectionStart: 21,
      selectionEnd: 21,
    });
  });

  it("adds an extra indentation level after Python colon", () => {
    const res = computeEditorKeyEdit("  def solve(x):", 15, 15, "Enter", { indentUnit: "    " });
    expect(res).toEqual({
      nextValue: "  def solve(x):\n      ",
      selectionStart: 22,
      selectionEnd: 22,
    });
  });

  it("ignores auto-close when Ctrl/Cmd/Alt modifiers are held", () => {
    expect(computeEditorKeyEdit("x", 1, 1, "(", { metaKey: true })).toBeNull();
    expect(computeEditorKeyEdit("x", 1, 1, "{", { ctrlKey: true })).toBeNull();
    expect(computeEditorKeyEdit("x", 1, 1, "[", { altKey: true })).toBeNull();
  });

  it("indents on Tab and outdents on Shift+Tab", () => {
    const indented = computeEditorKeyEdit("let a = 1;", 0, 0, "Tab", { indentUnit: "  " });
    expect(indented).toEqual({
      nextValue: "  let a = 1;",
      selectionStart: 2,
      selectionEnd: 2,
    });

    const outdented = computeEditorKeyEdit("    let a = 1;", 6, 6, "Tab", {
      indentUnit: "  ",
      shiftKey: true,
    });
    expect(outdented).toEqual({
      nextValue: "  let a = 1;",
      selectionStart: 4,
      selectionEnd: 4,
    });
  });
});
