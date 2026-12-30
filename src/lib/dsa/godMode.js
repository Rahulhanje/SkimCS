import { el, createSvg, drawBox, setMetrics } from "../svgUtils.js";

const DECISION_TREE = {
  root: {
    question: "What does the problem input or goal look like?",
    branches: [
      { id: "sorted", label: "Sorted / Monotonic", sub: "or 'Min the Max'" },
      { id: "subarray", label: "Subarray / Substring", sub: "contiguous range" },
      { id: "tree_graph", label: "Tree / Graph / Grid", sub: "nodes, edges, 2D" },
      { id: "topk_order", label: "Top-K / Intervals / Next>", sub: "ordering & peaks" },
      { id: "choices", label: "Ways / Min-Max / All", sub: "DP or Backtracking" },
      { id: "linked_bits", label: "Linked List / Bits / Trie", sub: "pointers & prefixes" },
    ],
  },
  sorted: {
    question: "Sorted or Monotonic — what is being asked?",
    outcomes: [
      { cond: "Find pair / triplet sum or in-place squeeze", algo: "Two Pointers", complexity: "O(N)", targetId: "dsa-two-pointers" },
      { cond: "Find target, rotated min, or 'Minimize the Maximum'", algo: "Binary Search / Answer Space", complexity: "O(log N) / O(N log M)", targetId: "dsa-binary-search" },
    ],
  },
  subarray: {
    question: "Contiguous Subarray / Substring — check for negatives!",
    outcomes: [
      { cond: "All positive / char counts (longest/shortest valid)", algo: "Sliding Window", complexity: "O(N)", targetId: "dsa-sliding-window" },
      { cond: "Has NEGATIVES + 'sum == K' or range sum queries", algo: "Prefix Sum + HashMap", complexity: "O(N)", targetId: "dsa-prefix-sum" },
      { cond: "Duplicate check, anagrams, or unsorted Two Sum", algo: "HashMap / HashSet", complexity: "O(N)", targetId: "dsa-hashmap" },
    ],
  },
  tree_graph: {
    question: "Tree / Graph / 2D Grid — what kind of path or order?",
    outcomes: [
      { cond: "Tree depth, diameter, LCA, or level-by-level view", algo: "Tree DFS / Level BFS", complexity: "O(N)", targetId: "dsa-trees" },
      { cond: "Unweighted shortest path, islands, or prerequisites", algo: "BFS / Kahn's Topo Sort / DSU", complexity: "O(V + E)", targetId: "dsa-graphs" },
      { cond: "Positive weighted shortest path / min effort", algo: "Dijkstra (Min-Heap)", complexity: "O(E log V)", targetId: "dsa-shortest-path" },
    ],
  },
  topk_order: {
    question: "Peaks, Scheduling, or Top-K?",
    outcomes: [
      { cond: "'Next greater / smaller', daily temps, histogram area", algo: "Monotonic Stack / Deque", complexity: "O(N)", targetId: "dsa-monotonic-stack" },
      { cond: "Kth largest, Top-K frequent, Merge K, live Median", algo: "Heaps (Min/Max / Two Heaps)", complexity: "O(N log K)", targetId: "dsa-heaps" },
      { cond: "Overlapping [start, end] meetings or Jump Game", algo: "Greedy & Merge Intervals", complexity: "O(N log N)", targetId: "dsa-greedy-intervals" },
    ],
  },
  choices: {
    question: "Decision Tree — check the constraint N!",
    outcomes: [
      { cond: "N <= 20 AND asks for ALL subsets / permutations / boards", algo: "Backtracking", complexity: "O(2^N) / O(N!)", targetId: "dsa-backtracking" },
      { cond: "Count ways / Min-Max cost + overlapping subproblems", algo: "Dynamic Programming (1D/2D)", complexity: "O(States × Trans)", targetId: "dsa-dp" },
    ],
  },
  linked_bits: {
    question: "Pointer, Prefix, or Bitwise Puzzle?",
    outcomes: [
      { cond: "Cycle detection, middle node, duplicate in 1..N (O(1))", algo: "Fast & Slow Pointers", complexity: "O(N), O(1)", targetId: "dsa-fast-slow" },
      { cond: "Reverse in-place, merge lists, remove Nth from end", algo: "Linked List + Dummy Node", complexity: "O(N), O(1)", targetId: "dsa-linked-list" },
      { cond: "Prefix search / Word Search II / 'all twice except one'", algo: "Trie or XOR Bit Tricks", complexity: "O(L) / O(N)", targetId: "dsa-trie-bits" },
    ],
  },
};

const CONSTRAINTS = [
  { n: "N <= 12", bigO: "O(N!)", patterns: "Backtracking (Permutations, N-Queens, TSP)" },
  { n: "N <= 20", bigO: "O(2^N)", patterns: "Backtracking (Subsets / Combinations) or Bitmask DP" },
  { n: "N <= 500", bigO: "O(N^3)", patterns: "Floyd-Warshall, Interval DP, 3D DP" },
  { n: "N <= 5,000", bigO: "O(N^2)", patterns: "2D DP (LCS, Edit Distance), Nested Loops" },
  { n: "N <= 10^5", bigO: "O(N log N) or O(N)", patterns: "Two Pointers, Sliding Window, Heap, Binary Search, Monotonic Stack, Greedy, Graphs" },
  { n: "N >= 10^9", bigO: "O(log N) or O(1)", patterns: "Binary Search on Answer, Math Formula, Bit Manipulation" },
];

const SIGNALS = [
  ["Sorted array + pair/triplet sum", "Two Pointers"],
  ["'Minimize the maximum' / 'Maximize the minimum'", "Binary Search on Answer"],
  ["Contiguous subarray + NO negatives", "Sliding Window"],
  ["Contiguous subarray + WITH negatives + sum == K", "Prefix Sum + HashMap (seed {0:1})"],
  ["'Next greater / smaller' or Histogram / Spans", "Monotonic Stack (store indices!)"],
  ["Sliding Window Maximum", "Monotonic Decreasing Deque"],
  ["Cycle or Midpoint in Linked List (O(1) space)", "Fast & Slow Pointers (Floyd)"],
  ["Kth largest / Top K / Merge K / Live Median", "Heap (Min-Heap size K / Two Heaps)"],
  ["Unweighted shortest path or grid flood-fill", "BFS Queue (Multi-source if multiple starts)"],
  ["Weighted shortest path (positive weights)", "Dijkstra (Min-Heap)"],
  ["Weighted shortest path (negative weights or <= K stops)", "Bellman-Ford"],
  ["Course prerequisites / build order / cycle in DAG", "Kahn's Topological Sort (indegree == 0)"],
  ["Dynamic connected components / redundant edge", "Union-Find (DSU with path compression)"],
  ["Generate ALL subsets / permutations (N <= 20)", "Backtracking (choose -> recurse -> undo)"],
  ["Count ways / Min-Max cost where Greedy fails", "Dynamic Programming (Memo -> Tabulate)"],
  ["Overlapping [start, end] meetings / intervals", "Sort by Start (merge) or End (max count)"],
  ["Dictionary prefix / wildcard '.' word search", "Trie (Prefix Tree)"],
  ["'Every number appears twice except one'", "XOR Bit Manipulation (a ^ a = 0)"],
];

export function createGodModeDsaConcept(ctx, onJumpPattern) {
  let state = { branch: "root", constraintIdx: 4 };

  function render() {
    const svg = createSvg(ctx.stageContainer);

    if (state.branch === "root") {
      drawBox(svg, { x: 320, y: 24, w: 320, h: 64, title: "RANDOM DSA PROBLEM", sub: "Step 1: Click what the problem gives/asks", dark: true });

      DECISION_TREE.root.branches.forEach((b, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const x = 60 + col * 295;
        const y = 148 + row * 130;
        svg.appendChild(el("line", { x1: 480, y1: 90, x2: x + 125, y2: y - 4, stroke: "#c4bfb2", "stroke-width": 1.5, "marker-end": "url(#arrow-muted)" }));
        const g = drawBox(svg, { x, y, w: 250, h: 86, title: b.label, sub: b.sub, accent: "#2563eb", fill: "#ffffff", clickable: true });
        g.addEventListener("click", () => {
          state.branch = b.id;
          ctx.log(`Branch selected: ${b.label}`, "info");
          renderControls();
          render();
        });
      });
    } else {
      const node = DECISION_TREE[state.branch];
      const backBtn = drawBox(svg, { x: 40, y: 26, w: 120, h: 42, title: "← All Roots", accent: "#161614", clickable: true });
      backBtn.addEventListener("click", () => { state.branch = "root"; renderControls(); render(); });

      drawBox(svg, { x: 240, y: 22, w: 500, h: 60, title: node.question, sub: "Click any matching outcome to open that pattern!", dark: true });

      node.outcomes.forEach((o, i) => {
        const y = 122 + i * 102;
        svg.appendChild(el("line", { x1: 490, y1: 84, x2: 260, y2: y + 36, stroke: "#c4bfb2", "stroke-width": 1.5 }));
        drawBox(svg, { x: 60, y, w: 430, h: 74, title: o.cond, sub: "IF YOU SEE THIS SIGNAL", accent: "#c4bfb2", fill: "#faf9f5" });
        svg.appendChild(el("line", { x1: 495, y1: y + 37, x2: 565, y2: y + 37, stroke: "#059669", "stroke-width": 2.2, "marker-end": "url(#arrow-emerald)" }));
        const targetBox = drawBox(svg, { x: 572, y, w: 330, h: 74, title: `${o.algo}  →`, sub: `Complexity: ${o.complexity}  (click to study)`, accent: "#059669", fill: "#f0fdf4", clickable: true });
        targetBox.addEventListener("click", () => {
          if (onJumpPattern) onJumpPattern(o.targetId);
        });
      });
    }

    const c = CONSTRAINTS[state.constraintIdx];
    setMetrics(ctx, [
      { label: "Constraint", value: c.n, tone: "cobalt" },
      { label: "Target Big-O", value: c.bigO, tone: "emerald" },
      { label: "Decoder Step", value: state.branch === "root" ? "STEP 1 / 2" : "MATCHED!" },
    ]);

    ctx.guideBody.innerHTML = `
      <div class="guide-callout"><strong>Constraint Rule (${c.n} → ${c.bigO}):</strong> ${c.patterns}</div>
      <ul class="guide-list">
        <li><strong>The 30-Second Interview Formula:</strong> (1) Check <code>N</code> constraints first to eliminate impossible Big-Os. (2) Scan for trigger words (sorted, contiguous, Kth, shortest, all ways). (3) Follow the flowchart above!</li>
        <li><strong>Switch to Read Mode (press M)</strong> for the complete 18-Row Master Signal Table &amp; 5-Minute Stuck-Recovery Protocol.</li>
      </ul>
    `;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group">
        <div class="control-row"><span class="control-label">Constraint-to-Pattern Decoder (Click N from Problem Statement)</span></div>
        <div class="segmented-control" id="gm-const">
          ${CONSTRAINTS.map((c, i) => `<button class="seg-btn ${state.constraintIdx === i ? "active" : ""}" data-i="${i}">${c.n}</button>`).join("")}
        </div>
      </div>
      <div class="btn-row">
        <button class="action-btn ${state.branch === "root" ? "primary" : ""}" id="gm-root">Reset Flowchart to Root</button>
      </div>
    `;
    ctx.controlsBody.querySelectorAll("#gm-const .seg-btn").forEach((b) =>
      b.addEventListener("click", () => {
        state.constraintIdx = Number(b.dataset.i);
        ctx.log(`${CONSTRAINTS[state.constraintIdx].n} -> ${CONSTRAINTS[state.constraintIdx].bigO}`, "info");
        renderControls();
        render();
      })
    );
    document.getElementById("gm-root").addEventListener("click", () => { state.branch = "root"; renderControls(); render(); });
  }

  return {
    id: "dsa-god-mode",
    eyebrow: "DSA 17 — MASTER INTERVIEW CHEATSHEET",
    title: "GOD-Level Pattern Decoder",
    subtitle: "Got a completely random unseen problem? Use this interactive decision flowchart, constraint decoder, and 18-signal lookup table to lock onto the exact algorithm in under 30 seconds.",
    hint: "Click any input branch in the flowchart -> click the green result to jump straight to that pattern",
    legend: [
      { color: "#2563eb", label: "Decision Branch" },
      { color: "#059669", label: "Guaranteed Pattern Match" },
    ],
    experiments: [
      { label: "Decode Subarray Problem", run: () => { state.branch = "subarray"; renderControls(); render(); } },
      { label: "Decode Graph Problem", run: () => { state.branch = "tree_graph"; renderControls(); render(); } },
      { label: "Decode N <= 20", run: () => { state.constraintIdx = 1; state.branch = "choices"; renderControls(); render(); } },
    ],
    isGodMode: true,
    mount() { state = { branch: "root", constraintIdx: 4 }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

export function renderGodModeReadMode(container) {
  container.innerHTML = `
    <div class="read-card">
      <h2>Step 1: Check Input Constraints First (The #1 Giveaway) <span class="read-tag">BIG-O DECODER</span></h2>
      <p class="read-prose">Before writing a single line of code, read the bottom of the LeetCode prompt for <code>N</code>. Modern judges run ~<strong>10^8 operations/sec</strong>—the constraint immediately tells you which algorithms are even legal!</p>
      <div class="lc-table">
        ${CONSTRAINTS.map(
          (c) => `
          <div class="lc-row">
            <span class="diff-badge Easy" style="grid-column:1/2;width:max-content">${c.n}</span>
            <div class="lc-main" style="margin-left:52px">
              <strong style="font-size:13px">${c.bigO}</strong>
              <span class="lc-hint">${c.patterns}</span>
            </div>
            <span></span>
          </div>`
        ).join("")}
      </div>
    </div>

    <div class="read-card">
      <h2>Step 2: "If You See X → Definitely Use Y" Master Table <span class="read-tag">18 SIGNALS</span></h2>
      <div class="lc-table">
        ${SIGNALS.map(
          ([sig, pat], i) => `
          <div class="lc-row" style="grid-template-columns: 28px 1fr auto;">
            <span style="font-family:var(--font-mono);font-size:11px;color:var(--ink-muted)">${String(i + 1).padStart(2, "0")}</span>
            <span style="font-size:13px;color:var(--ink)">${sig}</span>
            <span class="trigger-chip" style="margin:0;font-weight:600">${pat}</span>
          </div>`
        ).join("")}
      </div>
    </div>

    <div class="read-card">
      <h2>Step 3: 5-Minute Stuck-Recovery Protocol <span class="read-tag">INTERVIEW SAVER</span></h2>
      <ul class="guide-list">
        <li><strong>1. State Brute Force in 60 seconds:</strong> Never sit silent. Say the O(N^2) or O(2^N) brute force out loud—then ask: <em>"Where is the repeated work?"</em></li>
        <li><strong>2. Does Sorting help?</strong> If order doesn't matter, sorting in O(N log N) unlocks Two Pointers, Binary Search, and Greedy Intervals instantly.</li>
        <li><strong>3. Can a Data Structure replace an inner loop?</strong> Inner scan for complement → <code>HashMap</code>. Inner scan for min/max → <code>Heap</code>. Inner scan for next greater → <code>Monotonic Stack</code>.</li>
        <li><strong>4. Try working BACKWARDS:</strong> Start from the end of the array, or from destination to source (Multi-Source BFS from oceans/rotten oranges, or DP from right to left).</li>
        <li><strong>5. Greedy vs DP sanity check:</strong> Try breaking your Greedy idea with a tiny 3-element counterexample (e.g., coins <code>[1,3,4]</code> for target <code>6</code>). If a counterexample breaks Greedy, it's <strong>DP</strong>!</li>
        <li><strong>6. Always check 4 Edge Cases before submitting:</strong> Empty input / <code>N=1</code>, all duplicates, negative numbers / zeros, and 32-bit integer overflow (use <code>long</code>).</li>
      </ul>
    </div>
  `;
}
