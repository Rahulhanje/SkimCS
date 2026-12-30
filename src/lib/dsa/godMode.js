import { setMetrics } from "../svgUtils.js";

/* =====================================================================
   GOD-LEVEL PATTERN DECODER
   - 22 question nodes, two entry routes (by INPUT shape or by RETURN type)
   - ~80 pattern endpoints, each with: why it fits, key trick, template, LeetCode
   - Auto-Detect: paste any problem statement -> keyword + constraint scoring
   ===================================================================== */

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const LC = (slug) => `https://leetcode.com/problems/${slug}/`;

/* ---------------------------------------------------------------------
   PATTERN ENDPOINTS (leaves)
   --------------------------------------------------------------------- */
export const LEAVES = {
  tp_pair: { n: "Two Pointers (Opposite Ends)", ch: "dsa-two-pointers", cx: "O(N) after O(N log N) sort",
    why: "Sorted order lets you throw away one element per step: sum too small -> move L right, too big -> move R left.",
    trick: "For 3Sum/4Sum fix the outer index(es) and run two pointers inside; skip duplicate values at every level.",
    code: `Arrays.sort(a); int L = 0, R = n - 1;\nwhile (L < R) {\n  int s = a[L] + a[R];\n  if (s == target) return new int[]{L, R};\n  else if (s < target) L++; else R--;\n}`,
    lc: [["167. Two Sum II", "two-sum-ii-input-array-is-sorted"], ["15. 3Sum", "3sum"], ["16. 3Sum Closest", "3sum-closest"]] },
  hash_complement: { n: "HashMap Complement Lookup", ch: "dsa-hashmap", cx: "O(N) time, O(N) space",
    why: "You must return ORIGINAL indices, so sorting is off the table. Remember what you've seen and look up target - x in O(1).",
    trick: "Check the map BEFORE inserting the current element so you never pair an element with itself.",
    code: `Map<Integer, Integer> seen = new HashMap<>();\nfor (int i = 0; i < n; i++) {\n  Integer j = seen.get(target - a[i]);\n  if (j != null) return new int[]{j, i};\n  seen.put(a[i], i);\n}`,
    lc: [["1. Two Sum", "two-sum"], ["454. 4Sum II", "4sum-ii"], ["1010. Pairs of Songs Divisible by 60", "pairs-of-songs-with-total-durations-divisible-by-60"]] },
  merge_count: { n: "Merge-Sort Counting / Fenwick Tree", ch: null, cx: "O(N log N)",
    why: "Counting ordered pairs (i < j) with a value condition = counting 'inversions' while merging two sorted halves.",
    trick: "During the merge, once right[j] satisfies the condition against left[i], every later left element does too.",
    code: `int sort(int l, int r) {\n  if (l >= r) return 0;\n  int m = (l + r) / 2, c = sort(l, m) + sort(m + 1, r);\n  for (int i = l, j = m + 1; i <= m; i++) {\n    while (j <= r && cond(a[i], a[j])) j++;\n    c += j - (m + 1);\n  }\n  merge(l, m, r); return c;\n}`,
    lc: [["493. Reverse Pairs", "reverse-pairs"], ["315. Count of Smaller Numbers After Self", "count-of-smaller-numbers-after-self"], ["327. Count of Range Sum", "count-of-range-sum"]] },
  sw_var: { n: "Sliding Window (Variable Size)", ch: "dsa-sliding-window", cx: "O(N)",
    why: "Contiguous range + validity is monotonic (growing can only break it, shrinking can only fix it), so every index enters and leaves once.",
    trick: "Expand R every loop; while the window is invalid, shrink L. Record 'longest' after the while, 'shortest' inside it.",
    code: `int L = 0, best = 0;\nfor (int R = 0; R < n; R++) {\n  add(a[R]);\n  while (!valid()) remove(a[L++]);\n  best = Math.max(best, R - L + 1);\n}`,
    lc: [["3. Longest Substring Without Repeating", "longest-substring-without-repeating-characters"], ["76. Minimum Window Substring", "minimum-window-substring"], ["1004. Max Consecutive Ones III", "max-consecutive-ones-iii"]] },
  sw_fixed: { n: "Sliding Window (Fixed Size K)", ch: "dsa-sliding-window", cx: "O(N)",
    why: "The window length never changes: add the incoming element, drop the outgoing one, compare.",
    trick: "For anagram checks keep an int[26] count plus a 'matches' counter so each comparison is O(1).",
    code: `for (int i = 0; i < n; i++) {\n  add(a[i]);\n  if (i >= k) remove(a[i - k]);\n  if (i >= k - 1) check();\n}`,
    lc: [["438. Find All Anagrams", "find-all-anagrams-in-a-string"], ["567. Permutation in String", "permutation-in-string"], ["643. Maximum Average Subarray I", "maximum-average-subarray-i"]] },
  prefix_hash: { n: "Prefix Sum + HashMap", ch: "dsa-prefix-sum", cx: "O(N)",
    why: "Negative numbers break sliding window. sum(i..j) = pre[j] - pre[i-1], so count earlier prefixes equal to pre - K.",
    trick: "Seed the map with {0: 1}. Divisible by K: store ((pre % K) + K) % K. Longest: store the FIRST index of each prefix.",
    code: `Map<Integer, Integer> cnt = new HashMap<>(Map.of(0, 1));\nint pre = 0, ans = 0;\nfor (int x : a) {\n  pre += x;\n  ans += cnt.getOrDefault(pre - k, 0);\n  cnt.merge(pre, 1, Integer::sum);\n}`,
    lc: [["560. Subarray Sum Equals K", "subarray-sum-equals-k"], ["525. Contiguous Array", "contiguous-array"], ["974. Subarray Sums Divisible by K", "subarray-sums-divisible-by-k"]] },
  kadane: { n: "Kadane's Algorithm", ch: "dsa-dp", cx: "O(N), O(1) space",
    why: "Best subarray ending at i = max(a[i], best ending at i-1 + a[i]). A negative running sum is never worth keeping.",
    trick: "Max PRODUCT: track both curMax and curMin (a negative flips them). Circular: max(normal, total - minSubarray).",
    code: `int cur = a[0], best = a[0];\nfor (int i = 1; i < n; i++) {\n  cur = Math.max(a[i], cur + a[i]);\n  best = Math.max(best, cur);\n}`,
    lc: [["53. Maximum Subarray", "maximum-subarray"], ["152. Maximum Product Subarray", "maximum-product-subarray"], ["918. Maximum Sum Circular Subarray", "maximum-sum-circular-subarray"]] },
  mono_deque: { n: "Monotonic Deque", ch: "dsa-monotonic-stack", cx: "O(N)",
    why: "You need the max/min of every window: keep indices in decreasing value order so the front is always the current max.",
    trick: "Pop the front when it leaves the window (idx <= i - k); pop the back while a[back] <= a[i].",
    code: `Deque<Integer> dq = new ArrayDeque<>();\nfor (int i = 0; i < n; i++) {\n  while (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();\n  while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast();\n  dq.offerLast(i);\n  if (i >= k - 1) res.add(a[dq.peekFirst()]);\n}`,
    lc: [["239. Sliding Window Maximum", "sliding-window-maximum"], ["1438. Longest Subarray, Abs Diff <= Limit", "longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit"], ["1696. Jump Game VI", "jump-game-vi"]] },
  prefix_deque: { n: "Prefix Sum + Monotonic Deque", ch: "dsa-monotonic-stack", cx: "O(N)",
    why: "Shortest subarray with sum >= K when negatives exist: keep prefix sums increasing; pop the front while pre[i] - pre[front] >= K.",
    trick: "Pop the back while pre[back] >= pre[i]: a later, smaller prefix is always a better starting point.",
    code: `for (int i = 0; i <= n; i++) {\n  while (!dq.isEmpty() && P[i] - P[dq.peekFirst()] >= K)\n    best = Math.min(best, i - dq.pollFirst());\n  while (!dq.isEmpty() && P[dq.peekLast()] >= P[i]) dq.pollLast();\n  dq.offerLast(i);\n}`,
    lc: [["862. Shortest Subarray with Sum at Least K", "shortest-subarray-with-sum-at-least-k"], ["1499. Max Value of Equation", "max-value-of-equation"], ["209. Minimum Size Subarray Sum", "minimum-size-subarray-sum"]] },
  atmost: { n: "exactly(K) = atMost(K) - atMost(K-1)", ch: "dsa-sliding-window", cx: "O(N)",
    why: "'Exactly K' is not monotonic, but 'at most K' is. Subtract two monotonic sliding-window counts.",
    trick: "Inside atMost, every valid window [L..R] contributes R - L + 1 subarrays that end at R.",
    code: `int atMost(int k) {\n  int L = 0, res = 0;\n  for (int R = 0; R < n; R++) {\n    add(a[R]);\n    while (tooMany(k)) remove(a[L++]);\n    res += R - L + 1;\n  }\n  return res;\n}\n// answer = atMost(K) - atMost(K - 1)`,
    lc: [["992. Subarrays with K Different Integers", "subarrays-with-k-different-integers"], ["1248. Count Number of Nice Subarrays", "count-number-of-nice-subarrays"], ["930. Binary Subarrays With Sum", "binary-subarrays-with-sum"]] },
  mono_contrib: { n: "Monotonic Stack Contribution", ch: "dsa-monotonic-stack", cx: "O(N)",
    why: "Sum over all subarrays of their min/max: a[i] is the minimum of (i - left) * (right - i) subarrays, where left/right are the previous/next smaller.",
    trick: "Use strict < on one side and <= on the other so duplicates are counted exactly once.",
    code: `// left[i] = index of previous smaller, right[i] = next smaller-or-equal\nfor (int i = 0; i < n; i++)\n  ans += (long) a[i] * (i - left[i]) * (right[i] - i);`,
    lc: [["907. Sum of Subarray Minimums", "sum-of-subarray-minimums"], ["2104. Sum of Subarray Ranges", "sum-of-subarray-ranges"], ["1856. Maximum Subarray Min-Product", "maximum-subarray-min-product"]] },
  monostack: { n: "Monotonic Stack", ch: "dsa-monotonic-stack", cx: "O(N)",
    why: "'Next / previous greater or smaller' for every index: each element is pushed and popped once.",
    trick: "Store INDICES. Decreasing stack -> next greater. Increasing stack -> next smaller / histogram area.",
    code: `Deque<Integer> st = new ArrayDeque<>();\nfor (int i = 0; i < n; i++) {\n  while (!st.isEmpty() && a[i] > a[st.peek()]) {\n    int j = st.pop();\n    ans[j] = i - j;\n  }\n  st.push(i);\n}`,
    lc: [["739. Daily Temperatures", "daily-temperatures"], ["84. Largest Rectangle in Histogram", "largest-rectangle-in-histogram"], ["402. Remove K Digits", "remove-k-digits"]] },
  bs_classic: { n: "Binary Search (Sorted / Rotated)", ch: "dsa-binary-search", cx: "O(log N)",
    why: "Sorted or partially sorted order lets you discard half of the search space every step.",
    trick: "Use one template: while (L < R) { mid; if (ok(mid)) R = mid; else L = mid + 1; }. In a rotated array one half is always sorted.",
    code: `int L = 0, R = n - 1;\nwhile (L < R) {\n  int mid = L + (R - L) / 2;\n  if (a[mid] >= target) R = mid; else L = mid + 1;\n}\nreturn a[L] == target ? L : -1;`,
    lc: [["33. Search in Rotated Sorted Array", "search-in-rotated-sorted-array"], ["34. First and Last Position", "find-first-and-last-position-of-element-in-sorted-array"], ["162. Find Peak Element", "find-peak-element"]] },
  bs_answer: { n: "Binary Search on the Answer", ch: "dsa-binary-search", cx: "O(N log(range))",
    why: "If answer x works then x + 1 also works (monotonic feasibility), so binary search x over [lo..hi] with a greedy check(x).",
    trick: "Write check(x) first, usually a greedy O(N) pass. The search range is [smallest possible, largest possible].",
    code: `int lo = 1, hi = maxPossible;\nwhile (lo < hi) {\n  int mid = lo + (hi - lo) / 2;\n  if (feasible(mid)) hi = mid; else lo = mid + 1;\n}\nreturn lo;`,
    lc: [["875. Koko Eating Bananas", "koko-eating-bananas"], ["1011. Ship Packages Within D Days", "capacity-to-ship-packages-within-d-days"], ["410. Split Array Largest Sum", "split-array-largest-sum"]] },
  bs_partition: { n: "Binary Search on a Partition", ch: "dsa-binary-search", cx: "O(log min(M, N))",
    why: "Median of two sorted arrays: binary-search the cut in the smaller array so every left element <= every right element.",
    trick: "Use +/- infinity for empty sides; valid when maxLeftA <= minRightB and maxLeftB <= minRightA.",
    code: `while (lo <= hi) {\n  int i = (lo + hi) / 2, j = (m + n + 1) / 2 - i;\n  if (Aleft(i) > Bright(j)) hi = i - 1;\n  else if (Bleft(j) > Aright(i)) lo = i + 1;\n  else return median(i, j);\n}`,
    lc: [["4. Median of Two Sorted Arrays", "median-of-two-sorted-arrays"], ["1095. Find in Mountain Array", "find-in-mountain-array"], ["719. Find K-th Smallest Pair Distance", "find-k-th-smallest-pair-distance"]] },
  heap_topk: { n: "Heap (Top-K)", ch: "dsa-heaps", cx: "O(N log K)",
    why: "Only the K best elements matter: keep a size-K heap of the OPPOSITE type and evict the worst.",
    trick: "Kth LARGEST -> MIN-heap of size K (peek is the answer). Frequencies: count first; bucket sort gives O(N).",
    code: `PriorityQueue<Integer> pq = new PriorityQueue<>();\nfor (int x : a) {\n  pq.add(x);\n  if (pq.size() > k) pq.poll();\n}\nreturn pq.peek();`,
    lc: [["215. Kth Largest Element", "kth-largest-element-in-an-array"], ["347. Top K Frequent Elements", "top-k-frequent-elements"], ["973. K Closest Points to Origin", "k-closest-points-to-origin"]] },
  heap_kway: { n: "K-Way Merge (Min-Heap)", ch: "dsa-heaps", cx: "O(N log K)",
    why: "Merging K sorted sources: the heap holds the current head of each source.",
    trick: "Push (value, source, index). After popping, push the next element from that same source.",
    code: `PriorityQueue<ListNode> pq = new PriorityQueue<>((x, y) -> x.val - y.val);\nfor (ListNode h : lists) if (h != null) pq.add(h);\nwhile (!pq.isEmpty()) {\n  ListNode t = pq.poll();\n  tail = tail.next = t;\n  if (t.next != null) pq.add(t.next);\n}`,
    lc: [["23. Merge k Sorted Lists", "merge-k-sorted-lists"], ["378. Kth Smallest in a Sorted Matrix", "kth-smallest-element-in-a-sorted-matrix"], ["632. Smallest Range Covering K Lists", "smallest-range-covering-elements-from-k-lists"]] },
  two_heaps: { n: "Two Heaps (Running Median)", ch: "dsa-heaps", cx: "O(log N) per insert",
    why: "A max-heap holds the smaller half and a min-heap the larger half; the median sits at the tops.",
    trick: "Push to the max-heap, move its top to the min-heap, then rebalance so sizes differ by at most 1.",
    code: `lo.add(x);            // max-heap\nhi.add(lo.poll());    // min-heap\nif (hi.size() > lo.size()) lo.add(hi.poll());\ndouble median = lo.size() > hi.size() ? lo.peek() : (lo.peek() + hi.peek()) / 2.0;`,
    lc: [["295. Find Median from Data Stream", "find-median-from-data-stream"], ["480. Sliding Window Median", "sliding-window-median"], ["502. IPO", "ipo"]] },
  backtrack: { n: "Backtracking (Choose, Explore, Un-choose)", ch: "dsa-backtracking", cx: "O(2^N) or O(N!)",
    why: "You must return ALL valid configurations and N is small (<= ~20), so exhaustive search with pruning is expected.",
    trick: "Sort, then skip same-level duplicates (i > start && a[i] == a[i-1]). Prune as early as possible (sum > target -> break).",
    code: `void dfs(int start, List<Integer> path) {\n  res.add(new ArrayList<>(path));\n  for (int i = start; i < n; i++) {\n    if (i > start && a[i] == a[i - 1]) continue;\n    path.add(a[i]);\n    dfs(i + 1, path);\n    path.remove(path.size() - 1);\n  }\n}`,
    lc: [["78. Subsets", "subsets"], ["46. Permutations", "permutations"], ["39. Combination Sum", "combination-sum"]] },
  dp_linear: { n: "1D DP (Linear Decisions)", ch: "dsa-dp", cx: "O(N), O(1) rolling",
    why: "The answer at index i depends on a few previous answers (take / skip, step 1 / step 2).",
    trick: "Define dp[i] in plain words before coding. Once it works, roll it into two variables.",
    code: `int prev2 = 0, prev1 = 0;\nfor (int x : a) {\n  int cur = Math.max(prev1, prev2 + x);\n  prev2 = prev1; prev1 = cur;\n}\nreturn prev1;`,
    lc: [["70. Climbing Stairs", "climbing-stairs"], ["198. House Robber", "house-robber"], ["746. Min Cost Climbing Stairs", "min-cost-climbing-stairs"]] },
  dp_knap: { n: "Knapsack DP (0/1 or Unbounded)", ch: "dsa-dp", cx: "O(N * Target)",
    why: "You pick items to hit a capacity or target: the state is (item, remaining capacity).",
    trick: "0/1 items -> loop capacity BACKWARDS. Unbounded (coins) -> FORWARDS. Counting ways: dp[c] += dp[c - w].",
    code: `boolean[] dp = new boolean[T + 1];\ndp[0] = true;\nfor (int w : items)\n  for (int c = T; c >= w; c--)   // backwards = each item once\n    dp[c] |= dp[c - w];`,
    lc: [["322. Coin Change", "coin-change"], ["416. Partition Equal Subset Sum", "partition-equal-subset-sum"], ["518. Coin Change II", "coin-change-ii"]] },
  dp_lis: { n: "LIS DP / Patience Sorting", ch: "dsa-dp", cx: "O(N log N)",
    why: "Longest subsequence that keeps relative order under an increasing / chain condition.",
    trick: "tails[] + binary search gives O(N log N). 2D (envelopes): sort width ascending, height DESCENDING, then LIS on heights.",
    code: `List<Integer> tails = new ArrayList<>();\nfor (int x : a) {\n  int i = lowerBound(tails, x);\n  if (i == tails.size()) tails.add(x); else tails.set(i, x);\n}\nreturn tails.size();`,
    lc: [["300. Longest Increasing Subsequence", "longest-increasing-subsequence"], ["354. Russian Doll Envelopes", "russian-doll-envelopes"], ["1048. Longest String Chain", "longest-string-chain"]] },
  dp_wordbreak: { n: "Prefix DP (Segmentation)", ch: "dsa-dp", cx: "O(N * maxWordLen)",
    why: "dp[i] = can you build (or how many ways to build) the prefix s[0..i) from valid pieces ending at i.",
    trick: "Put the dictionary in a HashSet and only try piece lengths up to the longest word.",
    code: `boolean[] dp = new boolean[n + 1];\ndp[0] = true;\nfor (int i = 1; i <= n; i++)\n  for (int j = Math.max(0, i - maxLen); j < i; j++)\n    if (dp[j] && dict.contains(s.substring(j, i))) { dp[i] = true; break; }`,
    lc: [["139. Word Break", "word-break"], ["91. Decode Ways", "decode-ways"], ["140. Word Break II", "word-break-ii"]] },
  dp_state: { n: "State-Machine DP", ch: "dsa-dp", cx: "O(N * states)",
    why: "On each day you are in one of a few states (holding, free, cooldown, transactions left).",
    trick: "Write one transition per state and update every state from the PREVIOUS day's values.",
    code: `int hold = -p[0], free = 0, cool = 0;\nfor (int i = 1; i < n; i++) {\n  int h = Math.max(hold, free - p[i]);\n  int f = Math.max(free, cool);\n  int c = hold + p[i];\n  hold = h; free = f; cool = c;\n}\nreturn Math.max(free, cool);`,
    lc: [["309. Stock with Cooldown", "best-time-to-buy-and-sell-stock-with-cooldown"], ["714. Stock with Transaction Fee", "best-time-to-buy-and-sell-stock-with-transaction-fee"], ["188. Stock IV (k transactions)", "best-time-to-buy-and-sell-stock-iv"]] },
  dp_interval: { n: "Interval DP (split [i..j])", ch: "dsa-dp", cx: "O(N^3)",
    why: "The answer for a range [i..j] comes from choosing a split point or a 'last action' k inside it. Expect N <= ~500.",
    trick: "Iterate by interval LENGTH (short to long). Burst Balloons: choose which balloon bursts LAST.",
    code: `for (int len = 2; len <= n; len++)\n  for (int i = 0; i + len - 1 < n; i++) {\n    int j = i + len - 1;\n    for (int k = i; k < j; k++)\n      dp[i][j] = Math.min(dp[i][j], dp[i][k] + dp[k + 1][j] + cost(i, j));\n  }`,
    lc: [["312. Burst Balloons", "burst-balloons"], ["132. Palindrome Partitioning II", "palindrome-partitioning-ii"], ["1039. Min Score Triangulation", "minimum-score-triangulation-of-polygon"]] },
  dp_bitmask: { n: "Bitmask DP", ch: "dsa-dp", cx: "O(2^N * N)",
    why: "N <= 20 and the state is 'which items are already used', so encode that set as an integer mask.",
    trick: "dp[mask] or dp[mask][last]. Transition: for each unused bit j, go to mask | (1 << j).",
    code: `int[] dp = new int[1 << n];\nArrays.fill(dp, INF); dp[0] = 0;\nfor (int m = 0; m < (1 << n); m++)\n  for (int j = 0; j < n; j++)\n    if ((m & (1 << j)) == 0)\n      dp[m | 1 << j] = Math.min(dp[m | 1 << j], dp[m] + cost(m, j));`,
    lc: [["698. Partition to K Equal Sum Subsets", "partition-to-k-equal-sum-subsets"], ["847. Shortest Path Visiting All Nodes", "shortest-path-visiting-all-nodes"], ["1986. Minimum Work Sessions", "minimum-number-of-work-sessions-to-finish-the-tasks"]] },
  dp_digit: { n: "Digit DP", ch: "dsa-dp", cx: "O(digits * states * 10)",
    why: "Count integers <= N with a digit property by building the number digit by digit with a 'tight' flag.",
    trick: "State = (pos, tight, started, extra). Range [L..R] answer = f(R) - f(L - 1).",
    code: `int dfs(int pos, boolean tight, int state) {\n  if (pos == len) return valid(state) ? 1 : 0;\n  int lim = tight ? digit[pos] : 9, res = 0;\n  for (int d = 0; d <= lim; d++)\n    res += dfs(pos + 1, tight && d == lim, next(state, d));\n  return res; // memoize on (pos, state) when !tight\n}`,
    lc: [["233. Number of Digit One", "number-of-digit-one"], ["902. Numbers At Most N Given Digit Set", "numbers-at-most-n-given-digit-set"], ["2376. Count Special Integers", "count-special-integers"]] },
  dp_game: { n: "Minimax / Game DP", ch: "dsa-dp", cx: "O(N^2)",
    why: "Two players play optimally: dp = the best score DIFFERENCE the player to move can force.",
    trick: "dp[i][j] = max(a[i] - dp[i+1][j], a[j] - dp[i][j-1]). Player 1 wins if dp >= 0.",
    code: `for (int i = n - 1; i >= 0; i--) {\n  dp[i][i] = a[i];\n  for (int j = i + 1; j < n; j++)\n    dp[i][j] = Math.max(a[i] - dp[i + 1][j], a[j] - dp[i][j - 1]);\n}\nreturn dp[0][n - 1] >= 0;`,
    lc: [["486. Predict the Winner", "predict-the-winner"], ["877. Stone Game", "stone-game"], ["1406. Stone Game III", "stone-game-iii"]] },
  dp_2d: { n: "2D DP over Two Sequences (i, j)", ch: "dsa-dp", cx: "O(M * N)",
    why: "Comparing two sequences: dp[i][j] = answer for the prefixes s[0..i) and t[0..j).",
    trick: "Match -> dp[i-1][j-1] (+1). Mismatch -> combine dp[i-1][j], dp[i][j-1] (and dp[i-1][j-1] for replace). Substring variant: reset to 0 on mismatch.",
    code: `for (int i = 1; i <= m; i++)\n  for (int j = 1; j <= n; j++)\n    dp[i][j] = s[i - 1] == t[j - 1]\n        ? dp[i - 1][j - 1] + 1\n        : Math.max(dp[i - 1][j], dp[i][j - 1]);`,
    lc: [["1143. Longest Common Subsequence", "longest-common-subsequence"], ["72. Edit Distance", "edit-distance"], ["115. Distinct Subsequences", "distinct-subsequences"]] },
  dp_wildcard: { n: "2D DP for Wildcard / Regex Matching", ch: "dsa-dp", cx: "O(M * N)",
    why: "'*' creates branching (match 0, 1 or many characters) with overlapping (i, j) subproblems.",
    trick: "Wildcard '*': dp[i][j] = dp[i][j-1] (match empty) || dp[i-1][j] (eat one char, keep '*'). Regex 'x*': dp[i][j-2] || (match && dp[i-1][j]). Initialise dp[0][j] for leading stars.",
    code: `dp[0][0] = true;\nfor (int j = 1; j <= n && p[j - 1] == '*'; j++) dp[0][j] = true;\nfor (int i = 1; i <= m; i++)\n  for (int j = 1; j <= n; j++)\n    if (p[j - 1] == '*') dp[i][j] = dp[i][j - 1] || dp[i - 1][j];\n    else if (p[j - 1] == '?' || p[j - 1] == s[i - 1]) dp[i][j] = dp[i - 1][j - 1];`,
    lc: [["44. Wildcard Matching", "wildcard-matching"], ["10. Regular Expression Matching", "regular-expression-matching"], ["97. Interleaving String", "interleaving-string"]] },
  dp_lps: { n: "Palindromic Subsequence DP", ch: "dsa-dp", cx: "O(N^2)",
    why: "LPS(s) = LCS(s, reverse(s)). Minimum insertions to make a palindrome = n - LPS.",
    trick: "On the same string: equal ends -> 2 + dp[i+1][j-1], otherwise max(dp[i+1][j], dp[i][j-1]).",
    code: `for (int i = n - 1; i >= 0; i--) {\n  dp[i][i] = 1;\n  for (int j = i + 1; j < n; j++)\n    dp[i][j] = s[i] == s[j] ? dp[i + 1][j - 1] + 2\n                            : Math.max(dp[i + 1][j], dp[i][j - 1]);\n}`,
    lc: [["516. Longest Palindromic Subsequence", "longest-palindromic-subsequence"], ["1312. Min Insertions to Make Palindrome", "minimum-insertion-steps-to-make-a-string-palindrome"], ["1216. Valid Palindrome III", "valid-palindrome-iii"]] },
  tp_rw: { n: "Two Pointers (Read / Write In-Place)", ch: "dsa-two-pointers", cx: "O(N), O(1) space",
    why: "Rearranging without extra memory: a slow 'write' pointer marks the next valid slot while a fast pointer scans.",
    trick: "Dutch flag (3 groups): low / mid / high pointers; do NOT advance mid after swapping with high.",
    code: `int w = 0;\nfor (int r = 0; r < n; r++)\n  if (keep(a[r])) a[w++] = a[r];\nreturn w; // new length`,
    lc: [["283. Move Zeroes", "move-zeroes"], ["26. Remove Duplicates from Sorted Array", "remove-duplicates-from-sorted-array"], ["75. Sort Colors", "sort-colors"]] },
  cyclic: { n: "Cyclic Sort / Index Marking", ch: "dsa-hashmap", cx: "O(N), O(1) space",
    why: "Values lie in [1..n], so value v belongs at index v - 1: the array itself acts as a hash set.",
    trick: "Swap a[i] into place while a[i] != a[a[i]-1]; the first index with a[i] != i + 1 is the answer. Or mark 'seen' by negating a[|v| - 1].",
    code: `for (int i = 0; i < n; ) {\n  int j = a[i] - 1;\n  if (a[i] > 0 && a[i] <= n && a[i] != a[j]) swap(a, i, j);\n  else i++;\n}\nfor (int i = 0; i < n; i++) if (a[i] != i + 1) return i + 1;`,
    lc: [["41. First Missing Positive", "first-missing-positive"], ["442. Find All Duplicates", "find-all-duplicates-in-an-array"], ["268. Missing Number", "missing-number"]] },
  hashmap: { n: "HashMap / HashSet Counting", ch: "dsa-hashmap", cx: "O(N)",
    why: "Membership, frequency and grouping questions: replace an inner search loop with O(1) lookups.",
    trick: "Group by a canonical key (sorted string or count signature). Majority element: Boyer-Moore voting in O(1) space.",
    code: `Map<String, List<String>> groups = new HashMap<>();\nfor (String w : words) {\n  char[] c = w.toCharArray(); Arrays.sort(c);\n  groups.computeIfAbsent(new String(c), k -> new ArrayList<>()).add(w);\n}`,
    lc: [["49. Group Anagrams", "group-anagrams"], ["128. Longest Consecutive Sequence", "longest-consecutive-sequence"], ["169. Majority Element", "majority-element"]] },
  prefix_sum: { n: "Prefix Sum (Static Range Queries)", ch: "dsa-prefix-sum", cx: "O(N) build, O(1) query",
    why: "The array never changes, so precompute running sums: any range = P[r + 1] - P[l].",
    trick: "2D version: P[r2+1][c2+1] - P[r1][c2+1] - P[r2+1][c1] + P[r1][c1].",
    code: `int[] P = new int[n + 1];\nfor (int i = 0; i < n; i++) P[i + 1] = P[i] + a[i];\nint sum(int l, int r) { return P[r + 1] - P[l]; }`,
    lc: [["303. Range Sum Query - Immutable", "range-sum-query-immutable"], ["304. Range Sum Query 2D", "range-sum-query-2d-immutable"], ["238. Product of Array Except Self", "product-of-array-except-self"]] },
  diff_array: { n: "Difference Array", ch: "dsa-prefix-sum", cx: "O(N + Q)",
    why: "Many 'add v to every element in [l..r]' updates, with the result read only at the end.",
    trick: "diff[l] += v; diff[r + 1] -= v; one prefix-sum pass then rebuilds the final values.",
    code: `int[] d = new int[n + 1];\nfor (int[] q : updates) { d[q[0]] += q[2]; d[q[1] + 1] -= q[2]; }\nfor (int i = 1; i < n; i++) d[i] += d[i - 1];`,
    lc: [["1109. Corporate Flight Bookings", "corporate-flight-bookings"], ["1094. Car Pooling", "car-pooling"], ["370. Range Addition", "range-addition"]] },
  segtree: { n: "Segment Tree / Fenwick Tree (BIT)", ch: null, cx: "O(log N) per operation",
    why: "Range queries mixed with point updates: a prefix-sum array would cost O(N) per update.",
    trick: "Fenwick for sums (i += i & -i). Segment tree for min / max / gcd or lazy range updates. Static min/max: Sparse Table gives O(1) queries.",
    code: `void update(int i, int d) { for (i++; i <= n; i += i & -i) bit[i] += d; }\nint query(int i) { int s = 0; for (i++; i > 0; i -= i & -i) s += bit[i]; return s; }\n// range(l, r) = query(r) - query(l - 1)`,
    lc: [["307. Range Sum Query - Mutable", "range-sum-query-mutable"], ["315. Count of Smaller Numbers After Self", "count-of-smaller-numbers-after-self"], ["218. The Skyline Problem", "the-skyline-problem"]] },
  greedy: { n: "Greedy (usually after sorting)", ch: "dsa-greedy-intervals", cx: "O(N log N) or O(N)",
    why: "A locally best choice never hurts the final answer (you can prove it with an exchange argument).",
    trick: "ALWAYS try to break your greedy idea with a 3-element counterexample. If it breaks, switch to DP. Jump Game: track the farthest reachable index.",
    code: `int far = 0;\nfor (int i = 0; i < n; i++) {\n  if (i > far) return false;\n  far = Math.max(far, i + a[i]);\n}\nreturn true;`,
    lc: [["55. Jump Game", "jump-game"], ["134. Gas Station", "gas-station"], ["135. Candy", "candy"]] },
  expand_center: { n: "Expand Around Center", ch: "dsa-two-pointers", cx: "O(N^2), O(1) space",
    why: "Every palindrome has a center (2N - 1 possible centers); expand outward while both ends match.",
    trick: "Try odd (i, i) and even (i, i + 1) centers. Manacher's algorithm gives O(N) if an interviewer pushes.",
    code: `for (int c = 0; c < 2 * n - 1; c++) {\n  int l = c / 2, r = l + c % 2;\n  while (l >= 0 && r < n && s[l] == s[r]) { count++; update(l, r); l--; r++; }\n}`,
    lc: [["5. Longest Palindromic Substring", "longest-palindromic-substring"], ["647. Palindromic Substrings", "palindromic-substrings"], ["214. Shortest Palindrome", "shortest-palindrome"]] },
  tp_pal: { n: "Two Pointers Palindrome Check", ch: "dsa-two-pointers", cx: "O(N)",
    why: "Compare from both ends; on the first mismatch, try skipping either side once.",
    trick: "'Can it be rearranged into a palindrome?' = at most one character has an odd count.",
    code: `boolean ok(int l, int r) { while (l < r) if (s[l++] != s[r--]) return false; return true; }\nwhile (l < r) {\n  if (s[l] != s[r]) return ok(l + 1, r) || ok(l, r - 1);\n  l++; r--;\n}`,
    lc: [["125. Valid Palindrome", "valid-palindrome"], ["680. Valid Palindrome II", "valid-palindrome-ii"], ["266. Palindrome Permutation", "palindrome-permutation"]] },
  kmp: { n: "String Matching (KMP / Z / Rolling Hash)", ch: null, cx: "O(N + M)",
    why: "Finding pattern occurrences or repeated substrings faster than the naive O(N * M).",
    trick: "KMP failure array = longest proper prefix that is also a suffix. Longest repeated substring: binary search the length + Rabin-Karp.",
    code: `int[] lps = new int[m];\nfor (int i = 1, len = 0; i < m; ) {\n  if (p[i] == p[len]) lps[i++] = ++len;\n  else if (len > 0) len = lps[len - 1];\n  else lps[i++] = 0;\n}`,
    lc: [["28. Find the Index of the First Occurrence", "find-the-index-of-the-first-occurrence-in-a-string"], ["459. Repeated Substring Pattern", "repeated-substring-pattern"], ["1044. Longest Duplicate Substring", "longest-duplicate-substring"]] },
  sorting: { n: "Custom Sort / Comparator", ch: "dsa-greedy-intervals", cx: "O(N log N)",
    why: "The order is defined by a custom rule, or sorting first unlocks two pointers / greedy.",
    trick: "Largest Number: compare (a + b) against (b + a) as strings.",
    code: `String[] s = toStrings(nums);\nArrays.sort(s, (a, b) -> (b + a).compareTo(a + b));`,
    lc: [["179. Largest Number", "largest-number"], ["912. Sort an Array", "sort-an-array"], ["1122. Relative Sort Array", "relative-sort-array"]] },
  tp_subseq: { n: "Two Pointers (Subsequence Check)", ch: "dsa-two-pointers", cx: "O(N + M)",
    why: "Greedily match the characters of s inside t from left to right.",
    trick: "Many queries against the same t: store index lists per character and binary search the next position.",
    code: `int i = 0;\nfor (int j = 0; j < t.length() && i < s.length(); j++)\n  if (s.charAt(i) == t.charAt(j)) i++;\nreturn i == s.length();`,
    lc: [["392. Is Subsequence", "is-subsequence"], ["792. Number of Matching Subsequences", "number-of-matching-subsequences"], ["524. Longest Word via Deleting", "longest-word-in-dictionary-through-deleting"]] },
  tp_merge: { n: "Two Pointers Merge (two sorted inputs)", ch: "dsa-two-pointers", cx: "O(N + M)",
    why: "Both inputs are sorted, so walk each with its own pointer.",
    trick: "Interval intersection: overlap = [max(starts), min(ends)]; advance whichever ends first. Merge in-place from the BACK.",
    code: `int i = 0, j = 0;\nwhile (i < A.length && j < B.length) {\n  int lo = Math.max(A[i][0], B[j][0]), hi = Math.min(A[i][1], B[j][1]);\n  if (lo <= hi) res.add(new int[]{lo, hi});\n  if (A[i][1] < B[j][1]) i++; else j++;\n}`,
    lc: [["88. Merge Sorted Array", "merge-sorted-array"], ["986. Interval List Intersections", "interval-list-intersections"], ["349. Intersection of Two Arrays", "intersection-of-two-arrays"]] },
  grid_dfs: { n: "Grid DFS / BFS Flood Fill", ch: "dsa-graphs", cx: "O(M * N)",
    why: "Each cell is a node and its 4 neighbours are edges, so you count or measure connected regions.",
    trick: "Mark visited by overwriting the cell (for example '1' -> '0'). Keep a dirs array for the 4 moves.",
    code: `void dfs(int r, int c) {\n  if (r < 0 || c < 0 || r >= m || c >= n || g[r][c] != '1') return;\n  g[r][c] = '0';\n  for (int[] d : dirs) dfs(r + d[0], c + d[1]);\n}`,
    lc: [["200. Number of Islands", "number-of-islands"], ["695. Max Area of Island", "max-area-of-island"], ["733. Flood Fill", "flood-fill"]] },
  bfs: { n: "BFS Shortest Path (unweighted)", ch: "dsa-graphs", cx: "O(V + E)",
    why: "Every move costs 1, so BFS explores in order of distance and the first arrival is the shortest.",
    trick: "Mark visited WHEN ENQUEUING, not when popping. Process level by level to count steps.",
    code: `q.add(start); seen[start] = true;\nfor (int steps = 0; !q.isEmpty(); steps++)\n  for (int s = q.size(); s > 0; s--) {\n    int u = q.poll();\n    if (u == target) return steps;\n    for (int v : adj[u]) if (!seen[v]) { seen[v] = true; q.add(v); }\n  }`,
    lc: [["1091. Shortest Path in Binary Matrix", "shortest-path-in-binary-matrix"], ["127. Word Ladder", "word-ladder"], ["1926. Nearest Exit from Entrance in Maze", "nearest-exit-from-entrance-in-maze"]] },
  multi_bfs: { n: "Multi-Source BFS", ch: "dsa-graphs", cx: "O(M * N)",
    why: "Several sources spread at the same time, so push ALL of them into the queue at time 0.",
    trick: "'Distance to the nearest X' for every cell = one multi-source BFS starting from every X cell.",
    code: `for (each cell) if (isSource(cell)) q.add(cell);\nint t = 0;\nwhile (!q.isEmpty()) {\n  for (int s = q.size(); s > 0; s--) { /* spread to fresh neighbours */ }\n  t++;\n}`,
    lc: [["994. Rotting Oranges", "rotting-oranges"], ["542. 01 Matrix", "01-matrix"], ["1162. As Far from Land as Possible", "as-far-from-land-as-possible"]] },
  bfs_state: { n: "BFS over States (node + extra info)", ch: "dsa-graphs", cx: "O(states * moves)",
    why: "Shortest transformation where a 'node' is a whole state: a word, a lock combination, a board, or (row, col, keys).",
    trick: "The visited set must include the extra dimension, e.g. seen[r][c][k]. Bidirectional BFS halves huge state spaces.",
    code: `record S(int r, int c, int k) {}\nq.add(new S(0, 0, K)); seen[0][0][K] = true;\n// a move may change k (removing an obstacle -> k - 1)`,
    lc: [["1293. Shortest Path with Obstacle Elimination", "shortest-path-in-a-grid-with-obstacles-elimination"], ["752. Open the Lock", "open-the-lock"], ["864. Shortest Path to Get All Keys", "shortest-path-to-get-all-keys"]] },
  bfs_mask: { n: "BFS with a Bitmask State", ch: "dsa-graphs", cx: "O(2^N * N^2)",
    why: "Visit ALL nodes with N <= ~12: the state is (current node, visited mask).",
    trick: "Start BFS from every node at once with mask = 1 << i. You are done when mask == (1 << N) - 1.",
    code: `for (int i = 0; i < n; i++) { q.add(new int[]{i, 1 << i}); seen[i][1 << i] = true; }\n// next state: (v, mask | (1 << v))`,
    lc: [["847. Shortest Path Visiting All Nodes", "shortest-path-visiting-all-nodes"], ["864. Shortest Path to Get All Keys", "shortest-path-to-get-all-keys"], ["943. Find the Shortest Superstring", "find-the-shortest-superstring"]] },
  dijkstra: { n: "Dijkstra (Min-Heap)", ch: "dsa-shortest-path", cx: "O(E log V)",
    why: "Shortest path with NON-NEGATIVE weights, or minimising the largest edge on a path ('effort').",
    trick: "Skip stale heap entries: if (d > dist[u]) continue. For 'minimum effort' relax with max(d, edge) instead of d + edge.",
    code: `pq.add(new int[]{0, src}); dist[src] = 0;\nwhile (!pq.isEmpty()) {\n  int[] c = pq.poll();\n  if (c[0] > dist[c[1]]) continue;\n  for (int[] e : adj[c[1]])\n    if (c[0] + e[1] < dist[e[0]]) { dist[e[0]] = c[0] + e[1]; pq.add(new int[]{dist[e[0]], e[0]}); }\n}`,
    lc: [["743. Network Delay Time", "network-delay-time"], ["1631. Path With Minimum Effort", "path-with-minimum-effort"], ["778. Swim in Rising Water", "swim-in-rising-water"]] },
  bfs01: { n: "0-1 BFS (Deque)", ch: "dsa-shortest-path", cx: "O(V + E)",
    why: "Edge weights are only 0 or 1, so a deque replaces the heap.",
    trick: "Weight-0 edge -> addFirst. Weight-1 edge -> addLast.",
    code: `dq.addFirst(src); dist[src] = 0;\nwhile (!dq.isEmpty()) {\n  int u = dq.pollFirst();\n  for (Edge e : adj[u])\n    if (dist[u] + e.w < dist[e.v]) {\n      dist[e.v] = dist[u] + e.w;\n      if (e.w == 0) dq.addFirst(e.v); else dq.addLast(e.v);\n    }\n}`,
    lc: [["1368. Min Cost to Make a Valid Path", "minimum-cost-to-make-at-least-one-valid-path-in-a-grid"], ["2290. Minimum Obstacle Removal", "minimum-obstacle-removal-to-reach-corner"], ["1263. Move a Box to Target", "minimum-moves-to-move-a-box-to-their-target-location"]] },
  dp_grid: { n: "Grid DP", ch: "dsa-dp", cx: "O(M * N)",
    why: "Moves only go right / down (no cycles), so each cell's answer comes from the cell above and the cell to the left.",
    trick: "Roll into one row: dp[j] += dp[j - 1]. Dungeon-style problems: iterate from the bottom-right backwards.",
    code: `int[] dp = new int[n];\ndp[0] = 1;\nfor (int i = 0; i < m; i++)\n  for (int j = 0; j < n; j++)\n    if (g[i][j] == 1) dp[j] = 0;\n    else if (j > 0) dp[j] += dp[j - 1];`,
    lc: [["62. Unique Paths", "unique-paths"], ["64. Minimum Path Sum", "minimum-path-sum"], ["221. Maximal Square", "maximal-square"]] },
  grid_backtrack: { n: "Grid Backtracking (DFS + undo)", ch: "dsa-backtracking", cx: "O(M * N * 4^L)",
    why: "You search for a path in which a cell cannot be reused within the same path.",
    trick: "Temporarily mark the cell '#', recurse in 4 directions, then restore it. Prune as soon as a character doesn't match.",
    code: `boolean dfs(int r, int c, int k) {\n  if (k == w.length) return true;\n  if (out(r, c) || b[r][c] != w[k]) return false;\n  char t = b[r][c]; b[r][c] = '#';\n  boolean f = dfs(r+1,c,k+1) || dfs(r-1,c,k+1) || dfs(r,c+1,k+1) || dfs(r,c-1,k+1);\n  b[r][c] = t; return f;\n}`,
    lc: [["79. Word Search", "word-search"], ["1219. Path with Maximum Gold", "path-with-maximum-gold"], ["980. Unique Paths III", "unique-paths-iii"]] },
  trie_backtrack: { n: "Trie + Grid Backtracking", ch: "dsa-trie-bits", cx: "O(M * N * 4^L)",
    why: "Many words in one board: a single DFS walks the Trie instead of searching for every word separately.",
    trick: "Store the full word at its terminal Trie node and clear it after finding it, to avoid duplicates.",
    code: `void dfs(int r, int c, TrieNode p) {\n  char ch = b[r][c];\n  if (ch == '#' || p.next[ch - 'a'] == null) return;\n  TrieNode nx = p.next[ch - 'a'];\n  if (nx.word != null) { res.add(nx.word); nx.word = null; }\n  b[r][c] = '#'; /* recurse 4 directions with nx */ b[r][c] = ch;\n}`,
    lc: [["212. Word Search II", "word-search-ii"], ["208. Implement Trie", "implement-trie-prefix-tree"], ["1268. Search Suggestions System", "search-suggestions-system"]] },
  staircase: { n: "Staircase Search (sorted matrix)", ch: "dsa-binary-search", cx: "O(M + N)",
    why: "Rows and columns are sorted: start at the top-right; too big -> move left, too small -> move down.",
    trick: "A fully sorted (row-major) matrix is just a 1D array: binary search mid -> (mid / n, mid % n).",
    code: `int r = 0, c = n - 1;\nwhile (r < m && c >= 0) {\n  if (a[r][c] == t) return true;\n  if (a[r][c] > t) c--; else r++;\n}\nreturn false;`,
    lc: [["240. Search a 2D Matrix II", "search-a-2d-matrix-ii"], ["74. Search a 2D Matrix", "search-a-2d-matrix"], ["378. Kth Smallest in a Sorted Matrix", "kth-smallest-element-in-a-sorted-matrix"]] },
  border_dfs: { n: "Reverse DFS from the Border", ch: "dsa-graphs", cx: "O(M * N)",
    why: "'Not connected to the edge': flood fill FROM the border first; whatever stays unmarked is the answer.",
    trick: "Pacific / Atlantic: two reverse floods (going uphill) from each ocean; the answer is the intersection.",
    code: `for (each border cell) if (g[r][c] == 'O') dfs(r, c); // mark as 'S' (safe)\n// then flip: 'O' -> 'X' (captured), 'S' -> 'O'`,
    lc: [["130. Surrounded Regions", "surrounded-regions"], ["417. Pacific Atlantic Water Flow", "pacific-atlantic-water-flow"], ["1020. Number of Enclaves", "number-of-enclaves"]] },
  simulate: { n: "Matrix Simulation / Index Math", ch: null, cx: "O(M * N)",
    why: "No hidden algorithm: simulate carefully with boundaries or index transformations.",
    trick: "Rotate 90 degrees = transpose + reverse each row. Spiral = shrink top / bottom / left / right bounds. Set zeroes in O(1) space: use the first row and column as markers.",
    code: `for (int i = 0; i < n; i++)\n  for (int j = i + 1; j < n; j++) swap(a, i, j, j, i); // transpose\nfor (int[] row : a) reverse(row);                  // rotate clockwise`,
    lc: [["48. Rotate Image", "rotate-image"], ["54. Spiral Matrix", "spiral-matrix"], ["73. Set Matrix Zeroes", "set-matrix-zeroes"]] },
  fastslow: { n: "Fast & Slow Pointers", ch: "dsa-fast-slow", cx: "O(N), O(1) space",
    why: "Cycle detection, middle node, or k-th from the end without extra memory.",
    trick: "Cycle start: after they meet, reset one pointer to head and move both one step at a time. K-th from end: move fast K steps first.",
    code: `ListNode s = head, f = head;\nwhile (f != null && f.next != null) {\n  s = s.next; f = f.next.next;\n  if (s == f) return true;\n}\nreturn false;`,
    lc: [["141. Linked List Cycle", "linked-list-cycle"], ["142. Linked List Cycle II", "linked-list-cycle-ii"], ["19. Remove Nth Node From End", "remove-nth-node-from-end-of-list"]] },
  ll_reverse: { n: "In-Place Linked List Reversal", ch: "dsa-linked-list", cx: "O(N), O(1) space",
    why: "Rewire next pointers with prev / curr / next: the backbone of reorder, k-group and palindrome-list problems.",
    trick: "Use a dummy head. Reorder / palindrome = find the middle (fast/slow) + reverse the second half + merge or compare.",
    code: `ListNode prev = null, cur = head;\nwhile (cur != null) {\n  ListNode nx = cur.next;\n  cur.next = prev; prev = cur; cur = nx;\n}\nreturn prev;`,
    lc: [["206. Reverse Linked List", "reverse-linked-list"], ["92. Reverse Linked List II", "reverse-linked-list-ii"], ["25. Reverse Nodes in k-Group", "reverse-nodes-in-k-group"]] },
  ll_merge: { n: "Dummy-Node Build (merge, add, partition)", ch: "dsa-linked-list", cx: "O(N + M)",
    why: "You build a new list node by node; a dummy head removes every 'is the head null?' special case.",
    trick: "Keep a tail pointer, attach, advance. Add Two Numbers: loop while l1 || l2 || carry.",
    code: `ListNode dummy = new ListNode(0), t = dummy;\nwhile (a != null && b != null) {\n  if (a.val < b.val) { t.next = a; a = a.next; } else { t.next = b; b = b.next; }\n  t = t.next;\n}\nt.next = a != null ? a : b;\nreturn dummy.next;`,
    lc: [["21. Merge Two Sorted Lists", "merge-two-sorted-lists"], ["2. Add Two Numbers", "add-two-numbers"], ["86. Partition List", "partition-list"]] },
  ll_mergesort: { n: "Merge Sort on a Linked List", ch: "dsa-linked-list", cx: "O(N log N)",
    why: "Linked lists have no random access, so merge sort is the natural fit (split with fast/slow, merge with a dummy).",
    trick: "Cut the list at the middle (slow.next = null) before recursing on each half.",
    code: `ListNode sort(ListNode h) {\n  if (h == null || h.next == null) return h;\n  ListNode mid = middleAndCut(h);\n  return merge(sort(h), sort(mid));\n}`,
    lc: [["148. Sort List", "sort-list"], ["147. Insertion Sort List", "insertion-sort-list"], ["23. Merge k Sorted Lists", "merge-k-sorted-lists"]] },
  ll_copy: { n: "Clone with a HashMap (old -> new)", ch: "dsa-linked-list", cx: "O(N)",
    why: "Random / extra pointers point at nodes that may not exist yet, so map every old node to its copy first.",
    trick: "O(1) space: weave copies A -> A' -> B -> B', set A'.random = A.random.next, then unweave.",
    code: `Map<Node, Node> m = new HashMap<>();\nfor (Node c = head; c != null; c = c.next) m.put(c, new Node(c.val));\nfor (Node c = head; c != null; c = c.next) {\n  m.get(c).next = m.get(c.next);\n  m.get(c).random = m.get(c.random);\n}`,
    lc: [["138. Copy List with Random Pointer", "copy-list-with-random-pointer"], ["133. Clone Graph", "clone-graph"], ["1485. Clone Binary Tree With Random Pointer", "clone-binary-tree-with-random-pointer"]] },
  ll_intersection: { n: "Two Pointers Head-Switch", ch: "dsa-linked-list", cx: "O(N + M), O(1) space",
    why: "Walking A then B, and B then A, equalises the distances, so both pointers meet at the intersection.",
    trick: "With no intersection, both reach null at the same moment and the loop ends.",
    code: `ListNode a = hA, b = hB;\nwhile (a != b) {\n  a = (a == null) ? hB : a.next;\n  b = (b == null) ? hA : b.next;\n}\nreturn a;`,
    lc: [["160. Intersection of Two Linked Lists", "intersection-of-two-linked-lists"], ["1650. LCA of a Binary Tree III", "lowest-common-ancestor-of-a-binary-tree-iii"], ["141. Linked List Cycle", "linked-list-cycle"]] },
  tree_bfs: { n: "Tree Level-Order BFS", ch: "dsa-trees", cx: "O(N)",
    why: "Anything defined per level: right side view, level averages, zigzag order, minimum depth.",
    trick: "Snapshot sz = q.size() at the start of each level and process exactly sz nodes.",
    code: `Queue<TreeNode> q = new ArrayDeque<>(List.of(root));\nwhile (!q.isEmpty()) {\n  int sz = q.size();\n  for (int i = 0; i < sz; i++) {\n    TreeNode x = q.poll();\n    if (x.left != null) q.add(x.left);\n    if (x.right != null) q.add(x.right);\n  }\n}`,
    lc: [["102. Level Order Traversal", "binary-tree-level-order-traversal"], ["199. Right Side View", "binary-tree-right-side-view"], ["103. Zigzag Level Order", "binary-tree-zigzag-level-order-traversal"]] },
  tree_post: { n: "Post-Order DFS (bottom-up)", ch: "dsa-trees", cx: "O(N)",
    why: "The answer needs results from BOTH children first: height, diameter, balance, max path sum.",
    trick: "Return what the PARENT needs (a single branch) but update a global with the combined left + right answer.",
    code: `int dfs(TreeNode x) {\n  if (x == null) return 0;\n  int L = Math.max(0, dfs(x.left)), R = Math.max(0, dfs(x.right));\n  best = Math.max(best, L + R + x.val);\n  return x.val + Math.max(L, R);\n}`,
    lc: [["543. Diameter of Binary Tree", "diameter-of-binary-tree"], ["110. Balanced Binary Tree", "balanced-binary-tree"], ["124. Binary Tree Maximum Path Sum", "binary-tree-maximum-path-sum"]] },
  tree_pre: { n: "Pre-Order DFS (top-down state)", ch: "dsa-trees", cx: "O(N)",
    why: "Information flows from the root down to the leaves: running sum, max so far, current path.",
    trick: "Pass the state as parameters; remove from the path list after the recursive calls (backtrack).",
    code: `void dfs(TreeNode x, int sum, List<Integer> path) {\n  if (x == null) return;\n  path.add(x.val); sum += x.val;\n  if (x.left == null && x.right == null && sum == target) res.add(new ArrayList<>(path));\n  dfs(x.left, sum, path); dfs(x.right, sum, path);\n  path.remove(path.size() - 1);\n}`,
    lc: [["112. Path Sum", "path-sum"], ["113. Path Sum II", "path-sum-ii"], ["1448. Count Good Nodes", "count-good-nodes-in-binary-tree"]] },
  tree_inorder: { n: "BST In-Order Traversal", ch: "dsa-trees", cx: "O(N) or O(H)",
    why: "The in-order traversal of a BST is sorted: validate it, find the k-th smallest, two-sum, range sums.",
    trick: "Validate with (min, max) bounds passed down. Use the BST property to skip half the tree.",
    code: `boolean valid(TreeNode x, long lo, long hi) {\n  if (x == null) return true;\n  if (x.val <= lo || x.val >= hi) return false;\n  return valid(x.left, lo, x.val) && valid(x.right, x.val, hi);\n}`,
    lc: [["98. Validate Binary Search Tree", "validate-binary-search-tree"], ["230. Kth Smallest in a BST", "kth-smallest-element-in-a-bst"], ["173. BST Iterator", "binary-search-tree-iterator"]] },
  tree_lca: { n: "Lowest Common Ancestor", ch: "dsa-trees", cx: "O(N), or O(H) in a BST",
    why: "The LCA is the first node where p and q fall into different subtrees.",
    trick: "Binary tree: if both recursive calls return non-null, the current node is the LCA. BST: walk down using the values.",
    code: `TreeNode lca(TreeNode r, TreeNode p, TreeNode q) {\n  if (r == null || r == p || r == q) return r;\n  TreeNode L = lca(r.left, p, q), R = lca(r.right, p, q);\n  return (L != null && R != null) ? r : (L != null ? L : R);\n}`,
    lc: [["236. LCA of a Binary Tree", "lowest-common-ancestor-of-a-binary-tree"], ["235. LCA of a BST", "lowest-common-ancestor-of-a-binary-search-tree"], ["1123. LCA of Deepest Leaves", "lowest-common-ancestor-of-deepest-leaves"]] },
  tree_build: { n: "Tree Construction / Serialization", ch: "dsa-trees", cx: "O(N)",
    why: "Preorder gives the roots; inorder splits each root's left and right subtrees. Serialization = preorder with null markers.",
    trick: "Map value -> inorder index for O(1) splits, and consume the preorder array with a running index.",
    code: `TreeNode build(int lo, int hi) {\n  if (lo > hi) return null;\n  TreeNode r = new TreeNode(pre[pi++]);\n  int m = idx.get(r.val);\n  r.left = build(lo, m - 1); r.right = build(m + 1, hi);\n  return r;\n}`,
    lc: [["105. Build Tree from Preorder & Inorder", "construct-binary-tree-from-preorder-and-inorder-traversal"], ["297. Serialize and Deserialize Binary Tree", "serialize-and-deserialize-binary-tree"], ["449. Serialize and Deserialize BST", "serialize-and-deserialize-bst"]] },
  tree_prefix: { n: "Prefix Sum on Tree Paths", ch: "dsa-prefix-sum", cx: "O(N)",
    why: "Downward paths with sum K that can start anywhere = 'subarray sum equals K' on every root-to-node path.",
    trick: "Add the prefix to the map before recursing and remove it afterwards (backtracking).",
    code: `void dfs(TreeNode x, long pre) {\n  if (x == null) return;\n  pre += x.val;\n  ans += cnt.getOrDefault(pre - k, 0L);\n  cnt.merge(pre, 1L, Long::sum);\n  dfs(x.left, pre); dfs(x.right, pre);\n  cnt.merge(pre, -1L, Long::sum);\n}`,
    lc: [["437. Path Sum III", "path-sum-iii"], ["560. Subarray Sum Equals K", "subarray-sum-equals-k"], ["1372. Longest ZigZag Path", "longest-zigzag-path-in-a-binary-tree"]] },
  tree_dp: { n: "Tree DP (return a state tuple)", ch: "dsa-trees", cx: "O(N)",
    why: "Each node picks a state (rob / skip, camera / covered) that depends on its children's states.",
    trick: "Return an array such as {take, skip} from every child and combine them at the parent.",
    code: `int[] dfs(TreeNode x) {\n  if (x == null) return new int[2];\n  int[] L = dfs(x.left), R = dfs(x.right);\n  int take = x.val + L[1] + R[1];\n  int skip = Math.max(L[0], L[1]) + Math.max(R[0], R[1]);\n  return new int[]{take, skip};\n}`,
    lc: [["337. House Robber III", "house-robber-iii"], ["968. Binary Tree Cameras", "binary-tree-cameras"], ["1373. Maximum Sum BST in Binary Tree", "maximum-sum-bst-in-binary-tree"]] },
  tree_vertical: { n: "BFS with Column Index", ch: "dsa-trees", cx: "O(N log N)",
    why: "Vertical / top / bottom views group nodes by horizontal distance from the root.",
    trick: "BFS storing (node, col, row) into a TreeMap<col, list>; sort ties by row, then by value.",
    code: `q.add(new Object[]{root, 0});\n// left child -> col - 1, right child -> col + 1\n// collect into TreeMap<Integer, List<Integer>>`,
    lc: [["987. Vertical Order Traversal", "vertical-order-traversal-of-a-binary-tree"], ["314. Binary Tree Vertical Order", "binary-tree-vertical-order-traversal"], ["662. Maximum Width of Binary Tree", "maximum-width-of-binary-tree"]] },
  tree_graph: { n: "Convert Tree to Graph + BFS", ch: "dsa-graphs", cx: "O(N)",
    why: "You must move UP as well as down (distance K, burning a tree), so add parent pointers and BFS.",
    trick: "Build a parent map with one DFS, then BFS from the target with a visited set.",
    code: `buildParents(root, null);\nq.add(target); seen.add(target);\n// neighbours of x = x.left, x.right, parent.get(x)`,
    lc: [["863. All Nodes Distance K", "all-nodes-distance-k-in-binary-tree"], ["2385. Time for Tree to Be Infected", "amount-of-time-for-binary-tree-to-be-infected"], ["1376. Time Needed to Inform All Employees", "time-needed-to-inform-all-employees"]] },
  topo: { n: "Topological Sort (Kahn's BFS)", ch: "dsa-graphs", cx: "O(V + E)",
    why: "Dependencies / prerequisites form a DAG: repeatedly process nodes whose in-degree drops to 0.",
    trick: "If you process fewer than V nodes, there is a cycle (no valid order). Alien Dictionary: edges come from the first differing characters.",
    code: `for (int i = 0; i < n; i++) if (indeg[i] == 0) q.add(i);\nwhile (!q.isEmpty()) {\n  int u = q.poll(); order.add(u);\n  for (int v : adj[u]) if (--indeg[v] == 0) q.add(v);\n}\nreturn order.size() == n;`,
    lc: [["207. Course Schedule", "course-schedule"], ["210. Course Schedule II", "course-schedule-ii"], ["269. Alien Dictionary", "alien-dictionary"]] },
  dsu: { n: "Union-Find (Disjoint Set Union)", ch: "dsa-graphs", cx: "About O(1) per operation",
    why: "Groups merge over time and you ask 'same component?' or 'does this edge create a cycle?'.",
    trick: "Path compression + union by size. Number of components = n - successful unions.",
    code: `int find(int x) { return p[x] == x ? x : (p[x] = find(p[x])); }\nboolean union(int a, int b) {\n  a = find(a); b = find(b);\n  if (a == b) return false;\n  if (sz[a] < sz[b]) { int t = a; a = b; b = t; }\n  p[b] = a; sz[a] += sz[b]; return true;\n}`,
    lc: [["684. Redundant Connection", "redundant-connection"], ["547. Number of Provinces", "number-of-provinces"], ["721. Accounts Merge", "accounts-merge"]] },
  bellman: { n: "Bellman-Ford (<= K edges or negative weights)", ch: "dsa-shortest-path", cx: "O(K * E)",
    why: "Negative weights or a limit on the number of edges / stops: Dijkstra's greedy order no longer holds.",
    trick: "Relax every edge K + 1 times, reading from a COPY of the previous round's distances.",
    code: `int[] d = new int[n]; Arrays.fill(d, INF); d[src] = 0;\nfor (int i = 0; i <= K; i++) {\n  int[] nd = d.clone();\n  for (int[] e : edges)\n    if (d[e[0]] != INF) nd[e[1]] = Math.min(nd[e[1]], d[e[0]] + e[2]);\n  d = nd;\n}`,
    lc: [["787. Cheapest Flights Within K Stops", "cheapest-flights-within-k-stops"], ["743. Network Delay Time", "network-delay-time"], ["1514. Path with Maximum Probability", "path-with-maximum-probability"]] },
  floyd: { n: "Floyd-Warshall (all pairs)", ch: "dsa-shortest-path", cx: "O(N^3)",
    why: "You need the distance between EVERY pair of nodes and N <= ~400.",
    trick: "Loop order matters: k (the middle node) outermost, then i, then j.",
    code: `for (int k = 0; k < n; k++)\n  for (int i = 0; i < n; i++)\n    for (int j = 0; j < n; j++)\n      d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);`,
    lc: [["1334. City With Smallest Number of Neighbors", "find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance"], ["399. Evaluate Division", "evaluate-division"], ["1462. Course Schedule IV", "course-schedule-iv"]] },
  mst: { n: "Minimum Spanning Tree (Kruskal / Prim)", ch: "dsa-shortest-path", cx: "O(E log E)",
    why: "Connect ALL nodes with minimum total edge cost (there is no specific source or target).",
    trick: "Kruskal: sort edges + DSU, take an edge only if it joins two components. Dense graphs: Prim with a heap.",
    code: `edges.sort((a, b) -> a[2] - b[2]);\nfor (int[] e : edges)\n  if (dsu.union(e[0], e[1])) {\n    cost += e[2];\n    if (++used == n - 1) break;\n  }`,
    lc: [["1584. Min Cost to Connect All Points", "min-cost-to-connect-all-points"], ["1135. Connecting Cities With Minimum Cost", "connecting-cities-with-minimum-cost"], ["1168. Optimize Water Distribution", "optimize-water-distribution-in-a-village"]] },
  bipartite: { n: "Bipartite Check (2-coloring)", ch: "dsa-graphs", cx: "O(V + E)",
    why: "Split nodes into two groups so that every edge crosses between the groups.",
    trick: "Color neighbours with the opposite color; the same color on both ends of an edge means 'not bipartite'. Start from every uncolored node.",
    code: `for (int s = 0; s < n; s++) if (color[s] == 0) {\n  color[s] = 1; q.add(s);\n  while (!q.isEmpty()) {\n    int u = q.poll();\n    for (int v : adj[u]) {\n      if (color[v] == color[u]) return false;\n      if (color[v] == 0) { color[v] = -color[u]; q.add(v); }\n    }\n  }\n}`,
    lc: [["785. Is Graph Bipartite?", "is-graph-bipartite"], ["886. Possible Bipartition", "possible-bipartition"], ["1042. Flower Planting With No Adjacent", "flower-planting-with-no-adjacent"]] },
  tarjan: { n: "Tarjan's Bridges / Articulation Points", ch: null, cx: "O(V + E)",
    why: "Find edges or nodes whose removal disconnects the graph.",
    trick: "Track discovery time tin[] and low[]; edge (u, v) is a bridge when low[v] > tin[u].",
    code: `void dfs(int u, int p) {\n  tin[u] = low[u] = ++timer;\n  for (int v : adj[u]) {\n    if (v == p) continue;\n    if (tin[v] == 0) {\n      dfs(v, u); low[u] = Math.min(low[u], low[v]);\n      if (low[v] > tin[u]) bridges.add(List.of(u, v));\n    } else low[u] = Math.min(low[u], tin[v]);\n  }\n}`,
    lc: [["1192. Critical Connections in a Network", "critical-connections-in-a-network"], ["1568. Min Days to Disconnect Island", "minimum-number-of-days-to-disconnect-island"], ["2360. Longest Cycle in a Graph", "longest-cycle-in-a-graph"]] },
  euler: { n: "Eulerian Path (Hierholzer's)", ch: null, cx: "O(E log E)",
    why: "Use every edge exactly once (itinerary, domino chain).",
    trick: "DFS and add a node to the route only AFTER exploring all its edges, then reverse. Use a min-heap for lexical order.",
    code: `void dfs(String u) {\n  PriorityQueue<String> pq = g.get(u);\n  while (pq != null && !pq.isEmpty()) dfs(pq.poll());\n  route.addFirst(u);\n}`,
    lc: [["332. Reconstruct Itinerary", "reconstruct-itinerary"], ["753. Cracking the Safe", "cracking-the-safe"], ["2097. Valid Arrangement of Pairs", "valid-arrangement-of-pairs"]] },
  graph_dfs: { n: "Graph DFS / BFS Traversal (visited map)", ch: "dsa-graphs", cx: "O(V + E)",
    why: "Visit, copy, or enumerate every reachable node exactly once.",
    trick: "A HashMap old -> new doubles as both the visited set and the clone registry.",
    code: `Node clone(Node x) {\n  if (x == null) return null;\n  if (m.containsKey(x)) return m.get(x);\n  Node c = new Node(x.val); m.put(x, c);\n  for (Node y : x.neighbors) c.neighbors.add(clone(y));\n  return c;\n}`,
    lc: [["133. Clone Graph", "clone-graph"], ["841. Keys and Rooms", "keys-and-rooms"], ["797. All Paths From Source to Target", "all-paths-from-source-to-target"]] },
  intv_merge: { n: "Sort by Start + Merge", ch: "dsa-greedy-intervals", cx: "O(N log N)",
    why: "After sorting by start time, overlapping intervals become neighbours.",
    trick: "Overlap if cur.start <= last.end; then last.end = max(last.end, cur.end).",
    code: `Arrays.sort(iv, (a, b) -> a[0] - b[0]);\nfor (int[] c : iv) {\n  if (res.isEmpty() || res.getLast()[1] < c[0]) res.add(c);\n  else res.getLast()[1] = Math.max(res.getLast()[1], c[1]);\n}`,
    lc: [["56. Merge Intervals", "merge-intervals"], ["57. Insert Interval", "insert-interval"], ["763. Partition Labels", "partition-labels"]] },
  intv_end: { n: "Sort by End (activity selection)", ch: "dsa-greedy-intervals", cx: "O(N log N)",
    why: "To keep the MOST non-overlapping intervals, always pick the one that finishes first.",
    trick: "Minimum removals = N - maximum kept. Minimum arrows = number of kept groups.",
    code: `Arrays.sort(iv, (a, b) -> a[1] - b[1]);\nint end = Integer.MIN_VALUE, kept = 0;\nfor (int[] c : iv)\n  if (c[0] >= end) { kept++; end = c[1]; }`,
    lc: [["435. Non-overlapping Intervals", "non-overlapping-intervals"], ["452. Min Arrows to Burst Balloons", "minimum-number-of-arrows-to-burst-balloons"], ["1353. Max Number of Events Attended", "maximum-number-of-events-that-can-be-attended"]] },
  sweep: { n: "Sweep Line / Min-Heap of End Times", ch: "dsa-greedy-intervals", cx: "O(N log N)",
    why: "Maximum simultaneous overlap (rooms, platforms, capacity) = the peak of +1 / -1 events.",
    trick: "Events (start, +1) and (end, -1); at equal times put ends before starts for half-open intervals.",
    code: `List<int[]> ev = new ArrayList<>();\nfor (int[] m : iv) { ev.add(new int[]{m[0], 1}); ev.add(new int[]{m[1], -1}); }\nev.sort((a, b) -> a[0] != b[0] ? a[0] - b[0] : a[1] - b[1]);\nfor (int[] e : ev) { cur += e[1]; best = Math.max(best, cur); }`,
    lc: [["253. Meeting Rooms II", "meeting-rooms-ii"], ["1094. Car Pooling", "car-pooling"], ["759. Employee Free Time", "employee-free-time"]] },
  treemap: { n: "Ordered Map (TreeMap / SortedList)", ch: null, cx: "O(log N) per operation",
    why: "Intervals arrive one at a time (online) and you need the floor / ceiling neighbours instantly.",
    trick: "Overlap check: floorEntry(start).end > start, or ceilingEntry(start).start < end.",
    code: `Integer lo = tm.floorKey(s), hi = tm.ceilingKey(s);\nif ((lo == null || tm.get(lo) <= s) && (hi == null || e <= hi)) {\n  tm.put(s, e); return true;\n}\nreturn false;`,
    lc: [["729. My Calendar I", "my-calendar-i"], ["352. Data Stream as Disjoint Intervals", "data-stream-as-disjoint-intervals"], ["2276. Count Integers in Intervals", "count-integers-in-intervals"]] },
  hash_array: { n: "HashMap + ArrayList", ch: "dsa-hashmap", cx: "O(1) average",
    why: "O(1) insert / delete / getRandom: the array gives random access, the map gives the index.",
    trick: "Delete by moving the LAST element into the deleted slot, updating its index, then removing the last slot.",
    code: `void remove(int v) {\n  int i = idx.get(v), last = list.get(list.size() - 1);\n  list.set(i, last); idx.put(last, i);\n  list.remove(list.size() - 1); idx.remove(v);\n}`,
    lc: [["380. Insert Delete GetRandom O(1)", "insert-delete-getrandom-o1"], ["381. ... Duplicates Allowed", "insert-delete-getrandom-o1-duplicates-allowed"], ["710. Random Pick with Blacklist", "random-pick-with-blacklist"]] },
  lru: { n: "HashMap + Doubly Linked List", ch: "dsa-linked-list", cx: "O(1) get and put",
    why: "Recency or frequency order with O(1) lookup and O(1) move / evict.",
    trick: "LRU: move to head on every access, evict the tail. LFU: map freq -> DLL and track minFreq.",
    code: `int get(int k) {\n  Node x = map.get(k);\n  if (x == null) return -1;\n  remove(x); addFirst(x);\n  return x.val;\n}\n// put: if full -> map.remove(tail.prev.key); remove(tail.prev)`,
    lc: [["146. LRU Cache", "lru-cache"], ["460. LFU Cache", "lfu-cache"], ["432. All O'one Data Structure", "all-oone-data-structure"]] },
  trie: { n: "Trie (Prefix Tree)", ch: "dsa-trie-bits", cx: "O(L) per operation",
    why: "Many prefix lookups, autocomplete, or wildcard word search.",
    trick: "TrieNode[26] + isEnd. Wildcard '.': DFS into all children. Autocomplete: store top suggestions at each node.",
    code: `void insert(String w) {\n  TrieNode c = root;\n  for (char ch : w.toCharArray()) {\n    if (c.next[ch - 'a'] == null) c.next[ch - 'a'] = new TrieNode();\n    c = c.next[ch - 'a'];\n  }\n  c.end = true;\n}`,
    lc: [["208. Implement Trie", "implement-trie-prefix-tree"], ["211. Add and Search Words", "design-add-and-search-words-data-structure"], ["1268. Search Suggestions System", "search-suggestions-system"]] },
  aux_stack: { n: "Auxiliary Stack / Two Stacks", ch: "dsa-monotonic-stack", cx: "O(1) amortized",
    why: "Track the min / max next to each value, or build a queue from two stacks.",
    trick: "Min stack: push (val, min(val, previousMin)). Queue: push to IN, pop from OUT, refill OUT only when it's empty.",
    code: `void push(int x) {\n  int m = st.isEmpty() ? x : Math.min(x, st.peek()[1]);\n  st.push(new int[]{x, m});\n}\nint getMin() { return st.peek()[1]; }`,
    lc: [["155. Min Stack", "min-stack"], ["232. Implement Queue using Stacks", "implement-queue-using-stacks"], ["716. Max Stack", "max-stack"]] },
  bs_time: { n: "HashMap + Binary Search on Timestamps", ch: "dsa-binary-search", cx: "O(log N) per get",
    why: "Versions arrive in time order, so binary search for the latest timestamp <= t.",
    trick: "Store List<(time, value)> per key and take upper_bound(t) - 1.",
    code: `List<Pair> v = map.get(key);\nint lo = 0, hi = v.size();\nwhile (lo < hi) {\n  int m = (lo + hi) / 2;\n  if (v.get(m).t <= t) lo = m + 1; else hi = m;\n}\nreturn lo == 0 ? "" : v.get(lo - 1).val;`,
    lc: [["981. Time Based Key-Value Store", "time-based-key-value-store"], ["1146. Snapshot Array", "snapshot-array"], ["911. Online Election", "online-election"]] },
  queue_window: { n: "Queue / Circular Buffer Window", ch: "dsa-sliding-window", cx: "O(1) amortized",
    why: "Only the last N items or the last T seconds matter.",
    trick: "Pop from the front while the front is older than (now - window). Fixed time range: circular array of buckets.",
    code: `int ping(int t) {\n  q.add(t);\n  while (q.peek() < t - 3000) q.poll();\n  return q.size();\n}`,
    lc: [["933. Number of Recent Calls", "number-of-recent-calls"], ["362. Design Hit Counter", "design-hit-counter"], ["346. Moving Average from Data Stream", "moving-average-from-data-stream"]] },
  xor: { n: "XOR Tricks", ch: "dsa-trie-bits", cx: "O(N), O(1) space",
    why: "a ^ a = 0 and a ^ 0 = a, so every pair cancels out.",
    trick: "Two singles: x = XOR of all, then split the numbers by the lowest set bit (x & -x). 'Three times': count each bit mod 3.",
    code: `int x = 0;\nfor (int v : a) x ^= v;\nreturn x;\n// missing number: (xor of 0..n) ^ (xor of the array)`,
    lc: [["136. Single Number", "single-number"], ["260. Single Number III", "single-number-iii"], ["137. Single Number II", "single-number-ii"]] },
  bits: { n: "Bit Manipulation", ch: "dsa-trie-bits", cx: "O(1) or O(bits)",
    why: "Operate on the binary representation directly.",
    trick: "n & (n - 1) clears the lowest set bit; n & -n isolates it; bits[i] = bits[i >> 1] + (i & 1).",
    code: `int count = 0;\nwhile (n != 0) { n &= n - 1; count++; }\nboolean powerOfTwo = n > 0 && (n & (n - 1)) == 0;`,
    lc: [["191. Number of 1 Bits", "number-of-1-bits"], ["338. Counting Bits", "counting-bits"], ["371. Sum of Two Integers", "sum-of-two-integers"]] },
  bs_math: { n: "Binary Search on a Value / Math", ch: "dsa-binary-search", cx: "O(log N)",
    why: "N is huge (>= 10^9), so you cannot iterate: search the answer value or derive a formula.",
    trick: "Use long for mid * mid to avoid overflow. Counting version: find the smallest x with count(<= x) >= k.",
    code: `long lo = 0, hi = x;\nwhile (lo < hi) {\n  long m = (lo + hi + 1) / 2;\n  if (m * m <= x) lo = m; else hi = m - 1;\n}\nreturn (int) lo;`,
    lc: [["69. Sqrt(x)", "sqrtx"], ["878. Nth Magical Number", "nth-magical-number"], ["374. Guess Number Higher or Lower", "guess-number-higher-or-lower"]] },
  number_theory: { n: "Number Theory (GCD / Sieve)", ch: null, cx: "O(log N) or O(N log log N)",
    why: "Primes, divisors, GCD / LCM questions.",
    trick: "gcd(a, b) = gcd(b, a % b); lcm = a / gcd * b. Sieve of Eratosthenes for all primes below N.",
    code: `boolean[] comp = new boolean[n];\nfor (int i = 2; (long) i * i < n; i++)\n  if (!comp[i])\n    for (int j = i * i; j < n; j += i) comp[j] = true;`,
    lc: [["204. Count Primes", "count-primes"], ["1979. GCD of Array", "find-greatest-common-divisor-of-array"], ["914. X of a Kind in a Deck", "x-of-a-kind-in-a-deck-of-cards"]] },
  modpow: { n: "Fast Power & Modular Combinatorics", ch: null, cx: "O(log N)",
    why: "Huge exponents, or counting answers 'modulo 10^9 + 7'.",
    trick: "Binary exponentiation. nCr mod p: precompute factorials and inverse factorials (Fermat: a^(p-2)).",
    code: `long pow(long b, long e, long m) {\n  long r = 1; b %= m;\n  while (e > 0) {\n    if ((e & 1) == 1) r = r * b % m;\n    b = b * b % m; e >>= 1;\n  }\n  return r;\n}`,
    lc: [["50. Pow(x, n)", "powx-n"], ["372. Super Pow", "super-pow"], ["62. Unique Paths (as nCr)", "unique-paths"]] },
  digits: { n: "Digit Manipulation", ch: null, cx: "O(log N)",
    why: "Work digit by digit with % 10 and / 10.",
    trick: "Check for overflow BEFORE multiplying: r > MAX / 10 (or equal with a large last digit).",
    code: `int r = 0;\nwhile (x != 0) {\n  int d = x % 10; x /= 10;\n  if (r > Integer.MAX_VALUE / 10 || r < Integer.MIN_VALUE / 10) return 0;\n  r = r * 10 + d;\n}`,
    lc: [["7. Reverse Integer", "reverse-integer"], ["9. Palindrome Number", "palindrome-number"], ["202. Happy Number", "happy-number"]] },
  bitmask_enum: { n: "Bitmask Subset Enumeration", ch: "dsa-trie-bits", cx: "O(2^N * N)",
    why: "N <= 20: just try every subset, encoded as an integer.",
    trick: "Submasks of mask: for (s = mask; s > 0; s = (s - 1) & mask). N <= 40: meet in the middle.",
    code: `for (int m = 0; m < (1 << n); m++) {\n  int sum = 0;\n  for (int j = 0; j < n; j++) if ((m >> j & 1) == 1) sum += a[j];\n  check(sum);\n}`,
    lc: [["78. Subsets", "subsets"], ["1601. Max Achievable Transfer Requests", "maximum-number-of-achievable-transfer-requests"], ["1755. Closest Subsequence Sum", "closest-subsequence-sum"]] },
};

/* ---------------------------------------------------------------------
   DECISION TREE  (to: "node" or "@leaf")
   --------------------------------------------------------------------- */
export const TREE = {
  root: {
    q: "What does the INPUT look like?",
    h: "Pick the main thing you are given. Not sure? Use the dashed card and decide by what you must RETURN instead.",
    o: [
      { l: "Array / String", s: "one sequence of numbers or characters", to: "arr" },
      { l: "Two Strings / Two Sequences", s: "compare, match or transform s into t", to: "two" },
      { l: "2D Grid / Matrix / Board", s: "cells, islands, mazes", to: "grid" },
      { l: "Linked List", s: "nodes with next pointers", to: "ll" },
      { l: "Binary Tree / BST", s: "root, left, right", to: "tree" },
      { l: "Graph / Network / Dependencies", s: "edges, prerequisites, cities, states", to: "graph" },
      { l: "Intervals / Ranges / Schedules", s: "[start, end] pairs, meetings, bookings", to: "intv" },
      { l: "Design a Class / Stream of Operations", s: "add(), get(), query() calls", to: "design" },
      { l: "A Single Number / Math / Bits", s: "integer n, answer mod 1e9+7", to: "math" },
      { l: "Not sure? Decide by what you must RETURN", s: "all solutions, count, min/max, true/false, kth, index", to: "out", alt: true },
    ],
  },
  out: {
    q: "What must you RETURN?",
    h: "The return type is the strongest single hint. Read the 'Return ...' sentence of the problem.",
    o: [
      { l: "ALL valid solutions", s: "list of subsets, permutations, boards, paths", to: "@backtrack" },
      { l: "NUMBER of ways", s: "often 'modulo 10^9 + 7'", to: "arr_dp" },
      { l: "A MIN / MAX value", s: "cost, length, profit, time, steps", to: "opt" },
      { l: "TRUE / FALSE", s: "is it possible? can we reach / finish / split?", to: "feas" },
      { l: "The K-th / Top-K items", s: "kth largest, k closest, k most frequent", to: "@heap_topk" },
      { l: "An index / position / single value", s: "find target, peak, missing, duplicate", to: "find" },
      { l: "The same structure, modified in place", s: "rearranged array, reversed list, rotated matrix", to: "inplace" },
      { l: "A class that supports operations", s: "design / stream problems", to: "design" },
    ],
  },
  opt: {
    q: "What kind of MIN / MAX is it?",
    h: "Ask: is the answer a contiguous range, a path, a feasibility threshold, or a sequence of choices?",
    o: [
      { l: "Longest / shortest CONTIGUOUS subarray or substring", to: "arr_sub" },
      { l: "Fewest steps / moves (every move costs 1)", s: "grid, word ladder, lock", to: "@bfs" },
      { l: "Cheapest path with edge costs", to: "@dijkstra" },
      { l: "Smallest capacity / speed / time that still works", s: "if x works, x + 1 works too", to: "@bs_answer" },
      { l: "Choices at each step; greedy fails on a tiny example", to: "arr_dp" },
      { l: "Picking the locally best option is provably optimal", s: "sort + pick", to: "@greedy" },
      { l: "Intervals: max non-overlapping / min rooms", to: "intv" },
      { l: "Max sum or product of a subarray", to: "@kadane" },
    ],
  },
  feas: {
    q: "What does 'possible' depend on?",
    o: [
      { l: "Reaching a target cell / node / state", to: "@bfs" },
      { l: "Finishing tasks that have dependencies", to: "@topo" },
      { l: "Building a string from dictionary pieces", to: "@dp_wordbreak" },
      { l: "Reaching the end of an array with jumps", to: "@greedy" },
      { l: "Splitting into equal-sum subsets", to: "@dp_knap" },
      { l: "Matching a pattern with '?' / '*' wildcards", to: "@dp_wildcard" },
      { l: "A valid placement / assignment of <= 20 items", s: "Sudoku, N-Queens", to: "@backtrack" },
      { l: "Splitting into two groups with conflicts", to: "@bipartite" },
      { l: "Whether two items end up in the same group", to: "@dsu" },
    ],
  },
  find: {
    q: "What do you know about the data?",
    o: [
      { l: "It's sorted or rotated sorted", to: "@bs_classic" },
      { l: "Values are in the range [1..n]", s: "missing / duplicate in O(1) space", to: "@cyclic" },
      { l: "Everything appears twice except one", to: "@xor" },
      { l: "Unsorted and you need O(N)", s: "hash it", to: "@hashmap" },
      { l: "The answer is a huge number (>= 10^9)", to: "@bs_math" },
      { l: "A peak / local extreme in O(log N)", to: "@bs_classic" },
    ],
  },
  inplace: {
    q: "Which structure is modified?",
    o: [
      { l: "Array: move / partition / remove duplicates", to: "@tp_rw" },
      { l: "Linked list: reverse / reorder / swap pairs", to: "@ll_reverse" },
      { l: "Matrix: rotate / spiral / set zeroes", to: "@simulate" },
      { l: "Tree: invert / flatten / prune", to: "@tree_post" },
    ],
  },
  arr: {
    q: "Array / String: what are you asked to find?",
    h: "Read the last sentence ('Return ...'). That sentence decides the pattern.",
    o: [
      { l: "A pair / triplet / k elements meeting a target", to: "arr_pair" },
      { l: "The best CONTIGUOUS subarray / substring", s: "longest, shortest, max sum, contains all", to: "arr_sub" },
      { l: "COUNT subarrays / substrings with a property", to: "arr_count" },
      { l: "For each element: next/previous greater or smaller", s: "days until warmer, span, histogram", to: "@monostack" },
      { l: "Search a value, or optimise a numeric answer", s: "sorted search, min speed, max capacity", to: "arr_search" },
      { l: "Kth largest / Top-K / K closest / most frequent", to: "@heap_topk" },
      { l: "Generate ALL subsets / permutations / combinations", to: "@backtrack" },
      { l: "Count WAYS / MIN cost / MAX profit with choices", s: "a decision at each index", to: "arr_dp" },
      { l: "Rearrange in place / partition / remove duplicates", to: "@tp_rw" },
      { l: "Values in [1..n]: find missing / duplicate", s: "O(1) extra space", to: "@cyclic" },
      { l: "Frequencies / duplicates / anagrams / grouping", to: "@hashmap" },
      { l: "Answer many range-sum queries", s: "maybe with updates", to: "arr_rq" },
      { l: "Reach the end / minimum jumps / assign greedily", to: "@greedy" },
      { l: "Palindromes inside a string", to: "arr_pal" },
      { l: "Find a pattern / repeated substring in a text", to: "@kmp" },
      { l: "Sort with a custom order", to: "@sorting" },
    ],
  },
  arr_pair: {
    q: "Pair / group meeting a target: what's the setup?",
    o: [
      { l: "Sorted, or order doesn't matter (return values)", to: "@tp_pair" },
      { l: "Must return the ORIGINAL indices", s: "Two Sum", to: "@hash_complement" },
      { l: "Closest sum / minimise a difference", s: "sort first", to: "@tp_pair" },
      { l: "Count pairs i < j with a value condition", s: "nums[i] > 2 * nums[j], smaller after self", to: "@merge_count" },
    ],
  },
  arr_sub: {
    q: "Best contiguous segment: check the values and the window rule",
    h: "Key test: when you extend the window, does validity change in only one direction? With negative numbers sums aren't monotonic, so use prefix sums.",
    o: [
      { l: "Values >= 0 (or characters) and validity is monotonic", s: "longest with <= K distinct, no repeats, sum <= target", to: "@sw_var" },
      { l: "Window size is FIXED (exactly K)", to: "@sw_fixed" },
      { l: "Negatives allowed and you need sum == K / divisible by K", to: "@prefix_hash" },
      { l: "Maximum (or minimum) subarray SUM / PRODUCT", to: "@kadane" },
      { l: "Max / min of every window of size K", to: "@mono_deque" },
      { l: "Shortest subarray with sum >= K and negatives allowed", to: "@prefix_deque" },
      { l: "Must contain ALL characters of another string", to: "@sw_var" },
    ],
  },
  arr_count: {
    q: "Counting subarrays / substrings: which property?",
    o: [
      { l: "EXACTLY K distinct / exactly K odd numbers", to: "@atmost" },
      { l: "Sum equals K (any sign) / divisible by K", to: "@prefix_hash" },
      { l: "Sum over all subarrays of their min / max / range", to: "@mono_contrib" },
      { l: "Product or sum < K with all-positive values", to: "@sw_var" },
      { l: "Number of palindromic substrings", to: "@expand_center" },
    ],
  },
  arr_search: {
    q: "Search / numeric answer: what do you know?",
    h: "If you can write check(x) and 'x works implies x + 1 works', binary search the answer even if the array isn't sorted.",
    o: [
      { l: "Array is sorted / rotated: find target, first/last, min", to: "@bs_classic" },
      { l: "'Minimise the maximum' / min speed, capacity or days", to: "@bs_answer" },
      { l: "Kth smallest in a sorted matrix / pair distances", s: "count how many are <= mid", to: "@bs_answer" },
      { l: "Peak / local minimum in O(log N)", to: "@bs_classic" },
      { l: "Median of two sorted arrays", to: "@bs_partition" },
    ],
  },
  arr_dp: {
    q: "Optimise / count with choices: what is the DP STATE?",
    h: "First try greedy on a tiny example. If a counterexample breaks it, find the state: the smallest set of facts that describes a subproblem.",
    o: [
      { l: "Index i depends on the previous 1-2 answers", s: "rob or skip, climb 1 or 2 steps", to: "@dp_linear" },
      { l: "Pick items to reach a capacity / target sum", s: "each once, or unlimited", to: "@dp_knap" },
      { l: "Longest increasing / chain subsequence", s: "keeps relative order", to: "@dp_lis" },
      { l: "Can the string be segmented / decoded / formed?", to: "@dp_wordbreak" },
      { l: "Buy / sell with cooldown, fee or K transactions", to: "@dp_state" },
      { l: "Merge / burst / cut a range: answer depends on splitting [i..j]", to: "@dp_interval" },
      { l: "N <= 20: assign / visit / choose subsets", s: "state = bitmask", to: "@dp_bitmask" },
      { l: "Count numbers <= N with a digit property", to: "@dp_digit" },
      { l: "Two players play optimally", s: "take from the ends, stone games", to: "@dp_game" },
      { l: "Moves only right / down on a grid", to: "@dp_grid" },
      { l: "Two strings compared", s: "LCS, edit distance", to: "@dp_2d" },
      { l: "Greedy seems to work? Prove it first", to: "@greedy" },
    ],
  },
  arr_rq: {
    q: "Range queries: static or with updates?",
    o: [
      { l: "Array never changes, many range-sum queries", to: "@prefix_sum" },
      { l: "Many range ADD updates, one final read", to: "@diff_array" },
      { l: "Point updates mixed with range queries", to: "@segtree" },
    ],
  },
  arr_pal: {
    q: "Palindrome: substring, subsequence, or check?",
    o: [
      { l: "Longest palindromic substring / count them", to: "@expand_center" },
      { l: "Longest palindromic subsequence / min insertions", to: "@dp_lps" },
      { l: "All ways to partition into palindromes", to: "@backtrack" },
      { l: "Minimum cuts for a palindrome partition", to: "@dp_interval" },
      { l: "Is it a palindrome / after one deletion / rearranged?", to: "@tp_pal" },
    ],
  },
  two: {
    q: "Two strings / sequences: what is asked?",
    h: "Two sequences with N <= ~5000 almost always means dp[i][j] over prefixes.",
    o: [
      { l: "LCS / edit distance / min deletions / distinct subsequences", s: "also interleaving", to: "@dp_2d" },
      { l: "Pattern matching with '?', '*' or '.'", s: "wildcard or regex", to: "@dp_wildcard" },
      { l: "Is s a subsequence of t?", to: "@tp_subseq" },
      { l: "Does t contain an anagram / permutation of s?", to: "@sw_fixed" },
      { l: "Smallest window of s containing all chars of t", to: "@sw_var" },
      { l: "Find all occurrences of a pattern in a text", to: "@kmp" },
      { l: "Longest common SUBSTRING (contiguous)", s: "reset dp to 0 on mismatch", to: "@dp_2d" },
      { l: "Merge / intersect two sorted arrays", to: "@tp_merge" },
    ],
  },
  grid: {
    q: "Grid / matrix: what is asked?",
    h: "Treat each cell as a node with 4 (or 8) neighbours: it's a graph problem, unless moves only go right / down (then DP).",
    o: [
      { l: "Count islands / regions / flood fill", to: "@grid_dfs" },
      { l: "Shortest steps from ONE source, each move costs 1", to: "@bfs" },
      { l: "Time for MANY sources to spread at once", s: "rotting oranges, 01 matrix", to: "@multi_bfs" },
      { l: "Shortest path with extra state", s: "keys, k obstacle removals", to: "@bfs_state" },
      { l: "Cells / moves have weights, or minimise max effort", to: "@dijkstra" },
      { l: "Moves cost either 0 or 1", to: "@bfs01" },
      { l: "Count paths / min path sum moving right & down", s: "largest square", to: "@dp_grid" },
      { l: "Find one word / path by trying directions", to: "@grid_backtrack" },
      { l: "Find MANY words in one board", to: "@trie_backtrack" },
      { l: "Rows & columns sorted: search / kth", to: "@staircase" },
      { l: "Regions NOT connected to the border", s: "surrounded, enclaves, ocean flow", to: "@border_dfs" },
      { l: "Rotate / spiral / set zeroes / game of life", to: "@simulate" },
    ],
  },
  ll: {
    q: "Linked list: what is asked?",
    o: [
      { l: "Detect a cycle / middle node / kth from end", to: "@fastslow" },
      { l: "Reverse all / a sub-list / k-group / reorder", s: "also palindrome list", to: "@ll_reverse" },
      { l: "Merge two lists / add numbers / partition", to: "@ll_merge" },
      { l: "Merge K sorted lists", to: "@heap_kway" },
      { l: "Sort a linked list", to: "@ll_mergesort" },
      { l: "Deep copy with random pointers", to: "@ll_copy" },
      { l: "Intersection point of two lists", to: "@ll_intersection" },
      { l: "Design an LRU / LFU cache", to: "@lru" },
    ],
  },
  tree: {
    q: "Tree: how does the information flow?",
    h: "Children -> parent = post-order. Root -> leaves = pre-order with parameters. Per level = BFS.",
    o: [
      { l: "Level by level", s: "right view, zigzag, averages, min depth", to: "@tree_bfs" },
      { l: "Combine answers from both children", s: "height, diameter, balanced, max path sum", to: "@tree_post" },
      { l: "Carry info from the root downward", s: "path sum, good nodes, root-to-leaf", to: "@tree_pre" },
      { l: "BST: validate / kth smallest / sorted order", to: "@tree_inorder" },
      { l: "Lowest common ancestor", to: "@tree_lca" },
      { l: "Build from traversals / serialize & deserialize", to: "@tree_build" },
      { l: "Count downward paths with sum K (any start)", to: "@tree_prefix" },
      { l: "Choose nodes with constraints", s: "rob houses, cameras", to: "@tree_dp" },
      { l: "Vertical order / top view / columns", to: "@tree_vertical" },
      { l: "Distance K from a node / burn the tree", s: "need to move UP too", to: "@tree_graph" },
    ],
  },
  graph: {
    q: "Graph: what is asked?",
    h: "Build an adjacency list first. Then decide: ordering, groups, shortest path (unweighted / weighted / negative) or connecting everything.",
    o: [
      { l: "Order tasks with prerequisites / detect a directed cycle", to: "@topo" },
      { l: "Connected components / merge groups / redundant edge", to: "@dsu" },
      { l: "Shortest path, all edges equal", to: "@bfs" },
      { l: "Shortest path, non-negative weights", to: "@dijkstra" },
      { l: "Shortest path, negative weights OR at most K stops", to: "@bellman" },
      { l: "Edge weights are only 0 or 1", to: "@bfs01" },
      { l: "All-pairs shortest distances, N <= 400", to: "@floyd" },
      { l: "Connect all nodes at minimum total cost", to: "@mst" },
      { l: "Split nodes into 2 groups / 2-coloring", to: "@bipartite" },
      { l: "Transform a start state into a target", s: "word ladder, lock, sliding puzzle", to: "@bfs_state" },
      { l: "Shortest path visiting ALL nodes, N <= 12", to: "@bfs_mask" },
      { l: "Critical connections / bridges", to: "@tarjan" },
      { l: "Use every edge exactly once", s: "itinerary", to: "@euler" },
      { l: "Clone / traverse every node", to: "@graph_dfs" },
    ],
  },
  intv: {
    q: "Intervals: what is asked?",
    h: "Almost every interval problem starts with sorting: by START to merge, by END to keep the most.",
    o: [
      { l: "Merge overlapping / insert a new interval", to: "@intv_merge" },
      { l: "Max non-overlapping / min removals / min arrows", to: "@intv_end" },
      { l: "Min rooms / max concurrent / capacity check", to: "@sweep" },
      { l: "Intersection of two sorted interval lists", to: "@tp_merge" },
      { l: "Bookings arrive one by one (online)", to: "@treemap" },
      { l: "Many range updates over coordinates, then read", to: "@diff_array" },
    ],
  },
  design: {
    q: "Design a data structure: which operation must be fast?",
    h: "Write every required operation with its target complexity, then combine structures so each operation hits it.",
    o: [
      { l: "Running median / balance two halves", to: "@two_heaps" },
      { l: "Kth largest in a stream / live top-K", to: "@heap_topk" },
      { l: "O(1) insert / delete / getRandom", to: "@hash_array" },
      { l: "LRU / LFU cache", to: "@lru" },
      { l: "Prefix search / autocomplete / word dictionary", to: "@trie" },
      { l: "Range sum / min with updates", to: "@segtree" },
      { l: "Min / max stack, queue from stacks", to: "@aux_stack" },
      { l: "Latest value at a timestamp / snapshots", to: "@bs_time" },
      { l: "Hit counter / rate limiter / moving average", to: "@queue_window" },
      { l: "Merge groups and ask 'connected?'", to: "@dsu" },
      { l: "Online interval bookings", to: "@treemap" },
    ],
  },
  math: {
    q: "Number / math / bits: what is asked?",
    h: "If N >= 10^9 you cannot loop up to N: think binary search, a formula, or bit tricks.",
    o: [
      { l: "Every number appears twice / thrice except one", s: "or find the missing number", to: "@xor" },
      { l: "Count set bits / power of two / bitwise tricks", to: "@bits" },
      { l: "N up to 10^9-10^18: sqrt, nth value, guess", to: "@bs_math" },
      { l: "Primes / GCD / LCM / divisors", to: "@number_theory" },
      { l: "Huge power, or answer modulo 10^9 + 7 / nCr", to: "@modpow" },
      { l: "Reverse digits / palindrome number / overflow", to: "@digits" },
      { l: "Count numbers <= N with a digit property", to: "@dp_digit" },
      { l: "Try every subset of a small set (N <= 20)", to: "@bitmask_enum" },
    ],
  },
};

/* ---------------------------------------------------------------------
   AUTO-DETECT RULES  [regex, {leaf: weight}, reason, optionalContextGate]
   --------------------------------------------------------------------- */
const TREE_CTX = /\btree\b|treenode|\broot\b/;
const LIST_CTX = /linked list|listnode|\bhead\b/;

const RULES = [
  [/two sum|indices of the two numbers|return (the )?indices/, { hash_complement: 4 }, "Must return original indices -> HashMap complement (sorting would lose them)"],
  [/sorted in (non-decreasing|non-increasing|ascending|descending|increasing) order|sorted array|is sorted/, { tp_pair: 2, bs_classic: 2, tp_merge: 1 }, "Input is sorted -> Two Pointers / Binary Search"],
  [/triplets?|three (integers|numbers|elements)|3sum|quadruplets?|four (integers|numbers)|4sum|closest to (the )?target/, { tp_pair: 4 }, "Triplet / quadruplet sums -> Sort + Two Pointers"],
  [/reverse pairs|smaller numbers after self|count of range sum|inversions?/, { merge_count: 5 }, "Ordered pair counting -> Merge-sort counting / BIT"],
  [/pairs? .{0,40}(i < j|i<j)/, { merge_count: 2, hash_complement: 1 }, "Counting pairs with i < j"],
  [/subarray|substring|contiguous/, { sw_var: 1, prefix_hash: 1, kadane: 1, sw_fixed: 1 }, "Contiguous subarray / substring"],
  [/longest (sub(string|array)|contiguous)|maximum length of (a )?(sub)?(array|string)|max(imum)? consecutive/, { sw_var: 3 }, "Longest contiguous segment -> Variable sliding window"],
  [/without repeating|at most (k|two|2) distinct|replace at most|flip at most|change at most|no more than k|at most k (zeros|0)/, { sw_var: 3 }, "'At most K' rule on a window -> Variable sliding window"],
  [/minimum window|smallest (sub)?(string|window)|shortest substring|contains all (the )?characters|minimum size subarray/, { sw_var: 4 }, "Shortest window that satisfies a rule -> Variable sliding window"],
  [/(of )?(size|length) k\b|window of size|k consecutive|every k\b/, { sw_fixed: 3, mono_deque: 1 }, "Fixed window size K"],
  [/sliding window maximum|maximum (of|in) each (sliding )?window|absolute diff(erence)? .{0,30}(less than|<=)/, { mono_deque: 4 }, "Max / min per window -> Monotonic deque"],
  [/sum (equals|equal to|is) (to )?k|sums? divisible by|divisible by k|equal number of (0s|zeros|ones|0 and 1)|sum to k|sum of k/, { prefix_hash: 4 }, "Subarray sum == K / divisible by K -> Prefix Sum + HashMap"],
  [/negative/, { prefix_hash: 1, kadane: 1, bellman: 1, prefix_deque: 1 }, "Negatives present (breaks sliding window and Dijkstra)"],
  [/sum (of )?at least k|sum is at least k/, { prefix_deque: 3, sw_var: 1 }, "Sum >= K target"],
  [/maximum subarray|largest sum|maximum sum (of a |subarray)|maximum product subarray|circular subarray/, { kadane: 5 }, "Max subarray sum / product -> Kadane"],
  [/exactly k (distinct|different|odd)|exactly k\b/, { atmost: 4 }, "'Exactly K' count -> atMost(K) - atMost(K - 1)"],
  [/number of (nice |continuous |contiguous )?(sub)?(arrays|strings)|count (the number of )?(sub)?(arrays|strings)|how many (sub)?(arrays|strings)/, { atmost: 1, prefix_hash: 1, mono_contrib: 1 }, "Counting subarrays"],
  [/sum of (all )?(subarray )?(minimums|maximums|ranges)|min-product/, { mono_contrib: 6 }, "Sum over subarrays of min / max -> Monotonic stack contribution"],
  [/next greater|next smaller|previous (greater|smaller)|warmer|stock span|daily temperatures|largest rectangle|histogram|remove k digits|smallest subsequence of distinct|132 pattern|trapping rain|car fleet|visible people/, { monostack: 5 }, "Next greater / smaller element -> Monotonic stack"],
  [/rotated|search insert|first and last position|peak element|mountain array|find minimum in|first bad version/, { bs_classic: 5 }, "Sorted / rotated search -> Binary search"],
  [/minimi[sz]e the (maximum|largest)|maximi[sz]e the (minimum|smallest)|minimum (integer|possible|speed|capacity|time|number of days|days|eating speed)|within (h|d|\d+) (hours|days)|koko|ship .{0,30}days|split array|magnetic force|smallest divisor/, { bs_answer: 4 }, "Optimise a numeric answer with monotonic feasibility -> Binary search on answer"],
  [/(minimum|smallest|maximum|largest) .{0,40} such that/, { bs_answer: 2 }, "'Min / Max X such that a condition holds' -> Binary search on answer"],
  [/k-?th (smallest|largest)|top k|k most frequent|k closest|k (largest|smallest|strongest|weakest)|k pairs with (the )?smallest/, { heap_topk: 4, bs_answer: 1 }, "Kth / Top-K -> Heap (or binary search on value)"],
  [/median/, { two_heaps: 3 }, "Median -> Two heaps (stream) or partition search"],
  [/median of (the )?two sorted/, { bs_partition: 7 }, "Median of two sorted arrays -> Binary search on partition"],
  [/merge k sorted|k sorted (lists|arrays)|smallest range covering|kth smallest .{0,30}sorted matrix/, { heap_kway: 5 }, "Merge K sorted sources -> K-way heap merge"],
  [/all (possible |the )?(subsets|permutations|combinations|partitions|solutions|valid|unique)|return all|generate all|list all|power set|every possible/, { backtrack: 4 }, "Return ALL configurations -> Backtracking"],
  [/n-?queens|sudoku solver|letter combinations|generate parenthes|combination sum|restore ip|palindrome partitioning(?! ii)|word search(?! ii)/, { backtrack: 4 }, "Classic backtracking family"],
  [/number of (distinct )?ways|how many (distinct )?ways|count (the )?(number of )?(distinct )?ways|number of (possible|distinct) (paths|combinations)/, { dp_linear: 2, dp_knap: 1, dp_grid: 1 }, "Count ways -> DP"],
  [/modulo|10\^?9 ?\+ ?7|1e9 ?\+ ?7|109 \+ 7/, { dp_linear: 1, modpow: 1, dp_knap: 1 }, "Answer modulo 1e9 + 7 -> Counting DP / combinatorics"],
  [/minimum (number of )?(coins|cost|operations|deletions|insertions)|fewest|maximum (profit|amount|score|points|money)/, { dp_linear: 1, dp_knap: 1 }, "Optimise a cost / score -> DP"],
  [/\bcoins?\b|knapsack|equal (sum )?subsets?|partition .{0,30}(equal|two subsets)|subset sum|target sum|ones and zeroes|last stone weight ii/, { dp_knap: 4 }, "Choose items to reach a target -> Knapsack DP"],
  [/increasing subsequence|longest (increasing|chain|string chain)|russian doll|envelopes|longest arithmetic|largest divisible subset/, { dp_lis: 5 }, "Increasing subsequence / chain -> LIS"],
  [/word break|segment(ed|ation)?\b|decode ways|decod(e|ing)\b|can be (formed|constructed|built)|concatenated words/, { dp_wordbreak: 4 }, "Segment a string into valid pieces -> Prefix DP"],
  [/buy and sell|best time to buy|cooldown|transaction fee|at most (k|two) transactions/, { dp_state: 5 }, "Stock with states -> State-machine DP"],
  [/burst|balloons|matrix chain|merge stones|cut (the |a )?stick|triangulation|palindrome partitioning ii|minimum cuts|strange printer|remove boxes/, { dp_interval: 5 }, "Split / merge a range -> Interval DP"],
  [/optimally|both players|alice and bob|player 1|first player|predict the winner|stone game|\bnim\b/, { dp_game: 5 }, "Two-player optimal play -> Minimax DP"],
  [/digits? .{0,30}(less than or equal to|at most|<=|smaller than|not exceed) n|count .{0,30}integers .{0,30}digits?|number of digit/, { dp_digit: 4 }, "Count numbers <= N by digit property -> Digit DP"],
  [/longest common subsequence|edit distance|word1 (to|into) word2|convert word1|minimum (number of )?operations .{0,30}(convert|transform)|distinct subsequences|interleav|supersequence|delete operation for two strings|uncrossed lines|minimum ascii delete/, { dp_2d: 5 }, "Two sequences compared -> 2D DP (i, j)"],
  [/text1|text2|word1|word2|two strings|strings? s and t|string s and (a )?(string|pattern)|input string .{0,10}and a pattern/, { dp_2d: 2, dp_wildcard: 1, tp_subseq: 1 }, "Two strings as input"],
  [/wildcard|regular expression|'\*'|"\*"|'\?'|'\.' matches|matches any (single )?(character|sequence)|pattern matching/, { dp_wildcard: 5 }, "Wildcard / regex '*' branching -> 2D DP"],
  [/is subsequence|is a subsequence of|matching subsequences|by deleting some/, { tp_subseq: 4 }, "Subsequence check -> Two pointers"],
  [/longest common substring|maximum length of repeated subarray/, { dp_2d: 4 }, "Common substring -> 2D DP (reset on mismatch)"],
  [/find all anagrams|permutation in string|permutation of s1|contains a permutation/, { sw_fixed: 5 }, "Anagram inside a string -> Fixed sliding window"],
  [/group anagrams|valid anagram|frequency|most frequent|majority|appears more than|first unique|first non-repeating|isomorphic|word pattern|ransom/, { hashmap: 3 }, "Frequencies / grouping -> HashMap"],
  [/contains duplicate|longest consecutive|happy number/, { hashmap: 3 }, "Membership checks -> HashSet"],
  [/\[1, ?n\]|range \[1|from 1 to n|1 to n\b|\[0, ?n\]|range \[0|missing (number|positive)|find all duplicates|find the duplicate|disappeared/, { cyclic: 4, xor: 1, fastslow: 1 }, "Values in [1..n] -> array as a hash set (cyclic sort / marking)"],
  [/constant extra space|o\(1\) (extra )?(memory|space)|in-place|in place|without (using )?extra/, { tp_rw: 2, cyclic: 1, fastslow: 1, ll_reverse: 1 }, "O(1) extra space required"],
  [/move zeroes|remove duplicates|remove element|sort colors|dutch|partition (the )?array|segregate|squares of a sorted/, { tp_rw: 4 }, "In-place rearrangement -> Read / Write pointers"],
  [/range sum|sum of (the )?elements between|sumrange|sum of elements in range/, { prefix_sum: 3, segtree: 1 }, "Range-sum queries -> Prefix sum"],
  [/update\(|updates? the value|modify .{0,20}index|point update|mutable/, { segtree: 4 }, "Updates mixed with queries -> Segment tree / BIT"],
  [/range addition|add .{0,20} to (all|each|every) .{0,30}(between|from|range)|increment .{0,20}range|bookings|car pooling|shift(ing)? letters/, { diff_array: 4 }, "Many range updates -> Difference array"],
  [/jump game|can (you )?reach the last|minimum number of jumps|gas station|assign cookies|\bcandy\b|boats to save|lemonade|maximum units|task scheduler|queue reconstruction|greedy/, { greedy: 4 }, "Classic greedy family"],
  [/palindromic substring|longest palindrom(e|ic) substring|shortest palindrome/, { expand_center: 5 }, "Palindromic substrings -> Expand around center"],
  [/palindromic subsequence|insertion steps .{0,30}palindrome|make .{0,20}palindrome|minimum insertions/, { dp_lps: 5 }, "Palindromic subsequence -> LPS DP"],
  [/valid palindrome|palindrome after deleting|delete at most one|palindrome permutation|can form a palindrome/, { tp_pal: 5 }, "Palindrome check -> Two pointers"],
  [/first occurrence|strstr|needle|haystack|repeated substring|repeated dna|longest duplicate substring/, { kmp: 5 }, "Substring search -> KMP / Rolling hash"],
  [/largest number|custom (order|sort)|relative sort/, { sorting: 4 }, "Custom ordering -> Sort with comparator"],
  [/\bgrid\b|\bmatrix\b|\bboard\b|m x n|m \* n|\b2d\b|\bcells?\b/, { grid_dfs: 1, bfs: 1, dp_grid: 1 }, "2D grid input"],
  [/islands?\b|connected (cells|regions?|components?)|flood fill|provinces|number of .{0,10}(regions|groups|areas)|max area/, { grid_dfs: 4, dsu: 1 }, "Connected regions -> DFS / BFS flood fill"],
  [/rotting|rotten|01 matrix|walls and gates|distance (to|of) the nearest|nearest (0|exit|gate|land|water)|as far from land/, { multi_bfs: 6 }, "Many sources spreading -> Multi-source BFS"],
  [/every minute|each minute|simultaneously|at the same time|spread(s|ing)?\b/, { multi_bfs: 3 }, "Simultaneous spreading -> Multi-source BFS"],
  [/shortest (path|transformation|clear path)|minimum (number of )?(steps|moves|minutes)|fewest (steps|moves)|nearest exit/, { bfs: 3, dijkstra: 1 }, "Shortest path -> BFS (unit cost) / Dijkstra (weighted)"],
  [/eliminat|obstacles? .{0,20}(remove|eliminat)|keys? .{0,30}locks?|at most k obstacles/, { bfs_state: 5 }, "Extra state in the path (k removals, keys) -> BFS over states"],
  [/weight(ed)?\b|cost of (the )?edge|travel time|times\[i\]|effort|probability|cheapest|\bdelay\b|\bsignal\b/, { dijkstra: 3 }, "Weighted edges -> Dijkstra"],
  [/at most k stops|k stops|negative (weight|edge|cycle)|with at most k edges/, { bellman: 6 }, "Stop limit / negative weights -> Bellman-Ford"],
  [/all pairs|every pair of (cities|nodes)|threshold distance|evaluate division/, { floyd: 4 }, "All-pairs distances -> Floyd-Warshall"],
  [/right (or|and) down|down (or|and) right|only move (either )?(down|right)|unique paths|minimum path sum|maximal square|dungeon|cherry pickup|falling path/, { dp_grid: 5 }, "Only right / down moves -> Grid DP"],
  [/word search ii|list of words .{0,40}board|board .{0,50}(list of )?words|find all words|return all words .{0,20}board/, { trie_backtrack: 7 }, "Many words in a board -> Trie + backtracking"],
  [/sorted in ascending (order )?from left to right|integers in each row are sorted|each (row|column) is sorted|rows and columns are sorted|search a 2d matrix/, { staircase: 5 }, "Sorted matrix -> Staircase / flattened binary search"],
  [/\bborder\b|boundary|edge of the (grid|board|matrix)|surrounded|enclaves?|pacific|atlantic|closed islands?/, { border_dfs: 5 }, "Border-connected regions -> Reverse DFS from the boundary"],
  [/rotate (the )?(image|matrix)|spiral|set (matrix )?zeroes|game of life|diagonal traverse|transpose|tic-tac-toe|valid sudoku/, { simulate: 4 }, "Matrix manipulation -> Simulation / index math"],
  [/linked list|listnode/, { fastslow: 1, ll_reverse: 1, ll_merge: 1 }, "Linked list input"],
  [/\bcycle\b/, { fastslow: 2, topo: 1, dsu: 1 }, "Cycle detection"],
  [/middle (node|of the linked)|n-?th node from the end|k-?th node from (the )?end|remove nth/, { fastslow: 4 }, "Middle / kth-from-end -> Fast & slow pointers", LIST_CTX],
  [/reverse (the )?(linked list|nodes|sub-?list|list|between)|k-group|reorder (the )?list|palindrome linked list|swap nodes in pairs|rotate list/, { ll_reverse: 5 }, "Pointer rewiring -> In-place reversal", LIST_CTX],
  [/merge two sorted|add two numbers|partition list|remove (all )?(linked list )?(elements|nodes)|odd even linked|delete (the )?node/, { ll_merge: 4 }, "Building a new list -> Dummy node", LIST_CTX],
  [/sort (a |the )?(linked )?list/, { ll_mergesort: 5 }, "Sort a linked list -> Merge sort", LIST_CTX],
  [/random pointer|deep copy|\bclone\b/, { ll_copy: 3, graph_dfs: 2 }, "Copy with references -> HashMap old -> new"],
  [/intersection of two linked|intersect(s|ion)? .{0,20}(node|lists)/, { ll_intersection: 5 }, "List intersection -> Head-switch two pointers", LIST_CTX],
  [/binary tree|treenode|root of (a|the) (binary )?tree/, { tree_post: 1, tree_bfs: 1, tree_pre: 1 }, "Tree input"],
  [/level order|each level|zigzag|right side view|left side view|minimum depth|average of levels|largest value in each|populating next|level by level/, { tree_bfs: 5 }, "Per-level information -> BFS", TREE_CTX],
  [/diameter|\bheight\b|balanced|maximum path sum|max(imum)? depth|\bsubtree\b|\btilt\b|longest univalue/, { tree_post: 4 }, "Combine children -> Post-order DFS", TREE_CTX],
  [/root-to-leaf|root to leaf|path sum(?! iii)|good nodes|sum root to leaf|pseudo-palindromic|binary tree paths/, { tree_pre: 4 }, "Root-to-leaf state -> Pre-order DFS", TREE_CTX],
  [/binary search tree|\bbst\b/, { tree_inorder: 4 }, "BST -> in-order traversal is sorted"],
  [/lowest common ancestor|\blca\b/, { tree_lca: 6 }, "LCA -> recursive split point"],
  [/construct .{0,40}(preorder|inorder|postorder)|serialize|deserialize|build .{0,20}tree from/, { tree_build: 6 }, "Build / serialize a tree"],
  [/path sum iii|paths? .{0,40}sum .{0,40}(does not need to start|any node|downwards)/, { tree_prefix: 6 }, "Any downward path sum -> Prefix sum on tree", TREE_CTX],
  [/house robber iii|cameras?\b|rob .{0,20}tree|maximum sum bst|distribute coins/, { tree_dp: 5 }, "Choose nodes with constraints -> Tree DP", TREE_CTX],
  [/vertical (order|traversal)|top view|bottom view|column (order|index)|width of/, { tree_vertical: 4 }, "Column grouping -> BFS with column index", TREE_CTX],
  [/distance k\b|distance (equal to )?k from|\bburn|infect(ed|ion)?\b|amount of time .{0,30}(infect|tree)/, { tree_graph: 6 }, "Moving up and down -> Tree to graph + BFS", TREE_CTX],
  [/prerequisites?|course schedule|dependenc(y|ies)|order of (tasks|courses|compilation)|alien dictionary|build order|topological|parallel courses|recipes/, { topo: 6 }, "Dependencies -> Topological sort"],
  [/redundant connection|accounts merge|connected components|number of provinces|\bunion\b|equations possible|friend circles|similar string groups|satisfiability|earliest moment .{0,20}friends/, { dsu: 5 }, "Merging groups -> Union-Find"],
  [/minimum (cost|spanning)|connect all (points|cities|houses|nodes)|min cost to connect|optimize water/, { mst: 6 }, "Connect everything cheaply -> MST"],
  [/bipartite|two groups|bipartition|two colors|no two adjacent .{0,20}same/, { bipartite: 6 }, "Two-group split -> Bipartite coloring"],
  [/word ladder|open the lock|sliding puzzle|genetic mutation|minimum (number of )?moves to (solve|reach)|transformation sequence/, { bfs_state: 5, bfs: 2 }, "State transformation -> BFS over states"],
  [/visit(s|ing)? (all|every) node|shortest path visiting all/, { bfs_mask: 6 }, "Visit all nodes (small N) -> BFS + bitmask"],
  [/critical connections?|\bbridges?\b|articulation/, { tarjan: 6 }, "Critical edges -> Tarjan low-link"],
  [/itinerary|airline tickets|every (edge|ticket) exactly once|eulerian/, { euler: 6 }, "Use every edge once -> Hierholzer"],
  [/clone graph|copy (the )?graph|keys and rooms|all paths from source/, { graph_dfs: 5 }, "Traverse / copy a graph -> DFS with a visited map"],
  [/intervals?\b|meetings?\b|\[start(i)?, ?end(i)?\]|start(i)? and end(i)?/, { intv_merge: 1, intv_end: 1, sweep: 1 }, "Interval input"],
  [/merge (all )?(the )?overlapping|insert(s)? (a )?new interval|merge intervals|partition labels/, { intv_merge: 5 }, "Merge overlaps -> Sort by start"],
  [/non-?overlapping|minimum number of (arrows|intervals to remove)|maximum number of (events|meetings)|remove .{0,20}overlap/, { intv_end: 5 }, "Keep the most non-overlapping -> Sort by end"],
  [/meeting rooms|minimum number of (rooms|platforms|conference rooms|meeting rooms)|maximum (number of )?(overlap|concurrent|simultaneous)|car pooling|employee free time|capacity .{0,30}trips/, { sweep: 6 }, "Maximum overlap -> Sweep line / heap of end times"],
  [/interval list intersections|intersection of two .{0,20}interval/, { tp_merge: 6 }, "Two interval lists -> Two-pointer intersection"],
  [/my calendar|book\(|double booking|disjoint intervals/, { treemap: 6 }, "Online intervals -> TreeMap"],
  [/data stream|addnum|\bstream\b/, { two_heaps: 1, heap_topk: 1, queue_window: 1 }, "Streaming input"],
  [/getrandom|get random|random(ly)? .{0,20}(o\(1\)|constant)/, { hash_array: 6 }, "O(1) random access + delete -> HashMap + array"],
  [/\blru\b|\blfu\b|least recently used|least frequently used|\bcache\b/, { lru: 6 }, "Cache eviction -> HashMap + doubly linked list"],
  [/\bprefix\b(?! sum)|startswith|starts with|autocomplete|\btrie\b|search suggestions|word dictionary|add and search|replace words/, { trie: 4 }, "Prefix queries -> Trie"],
  [/min stack|getmin|max stack|queue using stacks|stack using queues|retrieving the minimum/, { aux_stack: 6 }, "Track min / max in a stack -> Auxiliary stack"],
  [/time ?based|timestamp|snapshot/, { bs_time: 4 }, "Latest value <= timestamp -> Binary search per key"],
  [/hit counter|rate limiter|moving average|(past|last) \d+ (seconds|minutes)|recent calls|recentcounter/, { queue_window: 6 }, "Recent-window counting -> Queue"],
  [/appears twice|appears exactly twice|appears three times|appears once|single number|every element appears/, { xor: 6 }, "Pairs cancel out -> XOR"],
  [/set bits|number of 1 bits|hamming|power of (two|four|2|4)|bitwise|\bxor\b|binary representation|reverse bits|counting bits/, { bits: 4 }, "Bit operations"],
  [/sqrt|square root|nth (digit|magical|ugly)|guess (the )?number|perfect square|arranging coins/, { bs_math: 5 }, "Huge value search -> Binary search / math"],
  [/\bprimes?\b|\bgcd\b|\blcm\b|greatest common divisor|divisors?\b|\bfactors?\b|ugly number/, { number_theory: 4 }, "Number theory"],
  [/pow\(|power of x|x raised|super pow|exponent|binomial|n ?choose ?k|\bncr\b/, { modpow: 5 }, "Fast exponentiation / combinatorics"],
  [/reverse (an )?integer|palindrome number|digits of|sum of (the )?digits|add digits|overflow|32-bit signed/, { digits: 4 }, "Digit manipulation"],
];

/* ---------------------------------------------------------------------
   CONSTRAINT -> COMPLEXITY BUDGET
   --------------------------------------------------------------------- */
const SUPERSCRIPTS = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9" };

function toNum(raw) {
  const s = raw.replace(/\s+/g, "");
  let m;
  if ((m = s.match(/^2\^(\d+)-1$/))) return 2 ** +m[1];
  if ((m = s.match(/^(\d+)\*10\^?(\d+)$/))) return +m[1] * 10 ** +m[2];
  if ((m = s.match(/^(\d+)\^(\d+)$/))) return (+m[1]) ** +m[2];
  if ((m = s.match(/^(\d+)e(\d+)$/))) return +m[1] * 10 ** +m[2];
  if (/^10[3-9]$/.test(s) || s === "1018") return 10 ** +s.slice(2); // LeetCode copy loses superscripts: "105" = 10^5
  if (/^\d+$/.test(s)) return +s;
  return null;
}

export function parseBudget(text) {
  const t = text
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (sup) => "^" + [...sup].map((c) => SUPERSCRIPTS[c]).join(""))
    .replace(/≤/g, "<=")
    .toLowerCase();
  const lines = t.split(/\n|(?=\s-?\d+\s*(?:<=|<)\s*[a-z])/);
  const sizeRe = /length|\bn\b|\bm\b|size|number of|nodes|edges|points|words|queries|rows|cols|columns|numcourses|piles|intervals/;
  let N = null;
  for (const line of lines) {
    const isValueLine = /\[i\](?!\.length)|\[i\]\[j\]|\bval\b|value/.test(line) && !/\.length/.test(line);
    if (isValueLine || !sizeRe.test(line)) continue;
    const re = /(?:<=|<)\s*(2\s*\^\s*\d+\s*-\s*1|\d+\s*\*\s*10\s*\^?\s*\d+|\d+\s*\^\s*\d+|\d+e\d+|\d+)/g;
    let m;
    while ((m = re.exec(line))) {
      const v = toNum(m[1]);
      if (v !== null && (N === null || v > N)) N = v;
    }
  }
  if (N === null) return { N: null, cx: "No size bound found", tier: "none" };
  if (N <= 12) return { N, cx: "O(N!) or O(2^N * N)", tier: "tiny" };
  if (N <= 25) return { N, cx: "O(2^N * N)", tier: "tiny" };
  if (N <= 100) return { N, cx: "O(N^3) - O(N^4)", tier: "small" };
  if (N <= 500) return { N, cx: "O(N^3)", tier: "small" };
  if (N <= 5000) return { N, cx: "O(N^2)", tier: "medium" };
  if (N <= 10 ** 7) return { N, cx: "O(N log N) or O(N)", tier: "large" };
  return { N, cx: "O(log N), O(sqrt N) or O(1)", tier: "huge" };
}

const fmtN = (n) => (n >= 1e6 ? `10^${Math.round(Math.log10(n))}` : n.toLocaleString("en-US"));

export function analyzeProblem(text) {
  const t = text
    .toLowerCase()
    .replace(/≤/g, "<=")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"');
  const scores = {};
  const reasons = {};
  const add = (k, w, why) => {
    scores[k] = (scores[k] || 0) + w;
    (reasons[k] = reasons[k] || []).push(why);
  };

  for (const [re, adds, why, gate] of RULES) {
    if (gate && !gate.test(t)) continue;
    if (re.test(t)) for (const [k, w] of Object.entries(adds)) add(k, w, why);
  }

  const budget = parseBudget(text);
  const has = (k) => (scores[k] || 0) > 0;
  const boost = (keys, w, why, always = false) =>
    keys.forEach((k) => {
      if (always || has(k)) add(k, w, why);
    });

  if (budget.N !== null) {
    const note = `N ≈ ${fmtN(budget.N)} -> ${budget.cx} budget`;
    if (budget.tier === "tiny") {
      boost(["backtrack", "dp_bitmask", "bitmask_enum", "bfs_mask"], 2, `${note} fits exhaustive / bitmask search`);
      boost(["backtrack", "dp_bitmask"], 1, `${note} allows exponential time`, true);
    }
    if (budget.tier === "small") boost(["dp_interval", "floyd", "dp_2d", "dp_wildcard"], 2, `${note} fits cubic / quadratic DP`);
    if (budget.tier === "medium") boost(["dp_2d", "dp_wildcard", "dp_lis", "dp_lps", "dp_interval", "dp_game"], 2, `${note} fits O(N^2) DP`);
    if (budget.tier === "large" || budget.tier === "huge") {
      boost(["tp_pair", "sw_var", "sw_fixed", "prefix_hash", "monostack", "heap_topk", "bs_answer", "bs_classic", "greedy", "hashmap", "dsu", "dijkstra", "topo", "kadane", "intv_merge", "intv_end", "sweep"], 1, `${note}: needs a linear / log-linear pattern`);
      ["backtrack", "dp_bitmask", "bitmask_enum", "bfs_mask", "floyd"].forEach((k) => {
        if (scores[k]) scores[k] -= 3;
      });
      if (budget.tier === "large") ["dp_interval"].forEach((k) => { if (scores[k]) scores[k] -= 2; });
    }
    if (budget.tier === "huge") boost(["bs_math", "bs_answer", "number_theory", "digits", "modpow"], 2, `${note}: you cannot iterate up to N`);
  }

  const ranked = Object.entries(scores)
    .filter(([, s]) => s > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([k, s]) => ({ key: k, score: s, reasons: [...new Set(reasons[k])] }));

  return { ranked, budget };
}

/* ---------------------------------------------------------------------
   Helpers: path finding through the tree
   --------------------------------------------------------------------- */
function findPathToLeaf(leafKey) {
  const visited = new Set();
  function dfs(nodeKey, path, labels) {
    if (visited.has(nodeKey)) return null;
    visited.add(nodeKey);
    const node = TREE[nodeKey];
    for (const o of node.o) {
      if (o.to === `@${leafKey}`) return { path: [...path, nodeKey], labels: [...labels, o.l] };
    }
    for (const o of node.o) {
      if (o.to[0] !== "@" && !o.alt) {
        const r = dfs(o.to, [...path, nodeKey], [...labels, o.l]);
        if (r) return r;
      }
    }
    return null;
  }
  return dfs("root", [], []) || { path: ["root"], labels: ["Auto-detected"] };
}

const SAMPLES = {
  wildcard: "Given an input string (s) and a pattern (p), implement wildcard pattern matching with support for '?' and '*' where:\n'?' Matches any single character.\n'*' Matches any sequence of characters (including the empty sequence).\nThe matching should cover the entire input string (not partial).\nConstraints:\n0 <= s.length, p.length <= 2000",
  koko: "Koko loves to eat bananas. There are n piles of bananas, the ith pile has piles[i] bananas. The guards have gone and will come back in h hours. Koko can decide her bananas-per-hour eating speed of k. Return the minimum integer k such that she can eat all the bananas within h hours.\nConstraints:\n1 <= piles.length <= 10^4\npiles.length <= h <= 10^9\n1 <= piles[i] <= 10^9",
  course: "There are a total of numCourses courses you have to take, labeled from 0 to numCourses - 1. You are given an array prerequisites where prerequisites[i] = [ai, bi] indicates that you must take course bi first if you want to take course ai. Return true if you can finish all courses.\nConstraints:\n1 <= numCourses <= 2000\n0 <= prerequisites.length <= 5000",
  oranges: "You are given an m x n grid where each cell can have one of three values: 0 representing an empty cell, 1 representing a fresh orange, or 2 representing a rotten orange. Every minute, any fresh orange that is 4-directionally adjacent to a rotten orange becomes rotten. Return the minimum number of minutes that must elapse until no cell has a fresh orange.\nConstraints:\n1 <= m, n <= 10",
  subsum: "Given an array of integers nums and an integer k, return the total number of subarrays whose sum equals to k.\nConstraints:\n1 <= nums.length <= 2 * 10^4\n-1000 <= nums[i] <= 1000",
};

/* ---------------------------------------------------------------------
   Interactive concept (Sim mode)
   --------------------------------------------------------------------- */
export function createGodModeDsaConcept(ctx, onJumpPattern) {
  let state = { path: ["root"], labels: [], leaf: null };
  let lastBudget = null;

  const short = (s) => (s.length > 34 ? s.slice(0, 32) + "..." : s);

  function goTo(leafKey) {
    const found = findPathToLeaf(leafKey);
    state = { path: found.path, labels: found.labels, leaf: leafKey };
    renderStage();
  }

  function questionHtml(node) {
    const opts = node.o
      .map(
        (o, i) => `
        <button class="gm-opt ${o.to[0] === "@" ? "leaf" : ""} ${o.alt ? "alt" : ""}" data-i="${i}">
          <span class="gm-opt-l">${esc(o.l)}</span>
          ${o.s ? `<span class="gm-opt-s">${esc(o.s)}</span>` : ""}
        </button>`
      )
      .join("");
    return `
      <div class="gm-step">STEP ${state.path.length}</div>
      <h3 class="gm-q">${esc(node.q)}</h3>
      ${node.h ? `<p class="gm-hint">${esc(node.h)}</p>` : ""}
      <div class="gm-opts">${opts}</div>
      ${state.path.length > 1 ? `<div class="gm-nav"><button class="action-btn" data-act="back">&larr; Back</button><button class="action-btn" data-act="restart">Restart</button></div>` : ""}
    `;
  }

  function resultHtml(key) {
    const L = LEAVES[key];
    const links = L.lc
      .map(([t, s]) => `<a href="${LC(s)}" target="_blank" rel="noopener noreferrer">${esc(t)} &#8599;</a>`)
      .join("");
    return `
      <div class="gm-result">
        <div class="gm-res-head">
          <div>
            <div class="gm-res-tag">PATTERN MATCHED</div>
            <div class="gm-res-name">${esc(L.n)}</div>
          </div>
          <span class="gm-cx">${esc(L.cx)}</span>
        </div>
        <p><strong>Why it fits:</strong> ${esc(L.why)}</p>
        <p><strong>Key trick:</strong> ${esc(L.trick)}</p>
        <pre class="code-snippet">${esc(L.code)}</pre>
        <div class="gm-lc"><span class="gm-lc-label">Practice:</span>${links}</div>
        <div class="gm-nav">
          ${L.ch ? `<button class="action-btn primary" data-act="open">Open the full pattern chapter &rarr;</button>` : ""}
          <button class="action-btn" data-act="back">&larr; Back</button>
          <button class="action-btn" data-act="restart">Restart</button>
        </div>
      </div>
    `;
  }

  function renderStage() {
    const nodeKey = state.path[state.path.length - 1];
    const node = TREE[nodeKey];
    const crumbs = [`<button class="gm-crumb" data-back="0">Start</button>`]
      .concat(state.labels.map((l, i) => `<span class="gm-sep">&rsaquo;</span><button class="gm-crumb" data-back="${i}">${esc(short(l))}</button>`))
      .join("");

    ctx.stageContainer.innerHTML = `
      <div class="gm-wiz">
        <div class="gm-crumbs">${crumbs}</div>
        ${state.leaf ? resultHtml(state.leaf) : questionHtml(node)}
      </div>
    `;

    const wrap = ctx.stageContainer;
    wrap.querySelectorAll(".gm-opt").forEach((b) =>
      b.addEventListener("click", () => {
        const o = node.o[Number(b.dataset.i)];
        if (o.to[0] === "@") {
          state.labels.push(o.l);
          state.leaf = o.to.slice(1);
          ctx.log(`Matched: ${LEAVES[state.leaf].n}`, "ok");
        } else {
          state.labels.push(o.l);
          state.path.push(o.to);
        }
        renderStage();
      })
    );
    wrap.querySelectorAll(".gm-crumb").forEach((b) =>
      b.addEventListener("click", () => {
        const j = Number(b.dataset.back);
        state = { path: state.path.slice(0, j + 1), labels: state.labels.slice(0, j), leaf: null };
        renderStage();
      })
    );
    wrap.querySelectorAll("[data-act]").forEach((b) =>
      b.addEventListener("click", () => {
        const act = b.dataset.act;
        if (act === "restart") state = { path: ["root"], labels: [], leaf: null };
        else if (act === "back") {
          if (state.leaf) { state.leaf = null; state.labels.pop(); }
          else if (state.path.length > 1) { state.path.pop(); state.labels.pop(); }
        } else if (act === "open") {
          const ch = LEAVES[state.leaf].ch;
          if (ch && onJumpPattern) { onJumpPattern(ch); return; }
        }
        renderStage();
      })
    );

    setMetrics(ctx, [
      { label: "Decoder", value: state.leaf ? "MATCHED" : `STEP ${state.path.length}`, tone: state.leaf ? "emerald" : "cobalt" },
      { label: "Patterns", value: Object.keys(LEAVES).length },
      { label: "Budget", value: lastBudget && lastBudget.N !== null ? lastBudget.cx : "paste problem" },
    ]);
  }

  function renderResults(result) {
    const box = document.getElementById("gm-results");
    if (!box) return;
    const { ranked, budget } = result;
    lastBudget = budget;
    const budgetLine =
      budget.N !== null
        ? `<div class="gm-budget">Detected size N ≈ ${fmtN(budget.N)} &rarr; aim for <strong>${esc(budget.cx)}</strong></div>`
        : `<div class="gm-budget">No size constraint found. Paste the "Constraints" section too for a complexity budget.</div>`;
    if (!ranked.length) {
      box.innerHTML = `${budgetLine}<p class="gm-why">No strong keyword signal. Walk the decoder: start with the input shape, then what you must return.</p>`;
      return;
    }
    const top = ranked[0].score;
    box.innerHTML =
      budgetLine +
      `<div class="gm-sugg">` +
      ranked
        .map(
          (r, i) => `
          <button class="gm-sugg-item ${i === 0 ? "top" : ""}" data-leaf="${r.key}">
            <div class="gm-sugg-top"><span>${i + 1}. ${esc(LEAVES[r.key].n)}</span><span class="gm-conf">${Math.round((r.score / top) * 100)}%</span></div>
            <div class="gm-bar"><i style="width:${Math.round((r.score / top) * 100)}%"></i></div>
            <div class="gm-why">${r.reasons.slice(0, 3).map(esc).join(" · ")}</div>
          </button>`
        )
        .join("") +
      `</div><p class="gm-why">Confirm the top match by checking the decoder breadcrumb on the left. Click any suggestion to open it.</p>`;
    box.querySelectorAll(".gm-sugg-item").forEach((b) => b.addEventListener("click", () => goTo(b.dataset.leaf)));
  }

  function runAnalyze() {
    const ta = document.getElementById("gm-text");
    if (!ta) return;
    const text = ta.value.trim();
    if (!text) {
      document.getElementById("gm-results").innerHTML = `<p class="gm-why">Paste a problem statement first.</p>`;
      return;
    }
    const result = analyzeProblem(text);
    renderResults(result);
    if (result.ranked.length) {
      goTo(result.ranked[0].key);
      ctx.log(`Auto-detect: ${LEAVES[result.ranked[0].key].n}`, "ok");
    } else {
      renderStage();
    }
  }

  function loadSample(key) {
    const ta = document.getElementById("gm-text");
    if (!ta) return;
    ta.value = SAMPLES[key];
    runAnalyze();
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group gm-analyzer">
        <div class="control-row"><span class="control-label">Auto-Detect: paste ANY problem (description + constraints)</span></div>
        <textarea id="gm-text" spellcheck="false" placeholder="Paste the full problem statement here, including the Constraints section..."></textarea>
        <div class="btn-row">
          <button class="action-btn primary" id="gm-analyze">Detect Pattern</button>
          <button class="action-btn" id="gm-clear">Clear</button>
        </div>
        <div id="gm-results"><p class="gm-why">The detector scores 120+ keyword signals and reads N from the constraints to rank the most likely patterns.</p></div>
      </div>
    `;
    document.getElementById("gm-analyze").addEventListener("click", runAnalyze);
    document.getElementById("gm-clear").addEventListener("click", () => {
      document.getElementById("gm-text").value = "";
      lastBudget = null;
      document.getElementById("gm-results").innerHTML = `<p class="gm-why">Cleared.</p>`;
      renderStage();
    });
    document.getElementById("gm-text").addEventListener("keydown", (e) => {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) runAnalyze();
    });
  }

  function renderGuide() {
    ctx.guideBody.innerHTML = `
      <div class="guide-callout"><strong>The 5-step method that works on any problem</strong></div>
      <ul class="guide-list">
        <li><strong>1. Constraints first.</strong> N &le; 20 &rarr; 2^N, N &le; 500 &rarr; N&sup3;, N &le; 5000 &rarr; N&sup2;, N &le; 10^6 &rarr; N log N, bigger &rarr; log N or math.</li>
        <li><strong>2. Input shape.</strong> Array, two strings, grid, list, tree, graph, intervals, design, or a single number.</li>
        <li><strong>3. Return type.</strong> All solutions &rarr; backtracking. Count / min / max with choices &rarr; DP. Reachability &rarr; BFS/DFS. Kth &rarr; heap or binary search.</li>
        <li><strong>4. Walk the decoder</strong> or paste the statement into Auto-Detect. When both agree, you have your pattern.</li>
        <li><strong>5. Brute force out loud, then remove the repeated work</strong> with the matched template. Test empty input, one element, duplicates, negatives and overflow.</li>
      </ul>
    `;
  }

  return {
    id: "dsa-god-mode",
    eyebrow: "DSA 17 — MASTER INTERVIEW DECODER",
    title: "GOD-Level Pattern Decoder",
    subtitle:
      "Got an unseen problem? Answer 2-3 questions about its input and goal, or paste the statement into Auto-Detect, and land on the exact pattern with a template and practice problems.",
    hint: "Click through the questions, or paste a problem on the right",
    legend: [
      { color: "#2563eb", label: "Question" },
      { color: "#059669", label: "Pattern endpoint (→)" },
    ],
    experiments: [
      { label: "Try: Wildcard Matching", run: () => loadSample("wildcard") },
      { label: "Try: Koko Bananas", run: () => loadSample("koko") },
      { label: "Try: Course Schedule", run: () => loadSample("course") },
      { label: "Try: Rotting Oranges", run: () => loadSample("oranges") },
      { label: "Try: Subarray Sum = K", run: () => loadSample("subsum") },
    ],
    isGodMode: true,
    mount() {
      renderControls();
      renderGuide();
      renderStage();
    },
    reset() {
      state = { path: ["root"], labels: [], leaf: null };
      lastBudget = null;
      this.mount();
    },
    tick() {},
  };
}

/* ---------------------------------------------------------------------
   Read Mode: full cheat sheet
   --------------------------------------------------------------------- */
const CONSTRAINTS = [
  ["N ≤ 10-12", "O(N!)", "Permutation backtracking"],
  ["N ≤ 20-25", "O(2^N · N)", "Subset backtracking, bitmask DP, meet in the middle (N ≤ 40)"],
  ["N ≤ 100", "O(N^4)", "Four nested loops, small DP"],
  ["N ≤ 500", "O(N^3)", "Interval DP, Floyd-Warshall"],
  ["N ≤ 5,000", "O(N^2)", "2D DP over two strings, all pairs"],
  ["N ≤ 10^6", "O(N log N) / O(N)", "Sorting, heaps, binary search, two pointers, sliding window, hashing, BFS/DFS"],
  ["N ≥ 10^9", "O(log N) / O(√N) / O(1)", "Binary search on value, math formula, fast power"],
];

const OUTPUT_MAP = [
  ["All solutions", "Backtracking (check that N ≤ 20)"],
  ["Number of ways", "Counting DP (sometimes a combinatorics formula)"],
  ["Min / max with choices", "DP, or greedy if an exchange argument holds"],
  ["Min / max with monotonic feasibility", "Binary search on the answer"],
  ["Shortest path / fewest steps", "BFS (unit cost) · Dijkstra (weighted) · Bellman-Ford (negative / K stops)"],
  ["True / false reachability", "BFS / DFS · Union-Find · DP"],
  ["Kth / Top-K", "Heap · Quickselect · binary search on value"],
  ["Longest / shortest contiguous segment", "Sliding window · prefix sum + hashmap"],
  ["Ordering with dependencies", "Topological sort"],
  ["A class with operations", "HashMap + (DLL / heap / array / Trie / TreeMap)"],
];

const SIGNALS = [
  ["Sorted array + pair / triplet target", "Two Pointers"],
  ["Return the original indices of a pair", "HashMap complement"],
  ["Longest / shortest contiguous window, values ≥ 0", "Sliding Window (variable)"],
  ["Window of exactly size K / anagram inside a string", "Sliding Window (fixed)"],
  ["'Exactly K distinct' subarrays", "atMost(K) − atMost(K−1)"],
  ["Subarray sum == K with negatives / divisible by K", "Prefix Sum + HashMap {0:1}"],
  ["Maximum subarray sum / product", "Kadane (track the min too for product)"],
  ["Max / min of every window", "Monotonic Deque"],
  ["Next greater / smaller, spans, histogram", "Monotonic Stack (store indices)"],
  ["Sum of subarray minimums / ranges", "Monotonic stack contribution"],
  ["Sorted / rotated search, peak, first / last", "Binary Search"],
  ["'Minimise the maximum' / min speed, capacity, days", "Binary Search on the Answer"],
  ["Kth largest / top-K / k closest", "Min-heap of size K"],
  ["Merge K sorted lists / arrays", "K-way heap merge"],
  ["Running median", "Two heaps"],
  ["Values in [1..n], missing / duplicate, O(1) space", "Cyclic sort / index marking"],
  ["Everything appears twice except one", "XOR"],
  ["Return ALL subsets / permutations / combinations (N ≤ 20)", "Backtracking"],
  ["N ≤ 20 with a 'used set' state", "Bitmask DP"],
  ["Count ways / min cost where greedy fails", "DP (state + recurrence + base case)"],
  ["Pick items to reach a target / capacity", "Knapsack (0/1 backwards, unbounded forwards)"],
  ["Longest increasing / chain subsequence", "LIS (tails + binary search)"],
  ["Segment / decode a string", "Prefix DP"],
  ["Two strings compared (LCS, edit distance)", "2D DP dp[i][j]"],
  ["Wildcard '*' / regex matching", "2D DP with '*' transitions"],
  ["Split / burst / merge a range (N ≤ 500)", "Interval DP"],
  ["Stock buy / sell with cooldown, fee or K", "State-machine DP"],
  ["Two players play optimally", "Minimax DP (score difference)"],
  ["Count numbers ≤ N with a digit rule", "Digit DP"],
  ["Palindromic substring", "Expand around center"],
  ["Find a pattern in a text / repeated substring", "KMP / rolling hash"],
  ["Grid islands / regions", "DFS / BFS flood fill"],
  ["Shortest path with unit steps", "BFS"],
  ["Many sources spread at once", "Multi-source BFS"],
  ["Shortest path with keys / k removals", "BFS over (cell, state)"],
  ["Non-negative weighted shortest path", "Dijkstra"],
  ["Negative weights / at most K stops", "Bellman-Ford"],
  ["Edge weights 0 or 1", "0-1 BFS (deque)"],
  ["Prerequisites / ordering / directed cycle", "Kahn's topological sort"],
  ["Merging groups / redundant edge", "Union-Find"],
  ["Connect all nodes at minimum cost", "MST (Kruskal + DSU)"],
  ["Moves only right / down", "Grid DP"],
  ["Regions not touching the border", "Reverse DFS from the border"],
  ["Cycle / middle of a linked list", "Fast & slow pointers"],
  ["Reverse / reorder a linked list", "In-place reversal + dummy node"],
  ["Tree per-level information", "BFS with level size"],
  ["Tree height / diameter / max path", "Post-order DFS + global"],
  ["BST validate / kth smallest", "In-order traversal"],
  ["Must move UP a tree (distance K)", "Parent map + BFS"],
  ["Merge overlapping intervals", "Sort by start"],
  ["Max non-overlapping / min arrows", "Sort by end"],
  ["Min rooms / max concurrent", "Sweep line / heap of end times"],
  ["O(1) insert / delete / getRandom", "HashMap + ArrayList"],
  ["LRU / LFU cache", "HashMap + doubly linked list"],
  ["Prefix search / autocomplete", "Trie"],
  ["Range query with point updates", "Fenwick / segment tree"],
  ["Many range-add updates", "Difference array"],
  ["Latest value at a timestamp", "HashMap + binary search"],
  ["N ≥ 10^9", "Binary search on value / math formula"],
];

const DS_COSTS = [
  ["HashMap / HashSet", "O(1) average get / put / contains"],
  ["Array / ArrayList", "O(1) index, O(1) amortized append, O(N) insert in the middle"],
  ["Deque (ArrayDeque)", "O(1) at both ends"],
  ["Heap (PriorityQueue)", "O(log N) push / pop, O(1) peek, O(N) heapify"],
  ["TreeMap / TreeSet", "O(log N) get / put / floor / ceiling"],
  ["Sorting", "O(N log N)"],
  ["Union-Find", "About O(1) amortized per operation"],
  ["Trie", "O(L) insert / search"],
  ["Fenwick / segment tree", "O(log N) update / query"],
  ["BFS / DFS", "O(V + E)"],
];

function outlineNode(key, seen, depth) {
  const node = TREE[key];
  if (seen.has(key)) return `<p class="gm-tree-ref">(same branch as above: "${esc(node.q)}")</p>`;
  seen.add(key);
  const items = node.o
    .map((o) => {
      if (o.to[0] === "@") {
        const L = LEAVES[o.to.slice(1)];
        return `<li><span class="gm-tree-opt">${esc(o.l)}</span> &rarr; <span class="gm-leaf-name">${esc(L.n)}</span> <code>${esc(L.cx)}</code></li>`;
      }
      return `<li><details${depth < 0 ? " open" : ""}><summary><span class="gm-tree-opt">${esc(o.l)}</span> <span class="gm-tree-q">&rarr; ${esc(TREE[o.to].q)}</span></summary>${outlineNode(o.to, seen, depth + 1)}</details></li>`;
    })
    .join("");
  return `<ul>${items}</ul>`;
}

export function renderGodModeReadMode(container) {
  const row = (a, b, c) => `
    <div class="lc-row" style="grid-template-columns: ${c ? "130px 170px 1fr" : "minmax(0,1.1fr) minmax(0,1fr)"};">
      <strong style="font-size:13px">${esc(a)}</strong>
      <span class="lc-hint" style="color:var(--ink);font-size:12.5px">${esc(b)}</span>
      ${c ? `<span class="lc-hint" style="font-size:12.5px">${esc(c)}</span>` : ""}
    </div>`;

  container.innerHTML = `
    <div class="read-card">
      <h2>The Universal Method <span class="read-tag">ANY PROBLEM</span></h2>
      <ul class="guide-list">
        <li><strong>1. Read the constraints first.</strong> They eliminate impossible complexities before you think about algorithms.</li>
        <li><strong>2. Name the input shape.</strong> Array, two strings, grid, linked list, tree, graph, intervals, design, or a single number.</li>
        <li><strong>3. Name the return type.</strong> All solutions, a count, a min/max, true/false, the kth item, an index, or a modified structure.</li>
        <li><strong>4. Follow the decision tree below</strong> to the endpoint. Each endpoint tells you why it fits and the trick that makes it work.</li>
        <li><strong>5. Say the brute force out loud, then remove the repeated work</strong> with the pattern. Check empty input, one element, duplicates, negatives and integer overflow.</li>
      </ul>
    </div>

    <div class="read-card">
      <h2>Constraint → Allowed Complexity <span class="read-tag">STEP 1</span></h2>
      <p class="read-prose">Judges run roughly 10^8 simple operations per second. The size of N tells you which complexities are even allowed.</p>
      <div class="lc-table">${CONSTRAINTS.map((r) => row(r[0], r[1], r[2])).join("")}</div>
    </div>

    <div class="read-card">
      <h2>Return Type → Technique <span class="read-tag">STEP 3</span></h2>
      <div class="lc-table">${OUTPUT_MAP.map((r) => row(r[0], r[1])).join("")}</div>
    </div>

    <div class="read-card gm-tree">
      <h2>Complete Decision Tree <span class="read-tag">${Object.keys(TREE).length} QUESTIONS · ${Object.keys(LEAVES).length} PATTERNS</span></h2>
      <p class="read-prose">Click any branch to expand it. Every path ends in a named pattern with its complexity.</p>
      <p class="gm-tree-root"><strong>${esc(TREE.root.q)}</strong></p>
      ${outlineNode("root", new Set(), 0)}
    </div>

    <div class="read-card">
      <h2>If You See X → Use Y <span class="read-tag">${SIGNALS.length} SIGNALS</span></h2>
      <div class="lc-table">
        ${SIGNALS.map(([sig, pat], i) => `
          <div class="lc-row" style="grid-template-columns: 28px 1fr auto;">
            <span style="font-family:var(--font-mono);font-size:11px;color:var(--ink-muted)">${String(i + 1).padStart(2, "0")}</span>
            <span style="font-size:13px;color:var(--ink)">${esc(sig)}</span>
            <span class="trigger-chip" style="margin:0;font-weight:600">${esc(pat)}</span>
          </div>`).join("")}
      </div>
    </div>

    <div class="read-card">
      <h2>Data Structure Cost Cheat Sheet <span class="read-tag">BIG-O</span></h2>
      <div class="lc-table">${DS_COSTS.map((r) => row(r[0], r[1])).join("")}</div>
    </div>

    <div class="read-card">
      <h2>Stuck? 5-Minute Recovery Protocol <span class="read-tag">INTERVIEW SAVER</span></h2>
      <ul class="guide-list">
        <li><strong>1. State the brute force within 60 seconds.</strong> Then ask yourself: where is the repeated work?</li>
        <li><strong>2. Would sorting help?</strong> If the order of the input doesn't matter, sorting unlocks two pointers, binary search and greedy.</li>
        <li><strong>3. Can a data structure replace the inner loop?</strong> Searching for a complement &rarr; HashMap. Repeated min/max &rarr; heap. Next greater &rarr; monotonic stack.</li>
        <li><strong>4. Try working backwards.</strong> From the end of the array, from the target to the source, or from the border inward.</li>
        <li><strong>5. Greedy or DP?</strong> Break your greedy idea with a 3-element counterexample (coins [1, 3, 4], target 6). If it breaks, it's DP.</li>
        <li><strong>6. Can you binary search the answer?</strong> If 'x works' implies 'x + 1 works', you can, even on unsorted input.</li>
      </ul>
    </div>

    <div class="read-card">
      <h2>Before You Hit Submit <span class="read-tag">EDGE CASES</span></h2>
      <ul class="guide-list">
        <li><strong>Empty / single element</strong> input.</li>
        <li><strong>All duplicates</strong> or all identical values.</li>
        <li><strong>Negative numbers and zeros.</strong></li>
        <li><strong>Integer overflow:</strong> use long for sums, products and mid * mid.</li>
        <li><strong>Off-by-one</strong> in window bounds and binary search loops.</li>
        <li><strong>Disconnected graphs:</strong> start a traversal from every unvisited node.</li>
      </ul>
    </div>
  `;
}
