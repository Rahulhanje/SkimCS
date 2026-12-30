import { el, createSvg, drawBox, setMetrics } from "../svgUtils.js";

/* ============================================================
   HLD 16: Storage Engines — B-Tree vs LSM-Tree (DDIA Ch. 3)
   ============================================================ */
export function createStorageEngineConcept(ctx) {
  let state = { engine: "lsm", writes: 0, sstables: 2 };

  function render() {
    const svg = createSvg(ctx.stageContainer);
    if (state.engine === "lsm") {
      drawBox(svg, { x: 55, y: 175, w: 155, h: 76, title: "Write Request", sub: "Sequential Append", accent: "#2563eb" });
      drawBox(svg, { x: 280, y: 95, w: 200, h: 78, title: "WAL (Disk Log)", sub: "Crash Recovery", accent: "#161614" });
      drawBox(svg, { x: 280, y: 245, w: 200, h: 78, title: "MemTable (RAM)", sub: `Red-Black Tree (${state.writes} keys)`, dark: true });
      drawBox(svg, { x: 600, y: 165, w: 270, h: 100, title: `SSTables (${state.sstables} files)`, sub: "Immutable Sorted + Compaction", accent: "#059669", fill: "#f0fdf4" });
      svg.appendChild(el("line", { x1: 215, y1: 200, x2: 275, y2: 140, stroke: "#161614", "stroke-width": 1.8, "marker-end": "url(#arrow-ink)" }));
      svg.appendChild(el("line", { x1: 215, y1: 225, x2: 275, y2: 280, stroke: "#2563eb", "stroke-width": 2, "marker-end": "url(#arrow-cobalt)" }));
      svg.appendChild(el("line", { x1: 485, y1: 275, x2: 595, y2: 225, stroke: "#059669", "stroke-width": 1.8, "stroke-dasharray": "5 4", "marker-end": "url(#arrow-emerald)" }));
    } else {
      drawBox(svg, { x: 375, y: 55, w: 210, h: 66, title: "B-Tree Root Page", sub: "[ 100 | 500 ] (4KB)", dark: true });
      drawBox(svg, { x: 115, y: 215, w: 215, h: 78, title: "Leaf Page [1..99]", sub: "In-place disk update", accent: "#2563eb" });
      drawBox(svg, { x: 375, y: 215, w: 215, h: 78, title: "Leaf Page [100..499]", sub: "O(log N) Read", accent: "#059669", fill: "#f0fdf4" });
      drawBox(svg, { x: 635, y: 215, w: 215, h: 78, title: "Leaf Page [500..999]", sub: "Random I/O Write", accent: "#d97706" });
      [220, 480, 740].forEach((x) => svg.appendChild(el("line", { x1: 480, y1: 125, x2: x, y2: 210, stroke: "#161614", "stroke-width": 1.6, "marker-end": "url(#arrow-ink)" })));
    }

    setMetrics(ctx, [
      { label: "Engine", value: state.engine === "lsm" ? "LSM-TREE" : "B-TREE", tone: "cobalt" },
      { label: "Write Speed", value: state.engine === "lsm" ? "ULTRA FAST" : "MODERATE", tone: state.engine === "lsm" ? "emerald" : "amber" },
      { label: "Read Speed", value: state.engine === "btree" ? "PREDICTABLE" : "BLOOM + SCAN", tone: state.engine === "btree" ? "emerald" : "amber" },
      { label: "Used By", value: state.engine === "lsm" ? "Cassandra/Rocks" : "Postgres/MySQL" },
    ]);
    ctx.guideBody.innerHTML =
      state.engine === "lsm"
        ? `<div class="guide-callout"><strong>LSM-Tree (Cassandra, RocksDB, LevelDB):</strong> Converts random writes into blazing-fast sequential appends (WAL + RAM MemTable -> immutable SSTables). Reads check MemTable + Bloom Filters + SSTables.</div>`
        : `<div class="guide-callout"><strong>B-Tree (PostgreSQL, MySQL InnoDB):</strong> Fixed-size 4KB–16KB pages updated in-place. Predictable O(log N) reads and range queries, ideal for transactional OLTP workloads.</div>`;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group">
        <div class="control-row"><span class="control-label">Database Storage Engine</span></div>
        <div class="segmented-control" id="st-eng">
          <button class="seg-btn ${state.engine === "lsm" ? "active" : ""}" data-e="lsm">LSM-Tree (Write-Heavy)</button>
          <button class="seg-btn ${state.engine === "btree" ? "active" : ""}" data-e="btree">B-Tree (Read/OLTP)</button>
        </div>
      </div>
      <div class="btn-row">
        <button class="action-btn primary" id="st-wr">+ Write Batch (1000 keys)</button>
        ${state.engine === "lsm" ? `<button class="action-btn" id="st-comp">Run Compaction</button>` : ""}
      </div>
    `;
    ctx.controlsBody.querySelectorAll("#st-eng .seg-btn").forEach((b) => b.addEventListener("click", () => { state.engine = b.dataset.e; renderControls(); render(); }));
    document.getElementById("st-wr").addEventListener("click", () => { state.writes += 1000; if (state.writes % 3000 === 0) state.sstables++; ctx.log(`Wrote 1000 keys via ${state.engine.toUpperCase()}`, "ok"); render(); });
    const cp = document.getElementById("st-comp");
    if (cp) cp.addEventListener("click", () => { state.sstables = 1; ctx.log("Compacted SSTables -> merged into 1 sorted file!", "ok"); render(); });
  }

  return {
    id: "hld-storage-engines",
    eyebrow: "HLD 16 — DDIA STORAGE INTERNALS",
    title: "B-Tree vs LSM-Tree",
    subtitle: "Understand why Postgres/MySQL use B-Trees for predictable reads while Cassandra/RocksDB use LSM-Trees for massive write throughput.",
    hint: "Compare LSM-Tree sequential writes & compaction against B-Tree in-place pages",
    legend: [{ color: "#059669", label: "Fast Path" }, { color: "#d97706", label: "Random I/O" }],
    experiments: [{ label: "Compare B-Tree Pages", run: () => { state.engine = "btree"; renderControls(); render(); } }],
    mount() { state = { engine: "lsm", writes: 0, sstables: 2 }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

/* ============================================================
   HLD 17: API Communication (REST, gRPC, WebSockets, SSE)
   ============================================================ */
export function createApiProtocolsConcept(ctx) {
  let state = { proto: "grpc" };
  const META = {
    rest: { title: "REST (HTTP/1.1 + JSON)", sub: "Stateless Req/Res", lat: "~45 ms", dir: "Client -> Server", use: "Public APIs, CRUD, Browser", note: "<strong>REST:</strong> Universal, human-readable JSON, easy HTTP caching. Best for external public APIs." },
    grpc: { title: "gRPC (HTTP/2 + Protobuf)", sub: "Binary Multiplexed", lat: "~6 ms", dir: "Bi-Directional Stream", use: "Internal Microservices", note: "<strong>gRPC:</strong> 5–10x smaller binary Protobuf payloads over multiplexed HTTP/2. Gold standard for internal microservice-to-microservice RPC." },
    ws: { title: "WebSockets (ws://)", sub: "Persistent Full-Duplex", lat: "~15 ms", dir: "Full-Duplex Live", use: "Chat, Trading, Gaming", note: "<strong>WebSockets:</strong> Single persistent TCP socket allowing both client and server to push frames anytime with minimal header overhead." },
    sse: { title: "Server-Sent Events (SSE)", sub: "HTTP One-Way Stream", lat: "~20 ms", dir: "Server -> Client Push", use: "AI Streaming, Live Ticker", note: "<strong>SSE:</strong> Lightweight server-to-client push over standard HTTP with auto-reconnect—used by ChatGPT/LLM token streaming and live stock feeds." },
  };

  function render() {
    const m = META[state.proto];
    const svg = createSvg(ctx.stageContainer);
    drawBox(svg, { x: 95, y: 170, w: 205, h: 90, title: "Client / Caller", sub: m.use, accent: "#2563eb" });
    drawBox(svg, { x: 655, y: 170, w: 215, h: 90, title: "Backend Server", sub: m.sub, dark: true });

    svg.appendChild(el("line", { x1: 305, y1: 202, x2: 650, y2: 202, stroke: "#2563eb", "stroke-width": 2.2, "marker-end": "url(#arrow-cobalt)" }));
    if (state.proto === "ws" || state.proto === "grpc") {
      svg.appendChild(el("line", { x1: 650, y1: 232, x2: 305, y2: 232, stroke: "#059669", "stroke-width": 2.2, "marker-end": "url(#arrow-emerald)" }));
    } else if (state.proto === "sse") {
      svg.appendChild(el("line", { x1: 650, y1: 232, x2: 305, y2: 232, stroke: "#059669", "stroke-width": 2.2, "stroke-dasharray": "6 4", "marker-end": "url(#arrow-emerald)" }));
    }

    const lbl = el("text", { x: 480, y: 185, "text-anchor": "middle", class: "svg-label", "font-size": 13.5 });
    lbl.textContent = m.title;
    svg.appendChild(lbl);

    setMetrics(ctx, [
      { label: "Protocol", value: state.proto.toUpperCase(), tone: "cobalt" },
      { label: "Direction", value: m.dir },
      { label: "Typical Latency", value: m.lat, tone: "emerald" },
    ]);
    ctx.guideBody.innerHTML = `<div class="guide-callout">${m.note}</div>`;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group">
        <div class="control-row"><span class="control-label">Select Communication Protocol</span></div>
        <div class="segmented-control" id="pr-seg">
          ${["rest", "grpc", "ws", "sse"].map((k) => `<button class="seg-btn ${state.proto === k ? "active" : ""}" data-p="${k}">${k.toUpperCase()}</button>`).join("")}
        </div>
      </div>
    `;
    ctx.controlsBody.querySelectorAll("#pr-seg .seg-btn").forEach((b) => b.addEventListener("click", () => { state.proto = b.dataset.p; renderControls(); render(); }));
  }

  return {
    id: "hld-protocols",
    eyebrow: "HLD 17 — NETWORKING & API DESIGN",
    title: "REST, gRPC, WebSockets & SSE",
    subtitle: "Pick the right network protocol for public APIs, internal microservice RPCs, AI token streaming, or real-time chat.",
    hint: "Compare payload directionality and latency across protocols",
    legend: [{ color: "#2563eb", label: "Client -> Server" }, { color: "#059669", label: "Server Push / Stream" }],
    experiments: [{ label: "Compare gRPC vs SSE", run: () => { state.proto = state.proto === "grpc" ? "sse" : "grpc"; renderControls(); render(); } }],
    mount() { state = { proto: "grpc" }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

/* ============================================================
   HLD 18: Snowflake ID Generator & Bloom Filter
   ============================================================ */
export function createSnowflakeBloomConcept(ctx) {
  let state = { mode: "snowflake", seq: 0, bits: [0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0] };

  function render() {
    const svg = createSvg(ctx.stageContainer);
    if (state.mode === "snowflake") {
      const segs = [
        { lbl: "Sign", bits: "1b", w: 58, color: "#8a867c" },
        { lbl: "Timestamp (ms since epoch)", bits: "41 bits (69 yrs)", w: 340, color: "#2563eb" },
        { lbl: "Datacenter", bits: "5 bits", w: 120, color: "#7c3aed" },
        { lbl: "Machine ID", bits: "5 bits", w: 120, color: "#059669" },
        { lbl: `Seq #${state.seq}`, bits: "12 bits (4096/ms)", w: 200, color: "#d97706" },
      ];
      let x = 60;
      segs.forEach((s) => {
        svg.appendChild(el("rect", { x, y: 155, width: s.w - 6, height: 84, rx: 6, fill: s.color }));
        const t1 = el("text", { x: x + (s.w - 6) / 2, y: 192, "text-anchor": "middle", fill: "#ffffff", "font-family": "var(--font-display)", "font-weight": 700, "font-size": 12.5 });
        t1.textContent = s.lbl;
        svg.appendChild(t1);
        const t2 = el("text", { x: x + (s.w - 6) / 2, y: 216, "text-anchor": "middle", fill: "#f4f2ec", "font-family": "var(--font-mono)", "font-size": 10.5 });
        t2.textContent = s.bits;
        svg.appendChild(t2);
        x += s.w;
      });
    } else {
      const lbl = el("text", { x: 480, y: 110, "text-anchor": "middle", class: "svg-label", "font-size": 14 });
      lbl.textContent = "Bloom Filter Bit Array (Probabilistic O(k) Membership)";
      svg.appendChild(lbl);
      state.bits.forEach((b, i) => {
        const x = 90 + i * 65;
        svg.appendChild(el("rect", { x, y: 155, width: 56, height: 74, rx: 5, fill: b ? "#161614" : "#ffffff", stroke: "#161614", "stroke-width": 1.4 }));
        const t = el("text", { x: x + 28, y: 200, "text-anchor": "middle", fill: b ? "#ffffff" : "#8a867c", "font-family": "var(--font-mono)", "font-size": 16, "font-weight": 600 });
        t.textContent = String(b);
        svg.appendChild(t);
      });
    }

    setMetrics(ctx, [
      { label: "Structure", value: state.mode.toUpperCase(), tone: "cobalt" },
      { label: state.mode === "snowflake" ? "Total Size" : "False Negatives", value: state.mode === "snowflake" ? "64-bit INT" : "0% (NEVER)", tone: "emerald" },
      { label: state.mode === "snowflake" ? "Throughput" : "False Positives", value: state.mode === "snowflake" ? "4M IDs/sec/node" : "~1% tunable" },
    ]);
    ctx.guideBody.innerHTML =
      state.mode === "snowflake"
        ? `<div class="guide-callout"><strong>Twitter Snowflake:</strong> Generates globally unique, <strong>roughly time-sortable</strong> 64-bit IDs across thousands of nodes with zero central DB coordination!</div>`
        : `<div class="guide-callout"><strong>Bloom Filter:</strong> Tiny bit-array using <code>k</code> hash functions. Answers <strong>"Definitely NOT in set"</strong> (0% false negatives) or <strong>"Probably in set"</strong>—used by Cassandra SSTables &amp; Chrome Safe Browsing.</div>`;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group">
        <div class="control-row"><span class="control-label">Distributed Primitive</span></div>
        <div class="segmented-control" id="sb-mode">
          <button class="seg-btn ${state.mode === "snowflake" ? "active" : ""}" data-m="snowflake">Snowflake 64-bit ID</button>
          <button class="seg-btn ${state.mode === "bloom" ? "active" : ""}" data-m="bloom">Bloom Filter</button>
        </div>
      </div>
      <div class="btn-row">
        <button class="action-btn primary" id="sb-act">${state.mode === "snowflake" ? "Generate Next ID" : "Insert Random Key (Set 3 Bits)"}</button>
      </div>
    `;
    ctx.controlsBody.querySelectorAll("#sb-mode .seg-btn").forEach((b) => b.addEventListener("click", () => { state.mode = b.dataset.m; renderControls(); render(); }));
    document.getElementById("sb-act").addEventListener("click", () => {
      if (state.mode === "snowflake") { state.seq++; ctx.log(`Generated Snowflake ID seq=${state.seq}`, "ok"); }
      else { for (let i = 0; i < 3; i++) state.bits[Math.floor(Math.random() * state.bits.length)] = 1; ctx.log("Hashed key -> flipped k=3 bits to 1", "ok"); }
      render();
    });
  }

  return {
    id: "hld-snowflake-bloom",
    eyebrow: "HLD 18 — DISTRIBUTED PRIMITIVES",
    title: "Snowflake ID & Bloom Filter",
    subtitle: "Generate coordination-free 64-bit sortable IDs at millions/sec, and prevent wasted disk reads with probabilistic Bloom Filters.",
    hint: "Switch between Snowflake bit layout and Bloom Filter bit array",
    legend: [{ color: "#2563eb", label: "Timestamp Bits" }, { color: "#161614", label: "Set Bloom Bit (1)" }],
    experiments: [{ label: "Inspect Bloom Filter", run: () => { state.mode = "bloom"; renderControls(); render(); } }],
    mount() { state = { mode: "snowflake", seq: 0, bits: [0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0] }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

/* ============================================================
   HLD 19: Typeahead / Search Autocomplete (Trie + Top-K)
   ============================================================ */
export function createTypeaheadConcept(ctx) {
  const DATA = { s: ["skimcs", "system design", "stripe"], sy: ["system design", "sync lock", "skimcs"], sys: ["system design", "syscall", "sysadmin"] };
  let state = { prefix: "sy" };

  function render() {
    const svg = createSvg(ctx.stageContainer);
    drawBox(svg, { x: 60, y: 175, w: 185, h: 80, title: `Query: "${state.prefix}"`, sub: "Debounced (150ms)", accent: "#2563eb" });
    drawBox(svg, { x: 350, y: 160, w: 230, h: 110, title: `Trie Node ["${state.prefix}"]`, sub: "Pre-cached Top-K List", dark: true });
    const hits = DATA[state.prefix] || [];
    hits.forEach((h, i) => {
      drawBox(svg, { x: 685, y: 80 + i * 105, w: 215, h: 66, title: `#${i + 1} ${h}`, sub: "O(len) lookup (<15ms)", accent: "#059669", fill: "#f0fdf4" });
      svg.appendChild(el("line", { x1: 585, y1: 215, x2: 680, y2: 113 + i * 105, stroke: "#059669", "stroke-width": 1.8, "marker-end": "url(#arrow-emerald)" }));
    });
    svg.appendChild(el("line", { x1: 250, y1: 215, x2: 345, y2: 215, stroke: "#2563eb", "stroke-width": 2, "marker-end": "url(#arrow-cobalt)" }));

    setMetrics(ctx, [
      { label: "Prefix", value: `"${state.prefix}"`, tone: "cobalt" },
      { label: "Lookup Time", value: "O(L) ~12ms", tone: "emerald" },
      { label: "Optimization", value: "TOP-K AT NODE" },
    ]);
    ctx.guideBody.innerHTML = `<div class="guide-callout"><strong>Trie + Precomputed Top-K:</strong> Never traverse the whole subtree per keystroke! Cache the Top-5 most frequent queries directly on each Trie node, rebuilt offline via MapReduce/Spark logs.</div>`;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="segmented-control" id="ta-pre">
        ${["s", "sy", "sys"].map((p) => `<button class="seg-btn ${state.prefix === p ? "active" : ""}" data-p="${p}">Type "${p}"</button>`).join("")}
      </div>
    `;
    ctx.controlsBody.querySelectorAll("#ta-pre .seg-btn").forEach((b) => b.addEventListener("click", () => { state.prefix = b.dataset.p; renderControls(); render(); }));
  }

  return {
    id: "hld-typeahead",
    eyebrow: "HLD 19 — CASE STUDY VI",
    title: "Search Autocomplete (Typeahead)",
    subtitle: "Return top-K search suggestions in under 20ms using distributed Tries, client debouncing, and offline aggregation.",
    hint: "Type prefixes 's', 'sy', 'sys' to inspect cached Trie nodes",
    legend: [{ color: "#059669", label: "Cached Top-K Suggestion" }],
    experiments: [{ label: "Type 'sys'", run: () => { state.prefix = "sys"; renderControls(); render(); } }],
    mount() { state = { prefix: "sy" }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

/* ============================================================
   HLD 20: Web Crawler & Search Index
   ============================================================ */
export function createWebCrawlerConcept(ctx) {
  let state = { crawled: 12, deduped: 4 };
  function crawlStep() {
    state.crawled += 3;
    state.deduped += 2;
    ctx.log("Fetched 3 pages -> Bloom Filter skipped 2 duplicate URLs", "ok");
    render();
  }
  function render() {
    const svg = createSvg(ctx.stageContainer);
    const stages = [
      { x: 40, t: "URL Frontier", s: "Politeness + Priority" },
      { x: 265, t: "HTML Fetchers", s: "DNS Cache + Robots.txt", dark: true },
      { x: 495, t: "Bloom Dedup", s: `Skipped ${state.deduped} dupes` },
      { x: 725, t: "Inverted Index", s: `${state.crawled} pages indexed` },
    ];
    stages.forEach((st, i) => {
      drawBox(svg, { x: st.x, y: 175, w: 190, h: 86, title: st.t, sub: st.s, dark: st.dark, accent: i === 3 ? "#059669" : "#2563eb" });
      if (i < 3) svg.appendChild(el("line", { x1: st.x + 194, y1: 218, x2: stages[i + 1].x - 5, y2: 218, stroke: "#161614", "stroke-width": 1.8, "marker-end": "url(#arrow-ink)" }));
    });
    setMetrics(ctx, [
      { label: "Pages Indexed", value: state.crawled, tone: "emerald" },
      { label: "Dupes Skipped", value: state.deduped, tone: "cobalt" },
      { label: "Politeness", value: "1 REQ / HOST" },
    ]);
    ctx.guideBody.innerHTML = `<div class="guide-callout"><strong>Politeness &amp; Deduplication:</strong> Route URLs of the same domain to one queue (never DDoS a single site!), use SimHash for near-duplicate HTML, and a Bloom Filter for URL-seen checks.</div>`;
  }
  function renderControls() {
    ctx.controlsBody.innerHTML = `<div class="btn-row"><button class="action-btn primary" id="wc-step">Run Crawl Batch (+3 URLs)</button></div>`;
    document.getElementById("wc-step").addEventListener("click", crawlStep);
  }
  return {
    id: "hld-web-crawler",
    eyebrow: "HLD 20 — CASE STUDY VII",
    title: "Web Crawler & Search Engine",
    subtitle: "Crawl billions of web pages politely without infinite spider traps, duplicate fetches, or overwhelming target hosts.",
    hint: "Run a crawl batch to trace Frontier -> Fetcher -> Dedup -> Index",
    legend: [{ color: "#2563eb", label: "Crawl Pipeline" }, { color: "#059669", label: "Search Index" }],
    experiments: [{ label: "Crawl +3 Pages", run: () => crawlStep() }],
    mount() { state = { crawled: 12, deduped: 4 }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

/* ============================================================
   HLD 21: Payment System (Idempotency & Double-Entry Ledger)
   ============================================================ */
export function createPaymentSystemConcept(ctx) {
  let state = { chargedCount: 1, retriesBlocked: 0, ledgerBal: 100 };

  function retryPayment() {
    state.retriesBlocked++;
    ctx.log("Duplicate Idempotency-Key detected! Returned cached 200 (0 double-charge!)", "ok");
    render();
  }

  function render() {
    const svg = createSvg(ctx.stageContainer);
    drawBox(svg, { x: 45, y: 175, w: 185, h: 86, title: "Checkout Client", sub: "Key: idem_8842a", accent: "#2563eb" });
    drawBox(svg, { x: 295, y: 165, w: 215, h: 106, title: "Payment Service", sub: `Idempotency Check (${state.retriesBlocked} dupes)`, dark: true });
    drawBox(svg, { x: 590, y: 95, w: 290, h: 86, title: "Double-Entry Ledger", sub: `Buyer -$${state.ledgerBal} | Merchant +$${state.ledgerBal}`, accent: "#059669", fill: "#f0fdf4" });
    drawBox(svg, { x: 590, y: 255, w: 290, h: 86, title: "External PSP (Stripe)", sub: `Charged exactly ${state.chargedCount}x`, accent: "#2563eb" });

    svg.appendChild(el("line", { x1: 235, y1: 218, x2: 290, y2: 218, stroke: "#2563eb", "stroke-width": 2, "marker-end": "url(#arrow-cobalt)" }));
    svg.appendChild(el("line", { x1: 515, y1: 195, x2: 585, y2: 140, stroke: "#059669", "stroke-width": 1.8, "marker-end": "url(#arrow-emerald)" }));
    svg.appendChild(el("line", { x1: 515, y1: 240, x2: 585, y2: 295, stroke: "#2563eb", "stroke-width": 1.8, "marker-end": "url(#arrow-cobalt)" }));

    setMetrics(ctx, [
      { label: "PSP Charges", value: `${state.chargedCount}x (EXACT)`, tone: "emerald" },
      { label: "Retries Blocked", value: state.retriesBlocked, tone: "cobalt" },
      { label: "Ledger Sum", value: "$0 (BALANCED)", tone: "emerald" },
    ]);
    ctx.guideBody.innerHTML = `<div class="guide-callout"><strong>Exactly-Once Payments:</strong> Require a client-generated <code>Idempotency-Key</code> (unique DB constraint) so network retries never double-charge, and record every dollar in an append-only <strong>Double-Entry Ledger</strong> (debits + credits == 0).</div>`;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="btn-row">
        <button class="action-btn primary" id="pay-retry">Simulate Network Timeout Retry</button>
      </div>
    `;
    document.getElementById("pay-retry").addEventListener("click", retryPayment);
  }

  return {
    id: "hld-payment-system",
    eyebrow: "HLD 21 — CASE STUDY VIII (FINTECH)",
    title: "Payment System & Ledger",
    subtitle: "Guarantee zero double-charges under flaky mobile networks using Idempotency Keys, Double-Entry Ledgers, and PSP reconciliation.",
    hint: "Simulate repeated timeout retries and confirm PSP is charged only once",
    legend: [{ color: "#059669", label: "Balanced Ledger" }, { color: "#2563eb", label: "Idempotent PSP Call" }],
    experiments: [{ label: "Simulate 3 Network Retries", run: () => { retryPayment(); retryPayment(); retryPayment(); } }],
    mount() { state = { chargedCount: 1, retriesBlocked: 0, ledgerBal: 100 }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}
