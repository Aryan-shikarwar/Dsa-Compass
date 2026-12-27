import { SEED_CANONICAL_PROBLEMS } from "@/lib/data/seed-catalog";

export interface ApproachAnalysisInput {
  problemSlug: string;
  code: string;
  starterCode: string;
  compiled: boolean;
  allPassed?: boolean;
  totalPassed?: number;
  totalCount?: number;
  isLocalCompilerOnly?: boolean;
}

export interface ApproachAnalysisResult {
  score: number;
  verdict: "optimal" | "on-track" | "partial" | "off-track";
  comment: string;
  timeComplexity: string | null;
}

interface PatternDetector {
  name: string;
  matchesProblem: (topic: string, subtopic: string, slug: string) => boolean;
  codeSignals: RegExp[];
}

const PATTERN_DETECTORS: PatternDetector[] = [
  {
    name: "Binary Search",
    matchesProblem: (topic, subtopic, slug) =>
      /binary search/i.test(topic) ||
      /binary search/i.test(subtopic) ||
      slug.includes("binary-search") ||
      slug.includes("rotated-sorted-array"),
    codeSignals: [
      /\b(mid|middle)\b/i,
      /\b(left|low|lo|l)\b/i,
      /\b(right|high|hi|r)\b/i,
      />>\s*1|\/\s*2|Math\.floor/,
      /while\s*\(/,
    ],
  },
  {
    name: "Sliding Window",
    matchesProblem: (topic, subtopic) =>
      /sliding window/i.test(topic) || /sliding window/i.test(subtopic),
    codeSignals: [
      /\b(left|start|l|window)\b/i,
      /\b(right|end|r)\b/i,
      /\bwhile\b/,
      /\b(max|Math\.max|min|Math\.min)\b/,
      /\b(Map|Set|unordered_map|dict|char)\b/i,
    ],
  },
  {
    name: "Two Pointers",
    matchesProblem: (topic, subtopic) =>
      /two pointers/i.test(topic) || /two pointer/i.test(subtopic),
    codeSignals: [
      /\b(left|l|i|low)\b/,
      /\b(right|r|j|high)\b/,
      /\bwhile\s*\(/,
      /\bsort\b/i,
      /(\+\+|--)/,
    ],
  },
  {
    name: "Stack / Monotonic Stack",
    matchesProblem: (topic, subtopic) => /\bstack\b/i.test(topic) || /\bstack\b/i.test(subtopic),
    codeSignals: [
      /\b(stack|st|stk)\b/i,
      /\.(push|pop|append|back|top|peek)\b/,
      /\bstack</i,
      /length\s*-\s*1|empty\(\)|\.length/,
    ],
  },
  {
    name: "Linked List",
    matchesProblem: (topic, subtopic) =>
      /linked list/i.test(topic) || /linked list|lru/i.test(subtopic),
    codeSignals: [
      /(\.next|->next)/,
      /\b(prev|curr|cur|slow|fast|dummy|head|tail)\b/i,
      /\bwhile\s*\(/,
      /\b(ListNode|Node)\b/,
    ],
  },
  {
    name: "Trees / BST",
    matchesProblem: (topic, subtopic) =>
      /\btrees?\b|\bbst\b/i.test(topic) || /\btrees?\b|\bbst\b/i.test(subtopic),
    codeSignals: [
      /(\.left|->left|\.right|->right)/,
      /\b(queue|bfs|dfs|root|node|inorder|preorder)\b/i,
      /\breturn\b/,
      /\bif\s*\(\s*!?\s*root/,
    ],
  },
  {
    name: "Graphs / BFS / DFS",
    matchesProblem: (topic, subtopic) =>
      /\bgraphs?\b/i.test(topic) || /\b(dfs|bfs|topological|graph)\b/i.test(subtopic),
    codeSignals: [
      /\b(visited|vis|seen|adj|graph|indegree)\b/i,
      /\b(queue|deque|dfs|bfs|stack)\b/i,
      /\bfor\b/,
      /\b(Set|Map|unordered_set|unordered_map|vector)\b/,
    ],
  },
  {
    name: "Dynamic Programming",
    matchesProblem: (topic, subtopic) =>
      /dynamic programming|\bdp\b/i.test(topic) || /\bdp\b|memo|tabulation/i.test(subtopic),
    codeSignals: [
      /\b(dp|memo|cache|prev|curr)\b/i,
      /\b(for|while)\b/,
      /\b(Math\.max|Math\.min|max|min)\b/,
      /\[.*-\s*\d+\]/,
    ],
  },
  {
    name: "Intervals",
    matchesProblem: (topic, subtopic) => /interval/i.test(topic) || /interval/i.test(subtopic),
    codeSignals: [
      /\.sort\b|\bsort\(/,
      /\[0\]|\[1\]/,
      /\b(Math\.max|Math\.min|max|min)\b/,
      /\bfor\b/,
    ],
  },
  {
    name: "Matrix",
    matchesProblem: (topic, subtopic) => /matrix/i.test(topic) || /matrix/i.test(subtopic),
    codeSignals: [
      /\b(row|col|top|bottom|left|right|matrix|m|n)\b/i,
      /matrix\[/,
      /\bfor\b/,
      /(\+\+|--)/,
    ],
  },
  {
    name: "Hash Map / Frequency",
    matchesProblem: (topic, subtopic) =>
      /hashing|hash/i.test(topic) || /hash|frequency|complement|set/i.test(subtopic),
    codeSignals: [
      /\b(Map|Set|unordered_map|unordered_set|dict|HashMap|HashSet)\b|\{\s*\}/,
      /\b(has|get|set|count|find|add|in)\b/,
      /\bfor\b/,
    ],
  },
];

function stripCommentsAndWhitespace(code: string): string {
  return code
    .replace(/\/\/.*$/gm, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function stripCommentsAndStrings(code: string): string {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "")
    .replace(/(^|\s)#(?!include|define|ifdef|ifndef|endif|pragma).*$/gm, "$1")
    .replace(/"(?:\\.|[^"\\])*"/g, '""')
    .replace(/'(?:\\.|[^'\\])*'/g, "''")
    .replace(/`(?:\\.|[^`\\])*`/g, "``");
}

export function computeMaxLoopDepth(cleanedCode: string): number {
  const lines = cleanedCode.split("\n");
  const isPythonStyle = !cleanedCode.includes("{") && /:\s*$/m.test(cleanedCode);

  if (isPythonStyle) {
    const loopIndents: number[] = [];
    let maxDepth = 0;

    for (const rawLine of lines) {
      const trimmed = rawLine.trim();
      if (!trimmed) continue;
      const indent = rawLine.length - rawLine.trimStart().length;

      while (loopIndents.length > 0 && indent <= loopIndents[loopIndents.length - 1]!) {
        loopIndents.pop();
      }

      if (/^(?:async\s+)?(?:for|while)\b/.test(trimmed)) {
        loopIndents.push(indent);
        maxDepth = Math.max(maxDepth, loopIndents.length);
      }
    }
    return maxDepth;
  }

  // Braced languages (JS, TS, C++, Java, C, Go, Rust, C#) + Allman/brace-less C++ loops.
  // Expand `{` and `}` onto separate lines so single-line nested loops are parsed accurately.
  const normalizedLines = cleanedCode.replace(/\{/g, "{\n").replace(/\}/g, "\n}\n").split("\n");
  const braceStack: boolean[] = [];
  let pendingLoopBraces = 0;
  let braceLessDepth = 0;
  let maxDepth = 0;

  for (const rawLine of normalizedLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    const startsLoopHeader =
      /(?:^|[;{}])\s*(?:for|while)\s*\(/.test(trimmed) ||
      /^do\b/.test(trimmed) ||
      /\.(?:forEach|map|filter|reduce|some|every)\s*\(/.test(trimmed);

    let lineOpenedLoopBrace = false;

    if (startsLoopHeader) {
      if (trimmed.includes("{")) {
        pendingLoopBraces++;
        lineOpenedLoopBrace = true;
      } else {
        braceLessDepth++;
      }
      const activeDepth =
        braceStack.filter(Boolean).length + braceLessDepth + (lineOpenedLoopBrace ? 1 : 0);
      maxDepth = Math.max(maxDepth, activeDepth);
    }

    for (const ch of trimmed) {
      if (ch === "{") {
        if (pendingLoopBraces > 0) {
          pendingLoopBraces--;
          braceStack.push(true);
        } else if (braceLessDepth > 0 && !startsLoopHeader) {
          // Handle Allman-style opening brace on the line after `for(...)` / `while(...)`
          braceLessDepth--;
          braceStack.push(true);
        } else {
          braceStack.push(false);
        }
        maxDepth = Math.max(maxDepth, braceStack.filter(Boolean).length + braceLessDepth);
      } else if (ch === "}") {
        braceStack.pop();
      }
    }

    if (
      !startsLoopHeader &&
      !trimmed.includes("{") &&
      braceLessDepth > 0 &&
      trimmed.endsWith(";")
    ) {
      braceLessDepth = 0;
    }
  }

  return maxDepth;
}

/**
 * Estimates the asymptotic time complexity of compiled user code using lexical
 * loop-nesting, sorting, logarithmic halving, and recursion signals.
 */
export function estimateTimeComplexity(code: string): string {
  const cleaned = stripCommentsAndStrings(code);
  const hasSort =
    /(\.sort\b|\bsorted\s*\(|\bsort\s*\(|std::sort|Arrays\.sort|Collections\.sort|slices\.Sort|\.sort_unstable\b)/.test(
      cleaned
    );
  const hasLogStep = /(?:>>|>>>)\s*1\b|\/\s*2\b|\/\/\s*2\b|\*=\s*2\b|\/=\s*2\b|\bmid\b/.test(
    cleaned
  );
  const maxLoopDepth = computeMaxLoopDepth(cleaned);
  const hasTwoForLoops = /for\s*\([^)]*\)[\s\S]*for\s*\(/.test(cleaned);

  // Check direct self-recursion calls
  const fnMatch =
    cleaned.match(/\bdef\s+([a-zA-Z_]\w*)\s*\(/) ??
    cleaned.match(/\bfunction\s+([a-zA-Z_]\w*)\s*\(/) ??
    cleaned.match(
      /\b(?:int|void|bool|string|double|long|auto|ListNode\*?|TreeNode\*?)\s+([a-zA-Z_]\w*)\s*\(/
    );
  const fnName = fnMatch?.[1];
  let selfCalls = 0;
  if (fnName && !/^(if|for|while|switch|catch|return|main|sizeof|typeof)$/.test(fnName)) {
    const matches = cleaned.match(new RegExp(`\\b${fnName}\\s*\\(`, "g"));
    selfCalls = Math.max(0, (matches?.length ?? 0) - 1);
  }

  const hasMemo = /\b(dp|memo|cache)\b/.test(cleaned);

  if (maxLoopDepth >= 3) return "O(n³)";
  if (maxLoopDepth === 2) {
    if (hasLogStep && !hasTwoForLoops) return "O(n log n)";
    return "O(n²)";
  }
  if (hasSort) return "O(n log n)";
  if (selfCalls >= 2) {
    if (hasLogStep && !hasMemo) return "O(n log n)";
    if (hasMemo) return maxLoopDepth >= 1 ? "O(n²)" : "O(n)";
    return "O(2ⁿ)";
  }
  if (maxLoopDepth === 1) {
    if (hasLogStep) return "O(log n)";
    return "O(n)";
  }
  if (selfCalls === 1) {
    return hasLogStep ? "O(log n)" : "O(n)";
  }
  return "O(1)";
}

/**
 * Estimates how close the user's written code is to an effective solution,
 * combining compile/test pass rate with static algorithmic pattern signals.
 */
export function analyzeApproachCloseness(input: ApproachAnalysisInput): ApproachAnalysisResult {
  const meta = SEED_CANONICAL_PROBLEMS.find((p) => p.slug === input.problemSlug);
  const topic = meta?.topic ?? "";
  const subtopic = meta?.subtopic ?? "";

  const detector =
    PATTERN_DETECTORS.find((d) => d.matchesProblem(topic, subtopic, input.problemSlug)) ?? null;
  const patternName = detector?.name ?? (subtopic || topic || "Core Algorithm");

  const cleanUser = stripCommentsAndWhitespace(input.code);
  const cleanStarter = stripCommentsAndWhitespace(input.starterCode);
  const hasMeaningfulEdit = cleanUser.length > 0 && cleanUser !== cleanStarter;
  const timeComplexity = input.compiled ? estimateTimeComplexity(input.code) : null;

  if (!hasMeaningfulEdit) {
    return {
      score: 5,
      verdict: "off-track",
      comment: "Starter code not modified yet — write your solution to evaluate closeness.",
      timeComplexity,
    };
  }

  // Evaluate pattern signals against comment- and string-stripped code so
  // comments/strings can never spoof algorithmic evidence.
  const strippedCode = stripCommentsAndStrings(input.code);
  let matchedSignals = 0;
  const totalSignals = detector ? detector.codeSignals.length : 3;
  if (detector) {
    for (const regex of detector.codeSignals) {
      if (regex.test(strippedCode)) matchedSignals++;
    }
  } else {
    if (/\b(for|while)\b/.test(strippedCode)) matchedSignals++;
    if (/\b(if|else)\b/.test(strippedCode)) matchedSignals++;
    if (/\breturn\b/.test(strippedCode)) matchedSignals++;
  }

  const patternRatio = totalSignals > 0 ? matchedSignals / totalSignals : 0;

  // Detect wrong brute-force nested loop where an O(n)/Binary Search/Hash approach is expected
  const hasNestedLoops =
    computeMaxLoopDepth(strippedCode) >= 2 ||
    /for\s*\([^)]*\)[\s\S]*for\s*\(/.test(strippedCode);
  const isLinearOrBinaryExpected =
    patternName === "Binary Search" ||
    patternName === "Sliding Window" ||
    patternName === "Hash Map / Frequency";

  if (!input.compiled) {
    const partialScore = Math.round(12 + patternRatio * 28);
    return {
      score: Math.min(40, partialScore),
      verdict: patternRatio >= 0.5 ? "partial" : "off-track",
      comment:
        patternRatio >= 0.5
          ? "Approach direction looks right — fix the syntax or compile error to verify it."
          : "Compile error — fix syntax first, then consider whether time or space complexity can be optimized.",
      timeComplexity: null,
    };
  }

  // Browser-tested languages with known pass/fail test ratio
  if (!input.isLocalCompilerOnly && typeof input.totalCount === "number" && input.totalCount > 0) {
    const passed = input.totalPassed ?? 0;
    const passRatio = passed / input.totalCount;

    if (input.allPassed || passRatio === 1) {
      if (hasNestedLoops && isLinearOrBinaryExpected && patternRatio < 0.5) {
        return {
          score: 86,
          verdict: "on-track",
          comment: `All ${input.totalCount} test cases passed, though time or space complexity can be further optimized.`,
          timeComplexity,
        };
      }
      return {
        score: 100,
        verdict: "optimal",
        comment: `Great job! All ${input.totalCount} test cases passed with strong time and space efficiency.`,
        timeComplexity,
      };
    }

    // Weighted combination of passed test ratio (up to 65 pts) + pattern alignment (up to 30 pts)
    let score = Math.round(passRatio * 65 + patternRatio * 30);
    if (hasNestedLoops && isLinearOrBinaryExpected && patternRatio < 0.5) {
      score = Math.min(score, 32);
    }
    score = Math.max(12, Math.min(94, score));

    if (patternRatio >= 0.6) {
      return {
        score,
        verdict: "on-track",
        comment: `Approach is going in the right direction (${passed}/${input.totalCount} passed) — refine edge cases or off-by-one logic.`,
        timeComplexity,
      };
    }

    if (patternRatio >= 0.35 || passRatio >= 0.4) {
      return {
        score,
        verdict: "partial",
        comment: `Partially on track (${passed}/${input.totalCount} passed) — time or space complexity can be further optimized.`,
        timeComplexity,
      };
    }

    return {
      score: Math.min(score, 34),
      verdict: "off-track",
      comment: `Approach is not on track (${passed}/${input.totalCount} passed) — time or space complexity can be significantly optimized.`,
      timeComplexity,
    };
  }

  // Compiled local languages (C++, Java, C, etc.) where syntax compiled with exit code 0
  let compiledScore = Math.round(40 + patternRatio * 55);
  if (hasNestedLoops && isLinearOrBinaryExpected && patternRatio < 0.5) {
    compiledScore = Math.min(compiledScore, 36);
  }
  compiledScore = Math.max(20, Math.min(96, compiledScore));

  if (patternRatio >= 0.6) {
    return {
      score: compiledScore,
      verdict: "on-track",
      comment:
        "Compiled cleanly and your approach looks well aligned on time and space complexity.",
      timeComplexity,
    };
  }

  if (patternRatio >= 0.35) {
    return {
      score: compiledScore,
      verdict: "partial",
      comment: "Compiled cleanly, though time or space complexity can be further optimized.",
      timeComplexity,
    };
  }

  return {
    score: Math.min(compiledScore, 35),
    verdict: "off-track",
    comment:
      "Compiled, but approach looks off track — time or space complexity can be optimized further.",
    timeComplexity,
  };
}
