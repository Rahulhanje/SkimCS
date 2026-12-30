import { el, createSvg, drawBox, setMetrics } from "../svgUtils.js";

/* ============================================================
   LLD 15: Concurrency & Producer-Consumer (BlockingQueue)
   ============================================================ */
export function createConcurrencyLldConcept(ctx) {
  let state = { cap: 5, queue: ["Task#1", "Task#2"], produced: 2, consumed: 0, blockedProducers: 0 };

  function produce() {
    if (state.queue.length >= state.cap) {
      state.blockedProducers++;
      ctx.log("BlockingQueue FULL — Producer thread WAIT()ing!", "warn");
      render();
      return;
    }
    state.produced++;
    state.queue.push(`Task#${state.produced}`);
    ctx.log(`Producer enqueued Task#${state.produced} -> notifyAll()`, "ok");
    render();
  }

  function consume() {
    if (!state.queue.length) {
      ctx.log("BlockingQueue EMPTY — Worker thread WAIT()ing!", "warn");
      return;
    }
    const t = state.queue.shift();
    state.consumed++;
    ctx.log(`Worker Thread consumed ${t}`, "info");
    render();
  }

  function render() {
    const svg = createSvg(ctx.stageContainer);
    drawBox(svg, { x: 55, y: 175, w: 160, h: 86, title: "Producer Threads", sub: "put(task) [Lock]", accent: "#2563eb" });
    drawBox(svg, { x: 745, y: 175, w: 165, h: 86, title: "ThreadPool Workers", sub: "take() [Lock]", accent: "#059669" });

    // Bounded BlockingQueue
    svg.appendChild(el("rect", { x: 270, y: 145, width: 420, height: 146, rx: 8, fill: "#ffffff", stroke: "#161614", "stroke-width": 1.6 }));
    const ql = el("text", { x: 480, y: 170, "text-anchor": "middle", class: "svg-label", "font-size": 13 });
    ql.textContent = `Bounded BlockingQueue (${state.queue.length}/${state.cap})`;
    svg.appendChild(ql);

    for (let i = 0; i < state.cap; i++) {
      const item = state.queue[i];
      svg.appendChild(el("rect", { x: 288 + i * 78, y: 190, width: 70, height: 74, rx: 5, fill: item ? "#eff6ff" : "#faf9f5", stroke: item ? "#2563eb" : "#dedad0", "stroke-dasharray": item ? "none" : "4 3" }));
      const t = el("text", { x: 323 + i * 78, y: 232, "text-anchor": "middle", fill: item ? "#1e40af" : "#8a867c", "font-family": "var(--font-mono)", "font-size": 10.5, "font-weight": 600 });
      t.textContent = item || "empty";
      svg.appendChild(t);
    }

    svg.appendChild(el("line", { x1: 220, y1: 218, x2: 265, y2: 218, stroke: "#2563eb", "stroke-width": 2, "marker-end": "url(#arrow-cobalt)" }));
    svg.appendChild(el("line", { x1: 695, y1: 218, x2: 740, y2: 218, stroke: "#059669", "stroke-width": 2, "marker-end": "url(#arrow-emerald)" }));

    setMetrics(ctx, [
      { label: "Queue Size", value: `${state.queue.length}/${state.cap}`, tone: state.queue.length === state.cap ? "vermilion" : "cobalt" },
      { label: "Produced", value: state.produced },
      { label: "Consumed", value: state.consumed, tone: "emerald" },
      { label: "Blocked Puts", value: state.blockedProducers, tone: state.blockedProducers > 0 ? "amber" : "" },
    ]);
    ctx.guideBody.innerHTML = `<div class="guide-callout"><strong>Producer-Consumer &amp; ThreadPool:</strong> A bounded <code>BlockingQueue</code> uses a <code>ReentrantLock</code> with <code>notFull</code> and <code>notEmpty</code> Condition variables to coordinate threads safely without busy-waiting.</div>`;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="btn-row">
        <button class="action-btn primary" id="cc-prod">+ Produce Task</button>
        <button class="action-btn" id="cc-cons">Worker Consume</button>
      </div>
    `;
    document.getElementById("cc-prod").addEventListener("click", produce);
    document.getElementById("cc-cons").addEventListener("click", consume);
  }

  return {
    id: "lld-concurrency",
    eyebrow: "LLD 15 — MULTITHREADING & CONCURRENCY",
    title: "Concurrency & ThreadPool",
    subtitle: "Coordinate Producer and Consumer threads safely with bounded BlockingQueues, Condition locks, and backpressure.",
    hint: "Fill all 5 queue slots to observe Producer backpressure",
    legend: [{ color: "#2563eb", label: "Queued Task" }, { color: "#059669", label: "Worker Thread" }],
    experiments: [{ label: "Fill Queue to Backpressure", run: () => { for (let i = 0; i < 4; i++) produce(); } }],
    mount() { state = { cap: 5, queue: ["Task#1", "Task#2"], produced: 2, consumed: 0, blockedProducers: 0 }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

/* ============================================================
   LLD 16: Logging Framework (Chain + Appenders)
   ============================================================ */
export function createLoggerLldConcept(ctx) {
  const LEVELS = ["DEBUG", "INFO", "WARN", "ERROR"];
  let state = { minLevel: 1, lastLevel: 2, appenders: ["Console", "File"], count: 0 };

  function emit(lvl) {
    state.lastLevel = lvl;
    state.count++;
    const pass = lvl >= state.minLevel;
    ctx.log(pass ? `[${LEVELS[lvl]}] routed to ${state.appenders.join(" + ")}` : `[${LEVELS[lvl]}] filtered out (min: ${LEVELS[state.minLevel]})`, pass ? "ok" : "warn");
    render();
  }

  function render() {
    const svg = createSvg(ctx.stageContainer);
    LEVELS.forEach((l, i) => {
      const x = 45 + i * 165;
      const active = i === state.lastLevel;
      const enabled = i >= state.minLevel;
      drawBox(svg, { x, y: 170, w: 135, h: 74, title: `${l}Logger`, sub: enabled ? "ACTIVE" : "FILTERED", dark: active, accent: enabled ? "#2563eb" : "#dedad0" });
      if (i < 3) svg.appendChild(el("line", { x1: x + 139, y1: 207, x2: x + 162, y2: 207, stroke: "#8a867c", "stroke-width": 1.6, "marker-end": "url(#arrow-muted)" }));
    });

    const allApps = ["Console", "File", "ElasticDB"];
    allApps.forEach((a, i) => {
      const on = state.appenders.includes(a);
      const y = 75 + i * 110;
      drawBox(svg, { x: 745, y, w: 165, h: 66, title: `${a}Appender`, sub: on ? "ATTACHED" : "disabled", accent: on ? "#059669" : "#dedad0", fill: on ? "#f0fdf4" : "#faf9f5" });
      if (on) svg.appendChild(el("line", { x1: 680, y1: 207, x2: 740, y2: y + 33, stroke: "#059669", "stroke-width": 1.8, "marker-end": "url(#arrow-emerald)" }));
    });

    setMetrics(ctx, [
      { label: "Min Level", value: LEVELS[state.minLevel], tone: "cobalt" },
      { label: "Appenders", value: state.appenders.length, tone: "emerald" },
      { label: "Logs Emitted", value: state.count },
    ]);
    ctx.guideBody.innerHTML = `<div class="guide-callout"><strong>Classic Pattern Combo:</strong> <code>Singleton</code> (Logger instance) + <code>Chain of Responsibility</code> (Debug -> Info -> Error handlers) + <code>Observer/Strategy</code> (pluggable Console/File/DB Appenders).</div>`;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group">
        <div class="control-row"><span class="control-label">Minimum Log Level</span></div>
        <div class="segmented-control" id="lg-min">
          ${LEVELS.map((l, i) => `<button class="seg-btn ${state.minLevel === i ? "active" : ""}" data-i="${i}">${l}</button>`).join("")}
        </div>
      </div>
      <div class="btn-row">
        ${LEVELS.map((l, i) => `<button class="action-btn ${i >= 2 ? "danger" : "primary"}" data-emit="${i}">Log ${l}</button>`).join("")}
      </div>
    `;
    ctx.controlsBody.querySelectorAll("#lg-min .seg-btn").forEach((b) => b.addEventListener("click", () => { state.minLevel = Number(b.dataset.i); renderControls(); render(); }));
    ctx.controlsBody.querySelectorAll("[data-emit]").forEach((b) => b.addEventListener("click", () => emit(Number(b.dataset.emit))));
  }

  return {
    id: "lld-logger",
    eyebrow: "LLD 16 — MACHINE CODING (LOG4J)",
    title: "Logging Framework",
    subtitle: "Build a thread-safe Log4j-style logger combining Singleton, Chain of Responsibility log levels, and pluggable Appenders.",
    hint: "Change min level to WARN and try logging DEBUG vs ERROR",
    legend: [{ color: "#161614", label: "Triggered Level" }, { color: "#059669", label: "Active Appender" }],
    experiments: [{ label: "Emit ERROR to Appenders", run: () => emit(3) }],
    mount() { state = { minLevel: 1, lastLevel: 2, appenders: ["Console", "File"], count: 0 }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

/* ============================================================
   LLD 17: Snake & Ladder / Board Game Engine
   ============================================================ */
export function createBoardGameLldConcept(ctx) {
  const JUMPS = { 3: 14, 9: 21, 17: 6, 23: 11 };
  let state = { players: [{ name: "P1", pos: 1, color: "#2563eb" }, { name: "P2", pos: 1, color: "#059669" }], turn: 0, lastRoll: 0, winner: null };

  function roll() {
    if (state.winner) return;
    const d = Math.floor(Math.random() * 6) + 1;
    state.lastRoll = d;
    const p = state.players[state.turn];
    let next = p.pos + d;
    if (next <= 25) {
      if (JUMPS[next]) {
        const dest = JUMPS[next];
        ctx.log(`${p.name} rolled ${d} -> ${next} (${dest > next ? "LADDER" : "SNAKE"} -> ${dest})`, dest > next ? "ok" : "err");
        next = dest;
      } else {
        ctx.log(`${p.name} rolled ${d} -> cell ${next}`, "info");
      }
      p.pos = next;
      if (p.pos === 25) { state.winner = p.name; ctx.log(`${p.name} WON the game!`, "ok"); }
    }
    state.turn = (state.turn + 1) % state.players.length;
    render();
  }

  function render() {
    const svg = createSvg(ctx.stageContainer);
    // 5x5 grid (cells 1..25)
    for (let i = 0; i < 25; i++) {
      const cell = i + 1;
      const row = 4 - Math.floor(i / 5);
      const col = Math.floor(i / 5) % 2 === 0 ? i % 5 : 4 - (i % 5);
      const x = 180 + col * 116;
      const y = 32 + row * 78;
      const isLadder = JUMPS[cell] && JUMPS[cell] > cell;
      const isSnake = JUMPS[cell] && JUMPS[cell] < cell;
      svg.appendChild(el("rect", { x, y, width: 106, height: 68, rx: 5, fill: isLadder ? "#f0fdf4" : isSnake ? "#fef2f2" : "#ffffff", stroke: isLadder ? "#059669" : isSnake ? "#dc2626" : "#d4cfc3" }));
      const num = el("text", { x: x + 10, y: y + 18, class: "svg-muted", "font-size": 10.5 });
      num.textContent = isLadder ? `${cell} -> ${JUMPS[cell]}` : isSnake ? `${cell} -> ${JUMPS[cell]}` : String(cell);
      svg.appendChild(num);

      state.players.forEach((p, idx) => {
        if (p.pos === cell) {
          svg.appendChild(el("circle", { cx: x + 42 + idx * 24, cy: y + 44, r: 11, fill: p.color, stroke: "#ffffff", "stroke-width": 1.5 }));
          const pt = el("text", { x: x + 42 + idx * 24, y: y + 48, "text-anchor": "middle", fill: "#ffffff", "font-family": "var(--font-mono)", "font-size": 9.5, "font-weight": 600 });
          pt.textContent = p.name;
          svg.appendChild(pt);
        }
      });
    }

    setMetrics(ctx, [
      { label: "Last Dice", value: state.lastRoll || "-", tone: "cobalt" },
      { label: "P1 Cell", value: state.players[0].pos },
      { label: "P2 Cell", value: state.players[1].pos, tone: "emerald" },
      { label: "Winner", value: state.winner || "IN PLAY" },
    ]);
    ctx.guideBody.innerHTML = `<div class="guide-callout"><strong>OOP Board Game Engine:</strong> Model <code>Board</code> -> <code>Cell</code> -> <code>Jump</code> (unifying Snake &amp; Ladder into one class where <code>start &lt; end</code> is Ladder and <code>start &gt; end</code> is Snake!), <code>Dice</code>, and <code>Deque&lt;Player&gt;</code> for turn rotation.</div>`;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `<div class="btn-row"><button class="action-btn primary" id="bg-roll">Roll Dice (Next Turn)</button></div>`;
    document.getElementById("bg-roll").addEventListener("click", roll);
  }

  return {
    id: "lld-board-game",
    eyebrow: "LLD 17 — GAME ENGINE DESIGN",
    title: "Snake & Ladder Engine",
    subtitle: "Clean extensible board game OOP using unified Jump entities, turn queues, and configurable board/dice rules.",
    hint: "Roll dice to step players through Ladder (green) and Snake (red) cells",
    legend: [{ color: "#059669", label: "Ladder Jump" }, { color: "#dc2626", label: "Snake Jump" }],
    experiments: [{ label: "Simulate 5 Turns", run: () => { for (let i = 0; i < 5; i++) roll(); } }],
    mount() { state = { players: [{ name: "P1", pos: 1, color: "#2563eb" }, { name: "P2", pos: 1, color: "#059669" }], turn: 0, lastRoll: 0, winner: null }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

/* ============================================================
   LLD 18: Rate Limiter LLD (Class & Interface Design)
   ============================================================ */
export function createRateLimiterLldConcept(ctx) {
  let state = { users: { alice: 3, bob: 3 }, allowed: 0, denied: 0 };

  function callApi(user) {
    if (state.users[user] > 0) {
      state.users[user]--;
      state.allowed++;
      ctx.log(`allowRequest("${user}") -> true (${state.users[user]} left)`, "ok");
    } else {
      state.denied++;
      ctx.log(`allowRequest("${user}") -> false (HTTP 429)`, "err");
    }
    render();
  }

  function render() {
    const svg = createSvg(ctx.stageContainer);
    drawBox(svg, { x: 60, y: 170, w: 215, h: 90, title: "RateLimiterService", sub: "Map<userId, RateLimiter>", dark: true });
    drawBox(svg, { x: 375, y: 95, w: 225, h: 86, title: 'userBuckets["alice"]', sub: `tokens: ${state.users.alice}/3`, accent: state.users.alice ? "#059669" : "#dc2626", fill: state.users.alice ? "#f0fdf4" : "#fef2f2" });
    drawBox(svg, { x: 375, y: 255, w: 225, h: 86, title: 'userBuckets["bob"]', sub: `tokens: ${state.users.bob}/3`, accent: state.users.bob ? "#059669" : "#dc2626", fill: state.users.bob ? "#f0fdf4" : "#fef2f2" });
    drawBox(svg, { x: 700, y: 170, w: 195, h: 90, title: "LimiterFactory", sub: "TokenBucket / Sliding", accent: "#2563eb" });

    svg.appendChild(el("line", { x1: 280, y1: 205, x2: 370, y2: 140, stroke: "#161614", "stroke-width": 1.8, "marker-end": "url(#arrow-ink)" }));
    svg.appendChild(el("line", { x1: 280, y1: 225, x2: 370, y2: 295, stroke: "#161614", "stroke-width": 1.8, "marker-end": "url(#arrow-ink)" }));

    setMetrics(ctx, [
      { label: "Alice Quota", value: `${state.users.alice}/3`, tone: state.users.alice ? "emerald" : "vermilion" },
      { label: "Bob Quota", value: `${state.users.bob}/3`, tone: state.users.bob ? "emerald" : "vermilion" },
      { label: "Allowed", value: state.allowed },
      { label: "Denied", value: state.denied, tone: state.denied ? "vermilion" : "" },
    ]);
    ctx.guideBody.innerHTML = `<div class="guide-callout"><strong>LLD Class Structure:</strong> Define <code>interface RateLimiter { boolean allowRequest(String userId); }</code> with a <code>ConcurrentHashMap&lt;String, Bucket&gt;</code> and per-user <code>synchronized</code> or <code>AtomicInteger</code> refill math.</div>`;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="btn-row">
        <button class="action-btn primary" id="rll-a">Call as Alice</button>
        <button class="action-btn primary" id="rll-b">Call as Bob</button>
        <button class="action-btn" id="rll-refill">Refill Buckets (+3)</button>
      </div>
    `;
    document.getElementById("rll-a").addEventListener("click", () => callApi("alice"));
    document.getElementById("rll-b").addEventListener("click", () => callApi("bob"));
    document.getElementById("rll-refill").addEventListener("click", () => { state.users = { alice: 3, bob: 3 }; ctx.log("Refilled all user buckets", "info"); render(); });
  }

  return {
    id: "lld-rate-limiter",
    eyebrow: "LLD 18 — THREAD-SAFE LIBRARY DESIGN",
    title: "Rate Limiter (LLD)",
    subtitle: "Design an extensible, per-user thread-safe Rate Limiter library using Strategy + Factory + ConcurrentHashMap.",
    hint: "Exhaust Alice's quota and verify Bob's quota stays isolated",
    legend: [{ color: "#059669", label: "Quota Available" }, { color: "#dc2626", label: "Exhausted (429)" }],
    experiments: [{ label: "Exhaust Alice Quota", run: () => { for (let i = 0; i < 4; i++) callApi("alice"); } }],
    mount() { state = { users: { alice: 3, bob: 3 }, allowed: 0, denied: 0 }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

/* ============================================================
   LLD 19: In-Memory Pub-Sub / Message Broker LLD
   ============================================================ */
export function createPubSubLldConcept(ctx) {
  let state = { topicLog: ["ev1", "ev2"], subA: 2, subB: 1 };

  function publish() {
    const id = `ev${state.topicLog.length + 1}`;
    state.topicLog.push(id);
    if (state.topicLog.length > 6) state.topicLog.shift();
    ctx.log(`Published ${id} to Topic 'orders'`, "ok");
    render();
  }

  function render() {
    const svg = createSvg(ctx.stageContainer);
    drawBox(svg, { x: 55, y: 175, w: 155, h: 76, title: "Publisher", sub: "publish(topic, msg)", accent: "#2563eb" });
    drawBox(svg, { x: 280, y: 150, w: 290, h: 126, title: "Topic: 'orders'", sub: `log: [${state.topicLog.join(", ")}]`, dark: true });
    drawBox(svg, { x: 685, y: 100, w: 215, h: 78, title: "SubscriberWorker A", sub: `offset = ${state.subA} (caught up)`, accent: "#059669", fill: "#f0fdf4" });
    drawBox(svg, { x: 685, y: 245, w: 215, h: 78, title: "SubscriberWorker B", sub: `offset = ${state.subB} (lagging)`, accent: "#d97706", fill: "#fffbeb" });

    svg.appendChild(el("line", { x1: 215, y1: 213, x2: 275, y2: 213, stroke: "#2563eb", "stroke-width": 2, "marker-end": "url(#arrow-cobalt)" }));
    svg.appendChild(el("line", { x1: 575, y1: 195, x2: 680, y2: 140, stroke: "#059669", "stroke-width": 1.8, "marker-end": "url(#arrow-emerald)" }));
    svg.appendChild(el("line", { x1: 575, y1: 230, x2: 680, y2: 285, stroke: "#d97706", "stroke-width": 1.8, "marker-end": "url(#arrow-ink)" }));

    setMetrics(ctx, [
      { label: "Topic Messages", value: state.topicLog.length, tone: "cobalt" },
      { label: "Sub A Offset", value: state.subA, tone: "emerald" },
      { label: "Sub B Offset", value: state.subB, tone: "amber" },
    ]);
    ctx.guideBody.innerHTML = `<div class="guide-callout"><strong>In-Memory Kafka LLD:</strong> Each <code>Topic</code> holds a thread-safe <code>List&lt;Message&gt;</code>; each <code>TopicSubscriber</code> wraps an <code>AtomicInteger offset</code> + dedicated worker thread that wakes up on <code>notify()</code> and supports <code>resetOffset(0)</code> replay!</div>`;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="btn-row">
        <button class="action-btn primary" id="ps-pub">+ Publish Event</button>
        <button class="action-btn" id="ps-catch">Catch Up Subscribers</button>
        <button class="action-btn danger" id="ps-replay">Replay Sub B (offset=0)</button>
      </div>
    `;
    document.getElementById("ps-pub").addEventListener("click", publish);
    document.getElementById("ps-catch").addEventListener("click", () => { state.subA = state.subB = state.topicLog.length; ctx.log("All subscribers caught up", "ok"); render(); });
    document.getElementById("ps-replay").addEventListener("click", () => { state.subB = 0; ctx.log("Reset Sub B offset -> 0 (replaying log)", "warn"); render(); });
  }

  return {
    id: "lld-pubsub",
    eyebrow: "LLD 19 — ASYNC BROKER DESIGN",
    title: "Pub-Sub Queue (In-Memory)",
    subtitle: "Design a multi-subscriber message broker with independent consumer offsets, parallel worker threads, and offset replay.",
    hint: "Publish messages and reset Subscriber B's offset to replay history",
    legend: [{ color: "#059669", label: "Caught Up" }, { color: "#d97706", label: "Lagging / Replaying" }],
    experiments: [{ label: "Replay Sub B from 0", run: () => { state.subB = 0; render(); } }],
    mount() { state = { topicLog: ["ev1", "ev2"], subA: 2, subB: 1 }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

/* ============================================================
   LLD 20: ATM Cash Dispenser (State + Chain of Responsibility)
   ============================================================ */
export function createAtmLldConcept(ctx) {
  let state = { amount: 2600, breakdown: { 2000: 1, 500: 1, 100: 1 } };

  function dispense(amt) {
    state.amount = amt;
    let rem = amt;
    const n2000 = Math.floor(rem / 2000); rem %= 2000;
    const n500 = Math.floor(rem / 500); rem %= 500;
    const n100 = Math.floor(rem / 100); rem %= 100;
    state.breakdown = { 2000: n2000, 500: n500, 100: n100 };
    ctx.log(`Dispensed $${amt}: ${n2000}x2000 + ${n500}x500 + ${n100}x100`, "ok");
    render();
  }

  function render() {
    const svg = createSvg(ctx.stageContainer);
    drawBox(svg, { x: 55, y: 175, w: 165, h: 80, title: "ATM Request", sub: `withdraw($${state.amount})`, dark: true });
    const handlers = [
      { d: 2000, x: 295 },
      { d: 500, x: 525 },
      { d: 100, x: 755 },
    ];
    handlers.forEach((h, i) => {
      const cnt = state.breakdown[h.d];
      drawBox(svg, { x: h.x, y: 175, w: 165, h: 80, title: `$${h.d} Handler`, sub: `dispense: ${cnt} notes`, accent: cnt > 0 ? "#059669" : "#c4bfb2", fill: cnt > 0 ? "#f0fdf4" : "#ffffff" });
      const prevX = i === 0 ? 225 : handlers[i - 1].x + 170;
      svg.appendChild(el("line", { x1: prevX, y1: 215, x2: h.x - 5, y2: 215, stroke: "#161614", "stroke-width": 1.8, "marker-end": "url(#arrow-ink)" }));
    });

    setMetrics(ctx, [
      { label: "Amount", value: `$${state.amount}`, tone: "cobalt" },
      { label: "$2000 Notes", value: state.breakdown[2000] },
      { label: "$500 Notes", value: state.breakdown[500] },
      { label: "$100 Notes", value: state.breakdown[100] },
    ]);
    ctx.guideBody.innerHTML = `<div class="guide-callout"><strong>ATM Architecture:</strong> Uses <strong>State Pattern</strong> for card/PIN/transaction flow (<code>Idle -> HasCard -> SelectOp -> CashWithdraw</code>) plus <strong>Chain of Responsibility</strong> for greedy denomination dispensing.</div>`;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="btn-row">
        ${[2600, 3800, 1400, 5000].map((a) => `<button class="action-btn primary" data-a="${a}">Withdraw $${a}</button>`).join("")}
      </div>
    `;
    ctx.controlsBody.querySelectorAll("[data-a]").forEach((b) => b.addEventListener("click", () => dispense(Number(b.dataset.a))));
  }

  return {
    id: "lld-atm",
    eyebrow: "LLD 20 — STATE + CHAIN PATTERN",
    title: "ATM Machine System",
    subtitle: "Combine State Pattern session management with a Chain of Responsibility cash dispenser for denomination breakdown.",
    hint: "Trigger different withdrawal amounts to trace the denomination chain",
    legend: [{ color: "#059669", label: "Active Dispenser Node" }],
    experiments: [{ label: "Withdraw $3800", run: () => dispense(3800) }],
    mount() { state = { amount: 2600, breakdown: { 2000: 1, 500: 1, 100: 1 } }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}
