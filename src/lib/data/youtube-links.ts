export interface CreatorVideoLink {
  creatorId: string;
  creatorLabel: string;
  channelName: string;
  url: string;
}

interface ProblemVideoIds {
  neetcode: string;
  striver?: string;
}

/**
 * Verified direct YouTube video IDs (`https://www.youtube.com/watch?v=<id>`)
 * for each canonical problem, avoiding channel search or playlist links.
 */
const PROBLEM_VIDEO_IDS: Record<string, ProblemVideoIds> = {
  "two-sum": {
    neetcode: "KLlXCFG5TnA",
    striver: "UXDSeWDUlKI",
  },
  "best-time-to-buy-and-sell-stock": {
    neetcode: "1pkOgXD63yU",
    striver: "exckTacH_KA",
  },
  "contains-duplicate": {
    neetcode: "3OamzN90kPg",
  },
  "valid-anagram": {
    neetcode: "9UtInBqnCgA",
  },
  "group-anagrams": {
    neetcode: "vzdNOK2oB2E",
  },
  "top-k-frequent-elements": {
    neetcode: "YPTqKIgVk-k",
  },
  "product-of-array-except-self": {
    neetcode: "bNvIQI2wAjk",
  },
  "longest-consecutive-sequence": {
    neetcode: "P6RZZMu_maU",
    striver: "oO5uLE7EUlM",
  },
  "valid-palindrome": {
    neetcode: "jJXJ16kPFWg",
  },
  "3sum": {
    neetcode: "jzZsG8n2R9A",
    striver: "DhFhWQtnizg",
  },
  "container-with-most-water": {
    neetcode: "UuiTKBwPgAo",
  },
  "trapping-rain-water": {
    neetcode: "ZI2z5pq0TqA",
    striver: "m18Hntz4go8",
  },
  "longest-substring-without-repeating-characters": {
    neetcode: "wiGpQwVHdE0",
    striver: "-zSxTJkcd00",
  },
  "longest-repeating-character-replacement": {
    neetcode: "gqXU1UyA8pk",
  },
  "minimum-window-substring": {
    neetcode: "jSto0O4AJbM",
  },
  "valid-parentheses": {
    neetcode: "XT95a3YiGqg",
    striver: "xwjS0iZhw4I",
  },
  "min-stack": {
    neetcode: "qkkwGmv4yPY",
    striver: "V09NfaGfWS0",
  },
  "largest-rectangle-in-histogram": {
    neetcode: "zx5Sw9130L0",
    striver: "ZmnqCZp9bBs",
  },
  "binary-search": {
    neetcode: "s4DPM8ct1pI",
    striver: "f6UU7V3szVw",
  },
  "search-in-rotated-sorted-array": {
    neetcode: "U8XENwh8Oy8",
    striver: "r3pMQ8-Ad5s",
  },
  "find-minimum-in-rotated-sorted-array": {
    neetcode: "nIVW4P8b1VA",
    striver: "WZGBGea3Cis",
  },
  "reverse-linked-list": {
    neetcode: "G0_I-ZF0S38",
    striver: "iGpudZTbBKw",
  },
  "merge-two-sorted-lists": {
    neetcode: "XIdigk956u0",
    striver: "Xb4slcp1U38",
  },
  "linked-list-cycle": {
    neetcode: "gBTe7lFR3vc",
    striver: "354J83FzpKs",
  },
  "remove-nth-node-from-end-of-list": {
    neetcode: "XVuQxVej6y8",
    striver: "3kMKYQ2wNIU",
  },
  "lru-cache": {
    neetcode: "7ABFKPK2hD4",
    striver: "z9bJUPxzFOw",
  },
  "invert-binary-tree": {
    neetcode: "OnSn2XEQ4MY",
  },
  "maximum-depth-of-binary-tree": {
    neetcode: "hTM3phVI6YQ",
    striver: "eD3tmO66aBA",
  },
  "same-tree": {
    neetcode: "vRbbcKXCxOw",
    striver: "BhuvqacScrc",
  },
  "subtree-of-another-tree": {
    neetcode: "E36O5SWp-LE",
  },
  "lowest-common-ancestor-of-a-binary-search-tree": {
    neetcode: "gs2LMfuOR9k",
    striver: "cX_kPV_foZc",
  },
  "binary-tree-level-order-traversal": {
    neetcode: "6ZnyEApgFYg",
    striver: "EoAsWbO7sqg",
  },
  "validate-binary-search-tree": {
    neetcode: "s6ATEkipzow",
    striver: "f-sj7I5oXEI",
  },
  "kth-smallest-element-in-a-bst": {
    neetcode: "5LUXSvjmGCw",
    striver: "9TJYWh0adfk",
  },
  "construct-binary-tree-from-preorder-and-inorder-traversal": {
    neetcode: "ihj4IQGZ2zc",
    striver: "aKS8Vwvt9yg",
  },
  "binary-tree-maximum-path-sum": {
    neetcode: "Hr5cWUld4vU",
    striver: "WszrfSwMz58",
  },
  "number-of-islands": {
    neetcode: "pV2kpPD66nE",
    striver: "acqm9mCUwqQ",
  },
  "clone-graph": {
    neetcode: "mQeF6bN8hMk",
    striver: "m2IJGEfDtac",
  },
  "course-schedule": {
    neetcode: "EgI5nU9etnU",
    striver: "WAOfKpxYHRg",
  },
  "climbing-stairs": {
    neetcode: "Y0lT9Fck7qI",
    striver: "mLfjzJsN8us",
  },
  "coin-change": {
    neetcode: "H9bfqozjoqs",
    striver: "A_BsjjijZ6k",
  },
  "longest-increasing-subsequence": {
    neetcode: "cjWnW0hdF1Y",
    striver: "on2hvxBXJH4",
  },
  "word-break": {
    neetcode: "Sx9NNgInc3A",
    striver: "2NaZXbqi6fc",
  },
  "longest-common-subsequence": {
    neetcode: "Ua0GhsJSlWM",
    striver: "-fx6aDxcWyg",
  },
  "merge-intervals": {
    neetcode: "44H3cEC2fFM",
    striver: "IexNuskeWwo",
  },
  "insert-interval": {
    neetcode: "A8NUOmlwOlM",
    striver: "R9nca3k3Y8A",
  },
  "non-overlapping-intervals": {
    neetcode: "nONCGxWoUfM",
    striver: "HDndRDkzfPE",
  },
  "rotate-image": {
    neetcode: "fOpL0fb8ETg",
    striver: "Y72QeX0Efxw",
  },
  "set-matrix-zeroes": {
    neetcode: "T41rL0L3Pnw",
    striver: "N0MgLvuygXE",
  },
  "spiral-matrix": {
    neetcode: "BJnMNaRvMBU",
    striver: "3Zv-s9UUrFM",
  },
};

function toSlugKey(problemTitleOrSlug: string): string {
  return problemTitleOrSlug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function buildWatchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`;
}

/**
 * Returns the direct YouTube video link (`https://www.youtube.com/watch?v=...`)
 * for a specific problem, prioritizing Striver's video when viewing a Striver sheet
 * and falling back to NeetCode's direct problem walkthrough video.
 */
export function getSheetOwnerVideoLink(
  problemTitle: string,
  creatorId?: string | null,
  problemSlug?: string
): CreatorVideoLink {
  const key = problemSlug || toSlugKey(problemTitle);
  const entry = PROBLEM_VIDEO_IDS[key] ?? PROBLEM_VIDEO_IDS[toSlugKey(problemTitle)];

  if (entry) {
    if (creatorId === "striver" && entry.striver) {
      return {
        creatorId: "striver",
        creatorLabel: "Striver",
        channelName: "takeUforward (Striver) Video",
        url: buildWatchUrl(entry.striver),
      };
    }

    return {
      creatorId: "neetcode",
      creatorLabel: "NeetCode",
      channelName: "NeetCode Video Walkthrough",
      url: buildWatchUrl(entry.neetcode),
    };
  }

  const creatorQuery =
    creatorId === "striver"
      ? `${problemTitle} striver takeuforward solution`
      : creatorId === "neetcode"
        ? `${problemTitle} neetcode solution`
        : `${problemTitle} leetcode solution`;
  const creatorLabel =
    creatorId === "striver" ? "Striver" : creatorId === "neetcode" ? "NeetCode" : "Video";
  const channelName =
    creatorId === "striver"
      ? "Search Striver (takeUforward) Video"
      : creatorId === "neetcode"
        ? "Search NeetCode Video Walkthrough"
        : "Search YouTube Explanation";

  return {
    creatorId: creatorId ?? "youtube",
    creatorLabel,
    channelName,
    url: `https://www.youtube.com/results?search_query=${encodeURIComponent(creatorQuery)}`,
  };
}

/**
 * Returns direct YouTube video walkthrough links available for a specific problem.
 */
export function getCreatorVideoLinksForProblem(
  problemTitle: string,
  problemSlug?: string
): CreatorVideoLink[] {
  const key = problemSlug || toSlugKey(problemTitle);
  const entry = PROBLEM_VIDEO_IDS[key] ?? PROBLEM_VIDEO_IDS[toSlugKey(problemTitle)];

  if (!entry) {
    return [getSheetOwnerVideoLink(problemTitle, undefined, problemSlug)];
  }

  const links: CreatorVideoLink[] = [];
  if (entry.striver) {
    links.push({
      creatorId: "striver",
      creatorLabel: "Striver",
      channelName: "Striver (takeUforward) Video",
      url: buildWatchUrl(entry.striver),
    });
  }
  links.push({
    creatorId: "neetcode",
    creatorLabel: "NeetCode",
    channelName: "NeetCode Video Walkthrough",
    url: buildWatchUrl(entry.neetcode),
  });

  return links;
}
