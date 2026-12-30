import { el, createSvg, drawBox, setMetrics } from "../svgUtils.js";

/* ============================================================
   LLD 09: Parking Lot System
   ============================================================ */
export function createParkingLotConcept(ctx) {
  let state = {};
  function init() {
    const types = ["COMPACT", "COMPACT", "EV", "LARGE", "COMPACT", "LARGE"];
    state = {
      strategy: "nearest",
      revenue: 0,
      ticketSeq: 100,
      spots: [0, 1].flatMap((floor) =>
        types.map((type, idx) => ({
          id: `F${floor + 1}-${idx + 1}`,
          floor,
          idx,
          type,
          vehicle: null,
          parkedAt: 0,
        }))
      ),
    };
  }

  function park(vType) {
    const candidates = state.spots.filter(
      (s) => !s.vehicle && (s.type === vType || (vType === "COMPACT" && s.type === "LARGE"))
    );
    if (!candidates.length) {
      ctx.log(`Lot full for ${vType}!`, "err");
      return;
    }
    let chosen = candidates[0];
    if (state.strategy === "spread") {
      const f0 = state.spots.filter((s) => s.floor === 0 && s.vehicle).length;
      const f1 = state.spots.filter((s) => s.floor === 1 && s.vehicle).length;
      const prefFloor = f0 <= f1 ? 0 : 1;
      chosen = candidates.find((s) => s.floor === prefFloor) || candidates[0];
    }
    chosen.vehicle = `${vType[0]}#${++state.ticketSeq}`;
    chosen.parkedAt = Date.now();
    ctx.log(`Parked ${chosen.vehicle} at ${chosen.id} (${chosen.type})`, "ok");
    render();
  }

  function unpark(spot) {
    if (!spot.vehicle) return;
    const fee = spot.type === "LARGE" ? 12 : spot.type === "EV" ? 10 : 6;
    state.revenue += fee;
    ctx.log(`Unparked ${spot.vehicle} from ${spot.id} — paid $${fee}`, "info");
    spot.vehicle = null;
    render();
  }

  function render() {
    const svg = createSvg(ctx.stageContainer);
    [0, 1].forEach((floor) => {
      const fy = 60 + floor * 190;
      const lbl = el("text", { x: 60, y: fy - 12, class: "svg-label", "font-size": 13 });
      lbl.textContent = `FLOOR ${floor + 1}  (Entry Gate ->)`;
      svg.appendChild(lbl);

      state.spots
        .filter((s) => s.floor === floor)
        .forEach((s, i) => {
          const x = 60 + i * 142;
          const occ = Boolean(s.vehicle);
          const accent = occ ? "#2563eb" : s.type === "EV" ? "#059669" : s.type === "LARGE" ? "#d97706" : "#c4bfb2";
          const g = drawBox(svg, {
            x,
            y: fy,
            w: 128,
            h: 112,
            title: s.id,
            sub: occ ? s.vehicle : s.type,
            accent,
            fill: occ ? "#eff6ff" : "#ffffff",
            clickable: occ,
          });
          const tag = el("text", { x: 64, y: 96, "text-anchor": "middle", fill: occ ? "#dc2626" : "#8a867c", "font-family": "var(--font-mono)", "font-size": 9.5 });
          tag.textContent = occ ? "click to exit" : "FREE";
          g.appendChild(tag);
          if (occ) g.addEventListener("click", () => unpark(s));
        });
    });

    const used = state.spots.filter((s) => s.vehicle).length;
    setMetrics(ctx, [
      { label: "Occupied", value: `${used}/${state.spots.length}`, tone: used === state.spots.length ? "vermilion" : "cobalt" },
      { label: "Free Spots", value: state.spots.length - used, tone: "emerald" },
      { label: "Revenue", value: `$${state.revenue}` },
      { label: "Strategy", value: state.strategy.toUpperCase() },
    ]);

    ctx.guideBody.innerHTML = `
      <div class="guide-callout"><strong>Core Entities:</strong> <code>ParkingLot</code> -> <code>Floor</code> -> <code>ParkingSpot</code>, <code>Ticket</code>, <code>ParkingStrategy</code> (Strategy Pattern), and <code>FeeCalculator</code>.</div>
      <ul class="guide-list">
        <li><strong>Concurrency:</strong> Use a per-spot lock or atomic DB update (<code>WHERE status = 'FREE'</code>) so two entry gates never assign the same spot.</li>
      </ul>
    `;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group">
        <div class="control-row"><span class="control-label">Spot Assignment Strategy</span></div>
        <div class="segmented-control" id="pl-strat">
          <button class="seg-btn ${state.strategy === "nearest" ? "active" : ""}" data-s="nearest">Nearest Entry</button>
          <button class="seg-btn ${state.strategy === "spread" ? "active" : ""}" data-s="spread">Even Floor Spread</button>
        </div>
      </div>
      <div class="btn-row">
        <button class="action-btn primary" id="pl-car">+ Park Compact</button>
        <button class="action-btn" id="pl-ev">+ Park EV</button>
        <button class="action-btn" id="pl-truck">+ Park Large</button>
      </div>
    `;
    ctx.controlsBody.querySelectorAll("#pl-strat .seg-btn").forEach((b) => b.addEventListener("click", () => { state.strategy = b.dataset.s; renderControls(); render(); }));
    document.getElementById("pl-car").addEventListener("click", () => park("COMPACT"));
    document.getElementById("pl-ev").addEventListener("click", () => park("EV"));
    document.getElementById("pl-truck").addEventListener("click", () => park("LARGE"));
  }

  return {
    id: "lld-parking-lot",
    eyebrow: "LLD 09 — MACHINE CODING I",
    title: "Parking Lot System",
    subtitle: "Multi-floor spot allocation with vehicle-type compatibility, swappable allocation strategies, and exit fee billing.",
    hint: "Park vehicles below, then click any occupied spot to unpark & bill",
    legend: [{ color: "#2563eb", label: "Occupied" }, { color: "#059669", label: "EV Spot" }, { color: "#d97706", label: "Large Spot" }],
    experiments: [{ label: "Fill 5 Vehicles", run: () => { ["COMPACT", "EV", "LARGE", "COMPACT", "EV"].forEach((t) => park(t)); } }],
    mount() { init(); renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

/* ============================================================
   LLD 10: Elevator System
   ============================================================ */
export function createElevatorConcept(ctx) {
  let state = {};
  let svg = null;
  function init() {
    state = {
      algo: "nearest",
      cars: [
        { id: "Car A", floor: 0, targetQueue: [], dir: 0 },
        { id: "Car B", floor: 4, targetQueue: [], dir: 0 },
      ],
      served: 0,
    };
  }

  function callFloor(f) {
    let best = state.cars[0];
    let bestScore = Infinity;
    state.cars.forEach((c) => {
      const dist = Math.abs(c.floor - f) + c.targetQueue.length * 1.5;
      if (dist < bestScore) { bestScore = dist; best = c; }
    });
    if (!best.targetQueue.includes(f)) {
      best.targetQueue.push(f);
      if (state.algo === "scan") best.targetQueue.sort((a, b) => Math.abs(a - best.floor) - Math.abs(b - best.floor));
      ctx.log(`Dispatched ${best.id} -> Floor ${f}`, "info");
    }
  }

  function render() {
    svg = createSvg(ctx.stageContainer);
    // Draw 6 floors (0..5)
    for (let f = 0; f < 6; f++) {
      const y = 375 - f * 64;
      svg.appendChild(el("line", { x1: 110, y1: y + 28, x2: 840, y2: y + 28, stroke: "#e2dfd7", "stroke-width": 1.2 }));
      const lbl = el("text", { x: 75, y: y + 10, class: "svg-sub", "font-size": 12, "font-weight": 600 });
      lbl.textContent = `F${f}`;
      svg.appendChild(lbl);

      // Call button
      const btn = drawBox(svg, { x: 710, y: y - 14, w: 120, h: 32, title: `Call F${f}`, accent: "#c4bfb2", clickable: true });
      btn.addEventListener("click", () => callFloor(f));
    }

    // Shafts & animated cars
    state.cars.forEach((c, idx) => {
      const sx = 230 + idx * 220;
      svg.appendChild(el("rect", { x: sx, y: 26, width: 110, height: 386, rx: 4, fill: "#efece4", stroke: "#c4bfb2" }));
      const cy = 375 - c.floor * 64 - 22;
      drawBox(svg, { x: sx + 8, y: cy, w: 94, h: 48, title: c.id, sub: `F${Math.round(c.floor)} ${c.dir > 0 ? "▲" : c.dir < 0 ? "▼" : "●"}`, dark: true });
    });

    setMetrics(ctx, [
      { label: "Car A", value: `F${Math.round(state.cars[0].floor)}`, tone: "cobalt" },
      { label: "Car B", value: `F${Math.round(state.cars[1].floor)}`, tone: "cobalt" },
      { label: "Trips Served", value: state.served, tone: "emerald" },
      { label: "Scheduler", value: state.algo.toUpperCase() },
    ]);

    ctx.guideBody.innerHTML = `
      <div class="guide-callout"><strong>SCAN / LOOK Algorithm:</strong> Keeps moving in the current direction serving all requests along the way before reversing—preventing starvation just like disk arm scheduling.</div>
      <ul class="guide-list">
        <li><strong>Core Classes:</strong> <code>ElevatorController</code>, <code>ElevatorCar</code>, <code>RequestQueue</code> (MinHeap for UP, MaxHeap for DOWN), <code>DispatchStrategy</code>.</li>
      </ul>
    `;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group">
        <div class="control-row"><span class="control-label">Dispatch Algorithm</span></div>
        <div class="segmented-control" id="el-algo">
          <button class="seg-btn ${state.algo === "nearest" ? "active" : ""}" data-a="nearest">Nearest Car</button>
          <button class="seg-btn ${state.algo === "scan" ? "active" : ""}" data-a="scan">SCAN / LOOK</button>
        </div>
      </div>
      <div class="btn-row">
        ${[0, 1, 2, 3, 4, 5].map((f) => `<button class="action-btn" data-f="${f}">Call F${f}</button>`).join("")}
      </div>
    `;
    ctx.controlsBody.querySelectorAll("#el-algo .seg-btn").forEach((b) => b.addEventListener("click", () => { state.algo = b.dataset.a; renderControls(); render(); }));
    ctx.controlsBody.querySelectorAll("[data-f]").forEach((b) => b.addEventListener("click", () => callFloor(Number(b.dataset.f))));
  }

  return {
    id: "lld-elevator",
    eyebrow: "LLD 10 — MACHINE CODING II",
    title: "Elevator System",
    subtitle: "Multi-car vertical scheduling with directional queues, nearest-car dispatch, and starvation-free SCAN movement.",
    hint: "Click any Call F0–F5 button on the diagram to summon an elevator",
    legend: [{ color: "#161614", label: "Elevator Car" }, { color: "#2563eb", label: "Active Floor Target" }],
    experiments: [{ label: "Rush Hour (F5, F2, F0)", run: () => { callFloor(5); callFloor(2); callFloor(0); } }],
    mount() { init(); renderControls(); render(); },
    reset() { this.mount(); },
    tick(dt) {
      let moved = false;
      state.cars.forEach((c) => {
        if (!c.targetQueue.length) { c.dir = 0; return; }
        const target = c.targetQueue[0];
        const diff = target - c.floor;
        if (Math.abs(diff) < 0.06) {
          c.floor = target;
          c.targetQueue.shift();
          state.served++;
          ctx.log(`${c.id} arrived at Floor ${target}`, "ok");
          moved = true;
        } else {
          c.dir = diff > 0 ? 1 : -1;
          c.floor += c.dir * dt * 1.45;
          moved = true;
        }
      });
      if (moved) render();
    },
  };
}

/* ============================================================
   LLD 11: Vending Machine (State Pattern)
   ============================================================ */
export function createVendingMachineConcept(ctx) {
  let state = { machineState: "IDLE", balance: 0, stock: 3, dispensed: 0 };

  function render() {
    const svg = createSvg(ctx.stageContainer);
    const states = [
      { id: "IDLE", x: 90, y: 175, sub: "waiting for coin" },
      { id: "HAS_MONEY", x: 375, y: 80, sub: `balance: $${state.balance}` },
      { id: "DISPENSING", x: 675, y: 175, sub: "dropping item..." },
      { id: "OUT_OF_STOCK", x: 375, y: 295, sub: "stock = 0" },
    ];
    // Transitions
    svg.appendChild(el("line", { x1: 270, y1: 195, x2: 370, y2: 120, stroke: "#161614", "stroke-width": 1.6, "marker-end": "url(#arrow-ink)" }));
    svg.appendChild(el("line", { x1: 555, y1: 120, x2: 670, y2: 195, stroke: "#059669", "stroke-width": 1.6, "marker-end": "url(#arrow-emerald)" }));
    svg.appendChild(el("line", { x1: 670, y1: 235, x2: 270, y2: 235, stroke: "#8a867c", "stroke-width": 1.5, "stroke-dasharray": "4 4", "marker-end": "url(#arrow-muted)" }));
    svg.appendChild(el("line", { x1: 670, y1: 250, x2: 555, y2: 325, stroke: "#dc2626", "stroke-width": 1.5, "marker-end": "url(#arrow-vermilion)" }));

    states.forEach((st) => {
      const active = state.machineState === st.id;
      drawBox(svg, {
        x: st.x,
        y: st.y,
        w: 185,
        h: 76,
        title: st.id,
        sub: st.sub,
        dark: active,
        accent: active ? "#161614" : "#c4bfb2",
      });
    });

    setMetrics(ctx, [
      { label: "State", value: state.machineState, tone: state.machineState === "OUT_OF_STOCK" ? "vermilion" : "cobalt" },
      { label: "Balance", value: `$${state.balance}` },
      { label: "Stock", value: state.stock, tone: state.stock === 0 ? "vermilion" : "emerald" },
      { label: "Dispensed", value: state.dispensed },
    ]);

    ctx.guideBody.innerHTML = `
      <div class="guide-callout"><strong>State Pattern:</strong> Instead of giant <code>switch(state)</code> blocks, each state (<code>IdleState</code>, <code>HasMoneyState</code>, <code>DispensingState</code>) is its own class implementing valid transitions and rejecting invalid actions.</div>
    `;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="btn-row">
        <button class="action-btn primary" id="vm-coin">Insert $1 Coin</button>
        <button class="action-btn" id="vm-buy">Select Cola ($2)</button>
        <button class="action-btn" id="vm-refund">Refund</button>
        <button class="action-btn" id="vm-restock">Restock (+3)</button>
      </div>
    `;
    document.getElementById("vm-coin").addEventListener("click", () => {
      if (state.machineState === "OUT_OF_STOCK") { ctx.log("Rejected: Machine out of stock!", "err"); return; }
      state.balance += 1;
      state.machineState = "HAS_MONEY";
      ctx.log(`Inserted $1 (Balance $${state.balance})`, "info");
      render();
    });
    document.getElementById("vm-buy").addEventListener("click", () => {
      if (state.machineState !== "HAS_MONEY" || state.balance < 2) { ctx.log("Need $2 balance first!", "warn"); return; }
      state.machineState = "DISPENSING";
      state.balance -= 2;
      state.stock--;
      state.dispensed++;
      ctx.log("Dispensing Cola...", "ok");
      render();
      setTimeout(() => {
        state.machineState = state.stock === 0 ? "OUT_OF_STOCK" : state.balance > 0 ? "HAS_MONEY" : "IDLE";
        render();
      }, 700);
    });
    document.getElementById("vm-refund").addEventListener("click", () => {
      if (state.balance === 0) return;
      ctx.log(`Refunded $${state.balance}`, "warn");
      state.balance = 0;
      state.machineState = state.stock === 0 ? "OUT_OF_STOCK" : "IDLE";
      render();
    });
    document.getElementById("vm-restock").addEventListener("click", () => {
      state.stock += 3;
      if (state.machineState === "OUT_OF_STOCK") state.machineState = "IDLE";
      ctx.log(`Restocked -> ${state.stock} items`, "ok");
      render();
    });
  }

  return {
    id: "lld-vending-machine",
    eyebrow: "LLD 11 — MACHINE CODING III",
    title: "Vending Machine (State Pattern)",
    subtitle: "Model strict hardware state transitions cleanly using the State Design Pattern so illegal actions are impossible.",
    hint: "Insert two $1 coins and select Cola to watch state transitions",
    legend: [{ color: "#161614", label: "Active State" }, { color: "#059669", label: "Dispense Transition" }],
    experiments: [{ label: "Buy Until Out-of-Stock", run: () => { state = { machineState: "OUT_OF_STOCK", balance: 0, stock: 0, dispensed: state.dispensed + 3 }; render(); ctx.log("Stock depleted -> OUT_OF_STOCK", "err"); } }],
    mount() { state = { machineState: "IDLE", balance: 0, stock: 3, dispensed: 0 }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

/* ============================================================
   LLD 12: LRU Cache (O(1) HashMap + Doubly Linked List)
   ============================================================ */
export function createLruCacheLldConcept(ctx) {
  let state = { cap: 4, list: [{ k: "A", v: 10 }, { k: "B", v: 20 }, { k: "C", v: 30 }], hits: 0, evictions: 0 };

  function get(k) {
    const idx = state.list.findIndex((x) => x.k === k);
    if (idx === -1) { ctx.log(`GET(${k}) -> -1 (MISS)`, "warn"); return; }
    const [node] = state.list.splice(idx, 1);
    state.list.unshift(node);
    state.hits++;
    ctx.log(`GET(${k}) -> ${node.v} — moved to HEAD in O(1)`, "ok");
    render();
  }

  function put(k) {
    const idx = state.list.findIndex((x) => x.k === k);
    if (idx !== -1) {
      const [node] = state.list.splice(idx, 1);
      node.v += 5;
      state.list.unshift(node);
      ctx.log(`PUT(${k}, ${node.v}) — updated & moved to HEAD`, "info");
    } else {
      if (state.list.length >= state.cap) {
        const ev = state.list.pop();
        state.evictions++;
        ctx.log(`EVICT TAIL (${ev.k}) in O(1), insert ${k} at HEAD`, "err");
      } else {
        ctx.log(`PUT(${k}) inserted at HEAD`, "ok");
      }
      state.list.unshift({ k, v: Math.floor(Math.random() * 80 + 10) });
    }
    render();
  }

  function render() {
    const svg = createSvg(ctx.stageContainer);
    // HashMap row at top
    const mapLbl = el("text", { x: 60, y: 42, class: "svg-label", "font-size": 13 });
    mapLbl.textContent = "HashMap<Key, Node*>  —  O(1) Lookup";
    svg.appendChild(mapLbl);

    state.list.forEach((n, i) => {
      const x = 140 + i * 185;
      drawBox(svg, { x: x + 20, y: 58, w: 120, h: 46, title: `"${n.k}" -> ptr`, accent: "#2563eb", fill: "#eff6ff" });
      svg.appendChild(el("line", { x1: x + 80, y1: 108, x2: x + 80, y2: 222, stroke: "#2563eb", "stroke-width": 1.5, "stroke-dasharray": "4 3", "marker-end": "url(#arrow-cobalt)" }));
    });

    // Doubly Linked List row at bottom
    const dllLbl = el("text", { x: 60, y: 205, class: "svg-label", "font-size": 13 });
    dllLbl.textContent = "Doubly Linked List  —  O(1) Reorder & Tail Eviction";
    svg.appendChild(dllLbl);

    drawBox(svg, { x: 24, y: 235, w: 86, h: 60, title: "HEAD", sub: "MRU", dark: true });
    state.list.forEach((n, i) => {
      const x = 140 + i * 185;
      drawBox(svg, { x, y: 228, w: 150, h: 74, title: `Key: ${n.k}`, sub: `val=${n.v} ${i === 0 ? "(MRU)" : i === state.list.length - 1 ? "(LRU)" : ""}`, accent: i === 0 ? "#059669" : i === state.list.length - 1 ? "#dc2626" : "#161614", clickable: true }).addEventListener("click", () => get(n.k));
      const prevX = i === 0 ? 114 : x - 35;
      svg.appendChild(el("line", { x1: prevX, y1: 265, x2: x - 4, y2: 265, stroke: "#161614", "stroke-width": 1.6, "marker-end": "url(#arrow-ink)", "marker-start": "url(#arrow-ink)" }));
    });
    const tailX = 140 + state.list.length * 185;
    if (tailX < 880) {
      drawBox(svg, { x: tailX, y: 235, w: 80, h: 60, title: "TAIL", sub: "LRU", dark: true });
    }

    setMetrics(ctx, [
      { label: "Size / Cap", value: `${state.list.length}/${state.cap}`, tone: "cobalt" },
      { label: "Time Complex", value: "O(1)", tone: "emerald" },
      { label: "Hits", value: state.hits },
      { label: "Evictions", value: state.evictions, tone: state.evictions > 0 ? "vermilion" : "" },
    ]);

    ctx.guideBody.innerHTML = `
      <div class="guide-callout"><strong>Why both structures?</strong> HashMap alone gives O(1) lookup but cannot track recency; a Doubly Linked List alone gives O(1) move-to-front/evict-tail but O(n) search. Combined: <strong>O(1) get &amp; put</strong>.</div>
    `;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="btn-row">
        ${["A", "B", "C", "D", "E", "F"].map((k) => `<button class="action-btn primary" data-put="${k}">PUT("${k}")</button>`).join("")}
      </div>
      <div class="btn-row">
        ${["A", "B", "C", "D"].map((k) => `<button class="action-btn" data-get="${k}">GET("${k}")</button>`).join("")}
      </div>
    `;
    ctx.controlsBody.querySelectorAll("[data-put]").forEach((b) => b.addEventListener("click", () => put(b.dataset.put)));
    ctx.controlsBody.querySelectorAll("[data-get]").forEach((b) => b.addEventListener("click", () => get(b.dataset.get)));
  }

  return {
    id: "lld-lru-cache",
    eyebrow: "LLD 12 — DATA STRUCTURE DESIGN",
    title: "LRU Cache (Map + DLL)",
    subtitle: "Achieve strict O(1) get() and put() by pairing a HashMap of node pointers with a Doubly Linked List.",
    hint: "Click any DLL node to GET() it and watch it jump to HEAD",
    legend: [{ color: "#059669", label: "MRU (Head)" }, { color: "#dc2626", label: "LRU (Next Evict)" }],
    experiments: [{ label: "Insert D & E (Trigger Evict)", run: () => { put("D"); setTimeout(() => put("E"), 400); } }],
    mount() { state = { cap: 4, list: [{ k: "A", v: 10 }, { k: "B", v: 20 }, { k: "C", v: 30 }], hits: 0, evictions: 0 }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

/* ============================================================
   LLD 13: BookMyShow (Seat Locking & Concurrency)
   ============================================================ */
export function createBookMyShowConcept(ctx) {
  let state = { lockMode: "pessimistic", seats: [], conflictsPrevented: 0, doubleBookings: 0 };
  function init() {
    state = {
      lockMode: "pessimistic",
      conflictsPrevented: 0,
      doubleBookings: 0,
      seats: ["A1", "A2", "A3", "A4", "B1", "B2", "B3", "B4"].map((id) => ({ id, status: "FREE", owner: "", ver: 1 })),
    };
  }

  function raceSeat(seatId) {
    const s = state.seats.find((x) => x.id === seatId);
    if (!s || s.status === "BOOKED" || s.status === "DOUBLE") return;
    if (state.lockMode === "none") {
      s.status = "DOUBLE";
      s.owner = "UserA + UserB!";
      state.doubleBookings++;
      ctx.log(`RACE BUG on ${seatId}: Both User A & User B booked it!`, "err");
    } else if (state.lockMode === "pessimistic") {
      s.status = "BOOKED";
      s.owner = "UserA (Locked)";
      state.conflictsPrevented++;
      ctx.log(`Pessimistic Lock on ${seatId}: User A won, User B blocked`, "ok");
    } else {
      s.status = "BOOKED";
      s.owner = "UserA (v1->v2)";
      s.ver++;
      state.conflictsPrevented++;
      ctx.log(`Optimistic CAS on ${seatId}: User B failed stale v1 check`, "ok");
    }
    render();
  }

  function render() {
    const svg = createSvg(ctx.stageContainer);
    // Screen bar
    svg.appendChild(el("rect", { x: 210, y: 32, width: 540, height: 14, rx: 4, fill: "#161614" }));
    const sc = el("text", { x: 480, y: 66, "text-anchor": "middle", class: "svg-muted", "font-size": 10.5 });
    sc.textContent = "CINEMA SCREEN — CLICK ANY FREE SEAT TO SIMULATE CONCURRENT BOOKING";
    svg.appendChild(sc);

    state.seats.forEach((s, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const x = 150 + col * 172;
      const y = 110 + row * 135;
      const fill = s.status === "FREE" ? "#ffffff" : s.status === "BOOKED" ? "#f0fdf4" : "#fef2f2";
      const accent = s.status === "FREE" ? "#c4bfb2" : s.status === "BOOKED" ? "#059669" : "#dc2626";
      const g = drawBox(svg, { x, y, w: 146, h: 95, title: `Seat ${s.id}`, sub: s.status === "FREE" ? `FREE (v${s.ver})` : s.owner, accent, fill, clickable: s.status === "FREE" });
      g.addEventListener("click", () => raceSeat(s.id));
    });

    setMetrics(ctx, [
      { label: "Lock Mode", value: state.lockMode.toUpperCase(), tone: "cobalt" },
      { label: "Safe Bookings", value: state.conflictsPrevented, tone: "emerald" },
      { label: "Double Books", value: state.doubleBookings, tone: state.doubleBookings > 0 ? "vermilion" : "" },
    ]);

    ctx.guideBody.innerHTML = `
      <div class="guide-callout"><strong>Preventing Double Booking:</strong> Use a <strong>Pessimistic Lock</strong> (Redis distributed lock / <code>SELECT FOR UPDATE</code> with 10-min TTL during payment) or <strong>Optimistic Concurrency</strong> (<code>UPDATE seats SET status='BOOKED', ver=ver+1 WHERE id=? AND ver=1</code>).</div>
    `;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group">
        <div class="control-row"><span class="control-label">Concurrency Control</span></div>
        <div class="segmented-control" id="bms-mode">
          <button class="seg-btn ${state.lockMode === "none" ? "active" : ""}" data-m="none">No Lock (Bug)</button>
          <button class="seg-btn ${state.lockMode === "pessimistic" ? "active" : ""}" data-m="pessimistic">Pessimistic Lock</button>
          <button class="seg-btn ${state.lockMode === "optimistic" ? "active" : ""}" data-m="optimistic">Optimistic CAS</button>
        </div>
      </div>
      <div class="btn-row">
        <button class="action-btn primary" id="bms-race">Race User A vs User B on Next Seat</button>
      </div>
    `;
    ctx.controlsBody.querySelectorAll("#bms-mode .seg-btn").forEach((b) => b.addEventListener("click", () => { state.lockMode = b.dataset.m; renderControls(); render(); }));
    document.getElementById("bms-race").addEventListener("click", () => {
      const free = state.seats.find((s) => s.status === "FREE");
      if (free) raceSeat(free.id);
    });
  }

  return {
    id: "lld-bookmyshow",
    eyebrow: "LLD 13 — CONCURRENCY & LOCKING",
    title: "Ticket Booking (BookMyShow)",
    subtitle: "Solve seat-booking race conditions when two users click the same seat at the exact same millisecond.",
    hint: "Switch to 'No Lock' vs 'Pessimistic Lock' and click any seat",
    legend: [{ color: "#059669", label: "Safely Booked" }, { color: "#dc2626", label: "Double-Booking Race Bug" }],
    experiments: [{ label: "Trigger Double-Booking Bug", run: () => { state.lockMode = "none"; renderControls(); raceSeat("B2"); } }],
    mount() { init(); renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

/* ============================================================
   LLD 14: Splitwise (Debt Simplification Graph)
   ============================================================ */
export function createSplitwiseConcept(ctx) {
  let state = { edges: [], simplified: false };
  const NODES = [
    { id: "Alice", x: 220, y: 110 },
    { id: "Bob", x: 740, y: 110 },
    { id: "Charlie", x: 740, y: 330 },
    { id: "Dave", x: 220, y: 330 },
  ];

  function init() {
    state = {
      simplified: false,
      edges: [
        { from: "Bob", to: "Alice", amt: 40 },
        { from: "Charlie", to: "Bob", amt: 40 },
        { from: "Dave", to: "Charlie", amt: 30 },
        { from: "Dave", to: "Alice", amt: 20 },
      ],
    };
  }

  function simplify() {
    const net = { Alice: 0, Bob: 0, Charlie: 0, Dave: 0 };
    state.edges.forEach((e) => { net[e.from] -= e.amt; net[e.to] += e.amt; });
    const debtors = Object.entries(net).filter(([, v]) => v < 0).map(([k, v]) => ({ k, v: -v }));
    const creditors = Object.entries(net).filter(([, v]) => v > 0).map(([k, v]) => ({ k, v }));
    const res = [];
    while (debtors.length && creditors.length) {
      debtors.sort((a, b) => b.v - a.v);
      creditors.sort((a, b) => b.v - a.v);
      const d = debtors[0], c = creditors[0];
      const settle = Math.min(d.v, c.v);
      res.push({ from: d.k, to: c.k, amt: settle });
      d.v -= settle; c.v -= settle;
      if (d.v === 0) debtors.shift();
      if (c.v === 0) creditors.shift();
    }
    state.edges = res;
    state.simplified = true;
    ctx.log(`Simplified debt graph -> only ${res.length} transfers needed!`, "ok");
    render();
  }

  function render() {
    const svg = createSvg(ctx.stageContainer);
    state.edges.forEach((e) => {
      const a = NODES.find((n) => n.id === e.from);
      const b = NODES.find((n) => n.id === e.to);
      svg.appendChild(el("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: state.simplified ? "#059669" : "#d97706", "stroke-width": 2.2, "marker-end": state.simplified ? "url(#arrow-emerald)" : "url(#arrow-ink)" }));
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      svg.appendChild(el("rect", { x: mx - 24, y: my - 12, width: 48, height: 22, rx: 4, fill: "#ffffff", stroke: "#c4bfb2" }));
      const lbl = el("text", { x: mx, y: my + 3, "text-anchor": "middle", fill: "#161614", "font-family": "var(--font-mono)", "font-size": 11, "font-weight": 600 });
      lbl.textContent = `$${e.amt}`;
      svg.appendChild(lbl);
    });

    NODES.forEach((n) => {
      drawBox(svg, { x: n.x - 65, y: n.y - 28, w: 130, h: 56, title: n.id, dark: n.id === "Alice", accent: "#161614" });
    });

    setMetrics(ctx, [
      { label: "Transfers", value: state.edges.length, tone: state.simplified ? "emerald" : "amber" },
      { label: "Status", value: state.simplified ? "OPTIMIZED" : "UNSIMPLIFIED" },
      { label: "Algorithm", value: "GREEDY HEAP" },
    ]);

    ctx.guideBody.innerHTML = `
      <div class="guide-callout"><strong>Min Cash Flow Algorithm:</strong> Compute each user's net balance (credits − debits), then greedily match the largest debtor with the largest creditor using two Priority Queues (Max-Heaps).</div>
    `;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="btn-row">
        <button class="action-btn primary" id="sw-simp">Simplify Debts (Min Transfers)</button>
        <button class="action-btn" id="sw-add">+ Add Random Expense</button>
      </div>
    `;
    document.getElementById("sw-simp").addEventListener("click", simplify);
    document.getElementById("sw-add").addEventListener("click", () => {
      state.simplified = false;
      state.edges.push({ from: "Charlie", to: "Alice", amt: 25 });
      ctx.log("Added expense: Charlie owes Alice $25", "info");
      render();
    });
  }

  return {
    id: "lld-splitwise",
    eyebrow: "LLD 14 — GRAPH & EXPENSE ENGINE",
    title: "Splitwise (Debt Simplifier)",
    subtitle: "Collapse a tangled web of group IOUs into the minimum number of settlement transfers using net-balance heaps.",
    hint: "Click 'Simplify Debts' to collapse intermediate hops (Bob, Charlie)",
    legend: [{ color: "#d97706", label: "Raw IOU Edge" }, { color: "#059669", label: "Simplified Transfer" }],
    experiments: [{ label: "Run Debt Simplifier", run: () => simplify() }],
    mount() { init(); renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}
