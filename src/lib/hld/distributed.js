import { el, createSvg, drawBox, setMetrics } from "../svgUtils.js";

/* ============================================================
   HLD 08: CAP Theorem & PACELC
   ============================================================ */
export function createCapTheoremConcept(ctx) {
  let state = { mode: "CP", partitioned: false, n1: "v1", n2: "v1", n3: "v1", rejected: 0, diverged: false };

  function writeNode3() {
    if (!state.partitioned) {
      const next = `v${Number(state.n1.slice(1)) + 1}`;
      state.n1 = state.n2 = state.n3 = next;
      state.diverged = false;
      ctx.log(`Normal network: replicated ${next} across all 3 nodes`, "ok");
    } else if (state.mode === "CP") {
      state.rejected++;
      ctx.log("CP Mode: Node 3 rejected write (503) to preserve Consistency!", "err");
    } else {
      state.n3 = `v${Number(state.n3.slice(1)) + 1}*`;
      state.diverged = true;
      ctx.log(`AP Mode: Node 3 accepted ${state.n3} — DIVERGED from N1/N2!`, "warn");
    }
    render();
  }

  function render() {
    const svg = createSvg(ctx.stageContainer);
    // Partition wall
    if (state.partitioned) {
      svg.appendChild(el("line", { x1: 560, y1: 36, x2: 560, y2: 405, stroke: "#dc2626", "stroke-width": 3, "stroke-dasharray": "8 6" }));
      const pt = el("text", { x: 560, y: 26, "text-anchor": "middle", fill: "#dc2626", "font-family": "var(--font-mono)", "font-size": 11, "font-weight": 600 });
      pt.textContent = "NETWORK PARTITION (SPLIT-BRAIN)";
      svg.appendChild(pt);
    }

    drawBox(svg, { x: 110, y: 110, w: 180, h: 86, title: "Node 1 (US-East)", sub: `data = ${state.n1}`, accent: "#059669", fill: "#f0fdf4" });
    drawBox(svg, { x: 325, y: 255, w: 180, h: 86, title: "Node 2 (EU-West)", sub: `data = ${state.n2}`, accent: "#059669", fill: "#f0fdf4" });
    drawBox(svg, { x: 640, y: 175, w: 210, h: 96, title: "Node 3 (AP-South)", sub: `data = ${state.n3}`, accent: state.diverged ? "#d97706" : state.partitioned ? "#dc2626" : "#059669", fill: state.diverged ? "#fffbeb" : "#ffffff" });

    svg.appendChild(el("line", { x1: 295, y1: 170, x2: 375, y2: 250, stroke: "#059669", "stroke-width": 2 }));
    if (!state.partitioned) {
      svg.appendChild(el("line", { x1: 295, y1: 155, x2: 635, y2: 215, stroke: "#059669", "stroke-width": 2 }));
      svg.appendChild(el("line", { x1: 510, y1: 295, x2: 635, y2: 240, stroke: "#059669", "stroke-width": 2 }));
    }

    setMetrics(ctx, [
      { label: "Choice", value: state.mode, tone: "cobalt" },
      { label: "Network", value: state.partitioned ? "PARTITIONED" : "HEALTHY", tone: state.partitioned ? "vermilion" : "emerald" },
      { label: "Consistency", value: state.diverged ? "STALE / DIVERGED" : "CONSISTENT", tone: state.diverged ? "amber" : "emerald" },
      { label: "Rejected Writes", value: state.rejected },
    ]);

    ctx.guideBody.innerHTML = `
      <div class="guide-callout"><strong>CAP Theorem:</strong> When a Network Partition (<strong>P</strong>) hits, a distributed store must choose either <strong>CP</strong> (reject minority writes to stay consistent: Spanner, ZooKeeper, HBase) or <strong>AP</strong> (accept writes & reconcile later: DynamoDB, Cassandra).</div>
    `;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group">
        <div class="control-row"><span class="control-label">Partition Strategy</span></div>
        <div class="segmented-control" id="cap-mode">
          <button class="seg-btn ${state.mode === "CP" ? "active" : ""}" data-m="CP">CP (Consistent)</button>
          <button class="seg-btn ${state.mode === "AP" ? "active" : ""}" data-m="AP">AP (Available)</button>
        </div>
      </div>
      <div class="btn-row">
        <button class="action-btn ${state.partitioned ? "primary" : "danger"}" id="cap-part">${state.partitioned ? "Heal Network Partition" : "Inject Network Partition"}</button>
        <button class="action-btn" id="cap-write">Write to Node 3</button>
      </div>
    `;
    ctx.controlsBody.querySelectorAll("#cap-mode .seg-btn").forEach((b) => b.addEventListener("click", () => { state.mode = b.dataset.m; renderControls(); render(); }));
    document.getElementById("cap-part").addEventListener("click", () => {
      state.partitioned = !state.partitioned;
      if (!state.partitioned && state.diverged) {
        state.n1 = state.n2 = state.n3 = "v2 (merged)";
        state.diverged = false;
        ctx.log("Partition healed — conflict resolved via LWW", "ok");
      } else {
        ctx.log(state.partitioned ? "Network cut between Node 3 and Quorum!" : "Network healed", state.partitioned ? "err" : "ok");
      }
      renderControls(); render();
    });
    document.getElementById("cap-write").addEventListener("click", writeNode3);
  }

  return {
    id: "hld-cap",
    eyebrow: "HLD 08 — DISTRIBUTED THEORY",
    title: "CAP Theorem & PACELC",
    subtitle: "Experience the unavoidable trade-off between Consistency and Availability the moment a network partition splits your cluster.",
    hint: "Inject a network partition, then try writing to isolated Node 3",
    legend: [{ color: "#059669", label: "Synced Quorum" }, { color: "#dc2626", label: "Partition Cut" }, { color: "#d97706", label: "Diverged AP Data" }],
    experiments: [{ label: "Demo AP Split-Brain", run: () => { state.mode = "AP"; state.partitioned = true; renderControls(); writeNode3(); } }],
    mount() { state = { mode: "CP", partitioned: false, n1: "v1", n2: "v1", n3: "v1", rejected: 0, diverged: false }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

/* ============================================================
   HLD 09: Raft Consensus & Leader Election
   ============================================================ */
export function createRaftConcept(ctx) {
  let state = { term: 1, leaderId: 0, alive: [true, true, true, true, true], logIdx: 4 };

  function killLeader() {
    if (state.leaderId === -1) return;
    const old = state.leaderId;
    state.alive[old] = false;
    state.leaderId = -1;
    ctx.log(`Leader S${old + 1} crashed! Election timeout firing...`, "err");
    render();
    setTimeout(() => {
      const survivors = state.alive.map((a, i) => (a ? i : -1)).filter((i) => i !== -1);
      if (survivors.length >= 3) {
        state.term++;
        state.leaderId = survivors[0];
        ctx.log(`Term ${state.term}: S${state.leaderId + 1} won majority (${survivors.length}/5 votes)!`, "ok");
      } else {
        ctx.log("No Quorum (< 3 alive)! Cluster unavailable.", "err");
      }
      render();
    }, 650);
  }

  function appendEntry() {
    if (state.leaderId === -1) { ctx.log("Cannot commit — no Leader / Quorum!", "err"); return; }
    state.logIdx++;
    ctx.log(`Leader S${state.leaderId + 1} replicated log[${state.logIdx}] to majority`, "ok");
    render();
  }

  function render() {
    const svg = createSvg(ctx.stageContainer);
    const coords = [
      { x: 480, y: 78 },
      { x: 710, y: 175 },
      { x: 635, y: 345 },
      { x: 325, y: 345 },
      { x: 250, y: 175 },
    ];
    if (state.leaderId !== -1) {
      const l = coords[state.leaderId];
      coords.forEach((c, i) => {
        if (i !== state.leaderId && state.alive[i]) {
          svg.appendChild(el("line", { x1: l.x, y1: l.y, x2: c.x, y2: c.y, stroke: "#2563eb", "stroke-width": 1.6, "stroke-dasharray": "5 4", "marker-end": "url(#arrow-cobalt)" }));
        }
      });
    }

    coords.forEach((c, i) => {
      const alive = state.alive[i];
      const isLeader = state.leaderId === i;
      const g = drawBox(svg, {
        x: c.x - 75,
        y: c.y - 34,
        w: 150,
        h: 68,
        title: `Node S${i + 1}${isLeader ? " ★" : ""}`,
        sub: !alive ? "OFFLINE" : isLeader ? `LEADER (T${state.term})` : `FOLLOWER (log ${state.logIdx})`,
        dark: isLeader,
        accent: !alive ? "#dc2626" : isLeader ? "#161614" : "#059669",
        fill: !alive ? "#fef2f2" : "#ffffff",
        clickable: true,
      });
      g.addEventListener("click", () => {
        if (i === state.leaderId) killLeader();
        else { state.alive[i] = !state.alive[i]; render(); }
      });
    });

    const up = state.alive.filter(Boolean).length;
    setMetrics(ctx, [
      { label: "Term", value: state.term, tone: "cobalt" },
      { label: "Leader", value: state.leaderId === -1 ? "NONE" : `S${state.leaderId + 1}`, tone: state.leaderId === -1 ? "vermilion" : "emerald" },
      { label: "Quorum", value: `${up}/5 (${up >= 3 ? "OK" : "LOST"})`, tone: up >= 3 ? "emerald" : "vermilion" },
      { label: "Commit Index", value: state.logIdx },
    ]);

    ctx.guideBody.innerHTML = `
      <div class="guide-callout"><strong>Raft Consensus:</strong> A 5-node cluster tolerates up to <strong>2 failures</strong> because a majority quorum requires 3 votes. Used by etcd (Kubernetes), CockroachDB, and TiKV.</div>
    `;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="btn-row">
        <button class="action-btn danger" id="rf-kill">Kill Current Leader</button>
        <button class="action-btn primary" id="rf-log">Append Log Entry</button>
        <button class="action-btn" id="rf-revive">Revive All Nodes</button>
      </div>
    `;
    document.getElementById("rf-kill").addEventListener("click", killLeader);
    document.getElementById("rf-log").addEventListener("click", appendEntry);
    document.getElementById("rf-revive").addEventListener("click", () => {
      state.alive = [true, true, true, true, true];
      if (state.leaderId === -1) { state.term++; state.leaderId = 0; }
      ctx.log("All 5 Raft nodes online", "ok");
      render();
    });
  }

  return {
    id: "hld-raft",
    eyebrow: "HLD 09 — CONSENSUS & FAULT TOLERANCE",
    title: "Raft Leader Election",
    subtitle: "Achieve strong distributed consensus across 5 nodes with automatic leader failover and majority-quorum log replication.",
    hint: "Kill the Leader to watch automatic Term increment & re-election",
    legend: [{ color: "#161614", label: "Elected Leader" }, { color: "#059669", label: "Healthy Follower" }, { color: "#dc2626", label: "Crashed Node" }],
    experiments: [{ label: "Trigger Leader Failover", run: () => killLeader() }],
    mount() { state = { term: 1, leaderId: 0, alive: [true, true, true, true, true], logIdx: 4 }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

/* ============================================================
   HLD 10: Distributed Transactions (2PC vs Saga)
   ============================================================ */
export function createSaga2pcConcept(ctx) {
  let state = { mode: "saga", step: 0, failed: false };

  function runTx(injectFail) {
    state.failed = false;
    state.step = 1;
    render();
    setTimeout(() => { state.step = 2; render(); }, 320);
    setTimeout(() => {
      if (injectFail) {
        state.failed = true;
        state.step = 3;
        ctx.log(state.mode === "2pc" ? "2PC ABORT: Coordinator rolled back all locks!" : "SAGA COMPENSATE: Refunded Payment & Cancelled Order!", "err");
      } else {
        state.step = 3;
        ctx.log(`${state.mode.toUpperCase()} COMMITTED across all 3 microservices!`, "ok");
      }
      render();
    }, 700);
  }

  function render() {
    const svg = createSvg(ctx.stageContainer);
    drawBox(svg, { x: 355, y: 40, w: 250, h: 70, title: state.mode === "2pc" ? "2PC Coordinator" : "Saga Orchestrator", sub: state.failed ? (state.mode === "2pc" ? "PHASE 2: GLOBAL ABORT" : "COMPENSATING ROLLBACK") : "Managing Order Tx", dark: true });

    const svcs = [
      { name: "1. Order Svc", ok: "Order Created", comp: "CancelOrder()", x: 75 },
      { name: "2. Payment Svc", ok: "Card Charged", comp: "RefundCard()", x: 380 },
      { name: "3. Inventory Svc", ok: "Stock Reserved", comp: "OUT OF STOCK!", x: 685 },
    ];
    svcs.forEach((s, i) => {
      const reached = state.step > i;
      const isFail = state.failed && i === 2;
      const isComp = state.failed && i < 2;
      drawBox(svg, {
        x: s.x,
        y: 235,
        w: 205,
        h: 92,
        title: s.name,
        sub: isFail ? s.comp : isComp ? (state.mode === "2pc" ? "LOCK ROLLED BACK" : `Undo: ${s.comp}`) : reached ? s.ok : "pending",
        accent: isFail ? "#dc2626" : isComp ? "#d97706" : reached ? "#059669" : "#c4bfb2",
        fill: isFail ? "#fef2f2" : isComp ? "#fffbeb" : reached ? "#f0fdf4" : "#ffffff",
      });
      svg.appendChild(el("line", { x1: 480, y1: 115, x2: s.x + 102, y2: 230, stroke: isFail ? "#dc2626" : isComp ? "#d97706" : reached ? "#059669" : "#dedad0", "stroke-width": 1.8, "marker-end": isFail ? "url(#arrow-vermilion)" : reached ? "url(#arrow-emerald)" : "url(#arrow-muted)" }));
    });

    setMetrics(ctx, [
      { label: "Protocol", value: state.mode.toUpperCase(), tone: "cobalt" },
      { label: "Locking", value: state.mode === "2pc" ? "BLOCKING LOCKS" : "LOCK-FREE", tone: state.mode === "2pc" ? "amber" : "emerald" },
      { label: "Outcome", value: state.step === 0 ? "IDLE" : state.failed ? "ROLLED BACK" : "COMMITTED", tone: state.failed ? "vermilion" : "emerald" },
    ]);

    ctx.guideBody.innerHTML =
      state.mode === "2pc"
        ? `<div class="guide-callout"><strong>Two-Phase Commit (2PC):</strong> Strong ACID atomicity across DBs, but holds locks during Prepare/Commit—slow and vulnerable if the coordinator crashes.</div>`
        : `<div class="guide-callout"><strong>Saga Pattern:</strong> Splits a distributed transaction into local commits. If step 3 fails, it triggers <strong>compensating transactions</strong> (<code>RefundCard</code>, <code>CancelOrder</code>) for eventual consistency without blocking locks.</div>`;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group">
        <div class="control-row"><span class="control-label">Transaction Protocol</span></div>
        <div class="segmented-control" id="tx-mode">
          <button class="seg-btn ${state.mode === "saga" ? "active" : ""}" data-m="saga">Saga (Microservices)</button>
          <button class="seg-btn ${state.mode === "2pc" ? "active" : ""}" data-m="2pc">2PC (Blocking ACID)</button>
        </div>
      </div>
      <div class="btn-row">
        <button class="action-btn primary" id="tx-ok">Run Happy Path</button>
        <button class="action-btn danger" id="tx-fail">Fail at Inventory (Rollback)</button>
      </div>
    `;
    ctx.controlsBody.querySelectorAll("#tx-mode .seg-btn").forEach((b) => b.addEventListener("click", () => { state.mode = b.dataset.m; state.step = 0; state.failed = false; renderControls(); render(); }));
    document.getElementById("tx-ok").addEventListener("click", () => runTx(false));
    document.getElementById("tx-fail").addEventListener("click", () => runTx(true));
  }

  return {
    id: "hld-saga-2pc",
    eyebrow: "HLD 10 — DISTRIBUTED TRANSACTIONS",
    title: "2PC vs Saga Pattern",
    subtitle: "Maintain data consistency across microservices without distributed deadlocks by comparing blocking 2PC against Saga compensations.",
    hint: "Trigger an Inventory failure to watch Saga compensating events fire",
    legend: [{ color: "#059669", label: "Local Commit" }, { color: "#dc2626", label: "Failure Point" }, { color: "#d97706", label: "Compensating Undo" }],
    experiments: [{ label: "Trigger Saga Rollback", run: () => { state.mode = "saga"; renderControls(); runTx(true); } }],
    mount() { state = { mode: "saga", step: 0, failed: false }; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}
