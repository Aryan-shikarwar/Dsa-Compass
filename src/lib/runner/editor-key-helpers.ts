export interface EditorEditResult {
  nextValue: string;
  selectionStart: number;
  selectionEnd: number;
}

const AUTO_CLOSE_PAIRS: Record<string, string> = {
  "(": ")",
  "[": "]",
  "{": "}",
  '"': '"',
  "'": "'",
  "`": "`",
};

const CLOSING_CHARS = new Set(Object.values(AUTO_CLOSE_PAIRS));

function isQuote(ch: string): boolean {
  return ch === '"' || ch === "'" || ch === "`";
}

function getLineStart(value: string, pos: number): number {
  const prevNl = value.lastIndexOf("\n", Math.max(0, pos - 1));
  return prevNl === -1 ? 0 : prevNl + 1;
}

function getCurrentLineIndent(value: string, pos: number): string {
  const lineStart = getLineStart(value, pos);
  const linePrefix = value.slice(lineStart, pos);
  const match = linePrefix.match(/^[ \t]*/);
  return match ? match[0] : "";
}

/**
 * Pure keystroke transformer for the in-app code editor:
 * - Auto-closes `(`, `[`, `{`, `"`, `'`, `` ` `` (and wraps active selections)
 * - Steps over already-inserted closing characters instead of duplicating them
 * - Deletes empty matching pairs on Backspace
 * - Preserves indentation on Enter, adds an extra level after `{`, `(`, `[`, or Python `:`
 * - Expands Enter between matching pairs (`{|}`) into an indented multi-line block
 * - Indents on Tab and outdents on Shift+Tab
 */
export function computeEditorKeyEdit(
  value: string,
  selectionStart: number,
  selectionEnd: number,
  key: string,
  options: {
    indentUnit?: string;
    shiftKey?: boolean;
    ctrlKey?: boolean;
    metaKey?: boolean;
    altKey?: boolean;
  } = {}
): EditorEditResult | null {
  const indentUnit = options.indentUnit ?? "  ";
  if (options.ctrlKey || options.metaKey || options.altKey) {
    return null;
  }

  // Tab / Shift+Tab
  if (key === "Tab") {
    if (options.shiftKey) {
      const lineStart = getLineStart(value, selectionStart);
      const before = value.slice(0, lineStart);
      const rest = value.slice(lineStart);
      let removeCount = 0;
      if (rest.startsWith(indentUnit)) {
        removeCount = indentUnit.length;
      } else {
        const leadingSpaces = rest.match(/^ +/);
        if (leadingSpaces) {
          removeCount = Math.min(leadingSpaces[0].length, indentUnit.length);
        } else if (rest.startsWith("\t")) {
          removeCount = 1;
        }
      }
      if (removeCount === 0) return { nextValue: value, selectionStart, selectionEnd };
      return {
        nextValue: before + rest.slice(removeCount),
        selectionStart: Math.max(lineStart, selectionStart - removeCount),
        selectionEnd: Math.max(lineStart, selectionEnd - removeCount),
      };
    }

    return {
      nextValue: value.slice(0, selectionStart) + indentUnit + value.slice(selectionEnd),
      selectionStart: selectionStart + indentUnit.length,
      selectionEnd: selectionStart + indentUnit.length,
    };
  }

  // Smart Enter with indentation
  if (key === "Enter") {
    const beforeCursor = value.slice(0, selectionStart);
    const afterCursor = value.slice(selectionEnd);
    const indent = getCurrentLineIndent(value, selectionStart);

    const prevNonSpace = beforeCursor.trimEnd().slice(-1);
    const nextChar = afterCursor.charAt(0);
    const isBetweenMatchingPair =
      (prevNonSpace === "{" && nextChar === "}") ||
      (prevNonSpace === "[" && nextChar === "]") ||
      (prevNonSpace === "(" && nextChar === ")");

    if (isBetweenMatchingPair) {
      const inner = `\n${indent}${indentUnit}`;
      const closing = `\n${indent}`;
      const cursorPos = selectionStart + inner.length;
      return {
        nextValue: beforeCursor + inner + closing + afterCursor,
        selectionStart: cursorPos,
        selectionEnd: cursorPos,
      };
    }

    const shouldIndentMore =
      prevNonSpace === "{" ||
      prevNonSpace === "[" ||
      prevNonSpace === "(" ||
      prevNonSpace === ":";

    const insertion = `\n${indent}${shouldIndentMore ? indentUnit : ""}`;
    const cursorPos = selectionStart + insertion.length;
    return {
      nextValue: beforeCursor + insertion + afterCursor,
      selectionStart: cursorPos,
      selectionEnd: cursorPos,
    };
  }

  // Smart Backspace for empty matching pairs
  if (key === "Backspace" && selectionStart === selectionEnd && selectionStart > 0) {
    const prev = value.charAt(selectionStart - 1);
    const next = value.charAt(selectionStart);
    if (AUTO_CLOSE_PAIRS[prev] === next) {
      return {
        nextValue: value.slice(0, selectionStart - 1) + value.slice(selectionStart + 1),
        selectionStart: selectionStart - 1,
        selectionEnd: selectionStart - 1,
      };
    }
    return null;
  }

  // Auto-closing brackets & quotes
  const hasSelection = selectionStart !== selectionEnd;
  const closer = AUTO_CLOSE_PAIRS[key];
  if (closer) {
    // Skip over quote if cursor is already right before the same quote with no selection
    if (isQuote(key) && !hasSelection && value.charAt(selectionStart) === key) {
      return {
        nextValue: value,
        selectionStart: selectionStart + 1,
        selectionEnd: selectionStart + 1,
      };
    }

    if (hasSelection) {
      const selected = value.slice(selectionStart, selectionEnd);
      return {
        nextValue: value.slice(0, selectionStart) + key + selected + closer + value.slice(selectionEnd),
        selectionStart: selectionStart + 1,
        selectionEnd: selectionEnd + 1,
      };
    }

    // Avoid auto-closing a single/double quote right after a word char (e.g. "don't")
    if (isQuote(key)) {
      const prevChar = value.charAt(selectionStart - 1);
      if (key === "'" && /[a-zA-Z0-9]/.test(prevChar)) {
        return null;
      }
    }

    return {
      nextValue: value.slice(0, selectionStart) + key + closer + value.slice(selectionEnd),
      selectionStart: selectionStart + 1,
      selectionEnd: selectionStart + 1,
    };
  }

  // Skip over closing bracket if already immediately ahead of cursor
  if (!hasSelection && CLOSING_CHARS.has(key) && value.charAt(selectionStart) === key) {
    return {
      nextValue: value,
      selectionStart: selectionStart + 1,
      selectionEnd: selectionStart + 1,
    };
  }

  return null;
}
