import type { ProblemRunnerConfig } from "@/lib/data/problem-guides-types";
import type { SandboxExecutionResult } from "./sandbox";


const PYTHON_RUNNER_PRELUDE = `
import json, sys, io, copy

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

class _Node:
    def __init__(self, val=0, neighbors=None):
        self.val = val
        self.neighbors = neighbors if neighbors is not None else []

Node = _Node

def __array_to_list(arr):
    if not arr:
        return None
    dummy = ListNode(0)
    cur = dummy
    for x in arr:
        cur.next = ListNode(x)
        cur = cur.next
    return dummy.next

def __array_to_cycle_list(arr, pos):
    if not arr:
        return None
    nodes = [ListNode(x) for x in arr]
    for i in range(len(nodes) - 1):
        nodes[i].next = nodes[i + 1]
    if isinstance(pos, int) and 0 <= pos < len(nodes):
        nodes[-1].next = nodes[pos]
    return nodes[0]

def __list_to_array(head):
    res = []
    seen = set()
    cur = head
    while cur is not None:
        if id(cur) in seen:
            break
        seen.add(id(cur))
        res.append(cur.val)
        cur = cur.next
    return res

def __array_to_tree(arr):
    if not arr or arr[0] is None:
        return None
    root = TreeNode(arr[0])
    q = [root]
    i = 1
    while q and i < len(arr):
        node = q.pop(0)
        if i < len(arr) and arr[i] is not None:
            node.left = TreeNode(arr[i])
            q.append(node.left)
        i += 1
        if i < len(arr) and arr[i] is not None:
            node.right = TreeNode(arr[i])
            q.append(node.right)
        i += 1
    return root

def __tree_to_array(root):
    if root is None:
        return []
    res = []
    q = [root]
    while q:
        node = q.pop(0)
        if node is not None:
            res.append(node.val)
            q.append(node.left)
            q.append(node.right)
        else:
            res.append(None)
    while res and res[-1] is None:
        res.pop()
    return res

def __find_tree_node(root, val):
    if root is None:
        return None
    if root.val == val:
        return root
    return __find_tree_node(root.left, val) or __find_tree_node(root.right, val)

def __adj_to_graph(adj):
    if not adj:
        return None
    nodes = [_Node(i + 1) for i in range(len(adj))]
    for i, nbrs in enumerate(adj):
        for n in nbrs:
            nodes[i].neighbors.append(nodes[n - 1])
    return nodes[0]

def __graph_to_adj(node):
    if node is None:
        return []
    visited = {node.val: node}
    q = [node]
    while q:
        cur = q.pop(0)
        for nb in cur.neighbors:
            if nb.val not in visited:
                visited[nb.val] = nb
                q.append(nb)
    max_val = max(visited.keys()) if visited else 0
    return [[nb.val for nb in visited[v].neighbors] if v in visited else [] for v in range(1, max_val + 1)]

def __compare_result(actual, expected, comparator):
    if comparator == "unorderedArray":
        if not isinstance(actual, list) or not isinstance(expected, list) or len(actual) != len(expected):
            return False
        return sorted(actual, key=lambda x: str(x)) == sorted(expected, key=lambda x: str(x))
    if comparator == "unorderedNestedArray":
        if not isinstance(actual, list) or not isinstance(expected, list) or len(actual) != len(expected):
            return False
        def norm(arr):
            return sorted([sorted(inner, key=lambda x: str(x)) if isinstance(inner, list) else inner for inner in arr], key=lambda x: json.dumps(x))
        return norm(actual) == norm(expected)
    return actual == expected

def __invoke_case(target, raw_args, kind):
    args = copy.deepcopy(raw_args)
    if kind == "inPlaceMatrix":
        mat = args[0]
        target(mat)
        return mat
    if kind == "linkedList":
        return __list_to_array(target(__array_to_list(args[0])))
    if kind == "linkedListMerge":
        return __list_to_array(target(__array_to_list(args[0]), __array_to_list(args[1])))
    if kind == "linkedListCycle":
        return target(__array_to_cycle_list(args[0], args[1]))
    if kind == "removeNth":
        return __list_to_array(target(__array_to_list(args[0]), args[1]))
    if kind == "tree":
        root = __array_to_tree(args[0])
        return target(root, *args[1:])
    if kind == "treeReturnArray":
        return __tree_to_array(target(__array_to_tree(args[0])))
    if kind == "treeTwo":
        return target(__array_to_tree(args[0]), __array_to_tree(args[1]))
    if kind == "treeBuild":
        return __tree_to_array(target(args[0], args[1]))
    if kind == "lcaBst":
        root = __array_to_tree(args[0])
        ans = target(root, __find_tree_node(root, args[1]), __find_tree_node(root, args[2]))
        return ans.val if ans is not None else None
    if kind == "cloneGraph":
        g_node = __adj_to_graph(args[0])
        cloned = target(g_node)
        if g_node is not None and cloned is g_node:
            raise Exception("Returned original graph reference instead of a deep clone.")
        return __graph_to_adj(cloned)
    if kind == "classOps":
        ops, params = args[0], args[1]
        inst = None
        results = []
        for i, op in enumerate(ops):
            p = params[i] if i < len(params) else []
            if i == 0:
                inst = target(*p)
                results.append(None)
            else:
                r = getattr(inst, op)(*p)
                results.append(r)
        return results
    return target(*args)
`;

const PINNED_PYODIDE_VERSION = "0.27.4";
const PYODIDE_CDN_BASE = `https://cdn.jsdelivr.net/pyodide/v${PINNED_PYODIDE_VERSION}/full/`;
const DEFAULT_INIT_TIMEOUT_MS = 20_000;
const DEFAULT_EXEC_TIMEOUT_MS = 5_000;

export interface PythonExecutionOptions {
  initTimeoutMs?: number;
  execTimeoutMs?: number;
  signal?: AbortSignal;
}

interface ActivePythonSession {
  requestId: number;
  worker: Worker;
  blobUrl: string;
  cancel: () => void;
}

let nextRequestId = 1;
let activeSession: ActivePythonSession | null = null;

/**
 * Terminates any in-flight Python Worker and revokes its Blob URL.
 * Safe to call on route navigation or component unmount.
 */
export function cancelActivePythonExecution(): void {
  if (activeSession) {
    activeSession.cancel();
    activeSession = null;
  }
}

function buildPythonWorkerScript(): string {
  return `
importScripts("${PYODIDE_CDN_BASE}pyodide.js");
let pyodideReady = null;
async function ensurePyodide() {
  if (!pyodideReady) {
    pyodideReady = loadPyodide({ indexURL: "${PYODIDE_CDN_BASE}" });
  }
  return pyodideReady;
}
self.onmessage = async function(ev) {
  const payload = ev.data;
  const reqId = payload.requestId;
  const start = Date.now();
  try {
    const pyodide = await ensurePyodide();
    self.postMessage({ type: "ready", requestId: reqId });
    const runnerScript = payload.prelude + "\\n" +
      "__logs = []\\n" +
      "__buf = io.StringIO()\\n" +
      "__old_out = sys.stdout\\n" +
      "sys.stdout = __buf\\n" +
      "__compiled = True\\n" +
      "__compile_err = None\\n" +
      "__vis_res = []\\n" +
      "__hid_res = []\\n" +
      "try:\\n" +
      "    __ns = {'ListNode': ListNode, 'TreeNode': TreeNode, '_Node': _Node, 'Node': Node}\\n" +
      "    exec(" + JSON.stringify(payload.code) + ", __ns)\\n" +
      "    if " + JSON.stringify(payload.functionName) + " not in __ns:\\n" +
      "        raise NameError('Expected ' + " + JSON.stringify(payload.functionName) + " + ' to be defined.')\\n" +
      "    __target = __ns[" + JSON.stringify(payload.functionName) + "]\\n" +
      "    __vis_cases = json.loads(" + JSON.stringify(JSON.stringify(payload.visibleCases)) + ")\\n" +
      "    __hid_cases = json.loads(" + JSON.stringify(JSON.stringify(payload.hiddenCases)) + ")\\n" +
      "    for vc in __vis_cases:\\n" +
      "        try:\\n" +
      "            actual = __invoke_case(__target, vc['args'], " + JSON.stringify(payload.kind) + ")\\n" +
      "            ok = __compare_result(actual, vc['expected'], " + JSON.stringify(payload.comparator) + ")\\n" +
      "            __vis_res.append({'id': vc['id'], 'label': vc['label'], 'passed': ok, 'inputDisplay': vc['inputDisplay'], 'expectedDisplay': vc['expectedDisplay'], 'actualDisplay': json.dumps(actual)})\\n" +
      "        except Exception as e:\\n" +
      "            __vis_res.append({'id': vc['id'], 'label': vc['label'], 'passed': False, 'inputDisplay': vc['inputDisplay'], 'expectedDisplay': vc['expectedDisplay'], 'actualDisplay': 'Error', 'error': str(e)})\\n" +
      "    for idx, hc in enumerate(__hid_cases):\\n" +
      "        h_input = hc.get('inputDisplay') or ', '.join(json.dumps(a) for a in hc['args'])\\n" +
      "        h_expected = hc.get('expectedDisplay') or json.dumps(hc['expected'])\\n" +
      "        try:\\n" +
      "            h_actual = __invoke_case(__target, hc['args'], " + JSON.stringify(payload.kind) + ")\\n" +
      "            h_ok = __compare_result(h_actual, hc['expected'], " + JSON.stringify(payload.comparator) + ")\\n" +
      "            if h_ok:\\n" +
      "                __hid_res.append({'id': hc['id'], 'index': idx + 1, 'passed': True, 'failureClue': hc['failureClue']})\\n" +
      "            else:\\n" +
      "                __hid_res.append({'id': hc['id'], 'index': idx + 1, 'passed': False, 'failureClue': hc['failureClue'], 'inputDisplay': h_input, 'expectedDisplay': h_expected, 'actualDisplay': json.dumps(h_actual)})\\n" +
      "        except Exception as e:\\n" +
      "            __hid_res.append({'id': hc['id'], 'index': idx + 1, 'passed': False, 'failureClue': hc['failureClue'], 'inputDisplay': h_input, 'expectedDisplay': h_expected, 'actualDisplay': 'Error', 'error': str(e)})\\n" +
      "except Exception as e:\\n" +
      "    __compiled = False\\n" +
      "    __compile_err = str(e)\\n" +
      "finally:\\n" +
      "    sys.stdout = __old_out\\n" +
      "__stdout_lines = [l for l in __buf.getvalue().splitlines() if l]\\n" +
      "json.dumps({'compiled': __compiled, 'compileError': __compile_err, 'stdout': __stdout_lines, 'visibleResults': __vis_res, 'hiddenResults': __hid_res})\\n";

    const rawJson = await pyodide.runPythonAsync(runnerScript);
    const parsed = JSON.parse(rawJson);
    const vis = Array.isArray(parsed.visibleResults) ? parsed.visibleResults : [];
    const hid = Array.isArray(parsed.hiddenResults) ? parsed.hiddenResults : [];
    const totalPassed = vis.filter(r => r.passed).length + hid.filter(r => r.passed).length;
    const totalCount = vis.length + hid.length;
    self.postMessage({
      type: "result",
      requestId: reqId,
      data: {
        compiled: Boolean(parsed.compiled),
        compileError: parsed.compileError || undefined,
        allPassed: Boolean(parsed.compiled) && totalCount > 0 && totalPassed === totalCount,
        totalPassed,
        totalCount,
        durationMs: Math.max(1, Date.now() - start),
        logs: (parsed.stdout || []).map(t => ({ type: "log", text: t })),
        visibleResults: vis,
        hiddenResults: hid
      }
    });
  } catch (err) {
    self.postMessage({
      type: "result",
      requestId: reqId,
      data: {
        compiled: false,
        compileError: "Python WebAssembly runtime error (check internet connection for Pyodide CDN): " + (err && err.message ? err.message : String(err)),
        allPassed: false,
        totalPassed: 0,
        totalCount: payload.visibleCases.length + payload.hiddenCases.length,
        durationMs: Math.max(1, Date.now() - start),
        logs: [],
        visibleResults: [],
        hiddenResults: []
      }
    });
  }
};
`;
}

/**
 * Executes Python 3 code using an isolated per-request Pyodide WASM Worker with:
 * - Request ID correlation (a timed-out worker can never resolve a later request)
 * - Separate runtime initialization timeout and execution timeout
 * - Automatic Blob URL cleanup and cancellation support
 * - Cancellation of superseded overlapping calls
 *
 * NOTE: Client-side Pyodide execution is tagged `trustLevel: "client-practice"` and
 * is NOT authoritative proof for verified server-side grading.
 */
export async function executePythonInBrowser(
  code: string,
  config: ProblemRunnerConfig,
  options?: PythonExecutionOptions
): Promise<SandboxExecutionResult> {
  const totalCount = config.visibleTestCases.length + (config.hiddenTestCases?.length ?? 0);
  const initTimeoutMs = options?.initTimeoutMs ?? DEFAULT_INIT_TIMEOUT_MS;
  const execTimeoutMs = options?.execTimeoutMs ?? DEFAULT_EXEC_TIMEOUT_MS;

  if (options?.signal?.aborted) {
    return {
      compiled: false,
      compileError: "Python execution cancelled.",
      allPassed: false,
      totalPassed: 0,
      totalCount,
      durationMs: 0,
      logs: [],
      visibleResults: [],
      hiddenResults: [],
      trustLevel: "client-practice",
    };
  }

  if (
    typeof Worker !== "function" ||
    typeof Blob !== "function" ||
    typeof URL === "undefined" ||
    typeof URL.createObjectURL !== "function" ||
    typeof URL.revokeObjectURL !== "function"
  ) {
    return {
      compiled: false,
      compileError: "Python WebAssembly execution requires a browser Web Worker environment.",
      allPassed: false,
      totalPassed: 0,
      totalCount,
      durationMs: 0,
      logs: [],
      visibleResults: [],
      hiddenResults: [],
      trustLevel: "client-practice",
    };
  }

  // Cancel any earlier overlapping Python execution so responses can never race.
  cancelActivePythonExecution();

  const requestId = nextRequestId++;

  return new Promise<SandboxExecutionResult>((resolve) => {
    let settled = false;
    let initTimer: ReturnType<typeof setTimeout> | null = null;
    let execTimer: ReturnType<typeof setTimeout> | null = null;
    let blobUrl: string | null = null;
    let worker: Worker | null = null;

    const cleanup = () => {
      if (initTimer !== null) {
        clearTimeout(initTimer);
        initTimer = null;
      }
      if (execTimer !== null) {
        clearTimeout(execTimer);
        execTimer = null;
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
      if (blobUrl) {
        try {
          URL.revokeObjectURL(blobUrl);
        } catch {
          // ignore
        }
        blobUrl = null;
      }
      if (activeSession?.requestId === requestId) {
        activeSession = null;
      }
    };

    const finish = (result: SandboxExecutionResult) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({ ...result, trustLevel: "client-practice" });
    };

    const onAbort = () => {
      finish({
        compiled: false,
        compileError: "Python execution cancelled.",
        allPassed: false,
        totalPassed: 0,
        totalCount,
        durationMs: 0,
        logs: [],
        visibleResults: [],
        hiddenResults: [],
        trustLevel: "client-practice",
      });
    };

    try {
      const blob = new Blob([buildPythonWorkerScript()], { type: "application/javascript" });
      blobUrl = URL.createObjectURL(blob);
      worker = new Worker(blobUrl);
    } catch (err) {
      finish({
        compiled: false,
        compileError: `Failed to initialize Python Worker: ${err instanceof Error ? err.message : String(err)}`,
        allPassed: false,
        totalPassed: 0,
        totalCount,
        durationMs: 0,
        logs: [],
        visibleResults: [],
        hiddenResults: [],
        trustLevel: "client-practice",
      });
      return;
    }

    activeSession = {
      requestId,
      worker,
      blobUrl,
      cancel: onAbort,
    };

    if (options?.signal) {
      options.signal.addEventListener("abort", onAbort, { once: true });
    }

    initTimer = setTimeout(() => {
      finish({
        compiled: false,
        compileError: `Python runtime failed to initialize within ${initTimeoutMs}ms (check internet connection to Pyodide CDN).`,
        allPassed: false,
        totalPassed: 0,
        totalCount,
        durationMs: initTimeoutMs,
        logs: [],
        visibleResults: [],
        hiddenResults: [],
        trustLevel: "client-practice",
      });
    }, initTimeoutMs);

    worker.onmessage = (ev: MessageEvent<{ type?: string; requestId?: number; data?: SandboxExecutionResult }>) => {
      const msg = ev.data;
      if (!msg || msg.requestId !== requestId) return;

      if (msg.type === "ready") {
        if (initTimer !== null) {
          clearTimeout(initTimer);
          initTimer = null;
        }
        execTimer = setTimeout(() => {
          finish({
            compiled: false,
            compileError: `Python execution timed out after ${execTimeoutMs}ms — check for infinite loops.`,
            allPassed: false,
            totalPassed: 0,
            totalCount,
            durationMs: execTimeoutMs,
            logs: [],
            visibleResults: [],
            hiddenResults: [],
            trustLevel: "client-practice",
          });
        }, execTimeoutMs);
        return;
      }

      if (msg.type === "result" && msg.data) {
        finish(msg.data);
      }
    };

    worker.onerror = (err) => {
      finish({
        compiled: false,
        compileError:
          "Failed to load Python 3 WebAssembly runtime: " + (err.message || "Network blocked"),
        allPassed: false,
        totalPassed: 0,
        totalCount,
        durationMs: 0,
        logs: [],
        visibleResults: [],
        hiddenResults: [],
        trustLevel: "client-practice",
      });
    };

    worker.postMessage({
      requestId,
      prelude: PYTHON_RUNNER_PRELUDE,
      code,
      functionName: config.functionName,
      kind: config.kind,
      comparator: config.comparator,
      visibleCases: config.visibleTestCases,
      hiddenCases: config.hiddenTestCases ?? [],
    });
  });
}
