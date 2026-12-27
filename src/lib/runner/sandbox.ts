import type {
  ProblemRunnerConfig,
  RunnerComparator,
  RunnerProblemKind,
} from "@/lib/data/problem-guides-types";

export interface TerminalLogEntry {
  type: "log" | "warn" | "error" | "info";
  text: string;
}

export interface VisibleTestResult {
  id: string;
  label: string;
  passed: boolean;
  inputDisplay: string;
  expectedDisplay: string;
  actualDisplay: string;
  error?: string;
}

export interface HiddenTestResult {
  id: string;
  index: number;
  passed: boolean;
  failureClue: string;
  inputDisplay?: string;
  expectedDisplay?: string;
  actualDisplay?: string;
  error?: string;
}

export interface SandboxExecutionResult {
  compiled: boolean;
  compileError?: string;
  allPassed: boolean;
  totalPassed: number;
  totalCount: number;
  durationMs: number;
  logs: TerminalLogEntry[];
  visibleResults: VisibleTestResult[];
  hiddenResults: HiddenTestResult[];
  /**
   * Browser Worker execution runs in the same origin context as submitted code
   * and is NEVER tamper-proof or authoritative for verified server achievements.
   */
  trustLevel: "client-practice";
}

export interface ExecuteSandboxOptions {
  timeoutMs?: number;
  signal?: AbortSignal;
}

export interface ReplEvalResult {
  ok: boolean;
  output: string;
  logs: TerminalLogEntry[];
}

const SANDBOX_PRELUDE = `
function ListNode(val, next) {
  this.val = val === undefined ? 0 : val;
  this.next = next === undefined ? null : next;
}
function TreeNode(val, left, right) {
  this.val = val === undefined ? 0 : val;
  this.left = left === undefined ? null : left;
  this.right = right === undefined ? null : right;
}
function _Node(val, neighbors) {
  this.val = val === undefined ? 0 : val;
  this.neighbors = neighbors === undefined ? [] : neighbors;
}
var Node = _Node;

function __arrayToList(arr) {
  if (!Array.isArray(arr) || arr.length === 0) return null;
  var dummy = new ListNode(0);
  var cur = dummy;
  for (var i = 0; i < arr.length; i++) {
    cur.next = new ListNode(arr[i]);
    cur = cur.next;
  }
  return dummy.next;
}

function __arrayToCycleList(arr, pos) {
  if (!Array.isArray(arr) || arr.length === 0) return null;
  var nodes = [];
  for (var i = 0; i < arr.length; i++) nodes.push(new ListNode(arr[i]));
  for (var i = 0; i < nodes.length - 1; i++) nodes[i].next = nodes[i + 1];
  if (typeof pos === "number" && pos >= 0 && pos < nodes.length) {
    nodes[nodes.length - 1].next = nodes[pos];
  }
  return nodes[0];
}

function __listToArray(head) {
  var res = [];
  var seen = new Set();
  var cur = head;
  while (cur) {
    if (seen.has(cur)) break;
    seen.add(cur);
    res.push(cur.val);
    cur = cur.next;
  }
  return res;
}

function __arrayToTree(arr) {
  if (!Array.isArray(arr) || arr.length === 0 || arr[0] === null) return null;
  var root = new TreeNode(arr[0]);
  var queue = [root];
  var i = 1;
  while (queue.length > 0 && i < arr.length) {
    var node = queue.shift();
    if (i < arr.length && arr[i] !== null && arr[i] !== undefined) {
      node.left = new TreeNode(arr[i]);
      queue.push(node.left);
    }
    i++;
    if (i < arr.length && arr[i] !== null && arr[i] !== undefined) {
      node.right = new TreeNode(arr[i]);
      queue.push(node.right);
    }
    i++;
  }
  return root;
}

function __treeToArray(root) {
  if (!root) return [];
  var res = [];
  var queue = [root];
  while (queue.length > 0) {
    var node = queue.shift();
    if (node) {
      res.push(node.val);
      queue.push(node.left);
      queue.push(node.right);
    } else {
      res.push(null);
    }
  }
  while (res.length > 0 && res[res.length - 1] === null) {
    res.pop();
  }
  return res;
}

function __findTreeNode(root, val) {
  if (!root) return null;
  if (root.val === val) return root;
  return __findTreeNode(root.left, val) || __findTreeNode(root.right, val);
}

function __adjToGraph(adj) {
  if (!Array.isArray(adj) || adj.length === 0) return null;
  var nodes = [];
  for (var i = 0; i < adj.length; i++) nodes.push(new _Node(i + 1));
  for (var i = 0; i < adj.length; i++) {
    for (var j = 0; j < adj[i].length; j++) {
      nodes[i].neighbors.push(nodes[adj[i][j] - 1]);
    }
  }
  return nodes[0];
}

function __graphToAdj(node) {
  if (!node) return [];
  var visited = new Map();
  var queue = [node];
  visited.set(node.val, node);
  while (queue.length > 0) {
    var cur = queue.shift();
    for (var i = 0; i < cur.neighbors.length; i++) {
      var nb = cur.neighbors[i];
      if (!visited.has(nb.val)) {
        visited.set(nb.val, nb);
        queue.push(nb);
      }
    }
  }
  var maxVal = 0;
  visited.forEach(function(_, k) { if (k > maxVal) maxVal = k; });
  var adj = [];
  for (var v = 1; v <= maxVal; v++) {
    var n = visited.get(v);
    adj.push(n ? n.neighbors.map(function(nb) { return nb.val; }) : []);
  }
  return adj;
}

function __deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (a === null || b === null || typeof a !== "object" || typeof b !== "object") return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) {
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) {
      if (!__deepEqual(a[i], b[i])) return false;
    }
    return true;
  }
  var keysA = Object.keys(a);
  var keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (var k = 0; k < keysA.length; k++) {
    if (!__deepEqual(a[keysA[k]], b[keysA[k]])) return false;
  }
  return true;
}

function __compareResult(actual, expected, comparator) {
  if (comparator === "unorderedArray") {
    if (!Array.isArray(actual) || !Array.isArray(expected) || actual.length !== expected.length) return false;
    var sA = actual.slice().sort(function(x, y) { return String(x).localeCompare(String(y)); });
    var sB = expected.slice().sort(function(x, y) { return String(x).localeCompare(String(y)); });
    return __deepEqual(sA, sB);
  }
  if (comparator === "unorderedNestedArray") {
    if (!Array.isArray(actual) || !Array.isArray(expected) || actual.length !== expected.length) return false;
    var norm = function(arr) {
      return arr
        .map(function(inner) {
          return Array.isArray(inner)
            ? inner.slice().sort(function(x, y) { return String(x).localeCompare(String(y)); })
            : inner;
        })
        .sort(function(x, y) { return JSON.stringify(x).localeCompare(JSON.stringify(y)); });
    };
    return __deepEqual(norm(actual), norm(expected));
  }
  return __deepEqual(actual, expected);
}
`;

function buildInvocationCode(
  functionName: string,
  kind: RunnerProblemKind,
  comparator: RunnerComparator
): string {
  return `
function __invokeCase(fnOrClass, rawArgs) {
  var args = JSON.parse(JSON.stringify(rawArgs));
  var kind = ${JSON.stringify(kind)};
  if (kind === "inPlaceMatrix") {
    var mat = args[0];
    fnOrClass(mat);
    return mat;
  }
  if (kind === "linkedList") {
    var resHead = fnOrClass(__arrayToList(args[0]));
    return __listToArray(resHead);
  }
  if (kind === "linkedListMerge") {
    var merged = fnOrClass(__arrayToList(args[0]), __arrayToList(args[1]));
    return __listToArray(merged);
  }
  if (kind === "linkedListCycle") {
    return fnOrClass(__arrayToCycleList(args[0], args[1]));
  }
  if (kind === "removeNth") {
    var remHead = fnOrClass(__arrayToList(args[0]), args[1]);
    return __listToArray(remHead);
  }
  if (kind === "tree") {
    var root = __arrayToTree(args[0]);
    return fnOrClass.apply(null, [root].concat(args.slice(1)));
  }
  if (kind === "treeReturnArray") {
    var outRoot = fnOrClass(__arrayToTree(args[0]));
    return __treeToArray(outRoot);
  }
  if (kind === "treeTwo") {
    return fnOrClass(__arrayToTree(args[0]), __arrayToTree(args[1]));
  }
  if (kind === "treeBuild") {
    return __treeToArray(fnOrClass(args[0], args[1]));
  }
  if (kind === "lcaBst") {
    var bstRoot = __arrayToTree(args[0]);
    var pNode = __findTreeNode(bstRoot, args[1]);
    var qNode = __findTreeNode(bstRoot, args[2]);
    var ansNode = fnOrClass(bstRoot, pNode, qNode);
    return ansNode ? ansNode.val : null;
  }
  if (kind === "cloneGraph") {
    var gNode = __adjToGraph(args[0]);
    var cloned = fnOrClass(gNode);
    if (gNode && cloned === gNode) {
      throw new Error("Returned original graph reference instead of a deep clone.");
    }
    return __graphToAdj(cloned);
  }
  if (kind === "classOps") {
    var ops = args[0];
    var params = args[1];
    var instance = null;
    var results = [];
    for (var i = 0; i < ops.length; i++) {
      var op = ops[i];
      var p = params[i] || [];
      if (i === 0) {
        instance = new fnOrClass(p[0], p[1]);
        results.push(null);
      } else {
        var r = instance[op].apply(instance, p);
        results.push(r === undefined ? null : r);
      }
    }
    return results;
  }
  return fnOrClass.apply(null, args);
}

var __target = typeof ${functionName} !== "undefined" ? ${functionName} : null;
if (!__target) {
  throw new Error("Expected ${functionName} to be defined.");
}

var __visResults = [];
for (var vi = 0; vi < __visibleCases.length; vi++) {
  var vc = __visibleCases[vi];
  try {
    var actual = __invokeCase(__target, vc.args);
    var passed = __compareResult(actual, vc.expected, ${JSON.stringify(comparator)});
    __visResults.push({
      id: vc.id,
      label: vc.label,
      passed: passed,
      inputDisplay: vc.inputDisplay,
      expectedDisplay: vc.expectedDisplay,
      actualDisplay: actual === undefined ? "undefined" : JSON.stringify(actual),
    });
  } catch (err) {
    __visResults.push({
      id: vc.id,
      label: vc.label,
      passed: false,
      inputDisplay: vc.inputDisplay,
      expectedDisplay: vc.expectedDisplay,
      actualDisplay: "Error",
      error: err && err.message ? err.message : String(err),
    });
  }
}

var __hidResults = [];
for (var hi = 0; hi < __hiddenCases.length; hi++) {
  var hc = __hiddenCases[hi];
  var hInputDisplay = hc.inputDisplay || hc.args.map(function(a) { return JSON.stringify(a); }).join(", ");
  var hExpectedDisplay = hc.expectedDisplay || JSON.stringify(hc.expected);
  try {
    var hActual = __invokeCase(__target, hc.args);
    var hPassed = __compareResult(hActual, hc.expected, ${JSON.stringify(comparator)});
    if (hPassed) {
      __hidResults.push({
        id: hc.id,
        index: hi + 1,
        passed: true,
        failureClue: hc.failureClue,
      });
    } else {
      __hidResults.push({
        id: hc.id,
        index: hi + 1,
        passed: false,
        failureClue: hc.failureClue,
        inputDisplay: hInputDisplay,
        expectedDisplay: hExpectedDisplay,
        actualDisplay: hActual === undefined ? "undefined" : JSON.stringify(hActual),
      });
    }
  } catch (err) {
    __hidResults.push({
      id: hc.id,
      index: hi + 1,
      passed: false,
      failureClue: hc.failureClue,
      inputDisplay: hInputDisplay,
      expectedDisplay: hExpectedDisplay,
      actualDisplay: "Error",
      error: err && err.message ? err.message : String(err),
    });
  }
}
return { visibleResults: __visResults, hiddenResults: __hidResults };
`;
}

function formatLogArg(arg: unknown): string {
  if (typeof arg === "string") return arg;
  try {
    return JSON.stringify(arg);
  } catch {
    return String(arg);
  }
}

function runSynchronously(code: string, config: ProblemRunnerConfig): SandboxExecutionResult {
  const start = performance.now();
  const logs: TerminalLogEntry[] = [];
  const mockConsole = {
    log: (...args: unknown[]) => logs.push({ type: "log", text: args.map(formatLogArg).join(" ") }),
    warn: (...args: unknown[]) =>
      logs.push({ type: "warn", text: args.map(formatLogArg).join(" ") }),
    error: (...args: unknown[]) =>
      logs.push({ type: "error", text: args.map(formatLogArg).join(" ") }),
  };

  const fullBody = `
"use strict";
${SANDBOX_PRELUDE}
${code}
;
${buildInvocationCode(config.functionName, config.kind, config.comparator)}
`;

  type CompiledRunnerFn = (
    console: typeof mockConsole,
    __visibleCases: ProblemRunnerConfig["visibleTestCases"],
    __hiddenCases: ProblemRunnerConfig["hiddenTestCases"]
  ) => {
    visibleResults: VisibleTestResult[];
    hiddenResults: HiddenTestResult[];
  };

  let compiledFn: CompiledRunnerFn;

  try {
    compiledFn = new Function(
      "console",
      "__visibleCases",
      "__hiddenCases",
      fullBody
    ) as unknown as CompiledRunnerFn;
  } catch (err) {
    return {
      compiled: false,
      compileError: err instanceof Error ? err.message : String(err),
      allPassed: false,
      totalPassed: 0,
      totalCount: config.visibleTestCases.length + config.hiddenTestCases.length,
      durationMs: Math.round(performance.now() - start),
      logs,
      visibleResults: [],
      hiddenResults: [],
      trustLevel: "client-practice",
    };
  }

  try {
    const out = compiledFn!(mockConsole, config.visibleTestCases, config.hiddenTestCases);
    const allResults = [...out.visibleResults, ...out.hiddenResults];
    const totalPassed = allResults.filter((r) => r.passed).length;
    const totalCount = allResults.length;

    return {
      compiled: true,
      allPassed: totalCount > 0 && totalPassed === totalCount,
      totalPassed,
      totalCount,
      durationMs: Math.max(1, Math.round(performance.now() - start)),
      logs,
      visibleResults: out.visibleResults,
      hiddenResults: out.hiddenResults,
      trustLevel: "client-practice",
    };
  } catch (err) {
    return {
      compiled: false,
      compileError: err instanceof Error ? err.message : String(err),
      allPassed: false,
      totalPassed: 0,
      totalCount: config.visibleTestCases.length + config.hiddenTestCases.length,
      durationMs: Math.round(performance.now() - start),
      logs,
      visibleResults: [],
      hiddenResults: [],
      trustLevel: "client-practice",
    };
  }
}

function isWorkerAvailable(): boolean {
  return (
    typeof Worker === "function" &&
    typeof Blob === "function" &&
    typeof URL !== "undefined" &&
    typeof URL.createObjectURL === "function" &&
    typeof URL.revokeObjectURL === "function"
  );
}

function makeUnavailableWorkerResult(totalCount: number, reason: string): SandboxExecutionResult {
  return {
    compiled: false,
    compileError: reason,
    allPassed: false,
    totalPassed: 0,
    totalCount,
    durationMs: 0,
    logs: [{ type: "error", text: reason }],
    visibleResults: [],
    hiddenResults: [],
    trustLevel: "client-practice",
  };
}

function sanitizeWorkerResult(
  raw: unknown,
  expectedVisibleCount: number,
  expectedHiddenCount: number
): SandboxExecutionResult {
  const totalCount = expectedVisibleCount + expectedHiddenCount;
  if (!raw || typeof raw !== "object") {
    return makeUnavailableWorkerResult(totalCount, "Invalid response from execution worker.");
  }
  const obj = raw as Record<string, unknown>;
  const compiled = obj["compiled"] === true;
  const visibleResults = Array.isArray(obj["visibleResults"])
    ? (obj["visibleResults"] as VisibleTestResult[]).slice(0, expectedVisibleCount)
    : [];
  const hiddenResults = Array.isArray(obj["hiddenResults"])
    ? (obj["hiddenResults"] as HiddenTestResult[]).slice(0, expectedHiddenCount)
    : [];
  const logs = Array.isArray(obj["logs"])
    ? (obj["logs"] as TerminalLogEntry[]).slice(0, 200)
    : [];

  // Recompute counts from returned case arrays instead of blindly trusting summary fields.
  // NOTE: This is sanity validation only; same-context Worker code can still forge messages.
  // Client results are ALWAYS marked `trustLevel: "client-practice"`.
  const totalPassed =
    visibleResults.filter((r) => Boolean(r && r.passed === true)).length +
    hiddenResults.filter((r) => Boolean(r && r.passed === true)).length;
  const actualCount = visibleResults.length + hiddenResults.length;

  return {
    compiled,
    compileError: typeof obj["compileError"] === "string" ? obj["compileError"] : undefined,
    allPassed: compiled && totalCount > 0 && actualCount === totalCount && totalPassed === totalCount,
    totalPassed,
    totalCount,
    durationMs:
      typeof obj["durationMs"] === "number" && Number.isFinite(obj["durationMs"])
        ? Math.max(1, Math.round(obj["durationMs"]))
        : 1,
    logs,
    visibleResults,
    hiddenResults,
    trustLevel: "client-practice",
  };
}

/**
 * Compiles and runs user JavaScript code strictly inside an ephemeral Web Worker
 * with timeout, cancellation, Blob URL cleanup, and best-effort capability shadowing.
 *
 * SECURITY NOTES:
 * - Synchronous main-thread `new Function()` fallback has been completely removed.
 * - A Web Worker is NOT a complete security boundary (same-context code can forge
 *   messages), so results are always tagged `trustLevel: "client-practice"` and must
 *   never be used as authoritative proof for server-side achievements or rankings.
 */
export async function executeInSandbox(
  code: string,
  config: ProblemRunnerConfig,
  options?: ExecuteSandboxOptions
): Promise<SandboxExecutionResult> {
  const timeoutMs = options?.timeoutMs ?? 2500;
  const totalCount = config.visibleTestCases.length + (config.hiddenTestCases?.length ?? 0);

  if (options?.signal?.aborted) {
    return makeUnavailableWorkerResult(totalCount, "Execution cancelled.");
  }

  if (!isWorkerAvailable()) {
    return makeUnavailableWorkerResult(
      totalCount,
      "Browser Web Worker execution is unavailable in this environment. Main-thread execution is disabled for safety."
    );
  }

  const workerScript = `
(function() {
  var __post = self.postMessage.bind(self);
  // Best-effort network/import capability restriction inside the Worker scope.
  // NOTE: Not a complete security boundary; use a server-side isolated judge for trusted grading.
  try { self.fetch = undefined; } catch (e) {}
  try { self.XMLHttpRequest = undefined; } catch (e) {}
  try { self.WebSocket = undefined; } catch (e) {}
  try { self.EventSource = undefined; } catch (e) {}
  try { self.importScripts = undefined; } catch (e) {}
  if (self.navigator && typeof self.navigator === "object") {
    try { self.navigator.sendBeacon = undefined; } catch (e) {}
  }

  self.onmessage = function(ev) {
    var payload = ev.data;
    var start = Date.now();
    var logs = [];
    var fmt = function(a) {
      if (typeof a === "string") return a;
      try { return JSON.stringify(a); } catch (e) { return String(a); }
    };
    var mockConsole = {
      log: function() { if (logs.length < 200) logs.push({ type: "log", text: Array.prototype.slice.call(arguments).map(fmt).join(" ") }); },
      warn: function() { if (logs.length < 200) logs.push({ type: "warn", text: Array.prototype.slice.call(arguments).map(fmt).join(" ") }); },
      error: function() { if (logs.length < 200) logs.push({ type: "error", text: Array.prototype.slice.call(arguments).map(fmt).join(" ") }); }
    };
    var body = '"use strict";\\n' + payload.prelude + '\\n' + payload.code + '\\n;\\n' + payload.invoke;
    var fn;
    try {
      fn = new Function("console", "__visibleCases", "__hiddenCases", body);
    } catch (err) {
      __post({
        compiled: false,
        compileError: err && err.message ? err.message : String(err),
        allPassed: false,
        totalPassed: 0,
        totalCount: payload.visibleCases.length + payload.hiddenCases.length,
        durationMs: Math.max(1, Date.now() - start),
        logs: logs,
        visibleResults: [],
        hiddenResults: []
      });
      return;
    }
    try {
      var out = fn(mockConsole, payload.visibleCases, payload.hiddenCases);
      __post({
        compiled: true,
        durationMs: Math.max(1, Date.now() - start),
        logs: logs,
        visibleResults: out.visibleResults,
        hiddenResults: out.hiddenResults
      });
    } catch (err) {
      __post({
        compiled: false,
        compileError: err && err.message ? err.message : String(err),
        allPassed: false,
        totalPassed: 0,
        totalCount: payload.visibleCases.length + payload.hiddenCases.length,
        durationMs: Math.max(1, Date.now() - start),
        logs: logs,
        visibleResults: [],
        hiddenResults: []
      });
    }
  };
})();
`;

  return new Promise<SandboxExecutionResult>((resolve) => {
    let settled = false;
    let url: string | null = null;
    let worker: Worker | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const cleanup = () => {
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      if (options?.signal) {
        options.signal.removeEventListener("abort", onAbort);
      }
      if (worker) {
        try {
          worker.terminate();
        } catch {
          // ignore
        }
        worker = null;
      }
      if (url) {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore
        }
        url = null;
      }
    };

    const finish = (result: SandboxExecutionResult) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(result);
    };

    const onAbort = () => {
      finish(makeUnavailableWorkerResult(totalCount, "Execution cancelled."));
    };

    try {
      const blob = new Blob([workerScript], { type: "application/javascript" });
      url = URL.createObjectURL(blob);
      worker = new Worker(url);
    } catch (err) {
      finish(
        makeUnavailableWorkerResult(
          totalCount,
          `Failed to start browser Worker: ${err instanceof Error ? err.message : String(err)}`
        )
      );
      return;
    }

    if (options?.signal) {
      options.signal.addEventListener("abort", onAbort, { once: true });
    }

    timer = setTimeout(() => {
      finish({
        compiled: false,
        compileError: `Time Limit Exceeded (${timeoutMs}ms) — check for infinite loops.`,
        allPassed: false,
        totalPassed: 0,
        totalCount,
        durationMs: timeoutMs,
        logs: [{ type: "error", text: `Execution terminated after ${timeoutMs}ms timeout.` }],
        visibleResults: [],
        hiddenResults: [],
        trustLevel: "client-practice",
      });
    }, timeoutMs);

    worker.onmessage = (event: MessageEvent<unknown>) => {
      finish(
        sanitizeWorkerResult(
          event.data,
          config.visibleTestCases.length,
          config.hiddenTestCases?.length ?? 0
        )
      );
    };

    worker.onerror = (err) => {
      finish(makeUnavailableWorkerResult(totalCount, err.message || "Worker execution error"));
    };

    worker.postMessage({
      prelude: SANDBOX_PRELUDE,
      code,
      invoke: buildInvocationCode(config.functionName, config.kind, config.comparator),
      visibleCases: config.visibleTestCases,
      hiddenCases: config.hiddenTestCases ?? [],
    });
  });
}

/**
 * Evaluates a quick REPL expression inside an isolated ephemeral Web Worker.
 * Never evaluates user code on the main page thread.
 */
export async function evaluateTerminalExpression(
  code: string,
  expression: string,
  timeoutMs = 1500
): Promise<ReplEvalResult> {
  if (!isWorkerAvailable()) {
    return {
      ok: false,
      output:
        "REPL requires browser Web Worker support. Main-thread evaluation is disabled for safety.",
      logs: [],
    };
  }

  const workerScript = `
(function() {
  var __post = self.postMessage.bind(self);
  try { self.fetch = undefined; } catch (e) {}
  try { self.XMLHttpRequest = undefined; } catch (e) {}
  try { self.WebSocket = undefined; } catch (e) {}
  try { self.importScripts = undefined; } catch (e) {}

  self.onmessage = function(ev) {
    var payload = ev.data;
    var logs = [];
    var fmt = function(a) {
      if (typeof a === "string") return a;
      try { return JSON.stringify(a); } catch (e) { return String(a); }
    };
    var mockConsole = {
      log: function() { if (logs.length < 100) logs.push({ type: "log", text: Array.prototype.slice.call(arguments).map(fmt).join(" ") }); },
      warn: function() { if (logs.length < 100) logs.push({ type: "warn", text: Array.prototype.slice.call(arguments).map(fmt).join(" ") }); },
      error: function() { if (logs.length < 100) logs.push({ type: "error", text: Array.prototype.slice.call(arguments).map(fmt).join(" ") }); }
    };
    try {
      var fn = new Function("console", '"use strict";\\n' + payload.prelude + '\\n' + payload.code + '\\n;\\nreturn (' + payload.expression + ');');
      var val = fn(mockConsole);
      __post({ ok: true, output: val === undefined ? "undefined" : fmt(val), logs: logs });
    } catch (err) {
      __post({ ok: false, output: err && err.message ? err.message : String(err), logs: logs });
    }
  };
})();
`;

  return new Promise<ReplEvalResult>((resolve) => {
    let settled = false;
    let url: string | null = null;
    let worker: Worker | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const finish = (res: ReplEvalResult) => {
      if (settled) return;
      settled = true;
      if (timer !== null) clearTimeout(timer);
      if (worker) {
        try {
          worker.terminate();
        } catch {
          // ignore
        }
      }
      if (url) {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore
        }
      }
      resolve(res);
    };

    try {
      const blob = new Blob([workerScript], { type: "application/javascript" });
      url = URL.createObjectURL(blob);
      worker = new Worker(url);
    } catch (err) {
      finish({
        ok: false,
        output: `Failed to start REPL Worker: ${err instanceof Error ? err.message : String(err)}`,
        logs: [],
      });
      return;
    }

    timer = setTimeout(() => {
      finish({
        ok: false,
        output: `REPL evaluation timed out (${timeoutMs}ms).`,
        logs: [],
      });
    }, timeoutMs);

    worker.onmessage = (ev: MessageEvent<ReplEvalResult>) => {
      finish(ev.data);
    };
    worker.onerror = (err) => {
      finish({ ok: false, output: err.message || "REPL Worker error.", logs: [] });
    };
    worker.postMessage({ prelude: SANDBOX_PRELUDE, code, expression });
  });
}

/**
 * Test-only synchronous runner for verifying canonical server test suites in
 * Node/Vitest where browser Web Workers do not exist. Never call from UI code.
 */
export function __runServerReferenceSuiteForTests(
  code: string,
  config: ProblemRunnerConfig
): SandboxExecutionResult {
  return runSynchronously(code, config);
}
