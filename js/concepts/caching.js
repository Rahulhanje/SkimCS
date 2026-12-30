const SVG_NS = "http://www.w3.org/2000/svg";

const KEY_POOL = ["user:1", "feed:top", "prod:42", "cart:9", "cfg:app", "post:77", "auth:5"];

function el(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function createCachingConcept(ctx) {
  let state = {};
  let svg = null;
  let linksLayer = null;
  let packetsLayer = null;
  let nodesLayer = null;
  let animId = 0;

  const POS = {
    client: { x: 118, y: 235 },
    app: { x: 375, y: 235 },
    cache: { x: 730, y: 145 },
    db: { x: 730, y: 355 },
  };

  function initState() {
    const dbStore = {};
    KEY_POOL.forEach((k) => (dbStore[k] = 1));
    state = {
      strategy: "cache-aside",
      eviction: "LRU",
      capacity: 4,
      ttlSec: 18,
      autoTraffic: true,
      rps: 1.6,
      spawnAcc: 0,
      cache: [
        { key: "user:1", ver: 1, ttl: 16, dirty: false },
        { key: "feed:top", ver: 1, ttl: 14, dirty: false },
      ],
      dbStore,
      packets: [],
      hits: 0,
      misses: 0,
      dbQueries: 0,
      evictions: 0,
      latencySum: 0,
      totalOps: 0,
    };
  }

  function putCache(key, ver, dirty = false) {
    const idx = state.cache.findIndex((c) => c.key === key);
    if (idx !== -1) {
      const entry = state.cache[idx];
      entry.ver = ver;
      entry.ttl = state.ttlSec;
      entry.dirty = entry.dirty || dirty;
      if (state.eviction === "LRU") {
        state.cache.splice(idx, 1);
        state.cache.unshift(entry);
      }
      return;
    }

    if (state.cache.length >= state.capacity) {
      const evicted = state.cache.pop();
      state.evictions++;
      ctx.log(`Evicted ${evicted.key} (${state.eviction})`, "warn");
    }
    state.cache.unshift({ key, ver, ttl: state.ttlSec, dirty });
  }

  function touchCache(key) {
    const idx = state.cache.findIndex((c) => c.key === key);
    if (idx === -1) return null;
    const entry = state.cache[idx];
    if (state.eviction === "LRU" && idx > 0) {
      state.cache.splice(idx, 1);
      state.cache.unshift(entry);
    }
    return entry;
  }

  function invalidateCache(key) {
    const idx = state.cache.findIndex((c) => c.key === key);
    if (idx !== -1) state.cache.splice(idx, 1);
  }

  function sendRead(forcedKey = null) {
    const key =
      forcedKey ||
      (Math.random() < 0.65
        ? KEY_POOL[Math.floor(Math.random() * 3)]
        : KEY_POOL[Math.floor(Math.random() * KEY_POOL.length)]);

    const isHit = Boolean(state.cache.find((c) => c.key === key));

    if (isHit) {
      state.packets.push({
        id: ++animId,
        label: `HIT ${key}`,
        color: "#059669",
        speed: 1.9,
        waypoints: [
          POS.client,
          POS.app,
          { x: POS.cache.x - 140, y: POS.cache.y },
          POS.app,
          POS.client,
        ],
        seg: 0,
        t: 0,
        onArriveSeg: {
          2: () => {
            touchCache(key);
            state.hits++;
            state.totalOps++;
            state.latencySum += 3;
            ctx.log(`HIT ${key} — 3ms`, "ok");
            drawNodes();
          },
        },
      });
    } else {
      state.packets.push({
        id: ++animId,
        label: `MISS ${key}`,
        color: "#d97706",
        speed: 1.35,
        waypoints: [
          POS.client,
          POS.app,
          { x: POS.cache.x - 140, y: POS.cache.y },
          POS.app,
          { x: POS.db.x - 140, y: POS.db.y },
          { x: POS.cache.x - 140, y: POS.cache.y + 38 },
          POS.app,
          POS.client,
        ],
        seg: 0,
        t: 0,
        onArriveSeg: {
          4: () => {
            state.dbQueries++;
            ctx.log(`MISS ${key} — queried DB (88ms)`, "warn");
            drawNodes();
          },
          5: () => {
            putCache(key, state.dbStore[key] || 1, false);
            state.misses++;
            state.totalOps++;
            state.latencySum += 88;
            drawNodes();
          },
        },
      });
    }
  }

  function sendWrite(forcedKey = null) {
    const key = forcedKey || KEY_POOL[Math.floor(Math.random() * 4)];
    const nextVer = (state.dbStore[key] || 1) + 1;

    if (state.strategy === "cache-aside") {
      state.packets.push({
        id: ++animId,
        label: `PUT ${key}`,
        color: "#2563eb",
        speed: 1.4,
        waypoints: [
          POS.client,
          POS.app,
          { x: POS.db.x - 140, y: POS.db.y },
          POS.app,
          POS.client,
        ],
        seg: 0,
        t: 0,
        onArriveSeg: {
          2: () => {
            state.dbStore[key] = nextVer;
            state.dbQueries++;
            invalidateCache(key);
            state.totalOps++;
            state.latencySum += 72;
            ctx.log(`PUT ${key} v${nextVer} — DB updated, cache invalidated`, "info");
            drawNodes();
          },
        },
      });
    } else if (state.strategy === "write-through") {
      state.packets.push({
        id: ++animId,
        label: `WT ${key}`,
        color: "#2563eb",
        speed: 1.4,
        waypoints: [
          POS.client,
          POS.app,
          { x: POS.cache.x - 140, y: POS.cache.y },
          { x: POS.db.x - 140, y: POS.db.y },
          POS.app,
          POS.client,
        ],
        seg: 0,
        t: 0,
        onArriveSeg: {
          2: () => {
            putCache(key, nextVer, false);
            drawNodes();
          },
          3: () => {
            state.dbStore[key] = nextVer;
            state.dbQueries++;
            state.totalOps++;
            state.latencySum += 78;
            ctx.log(`Write-Through ${key} v${nextVer} — synced`, "info");
            drawNodes();
          },
        },
      });
    } else if (state.strategy === "write-back") {
      state.packets.push({
        id: ++animId,
        label: `WB ${key}`,
        color: "#2563eb",
        speed: 2.0,
        waypoints: [
          POS.client,
          POS.app,
          { x: POS.cache.x - 140, y: POS.cache.y },
          POS.app,
          POS.client,
        ],
        seg: 0,
        t: 0,
        onArriveSeg: {
          2: () => {
            putCache(key, nextVer, true);
            state.totalOps++;
            state.latencySum += 4;
            ctx.log(`Write-Back ${key} v${nextVer} — cached (4ms)`, "ok");
            drawNodes();

            setTimeout(() => {
              state.packets.push({
                id: ++animId,
                label: `FLUSH ${key}`,
                color: "#dc2626",
                speed: 1.0,
                waypoints: [
                  { x: POS.cache.x, y: POS.cache.y + 92 },
                  { x: POS.db.x, y: POS.db.y - 52 },
                ],
                seg: 0,
                t: 0,
                onArriveSeg: {
                  1: () => {
                    state.dbStore[key] = nextVer;
                    state.dbQueries++;
                    const slot = state.cache.find((c) => c.key === key);
                    if (slot) slot.dirty = false;
                    ctx.log(`Async flush ${key} v${nextVer} -> DB`, "info");
                    drawNodes();
                  },
                },
              });
            }, 900);
          },
        },
      });
    }
  }

  function renderStageSkeleton() {
    ctx.stageContainer.innerHTML = "";
    svg = el("svg", {
      class: "stage-svg",
      viewBox: "0 0 960 470",
      preserveAspectRatio: "xMidYMid meet",
    });

    linksLayer = el("g");
    packetsLayer = el("g");
    nodesLayer = el("g");
    svg.appendChild(linksLayer);
    svg.appendChild(packetsLayer);
    svg.appendChild(nodesLayer);
    ctx.stageContainer.appendChild(svg);

    drawLinks();
    drawNodes();
  }

  function drawLinks() {
    linksLayer.innerHTML = "";
    const lines = [
      { x1: POS.client.x + 62, y1: POS.client.y, x2: POS.app.x - 74, y2: POS.app.y, color: "#c4bfb2" },
      { x1: POS.app.x + 74, y1: POS.app.y - 16, x2: POS.cache.x - 144, y2: POS.cache.y, color: "#6ee7b7" },
      { x1: POS.app.x + 74, y1: POS.app.y + 16, x2: POS.db.x - 144, y2: POS.db.y, color: "#fcd34d" },
      { x1: POS.cache.x, y1: POS.cache.y + 92, x2: POS.db.x, y2: POS.db.y - 52, color: "#c4bfb2", dash: "5 5" },
    ];

    lines.forEach((l) => {
      linksLayer.appendChild(
        el("line", {
          x1: l.x1,
          y1: l.y1,
          x2: l.x2,
          y2: l.y2,
          stroke: l.color,
          "stroke-width": "2",
          ...(l.dash ? { "stroke-dasharray": l.dash } : {}),
        })
      );
    });

    const fastLbl = el("text", { x: "498", y: "172", fill: "#059669", "font-family": "var(--font-mono)", "font-size": "10.5", "font-weight": "600" });
    fastLbl.textContent = "RAM ~3ms";
    linksLayer.appendChild(fastLbl);

    const slowLbl = el("text", { x: "494", y: "320", fill: "#d97706", "font-family": "var(--font-mono)", "font-size": "10.5", "font-weight": "600" });
    slowLbl.textContent = "DISK ~88ms";
    linksLayer.appendChild(slowLbl);
  }

  function drawNodes() {
    nodesLayer.innerHTML = "";

    // Client Node
    const cg = el("g", { transform: `translate(${POS.client.x - 62}, ${POS.client.y - 40})` });
    cg.appendChild(el("rect", { x: "3", y: "3", width: "124", height: "80", rx: "6", fill: "#ebe7dd" }));
    cg.appendChild(el("rect", { width: "124", height: "80", rx: "6", fill: "#ffffff", stroke: "#c4bfb2", "stroke-width": "1.4" }));
    const ct = el("text", { x: "62", y: "35", "text-anchor": "middle", class: "svg-label", "font-size": "13.5" });
    ct.textContent = "Client";
    cg.appendChild(ct);
    const cs = el("text", { x: "62", y: "55", "text-anchor": "middle", class: "svg-sub", "font-size": "10.5" });
    cs.textContent = "GET / PUT";
    cg.appendChild(cs);
    nodesLayer.appendChild(cg);

    // App Server Node (dark ink anchor)
    const ag = el("g", { transform: `translate(${POS.app.x - 74}, ${POS.app.y - 50})` });
    ag.appendChild(el("rect", { x: "4", y: "4", width: "148", height: "100", rx: "8", fill: "#e6e1d6" }));
    ag.appendChild(el("rect", { width: "148", height: "100", rx: "8", fill: "#161614" }));
    const at = el("text", { x: "74", y: "36", "text-anchor": "middle", fill: "#ffffff", "font-family": "var(--font-display)", "font-weight": "700", "font-size": "14" });
    at.textContent = "App Server";
    ag.appendChild(at);
    const stratNames = { "cache-aside": "Cache-Aside", "write-through": "Write-Through", "write-back": "Write-Back" };
    ag.appendChild(el("rect", { x: "18", y: "48", width: "112", height: "20", rx: "4", fill: "#272725" }));
    const asub = el("text", { x: "74", y: "62", "text-anchor": "middle", fill: "#f6f4ef", "font-family": "var(--font-mono)", "font-size": "10.5" });
    asub.textContent = stratNames[state.strategy];
    ag.appendChild(asub);
    const aev = el("text", { x: "74", y: "86", "text-anchor": "middle", fill: "#9ca3af", "font-family": "var(--font-mono)", "font-size": "10" });
    aev.textContent = `eviction: ${state.eviction}`;
    ag.appendChild(aev);
    nodesLayer.appendChild(ag);

    // Cache Node (Redis)
    const cacheW = 288;
    const cacheH = 186;
    const rg = el("g", { transform: `translate(${POS.cache.x - cacheW / 2}, ${POS.cache.y - cacheH / 2})` });
    rg.appendChild(el("rect", { x: "4", y: "4", width: cacheW, height: cacheH, rx: "8", fill: "#ebe7dd" }));
    rg.appendChild(el("rect", { width: cacheW, height: cacheH, rx: "8", fill: "#ffffff", stroke: "#161614", "stroke-width": "1.5" }));

    const rHeader = el("text", { x: "16", y: "25", class: "svg-label", "font-size": "13" });
    rHeader.textContent = "In-Memory Cache (Redis)";
    rg.appendChild(rHeader);

    const rCap = el("text", { x: String(cacheW - 16), y: "25", "text-anchor": "end", fill: "#059669", "font-family": "var(--font-mono)", "font-size": "10.5", "font-weight": "600" });
    rCap.textContent = `${state.cache.length}/${state.capacity} slots`;
    rg.appendChild(rCap);

    for (let i = 0; i < state.capacity; i++) {
      const slotY = 39 + i * 34;
      const entry = state.cache[i];
      rg.appendChild(
        el("rect", {
          x: "14",
          y: String(slotY),
          width: String(cacheW - 28),
          height: "28",
          rx: "4",
          fill: entry ? (entry.dirty ? "#fef2f2" : "#f0fdf4") : "#faf9f5",
          stroke: entry ? (entry.dirty ? "#fca5a5" : "#bbf7d0") : "#e2dfd7",
          "stroke-dasharray": entry ? "none" : "4 3",
        })
      );

      if (entry) {
        const keyTxt = el("text", { x: "23", y: String(slotY + 18), fill: "#161614", "font-family": "var(--font-mono)", "font-size": "11.5", "font-weight": "600" });
        keyTxt.textContent = `${entry.key}  v${entry.ver}${entry.dirty ? " [DIRTY]" : ""}`;
        rg.appendChild(keyTxt);

        const ttlPct = Math.max(0, Math.min(1, entry.ttl / state.ttlSec));
        rg.appendChild(el("rect", { x: String(cacheW - 86), y: String(slotY + 11), width: "60", height: "6", rx: "2", fill: "#e6e1d6" }));
        rg.appendChild(
          el("rect", {
            x: String(cacheW - 86),
            y: String(slotY + 11),
            width: String(Math.max(4, ttlPct * 60)),
            height: "6",
            rx: "2",
            fill: ttlPct < 0.25 ? "#d97706" : "#059669",
          })
        );
      } else {
        const emptyTxt = el("text", { x: "23", y: String(slotY + 18), class: "svg-muted", "font-size": "10.5" });
        emptyTxt.textContent = `slot ${i + 1} — empty`;
        rg.appendChild(emptyTxt);
      }
    }
    nodesLayer.appendChild(rg);

    // Primary Database Node
    const dbW = 288;
    const dbH = 104;
    const dg = el("g", { transform: `translate(${POS.db.x - dbW / 2}, ${POS.db.y - dbH / 2})` });
    dg.appendChild(el("rect", { x: "4", y: "4", width: dbW, height: dbH, rx: "8", fill: "#ebe7dd" }));
    dg.appendChild(el("rect", { width: dbW, height: dbH, rx: "8", fill: "#ffffff", stroke: "#c4bfb2", "stroke-width": "1.5" }));

    const dTitle = el("text", { x: "16", y: "26", class: "svg-label", "font-size": "13" });
    dTitle.textContent = "Primary Database (Disk)";
    dg.appendChild(dTitle);

    const dSub = el("text", { x: String(dbW - 16), y: "26", "text-anchor": "end", fill: "#d97706", "font-family": "var(--font-mono)", "font-size": "10.5", "font-weight": "600" });
    dSub.textContent = `${state.dbQueries} queries`;
    dg.appendChild(dSub);

    const dRow1 = el("text", { x: "16", y: "55", class: "svg-sub", "font-size": "10.5" });
    dRow1.textContent = `user:1(v${state.dbStore["user:1"]})  feed:top(v${state.dbStore["feed:top"]})  prod:42(v${state.dbStore["prod:42"]})`;
    dg.appendChild(dRow1);

    const dRow2 = el("text", { x: "16", y: "77", class: "svg-muted", "font-size": "10.5" });
    dRow2.textContent = `cart:9(v${state.dbStore["cart:9"]})  cfg:app(v${state.dbStore["cfg:app"]})  post:77(v${state.dbStore["post:77"]})`;
    dg.appendChild(dRow2);

    nodesLayer.appendChild(dg);
  }

  function renderPackets() {
    packetsLayer.innerHTML = "";
    state.packets.forEach((p) => {
      const a = p.waypoints[p.seg];
      const b = p.waypoints[p.seg + 1];
      if (!a || !b) return;
      const x = lerp(a.x, b.x, p.t);
      const y = lerp(a.y, b.y, p.t);

      const g = el("g");
      g.appendChild(
        el("circle", {
          cx: x.toFixed(1),
          cy: y.toFixed(1),
          r: "5.5",
          fill: p.color,
          stroke: "#ffffff",
          "stroke-width": "1.5",
        })
      );
      const lbl = el("text", {
        x: (x + 9).toFixed(1),
        y: (y - 7).toFixed(1),
        fill: p.color,
        "font-family": "var(--font-mono)",
        "font-size": "10",
        "font-weight": "600",
      });
      lbl.textContent = p.label;
      g.appendChild(lbl);
      packetsLayer.appendChild(g);
    });
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group">
        <div class="control-row"><span class="control-label">Caching Strategy</span></div>
        <div class="segmented-control" id="cache-strat-seg">
          <button class="seg-btn ${state.strategy === "cache-aside" ? "active" : ""}" data-s="cache-aside">Cache-Aside</button>
          <button class="seg-btn ${state.strategy === "write-through" ? "active" : ""}" data-s="write-through">Write-Through</button>
          <button class="seg-btn ${state.strategy === "write-back" ? "active" : ""}" data-s="write-back">Write-Back</button>
        </div>
      </div>

      <div class="control-group">
        <div class="control-row"><span class="control-label">Eviction Policy</span></div>
        <div class="segmented-control" id="cache-evict-seg">
          <button class="seg-btn ${state.eviction === "LRU" ? "active" : ""}" data-e="LRU">LRU (Recency)</button>
          <button class="seg-btn ${state.eviction === "FIFO" ? "active" : ""}" data-e="FIFO">FIFO (Order)</button>
        </div>
      </div>

      <div class="control-group">
        <div class="control-row">
          <span class="control-label">Auto Traffic Rate</span>
          <span class="control-val" id="cache-rps-val">${state.autoTraffic ? state.rps.toFixed(1) + " req/s" : "Manual"}</span>
        </div>
        <input type="range" id="cache-rps-slider" min="0" max="4" step="0.4" value="${state.autoTraffic ? state.rps : 0}" />
      </div>

      <div class="btn-row">
        <button class="action-btn primary" id="cache-read-hot">Read Hot Key</button>
        <button class="action-btn" id="cache-read-rand">Read Random</button>
        <button class="action-btn" id="cache-write">Write Update</button>
        <button class="action-btn danger" id="cache-flush">Flush Cache</button>
      </div>
    `;

    ctx.controlsBody.querySelectorAll("#cache-strat-seg .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.strategy = btn.dataset.s;
        ctx.log(`Strategy: ${btn.textContent}`, "info");
        renderControls();
        renderGuide();
        drawNodes();
      });
    });

    ctx.controlsBody.querySelectorAll("#cache-evict-seg .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.eviction = btn.dataset.e;
        ctx.log(`Eviction: ${state.eviction}`, "info");
        renderControls();
        drawNodes();
      });
    });

    const slider = document.getElementById("cache-rps-slider");
    const valEl = document.getElementById("cache-rps-val");
    slider.addEventListener("input", () => {
      const v = Number(slider.value);
      state.autoTraffic = v > 0;
      state.rps = v;
      valEl.textContent = v > 0 ? `${v.toFixed(1)} req/s` : "Manual";
    });

    document.getElementById("cache-read-hot").addEventListener("click", () => sendRead("user:1"));
    document.getElementById("cache-read-rand").addEventListener("click", () => sendRead());
    document.getElementById("cache-write").addEventListener("click", () => sendWrite());
    document.getElementById("cache-flush").addEventListener("click", () => {
      state.cache = [];
      ctx.log("Cache flushed — cold reads will hit DB", "err");
      drawNodes();
    });
  }

  function renderGuide() {
    const info = {
      "cache-aside":
        "<strong>Cache-Aside (Lazy):</strong> App checks Redis first. Misses fall through to Postgres and populate the cache. Writes update Postgres and invalidate the stale key.",
      "write-through":
        "<strong>Write-Through:</strong> Writes update Redis and Postgres synchronously. Keeps cache strongly fresh at the cost of higher write latency.",
      "write-back":
        "<strong>Write-Back:</strong> Writes return immediately after updating Redis (marking the slot <code>[DIRTY]</code>) and flush asynchronously to disk. Fast writes, higher durability risk.",
    };
    ctx.guideBody.innerHTML = `
      <div class="guide-callout">${info[state.strategy]}</div>
      <ul class="guide-list">
        <li><strong>TTL &amp; Eviction:</strong> Green bars show remaining TTL. Once all 4 slots fill, <code>${state.eviction}</code> evicts the bottom slot.</li>
        <li><strong>Order-of-magnitude speedup:</strong> Memory reads take ~3ms vs ~88ms on disk (~30x faster).</li>
        <li><strong>Production equivalents:</strong> Redis, Memcached, CloudFront / Cloudflare Edge.</li>
      </ul>
    `;
  }

  function renderMetrics() {
    const totalReads = state.hits + state.misses;
    const hitRate = totalReads > 0 ? Math.round((state.hits / totalReads) * 100) : 0;
    const avgLat = state.totalOps > 0 ? Math.round(state.latencySum / state.totalOps) : 0;

    ctx.metricsGrid.innerHTML = `
      <div class="metric-box">
        <div class="metric-label">Hit Rate</div>
        <div class="metric-value ${hitRate >= 60 ? "emerald" : "amber"}">${hitRate}%</div>
      </div>
      <div class="metric-box">
        <div class="metric-label">Avg Latency</div>
        <div class="metric-value ${avgLat <= 35 ? "emerald" : "amber"}">${avgLat} ms</div>
      </div>
      <div class="metric-box">
        <div class="metric-label">DB Queries</div>
        <div class="metric-value cobalt">${state.dbQueries}</div>
      </div>
      <div class="metric-box">
        <div class="metric-label">Evictions</div>
        <div class="metric-value">${state.evictions}</div>
      </div>
    `;
  }

  return {
    id: "caching",
    eyebrow: "CHAPTER 02 — MEMORY HIERARCHY",
    title: "Caching Strategies",
    subtitle:
      "Keep hot data in fast RAM to cut tail latency by an order of magnitude and shield your primary database from repetitive read traffic.",
    hint: "Top slot is most recent; bottom slot evicts next",
    legend: [
      { color: "#059669", label: "Cache Hit (~3ms)" },
      { color: "#d97706", label: "Cache Miss -> DB (~88ms)" },
      { color: "#2563eb", label: "Write" },
      { color: "#dc2626", label: "Async Flush / Dirty" },
    ],
    experiments: [
      {
        label: "Cold Cache Storm",
        run: () => {
          state.cache = [];
          drawNodes();
          ctx.log("Cold cache — firing 5 reads to DB", "warn");
          ["user:1", "feed:top", "prod:42", "user:1", "feed:top"].forEach((k, i) => {
            setTimeout(() => sendRead(k), i * 320);
          });
        },
      },
      {
        label: "Write-Back Flush",
        run: () => {
          state.strategy = "write-back";
          renderControls();
          renderGuide();
          drawNodes();
          sendWrite("user:1");
          setTimeout(() => sendWrite("feed:top"), 400);
        },
      },
      {
        label: "Trigger LRU Eviction",
        run: () => {
          state.eviction = "LRU";
          renderControls();
          ["user:1", "feed:top", "prod:42", "cart:9", "post:77"].forEach((k, i) => {
            setTimeout(() => sendRead(k), i * 380);
          });
        },
      },
    ],
    mount() {
      initState();
      renderStageSkeleton();
      renderControls();
      renderGuide();
      renderMetrics();
    },
    reset() {
      initState();
      drawNodes();
      renderControls();
      renderGuide();
      renderMetrics();
      ctx.log("Simulation reset", "info");
    },
    tick(dt) {
      let ttlChanged = false;
      for (let i = state.cache.length - 1; i >= 0; i--) {
        state.cache[i].ttl -= dt;
        if (state.cache[i].ttl <= 0) {
          const expired = state.cache.splice(i, 1)[0];
          ctx.log(`TTL expired: ${expired.key}`, "info");
          ttlChanged = true;
        }
      }

      if (state.autoTraffic && state.rps > 0) {
        state.spawnAcc += dt * state.rps;
        while (state.spawnAcc >= 1) {
          state.spawnAcc -= 1;
          if (Math.random() < 0.8) sendRead();
          else sendWrite();
        }
      }

      const next = [];
      for (const p of state.packets) {
        p.t += dt * p.speed;
        if (p.t >= 1) {
          p.t = 0;
          p.seg++;
          if (p.onArriveSeg && p.onArriveSeg[p.seg]) p.onArriveSeg[p.seg]();
          if (p.seg < p.waypoints.length - 1) next.push(p);
        } else {
          next.push(p);
        }
      }
      state.packets = next;

      if (ttlChanged || state.cache.length > 0) drawNodes();
      renderPackets();
      renderMetrics();
    },
  };
}
