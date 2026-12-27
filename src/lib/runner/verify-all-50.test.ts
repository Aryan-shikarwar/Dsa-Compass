import { describe, it, expect } from "vitest";
import { SERVER_PROBLEM_TESTCASES } from "@/lib/data/problem-testcases-server";
import { __runServerReferenceSuiteForTests } from "./sandbox";

const SOLUTIONS: Record<string, string> = {
  "two-sum": `function twoSum(nums, target) { const m = new Map(); for (let i = 0; i < nums.length; i++) { const d = target - nums[i]; if (m.has(d)) return [m.get(d), i]; m.set(nums[i], i); } return []; }`,
  "best-time-to-buy-and-sell-stock": `function maxProfit(prices) { let min = Infinity, best = 0; for (const p of prices) { min = Math.min(min, p); best = Math.max(best, p - min); } return best; }`,
  "contains-duplicate": `function containsDuplicate(nums) { return new Set(nums).size !== nums.length; }`,
  "valid-anagram": `function isAnagram(s, t) { if (s.length !== t.length) return false; const c = {}; for (const ch of s) c[ch] = (c[ch] || 0) + 1; for (const ch of t) { if (!c[ch]) return false; c[ch]--; } return true; }`,
  "group-anagrams": `function groupAnagrams(strs) { const m = new Map(); for (const s of strs) { const k = s.split('').sort().join(''); if (!m.has(k)) m.set(k, []); m.get(k).push(s); } return Array.from(m.values()); }`,
  "top-k-frequent-elements": `function topKFrequent(nums, k) { const m = new Map(); for (const x of nums) m.set(x, (m.get(x) || 0) + 1); return Array.from(m.entries()).sort((a,b) => b[1]-a[1]).slice(0, k).map(e => e[0]); }`,
  "product-of-array-except-self": `function productExceptSelf(nums) { const n = nums.length, res = new Array(n).fill(1); let pre = 1; for (let i = 0; i < n; i++) { res[i] = pre; pre *= nums[i]; } let suf = 1; for (let i = n-1; i >= 0; i--) { res[i] *= suf; suf *= nums[i]; } return res.map(x => x === 0 ? 0 : x); }`,
  "longest-consecutive-sequence": `function longestConsecutive(nums) { const s = new Set(nums); let best = 0; for (const x of s) { if (!s.has(x-1)) { let cur = x, len = 1; while (s.has(cur+1)) { cur++; len++; } best = Math.max(best, len); } } return best; }`,
  "valid-palindrome": `function isPalindrome(s) { const t = s.toLowerCase().replace(/[^a-z0-9]/g, ''); let l = 0, r = t.length - 1; while (l < r) { if (t[l++] !== t[r--]) return false; } return true; }`,
  "3sum": `function threeSum(nums) { nums.sort((a,b) => a-b); const res = []; for (let i = 0; i < nums.length - 2; i++) { if (i > 0 && nums[i] === nums[i-1]) continue; let l = i+1, r = nums.length-1; while (l < r) { const sum = nums[i]+nums[l]+nums[r]; if (sum === 0) { res.push([nums[i], nums[l], nums[r]]); while (l < r && nums[l] === nums[l+1]) l++; while (l < r && nums[r] === nums[r-1]) r--; l++; r--; } else if (sum < 0) l++; else r--; } } return res; }`,
  "container-with-most-water": `function maxArea(h) { let l = 0, r = h.length - 1, best = 0; while (l < r) { best = Math.max(best, Math.min(h[l], h[r]) * (r - l)); if (h[l] < h[r]) l++; else r--; } return best; }`,
  "trapping-rain-water": `function trap(h) { let l = 0, r = h.length - 1, lm = 0, rm = 0, w = 0; while (l < r) { if (h[l] < h[r]) { lm = Math.max(lm, h[l]); w += lm - h[l]; l++; } else { rm = Math.max(rm, h[r]); w += rm - h[r]; r--; } } return w; }`,
  "longest-substring-without-repeating-characters": `function lengthOfLongestSubstring(s) { const m = new Map(); let l = 0, best = 0; for (let r = 0; r < s.length; r++) { if (m.has(s[r]) && m.get(s[r]) >= l) l = m.get(s[r]) + 1; m.set(s[r], r); best = Math.max(best, r - l + 1); } return best; }`,
  "longest-repeating-character-replacement": `function characterReplacement(s, k) { const c = {}; let l = 0, mf = 0, best = 0; for (let r = 0; r < s.length; r++) { c[s[r]] = (c[s[r]] || 0) + 1; mf = Math.max(mf, c[s[r]]); while (r - l + 1 - mf > k) { c[s[l]]--; l++; } best = Math.max(best, r - l + 1); } return best; }`,
  "minimum-window-substring": `function minWindow(s, t) { if (!t) return ''; const need = new Map(); for (const ch of t) need.set(ch, (need.get(ch) || 0) + 1); let have = 0, req = need.size, l = 0, best = [Infinity, 0, 0]; const win = new Map(); for (let r = 0; r < s.length; r++) { const ch = s[r]; win.set(ch, (win.get(ch) || 0) + 1); if (need.has(ch) && win.get(ch) === need.get(ch)) have++; while (have === req) { if (r - l + 1 < best[0]) best = [r - l + 1, l, r]; const lc = s[l]; win.set(lc, win.get(lc) - 1); if (need.has(lc) && win.get(lc) < need.get(lc)) have--; l++; } } return best[0] === Infinity ? '' : s.slice(best[1], best[2] + 1); }`,
  "valid-parentheses": `function isValid(s) { const st = [], map = { ')': '(', ']': '[', '}': '{' }; for (const ch of s) { if (map[ch]) { if (st.pop() !== map[ch]) return false; } else st.push(ch); } return st.length === 0; }`,
  "min-stack": `class MinStack { constructor() { this.s = []; } push(v) { this.s.push([v, this.s.length ? Math.min(v, this.s[this.s.length-1][1]) : v]); } pop() { this.s.pop(); } top() { return this.s[this.s.length-1][0]; } getMin() { return this.s[this.s.length-1][1]; } }`,
  "largest-rectangle-in-histogram": `function largestRectangleArea(h) { const st = []; let best = 0; for (let i = 0; i <= h.length; i++) { const cur = i === h.length ? 0 : h[i]; while (st.length && h[st[st.length-1]] > cur) { const ht = h[st.pop()]; const w = st.length ? i - st[st.length-1] - 1 : i; best = Math.max(best, ht * w); } st.push(i); } return best; }`,
  "binary-search": `function search(nums, target) { let l = 0, r = nums.length - 1; while (l <= r) { const m = (l + r) >> 1; if (nums[m] === target) return m; if (nums[m] < target) l = m + 1; else r = m - 1; } return -1; }`,
  "search-in-rotated-sorted-array": `function search(nums, target) { let l = 0, r = nums.length - 1; while (l <= r) { const m = (l + r) >> 1; if (nums[m] === target) return m; if (nums[l] <= nums[m]) { if (nums[l] <= target && target < nums[m]) r = m - 1; else l = m + 1; } else { if (nums[m] < target && target <= nums[r]) l = m + 1; else r = m - 1; } } return -1; }`,
  "find-minimum-in-rotated-sorted-array": `function findMin(nums) { let l = 0, r = nums.length - 1; while (l < r) { const m = (l + r) >> 1; if (nums[m] > nums[r]) l = m + 1; else r = m; } return nums[l]; }`,
  "reverse-linked-list": `function reverseList(head) { let prev = null, cur = head; while (cur) { const nxt = cur.next; cur.next = prev; prev = cur; cur = nxt; } return prev; }`,
  "merge-two-sorted-lists": `function mergeTwoLists(a, b) { const d = new ListNode(0); let c = d; while (a && b) { if (a.val <= b.val) { c.next = a; a = a.next; } else { c.next = b; b = b.next; } c = c.next; } c.next = a || b; return d.next; }`,
  "linked-list-cycle": `function hasCycle(head) { let s = head, f = head; while (f && f.next) { s = s.next; f = f.next.next; if (s === f) return true; } return false; }`,
  "remove-nth-node-from-end-of-list": `function removeNthFromEnd(head, n) { const d = new ListNode(0, head); let s = d, f = d; for (let i = 0; i < n; i++) f = f.next; while (f.next) { s = s.next; f = f.next; } s.next = s.next.next; return d.next; }`,
  "lru-cache": `class LRUCache { constructor(c) { this.c = c; this.m = new Map(); } get(k) { if (!this.m.has(k)) return -1; const v = this.m.get(k); this.m.delete(k); this.m.set(k, v); return v; } put(k, v) { if (this.m.has(k)) this.m.delete(k); this.m.set(k, v); if (this.m.size > this.c) this.m.delete(this.m.keys().next().value); } }`,
  "invert-binary-tree": `function invertTree(r) { if (!r) return null; const t = r.left; r.left = invertTree(r.right); r.right = invertTree(t); return r; }`,
  "maximum-depth-of-binary-tree": `function maxDepth(r) { return r ? 1 + Math.max(maxDepth(r.left), maxDepth(r.right)) : 0; }`,
  "same-tree": `function isSameTree(p, q) { if (!p && !q) return true; if (!p || !q || p.val !== q.val) return false; return isSameTree(p.left, q.left) && isSameTree(p.right, q.right); }`,
  "subtree-of-another-tree": `function isSubtree(r, s) { const same = (a, b) => (!a && !b) || (!!a && !!b && a.val === b.val && same(a.left, b.left) && same(a.right, b.right)); if (!r) return false; return same(r, s) || isSubtree(r.left, s) || isSubtree(r.right, s); }`,
  "lowest-common-ancestor-of-a-binary-search-tree": `function lowestCommonAncestor(r, p, q) { while (r) { if (p.val < r.val && q.val < r.val) r = r.left; else if (p.val > r.val && q.val > r.val) r = r.right; else return r; } return null; }`,
  "binary-tree-level-order-traversal": `function levelOrder(r) { if (!r) return []; const q = [r], res = []; while (q.length) { const n = q.length, lv = []; for (let i = 0; i < n; i++) { const x = q.shift(); lv.push(x.val); if (x.left) q.push(x.left); if (x.right) q.push(x.right); } res.push(lv); } return res; }`,
  "validate-binary-search-tree": `function isValidBST(r, lo = -Infinity, hi = Infinity) { if (!r) return true; if (r.val <= lo || r.val >= hi) return false; return isValidBST(r.left, lo, r.val) && isValidBST(r.right, r.val, hi); }`,
  "kth-smallest-element-in-a-bst": `function kthSmallest(r, k) { const st = []; let cur = r; while (cur || st.length) { while (cur) { st.push(cur); cur = cur.left; } cur = st.pop(); if (--k === 0) return cur.val; cur = cur.right; } return -1; }`,
  "construct-binary-tree-from-preorder-and-inorder-traversal": `function buildTree(pre, ino) { const idx = new Map(ino.map((v, i) => [v, i])); let p = 0; const go = (l, r) => { if (l > r) return null; const val = pre[p++], m = idx.get(val), node = new TreeNode(val); node.left = go(l, m-1); node.right = go(m+1, r); return node; }; return go(0, ino.length-1); }`,
  "binary-tree-maximum-path-sum": `function maxPathSum(r) { let best = -Infinity; const dfs = (n) => { if (!n) return 0; const l = Math.max(0, dfs(n.left)), ri = Math.max(0, dfs(n.right)); best = Math.max(best, n.val + l + ri); return n.val + Math.max(l, ri); }; dfs(r); return best; }`,
  "number-of-islands": `function numIslands(g) { const m = g.length, n = g[0].length; let cnt = 0; const dfs = (i, j) => { if (i<0||j<0||i>=m||j>=n||g[i][j]!=='1') return; g[i][j]='0'; dfs(i+1,j); dfs(i-1,j); dfs(i,j+1); dfs(i,j-1); }; for (let i=0;i<m;i++) for (let j=0;j<n;j++) if (g[i][j]==='1') { cnt++; dfs(i,j); } return cnt; }`,
  "clone-graph": `function cloneGraph(node) { if (!node) return null; const m = new Map(); const dfs = (n) => { if (m.has(n)) return m.get(n); const cp = new Node(n.val); m.set(n, cp); for (const nb of n.neighbors) cp.neighbors.push(dfs(nb)); return cp; }; return dfs(node); }`,
  "course-schedule": `function canFinish(n, pre) { const adj = Array.from({length:n},()=>[]), ind = new Array(n).fill(0); for (const [a,b] of pre) { adj[b].push(a); ind[a]++; } const q = []; for (let i=0;i<n;i++) if (!ind[i]) q.push(i); let done = 0; while (q.length) { const u = q.shift(); done++; for (const v of adj[u]) if (--ind[v] === 0) q.push(v); } return done === n; }`,
  "climbing-stairs": `function climbStairs(n) { if (n <= 2) return n; let a = 1, b = 2; for (let i = 3; i <= n; i++) [a, b] = [b, a + b]; return b; }`,
  "coin-change": `function coinChange(coins, amt) { const dp = new Array(amt + 1).fill(Infinity); dp[0] = 0; for (let i = 1; i <= amt; i++) for (const c of coins) if (i >= c) dp[i] = Math.min(dp[i], dp[i - c] + 1); return dp[amt] === Infinity ? -1 : dp[amt]; }`,
  "longest-increasing-subsequence": `function lengthOfLIS(nums) { const t = []; for (const x of nums) { let l = 0, r = t.length; while (l < r) { const m = (l + r) >> 1; if (t[m] < x) l = m + 1; else r = m; } t[l] = x; } return t.length; }`,
  "word-break": `function wordBreak(s, dict) { const set = new Set(dict), dp = new Array(s.length + 1).fill(false); dp[0] = true; for (let i = 1; i <= s.length; i++) for (let j = 0; j < i; j++) if (dp[j] && set.has(s.slice(j, i))) { dp[i] = true; break; } return dp[s.length]; }`,
  "longest-common-subsequence": `function longestCommonSubsequence(a, b) { const m = a.length, n = b.length, dp = Array.from({length:m+1},()=>new Array(n+1).fill(0)); for (let i=1;i<=m;i++) for (let j=1;j<=n;j++) dp[i][j] = a[i-1]===b[j-1] ? dp[i-1][j-1]+1 : Math.max(dp[i-1][j], dp[i][j-1]); return dp[m][n]; }`,
  "merge-intervals": `function merge(iv) { if (!iv.length) return []; iv.sort((a,b) => a[0]-b[0]); const res = [iv[0].slice()]; for (let i=1;i<iv.length;i++) { const last = res[res.length-1]; if (iv[i][0] <= last[1]) last[1] = Math.max(last[1], iv[i][1]); else res.push(iv[i].slice()); } return res; }`,
  "insert-interval": `function insert(iv, ni) { const res = []; let i = 0; while (i < iv.length && iv[i][1] < ni[0]) res.push(iv[i++]); while (i < iv.length && iv[i][0] <= ni[1]) { ni = [Math.min(ni[0], iv[i][0]), Math.max(ni[1], iv[i][1])]; i++; } res.push(ni); while (i < iv.length) res.push(iv[i++]); return res; }`,
  "non-overlapping-intervals": `function eraseOverlapIntervals(iv) { if (!iv.length) return 0; iv.sort((a,b) => a[1]-b[1]); let end = iv[0][1], rm = 0; for (let i=1;i<iv.length;i++) { if (iv[i][0] < end) rm++; else end = iv[i][1]; } return rm; }`,
  "rotate-image": `function rotate(m) { const n = m.length; for (let i=0;i<n;i++) for (let j=i+1;j<n;j++) [m[i][j],m[j][i]]=[m[j][i],m[i][j]]; for (const r of m) r.reverse(); }`,
  "set-matrix-zeroes": `function setZeroes(m) { const rows = new Set(), cols = new Set(); for (let i=0;i<m.length;i++) for (let j=0;j<m[0].length;j++) if (m[i][j]===0) { rows.add(i); cols.add(j); } for (let i=0;i<m.length;i++) for (let j=0;j<m[0].length;j++) if (rows.has(i)||cols.has(j)) m[i][j]=0; }`,
  "spiral-matrix": `function spiralOrder(m) { const res = []; let t=0, b=m.length-1, l=0, r=m[0].length-1; while (t<=b && l<=r) { for (let j=l;j<=r;j++) res.push(m[t][j]); t++; for (let i=t;i<=b;i++) res.push(m[i][r]); r--; if (t<=b) { for (let j=r;j>=l;j--) res.push(m[b][j]); b--; } if (l<=r) { for (let i=b;i>=t;i--) res.push(m[i][l]); l++; } } return res; }`,
};

describe("Verify all 50 canonical problem test suites against reference solutions", () => {
  it("passes 100% of visible and hidden test cases for all 50 problems", async () => {
    const failures: string[] = [];
    for (const [slug, code] of Object.entries(SOLUTIONS)) {
      const cfg = SERVER_PROBLEM_TESTCASES[slug]!;
      const res = __runServerReferenceSuiteForTests(code, cfg);
      if (!res.allPassed) {
        for (const v of res.visibleResults.filter((x) => !x.passed)) {
          failures.push(`${slug} VIS ${v.label}: exp=${v.expectedDisplay} got=${v.actualDisplay} err=${v.error ?? ""}`);
        }
        for (const h of res.hiddenResults.filter((x) => !x.passed)) {
          failures.push(`${slug} HID #${h.index}: in=${h.inputDisplay} exp=${h.expectedDisplay} got=${h.actualDisplay} err=${h.error ?? ""}`);
        }
        if (!res.compiled) failures.push(`${slug} COMPILE ERR: ${res.compileError}`);
      }
    }
    expect(failures).toEqual([]);
  });
});
