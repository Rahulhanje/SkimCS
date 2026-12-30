import { el, createSvg, drawBox, setMetrics } from "../svgUtils.js";

/* ============================================================
   HLD 04: Consistent Hashing Ring
   ============================================================ */
export function createConsistentHashingConcept(ctx) {
  const COLORS = ["#2563eb", "#059669", "#d97706", "#7c3aed", "#dc2626"];
  let state = { nodes: [30, 150, 270], vnodes: false, keys: [15, 65, 110, 175, 220, 260, 310, 345], moved: 0 };

  function getRingPoints() {
    const pts = [];
    state.nodes.forEach((deg, idx) => {
      pts.push({ deg, nodeIdx: idx, label: `N${idx + 1}` });
      if (state.vnodes) {
        pts.push({ deg: (deg + 120) % 360, nodeIdx: idx, label: `N${idx + 1}v` });
        pts.push({ deg: (deg + 240) % 360, nodeIdx: idx, label: `N${idx + 1}v` });
      }
    });
    return pts.sort((a, b) => a.deg - b.deg);
  }

  function ownerOf(keyDeg, pts) {
    return pts.find((p) => p.deg >= keyDeg) || pts[0];
  }

  function render() {
    const svg = createSvg(ctx.stageContainer);
    const cx = 480, cy = 220, r = 158;
    svg.appendChild(el("circle", { cx, cy, r, fill: "none", stroke: "#c4bfb2", "stroke-width": 2.2, "stroke-dasharray": "6 4" }));

    const pts = getRingPoints();
    const counts = new Array(state.nodes.length).fill(0);

    // Draw keys
    state.keys.forEach((kDeg, i) => {
      const own = ownerOf(kDeg, pts);
      counts[own.nodeIdx]++;
      const rad = ((kDeg - 90) * Math.PI) / 180;
      const kx = cx + Math.cos(rad) * (r - 22);
      const ky = cy + Math.sin(rad) * (r - 22);
      svg.appendChild(el("circle", { cx: kx, cy: ky, r: 6, fill: COLORS[own.nodeIdx % COLORS.length], stroke: "#ffffff", "stroke-width": 1.5 }));
      const kt = el("text", { x: kx, y: ky - 10, "text-anchor": "middle", class: "svg-muted", "font-size": 9.5 });
      kt.textContent = `k${i + 1}`;
      svg.appendChild(kt);
    });

    // Draw ring nodes
    pts.forEach((p) => {
      const rad = ((p.deg - 90) * Math.PI) / 180;
      const nx = cx + Math.cos(rad) * r;
      const ny = cy + Math.sin(rad) * r;
      svg.appendChild(el("circle", { cx: nx, cy: ny, r: p.label.endsWith("v") ? 8 : 13, fill: COLORS[p.nodeIdx % COLORS.length], stroke: "#161614", "stroke-width": 1.5 }));
      const nt = el("text", { x: nx, y: ny + 3.5, "text-anchor": "middle", fill: "#ffffff", "font-family": "var(--font-mono)", "font-size": p.label.endsWith("v") ? 8 : 10, "font-weight": 600 });
      nt.textContent = p.label;
      svg.appendChild(nt);
    });

    const center = el("text", { x: cx, y: cy - 4, "text-anchor": "middle", class: "svg-label", "font-size": 14 });
    center.textContent = "Hash Ring (0..360°)";
    svg.appendChild(center);
    const sub = el("text", { x: cx, y: cy + 16, "text-anchor": "middle", class: "svg-sub", "font-size": 11 });
    sub.textContent = state.vnodes ? "Virtual Nodes: 3x per server" : "Clockwise key -> next node";
    svg.appendChild(sub);

    const maxLoad = Math.max(...counts);
    const minLoad = Math.min(...counts);
    setMetrics(ctx, [
      { label: "Nodes", value: state.nodes.length, tone: "cobalt" },
      { label: "Virtual Nodes", value: state.vnodes ? "ON (3x)" : "OFF" },
      { label: "Key Skew", value: `${minLoad}–${maxLoad} keys`, tone: maxLoad - minLoad <= 2 ? "emerald" : "amber" },
      { label: "Keys Remapped", value: state.moved },
    ]);

    ctx.guideBody.innerHTML = `
      <div class="guide-callout"><strong>Why Consistent Hashing?</strong> Standard <code>hash(key) % N</code> remaps nearly 100% of keys when a server joins or dies. A hash ring only remaps <strong>K / N</strong> keys—and <strong>Virtual Nodes</strong> eliminate uneven hotspots.</div>
      <ul class="guide-list"><li><strong>Used by:</strong> DynamoDB, Apache Cassandra, Discord, Akamai CDN.</li></ul>
    `;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="btn-row">
        <button class="action-btn primary" id="ch-add">+ Add Node</button>
        <button class="action-btn danger" id="ch-rem">- Remove Node</button>
        <button class="action-btn" id="ch-vnodes">Virtual Nodes: ${state.vnodes ? "ON" : "OFF"}</button>
      </div>
    `;
    document.getElementById("ch-add").addEventListener("click", () => {
      if (state.nodes.length >= 5) return;
      state.nodes.push(Math.floor(Math.random() * 340 + 10));
      state.moved = Math.ceil(state.keys.length / state.nodes.length);
      ctx.log(`Added Node N${state.nodes.length} — only ~${state.moved} keys moved`, "ok");
      render();
    });
    document.getElementById("ch-rem").addEventListener("click", () => {
      if (state.nodes.length <= 2) return;
      state.nodes.pop();
      state.moved = Math.ceil(state.keys.length / (state.nodes.length + 1));
      ctx.log(`Removed node — clockwise neighbor absorbed keys`, "warn");
      render();
    });
    document.getElementById("ch-vnodes").addEventListener("click", () => {
      state.vnodes = !state.vnodes;
      ctx.log(`Virtual nodes ${state.vnodes ? "enabled (balanced)" : "disabled"}`, "info");
      renderControls(); render();
    });
  }

  return {
    id: "hld-consistent-hashing",
    eyebrow: "HLD 04 — DISTRIBUTED PARTITIONING",
    title: "Consistent Hashing",
    subtitle: "Map servers and keys onto a circular hash ring so scaling nodes up or down moves only a minimal fraction of keys.",
    hint: "Add/remove nodes and toggle Virtual Nodes to see load balance",
    legend: [{ color: "#2563eb", label: "Node N1" }, { color: "#059669", label: "Node N2" }, { color: "#d97706", label: "Node N3" }],
    experiments: [{ label: "Enable Virtual Nodes", run: () => { state.vnodes = true; renderControls(); render(); } }],
    mount() { state = { nodes: [30, 150, 270], vnodes: false, keys: [15, 65, 110, 175, 220, 260, 310, 345], moved: 0 }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

/* ============================================================
   HLD 05: Database Sharding & Replication
   ============================================================ */
export function createShardingReplicationConcept(ctx) {
  let state = { mode: "replication", primaryVer: 1, replica1Ver: 1, replica2Ver: 1, lagMs: 120, shardMode: "hash", shards: [4, 4, 4] };

  function render() {
    const svg = createSvg(ctx.stageContainer);
    if (state.mode === "replication") {
      drawBox(svg, { x: 75, y: 185, w: 155, h: 72, title: "App Service", sub: "Writes -> Primary", accent: "#2563eb" });
      drawBox(svg, { x: 350, y: 175, w: 200, h: 92, title: "Primary DB (Leader)", sub: `version v${state.primaryVer} (R/W)`, dark: true });
      svg.appendChild(el("line", { x1: 235, y1: 221, x2: 345, y2: 221, stroke: "#2563eb", "stroke-width": 2, "marker-end": "url(#arrow-cobalt)" }));

      const r1Stale = state.replica1Ver < state.primaryVer;
      const r2Stale = state.replica2Ver < state.primaryVer;
      drawBox(svg, { x: 675, y: 90, w: 215, h: 86, title: "Read Replica 1", sub: `v${state.replica1Ver} ${r1Stale ? "(REPLICATING...)" : "(SYNCED)"}`, accent: r1Stale ? "#d97706" : "#059669", fill: r1Stale ? "#fffbeb" : "#f0fdf4" });
      drawBox(svg, { x: 675, y: 265, w: 215, h: 86, title: "Read Replica 2", sub: `v${state.replica2Ver} ${r2Stale ? "(LAG STALE!)" : "(SYNCED)"}`, accent: r2Stale ? "#d97706" : "#059669", fill: r2Stale ? "#fffbeb" : "#f0fdf4" });

      svg.appendChild(el("line", { x1: 555, y1: 205, x2: 670, y2: 135, stroke: "#059669", "stroke-width": 1.8, "stroke-dasharray": "5 4", "marker-end": "url(#arrow-emerald)" }));
      svg.appendChild(el("line", { x1: 555, y1: 238, x2: 670, y2: 305, stroke: "#059669", "stroke-width": 1.8, "stroke-dasharray": "5 4", "marker-end": "url(#arrow-emerald)" }));
    } else {
      drawBox(svg, { x: 75, y: 185, w: 175, h: 74, title: "Shard Router", sub: state.shardMode === "hash" ? "hash(userId) % 3" : "Range (A-I, J-R, S-Z)", dark: true });
      state.shards.forEach((cnt, i) => {
        const y = 75 + i * 115;
        const hot = cnt >= 8;
        drawBox(svg, { x: 560, y, w: 260, h: 82, title: `Shard ${i + 1}`, sub: `${cnt}M rows ${hot ? "(HOT SHARD!)" : ""}`, accent: hot ? "#dc2626" : "#2563eb", fill: hot ? "#fef2f2" : "#ffffff" });
        svg.appendChild(el("line", { x1: 255, y1: 222, x2: 555, y2: y + 41, stroke: hot ? "#dc2626" : "#2563eb", "stroke-width": 1.8, "marker-end": hot ? "url(#arrow-vermilion)" : "url(#arrow-cobalt)" }));
      });
    }

    setMetrics(ctx, [
      { label: "Mode", value: state.mode.toUpperCase(), tone: "cobalt" },
      { label: state.mode === "replication" ? "Primary Ver" : "Shard Key", value: state.mode === "replication" ? `v${state.primaryVer}` : state.shardMode.toUpperCase(), tone: "emerald" },
      { label: state.mode === "replication" ? "Replica Lag" : "Max Shard", value: state.mode === "replication" ? `${state.lagMs} ms` : `${Math.max(...state.shards)}M rows` },
    ]);

    ctx.guideBody.innerHTML =
      state.mode === "replication"
        ? `<div class="guide-callout"><strong>Primary-Replica Replication:</strong> Scales read-heavy workloads by routing writes to Primary and reads to Replicas. Async replication introduces <strong>Replication Lag</strong> (eventual consistency).</div>`
        : `<div class="guide-callout"><strong>Horizontal Sharding:</strong> Splits tables across machines to scale writes. <strong>Range Sharding</strong> risks hot shards (e.g., today's timestamps), while <strong>Hash Sharding</strong> distributes evenly but makes range scans harder.</div>`;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group">
        <div class="control-row"><span class="control-label">Scaling Pattern</span></div>
        <div class="segmented-control" id="db-mode">
          <button class="seg-btn ${state.mode === "replication" ? "active" : ""}" data-m="replication">Replication (Reads)</button>
          <button class="seg-btn ${state.mode === "sharding" ? "active" : ""}" data-m="sharding">Sharding (Writes)</button>
        </div>
      </div>
      ${
        state.mode === "replication"
          ? `<div class="btn-row"><button class="action-btn primary" id="db-write">Write to Primary (Watch Lag)</button></div>`
          : `<div class="btn-row">
              <button class="action-btn primary" id="db-hash">Hash Shard (+3 Writes)</button>
              <button class="action-btn danger" id="db-range">Range Shard (Celebrity Skew)</button>
            </div>`
      }
    `;
    ctx.controlsBody.querySelectorAll("#db-mode .seg-btn").forEach((b) => b.addEventListener("click", () => { state.mode = b.dataset.m; renderControls(); render(); }));
    const wr = document.getElementById("db-write");
    if (wr) wr.addEventListener("click", () => {
      state.primaryVer++;
      const targetV = state.primaryVer;
      ctx.log(`Primary updated -> v${targetV} (Replicas lagging...)`, "warn");
      render();
      setTimeout(() => { state.replica1Ver = targetV; render(); }, 550);
      setTimeout(() => { state.replica2Ver = targetV; ctx.log(`All replicas caught up to v${targetV}`, "ok"); render(); }, 1100);
    });
    const ha = document.getElementById("db-hash");
    if (ha) ha.addEventListener("click", () => { state.shardMode = "hash"; state.shards = state.shards.map((x) => x + 1); ctx.log("Hash sharding spread writes evenly", "ok"); render(); });
    const ra = document.getElementById("db-range");
    if (ra) ra.addEventListener("click", () => { state.shardMode = "range"; state.shards[0] += 4; ctx.log("Range hotspot! Shard 1 overloaded", "err"); render(); });
  }

  return {
    id: "hld-sharding-replication",
    eyebrow: "HLD 05 — DATABASE SCALING",
    title: "Sharding & Replication",
    subtitle: "Scale read throughput with Primary-Replica replication and scale write/storage capacity with Horizontal Sharding.",
    hint: "Trigger a Primary write to observe async replication lag",
    legend: [{ color: "#161614", label: "Primary / Router" }, { color: "#059669", label: "Synced Replica" }, { color: "#d97706", label: "Lagging / Skew" }],
    experiments: [{ label: "See Replication Lag", run: () => { state.mode = "replication"; renderControls(); document.getElementById("db-write").click(); } }],
    mount() { state = { mode: "replication", primaryVer: 1, replica1Ver: 1, replica2Ver: 1, lagMs: 120, shardMode: "hash", shards: [4, 4, 4] }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

/* ============================================================
   HLD 06: Message Queues & Kafka Partitions
   ============================================================ */
export function createKafkaQueueConcept(ctx) {
  let state = { consumers: 3, partitions: [[1, 2], [1, 2], [1]], offsets: [1, 1, 0], produced: 5, consumed: 2 };

  function produce() {
    const p = state.produced % 3;
    state.produced++;
    state.partitions[p].push(state.produced);
    if (state.partitions[p].length > 5) state.partitions[p].shift();
    ctx.log(`Produced msg#${state.produced} -> Partition P${p}`, "info");
    render();
  }

  function consume() {
    let pulled = 0;
    for (let p = 0; p < 3; p++) {
      if (state.offsets[p] < state.partitions[p].length) {
        state.offsets[p]++;
        state.consumed++;
        pulled++;
      }
    }
    ctx.log(pulled ? `Consumer Group pulled ${pulled} messages` : "All partitions caught up (lag = 0)", pulled ? "ok" : "info");
    render();
  }

  function render() {
    const svg = createSvg(ctx.stageContainer);
    drawBox(svg, { x: 45, y: 180, w: 140, h: 78, title: "Producers", sub: "Order Events", accent: "#2563eb" });

    // 3 Partitions in center
    state.partitions.forEach((msgs, p) => {
      const y = 75 + p * 115;
      svg.appendChild(el("rect", { x: 265, y, width: 320, height: 76, rx: 6, fill: "#ffffff", stroke: "#161614", "stroke-width": 1.4 }));
      const lbl = el("text", { x: 277, y: y + 20, class: "svg-label", "font-size": 11.5 });
      lbl.textContent = `Partition P${p}  (offset: ${state.offsets[p]})`;
      svg.appendChild(lbl);

      msgs.forEach((m, idx) => {
        const read = idx < state.offsets[p];
        svg.appendChild(el("rect", { x: 277 + idx * 58, y: y + 32, width: 50, height: 30, rx: 4, fill: read ? "#efece4" : "#eff6ff", stroke: read ? "#c4bfb2" : "#2563eb" }));
        const mt = el("text", { x: 302 + idx * 58, y: y + 51, "text-anchor": "middle", fill: read ? "#8a867c" : "#1e40af", "font-family": "var(--font-mono)", "font-size": 10.5 });
        mt.textContent = `#${m}`;
        svg.appendChild(mt);
      });
      svg.appendChild(el("line", { x1: 190, y1: 219, x2: 260, y2: y + 38, stroke: "#2563eb", "stroke-width": 1.6, "marker-end": "url(#arrow-cobalt)" }));
    });

    // Consumers
    for (let c = 0; c < state.consumers; c++) {
      const y = 75 + c * (state.consumers === 4 ? 86 : 115);
      const idle = c >= 3;
      drawBox(svg, { x: 705, y, w: 190, h: 70, title: `Consumer C${c + 1}`, sub: idle ? "IDLE (> partitions!)" : `reads P${c}`, accent: idle ? "#d97706" : "#059669", fill: idle ? "#fffbeb" : "#f0fdf4" });
      if (!idle) svg.appendChild(el("line", { x1: 590, y1: 113 + c * 115, x2: 700, y2: y + 35, stroke: "#059669", "stroke-width": 1.8, "marker-end": "url(#arrow-emerald)" }));
    }

    const lag = state.partitions.reduce((acc, p, i) => acc + Math.max(0, p.length - state.offsets[i]), 0);
    setMetrics(ctx, [
      { label: "Partitions", value: 3, tone: "cobalt" },
      { label: "Consumers", value: state.consumers, tone: state.consumers > 3 ? "amber" : "emerald" },
      { label: "Consumer Lag", value: lag, tone: lag > 3 ? "vermilion" : "emerald" },
      { label: "Processed", value: state.consumed },
    ]);

    ctx.guideBody.innerHTML = `
      <div class="guide-callout"><strong>Kafka Parallelism Rule:</strong> Within a Consumer Group, each partition is read by at most <strong>1 consumer</strong>. Adding a 4th consumer to a 3-partition topic leaves Consumer C4 idle!</div>
    `;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="btn-row">
        <button class="action-btn primary" id="kf-prod">+ Produce Event</button>
        <button class="action-btn" id="kf-cons">Consume Batch</button>
        <button class="action-btn" id="kf-addc">+ Add Consumer (${state.consumers})</button>
      </div>
    `;
    document.getElementById("kf-prod").addEventListener("click", produce);
    document.getElementById("kf-cons").addEventListener("click", consume);
    document.getElementById("kf-addc").addEventListener("click", () => {
      state.consumers = state.consumers >= 4 ? 2 : state.consumers + 1;
      ctx.log(state.consumers === 4 ? "4th consumer is IDLE (only 3 partitions!)" : `Rebalanced group to ${state.consumers} consumers`, state.consumers === 4 ? "warn" : "info");
      renderControls(); render();
    });
  }

  return {
    id: "hld-kafka",
    eyebrow: "HLD 06 — ASYNC EVENT STREAMING",
    title: "Message Queues & Kafka",
    subtitle: "Decouple microservices, absorb traffic spikes with append-only partitioned logs, and scale consumers in parallel.",
    hint: "Add a 4th consumer to see Kafka's partition parallelism ceiling",
    legend: [{ color: "#2563eb", label: "Unread Message" }, { color: "#059669", label: "Active Consumer" }, { color: "#d97706", label: "Idle Consumer" }],
    experiments: [{ label: "Hit 4th Consumer Ceiling", run: () => { state.consumers = 4; renderControls(); render(); } }],
    mount() { state = { consumers: 3, partitions: [[1, 2], [1, 2], [1]], offsets: [1, 1, 0], produced: 5, consumed: 2 }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

/* ============================================================
   HLD 07: CDN & DNS Resolution
   ============================================================ */
export function createCdnDnsConcept(ctx) {
  let state = { edgeCached: true, lastLatency: 18, requests: 0 };

  function sendReq() {
    state.requests++;
    state.lastLatency = state.edgeCached ? 18 : 195;
    ctx.log(state.edgeCached ? "CDN Edge HIT (Mumbai PoP) — 18ms" : "CDN MISS -> Origin (us-east-1) — 195ms, now cached at Edge!", state.edgeCached ? "ok" : "warn");
    if (!state.edgeCached) state.edgeCached = true;
    renderControls();
    render();
  }

  function render() {
    const svg = createSvg(ctx.stageContainer);
    drawBox(svg, { x: 55, y: 185, w: 145, h: 74, title: "User Browser", sub: "Mumbai, IN", accent: "#2563eb" });
    drawBox(svg, { x: 270, y: 55, w: 195, h: 68, title: "DNS Resolver", sub: "Anycast -> Edge IP", accent: "#7c3aed" });
    drawBox(svg, { x: 350, y: 205, w: 215, h: 96, title: "CDN Edge PoP", sub: state.edgeCached ? "CACHED (18ms)" : "COLD MISS", dark: true });
    drawBox(svg, { x: 705, y: 185, w: 195, h: 86, title: "Origin Server / S3", sub: "us-east-1 (195ms)", accent: state.edgeCached ? "#dedad0" : "#d97706" });

    svg.appendChild(el("line", { x1: 128, y1: 180, x2: 265, y2: 95, stroke: "#7c3aed", "stroke-width": 1.6, "stroke-dasharray": "4 4", "marker-end": "url(#arrow-ink)" }));
    svg.appendChild(el("line", { x1: 205, y1: 235, x2: 345, y2: 245, stroke: "#059669", "stroke-width": 2.2, "marker-end": "url(#arrow-emerald)" }));
    svg.appendChild(el("line", { x1: 570, y1: 245, x2: 700, y2: 230, stroke: state.edgeCached ? "#dedad0" : "#d97706", "stroke-width": 2, "stroke-dasharray": state.edgeCached ? "5 5" : "none", "marker-end": state.edgeCached ? "url(#arrow-muted)" : "url(#arrow-ink)" }));

    setMetrics(ctx, [
      { label: "Edge Status", value: state.edgeCached ? "WARM HIT" : "COLD MISS", tone: state.edgeCached ? "emerald" : "amber" },
      { label: "Latency", value: `${state.lastLatency} ms`, tone: state.lastLatency < 50 ? "emerald" : "amber" },
      { label: "Requests", value: state.requests },
    ]);
    ctx.guideBody.innerHTML = `<div class="guide-callout"><strong>Geo-DNS + CDN Edge:</strong> DNS routes users to the nearest PoP via Anycast. Static assets & video chunks are served within 20ms from the edge instead of crossing an ocean to Origin.</div>`;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="btn-row">
        <button class="action-btn primary" id="cdn-req">Fetch Asset (/hero.webp)</button>
        <button class="action-btn danger" id="cdn-purge">Purge Edge Cache</button>
      </div>
    `;
    document.getElementById("cdn-req").addEventListener("click", sendReq);
    document.getElementById("cdn-purge").addEventListener("click", () => { state.edgeCached = false; ctx.log("Purged Edge PoP — next fetch hits Origin", "warn"); render(); });
  }

  return {
    id: "hld-cdn-dns",
    eyebrow: "HLD 07 — GLOBAL EDGE DELIVERY",
    title: "CDN & DNS Resolution",
    subtitle: "Resolve nearest edge locations via Geo-DNS and serve static media from globally distributed PoPs.",
    hint: "Purge Edge Cache then fetch to compare Origin vs Edge latency",
    legend: [{ color: "#059669", label: "Edge Hit (18ms)" }, { color: "#d97706", label: "Origin Fetch (195ms)" }],
    experiments: [{ label: "Simulate Cold Edge Miss", run: () => { state.edgeCached = false; sendReq(); } }],
    mount() { state = { edgeCached: true, lastLatency: 18, requests: 0 }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}
