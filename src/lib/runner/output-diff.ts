export type DiffSegmentKind = "match" | "wrong" | "missing";

export interface DiffSegment {
  text: string;
  kind: DiffSegmentKind;
}

export interface OutputDiffResult {
  expectedSegments: DiffSegment[];
  actualSegments: DiffSegment[];
  wrongCount: number;
  missingCount: number;
}

const MAX_LCS_CELLS = 250_000;

function pushSegment(segments: DiffSegment[], kind: DiffSegmentKind, char: string): void {
  const prev = segments[segments.length - 1];
  if (prev && prev.kind === kind) {
    prev.text += char;
  } else {
    segments.push({ text: char, kind });
  }
}

function positionalFallbackDiff(expected: string, actual: string): OutputDiffResult {
  const expectedSegments: DiffSegment[] = [];
  const actualSegments: DiffSegment[] = [];
  let wrongCount = 0;
  let missingCount = 0;

  // Common prefix
  let prefix = 0;
  const minLen = Math.min(expected.length, actual.length);
  while (prefix < minLen && expected[prefix] === actual[prefix]) {
    prefix++;
  }

  // Common suffix (non-overlapping with prefix)
  let suffix = 0;
  while (
    suffix < minLen - prefix &&
    expected[expected.length - 1 - suffix] === actual[actual.length - 1 - suffix]
  ) {
    suffix++;
  }

  if (prefix > 0) {
    pushSegment(expectedSegments, "match", expected.slice(0, prefix));
    pushSegment(actualSegments, "match", actual.slice(0, prefix));
  }

  const expMid = expected.slice(prefix, expected.length - suffix);
  const actMid = actual.slice(prefix, actual.length - suffix);

  if (expMid.length > 0) {
    pushSegment(expectedSegments, "missing", expMid);
    missingCount = expMid.length;
  }
  if (actMid.length > 0) {
    pushSegment(actualSegments, "wrong", actMid);
    wrongCount = actMid.length;
  }

  if (suffix > 0) {
    pushSegment(expectedSegments, "match", expected.slice(expected.length - suffix));
    pushSegment(actualSegments, "match", actual.slice(actual.length - suffix));
  }

  return { expectedSegments, actualSegments, wrongCount, missingCount };
}

/**
 * Computes a character-level diff between expected and actual output strings.
 * - Characters in `actual` that are wrong or extra are marked `wrong` (to highlight in red).
 * - Characters in `expected` that are missing or replaced are marked `missing`.
 *
 * Example: expected = "525", actual = "625"
 *   expectedSegments: [{ text: "5", kind: "missing" }, { text: "25", kind: "match" }]
 *   actualSegments:   [{ text: "6", kind: "wrong" },   { text: "25", kind: "match" }]
 *
 * Example: expected = "525", actual = "5625"
 *   expectedSegments: [{ text: "525", kind: "match" }]
 *   actualSegments:   [{ text: "5", kind: "match" }, { text: "6", kind: "wrong" }, { text: "25", kind: "match" }]
 */
export function diffOutputStrings(expected: string, actual: string): OutputDiffResult {
  if (expected === actual) {
    return {
      expectedSegments: expected ? [{ text: expected, kind: "match" }] : [],
      actualSegments: actual ? [{ text: actual, kind: "match" }] : [],
      wrongCount: 0,
      missingCount: 0,
    };
  }

  const m = expected.length;
  const n = actual.length;

  if (m === 0) {
    return {
      expectedSegments: [],
      actualSegments: [{ text: actual, kind: "wrong" }],
      wrongCount: n,
      missingCount: 0,
    };
  }

  if (n === 0) {
    return {
      expectedSegments: [{ text: expected, kind: "missing" }],
      actualSegments: [],
      wrongCount: 0,
      missingCount: m,
    };
  }

  if (m * n > MAX_LCS_CELLS) {
    return positionalFallbackDiff(expected, actual);
  }

  // Standard LCS DP table stored flat in Uint16Array/Uint32Array for speed
  const cols = n + 1;
  const dp = new Uint32Array((m + 1) * cols);

  for (let i = m - 1; i >= 0; i--) {
    const rowOffset = i * cols;
    const nextRowOffset = (i + 1) * cols;
    const ec = expected.charCodeAt(i);
    for (let j = n - 1; j >= 0; j--) {
      if (ec === actual.charCodeAt(j)) {
        dp[rowOffset + j] = dp[nextRowOffset + j + 1]! + 1;
      } else {
        const down = dp[nextRowOffset + j]!;
        const right = dp[rowOffset + j + 1]!;
        dp[rowOffset + j] = down >= right ? down : right;
      }
    }
  }

  const expectedSegments: DiffSegment[] = [];
  const actualSegments: DiffSegment[] = [];
  let i = 0;
  let j = 0;
  let wrongCount = 0;
  let missingCount = 0;

  while (i < m && j < n) {
    if (expected.charCodeAt(i) === actual.charCodeAt(j)) {
      pushSegment(expectedSegments, "match", expected[i]!);
      pushSegment(actualSegments, "match", actual[j]!);
      i++;
      j++;
    } else if (dp[(i + 1) * cols + j]! >= dp[i * cols + (j + 1)]!) {
      pushSegment(expectedSegments, "missing", expected[i]!);
      missingCount++;
      i++;
    } else {
      pushSegment(actualSegments, "wrong", actual[j]!);
      wrongCount++;
      j++;
    }
  }

  while (i < m) {
    pushSegment(expectedSegments, "missing", expected[i]!);
    missingCount++;
    i++;
  }

  while (j < n) {
    pushSegment(actualSegments, "wrong", actual[j]!);
    wrongCount++;
    j++;
  }

  return { expectedSegments, actualSegments, wrongCount, missingCount };
}
