import { el, createSvg, drawUmlBox, drawBox, setMetrics } from "../svgUtils.js";

/* ============================================================
   LLD 03: Creational — Singleton & Factory
   ============================================================ */
export function createSingletonFactoryConcept(ctx) {
  let state = { mode: "singleton", threadSafe: true, instances: 1, calls: 0, factoryType: "UPI" };

  function render() {
    const svg = createSvg(ctx.stageContainer);
    if (state.mode === "singleton") {
      // 3 callers -> single or duplicate instance
      [85, 195, 305].forEach((y, i) => {
        drawBox(svg, { x: 80, y, w: 150, h: 52, title: `Thread ${i + 1}`, sub: "getInstance()", accent: "#2563eb" });
        const targetY = state.instances > 1 ? 105 + (i % state.instances) * 110 : 195;
        svg.appendChild(el("line", { x1: 235, y1: y + 26, x2: 535, y2: targetY + 35, stroke: state.instances > 1 ? "#dc2626" : "#059669", "stroke-width": 1.8, "marker-end": state.instances > 1 ? "url(#arrow-vermilion)" : "url(#arrow-emerald)" }));
      });

      for (let i = 0; i < state.instances; i++) {
        drawUmlBox(svg, {
          x: 545,
          y: state.instances === 1 ? 150 : 70 + i * 115,
          w: 270,
          title: `DBConnectionPool #${i + 1}`,
          stereotype: state.instances === 1 ? "<<singleton @0x7FA1>>" : "<<RACE DUPLICATE!>>",
          fields: ["- static instance", "- poolSize = 20"],
          methods: ["+ static getInstance()"],
          accent: state.instances === 1 ? "#059669" : "#dc2626",
          bg: state.instances === 1 ? "#ffffff" : "#fef2f2",
        });
      }
    } else {
      drawBox(svg, { x: 60, y: 185, w: 160, h: 64, title: "Checkout Client", sub: `create("${state.factoryType}")`, accent: "#2563eb" });
      drawUmlBox(svg, { x: 310, y: 150, w: 230, title: "PaymentFactory", stereotype: "<<factory>>", methods: ["+ create(type): Payment"], dark: true });
      svg.appendChild(el("line", { x1: 225, y1: 217, x2: 305, y2: 217, stroke: "#161614", "stroke-width": 2, "marker-end": "url(#arrow-ink)" }));

      const products = [
        { k: "UPI", y: 70, cls: "UpiPayment" },
        { k: "Card", y: 185, cls: "CardPayment" },
        { k: "Wallet", y: 300, cls: "WalletPayment" },
      ];
      products.forEach((p) => {
        const active = p.k === state.factoryType;
        drawUmlBox(svg, { x: 640, y: p.y, w: 220, title: p.cls, stereotype: "<<implements Payment>>", methods: ["+ pay(amount)"], accent: active ? "#059669" : "#c4bfb2", bg: active ? "#f0fdf4" : "#ffffff" });
        svg.appendChild(el("line", { x1: 545, y1: 210, x2: 635, y2: p.y + 38, stroke: active ? "#059669" : "#dedad0", "stroke-width": active ? 2.2 : 1.3, "marker-end": active ? "url(#arrow-emerald)" : "url(#arrow-muted)" }));
      });
    }

    setMetrics(ctx, [
      { label: "Pattern", value: state.mode.toUpperCase(), tone: "cobalt" },
      { label: "Instances", value: state.mode === "singleton" ? state.instances : 1, tone: state.instances > 1 ? "vermilion" : "emerald" },
      { label: "Thread-Safe", value: state.threadSafe ? "LOCKED" : "UNSAFE", tone: state.threadSafe ? "emerald" : "amber" },
      { label: "Total Calls", value: state.calls },
    ]);

    ctx.guideBody.innerHTML =
      state.mode === "singleton"
        ? `<div class="guide-callout"><strong>Singleton</strong> guarantees a single shared instance (e.g., DB pool, Logger, Config). Without <code>synchronized</code> / Double-Checked Locking, concurrent threads can race and create duplicates!</div>
           <pre class="code-snippet">if (instance == null) {\n  synchronized (Pool.class) {\n    if (instance == null) instance = new Pool();\n  }\n}</pre>`
        : `<div class="guide-callout"><strong>Factory Method</strong> decouples object creation from client code. The caller asks for <code>Payment</code> without knowing concrete classes (<code>UpiPayment</code>, <code>CardPayment</code>).</div>
           <pre class="code-snippet">Payment p = PaymentFactory.create("${state.factoryType}");\np.pay(500);</pre>`;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group">
        <div class="control-row"><span class="control-label">Pattern</span></div>
        <div class="segmented-control" id="sf-mode">
          <button class="seg-btn ${state.mode === "singleton" ? "active" : ""}" data-m="singleton">Singleton</button>
          <button class="seg-btn ${state.mode === "factory" ? "active" : ""}" data-m="factory">Factory Method</button>
        </div>
      </div>
      ${
        state.mode === "singleton"
          ? `<div class="btn-row">
              <button class="action-btn primary" id="sf-race">Simulate 3 Concurrent Threads</button>
              <button class="action-btn ${state.threadSafe ? "" : "danger"}" id="sf-lock">Locking: ${state.threadSafe ? "ON (Safe)" : "OFF (Race!)"}</button>
            </div>`
          : `<div class="control-group">
              <div class="control-row"><span class="control-label">Requested Type</span></div>
              <div class="segmented-control" id="sf-type">
                ${["UPI", "Card", "Wallet"].map((t) => `<button class="seg-btn ${state.factoryType === t ? "active" : ""}" data-t="${t}">${t}</button>`).join("")}
              </div>
            </div>`
      }
    `;

    ctx.controlsBody.querySelectorAll("#sf-mode .seg-btn").forEach((b) =>
      b.addEventListener("click", () => {
        state.mode = b.dataset.m;
        state.instances = 1;
        renderControls();
        render();
      })
    );

    const raceBtn = document.getElementById("sf-race");
    if (raceBtn) {
      raceBtn.addEventListener("click", () => {
        state.calls += 3;
        state.instances = state.threadSafe ? 1 : 2;
        ctx.log(state.threadSafe ? "Double-checked lock: all 3 threads share 1 instance" : "Race condition! 2 duplicate instances created!", state.threadSafe ? "ok" : "err");
        render();
      });
    }
    const lockBtn = document.getElementById("sf-lock");
    if (lockBtn) {
      lockBtn.addEventListener("click", () => {
        state.threadSafe = !state.threadSafe;
        state.instances = 1;
        renderControls();
        render();
      });
    }
    ctx.controlsBody.querySelectorAll("#sf-type .seg-btn").forEach((b) =>
      b.addEventListener("click", () => {
        state.factoryType = b.dataset.t;
        state.calls++;
        ctx.log(`Factory instantiated ${state.factoryType}Payment`, "ok");
        renderControls();
        render();
      })
    );
  }

  return {
    id: "lld-singleton-factory",
    eyebrow: "LLD 03 — CREATIONAL PATTERNS I",
    title: "Singleton & Factory",
    subtitle: "Control object instantiation: enforce one global instance safely under concurrency, or delegate subtype creation to a factory.",
    hint: "Disable locking and run concurrent threads to trigger a Singleton race",
    legend: [
      { color: "#059669", label: "Single / Active Instance" },
      { color: "#dc2626", label: "Race Condition Duplicate" },
    ],
    experiments: [
      { label: "Trigger Singleton Race", run: () => { state = { ...state, mode: "singleton", threadSafe: false, instances: 2, calls: state.calls + 3 }; renderControls(); render(); ctx.log("Race condition created 2 instances!", "err"); } },
      { label: "Switch to Factory", run: () => { state = { ...state, mode: "factory", factoryType: "Card" }; renderControls(); render(); } },
    ],
    mount() { state = { mode: "singleton", threadSafe: true, instances: 1, calls: 0, factoryType: "UPI" }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

/* ============================================================
   LLD 04: Creational — Builder & Prototype
   ============================================================ */
export function createBuilderPrototypeConcept(ctx) {
  let state = { mode: "builder", parts: { url: true, auth: true, timeout: false, retries: false }, deepClone: true, mutated: false };

  function render() {
    const svg = createSvg(ctx.stageContainer);
    if (state.mode === "builder") {
      const steps = [
        { k: "url", label: ".url('/api/orders')" },
        { k: "auth", label: ".bearerToken(jwt)" },
        { k: "timeout", label: ".timeout(3000ms)" },
        { k: "retries", label: ".retries(3)" },
      ];
      steps.forEach((s, i) => {
        const on = state.parts[s.k];
        drawBox(svg, { x: 75, y: 65 + i * 82, w: 225, h: 54, title: s.label, sub: on ? "INCLUDED" : "SKIPPED", accent: on ? "#2563eb" : "#dedad0", fill: on ? "#eff6ff" : "#faf9f5" });
        if (on) svg.appendChild(el("line", { x1: 305, y1: 92 + i * 82, x2: 430, y2: 215, stroke: "#2563eb", "stroke-width": 1.7, "marker-end": "url(#arrow-cobalt)" }));
      });
      drawBox(svg, { x: 435, y: 175, w: 150, h: 80, title: ".build()", sub: "validates & freezes", dark: true });
      svg.appendChild(el("line", { x1: 590, y1: 215, x2: 655, y2: 215, stroke: "#059669", "stroke-width": 2, "marker-end": "url(#arrow-emerald)" }));
      const fields = Object.entries(state.parts).filter(([, v]) => v).map(([k]) => `+ ${k}: configured`);
      drawUmlBox(svg, { x: 665, y: 135, w: 235, title: "HttpRequest", stereotype: "<<immutable>>", fields: fields.length ? fields : ["(empty request)"], accent: "#059669" });
    } else {
      // Prototype: Shallow vs Deep Clone
      drawUmlBox(svg, { x: 80, y: 110, w: 220, title: "OriginalConfig", fields: ["env = 'prod'", "tags -> @0xA1"], accent: "#161614" });
      drawUmlBox(svg, { x: 80, y: 265, w: 220, title: "ClonedConfig", fields: ["env = 'staging'", state.deepClone ? "tags -> @0xB9" : "tags -> @0xA1 (SHARED!)"], accent: state.deepClone ? "#059669" : "#dc2626" });

      drawBox(svg, { x: 540, y: 115, w: 260, h: 74, title: "Heap Array @0xA1", sub: state.mutated && !state.deepClone ? "['v1', 'HACKED!'] (corrupted!)" : "['v1', 'stable']", accent: state.mutated && !state.deepClone ? "#dc2626" : "#161614", fill: state.mutated && !state.deepClone ? "#fef2f2" : "#ffffff" });
      svg.appendChild(el("line", { x1: 305, y1: 165, x2: 535, y2: 152, stroke: "#161614", "stroke-width": 1.8, "marker-end": "url(#arrow-ink)" }));

      if (state.deepClone) {
        drawBox(svg, { x: 540, y: 265, w: 260, h: 74, title: "Heap Array @0xB9", sub: state.mutated ? "['v1', 'canary'] (isolated)" : "['v1', 'stable']", accent: "#059669", fill: "#f0fdf4" });
        svg.appendChild(el("line", { x1: 305, y1: 315, x2: 535, y2: 302, stroke: "#059669", "stroke-width": 1.8, "marker-end": "url(#arrow-emerald)" }));
      } else {
        svg.appendChild(el("line", { x1: 305, y1: 315, x2: 535, y2: 168, stroke: "#dc2626", "stroke-width": 2, "stroke-dasharray": "5 4", "marker-end": "url(#arrow-vermilion)" }));
      }
    }

    const activeCount = Object.values(state.parts).filter(Boolean).length;
    setMetrics(ctx, [
      { label: "Pattern", value: state.mode.toUpperCase(), tone: "cobalt" },
      { label: state.mode === "builder" ? "Active Fields" : "Clone Mode", value: state.mode === "builder" ? `${activeCount}/4` : state.deepClone ? "DEEP" : "SHALLOW", tone: state.mode === "prototype" && !state.deepClone ? "vermilion" : "emerald" },
      { label: "Immutability", value: state.mode === "builder" ? "SAFE" : state.deepClone ? "ISOLATED" : "ALIASED" },
    ]);

    ctx.guideBody.innerHTML =
      state.mode === "builder"
        ? `<div class="guide-callout"><strong>Builder</strong> constructs complex objects with many optional parameters step-by-step, avoiding telescoping constructors like <code>new Req(url, null, null, 3000, true)</code>.</div>`
        : `<div class="guide-callout"><strong>Prototype</strong> clones an existing expensive object instead of rebuilding from scratch. Watch how a <strong>Shallow Clone</strong> aliases nested heap arrays!</div>`;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group">
        <div class="control-row"><span class="control-label">Pattern</span></div>
        <div class="segmented-control" id="bp-mode">
          <button class="seg-btn ${state.mode === "builder" ? "active" : ""}" data-m="builder">Builder</button>
          <button class="seg-btn ${state.mode === "prototype" ? "active" : ""}" data-m="prototype">Prototype (Clone)</button>
        </div>
      </div>
      ${
        state.mode === "builder"
          ? `<div class="btn-row">
              ${Object.keys(state.parts).map((k) => `<button class="action-btn ${state.parts[k] ? "primary" : ""}" data-part="${k}">${state.parts[k] ? "✓" : "+"} ${k}</button>`).join("")}
            </div>`
          : `<div class="btn-row">
              <button class="action-btn ${state.deepClone ? "primary" : "danger"}" id="bp-toggle-clone">Mode: ${state.deepClone ? "Deep Clone" : "Shallow Clone"}</button>
              <button class="action-btn danger" id="bp-mutate">Mutate Clone Tags</button>
            </div>`
      }
    `;
    ctx.controlsBody.querySelectorAll("#bp-mode .seg-btn").forEach((b) =>
      b.addEventListener("click", () => { state.mode = b.dataset.m; renderControls(); render(); })
    );
    ctx.controlsBody.querySelectorAll("[data-part]").forEach((b) =>
      b.addEventListener("click", () => {
        const k = b.dataset.part;
        state.parts[k] = !state.parts[k];
        renderControls();
        render();
      })
    );
    const tc = document.getElementById("bp-toggle-clone");
    if (tc) tc.addEventListener("click", () => { state.deepClone = !state.deepClone; state.mutated = false; renderControls(); render(); });
    const mut = document.getElementById("bp-mutate");
    if (mut) mut.addEventListener("click", () => { state.mutated = true; ctx.log(state.deepClone ? "Mutated clone — original untouched" : "Shallow clone corrupted original array!", state.deepClone ? "ok" : "err"); render(); });
  }

  return {
    id: "lld-builder-prototype",
    eyebrow: "LLD 04 — CREATIONAL PATTERNS II",
    title: "Builder & Prototype",
    subtitle: "Assemble immutable objects fluently step-by-step, or clone pre-configured prototypes while avoiding shallow-copy aliasing bugs.",
    hint: "Toggle optional builder steps or mutate a shallow vs deep clone",
    legend: [{ color: "#2563eb", label: "Configured Step" }, { color: "#059669", label: "Safe / Isolated" }, { color: "#dc2626", label: "Aliased Mutation" }],
    experiments: [
      { label: "See Shallow Clone Bug", run: () => { state = { ...state, mode: "prototype", deepClone: false, mutated: true }; renderControls(); render(); } },
      { label: "Full HTTP Builder", run: () => { state = { ...state, mode: "builder", parts: { url: true, auth: true, timeout: true, retries: true } }; renderControls(); render(); } },
    ],
    mount() { state = { mode: "builder", parts: { url: true, auth: true, timeout: false, retries: false }, deepClone: true, mutated: false }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

/* ============================================================
   LLD 05: Structural — Adapter, Decorator & Proxy
   ============================================================ */
export function createStructural1Concept(ctx) {
  let state = { mode: "decorator", layers: ["Compression", "Encryption"], proxyCacheHit: true };

  function render() {
    const svg = createSvg(ctx.stageContainer);
    if (state.mode === "decorator") {
      // Nested concentric wrapper boxes!
      const base = { x: 240, y: 55, w: 480, h: 330 };
      const all = [...state.layers, "Core: FileDataSource"];
      all.forEach((name, idx) => {
        const pad = idx * 34;
        const isCore = idx === all.length - 1;
        const rect = el("rect", {
          x: base.x + pad,
          y: base.y + pad,
          width: base.w - pad * 2,
          height: base.h - pad * 2,
          rx: 8,
          fill: isCore ? "#161614" : idx % 2 === 0 ? "#eff6ff" : "#f0fdf4",
          stroke: isCore ? "#161614" : idx % 2 === 0 ? "#2563eb" : "#059669",
          "stroke-width": 1.6,
        });
        svg.appendChild(rect);
        const lbl = el("text", {
          x: base.x + pad + 14,
          y: isCore ? base.y + base.h / 2 + 5 : base.y + pad + 22,
          fill: isCore ? "#ffffff" : "#161614",
          "font-family": "var(--font-mono)",
          "font-size": 12,
          "font-weight": 600,
        });
        lbl.textContent = isCore ? name : `+ Decorator: ${name}`;
        svg.appendChild(lbl);
      });
    } else if (state.mode === "adapter") {
      drawBox(svg, { x: 65, y: 175, w: 190, h: 80, title: "Analytics App", sub: "expects JSON", accent: "#2563eb" });
      drawUmlBox(svg, { x: 355, y: 150, w: 235, title: "XmlToJsonAdapter", stereotype: "<<adapter>>", methods: ["+ getJson() -> parse(xml)"], dark: true });
      drawBox(svg, { x: 685, y: 175, w: 205, h: 80, title: "Legacy Stock API", sub: "returns <xml/>", accent: "#d97706" });
      svg.appendChild(el("line", { x1: 260, y1: 215, x2: 350, y2: 215, stroke: "#2563eb", "stroke-width": 2, "marker-end": "url(#arrow-cobalt)" }));
      svg.appendChild(el("line", { x1: 595, y1: 215, x2: 680, y2: 215, stroke: "#d97706", "stroke-width": 2, "marker-end": "url(#arrow-ink)" }));
    } else {
      drawBox(svg, { x: 75, y: 175, w: 175, h: 80, title: "Client", sub: "getVideo('42')", accent: "#2563eb" });
      drawUmlBox(svg, { x: 350, y: 145, w: 245, title: "CachedVideoProxy", stereotype: "<<proxy>>", fields: ["- cache: Map"], methods: ["+ authCheck() + cache()"], dark: true });
      drawBox(svg, { x: 695, y: 175, w: 195, h: 80, title: "RealVideoService", sub: state.proxyCacheHit ? "SKIPPED (0ms)" : "CALLED (240ms)", accent: state.proxyCacheHit ? "#dedad0" : "#059669" });
      svg.appendChild(el("line", { x1: 255, y1: 215, x2: 345, y2: 215, stroke: "#2563eb", "stroke-width": 2, "marker-end": "url(#arrow-cobalt)" }));
      svg.appendChild(el("line", { x1: 600, y1: 215, x2: 690, y2: 215, stroke: state.proxyCacheHit ? "#dedad0" : "#059669", "stroke-width": 2, "stroke-dasharray": state.proxyCacheHit ? "5 5" : "none", "marker-end": state.proxyCacheHit ? "url(#arrow-muted)" : "url(#arrow-emerald)" }));
    }

    setMetrics(ctx, [
      { label: "Pattern", value: state.mode.toUpperCase(), tone: "cobalt" },
      { label: "Active Wrappers", value: state.mode === "decorator" ? state.layers.length : 1 },
      { label: "Interface", value: state.mode === "adapter" ? "TRANSLATED" : "SAME", tone: "emerald" },
    ]);

    const notes = {
      decorator: "<strong>Decorator</strong> dynamically stacks behaviors (Compression, Encryption, Logging) at runtime without subclass explosion.",
      adapter: "<strong>Adapter</strong> converts an incompatible third-party interface (XML) into the interface your app expects (JSON).",
      proxy: "<strong>Proxy</strong> stands in front of a real object with the <em>exact same interface</em> to add caching, auth, or lazy loading.",
    };
    ctx.guideBody.innerHTML = `<div class="guide-callout">${notes[state.mode]}</div>`;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group">
        <div class="control-row"><span class="control-label">Structural Pattern</span></div>
        <div class="segmented-control" id="st1-mode">
          <button class="seg-btn ${state.mode === "decorator" ? "active" : ""}" data-m="decorator">Decorator</button>
          <button class="seg-btn ${state.mode === "adapter" ? "active" : ""}" data-m="adapter">Adapter</button>
          <button class="seg-btn ${state.mode === "proxy" ? "active" : ""}" data-m="proxy">Proxy</button>
        </div>
      </div>
      ${
        state.mode === "decorator"
          ? `<div class="btn-row">
              ${["Logging", "Compression", "Encryption"].map((l) => `<button class="action-btn ${state.layers.includes(l) ? "primary" : ""}" data-layer="${l}">${state.layers.includes(l) ? "✓" : "+"} ${l}</button>`).join("")}
            </div>`
          : state.mode === "proxy"
          ? `<div class="btn-row"><button class="action-btn primary" id="st1-proxy-hit">Toggle Cache: ${state.proxyCacheHit ? "HIT (Bypass Real)" : "MISS (Call Real)"}</button></div>`
          : ""
      }
    `;
    ctx.controlsBody.querySelectorAll("#st1-mode .seg-btn").forEach((b) => b.addEventListener("click", () => { state.mode = b.dataset.m; renderControls(); render(); }));
    ctx.controlsBody.querySelectorAll("[data-layer]").forEach((b) =>
      b.addEventListener("click", () => {
        const l = b.dataset.layer;
        state.layers = state.layers.includes(l) ? state.layers.filter((x) => x !== l) : [l, ...state.layers];
        renderControls();
        render();
      })
    );
    const ph = document.getElementById("st1-proxy-hit");
    if (ph) ph.addEventListener("click", () => { state.proxyCacheHit = !state.proxyCacheHit; renderControls(); render(); });
  }

  return {
    id: "lld-structural-1",
    eyebrow: "LLD 05 — STRUCTURAL PATTERNS I",
    title: "Adapter, Decorator & Proxy",
    subtitle: "Wrap objects cleanly to translate interfaces, stack runtime behaviors dynamically, or intercept access for caching and auth.",
    hint: "Stack/remove Decorator layers or toggle Proxy cache interception",
    legend: [{ color: "#2563eb", label: "Wrapper Layer" }, { color: "#161614", label: "Core / Proxy" }],
    experiments: [
      { label: "Stack All 3 Decorators", run: () => { state.mode = "decorator"; state.layers = ["Logging", "Compression", "Encryption"]; renderControls(); render(); } },
      { label: "Proxy Cache Bypass", run: () => { state.mode = "proxy"; state.proxyCacheHit = true; renderControls(); render(); } },
    ],
    mount() { state = { mode: "decorator", layers: ["Compression", "Encryption"], proxyCacheHit: true }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

/* ============================================================
   LLD 06: Structural — Facade & Composite
   ============================================================ */
export function createStructural2Concept(ctx) {
  let state = { mode: "facade", step: 0, highlightTree: false };

  function render() {
    const svg = createSvg(ctx.stageContainer);
    if (state.mode === "facade") {
      drawBox(svg, { x: 60, y: 185, w: 165, h: 68, title: "Web Client", sub: "placeOrder()", accent: "#2563eb" });
      drawUmlBox(svg, { x: 300, y: 155, w: 225, title: "OrderFacade", stereotype: "<<facade>>", methods: ["+ placeOrder(cart)"], dark: true });
      svg.appendChild(el("line", { x1: 230, y1: 219, x2: 295, y2: 219, stroke: "#2563eb", "stroke-width": 2, "marker-end": "url(#arrow-cobalt)" }));

      const subs = ["InventoryService", "PaymentService", "ShippingService", "NotificationSvc"];
      subs.forEach((s, i) => {
        const y = 60 + i * 86;
        const active = state.step > i;
        drawBox(svg, { x: 640, y, w: 235, h: 56, title: s, sub: active ? "CALLED" : "idle", accent: active ? "#059669" : "#c4bfb2", fill: active ? "#f0fdf4" : "#ffffff" });
        svg.appendChild(el("line", { x1: 530, y1: 215, x2: 635, y2: y + 28, stroke: active ? "#059669" : "#dedad0", "stroke-width": active ? 2 : 1.3, "marker-end": active ? "url(#arrow-emerald)" : "url(#arrow-muted)" }));
      });
    } else {
      // Composite: Folder / File tree
      const nodes = [
        { x: 380, y: 40, title: "/root (Folder)", sub: "getSize() = 420 KB", dark: true },
        { x: 160, y: 175, title: "/src (Folder)", sub: "getSize() = 300 KB", accent: "#2563eb" },
        { x: 600, y: 175, title: "README.md (File)", sub: "120 KB", accent: "#059669" },
        { x: 60, y: 315, title: "app.js (File)", sub: "180 KB", accent: "#059669" },
        { x: 280, y: 315, title: "db.js (File)", sub: "120 KB", accent: "#059669" },
      ];
      const edges = [[0, 1], [0, 2], [1, 3], [1, 4]];
      edges.forEach(([a, b]) => {
        svg.appendChild(el("line", { x1: nodes[a].x + 95, y1: nodes[a].y + 62, x2: nodes[b].x + 95, y2: nodes[b].y, stroke: state.highlightTree ? "#2563eb" : "#c4bfb2", "stroke-width": state.highlightTree ? 2.2 : 1.5 }));
      });
      nodes.forEach((n) => drawBox(svg, { x: n.x, y: n.y, w: 190, h: 62, title: n.title, sub: n.sub, accent: n.accent || "#161614", dark: n.dark }));
    }

    setMetrics(ctx, [
      { label: "Pattern", value: state.mode.toUpperCase(), tone: "cobalt" },
      { label: state.mode === "facade" ? "Subsystems Hit" : "Total Tree Size", value: state.mode === "facade" ? `${state.step}/4` : "420 KB", tone: "emerald" },
    ]);
    ctx.guideBody.innerHTML =
      state.mode === "facade"
        ? `<div class="guide-callout"><strong>Facade</strong> hides messy multi-subsystem orchestration behind one clean entry point (<code>OrderFacade.placeOrder()</code>).</div>`
        : `<div class="guide-callout"><strong>Composite</strong> treats leaf nodes (<code>File</code>) and containers (<code>Folder</code>) uniformly via one interface (<code>Node.getSize()</code>), enabling recursive tree operations.</div>`;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group">
        <div class="control-row"><span class="control-label">Pattern</span></div>
        <div class="segmented-control" id="st2-mode">
          <button class="seg-btn ${state.mode === "facade" ? "active" : ""}" data-m="facade">Facade</button>
          <button class="seg-btn ${state.mode === "composite" ? "active" : ""}" data-m="composite">Composite Tree</button>
        </div>
      </div>
      <div class="btn-row">
        ${state.mode === "facade" ? `<button class="action-btn primary" id="st2-run">Execute placeOrder()</button>` : `<button class="action-btn primary" id="st2-calc">Traverse getSize()</button>`}
      </div>
    `;
    ctx.controlsBody.querySelectorAll("#st2-mode .seg-btn").forEach((b) => b.addEventListener("click", () => { state.mode = b.dataset.m; state.step = 0; renderControls(); render(); }));
    const run = document.getElementById("st2-run");
    if (run) run.addEventListener("click", () => {
      state.step = 0;
      [1, 2, 3, 4].forEach((n) => setTimeout(() => { state.step = n; render(); }, n * 240));
      ctx.log("OrderFacade orchestrating 4 subsystems...", "ok");
    });
    const calc = document.getElementById("st2-calc");
    if (calc) calc.addEventListener("click", () => {
      state.highlightTree = true;
      ctx.log("Composite getSize(): 180 + 120 + 120 = 420 KB", "ok");
      render();
    });
  }

  return {
    id: "lld-structural-2",
    eyebrow: "LLD 06 — STRUCTURAL PATTERNS II",
    title: "Facade & Composite",
    subtitle: "Simplify complex subsystem workflows behind a single Facade, or model hierarchical part-whole trees with Composite.",
    hint: "Run placeOrder() or traverse the recursive file system tree",
    legend: [{ color: "#161614", label: "Facade / Root" }, { color: "#059669", label: "Subsystem / Leaf" }],
    experiments: [{ label: "Run Facade Flow", run: () => { state.mode = "facade"; state.step = 4; renderControls(); render(); } }],
    mount() { state = { mode: "facade", step: 0, highlightTree: false }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

/* ============================================================
   LLD 07: Behavioral — Observer & Strategy
   ============================================================ */
export function createBehavioral1Concept(ctx) {
  let state = { mode: "observer", subs: ["EmailSvc", "Analytics", "PushApp"], lastEvent: "none", strategy: "surge", baseFare: 100 };

  function render() {
    const svg = createSvg(ctx.stageContainer);
    if (state.mode === "observer") {
      drawUmlBox(svg, { x: 80, y: 150, w: 235, title: "OrderSubject", stereotype: "<<publisher>>", fields: [`lastEvent: ${state.lastEvent}`], methods: ["+ notifyAll()"], dark: true });
      const allSubs = ["EmailSvc", "Analytics", "PushApp", "AuditLog"];
      allSubs.forEach((s, i) => {
        const active = state.subs.includes(s);
        const y = 55 + i * 90;
        drawBox(svg, { x: 585, y, w: 235, h: 58, title: s, sub: active ? `notified (${state.lastEvent})` : "unsubscribed", accent: active ? "#059669" : "#dedad0", fill: active ? "#f0fdf4" : "#faf9f5" });
        if (active) svg.appendChild(el("line", { x1: 320, y1: 215, x2: 580, y2: y + 29, stroke: "#059669", "stroke-width": 2, "marker-end": "url(#arrow-emerald)" }));
      });
    } else {
      const mult = { regular: 1.0, surge: 1.8, promo: 0.75 }[state.strategy];
      const finalPrice = Math.round(state.baseFare * mult);
      drawUmlBox(svg, { x: 85, y: 155, w: 235, title: "PricingContext", fields: [`baseFare = $${state.baseFare}`, `result = $${finalPrice}`], methods: ["+ setStrategy(s)"], dark: true });
      const strats = [
        { k: "regular", name: "RegularStrategy", sub: "1.0x base fare", y: 75 },
        { k: "surge", name: "SurgeStrategy", sub: "1.8x peak demand", y: 185 },
        { k: "promo", name: "PromoStrategy", sub: "0.75x member discount", y: 295 },
      ];
      strats.forEach((st) => {
        const active = st.k === state.strategy;
        drawBox(svg, { x: 560, y: st.y, w: 255, h: 66, title: st.name, sub: st.sub, accent: active ? "#2563eb" : "#c4bfb2", fill: active ? "#eff6ff" : "#ffffff" });
        svg.appendChild(el("line", { x1: 325, y1: 218, x2: 555, y2: st.y + 33, stroke: active ? "#2563eb" : "#dedad0", "stroke-width": active ? 2.2 : 1.2, "marker-end": active ? "url(#arrow-cobalt)" : "url(#arrow-muted)" }));
      });
    }

    setMetrics(ctx, [
      { label: "Pattern", value: state.mode.toUpperCase(), tone: "cobalt" },
      { label: state.mode === "observer" ? "Subscribers" : "Active Strategy", value: state.mode === "observer" ? state.subs.length : state.strategy.toUpperCase(), tone: "emerald" },
    ]);
    ctx.guideBody.innerHTML =
      state.mode === "observer"
        ? `<div class="guide-callout"><strong>Observer (Pub-Sub)</strong> lets multiple listeners subscribe/unsubscribe dynamically without the Publisher knowing their concrete types.</div>`
        : `<div class="guide-callout"><strong>Strategy</strong> encapsulates interchangeable algorithms (pricing, routing, sorting) so you can swap behavior at runtime without <code>if/else</code> blocks.</div>`;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group">
        <div class="control-row"><span class="control-label">Pattern</span></div>
        <div class="segmented-control" id="bh1-mode">
          <button class="seg-btn ${state.mode === "observer" ? "active" : ""}" data-m="observer">Observer</button>
          <button class="seg-btn ${state.mode === "strategy" ? "active" : ""}" data-m="strategy">Strategy</button>
        </div>
      </div>
      ${
        state.mode === "observer"
          ? `<div class="btn-row">
              <button class="action-btn primary" id="bh1-pub">Publish OrderPaid</button>
              ${["EmailSvc", "Analytics", "PushApp", "AuditLog"].map((s) => `<button class="action-btn" data-sub="${s}">${state.subs.includes(s) ? "✓" : "+"} ${s}</button>`).join("")}
            </div>`
          : `<div class="segmented-control" id="bh1-strat">
              ${["regular", "surge", "promo"].map((k) => `<button class="seg-btn ${state.strategy === k ? "active" : ""}" data-s="${k}">${k.toUpperCase()}</button>`).join("")}
            </div>`
      }
    `;
    ctx.controlsBody.querySelectorAll("#bh1-mode .seg-btn").forEach((b) => b.addEventListener("click", () => { state.mode = b.dataset.m; renderControls(); render(); }));
    const pub = document.getElementById("bh1-pub");
    if (pub) pub.addEventListener("click", () => { state.lastEvent = `OrderPaid#${Math.floor(Math.random() * 90 + 10)}`; ctx.log(`Broadcast ${state.lastEvent} to ${state.subs.length} observers`, "ok"); render(); });
    ctx.controlsBody.querySelectorAll("[data-sub]").forEach((b) => b.addEventListener("click", () => {
      const s = b.dataset.sub;
      state.subs = state.subs.includes(s) ? state.subs.filter((x) => x !== s) : [...state.subs, s];
      renderControls(); render();
    }));
    ctx.controlsBody.querySelectorAll("#bh1-strat .seg-btn").forEach((b) => b.addEventListener("click", () => { state.strategy = b.dataset.s; ctx.log(`Swapped pricing strategy -> ${state.strategy}`, "info"); renderControls(); render(); }));
  }

  return {
    id: "lld-behavioral-1",
    eyebrow: "LLD 07 — BEHAVIORAL PATTERNS I",
    title: "Observer & Strategy",
    subtitle: "Decouple event producers from listeners with Observer, and swap business algorithms cleanly at runtime with Strategy.",
    hint: "Subscribe/unsubscribe listeners or swap pricing strategies live",
    legend: [{ color: "#059669", label: "Active Subscriber" }, { color: "#2563eb", label: "Selected Strategy" }],
    experiments: [{ label: "Broadcast Event", run: () => { state.mode = "observer"; state.lastEvent = "OrderShipped"; renderControls(); render(); } }],
    mount() { state = { mode: "observer", subs: ["EmailSvc", "Analytics", "PushApp"], lastEvent: "none", strategy: "surge", baseFare: 100 }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

/* ============================================================
   LLD 08: Behavioral — Command & Chain of Responsibility
   ============================================================ */
export function createBehavioral2Concept(ctx) {
  let state = { mode: "command", history: ["Write('Hello')", "Bold(0,5)"], undone: [], chainFailAt: -1, chainStep: 3 };

  function render() {
    const svg = createSvg(ctx.stageContainer);
    if (state.mode === "command") {
      drawBox(svg, { x: 75, y: 165, w: 195, h: 85, title: "Editor Invoker", sub: "execute() / undo()", dark: true });
      // Undo stack
      const stLbl = el("text", { x: 430, y: 60, "text-anchor": "middle", class: "svg-label", "font-size": 13 });
      stLbl.textContent = `Undo Stack (${state.history.length})`;
      svg.appendChild(stLbl);
      state.history.slice(-4).forEach((cmd, i) => {
        drawBox(svg, { x: 330, y: 310 - i * 64, w: 200, h: 50, title: cmd, sub: `Command #${i + 1}`, accent: "#2563eb", fill: "#eff6ff" });
      });

      const rdLbl = el("text", { x: 740, y: 60, "text-anchor": "middle", class: "svg-label", "font-size": 13 });
      rdLbl.textContent = `Redo Stack (${state.undone.length})`;
      svg.appendChild(rdLbl);
      state.undone.slice(-4).forEach((cmd, i) => {
        drawBox(svg, { x: 640, y: 310 - i * 64, w: 200, h: 50, title: cmd, sub: "Undone", accent: "#d97706", fill: "#fffbeb" });
      });
    } else {
      const handlers = ["AuthMiddleware", "RateLimitCheck", "SchemaValidator", "Controller"];
      handlers.forEach((h, i) => {
        const x = 45 + i * 230;
        const failed = state.chainFailAt === i;
        const passed = state.chainStep > i && (state.chainFailAt === -1 || i < state.chainFailAt);
        drawBox(svg, {
          x,
          y: 175,
          w: 185,
          h: 82,
          title: h,
          sub: failed ? "REJECTED (401/400)" : passed ? "next() ->" : "skipped",
          accent: failed ? "#dc2626" : passed ? "#059669" : "#c4bfb2",
          fill: failed ? "#fef2f2" : passed ? "#f0fdf4" : "#ffffff",
        });
        if (i < handlers.length - 1) {
          svg.appendChild(el("line", { x1: x + 190, y1: 216, x2: x + 225, y2: 216, stroke: passed ? "#059669" : "#dedad0", "stroke-width": 2, "marker-end": passed ? "url(#arrow-emerald)" : "url(#arrow-muted)" }));
        }
      });
    }

    setMetrics(ctx, [
      { label: "Pattern", value: state.mode.toUpperCase(), tone: "cobalt" },
      { label: state.mode === "command" ? "Undo Depth" : "Status", value: state.mode === "command" ? state.history.length : state.chainFailAt === -1 ? "200 OK" : "SHORT-CIRCUIT", tone: state.chainFailAt !== -1 && state.mode === "chain" ? "vermilion" : "emerald" },
    ]);
    ctx.guideBody.innerHTML =
      state.mode === "command"
        ? `<div class="guide-callout"><strong>Command</strong> turns actions into first-class objects with <code>execute()</code> and <code>undo()</code>, enabling undo/redo stacks, macro queues, and audit logs.</div>`
        : `<div class="guide-callout"><strong>Chain of Responsibility</strong> passes a request along a pipeline of handlers (Express/Spring middleware). Any handler can short-circuit and reject early.</div>`;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group">
        <div class="control-row"><span class="control-label">Pattern</span></div>
        <div class="segmented-control" id="bh2-mode">
          <button class="seg-btn ${state.mode === "command" ? "active" : ""}" data-m="command">Command (Undo/Redo)</button>
          <button class="seg-btn ${state.mode === "chain" ? "active" : ""}" data-m="chain">Chain of Resp.</button>
        </div>
      </div>
      ${
        state.mode === "command"
          ? `<div class="btn-row">
              <button class="action-btn primary" id="bh2-exec">+ Execute Command</button>
              <button class="action-btn" id="bh2-undo">Undo</button>
              <button class="action-btn" id="bh2-redo">Redo</button>
            </div>`
          : `<div class="btn-row">
              <button class="action-btn primary" id="bh2-pass">Valid Request (Pass All)</button>
              <button class="action-btn danger" id="bh2-fail-auth">Fail at Auth</button>
              <button class="action-btn danger" id="bh2-fail-val">Fail at Validator</button>
            </div>`
      }
    `;
    ctx.controlsBody.querySelectorAll("#bh2-mode .seg-btn").forEach((b) => b.addEventListener("click", () => { state.mode = b.dataset.m; renderControls(); render(); }));
    const ex = document.getElementById("bh2-exec");
    if (ex) ex.addEventListener("click", () => { const pool = ["Insert('!')", "Italic(0,4)", "Resize(18px)", "Color(#2563eb)"]; state.history.push(pool[state.history.length % pool.length]); state.undone = []; render(); });
    const un = document.getElementById("bh2-undo");
    if (un) un.addEventListener("click", () => { if (state.history.length) { state.undone.push(state.history.pop()); render(); } });
    const rd = document.getElementById("bh2-redo");
    if (rd) rd.addEventListener("click", () => { if (state.undone.length) { state.history.push(state.undone.pop()); render(); } });
    const pa = document.getElementById("bh2-pass");
    if (pa) pa.addEventListener("click", () => { state.chainFailAt = -1; state.chainStep = 4; ctx.log("Request passed all 4 handlers", "ok"); render(); });
    const fa = document.getElementById("bh2-fail-auth");
    if (fa) fa.addEventListener("click", () => { state.chainFailAt = 0; state.chainStep = 1; ctx.log("Short-circuited at AuthMiddleware (401)", "err"); render(); });
    const fv = document.getElementById("bh2-fail-val");
    if (fv) fv.addEventListener("click", () => { state.chainFailAt = 2; state.chainStep = 3; ctx.log("Short-circuited at SchemaValidator (400)", "err"); render(); });
  }

  return {
    id: "lld-behavioral-2",
    eyebrow: "LLD 08 — BEHAVIORAL PATTERNS II",
    title: "Command & Chain of Resp.",
    subtitle: "Encapsulate reversible actions into Command stacks, or build short-circuiting middleware pipelines with Chain of Responsibility.",
    hint: "Push/Undo commands or inject a middleware rejection",
    legend: [{ color: "#2563eb", label: "Executed Command" }, { color: "#059669", label: "Passed Handler" }, { color: "#dc2626", label: "Short-Circuited" }],
    experiments: [{ label: "Short-Circuit Auth", run: () => { state.mode = "chain"; state.chainFailAt = 0; state.chainStep = 1; renderControls(); render(); } }],
    mount() { state = { mode: "command", history: ["Write('Hello')", "Bold(0,5)"], undone: [], chainFailAt: -1, chainStep: 4 }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}
