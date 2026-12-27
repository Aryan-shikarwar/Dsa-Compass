export type AlgorithmId =
  | "binary-search"
  | "linear-search"
  | "two-pointers"
  | "sliding-window"
  | "merge-sort"
  | "quick-sort"
  | "stack"
  | "queue"
  | "linked-list"
  | "bfs"
  | "dfs"
  | "dijkstra"
  | "topological-sort"
  | "recursion"
  | "dynamic-programming";

export interface AlgorithmStep {
  stepIndex: number;
  operation: string;
  array?: number[];
  activeIndices?: number[];
  foundIndices?: number[];
  sortedIndices?: number[];
  pointers?: Record<string, number>;
  structureLabel?: string;
  structureItems?: string[];
  visitedNodes?: string[];
  activeNode?: string | null;
  callStack?: string[];
  dpTable?: number[][];
  dpHighlight?: [number, number] | null;
  distances?: Record<string, number | string>;
}

export interface AlgorithmMeta {
  id: AlgorithmId;
  name: string;
  category: "Searching" | "Sorting" | "Pointers & Windows" | "Data Structures" | "Graphs" | "Paradigms";
  timeComplexity: string;
  spaceComplexity: string;
  defaultInput: string;
  inputHint: string;
  summary: string;
}

export const ALGORITHMS: AlgorithmMeta[] = [
  {
    id: "binary-search",
    name: "Binary Search",
    category: "Searching",
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)",
    defaultInput: "2, 5, 8, 12, 16, 23, 38, 56 | 23",
    inputHint: "sorted array | target",
    summary: "Halves a sorted search space on every comparison.",
  },
  {
    id: "linear-search",
    name: "Linear Search",
    category: "Searching",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    defaultInput: "14, 7, 23, 9, 31, 5 | 9",
    inputHint: "array | target",
    summary: "Scans each element sequentially until target matches.",
  },
  {
    id: "two-pointers",
    name: "Two Pointers (Pair Sum)",
    category: "Pointers & Windows",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    defaultInput: "1, 2, 4, 6, 8, 11 | 10",
    inputHint: "sorted array | target sum",
    summary: "Moves left/right pointers inward to find a target pair.",
  },
  {
    id: "sliding-window",
    name: "Sliding Window (Max Sum k)",
    category: "Pointers & Windows",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    defaultInput: "2, 1, 5, 1, 3, 2 | 3",
    inputHint: "array | window size k",
    summary: "Reuses overlapping window sums in constant work per slide.",
  },
  {
    id: "merge-sort",
    name: "Merge Sort",
    category: "Sorting",
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(n)",
    defaultInput: "38, 27, 43, 3, 9, 82, 10",
    inputHint: "comma-separated numbers",
    summary: "Divides recursively and merges sorted halves stably.",
  },
  {
    id: "quick-sort",
    name: "Quick Sort (Lomuto)",
    category: "Sorting",
    timeComplexity: "O(n log n) avg / O(n²) worst",
    spaceComplexity: "O(log n)",
    defaultInput: "10, 7, 8, 9, 1, 5",
    inputHint: "comma-separated numbers",
    summary: "Partitions around a pivot placing smaller values left.",
  },
  {
    id: "stack",
    name: "Stack Operations (LIFO)",
    category: "Data Structures",
    timeComplexity: "O(1) push/pop",
    spaceComplexity: "O(n)",
    defaultInput: "10, 20, 30, 40",
    inputHint: "values to push then pop",
    summary: "Demonstrates last-in, first-out push and pop order.",
  },
  {
    id: "queue",
    name: "Queue Operations (FIFO)",
    category: "Data Structures",
    timeComplexity: "O(1) enqueue/dequeue",
    spaceComplexity: "O(n)",
    defaultInput: "10, 20, 30, 40",
    inputHint: "values to enqueue then dequeue",
    summary: "Demonstrates first-in, first-out enqueue and dequeue order.",
  },
  {
    id: "linked-list",
    name: "Linked List Reverse",
    category: "Data Structures",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    defaultInput: "1, 2, 3, 4, 5",
    inputHint: "node values head → tail",
    summary: "Flips next pointers iteratively using prev, curr, and next.",
  },
  {
    id: "bfs",
    name: "Breadth-First Search (BFS)",
    category: "Graphs",
    timeComplexity: "O(V + E)",
    spaceComplexity: "O(V)",
    defaultInput: "A",
    inputHint: "start node (A–F)",
    summary: "Explores graph layers outward using a FIFO queue.",
  },
  {
    id: "dfs",
    name: "Depth-First Search (DFS)",
    category: "Graphs",
    timeComplexity: "O(V + E)",
    spaceComplexity: "O(V)",
    defaultInput: "A",
    inputHint: "start node (A–F)",
    summary: "Explores as deep as possible before backtracking via stack.",
  },
  {
    id: "dijkstra",
    name: "Dijkstra Shortest Path",
    category: "Graphs",
    timeComplexity: "O((V + E) log V)",
    spaceComplexity: "O(V)",
    defaultInput: "A",
    inputHint: "source node (A–E)",
    summary: "Relaxes weighted edges greedily from lowest tentative distance.",
  },
  {
    id: "topological-sort",
    name: "Topological Sort (Kahn's)",
    category: "Graphs",
    timeComplexity: "O(V + E)",
    spaceComplexity: "O(V)",
    defaultInput: "DAG",
    inputHint: "uses fixed 6-node course DAG",
    summary: "Peels zero-in-degree vertices to order DAG dependencies.",
  },
  {
    id: "recursion",
    name: "Recursion (Factorial Stack)",
    category: "Paradigms",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    defaultInput: "5",
    inputHint: "integer n (1–8)",
    summary: "Shows call-stack frames pushed during descent and unwound on return.",
  },
  {
    id: "dynamic-programming",
    name: "Dynamic Programming (0/1 Grid)",
    category: "Paradigms",
    timeComplexity: "O(m · n)",
    spaceComplexity: "O(m · n)",
    defaultInput: "3, 4",
    inputHint: "rows, cols (2–5)",
    summary: "Builds unique-paths DP table bottom-up from base cases.",
  },
];

function parseNumbers(raw: string, fallback: number[], maxLen = 12): number[] {
  const nums = raw
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map((s) => Number(s))
    .filter((n) => Number.isFinite(n) && Math.abs(n) <= 999);
  if (nums.length === 0) return fallback;
  return nums.slice(0, maxLen);
}

function parseArrayAndParam(
  raw: string,
  defaultArr: number[],
  defaultParam: number
): { arr: number[]; param: number } {
  const [arrPart = "", paramPart = ""] = raw.split("|");
  const arr = parseNumbers(arrPart, defaultArr);
  const p = Number(paramPart.trim());
  return { arr, param: Number.isFinite(p) ? p : defaultParam };
}

export function generateAlgorithmSteps(id: AlgorithmId, rawInput: string): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  const push = (step: Omit<AlgorithmStep, "stepIndex">) => {
    steps.push({ ...step, stepIndex: steps.length });
  };

  if (id === "binary-search") {
    const { arr: unsorted, param: target } = parseArrayAndParam(
      rawInput,
      [2, 5, 8, 12, 16, 23, 38, 56],
      23
    );
    const arr = [...unsorted].sort((a, b) => a - b);
    let lo = 0;
    let hi = arr.length - 1;
    push({
      array: arr,
      pointers: { lo, hi },
      operation: `Sorted input for binary search; searching for target ${target}.`,
    });
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      push({
        array: arr,
        pointers: { lo, mid, hi },
        activeIndices: [mid],
        operation: `Compare arr[${mid}] = ${arr[mid]} with target ${target}.`,
      });
      if (arr[mid] === target) {
        push({
          array: arr,
          pointers: { mid },
          foundIndices: [mid],
          operation: `Found target ${target} at index ${mid}!`,
        });
        return steps;
      }
      if (arr[mid]! < target) {
        lo = mid + 1;
        push({
          array: arr,
          pointers: { lo, hi },
          operation: `${arr[mid]} < ${target}, discard left half → lo = ${lo}.`,
        });
      } else {
        hi = mid - 1;
        push({
          array: arr,
          pointers: { lo, hi },
          operation: `${arr[mid]} > ${target}, discard right half → hi = ${hi}.`,
        });
      }
    }
    push({ array: arr, operation: `Target ${target} not found in array.` });
    return steps;
  }

  if (id === "linear-search") {
    const { arr, param: target } = parseArrayAndParam(rawInput, [14, 7, 23, 9, 31, 5], 9);
    for (let i = 0; i < arr.length; i++) {
      push({
        array: arr,
        pointers: { i },
        activeIndices: [i],
        operation: `Inspect arr[${i}] = ${arr[i]} against target ${target}.`,
      });
      if (arr[i] === target) {
        push({
          array: arr,
          foundIndices: [i],
          pointers: { i },
          operation: `Match found at index ${i}!`,
        });
        return steps;
      }
    }
    push({ array: arr, operation: `Reached end — target ${target} not found.` });
    return steps;
  }

  if (id === "two-pointers") {
    const { arr: unsorted, param: target } = parseArrayAndParam(
      rawInput,
      [1, 2, 4, 6, 8, 11],
      10
    );
    const arr = [...unsorted].sort((a, b) => a - b);
    let l = 0;
    let r = arr.length - 1;
    while (l < r) {
      const sum = arr[l]! + arr[r]!;
      push({
        array: arr,
        pointers: { L: l, R: r },
        activeIndices: [l, r],
        operation: `Sum = arr[${l}] (${arr[l]}) + arr[${r}] (${arr[r]}) = ${sum} vs target ${target}.`,
      });
      if (sum === target) {
        push({
          array: arr,
          foundIndices: [l, r],
          pointers: { L: l, R: r },
          operation: `Found pair (${arr[l]}, ${arr[r]}) at indices [${l}, ${r}]!`,
        });
        return steps;
      }
      if (sum < target) l++;
      else r--;
    }
    push({ array: arr, operation: `No pair sums to ${target}.` });
    return steps;
  }

  if (id === "sliding-window") {
    const { arr, param: rawK } = parseArrayAndParam(rawInput, [2, 1, 5, 1, 3, 2], 3);
    const k = Math.max(1, Math.min(arr.length, Math.round(rawK) || 3));
    let sum = 0;
    let best = -Infinity;
    let bestStart = 0;
    for (let i = 0; i < arr.length; i++) {
      sum += arr[i]!;
      if (i >= k) sum -= arr[i - k]!;
      if (i >= k - 1) {
        const start = i - k + 1;
        const winIdx = Array.from({ length: k }, (_, offset) => start + offset);
        if (sum > best) {
          best = sum;
          bestStart = start;
        }
        push({
          array: arr,
          activeIndices: winIdx,
          pointers: { start, end: i },
          structureLabel: "Window Stats",
          structureItems: [`curSum=${sum}`, `bestSum=${best}`],
          operation: `Window [${start}..${i}] sum = ${sum}; best so far = ${best}.`,
        });
      }
    }
    push({
      array: arr,
      foundIndices: Array.from({ length: k }, (_, offset) => bestStart + offset),
      operation: `Maximum subarray sum of size ${k} is ${best} at [${bestStart}..${bestStart + k - 1}].`,
    });
    return steps;
  }

  if (id === "merge-sort") {
    const arr = parseNumbers(rawInput, [38, 27, 43, 3, 9, 82, 10], 10);
    push({ array: [...arr], operation: "Initial unsorted array." });
    const work = [...arr];
    const mergeSort = (l: number, r: number) => {
      if (l >= r) return;
      const m = Math.floor((l + r) / 2);
      mergeSort(l, m);
      mergeSort(m + 1, r);
      const left = work.slice(l, m + 1);
      const right = work.slice(m + 1, r + 1);
      let i = 0;
      let j = 0;
      let k = l;
      while (i < left.length && j < right.length) {
        if (left[i]! <= right[j]!) work[k++] = left[i++]!;
        else work[k++] = right[j++]!;
      }
      while (i < left.length) work[k++] = left[i++]!;
      while (j < right.length) work[k++] = right[j++]!;
      push({
        array: [...work],
        activeIndices: Array.from({ length: r - l + 1 }, (_, x) => l + x),
        operation: `Merged range [${l}..${r}] into [${work.slice(l, r + 1).join(", ")}].`,
      });
    };
    mergeSort(0, work.length - 1);
    push({
      array: [...work],
      sortedIndices: work.map((_, i) => i),
      operation: "Array fully sorted with Merge Sort!",
    });
    return steps;
  }

  if (id === "quick-sort") {
    const arr = parseNumbers(rawInput, [10, 7, 8, 9, 1, 5], 10);
    const work = [...arr];
    push({ array: [...work], operation: "Initial array before Lomuto Quick Sort." });
    const qsort = (lo: number, hi: number) => {
      if (lo >= hi) return;
      const pivot = work[hi]!;
      let i = lo;
      for (let j = lo; j < hi; j++) {
        push({
          array: [...work],
          activeIndices: [j, hi],
          pointers: { i, j, pivot: hi },
          operation: `Compare arr[${j}]=${work[j]} against pivot=${pivot}.`,
        });
        if (work[j]! <= pivot) {
          [work[i], work[j]] = [work[j]!, work[i]!];
          i++;
        }
      }
      [work[i], work[hi]] = [work[hi]!, work[i]!];
      push({
        array: [...work],
        foundIndices: [i],
        operation: `Placed pivot ${pivot} at final sorted index ${i}.`,
      });
      qsort(lo, i - 1);
      qsort(i + 1, hi);
    };
    qsort(0, work.length - 1);
    push({
      array: [...work],
      sortedIndices: work.map((_, idx) => idx),
      operation: "Array fully sorted with Quick Sort!",
    });
    return steps;
  }

  if (id === "stack") {
    const items = parseNumbers(rawInput, [10, 20, 30, 40], 8);
    const st: string[] = [];
    for (const v of items) {
      st.push(String(v));
      push({
        structureLabel: "Stack (Top → Right)",
        structureItems: [...st],
        operation: `PUSH ${v} — stack size is now ${st.length}.`,
      });
    }
    while (st.length > 0) {
      const popped = st.pop()!;
      push({
        structureLabel: "Stack (Top → Right)",
        structureItems: [...st],
        operation: `POP ${popped} (LIFO) — remaining size ${st.length}.`,
      });
    }
    return steps;
  }

  if (id === "queue") {
    const items = parseNumbers(rawInput, [10, 20, 30, 40], 8);
    const q: string[] = [];
    for (const v of items) {
      q.push(String(v));
      push({
        structureLabel: "Queue (Front → Left)",
        structureItems: [...q],
        operation: `ENQUEUE ${v} — queue size is now ${q.length}.`,
      });
    }
    while (q.length > 0) {
      const out = q.shift()!;
      push({
        structureLabel: "Queue (Front → Left)",
        structureItems: [...q],
        operation: `DEQUEUE ${out} (FIFO) — remaining size ${q.length}.`,
      });
    }
    return steps;
  }

  if (id === "linked-list") {
    const nodes = parseNumbers(rawInput, [1, 2, 3, 4, 5], 8);
    push({
      array: [...nodes],
      pointers: { curr: 0 },
      structureLabel: "Reversed Prefix",
      structureItems: ["null"],
      operation: `Initial list: ${nodes.join(" → ")} → null.`,
    });
    const rev: string[] = [];
    for (let i = 0; i < nodes.length; i++) {
      rev.unshift(String(nodes[i]!));
      push({
        array: [...nodes],
        activeIndices: [i],
        pointers: { prev: i, curr: i + 1 },
        structureLabel: "Reversed Prefix",
        structureItems: [...rev, "null"],
        operation: `Reverse pointer of node ${nodes[i]} to point to previous node.`,
      });
    }
    push({
      array: [...nodes].reverse(),
      sortedIndices: nodes.map((_, i) => i),
      operation: `Reversed list complete: ${[...nodes].reverse().join(" → ")} → null.`,
    });
    return steps;
  }

  if (id === "bfs" || id === "dfs") {
    const adj: Record<string, string[]> = {
      A: ["B", "C"],
      B: ["A", "D", "E"],
      C: ["A", "E"],
      D: ["B", "F"],
      E: ["B", "C", "F"],
      F: ["D", "E"],
    };
    const startRaw = rawInput.trim().toUpperCase().slice(0, 1);
    const start = adj[startRaw] ? startRaw : "A";
    const visited = new Set<string>();
    const order: string[] = [];

    if (id === "bfs") {
      const q = [start];
      visited.add(start);
      while (q.length > 0) {
        const cur = q.shift()!;
        order.push(cur);
        for (const nxt of adj[cur] ?? []) {
          if (!visited.has(nxt)) {
            visited.add(nxt);
            q.push(nxt);
          }
        }
        push({
          activeNode: cur,
          visitedNodes: [...order],
          structureLabel: "BFS Queue",
          structureItems: [...q],
          operation: `Visit ${cur}; enqueue unvisited neighbors → queue: [${q.join(", ")}].`,
        });
      }
      return steps;
    }

    const st = [start];
    while (st.length > 0) {
      const cur = st.pop()!;
      if (visited.has(cur)) continue;
      visited.add(cur);
      order.push(cur);
      const neighbors = [...(adj[cur] ?? [])].reverse();
      for (const nxt of neighbors) {
        if (!visited.has(nxt)) st.push(nxt);
      }
      push({
        activeNode: cur,
        visitedNodes: [...order],
        structureLabel: "DFS Stack",
        structureItems: [...st],
        operation: `Visit ${cur}; push unvisited neighbors → stack: [${st.join(", ")}].`,
      });
    }
    return steps;
  }

  if (id === "dijkstra") {
    const graph: Record<string, Array<[string, number]>> = {
      A: [["B", 4], ["C", 2]],
      B: [["C", 1], ["D", 5]],
      C: [["B", 1], ["D", 8], ["E", 10]],
      D: [["E", 2]],
      E: [],
    };
    const startRaw = rawInput.trim().toUpperCase().slice(0, 1);
    const src = graph[startRaw] ? startRaw : "A";
    const dist: Record<string, number> = { A: Infinity, B: Infinity, C: Infinity, D: Infinity, E: Infinity };
    dist[src] = 0;
    const settled = new Set<string>();
    const fmt = () =>
      Object.fromEntries(Object.entries(dist).map(([k, v]) => [k, v === Infinity ? "∞" : v]));

    push({
      activeNode: src,
      distances: fmt(),
      operation: `Initialize distances from ${src} = 0, others = ∞.`,
    });

    while (settled.size < Object.keys(graph).length) {
      let bestNode: string | null = null;
      let bestDist = Infinity;
      for (const [k, d] of Object.entries(dist)) {
        if (!settled.has(k) && d < bestDist) {
          bestDist = d;
          bestNode = k;
        }
      }
      if (!bestNode) break;
      settled.add(bestNode);
      for (const [nxt, w] of graph[bestNode] ?? []) {
        if (dist[bestNode]! + w < dist[nxt]!) {
          dist[nxt] = dist[bestNode]! + w;
        }
      }
      push({
        activeNode: bestNode,
        visitedNodes: Array.from(settled),
        distances: fmt(),
        operation: `Settle ${bestNode} (dist=${bestDist}) and relax outgoing edges.`,
      });
    }
    return steps;
  }

  if (id === "topological-sort") {
    const dag: Record<string, string[]> = {
      CS101: ["DSA", "Sys"],
      DSA: ["Graphs", "DP"],
      Sys: ["Dist"],
      Graphs: ["Dist"],
      DP: [],
      Dist: [],
    };
    const indeg: Record<string, number> = {};
    for (const k of Object.keys(dag)) indeg[k] = 0;
    for (const list of Object.values(dag)) {
      for (const v of list) indeg[v] = (indeg[v] ?? 0) + 1;
    }
    const q = Object.keys(indeg).filter((k) => indeg[k] === 0);
    const order: string[] = [];
    push({
      structureLabel: "Zero In-Degree Queue",
      structureItems: [...q],
      operation: `Initialize queue with zero-in-degree nodes: [${q.join(", ")}].`,
    });
    while (q.length > 0) {
      const u = q.shift()!;
      order.push(u);
      for (const v of dag[u] ?? []) {
        indeg[v] = (indeg[v] ?? 1) - 1;
        if (indeg[v] === 0) q.push(v);
      }
      push({
        activeNode: u,
        visitedNodes: [...order],
        structureLabel: "Zero In-Degree Queue",
        structureItems: [...q],
        operation: `Emit ${u}; decrement neighbor in-degrees → order: ${order.join(" → ")}.`,
      });
    }
    return steps;
  }

  if (id === "recursion") {
    const n = Math.max(1, Math.min(8, Math.round(Number(rawInput.trim()) || 5)));
    const callStack: string[] = [];
    const fact = (x: number): number => {
      callStack.push(`fact(${x})`);
      push({
        callStack: [...callStack],
        operation: `Call fact(${x}) — pushed frame onto call stack.`,
      });
      if (x <= 1) {
        push({
          callStack: [...callStack],
          operation: `Base case reached: fact(${x}) returns 1.`,
        });
        callStack.pop();
        return 1;
      }
      const res = x * fact(x - 1);
      push({
        callStack: [...callStack],
        operation: `Unwind: fact(${x}) = ${x} × ${res / x} = ${res}.`,
      });
      callStack.pop();
      return res;
    };
    const total = fact(n);
    push({ callStack: [], operation: `Finished recursion: fact(${n}) = ${total}.` });
    return steps;
  }

  // dynamic-programming (unique paths grid)
  const dims = parseNumbers(rawInput, [3, 4], 2);
  const rows = Math.max(2, Math.min(5, Math.round(dims[0] ?? 3)));
  const cols = Math.max(2, Math.min(5, Math.round(dims[1] ?? 4)));
  const dp: number[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => (r === 0 || c === 0 ? 1 : 0))
  );
  push({
    dpTable: dp.map((row) => [...row]),
    dpHighlight: [0, 0],
    operation: `Initialize base cases: first row and column = 1 (${rows}×${cols} grid).`,
  });
  for (let r = 1; r < rows; r++) {
    for (let c = 1; c < cols; c++) {
      dp[r]![c] = dp[r - 1]![c]! + dp[r]![c - 1]!;
      push({
        dpTable: dp.map((row) => [...row]),
        dpHighlight: [r, c],
        operation: `dp[${r}][${c}] = dp[${r - 1}][${c}] (${dp[r - 1]![c]}) + dp[${r}][${c - 1}] (${dp[r]![c - 1]}) = ${dp[r]![c]}.`,
      });
    }
  }
  push({
    dpTable: dp.map((row) => [...row]),
    dpHighlight: [rows - 1, cols - 1],
    operation: `Complete! Unique paths to (${rows - 1}, ${cols - 1}) = ${dp[rows - 1]![cols - 1]}.`,
  });
  return steps;
}
