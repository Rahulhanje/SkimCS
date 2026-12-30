import { el, createSvg, setMetrics } from "../svgUtils.js";

const LC = (slug) => `https://leetcode.com/problems/${slug}/`;

export const DSA_PATTERNS = [
  {
    id: "dsa-two-pointers",
    group: "1. Linear & Array Patterns",
    eyebrow: "DSA 01 — ARRAY / STRING POINTERS",
    title: "Two Pointers",
    subtitle: "Use two indices (opposite ends or same-direction) to shrink O(N^2) nested loops into O(N) time and O(1) space.",
    complexity: "O(N) Time · O(1) Space",
    triggers: ["Sorted array / string", "Find pair or triplet with target sum", "Palindrome check", "In-place deduplication / partition", "Container / trapping water"],
    howToSpot: "Whenever the input is <strong>sorted</strong> (or can be sorted in O(N log N)) and you are asked for pairs/triplets, or to compress/reverse an array <strong>in-place</strong> with O(1) extra space, immediately test Two Pointers.",
    tricks: [
      "<strong>Opposite ends (L=0, R=N-1):</strong> If sum < target, increment L; if sum > target, decrement R.",
      "<strong>3Sum trick:</strong> Sort array, fix index i, skip duplicates (<code>if (i>0 && a[i]==a[i-1]) continue</code>), then run Two Pointers on [i+1..N-1].",
      "<strong>Same direction (slow/fast write):</strong> Use <code>write</code> pointer for next valid position while <code>read</code> scans ahead."
    ],
    template: `int L = 0, R = nums.length - 1;
while (L < R) {
  int sum = nums[L] + nums[R];
  if (sum == target) return new int[]{L, R};
  else if (sum < target) L++;
  else R--;
}`,
    visual: { arr: [1, 2, 4, 6, 8, 11, 15], target: "Target Sum = 10", steps: [[0, 6, "1+15=16 > 10 -> R--"], [0, 5, "1+11=12 > 10 -> R--"], [0, 4, "1+8=9 < 10 -> L++"], [1, 4, "2+8=10 == TARGET!"]] },
    problems: [
      { title: "125. Valid Palindrome", slug: "valid-palindrome", diff: "Easy", hint: "Move L/R inward skipping non-alphanumeric chars." },
      { title: "167. Two Sum II (Sorted)", slug: "two-sum-ii-input-array-is-sorted", diff: "Medium", hint: "Classic opposite-end squeeze on sorted input." },
      { title: "15. 3Sum", slug: "3sum", diff: "Medium", hint: "Sort + fix i + Two Pointers + skip duplicate values." },
      { title: "11. Container With Most Water", slug: "container-with-most-water", diff: "Medium", hint: "Always move the pointer pointing to the shorter wall." },
      { title: "42. Trapping Rain Water", slug: "trapping-rain-water", diff: "Hard", hint: "Track leftMax & rightMax; water depends on the smaller side." },
      { title: "26. Remove Duplicates from Sorted Array", slug: "remove-duplicates-from-sorted-array", diff: "Easy", hint: "Same-direction slow write pointer + fast read scanner." },
      { title: "283. Move Zeroes", slug: "move-zeroes", diff: "Easy", hint: "Swap non-zero read elements to slow write index in-place." },
      { title: "75. Sort Colors (Dutch National Flag)", slug: "sort-colors", diff: "Medium", hint: "3 pointers (low, mid, high) partition 0s, 1s, 2s in one pass." },
      { title: "18. 4Sum", slug: "4sum", diff: "Medium", hint: "Sort + two outer loops + inner Two Pointers (use long for sum)." },
      { title: "881. Boats to Save People", slug: "boats-to-save-people", diff: "Medium", hint: "Sort weights; pair lightest (L) with heaviest (R) if sum <= limit." },
    ],
  },
  {
    id: "dsa-sliding-window",
    group: "1. Linear & Array Patterns",
    eyebrow: "DSA 02 — CONTIGUOUS SUBARRAYS",
    title: "Sliding Window",
    subtitle: "Maintain a dynamic [L..R] window over contiguous subarrays/substrings to compute longest, shortest, or count in O(N).",
    complexity: "O(N) Time · O(K) Space",
    triggers: ["Contiguous subarray / substring", "Longest / shortest with condition", "At most K distinct / replacements", "Fixed size K max/avg", "Anagrams in string"],
    howToSpot: "If the problem asks for a <strong>contiguous</strong> subarray or substring (longest, shortest, max sum, anagram) and all numbers are non-negative (or condition is monotonic as window expands), it is <strong>Sliding Window</strong>.",
    tricks: [
      "<strong>Expand R, shrink L:</strong> Always expand right pointer R in the for-loop; shrink L inside a <code>while (invalid)</code> loop.",
      "<strong>AtMost(K) Trick:</strong> Need <em>exact K</em> distinct elements? Compute <code>atMost(K) - atMost(K - 1)</code>!",
      "<strong>Watch negatives:</strong> If array has negative numbers and asks for sum == K, Sliding Window breaks — switch to <strong>Prefix Sum + HashMap</strong>."
    ],
    template: `int L = 0, best = 0;
for (int R = 0; R < s.length(); R++) {
  add(s.charAt(R));
  while (!isValid()) { remove(s.charAt(L++)); }
  best = Math.max(best, R - L + 1);
}`,
    visual: { arr: ["a", "b", "c", "a", "b", "c", "b"], target: "Longest Unique Substring", steps: [[0, 0, "Window [a] len=1"], [0, 2, "Window [a,b,c] len=3"], [1, 3, "Dup 'a' -> shrink L=1 [b,c,a]"], [2, 4, "Dup 'b' -> shrink L=2 [c,a,b]"]] },
    problems: [
      { title: "121. Best Time to Buy & Sell Stock", slug: "best-time-to-buy-and-sell-stock", diff: "Easy", hint: "L tracks min buy price, R scans sell price." },
      { title: "3. Longest Substring Without Repeating Chars", slug: "longest-substring-without-repeating-characters", diff: "Medium", hint: "HashMap of last seen index; jump L past duplicate." },
      { title: "424. Longest Repeating Character Replacement", slug: "longest-repeating-character-replacement", diff: "Medium", hint: "Valid if (windowLen - maxFreq) <= k." },
      { title: "567. Permutation in String", slug: "permutation-in-string", diff: "Medium", hint: "Fixed window of size s1.length() comparing 26-char counts." },
      { title: "76. Minimum Window Substring", slug: "minimum-window-substring", diff: "Hard", hint: "Track 'formed' count; shrink L while all target chars matched." },
      { title: "209. Minimum Size Subarray Sum", slug: "minimum-size-subarray-sum", diff: "Medium", hint: "All positive nums: expand R, shrink L while sum >= target." },
      { title: "438. Find All Anagrams in a String", slug: "find-all-anagrams-in-a-string", diff: "Medium", hint: "Fixed window of size p.length() comparing 26-char freq arrays." },
      { title: "1004. Max Consecutive Ones III", slug: "max-consecutive-ones-iii", diff: "Medium", hint: "Shrink L whenever zeroCount inside window exceeds k." },
      { title: "904. Fruit Into Baskets", slug: "fruit-into-baskets", diff: "Medium", hint: "Longest subarray with at most 2 distinct values in HashMap." },
      { title: "992. Subarrays with K Different Integers", slug: "subarrays-with-k-different-integers", diff: "Hard", hint: "Classic exact(K) = atMost(K) - atMost(K - 1) trick." },
    ],
  },
  {
    id: "dsa-fast-slow",
    group: "1. Linear & Array Patterns",
    eyebrow: "DSA 03 — CYCLE & MIDPOINT DETECTION",
    title: "Fast & Slow Pointers",
    subtitle: "Advance slow by 1 step and fast by 2 steps to detect cycles, find midpoints, or locate cycle entry points in O(1) space.",
    complexity: "O(N) Time · O(1) Space",
    triggers: ["Cycle in Linked List", "Middle of Linked List", "Duplicate number in 1..N (O(1) space)", "Happy Number", "Palindrome Linked List"],
    howToSpot: "Whenever you see <strong>Linked List cycle</strong>, <strong>middle node</strong>, or an array where values point to indices (<code>nums[i] -> next index</code>) with an <strong>O(1) space</strong> constraint, think Floyd's Tortoise & Hare.",
    tricks: [
      "<strong>Find Cycle Start:</strong> Once slow == fast, reset one pointer to <code>head</code> and move BOTH 1 step at a time—they meet at the exact cycle entry!",
      "<strong>Midpoint Split:</strong> Stop when <code>fast != null && fast.next != null</code>. Slow lands right on the middle node."
    ],
    template: `ListNode slow = head, fast = head;
while (fast != null && fast.next != null) {
  slow = slow.next;
  fast = fast.next.next;
  if (slow == fast) return true; // Cycle detected!
}`,
    visual: { arr: ["1", "2", "3", "4", "5", "6", "->3"], target: "Floyd's Cycle Detection", steps: [[0, 0, "Start: slow=1, fast=1"], [1, 2, "slow=2, fast=3"], [2, 4, "slow=3, fast=5"], [3, 3, "MEET inside cycle!"]] },
    problems: [
      { title: "141. Linked List Cycle", slug: "linked-list-cycle", diff: "Easy", hint: "If fast catches slow, cycle exists." },
      { title: "876. Middle of the Linked List", slug: "middle-of-the-linked-list", diff: "Easy", hint: "When fast hits null, slow is at midpoint." },
      { title: "202. Happy Number", slug: "happy-number", diff: "Easy", hint: "Sum-of-squares forms an implicit linked list with a cycle." },
      { title: "142. Linked List Cycle II", slug: "linked-list-cycle-ii", diff: "Medium", hint: "Reset slow=head after meeting; step both by 1 to find entry." },
      { title: "287. Find the Duplicate Number", slug: "find-the-duplicate-number", diff: "Medium", hint: "Treat array as linked list i -> nums[i]; find cycle entry." },
      { title: "234. Palindrome Linked List", slug: "palindrome-linked-list", diff: "Easy", hint: "Find midpoint with fast/slow, reverse 2nd half, compare." },
      { title: "2095. Delete the Middle Node of a Linked List", slug: "delete-the-middle-node-of-a-linked-list", diff: "Medium", hint: "Start fast 2 steps ahead so slow stops right BEFORE middle." },
      { title: "457. Circular Array Loop", slug: "circular-array-loop", diff: "Medium", hint: "Fast/slow checking same direction and cycle length > 1." },
      { title: "2130. Maximum Twin Sum of a Linked List", slug: "maximum-twin-sum-of-a-linked-list", diff: "Medium", hint: "Fast/slow to middle + reverse second half + max pair sum." },
      { title: "61. Rotate List", slug: "rotate-list", diff: "Medium", hint: "Form ring, advance (len - k % len) steps to break tail." },
    ],
  },
  {
    id: "dsa-prefix-sum",
    group: "1. Linear & Array Patterns",
    eyebrow: "DSA 04 — RANGE QUERIES & SUBARRAY SUMS",
    title: "Prefix Sum & Diff Array",
    subtitle: "Precompute cumulative sums so any range sum [L..R] answers in O(1), and pair with HashMap for subarray sum == K (with negatives!).",
    complexity: "O(N) Build · O(1) Query",
    triggers: ["Subarray sum equals K (with negatives!)", "Multiple range sum queries", "Product of array except self", "2D matrix region sum", "Range add updates [L..R] += val"],
    howToSpot: "If a subarray sum problem contains <strong>negative numbers</strong> (breaking Sliding Window) or asks for <strong>repeated range sum queries</strong>, immediately reach for <strong>Prefix Sum + HashMap</strong>.",
    tricks: [
      "<strong>Seed HashMap with <code>{0: 1}</code>:</strong> Always initialize <code>map.put(0, 1)</code> so subarrays starting at index 0 are counted!",
      "<strong>Formula:</strong> <code>sum(L..R) == K</code> ⇔ <code>prefix[R] - K == prefix[L-1]</code>.",
      "<strong>Difference Array:</strong> For many range updates <code>add(L, R, +v)</code>, do <code>diff[L]+=v; diff[R+1]-=v</code>, then take prefix sum once at the end."
    ],
    template: `Map<Integer, Integer> seen = new HashMap<>(Map.of(0, 1));
int pref = 0, count = 0;
for (int x : nums) {
  pref += x;
  count += seen.getOrDefault(pref - k, 0);
  seen.merge(pref, 1, Integer::sum);
}`,
    visual: { arr: [1, 2, -1, 3, 1, -2], target: "Prefix[R] - K lookup (K=3)", steps: [[0, 0, "pref=1"], [0, 1, "pref=3 -> 3-3=0 found! (+1)"], [0, 3, "pref=5 -> 5-3=2 found!"], [0, 4, "pref=6 -> 6-3=3 found!"]] },
    problems: [
      { title: "303. Range Sum Query - Immutable", slug: "range-sum-query-immutable", diff: "Easy", hint: "pref[R+1] - pref[L] in O(1)." },
      { title: "560. Subarray Sum Equals K", slug: "subarray-sum-equals-k", diff: "Medium", hint: "Prefix Sum + HashMap counting seen(pref - k)." },
      { title: "238. Product of Array Except Self", slug: "product-of-array-except-self", diff: "Medium", hint: "Prefix product pass left->right, suffix pass right->left." },
      { title: "525. Contiguous Array", slug: "contiguous-array", diff: "Medium", hint: "Treat 0 as -1; find longest subarray with sum == 0." },
      { title: "974. Subarray Sums Divisible by K", slug: "subarray-sums-divisible-by-k", diff: "Medium", hint: "Store normalized remainder ((pref % k) + k) % k in map." },
      { title: "724. Find Pivot Index", slug: "find-pivot-index", diff: "Easy", hint: "Check if leftSum == totalSum - leftSum - nums[i]." },
      { title: "304. Range Sum Query 2D - Immutable", slug: "range-sum-query-2d-immutable", diff: "Medium", hint: "2D inclusion-exclusion: P[r2][c2] - top - left + corner." },
      { title: "523. Continuous Subarray Sum", slug: "continuous-subarray-sum", diff: "Medium", hint: "Store first index of (pref % k); valid if i - prevIdx >= 2." },
      { title: "1094. Car Pooling", slug: "car-pooling", diff: "Medium", hint: "Difference array: diff[from] += num, diff[to] -= num." },
      { title: "1109. Corporate Flight Bookings", slug: "corporate-flight-bookings", diff: "Medium", hint: "Difference array range-add [L..R] += seats, then prefix sum." },
    ],
  },
  {
    id: "dsa-hashmap",
    group: "1. Linear & Array Patterns",
    eyebrow: "DSA 05 — O(1) LOOKUP & GROUPING",
    title: "HashMap & Frequency",
    subtitle: "Trade O(N) memory for O(1) existence checks, grouping anagrams, or tracking sequence starts.",
    complexity: "O(N) Time · O(N) Space",
    triggers: ["Check duplicates / existence in O(1)", "Group anagrams / patterns", "Longest consecutive sequence", "Two Sum (unsorted)", "First unique character"],
    howToSpot: "Whenever brute force checks 'have I seen this complement / pattern before?' inside an inner loop, replace the inner scan with a <strong>HashSet or HashMap</strong>.",
    tricks: [
      "<strong>Sequence Start Trick (LC 128):</strong> Put all numbers in a HashSet; only start counting upward if <code>!set.contains(x - 1)</code> -> guarantees O(N) total time!",
      "<strong>Fixed Alphabet:</strong> For lowercase English letters, use <code>int[26]</code> instead of a HashMap for 5x speed."
    ],
    template: `Set<Integer> set = new HashSet<>(Arrays.asList(nums));
int best = 0;
for (int x : set) {
  if (!set.contains(x - 1)) { // only start at sequence head!
    int len = 1; while (set.contains(x + len)) len++;
    best = Math.max(best, len);
  }
}`,
    visual: { arr: [100, 4, 200, 1, 3, 2], target: "Longest Consecutive Seq", steps: [[0, 0, "100: no 99 -> len=1"], [3, 3, "1: no 0 -> count 1,2,3,4!"], [3, 5, "Best sequence = 4 in O(N)"]] },
    problems: [
      { title: "1. Two Sum", slug: "two-sum", diff: "Easy", hint: "Store value -> index; check map for (target - nums[i])." },
      { title: "242. Valid Anagram", slug: "valid-anagram", diff: "Easy", hint: "26-length frequency array increment/decrement." },
      { title: "49. Group Anagrams", slug: "group-anagrams", diff: "Medium", hint: "Key by char-count signature '#a#b...' in O(N*K)." },
      { title: "128. Longest Consecutive Sequence", slug: "longest-consecutive-sequence", diff: "Medium", hint: "HashSet + only expand from x where (x-1) is absent." },
      { title: "36. Valid Sudoku", slug: "valid-sudoku", diff: "Medium", hint: "Track seen keys in rows, cols, and (r/3, c/3) boxes." },
      { title: "217. Contains Duplicate", slug: "contains-duplicate", diff: "Easy", hint: "HashSet add() returns false immediately on duplicate." },
      { title: "383. Ransom Note", slug: "ransom-note", diff: "Easy", hint: "26-char count array from magazine; fail if any count < 0." },
      { title: "205. Isomorphic Strings", slug: "isomorphic-strings", diff: "Easy", hint: "Maintain bi-directional char mapping (s->t AND t->s)." },
      { title: "380. Insert Delete GetRandom O(1)", slug: "insert-delete-getrandom-o1", diff: "Medium", hint: "ArrayList + HashMap(val -> idx); swap with last on delete." },
      { title: "41. First Missing Positive", slug: "first-missing-positive", diff: "Hard", hint: "In-place cyclic sort / index-marking treating array as HashSet." },
    ],
  },
  {
    id: "dsa-binary-search",
    group: "2. Search, Stack & Linked Lists",
    eyebrow: "DSA 06 — LOGARITHMIC SEARCH & ANSWER SPACE",
    title: "Binary Search & Answer Space",
    subtitle: "Halve the search space each step—not just on sorted arrays, but on ANY monotonic 'can(mid)' feasibility predicate!",
    complexity: "O(log N) or O(N log M)",
    triggers: ["Sorted / rotated sorted array", "O(log N) required", "Minimize the maximum / Maximize the minimum", "Koko eating bananas / Ship capacity", "First/last occurrence"],
    howToSpot: "Two huge tells: (1) Input is sorted or rotated sorted; (2) Problem asks to <strong>'minimize the maximum'</strong> or <strong>'find minimum speed/capacity such that feasible(x) is true'</strong> -> Binary Search on Answer!",
    tricks: [
      "<strong>Overflow-safe mid:</strong> Always write <code>mid = L + (R - L) / 2</code>.",
      "<strong>Boundary Template:</strong> For <em>first true</em> predicate: <code>while (L < R) { if (ok(mid)) R = mid; else L = mid + 1; } return L;</code> — zero infinite loops!",
      "<strong>Rotated Array:</strong> At least ONE half (<code>[L..mid]</code> or <code>[mid..R]</code>) is always strictly sorted—check if target lies inside the sorted half."
    ],
    template: `int L = minAns, R = maxAns;
while (L < R) {
  int mid = L + (R - L) / 2;
  if (canFinish(mid)) R = mid; // try smaller valid answer
  else L = mid + 1;
}
return L;`,
    visual: { arr: [2, 5, 8, 12, 16, 23, 38], target: "Search target = 23", steps: [[0, 6, "L=0, R=6, mid=3 (12 < 23)"], [4, 6, "L=4, R=6, mid=5 (23 == FOUND!)"]] },
    problems: [
      { title: "704. Binary Search", slug: "binary-search", diff: "Easy", hint: "Standard halving on sorted array." },
      { title: "33. Search in Rotated Sorted Array", slug: "search-in-rotated-sorted-array", diff: "Medium", hint: "Identify which half is sorted, check if target is in range." },
      { title: "153. Find Minimum in Rotated Sorted Array", slug: "find-minimum-in-rotated-sorted-array", diff: "Medium", hint: "Compare nums[mid] with nums[R]." },
      { title: "875. Koko Eating Bananas", slug: "koko-eating-bananas", diff: "Medium", hint: "Binary search on eating speed [1..max(piles)]." },
      { title: "4. Median of Two Sorted Arrays", slug: "median-of-two-sorted-arrays", diff: "Hard", hint: "Binary search partition cut on the smaller array." },
      { title: "34. Find First & Last Position in Sorted Array", slug: "find-first-and-last-position-of-element-in-sorted-array", diff: "Medium", hint: "Run lower_bound(target) and upper_bound(target) separately." },
      { title: "74. Search a 2D Matrix", slug: "search-a-2d-matrix", diff: "Medium", hint: "Flatten 2D index mid -> row = mid / cols, col = mid % cols." },
      { title: "162. Find Peak Element", slug: "find-peak-element", diff: "Medium", hint: "If nums[mid] < nums[mid+1], a peak MUST exist on the right." },
      { title: "1011. Capacity To Ship Packages Within D Days", slug: "capacity-to-ship-packages-within-d-days", diff: "Medium", hint: "Binary search on ship capacity [max(w)..sum(w)]." },
      { title: "410. Split Array Largest Sum", slug: "split-array-largest-sum", diff: "Hard", hint: "Binary search on max subarray sum; greedily count splits." },
    ],
  },
  {
    id: "dsa-monotonic-stack",
    group: "2. Search, Stack & Linked Lists",
    eyebrow: "DSA 07 — NEXT GREATER / HISTOGRAMS",
    title: "Monotonic Stack & Queue",
    subtitle: "Keep a stack sorted (increasing or decreasing) to find Next Greater/Smaller Elements or Largest Rectangle in O(N).",
    complexity: "O(N) Time · O(N) Space",
    triggers: ["Next greater / smaller element", "Daily temperatures / span", "Largest rectangle in histogram", "Sliding window maximum (Deque)", "Valid parentheses"],
    howToSpot: "Whenever you need the <strong>nearest greater or smaller element to the left or right</strong> of every index (temperatures, stock spans, histogram bars), it's a <strong>Monotonic Stack</strong>.",
    tricks: [
      "<strong>Store INDICES, not values:</strong> Pushing indices lets you compute both the value <code>a[idx]</code> AND the distance/width <code>i - idx</code>!",
      "<strong>Sliding Window Maximum:</strong> Use a <strong>Monotonic Decreasing Deque</strong>—pop expired front indices and smaller back indices in O(1) amortized."
    ],
    template: `Deque<Integer> st = new ArrayDeque<>(); // stores indices
int[] ans = new int[n];
for (int i = 0; i < n; i++) {
  while (!st.isEmpty() && temps[i] > temps[st.peek()]) {
    int prev = st.pop();
    ans[prev] = i - prev;
  }
  st.push(i);
}`,
    visual: { arr: [73, 74, 75, 71, 69, 72, 76], target: "Next Warmer Day", steps: [[0, 0, "Push 73"], [1, 1, "74 > 73 -> pop 73 (ans=1)"], [3, 4, "Stack decreasing [75,71,69]"], [5, 5, "72 pops 69 & 71!"]] },
    problems: [
      { title: "20. Valid Parentheses", slug: "valid-parentheses", diff: "Easy", hint: "Stack matches closing brackets with top opening bracket." },
      { title: "739. Daily Temperatures", slug: "daily-temperatures", diff: "Medium", hint: "Monotonic decreasing stack of indices." },
      { title: "496. Next Greater Element I", slug: "next-greater-element-i", diff: "Easy", hint: "Precompute next greater map using monotonic stack." },
      { title: "84. Largest Rectangle in Histogram", slug: "largest-rectangle-in-histogram", diff: "Hard", hint: "Monotonic increasing stack finds left & right smaller walls." },
      { title: "239. Sliding Window Maximum", slug: "sliding-window-maximum", diff: "Hard", hint: "Monotonic decreasing Deque keeps window max at front." },
      { title: "155. Min Stack", slug: "min-stack", diff: "Medium", hint: "Store (val, currentMin) pairs on stack for O(1) getMin()." },
      { title: "503. Next Greater Element II (Circular)", slug: "next-greater-element-ii", diff: "Medium", hint: "Loop 2*N times using i % N to simulate circular array." },
      { title: "901. Online Stock Span", slug: "online-stock-span", diff: "Medium", hint: "Monotonic decreasing stack storing (price, accumulatedSpan)." },
      { title: "853. Car Fleet", slug: "car-fleet", diff: "Medium", hint: "Sort by position desc; push arrival time if > stack top." },
      { title: "402. Remove K Digits", slug: "remove-k-digits", diff: "Medium", hint: "Monotonic increasing stack pops larger left digits while k > 0." },
    ],
  },
  {
    id: "dsa-linked-list",
    group: "2. Search, Stack & Linked Lists",
    eyebrow: "DSA 08 — IN-PLACE POINTER REWIRING",
    title: "Linked List Reversal & Dummy",
    subtitle: "Rewire next pointers cleanly in O(1) space using a dummy head node and the 3-pointer (prev, curr, next) invariant.",
    complexity: "O(N) Time · O(1) Space",
    triggers: ["Reverse linked list / K-group", "Merge two sorted lists", "Remove Nth node from end", "Reorder list", "Copy list with random pointer"],
    howToSpot: "Any linked list structural mutation (delete head, merge, reverse sub-segment) becomes 3x cleaner with a <strong>Dummy Sentinel Node</strong> + <strong>3-pointer reversal</strong>.",
    tricks: [
      "<strong>Always create <code>ListNode dummy = new ListNode(0, head)</code>:</strong> Eliminates every special-case check when the head node itself changes!",
      "<strong>3-Pointer Reversal:</strong> Save <code>nxt = curr.next</code>, point <code>curr.next = prev</code>, shift <code>prev = curr; curr = nxt</code>."
    ],
    template: `ListNode prev = null, curr = head;
while (curr != null) {
  ListNode nxt = curr.next;
  curr.next = prev;
  prev = curr;
  curr = nxt;
}
return prev;`,
    visual: { arr: ["null", "1->", "2->", "3->", "4"], target: "In-Place Reversal", steps: [[0, 1, "prev=null, curr=1"], [1, 2, "1->null, curr=2"], [2, 3, "2->1->null, curr=3"], [4, 4, "4->3->2->1->null"]] },
    problems: [
      { title: "206. Reverse Linked List", slug: "reverse-linked-list", diff: "Easy", hint: "Classic prev/curr/next 3-pointer loop." },
      { title: "21. Merge Two Sorted Lists", slug: "merge-two-sorted-lists", diff: "Easy", hint: "Dummy head + tail pointer picking smaller node." },
      { title: "19. Remove Nth Node From End", slug: "remove-nth-node-from-end-of-list", diff: "Medium", hint: "Advance fast N steps ahead of slow using dummy head." },
      { title: "143. Reorder List", slug: "reorder-list", diff: "Medium", hint: "Find mid + reverse 2nd half + zip-merge both halves." },
      { title: "25. Reverse Nodes in k-Group", slug: "reverse-nodes-in-k-group", diff: "Hard", hint: "Check k nodes exist, reverse k segment, reconnect tails." },
      { title: "92. Reverse Linked List II", slug: "reverse-linked-list-ii", diff: "Medium", hint: "Dummy node + walk to left-1 + head-insertion reversal." },
      { title: "2. Add Two Numbers", slug: "add-two-numbers", diff: "Medium", hint: "Dummy head + carry digit while l1 != null || l2 != null || carry." },
      { title: "138. Copy List with Random Pointer", slug: "copy-list-with-random-pointer", diff: "Medium", hint: "HashMap old->new (or weave clones in-place for O(1) space)." },
      { title: "24. Swap Nodes in Pairs", slug: "swap-nodes-in-pairs", diff: "Medium", hint: "Dummy node + rewire prev -> second -> first -> nextPair." },
      { title: "148. Sort List", slug: "sort-list", diff: "Medium", hint: "Top-down Merge Sort: fast/slow split + merge two sorted lists." },
    ],
  },
  {
    id: "dsa-trees",
    group: "3. Trees, Graphs & Heaps",
    eyebrow: "DSA 09 — HIERARCHICAL BFS & DFS",
    title: "Trees (DFS & Level BFS)",
    subtitle: "Master post-order bottom-up DFS for heights/diameters/LCA, pre-order for path passing, and Queue BFS for level-order views.",
    complexity: "O(N) Time · O(H) Space",
    triggers: ["Binary Tree / BST", "Max depth / diameter / balanced", "Level order / right side view", "Lowest Common Ancestor (LCA)", "Serialize / validate BST"],
    howToSpot: "Ask yourself: <em>'Do I need level-by-level info (shortest depth, right view)?'</em> -> <strong>BFS Queue</strong>. <em>'Do I combine left & right subtree answers?'</em> -> <strong>Post-order DFS</strong>.",
    tricks: [
      "<strong>Return vs Global:</strong> In Diameter / Max Path Sum, the recursion returns the <em>single best branch upward</em> while updating a global <code>best = max(best, left + right + val)</code>!",
      "<strong>Validate BST:</strong> Never just check <code>left < root < right</code>! Pass valid range <code>(minBound, maxBound)</code> downward."
    ],
    template: `int dfs(TreeNode root) {
  if (root == null) return 0;
  int L = dfs(root.left), R = dfs(root.right);
  maxDiameter = Math.max(maxDiameter, L + R);
  return 1 + Math.max(L, R);
}`,
    visual: { arr: ["Root(4)", "L(2)", "R(7)", "LL(1)", "LR(3)", "RL(6)"], target: "DFS Post-Order vs BFS", steps: [[0, 0, "Visit Root(4)"], [1, 2, "Level 1: [2, 7]"], [3, 5, "Level 2: [1, 3, 6]"]] },
    problems: [
      { title: "226. Invert Binary Tree", slug: "invert-binary-tree", diff: "Easy", hint: "Swap left & right children recursively." },
      { title: "543. Diameter of Binary Tree", slug: "diameter-of-binary-tree", diff: "Easy", hint: "Post-order DFS updating global max(L + R)." },
      { title: "102. Binary Tree Level Order Traversal", slug: "binary-tree-level-order-traversal", diff: "Medium", hint: "BFS Queue capturing levelSize = q.size() each round." },
      { title: "98. Validate Binary Search Tree", slug: "validate-binary-search-tree", diff: "Medium", hint: "Pass (min, max) bounds down recursive DFS." },
      { title: "236. Lowest Common Ancestor", slug: "lowest-common-ancestor-of-a-binary-tree", diff: "Medium", hint: "If both L & R return non-null, current root is LCA." },
      { title: "124. Binary Tree Maximum Path Sum", slug: "binary-tree-maximum-path-sum", diff: "Hard", hint: "Clamp negative branches with max(0, dfs(child))." },
      { title: "104. Maximum Depth of Binary Tree", slug: "maximum-depth-of-binary-tree", diff: "Easy", hint: "Return 1 + max(depth(left), depth(right))." },
      { title: "199. Binary Tree Right Side View", slug: "binary-tree-right-side-view", diff: "Medium", hint: "Level BFS taking the last node of each level." },
      { title: "230. Kth Smallest Element in a BST", slug: "kth-smallest-element-in-a-bst", diff: "Medium", hint: "In-order traversal (Left -> Root -> Right) visits BST sorted." },
      { title: "105. Construct Binary Tree from Preorder & Inorder", slug: "construct-binary-tree-from-preorder-and-inorder-traversal", diff: "Medium", hint: "Preorder[0] is root; split Inorder with HashMap for O(N)." },
      { title: "297. Serialize and Deserialize Binary Tree", slug: "serialize-and-deserialize-binary-tree", diff: "Hard", hint: "Pre-order DFS emitting '#' for null pointers." },
    ],
  },
  {
    id: "dsa-graphs",
    group: "3. Trees, Graphs & Heaps",
    eyebrow: "DSA 10 — GRIDS, TOPO SORT & UNION-FIND",
    title: "Graphs, Topo Sort & DSU",
    subtitle: "Traverse grids and networks with BFS/DFS, order dependencies with Kahn's Topological Sort, and merge components with Union-Find.",
    complexity: "O(V + E) Time",
    triggers: ["Number of islands / 2D grid", "Course prerequisites / build order", "Connected components / cycle", "Shortest path in unweighted grid", "Clone graph"],
    howToSpot: "<strong>2D grid flood-fill</strong> -> DFS/BFS. <strong>Prerequisites / dependency order</strong> -> Kahn's Topological Sort (in-degree == 0 queue). <strong>Dynamic connectivity / redundant edge</strong> -> Union-Find (DSU).",
    tricks: [
      "<strong>Multi-Source BFS (Rotting Oranges):</strong> Push ALL initial rotten cells into the Queue at time 0 before starting BFS!",
      "<strong>Kahn's Cycle Detection:</strong> If topological sort visits fewer than <code>V</code> nodes, a dependency cycle exists."
    ],
    template: `// Kahn's Topological Sort (BFS)
Queue<Integer> q = new ArrayDeque<>();
for (int i = 0; i < V; i++) if (indegree[i] == 0) q.add(i);
while (!q.isEmpty()) {
  int u = q.poll(); order.add(u);
  for (int v : adj[u]) if (--indegree[v] == 0) q.add(v);
}`,
    visual: { arr: ["C0(in=0)", "C1(in=1)", "C2(in=1)", "C3(in=2)"], target: "Kahn's Topo Sort", steps: [[0, 0, "Pop C0 -> C1,C2 indegree=0"], [1, 2, "Pop C1, C2 -> C3 indegree=0"], [3, 3, "Pop C3 -> Valid Order!"]] },
    problems: [
      { title: "200. Number of Islands", slug: "number-of-islands", diff: "Medium", hint: "DFS/BFS flood-fill marking visited '1's as '0'." },
      { title: "994. Rotting Oranges", slug: "rotting-oranges", diff: "Medium", hint: "Multi-source BFS starting from all initial rotten oranges." },
      { title: "207. Course Schedule", slug: "course-schedule", diff: "Medium", hint: "Kahn's Topo Sort: visitedCount == numCourses?" },
      { title: "684. Redundant Connection", slug: "redundant-connection", diff: "Medium", hint: "Union-Find: first edge where find(u) == find(v) forms cycle." },
      { title: "127. Word Ladder", slug: "word-ladder", diff: "Hard", hint: "Shortest transformation = BFS over 1-char wildcard neighbors." },
      { title: "133. Clone Graph", slug: "clone-graph", diff: "Medium", hint: "DFS/BFS with HashMap<Node, Node> visited clone cache." },
      { title: "210. Course Schedule II", slug: "course-schedule-ii", diff: "Medium", hint: "Return the actual Kahn's Topological Sort order array." },
      { title: "417. Pacific Atlantic Water Flow", slug: "pacific-atlantic-water-flow", diff: "Medium", hint: "Reverse DFS/BFS uphill from both ocean borders; intersect." },
      { title: "695. Max Area of Island", slug: "max-area-of-island", diff: "Medium", hint: "DFS returns 1 + sum of 4-directional neighbor areas." },
      { title: "785. Is Graph Bipartite?", slug: "is-graph-bipartite", diff: "Medium", hint: "2-coloring BFS/DFS; fail if neighbor has same color." },
    ],
  },
  {
    id: "dsa-shortest-path",
    group: "3. Trees, Graphs & Heaps",
    eyebrow: "DSA 11 — WEIGHTED GRAPHS",
    title: "Shortest Path (Dijkstra)",
    subtitle: "Find minimum-cost paths in non-negative weighted graphs using a Min-Heap Priority Queue.",
    complexity: "O(E log V) Time",
    triggers: ["Weighted graph / network delay", "Cheapest flights with K stops", "Path with minimum effort", "Swim in rising water", "Minimum cost to reach destination"],
    howToSpot: "<strong>Unweighted shortest path</strong> = plain BFS. <strong>Positive edge weights</strong> = <strong>Dijkstra (Min-Heap)</strong>. <strong>Negative weights or max K stops</strong> = <strong>Bellman-Ford</strong>.",
    tricks: [
      "<strong>Skip Stale Heap Entries:</strong> When popping <code>[dist, u]</code>, immediately do <code>if (dist > best[u]) continue;</code> to avoid redundant work.",
      "<strong>K-Stops Constraint (LC 787):</strong> Bellman-Ford running K+1 relaxation rounds (copying <code>prevDist</code> each round) is cleaner than Dijkstra!"
    ],
    template: `PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
pq.add(new int[]{0, start});
while (!pq.isEmpty()) {
  int[] cur = pq.poll();
  if (cur[0] > dist[cur[1]]) continue;
  for (int[] e : adj[cur[1]])
    if (cur[0] + e[1] < dist[e[0]]) { dist[e[0]] = cur[0] + e[1]; pq.add(new int[]{dist[e[0]], e[0]}); }
}`,
    visual: { arr: ["S(0)", "A(2)", "B(5)", "C(4)", "T(7)"], target: "Dijkstra Min-Heap", steps: [[0, 0, "Pop S(0) -> relax A=2, B=5"], [1, 1, "Pop A(2) -> relax C=4"], [3, 4, "Pop C(4) -> T=7 (optimal!)"]] },
    problems: [
      { title: "743. Network Delay Time", slug: "network-delay-time", diff: "Medium", hint: "Standard Dijkstra; answer is max(dist[1..n])." },
      { title: "1631. Path With Minimum Effort", slug: "path-with-minimum-effort", diff: "Medium", hint: "Dijkstra on 2D grid minimizing max abs height diff." },
      { title: "787. Cheapest Flights Within K Stops", slug: "cheapest-flights-within-k-stops", diff: "Medium", hint: "Bellman-Ford for K+1 rounds copying previous dist array." },
      { title: "778. Swim in Rising Water", slug: "swim-in-rising-water", diff: "Hard", hint: "Min-Heap Dijkstra tracking max elevation seen so far." },
      { title: "1514. Path with Maximum Probability", slug: "path-with-maximum-probability", diff: "Medium", hint: "Max-Heap Dijkstra multiplying edge probabilities." },
      { title: "1091. Shortest Path in Binary Matrix", slug: "shortest-path-in-binary-matrix", diff: "Medium", hint: "8-directional unweighted BFS from (0,0) to (n-1,n-1)." },
      { title: "1334. City With Smallest Number of Neighbors", slug: "find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance", diff: "Medium", hint: "All-pairs shortest path via Floyd-Warshall (N <= 100)." },
      { title: "1976. Number of Ways to Arrive at Destination", slug: "number-of-ways-to-arrive-at-destination", diff: "Medium", hint: "Dijkstra + ways[v] += ways[u] whenever newDist == dist[v]." },
      { title: "1584. Min Cost to Connect All Points (MST)", slug: "min-cost-to-connect-all-points", diff: "Medium", hint: "Prim's Min-Heap or Kruskal's Union-Find Minimum Spanning Tree." },
      { title: "1368. Min Cost to Make Valid Path in Grid", slug: "minimum-cost-to-make-at-least-one-valid-path-in-a-grid", diff: "Hard", hint: "0-1 BFS using Deque: push 0-cost edges to front, 1-cost to back." },
    ],
  },
  {
    id: "dsa-heaps",
    group: "3. Trees, Graphs & Heaps",
    eyebrow: "DSA 12 — TOP-K & STREAMING MEDIAN",
    title: "Heaps (Top-K & Two Heaps)",
    subtitle: "Maintain top-K largest/smallest elements in O(N log K), merge K sorted streams, or track a live Median with Two Heaps.",
    complexity: "O(N log K) Time · O(K) Space",
    triggers: ["Kth largest / smallest element", "Top K frequent elements", "Merge K sorted lists", "Find median from data stream", "Task scheduler / meeting rooms II"],
    howToSpot: "Whenever you see <strong>'Top K'</strong>, <strong>'Kth largest'</strong>, <strong>'Merge K sorted'</strong>, or <strong>'streaming median'</strong>, use a Heap!",
    tricks: [
      "<strong>Counter-intuitive Heap Rule:</strong> For <em>Kth Largest</em>, use a <strong>Min-Heap of size K</strong> (evicting the smallest whenever size > K) so the Kth largest sits right at <code>pq.peek()</code>!",
      "<strong>Two Heaps Median:</strong> Keep smaller half in a Max-Heap and larger half in a Min-Heap, balancing sizes within ±1."
    ],
    template: `PriorityQueue<Integer> minHeap = new PriorityQueue<>();
for (int x : nums) {
  minHeap.add(x);
  if (minHeap.size() > k) minHeap.poll();
}
return minHeap.peek(); // Kth largest!`,
    visual: { arr: [3, 2, 1, 5, 6, 4], target: "Min-Heap (K=2 Largest)", steps: [[0, 1, "Heap [2, 3]"], [3, 3, "Add 5 -> pop 2 -> [3, 5]"], [4, 4, "Add 6 -> pop 3 -> [5, 6] (peek=5)"]] },
    problems: [
      { title: "215. Kth Largest Element in an Array", slug: "kth-largest-element-in-an-array", diff: "Medium", hint: "Min-Heap of size K (or QuickSelect average O(N))." },
      { title: "347. Top K Frequent Elements", slug: "top-k-frequent-elements", diff: "Medium", hint: "Freq map + Min-Heap of size K (or Bucket Sort O(N))." },
      { title: "973. K Closest Points to Origin", slug: "k-closest-points-to-origin", diff: "Medium", hint: "Max-Heap of size K ordered by x^2 + y^2." },
      { title: "23. Merge k Sorted Lists", slug: "merge-k-sorted-lists", diff: "Hard", hint: "Min-Heap holding the head of each of the K lists." },
      { title: "295. Find Median from Data Stream", slug: "find-median-from-data-stream", diff: "Hard", hint: "Max-Heap (left half) + Min-Heap (right half)." },
      { title: "703. Kth Largest Element in a Stream", slug: "kth-largest-element-in-a-stream", diff: "Easy", hint: "Keep a persistent Min-Heap capped at size k." },
      { title: "1046. Last Stone Weight", slug: "last-stone-weight", diff: "Easy", hint: "Max-Heap popping top 2 heaviest stones each turn." },
      { title: "621. Task Scheduler", slug: "task-scheduler", diff: "Medium", hint: "Max-Heap of task frequencies + cooldown queue of (freq, readyTime)." },
      { title: "767. Reorganize String", slug: "reorganize-string", diff: "Medium", hint: "Max-Heap always picking most frequent char != previous." },
      { title: "502. IPO", slug: "ipo", diff: "Hard", hint: "Min-Heap by required capital + Max-Heap of affordable profits." },
    ],
  },
  {
    id: "dsa-backtracking",
    group: "4. Recursion, DP, Greedy & Advanced",
    eyebrow: "DSA 13 — COMBINATORIAL EXPLORATION",
    title: "Backtracking & Subsets",
    subtitle: "Systematically explore decision trees (choose -> explore -> unchoose) to generate subsets, permutations, and valid boards.",
    complexity: "O(2^N) or O(N!)",
    triggers: ["N <= 15..20 constraint!", "Generate all subsets / permutations / combinations", "N-Queens / Sudoku Solver", "Word Search in grid", "Palindrome partitioning"],
    howToSpot: "Look at the constraints! If <code>N <= 20</code> and the problem asks for <strong>all valid combinations, subsets, permutations, or placements</strong>, it is <strong>Backtracking</strong>.",
    tricks: [
      "<strong>Choose -> Recurse -> Undo:</strong> Mutate one shared path list (<code>path.add(x); dfs(); path.removeLast();</code>) instead of copying arrays every call.",
      "<strong>Avoid Duplicate Subsets:</strong> Sort input first, then skip same-level duplicates: <code>if (i > start && nums[i] == nums[i-1]) continue;</code>."
    ],
    template: `void backtrack(int start, List<Integer> path) {
  res.add(new ArrayList<>(path));
  for (int i = start; i < nums.length; i++) {
    path.add(nums[i]);
    backtrack(i + 1, path);
    path.remove(path.size() - 1); // undo choice
  }
}`,
    visual: { arr: ["[]", "[1]", "[1,2]", "[1,2,3]", "[1,3]", "[2]"], target: "Subsets Decision Tree", steps: [[0, 1, "Choose 1 -> [1]"], [2, 3, "Choose 2, 3 -> [1,2,3]"], [4, 4, "Backtrack 2 -> Choose 3 -> [1,3]"]] },
    problems: [
      { title: "78. Subsets", slug: "subsets", diff: "Medium", hint: "Include or skip each index from start..N-1." },
      { title: "46. Permutations", slug: "permutations", diff: "Medium", hint: "Track boolean[] used; try every unused element." },
      { title: "39. Combination Sum", slug: "combination-sum", diff: "Medium", hint: "Pass same index i (not i+1) to allow reuse." },
      { title: "79. Word Search", slug: "word-search", diff: "Medium", hint: "4-dir DFS marking cell '#' temporarily, restore on backtrack." },
      { title: "51. N-Queens", slug: "n-queens", diff: "Hard", hint: "Track occupied cols, (r-c) diags, and (r+c) anti-diags." },
      { title: "90. Subsets II (With Duplicates)", slug: "subsets-ii", diff: "Medium", hint: "Sort + skip if (i > start && nums[i] == nums[i-1])." },
      { title: "40. Combination Sum II", slug: "combination-sum-ii", diff: "Medium", hint: "Sort + use each element once (i+1) + skip same-level dupes." },
      { title: "17. Letter Combinations of a Phone Number", slug: "letter-combinations-of-a-phone-number", diff: "Medium", hint: "Branch over mapped letters for digits[idx]." },
      { title: "131. Palindrome Partitioning", slug: "palindrome-partitioning", diff: "Medium", hint: "Cut at every prefix [start..end] that is a palindrome." },
      { title: "22. Generate Parentheses", slug: "generate-parentheses", diff: "Medium", hint: "Add '(' if open < n; add ')' if close < open." },
    ],
  },
  {
    id: "dsa-dp",
    group: "4. Recursion, DP, Greedy & Advanced",
    eyebrow: "DSA 14 — OPTIMAL SUBSTRUCTURE",
    title: "Dynamic Programming (1D/2D)",
    subtitle: "Cache overlapping subproblems (Memoization / Tabulation) across the 5 DP families: Linear, Knapsack, Grid, LCS/Strings, and LIS.",
    complexity: "O(States × Transitions)",
    triggers: ["Count number of ways", "Min / Max cost or profit", "Can we partition / reach target?", "Longest Common Subsequence / Edit Distance", "Coin Change / House Robber"],
    howToSpot: "Ask: (1) Are we optimizing (min/max) or counting ways? (2) Does a greedy local choice fail (e.g., coins [1, 3, 4] for target 6)? If yes -> <strong>DP</strong>! Always define <strong>State</strong> + <strong>Recurrence</strong> + <strong>Base Case</strong>.",
    tricks: [
      "<strong>Top-Down First:</strong> In an interview, write clean Recursion + Memoization first; optimize to bottom-up 1D space only if asked.",
      "<strong>0/1 vs Unbounded Knapsack:</strong> 0/1 iterates capacity <em>backwards</em> (<code>c = W..w</code>); Unbounded (Coin Change) iterates <em>forwards</em> (<code>c = w..W</code>)."
    ],
    template: `// Coin Change (Min Coins) — Unbounded Knapsack
int[] dp = new int[amount + 1];
Arrays.fill(dp, amount + 1); dp[0] = 0;
for (int a = 1; a <= amount; a++)
  for (int c : coins) if (c <= a) dp[a] = Math.min(dp[a], 1 + dp[a - c]);`,
    visual: { arr: ["dp[0]=0", "dp[1]=1", "dp[2]=2", "dp[3]=1", "dp[4]=1", "dp[6]=2"], target: "Coin Change [1,3,4] -> 6", steps: [[0, 1, "Base dp[0]=0, dp[1]=1"], [3, 4, "Coins 3 & 4 -> dp[3]=1, dp[4]=1"], [5, 5, "dp[6] = 1+dp[3] = 2 (beats greedy 4+1+1=3!)"]] },
    problems: [
      { title: "70. Climbing Stairs", slug: "climbing-stairs", diff: "Easy", hint: "Fibonacci recurrence: dp[i] = dp[i-1] + dp[i-2]." },
      { title: "198. House Robber", slug: "house-robber", diff: "Medium", hint: "dp[i] = max(skip: dp[i-1], rob: nums[i] + dp[i-2])." },
      { title: "322. Coin Change", slug: "coin-change", diff: "Medium", hint: "Unbounded knapsack minimizing coin count." },
      { title: "300. Longest Increasing Subsequence", slug: "longest-increasing-subsequence", diff: "Medium", hint: "O(N^2) DP or O(N log N) patience sorting with binary search." },
      { title: "1143. Longest Common Subsequence", slug: "longest-common-subsequence", diff: "Medium", hint: "2D DP: match -> 1+dp[i-1][j-1], else max(up, left)." },
      { title: "72. Edit Distance", slug: "edit-distance", diff: "Medium", hint: "2D DP choosing min(insert, delete, replace)." },
      { title: "213. House Robber II (Circular)", slug: "house-robber-ii", diff: "Medium", hint: "Run House Robber I twice: max(rob[0..n-2], rob[1..n-1])." },
      { title: "416. Partition Equal Subset Sum", slug: "partition-equal-subset-sum", diff: "Medium", hint: "0/1 Knapsack boolean DP iterating capacity backwards." },
      { title: "139. Word Break", slug: "word-break", diff: "Medium", hint: "dp[i] = true if any dp[j] && dict.contains(s[j..i])." },
      { title: "62. Unique Paths", slug: "unique-paths", diff: "Medium", hint: "Grid DP: dp[r][c] = dp[r-1][c] + dp[r][c-1]." },
      { title: "312. Burst Balloons", slug: "burst-balloons", diff: "Hard", hint: "Interval DP: pick which balloon k is burst LAST in (L, R)." },
    ],
  },
  {
    id: "dsa-greedy-intervals",
    group: "4. Recursion, DP, Greedy & Advanced",
    eyebrow: "DSA 15 — SORTING & INTERVAL MERGING",
    title: "Greedy & Merge Intervals",
    subtitle: "Sort intervals by start or end time and make provably optimal local choices in O(N log N) time.",
    complexity: "O(N log N) Time",
    triggers: ["Overlapping intervals / meetings", "Minimum arrows / non-overlapping", "Jump Game / reachability", "Gas station circular tour", "Activity scheduling"],
    howToSpot: "Any problem involving <strong>[start, end] ranges, meetings, or calendars</strong> starts by <strong>sorting by start time</strong> (for merging) or <strong>sorting by end time</strong> (for max non-overlapping count).",
    tricks: [
      "<strong>Overlap Test:</strong> After sorting by start, two intervals overlap iff <code>next.start <= curr.end</code>.",
      "<strong>Max Non-Overlapping / Min Removals:</strong> Sort by <strong>END time</strong> and always keep the interval that finishes earliest!"
    ],
    template: `Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
List<int[]> res = new ArrayList<>();
for (int[] cur : intervals) {
  if (res.isEmpty() || res.getLast()[1] < cur[0]) res.add(cur);
  else res.getLast()[1] = Math.max(res.getLast()[1], cur[1]);
}`,
    visual: { arr: ["[1,3]", "[2,6]", "[8,10]", "[15,18]"], target: "Merge Intervals", steps: [[0, 1, "[1,3] & [2,6] overlap -> [1,6]"], [2, 2, "[8,10] disjoint -> keep"], [3, 3, "Final: [1,6], [8,10], [15,18]"]] },
    problems: [
      { title: "56. Merge Intervals", slug: "merge-intervals", diff: "Medium", hint: "Sort by start; extend prev end when cur.start <= prev.end." },
      { title: "57. Insert Interval", slug: "insert-interval", diff: "Medium", hint: "Add before, merge overlapping, add remaining." },
      { title: "435. Non-overlapping Intervals", slug: "non-overlapping-intervals", diff: "Medium", hint: "Sort by END time; greedily keep earliest finishing." },
      { title: "55. Jump Game", slug: "jump-game", diff: "Medium", hint: "Track maxReachable index; fail if i > maxReachable." },
      { title: "134. Gas Station", slug: "gas-station", diff: "Medium", hint: "If totalGas >= totalCost, reset start whenever tank < 0." },
      { title: "45. Jump Game II (Min Jumps)", slug: "jump-game-ii", diff: "Medium", hint: "Greedy BFS layers: increment jumps when i hits currentEnd." },
      { title: "53. Maximum Subarray (Kadane's)", slug: "maximum-subarray", diff: "Medium", hint: "cur = max(x, cur + x); drop negative prefix sums greedily." },
      { title: "452. Minimum Arrows to Burst Balloons", slug: "minimum-number-of-arrows-to-burst-balloons", diff: "Medium", hint: "Sort by END coord; shoot arrow at end of first unburst balloon." },
      { title: "763. Partition Labels", slug: "partition-labels", diff: "Medium", hint: "Track lastIndex[char]; cut partition when i == curEnd." },
      { title: "253. Meeting Rooms II", slug: "meeting-rooms-ii", diff: "Medium", hint: "Sort by start + Min-Heap of end times (or sweep-line events)." },
    ],
  },
  {
    id: "dsa-trie-bits",
    group: "4. Recursion, DP, Greedy & Advanced",
    eyebrow: "DSA 16 — PREFIX TREES & BITWISE TRICKS",
    title: "Tries & Bit Manipulation",
    subtitle: "Index dictionary prefixes in O(L) with Tries, and exploit XOR/bitmasks for O(1) space puzzles.",
    complexity: "O(L) Trie · O(1) Bit Ops",
    triggers: ["Prefix search / autocomplete / Word Search II", "Find single non-duplicate number", "Count set bits / Power of 2", "Missing number 0..N", "Bitmask subset DP"],
    howToSpot: "<strong>Dictionary prefix / wildcard word matching</strong> -> Trie. <strong>'Every element appears twice except one'</strong> or <strong>O(1) space math</strong> -> XOR Bit Manipulation.",
    tricks: [
      "<strong>XOR Magic:</strong> <code>a ^ a = 0</code> and <code>a ^ 0 = a</code> — XORing an array cancels all pairs instantly!",
      "<strong>Brian Kernighan's Trick:</strong> <code>n & (n - 1)</code> clears the lowest set bit! So <code>n > 0 && (n & (n - 1)) == 0</code> checks Power of Two in O(1)."
    ],
    template: `// Single Number via XOR (O(N) time, O(1) space)
int xor = 0;
for (int x : nums) xor ^= x;
return xor;`,
    visual: { arr: ["4 (100)", "1 (001)", "2 (010)", "1 (001)", "2 (010)"], target: "XOR Cancels Pairs", steps: [[0, 1, "4 ^ 1 = 5"], [2, 3, "1s cancel -> 4 ^ 2"], [4, 4, "2s cancel -> Single Number = 4!"]] },
    problems: [
      { title: "208. Implement Trie (Prefix Tree)", slug: "implement-trie-prefix-tree", diff: "Medium", hint: "TrieNode[26] children + boolean isWord." },
      { title: "211. Design Add and Search Words", slug: "design-add-and-search-words-data-structure", diff: "Medium", hint: "Trie + DFS branching on '.' wildcard." },
      { title: "212. Word Search II", slug: "word-search-ii", diff: "Hard", hint: "Build Trie of words, then single DFS pass over grid." },
      { title: "136. Single Number", slug: "single-number", diff: "Easy", hint: "XOR every number; duplicates cancel to 0." },
      { title: "191. Number of 1 Bits", slug: "number-of-1-bits", diff: "Easy", hint: "Loop n &= (n - 1) counting iterations." },
      { title: "338. Counting Bits", slug: "counting-bits", diff: "Easy", hint: "Bit DP: bits[i] = bits[i >> 1] + (i & 1)." },
      { title: "268. Missing Number", slug: "missing-number", diff: "Easy", hint: "XOR all indices 0..n with all nums[i] (or Gauss sum)." },
      { title: "190. Reverse Bits", slug: "reverse-bits", diff: "Easy", hint: "Shift result left and OR with (n & 1) for 32 iterations." },
      { title: "371. Sum of Two Integers (No +)", slug: "sum-of-two-integers", diff: "Medium", hint: "XOR gives sum without carry; (a & b) << 1 gives carry." },
      { title: "421. Maximum XOR of Two Numbers", slug: "maximum-xor-of-two-numbers-in-an-array", diff: "Medium", hint: "Binary Trie (0/1 children) greedily walking opposite bit." },
    ],
  },
];

// LocalStorage persistence for solved LeetCode problems
const STORAGE_KEY = "skimcs_dsa_solved_v1";
function loadSolved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("sysviz_dsa_solved_v1") || "[]";
    return new Set(JSON.parse(raw));
  } catch { return new Set(); }
}
function saveSolved(set) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...set])); } catch {}
}

export function createDsaPatternConcept(ctx, p) {
  let stepIdx = 0;

  function renderStage() {
    const svg = createSvg(ctx.stageContainer);
    const { arr, target, steps } = p.visual;
    const [L, R, note] = steps[stepIdx % steps.length];

    // Title Banner
    const t = el("text", { x: 480, y: 58, "text-anchor": "middle", class: "svg-label", "font-size": 15 });
    t.textContent = `${p.title}  —  ${target}`;
    svg.appendChild(t);

    // Array / State Cells
    const n = arr.length;
    const cellW = Math.min(115, Math.floor(780 / n) - 10);
    const totalW = n * (cellW + 10) - 10;
    const startX = (960 - totalW) / 2;

    arr.forEach((val, i) => {
      const x = startX + i * (cellW + 10);
      const inRange = i >= Math.min(L, R) && i <= Math.max(L, R);
      const isEdge = i === L || i === R;
      svg.appendChild(el("rect", { x: x + 3, y: 148, width: cellW, height: 84, rx: 6, fill: "#ebe7dd" }));
      svg.appendChild(
        el("rect", {
          x,
          y: 145,
          width: cellW,
          height: 84,
          rx: 6,
          fill: isEdge ? "#161614" : inRange ? "#eff6ff" : "#ffffff",
          stroke: isEdge ? "#161614" : inRange ? "#2563eb" : "#c4bfb2",
          "stroke-width": isEdge ? 2 : 1.5,
        })
      );
      const vt = el("text", { x: x + cellW / 2, y: 193, "text-anchor": "middle", fill: isEdge ? "#ffffff" : "#161614", "font-family": "var(--font-mono)", "font-size": 14, "font-weight": 600 });
      vt.textContent = String(val);
      svg.appendChild(vt);

      const idxT = el("text", { x: x + cellW / 2, y: 248, "text-anchor": "middle", class: "svg-muted", "font-size": 10.5 });
      idxT.textContent = `[${i}]`;
      svg.appendChild(idxT);

      if (i === L || i === R) {
        const ptr = el("text", { x: x + cellW / 2, y: 132, "text-anchor": "middle", fill: i === L ? "#2563eb" : "#059669", "font-family": "var(--font-mono)", "font-size": 11.5, "font-weight": 700 });
        ptr.textContent = L === R ? "L,R" : i === L ? "L ▼" : "R ▼";
        svg.appendChild(ptr);
      }
    });

    // Step Explanation Box
    svg.appendChild(el("rect", { x: 180, y: 295, width: 600, height: 52, rx: 6, fill: "#ffffff", stroke: "#161614", "stroke-width": 1.4 }));
    const nt = el("text", { x: 480, y: 326, "text-anchor": "middle", fill: "#161614", "font-family": "var(--font-mono)", "font-size": 12.5, "font-weight": 600 });
    nt.textContent = `Step ${(stepIdx % steps.length) + 1}/${steps.length}:  ${note}`;
    svg.appendChild(nt);

    const solved = loadSolved();
    const solvedHere = p.problems.filter((pr) => solved.has(pr.slug)).length;
    setMetrics(ctx, [
      { label: "Complexity", value: p.complexity.split("·")[0].trim(), tone: "cobalt" },
      { label: "Step", value: `${(stepIdx % steps.length) + 1}/${steps.length}` },
      { label: "LeetCode Done", value: `${solvedHere}/${p.problems.length}`, tone: solvedHere === p.problems.length ? "emerald" : "" },
    ]);

    ctx.guideBody.innerHTML = `
      <div class="guide-callout">${p.howToSpot}</div>
      <div class="trigger-chips">${p.triggers.map((tr) => `<span class="trigger-chip">${tr}</span>`).join("")}</div>
      <ul class="guide-list">${p.tricks.map((tr) => `<li>${tr}</li>`).join("")}</ul>
    `;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="btn-row">
        <button class="action-btn primary" id="dsa-next">Step Forward →</button>
        <button class="action-btn" id="dsa-prev">← Step Back</button>
      </div>
      <div class="control-group">
        <div class="control-row"><span class="control-label">Top LeetCode Problems (Click to Solve)</span></div>
        <div class="lc-table" id="dsa-inline-lc"></div>
      </div>
    `;
    document.getElementById("dsa-next").addEventListener("click", () => {
      stepIdx = (stepIdx + 1) % p.visual.steps.length;
      ctx.log(p.visual.steps[stepIdx][2], "info");
      renderStage();
    });
    document.getElementById("dsa-prev").addEventListener("click", () => {
      stepIdx = (stepIdx - 1 + p.visual.steps.length) % p.visual.steps.length;
      renderStage();
    });
    renderProblemList(document.getElementById("dsa-inline-lc"), p.problems, renderStage);
  }

  return {
    id: p.id,
    eyebrow: p.eyebrow,
    title: p.title,
    subtitle: p.subtitle,
    hint: "Step through the pointer/window trace or switch to Read Mode for full template & tricks",
    legend: [
      { color: "#161614", label: "Active Pointer / Boundary" },
      { color: "#2563eb", label: "Active Window / Range" },
    ],
    experiments: [
      { label: "Next Step", run: () => { stepIdx = (stepIdx + 1) % p.visual.steps.length; renderStage(); } },
    ],
    dsaMeta: p,
    mount() { stepIdx = 0; renderControls(); renderStage(); },
    reset() { this.mount(); },
    tick() {},
  };
}

function renderProblemList(container, problems, onToggle) {
  const solved = loadSolved();
  container.innerHTML = problems
    .map((pr) => {
      const done = solved.has(pr.slug);
      return `
        <div class="lc-row ${done ? "solved" : ""}">
          <input type="checkbox" class="lc-check" data-slug="${pr.slug}" ${done ? "checked" : ""} aria-label="Mark ${pr.title} solved" />
          <div class="lc-main">
            <a class="lc-link" href="${LC(pr.slug)}" target="_blank" rel="noopener noreferrer">${pr.title} ↗</a>
            <span class="lc-hint">${pr.hint}</span>
          </div>
          <span class="diff-badge ${pr.diff}">${pr.diff}</span>
        </div>
      `;
    })
    .join("");

  container.querySelectorAll(".lc-check").forEach((cb) => {
    cb.addEventListener("change", () => {
      const s = loadSolved();
      if (cb.checked) s.add(cb.dataset.slug);
      else s.delete(cb.dataset.slug);
      saveSolved(s);
      cb.closest(".lc-row").classList.toggle("solved", cb.checked);
      if (onToggle) onToggle();
    });
  });
}

export function renderDsaReadMode(container, p) {
  const escCode = p.template.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  container.innerHTML = `
    <div class="read-card">
      <h2>How to Spot This Pattern in 30 Seconds <span class="read-tag">RECOGNITION</span></h2>
      <p class="read-prose">${p.howToSpot}</p>
      <div class="trigger-chips">${p.triggers.map((tr) => `<span class="trigger-chip">${tr}</span>`).join("")}</div>
    </div>

    <div class="read-card">
      <h2>Tricks, Invariants &amp; Edge Cases <span class="read-tag">${p.complexity}</span></h2>
      <ul class="guide-list">${p.tricks.map((tr) => `<li>${tr}</li>`).join("")}</ul>
    </div>

    <div class="read-card">
      <h2>Reusable Interview Code Template <span class="read-tag">TEMPLATE</span></h2>
      <div class="read-code-wrap">
        <button class="copy-code-btn" id="btn-copy-code">Copy</button>
        <pre class="read-code">${escCode}</pre>
      </div>
    </div>

    <div class="read-card">
      <h2>Must-Solve LeetCode Problems (${p.problems.length}) <span class="read-tag">LEETCODE TRACKER</span></h2>
      <div class="lc-table" id="dsa-read-lc"></div>
    </div>
  `;

  renderProblemList(document.getElementById("dsa-read-lc"), p.problems);
  const copyBtn = document.getElementById("btn-copy-code");
  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      navigator.clipboard?.writeText(p.template);
      copyBtn.textContent = "Copied!";
      setTimeout(() => (copyBtn.textContent = "Copy"), 1400);
    });
  }
}
