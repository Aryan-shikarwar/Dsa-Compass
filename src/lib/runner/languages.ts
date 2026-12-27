import type { ProblemRunnerConfig } from "@/lib/data/problem-guides-types";

export type LanguageId =
  | "javascript"
  | "typescript"
  | "python"
  | "cpp"
  | "java"
  | "c"
  | "go"
  | "rust"
  | "csharp"
  | "kotlin"
  | "swift"
  | "ruby"
  | "php";

export type LanguageExecutionMode =
  "browser-js" | "browser-ts" | "browser-pyodide" | "remote-sandbox";

export interface LanguageDefinition {
  id: LanguageId;
  label: string;
  shortLabel: string;
  executionMode: LanguageExecutionMode;
  executable: boolean;
  runtimeLabel: string;
  pistonLanguage: string;
  pistonVersion: string;
}

export const SUPPORTED_LANGUAGES: LanguageDefinition[] = [
  {
    id: "javascript",
    label: "JavaScript (ES2023)",
    shortLabel: "JavaScript",
    executionMode: "browser-js",
    executable: true,
    runtimeLabel: "In-Browser Practice Worker",
    pistonLanguage: "javascript",
    pistonVersion: "18.15.0",
  },
  {
    id: "typescript",
    label: "TypeScript",
    shortLabel: "TypeScript",
    executionMode: "browser-ts",
    executable: true,
    runtimeLabel: "Transpile + In-Browser Worker",
    pistonLanguage: "typescript",
    pistonVersion: "5.0.3",
  },
  {
    id: "python",
    label: "Python 3",
    shortLabel: "Python 3",
    executionMode: "browser-pyodide",
    executable: true,
    runtimeLabel: "In-Browser Pyodide WASM",
    pistonLanguage: "python",
    pistonVersion: "3.10.0",
  },
  {
    id: "cpp",
    label: "C++17 / C++20 (GCC)",
    shortLabel: "C++",
    executionMode: "remote-sandbox",
    executable: false,
    runtimeLabel: "Unavailable — Requires Isolated Judge",
    pistonLanguage: "c++",
    pistonVersion: "10.2.0",
  },
  {
    id: "java",
    label: "Java 17 (OpenJDK)",
    shortLabel: "Java",
    executionMode: "remote-sandbox",
    executable: false,
    runtimeLabel: "Unavailable — Requires Isolated Judge",
    pistonLanguage: "java",
    pistonVersion: "15.0.2",
  },
  {
    id: "c",
    label: "C (GCC)",
    shortLabel: "C",
    executionMode: "remote-sandbox",
    executable: false,
    runtimeLabel: "Unavailable — Requires Isolated Judge",
    pistonLanguage: "c",
    pistonVersion: "10.2.0",
  },
  {
    id: "go",
    label: "Go",
    shortLabel: "Go",
    executionMode: "remote-sandbox",
    executable: false,
    runtimeLabel: "Unavailable — Requires Isolated Judge",
    pistonLanguage: "go",
    pistonVersion: "1.16.2",
  },
  {
    id: "rust",
    label: "Rust",
    shortLabel: "Rust",
    executionMode: "remote-sandbox",
    executable: false,
    runtimeLabel: "Unavailable — Requires Isolated Judge",
    pistonLanguage: "rust",
    pistonVersion: "1.68.2",
  },
  {
    id: "csharp",
    label: "C# (.NET)",
    shortLabel: "C#",
    executionMode: "remote-sandbox",
    executable: false,
    runtimeLabel: "Unavailable — Requires Isolated Judge",
    pistonLanguage: "csharp",
    pistonVersion: "6.12.0",
  },
  {
    id: "kotlin",
    label: "Kotlin",
    shortLabel: "Kotlin",
    executionMode: "remote-sandbox",
    executable: false,
    runtimeLabel: "Unavailable — Requires Isolated Judge",
    pistonLanguage: "kotlin",
    pistonVersion: "1.8.20",
  },
  {
    id: "swift",
    label: "Swift",
    shortLabel: "Swift",
    executionMode: "remote-sandbox",
    executable: false,
    runtimeLabel: "Unavailable — Requires Isolated Judge",
    pistonLanguage: "swift",
    pistonVersion: "5.3.3",
  },
  {
    id: "ruby",
    label: "Ruby",
    shortLabel: "Ruby",
    executionMode: "remote-sandbox",
    executable: false,
    runtimeLabel: "Unavailable — Requires Isolated Judge",
    pistonLanguage: "ruby",
    pistonVersion: "3.0.1",
  },
  {
    id: "php",
    label: "PHP",
    shortLabel: "PHP",
    executionMode: "remote-sandbox",
    executable: false,
    runtimeLabel: "Unavailable — Requires Isolated Judge",
    pistonLanguage: "php",
    pistonVersion: "8.2.3",
  },
];

export function getExecutableLanguages(): LanguageDefinition[] {
  return SUPPORTED_LANGUAGES.filter((l) => l.executable);
}

export function getLanguageDefinition(id: LanguageId): LanguageDefinition {
  return SUPPORTED_LANGUAGES.find((l) => l.id === id) ?? SUPPORTED_LANGUAGES[0]!;
}

function parseParamsFromStarter(starterCode: string, functionName: string): string[] {
  const fnMatch = starterCode.match(new RegExp(`function\\s+${functionName}\\s*\\(([^)]*)\\)`));
  if (!fnMatch || !fnMatch[1]) return [];
  return fnMatch[1]
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
}

type InferredType =
  | "int"
  | "bool"
  | "string"
  | "int[]"
  | "string[]"
  | "int[][]"
  | "char[][]"
  | "string[][]"
  | "ListNode"
  | "TreeNode"
  | "Node"
  | "void";

function inferValueType(val: unknown): InferredType {
  if (typeof val === "boolean") return "bool";
  if (typeof val === "number") return "int";
  if (typeof val === "string") return "string";
  if (Array.isArray(val)) {
    if (val.length === 0) return "int[]";
    const first = val[0];
    if (typeof first === "string") return "string[]";
    if (typeof first === "number") return "int[]";
    if (Array.isArray(first)) {
      const inner = first[0];
      if (typeof inner === "string")
        return first.length > 0 && first[0]?.length === 1 ? "char[][]" : "string[][]";
      return "int[][]";
    }
  }
  return "int[]";
}

function inferParamAndReturnTypes(
  config: ProblemRunnerConfig,
  params: string[]
): { paramTypes: InferredType[]; returnType: InferredType } {
  const sample = config.visibleTestCases[0];
  const args = sample?.args ?? [];
  const expected = sample?.expected;

  if (config.kind === "linkedList") {
    return { paramTypes: ["ListNode"], returnType: "ListNode" };
  }
  if (config.kind === "linkedListMerge") {
    return { paramTypes: ["ListNode", "ListNode"], returnType: "ListNode" };
  }
  if (config.kind === "linkedListCycle") {
    return { paramTypes: ["ListNode"], returnType: "bool" };
  }
  if (config.kind === "removeNth") {
    return { paramTypes: ["ListNode", "int"], returnType: "ListNode" };
  }
  if (config.kind === "treeReturnArray") {
    return { paramTypes: ["TreeNode"], returnType: "TreeNode" };
  }
  if (config.kind === "treeTwo") {
    return { paramTypes: ["TreeNode", "TreeNode"], returnType: "bool" };
  }
  if (config.kind === "treeBuild") {
    return { paramTypes: ["int[]", "int[]"], returnType: "TreeNode" };
  }
  if (config.kind === "lcaBst") {
    return { paramTypes: ["TreeNode", "TreeNode", "TreeNode"], returnType: "TreeNode" };
  }
  if (config.kind === "tree") {
    const extra = params.slice(1).map((_, idx) => inferValueType(args[idx + 1]));
    return { paramTypes: ["TreeNode", ...extra], returnType: inferValueType(expected) };
  }
  if (config.kind === "cloneGraph") {
    return { paramTypes: ["Node"], returnType: "Node" };
  }
  if (config.kind === "inPlaceMatrix") {
    return { paramTypes: ["int[][]"], returnType: "void" };
  }

  return {
    paramTypes: params.map((_, idx) => inferValueType(args[idx])),
    returnType: inferValueType(expected),
  };
}

function toSnakeCase(name: string): string {
  return name.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`);
}

function toPascalCase(name: string): string {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function mapType(t: InferredType, lang: LanguageId, isParam = false): string {
  const maps: Record<string, Record<InferredType, string>> = {
    typescript: {
      int: "number",
      bool: "boolean",
      string: "string",
      "int[]": "number[]",
      "string[]": "string[]",
      "int[][]": "number[][]",
      "char[][]": "string[][]",
      "string[][]": "string[][]",
      ListNode: "ListNode | null",
      TreeNode: "TreeNode | null",
      Node: "Node | null",
      void: "void",
    },
    cpp: {
      int: "int",
      bool: "bool",
      string: "string",
      "int[]": isParam ? "vector<int>&" : "vector<int>",
      "string[]": isParam ? "vector<string>&" : "vector<string>",
      "int[][]": isParam ? "vector<vector<int>>&" : "vector<vector<int>>",
      "char[][]": isParam ? "vector<vector<char>>&" : "vector<vector<char>>",
      "string[][]": isParam ? "vector<vector<string>>&" : "vector<vector<string>>",
      ListNode: "ListNode*",
      TreeNode: "TreeNode*",
      Node: "Node*",
      void: "void",
    },
    java: {
      int: "int",
      bool: "boolean",
      string: "String",
      "int[]": "int[]",
      "string[]": "String[]",
      "int[][]": "int[][]",
      "char[][]": "char[][]",
      "string[][]": "List<List<String>>",
      ListNode: "ListNode",
      TreeNode: "TreeNode",
      Node: "Node",
      void: "void",
    },
    c: {
      int: "int",
      bool: "bool",
      string: "char*",
      "int[]": "int*",
      "string[]": "char**",
      "int[][]": "int**",
      "char[][]": "char**",
      "string[][]": "char***",
      ListNode: "struct ListNode*",
      TreeNode: "struct TreeNode*",
      Node: "struct Node*",
      void: "void",
    },
    go: {
      int: "int",
      bool: "bool",
      string: "string",
      "int[]": "[]int",
      "string[]": "[]string",
      "int[][]": "[][]int",
      "char[][]": "[][]byte",
      "string[][]": "[][]string",
      ListNode: "*ListNode",
      TreeNode: "*TreeNode",
      Node: "*Node",
      void: "",
    },
    rust: {
      int: "i32",
      bool: "bool",
      string: "String",
      "int[]": "Vec<i32>",
      "string[]": "Vec<String>",
      "int[][]": "Vec<Vec<i32>>",
      "char[][]": "Vec<Vec<char>>",
      "string[][]": "Vec<Vec<String>>",
      ListNode: "Option<Box<ListNode>>",
      TreeNode: "Option<Rc<RefCell<TreeNode>>>",
      Node: "Option<Rc<RefCell<Node>>>",
      void: "()",
    },
    csharp: {
      int: "int",
      bool: "bool",
      string: "string",
      "int[]": "int[]",
      "string[]": "string[]",
      "int[][]": "int[][]",
      "char[][]": "char[][]",
      "string[][]": "IList<IList<string>>",
      ListNode: "ListNode",
      TreeNode: "TreeNode",
      Node: "Node",
      void: "void",
    },
    kotlin: {
      int: "Int",
      bool: "Boolean",
      string: "String",
      "int[]": "IntArray",
      "string[]": "Array<String>",
      "int[][]": "Array<IntArray>",
      "char[][]": "Array<CharArray>",
      "string[][]": "List<List<String>>",
      ListNode: "ListNode?",
      TreeNode: "TreeNode?",
      Node: "Node?",
      void: "Unit",
    },
    swift: {
      int: "Int",
      bool: "Bool",
      string: "String",
      "int[]": "[Int]",
      "string[]": "[String]",
      "int[][]": "[[Int]]",
      "char[][]": "[[Character]]",
      "string[][]": "[[String]]",
      ListNode: "ListNode?",
      TreeNode: "TreeNode?",
      Node: "Node?",
      void: "Void",
    },
  };
  return maps[lang]?.[t] ?? "auto";
}

export function getStarterCodeForLanguage(config: ProblemRunnerConfig, lang: LanguageId): string {
  if (lang === "javascript") {
    return config.starterCode;
  }

  const fnName = config.functionName;
  const isClass = config.kind === "classOps";
  const params = parseParamsFromStarter(config.starterCode, fnName);
  const { paramTypes, returnType } = inferParamAndReturnTypes(config, params);

  if (lang === "typescript") {
    if (isClass) {
      if (fnName === "MinStack") {
        return `class MinStack {\n  constructor() {\n    \n  }\n  push(val: number): void {\n    \n  }\n  pop(): void {\n    \n  }\n  top(): number {\n    return 0;\n  }\n  getMin(): number {\n    return 0;\n  }\n}`;
      }
      return `class LRUCache {\n  constructor(capacity: number) {\n    \n  }\n  get(key: number): number {\n    return -1;\n  }\n  put(key: number, value: number): void {\n    \n  }\n}`;
    }
    const typedParams = params
      .map((p, i) => `${p}: ${mapType(paramTypes[i] ?? "int", "typescript", true)}`)
      .join(", ");
    return `function ${fnName}(${typedParams}): ${mapType(returnType, "typescript")} {\n  \n}`;
  }

  if (lang === "python") {
    if (isClass) {
      if (fnName === "MinStack") {
        return `class MinStack:\n    def __init__(self):\n        pass\n\n    def push(self, val: int) -> None:\n        pass\n\n    def pop(self) -> None:\n        pass\n\n    def top(self) -> int:\n        pass\n\n    def getMin(self) -> int:\n        pass\n`;
      }
      return `class LRUCache:\n    def __init__(self, capacity: int):\n        pass\n\n    def get(self, key: int) -> int:\n        pass\n\n    def put(self, key: int, value: int) -> None:\n        pass\n`;
    }
    return `def ${fnName}(${params.join(", ")}):\n    \n`;
  }

  if (lang === "cpp") {
    if (isClass) {
      return fnName === "MinStack"
        ? `class MinStack {\npublic:\n    MinStack() {\n        \n    }\n    void push(int val) {\n        \n    }\n    void pop() {\n        \n    }\n    int top() {\n        \n    }\n    int getMin() {\n        \n    }\n};`
        : `class LRUCache {\npublic:\n    LRUCache(int capacity) {\n        \n    }\n    int get(int key) {\n        \n    }\n    void put(int key, int value) {\n        \n    }\n};`;
    }
    const pStr = params
      .map((p, i) => `${mapType(paramTypes[i] ?? "int", "cpp", true)} ${p}`)
      .join(", ");
    return `class Solution {\npublic:\n    ${mapType(returnType, "cpp")} ${fnName}(${pStr}) {\n        \n    }\n};`;
  }

  if (lang === "java") {
    if (isClass) {
      return fnName === "MinStack"
        ? `class MinStack {\n    public MinStack() {\n        \n    }\n    public void push(int val) {\n        \n    }\n    public void pop() {\n        \n    }\n    public int top() {\n        \n    }\n    public int getMin() {\n        \n    }\n}`
        : `class LRUCache {\n    public LRUCache(int capacity) {\n        \n    }\n    public int get(int key) {\n        \n    }\n    public void put(int key, int value) {\n        \n    }\n}`;
    }
    const pStr = params
      .map((p, i) => `${mapType(paramTypes[i] ?? "int", "java", true)} ${p}`)
      .join(", ");
    return `class Solution {\n    public ${mapType(returnType, "java")} ${fnName}(${pStr}) {\n        \n    }\n}`;
  }

  if (lang === "c") {
    if (isClass) {
      return `typedef struct {\n    \n} ${fnName};\n\n${fnName}* ${toSnakeCase(fnName)}Create() {\n    \n}`;
    }
    const pStr = params
      .map((p, i) => `${mapType(paramTypes[i] ?? "int", "c", true)} ${p}`)
      .join(", ");
    return `${mapType(returnType, "c")} ${fnName}(${pStr}) {\n    \n}`;
  }

  if (lang === "go") {
    if (isClass) {
      return fnName === "MinStack"
        ? `type MinStack struct {\n    \n}\n\nfunc Constructor() MinStack {\n    \n}\n\nfunc (this *MinStack) Push(val int) {\n    \n}\n\nfunc (this *MinStack) Pop() {\n    \n}\n\nfunc (this *MinStack) Top() int {\n    \n}\n\nfunc (this *MinStack) GetMin() int {\n    \n}`
        : `type LRUCache struct {\n    \n}\n\nfunc Constructor(capacity int) LRUCache {\n    \n}\n\nfunc (this *LRUCache) Get(key int) int {\n    \n}\n\nfunc (this *LRUCache) Put(key int, value int) {\n    \n}`;
    }
    const pStr = params
      .map((p, i) => `${p} ${mapType(paramTypes[i] ?? "int", "go", true)}`)
      .join(", ");
    const ret = mapType(returnType, "go");
    return `func ${fnName}(${pStr})${ret ? ` ${ret}` : ""} {\n    \n}`;
  }

  if (lang === "rust") {
    if (isClass) {
      return `struct ${fnName} {\n    \n}\n\nimpl ${fnName} {\n    fn new() -> Self {\n        \n    }\n}`;
    }
    const pStr = params
      .map((p, i) => `${toSnakeCase(p)}: ${mapType(paramTypes[i] ?? "int", "rust", true)}`)
      .join(", ");
    const ret = mapType(returnType, "rust");
    return `impl Solution {\n    pub fn ${toSnakeCase(fnName)}(${pStr})${ret === "()" ? "" : ` -> ${ret}`} {\n        \n    }\n}`;
  }

  if (lang === "csharp") {
    if (isClass) {
      return `public class ${fnName} {\n    public ${fnName}() {\n        \n    }\n}`;
    }
    const pStr = params
      .map((p, i) => `${mapType(paramTypes[i] ?? "int", "csharp", true)} ${p}`)
      .join(", ");
    return `public class Solution {\n    public ${mapType(returnType, "csharp")} ${toPascalCase(fnName)}(${pStr}) {\n        \n    }\n}`;
  }

  if (lang === "kotlin") {
    if (isClass) {
      return `class ${fnName}() {\n    \n}`;
    }
    const pStr = params
      .map((p, i) => `${p}: ${mapType(paramTypes[i] ?? "int", "kotlin", true)}`)
      .join(", ");
    const ret = mapType(returnType, "kotlin");
    return `class Solution {\n    fun ${fnName}(${pStr}): ${ret} {\n        \n    }\n}`;
  }

  if (lang === "swift") {
    if (isClass) {
      return `class ${fnName} {\n    init() {\n        \n    }\n}`;
    }
    const pStr = params
      .map((p, i) => `_ ${p}: ${mapType(paramTypes[i] ?? "int", "swift", true)}`)
      .join(", ");
    const ret = mapType(returnType, "swift");
    return `class Solution {\n    func ${fnName}(${pStr})${ret === "Void" ? "" : ` -> ${ret}`} {\n        \n    }\n}`;
  }

  if (lang === "ruby") {
    if (isClass) {
      return `class ${fnName}\n  def initialize(*args)\n    \n  end\nend`;
    }
    return `def ${toSnakeCase(fnName)}(${params.join(", ")})\n  \nend`;
  }

  // php
  if (isClass) {
    return `class ${fnName} {\n    function __construct() {\n        \n    }\n}`;
  }
  return `class Solution {\n    function ${fnName}(${params.map((p) => `$${p}`).join(", ")}) {\n        \n    }\n}`;
}
