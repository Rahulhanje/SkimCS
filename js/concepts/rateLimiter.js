const SVG_NS = "http://www.w3.org/2000/svg";

function el(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function createRateLimiterConcept(ctx) {
  let state = {};
  let svg = null;
  let linksLayer = null;
  let packetsLayer = null;
  let nodesLayer = null;
  let packetId = 0;

  const POS = {
    client: { x: 112, y: 225 },
    limiter: { x: 465, y: 225 },
    backend: { x: 825, y: 185 },
    rejected: { x: 800, y: 380 },
  };

  function initState() {
    state = {
      algorithm: "token-bucket",
      rps: 2.5,
      capacity: 6,
      refillRate: 2.0,
      windowSec: 4.0,
      tokens: 6,
      fixedCount: 0,
      fixedElapsed: 0,
      slidingLog: [],
      simTime: 0,
      spawnAcc: 0,
      packets: [],
      allowed: 0,
      throttled: 0,
    };
  }

  function evaluateRequest() {
    if (state.algorithm === "token-bucket") {
      if (state.tokens >= 1) {
        state.tokens = Math.floor(state.tokens - 1);
        return true;
      }
      return false;
    }

    if (state.algorithm === "fixed-window") {
      if (state.fixedCount < state.capacity) {
        state.fixedCount++;
        return true;
      }
      return false;
    }

    if (state.algorithm === "sliding-window") {
      const cutoff = state.simTime - state.windowSec;
      state.slidingLog = state.slidingLog.filter((t) => t > cutoff);
      if (state.slidingLog.length < state.capacity) {
        state.slidingLog.push(state.simTime);
        return true;
      }
      return false;
    }

    return true;
  }

  function spawnRequest() {
    state.packets.push({
      id: ++packetId,
      stage: "to-limiter",
      t: 0,
      color: "#2563eb",
    });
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

    linksLayer.appendChild(
      el("line", {
        x1: String(POS.client.x + 62),
        y1: String(POS.client.y),
        x2: String(POS.limiter.x - 128),
        y2: String(POS.limiter.y),
        stroke: "#c4bfb2",
        "stroke-width": "2",
      })
    );

    linksLayer.appendChild(
      el("path", {
        d: `M ${POS.limiter.x + 128} ${POS.limiter.y - 20} C 660 ${POS.limiter.y - 20}, 670 ${POS.backend.y}, ${POS.backend.x - 80} ${POS.backend.y}`,
        fill: "none",
        stroke: "#6ee7b7",
        "stroke-width": "2.2",
      })
    );

    linksLayer.appendChild(
      el("path", {
        d: `M ${POS.limiter.x + 86} ${POS.limiter.y + 112} C 610 370, 660 ${POS.rejected.y}, ${POS.rejected.x - 80} ${POS.rejected.y}`,
        fill: "none",
        stroke: "#fca5a5",
        "stroke-width": "1.8",
        "stroke-dasharray": "5 5",
      })
    );

    const okLbl = el("text", { x: "655", y: "176", fill: "#059669", "font-family": "var(--font-mono)", "font-size": "10.5", "font-weight": "600" });
    okLbl.textContent = "200 OK";
    linksLayer.appendChild(okLbl);

    const rejLbl = el("text", { x: "596", y: "368", fill: "#dc2626", "font-family": "var(--font-mono)", "font-size": "10.5", "font-weight": "600" });
    rejLbl.textContent = "429 Throttled";
    linksLayer.appendChild(rejLbl);
  }

  function drawNodes() {
    nodesLayer.innerHTML = "";

    // Client Node
    const cg = el("g", { transform: `translate(${POS.client.x - 62}, ${POS.client.y - 42})` });
    cg.appendChild(el("rect", { x: "3", y: "3", width: "124", height: "84", rx: "6", fill: "#ebe7dd" }));
    cg.appendChild(el("rect", { width: "124", height: "84", rx: "6", fill: "#ffffff", stroke: "#c4bfb2", "stroke-width": "1.4" }));
    const ct = el("text", { x: "62", y: "36", "text-anchor": "middle", class: "svg-label", "font-size": "13.5" });
    ct.textContent = "API Clients";
    cg.appendChild(ct);
    const cs = el("text", { x: "62", y: "58", "text-anchor": "middle", class: "svg-sub", "font-size": "11" });
    cs.textContent = `${state.rps.toFixed(1)} req/s`;
    cg.appendChild(cs);
    nodesLayer.appendChild(cg);

    // Rate Limiter Center Box
    const w = 256;
    const h = 232;
    const lg = el("g", { transform: `translate(${POS.limiter.x - w / 2}, ${POS.limiter.y - h / 2})` });
    lg.appendChild(el("rect", { x: "4", y: "4", width: String(w), height: String(h), rx: "8", fill: "#e6e1d6" }));
    lg.appendChild(el("rect", { width: String(w), height: String(h), rx: "8", fill: "#ffffff", stroke: "#161614", "stroke-width": "1.6" }));

    const algoTitles = {
      "token-bucket": "TOKEN BUCKET",
      "fixed-window": "FIXED WINDOW COUNTER",
      "sliding-window": "SLIDING WINDOW LOG",
    };

    lg.appendChild(el("rect", { x: "0", y: "0", width: String(w), height: "34", rx: "7", fill: "#161614" }));
    lg.appendChild(el("rect", { x: "0", y: "24", width: String(w), height: "10", fill: "#161614" }));
    const badgeTxt = el("text", {
      x: String(w / 2),
      y: "21",
      "text-anchor": "middle",
      fill: "#f6f4ef",
      "font-family": "var(--font-mono)",
      "font-size": "10.5",
      "font-weight": "600",
      "letter-spacing": "0.06em",
    });
    badgeTxt.textContent = algoTitles[state.algorithm];
    lg.appendChild(badgeTxt);

    if (state.algorithm === "token-bucket") {
      const bx = 64;
      const by = 52;
      const bw = 128;
      const bh = 136;

      lg.appendChild(
        el("path", {
          d: `M ${bx} ${by} L ${bx} ${by + bh} L ${bx + bw} ${by + bh} L ${bx + bw} ${by}`,
          fill: "#faf9f5",
          stroke: "#161614",
          "stroke-width": "2",
        })
      );

      const maxSlots = state.capacity;
      const tokenH = Math.max(8, Math.floor((bh - 14) / maxSlots) - 4);
      const count = Math.min(maxSlots, Math.floor(state.tokens));
      for (let i = 0; i < count; i++) {
        const ty = by + bh - 8 - (i + 1) * (tokenH + 4);
        lg.appendChild(
          el("rect", {
            x: String(bx + 10),
            y: String(ty),
            width: String(bw - 20),
            height: String(tokenH),
            rx: "2.5",
            fill: "#2563eb",
          })
        );
      }

      const capLbl = el("text", { x: String(w / 2), y: "212", "text-anchor": "middle", class: "svg-sub", "font-size": "11" });
      capLbl.textContent = `tokens ${Math.floor(state.tokens)}/${state.capacity}  (+${state.refillRate.toFixed(1)}/s)`;
      lg.appendChild(capLbl);
    } else if (state.algorithm === "fixed-window") {
      const pct = Math.min(1, state.fixedElapsed / state.windowSec);
      const tLbl = el("text", { x: "20", y: "64", class: "svg-sub", "font-size": "11" });
      tLbl.textContent = `Window (${state.windowSec}s): ${(state.windowSec - state.fixedElapsed).toFixed(1)}s left`;
      lg.appendChild(tLbl);

      lg.appendChild(el("rect", { x: "20", y: "74", width: "216", height: "10", rx: "2", fill: "#efece4" }));
      lg.appendChild(el("rect", { x: "20", y: "74", width: String(Math.max(4, pct * 216)), height: "10", rx: "2", fill: "#161614" }));

      const usedLbl = el("text", { x: "20", y: "114", class: "svg-label", "font-size": "12.5" });
      usedLbl.textContent = `Counter: ${state.fixedCount} / ${state.capacity}`;
      lg.appendChild(usedLbl);

      const cols = Math.min(state.capacity, 10);
      const boxW = Math.floor(216 / cols) - 4;
      for (let i = 0; i < cols; i++) {
        const filled = i < state.fixedCount;
        lg.appendChild(
          el("rect", {
            x: String(20 + i * (boxW + 4)),
            y: "130",
            width: String(boxW),
            height: "46",
            rx: "3",
            fill: filled ? (state.fixedCount >= state.capacity ? "#dc2626" : "#059669") : "#efece4",
          })
        );
      }

      const foot = el("text", { x: String(w / 2), y: "212", "text-anchor": "middle", class: "svg-muted", "font-size": "10.5" });
      foot.textContent = state.fixedCount >= state.capacity ? "window full — throttling until reset" : "accepting within window";
      lg.appendChild(foot);
    } else if (state.algorithm === "sliding-window") {
      const lbl = el("text", { x: "20", y: "64", class: "svg-sub", "font-size": "11" });
      lbl.textContent = `Rolling ${state.windowSec}s Log (${state.slidingLog.length}/${state.capacity})`;
      lg.appendChild(lbl);

      lg.appendChild(
        el("rect", {
          x: "20",
          y: "78",
          width: "216",
          height: "84",
          rx: "4",
          fill: "#faf9f5",
          stroke: "#d4cfc3",
        })
      );

      const now = state.simTime;
      state.slidingLog.forEach((ts, idx) => {
        const age = now - ts;
        const ratio = 1 - Math.min(1, Math.max(0, age / state.windowSec));
        const x = 28 + ratio * 200;
        const y = 94 + (idx % 4) * 17;
        lg.appendChild(
          el("circle", {
            cx: x.toFixed(1),
            cy: String(y),
            r: "5",
            fill: state.slidingLog.length >= state.capacity ? "#d97706" : "#059669",
          })
        );
      });

      const oldLbl = el("text", { x: "20", y: "180", class: "svg-muted", "font-size": "10" });
      oldLbl.textContent = `-${state.windowSec}s (expires)`;
      lg.appendChild(oldLbl);

      const nowLbl = el("text", { x: "236", y: "180", "text-anchor": "end", fill: "#2563eb", "font-family": "var(--font-mono)", "font-size": "10", "font-weight": "600" });
      nowLbl.textContent = "NOW";
      lg.appendChild(nowLbl);

      const foot = el("text", { x: String(w / 2), y: "212", "text-anchor": "middle", class: "svg-sub", "font-size": "10.5" });
      foot.textContent = "eliminates boundary spikes";
      lg.appendChild(foot);
    }

    nodesLayer.appendChild(lg);

    // Backend API
    const bg = el("g", { transform: `translate(${POS.backend.x - 80}, ${POS.backend.y - 46})` });
    bg.appendChild(el("rect", { x: "3", y: "3", width: "160", height: "92", rx: "6", fill: "#ebe7dd" }));
    bg.appendChild(el("rect", { width: "160", height: "92", rx: "6", fill: "#ffffff", stroke: "#059669", "stroke-width": "1.5" }));
    const bt = el("text", { x: "80", y: "33", "text-anchor": "middle", class: "svg-label", "font-size": "13.5" });
    bt.textContent = "Backend API";
    bg.appendChild(bt);
    const bs = el("text", { x: "80", y: "56", "text-anchor": "middle", fill: "#059669", "font-family": "var(--font-mono)", "font-size": "12", "font-weight": "600" });
    bs.textContent = `${state.allowed} served`;
    bg.appendChild(bs);
    const bp = el("text", { x: "80", y: "76", "text-anchor": "middle", class: "svg-muted", "font-size": "10" });
    bp.textContent = "protected upstream";
    bg.appendChild(bp);
    nodesLayer.appendChild(bg);

    // 429 Rejected Sink
    const rg = el("g", { transform: `translate(${POS.rejected.x - 80}, ${POS.rejected.y - 34})` });
    rg.appendChild(el("rect", { x: "3", y: "3", width: "160", height: "68", rx: "6", fill: "#ebe7dd" }));
    rg.appendChild(el("rect", { width: "160", height: "68", rx: "6", fill: "#fef2f2", stroke: "#fca5a5", "stroke-width": "1.4" }));
    const rt = el("text", { x: "80", y: "28", "text-anchor": "middle", fill: "#dc2626", "font-family": "var(--font-mono)", "font-size": "11.5", "font-weight": "600" });
    rt.textContent = "HTTP 429 Sink";
    rg.appendChild(rt);
    const rs = el("text", { x: "80", y: "49", "text-anchor": "middle", class: "svg-sub", "font-size": "11" });
    rs.textContent = `${state.throttled} throttled`;
    rg.appendChild(rs);
    nodesLayer.appendChild(rg);
  }

  function renderPackets() {
    packetsLayer.innerHTML = "";
    state.packets.forEach((p) => {
      let x, y;
      if (p.stage === "to-limiter") {
        x = lerp(POS.client.x + 62, POS.limiter.x - 128, p.t);
        y = POS.client.y;
      } else if (p.stage === "to-backend") {
        x = lerp(POS.limiter.x + 128, POS.backend.x - 80, p.t);
        y = lerp(POS.limiter.y - 20, POS.backend.y, p.t);
      } else {
        x = lerp(POS.limiter.x + 86, POS.rejected.x - 80, p.t);
        y = lerp(POS.limiter.y + 112, POS.rejected.y, p.t);
      }

      packetsLayer.appendChild(
        el("circle", {
          cx: x.toFixed(1),
          cy: y.toFixed(1),
          r: "5.5",
          fill: p.color,
          stroke: "#ffffff",
          "stroke-width": "1.5",
        })
      );
    });
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group">
        <div class="control-row"><span class="control-label">Algorithm</span></div>
        <div class="segmented-control" id="rl-algo-seg">
          <button class="seg-btn ${state.algorithm === "token-bucket" ? "active" : ""}" data-a="token-bucket">Token Bucket</button>
          <button class="seg-btn ${state.algorithm === "fixed-window" ? "active" : ""}" data-a="fixed-window">Fixed Window</button>
          <button class="seg-btn ${state.algorithm === "sliding-window" ? "active" : ""}" data-a="sliding-window">Sliding Log</button>
        </div>
      </div>

      <div class="control-group">
        <div class="control-row">
          <span class="control-label">Request Rate</span>
          <span class="control-val" id="rl-rps-val">${state.rps.toFixed(1)} req/s</span>
        </div>
        <input type="range" id="rl-rps-slider" min="0.5" max="8" step="0.5" value="${state.rps}" />
      </div>

      <div class="control-group">
        <div class="control-row">
          <span class="control-label">${state.algorithm === "token-bucket" ? "Bucket Capacity" : "Window Limit (per 4s)"}</span>
          <span class="control-val" id="rl-cap-val">${state.capacity}</span>
        </div>
        <input type="range" id="rl-cap-slider" min="3" max="10" step="1" value="${state.capacity}" />
      </div>

      ${
        state.algorithm === "token-bucket"
          ? `
      <div class="control-group">
        <div class="control-row">
          <span class="control-label">Refill Rate</span>
          <span class="control-val" id="rl-refill-val">${state.refillRate.toFixed(1)} /s</span>
        </div>
        <input type="range" id="rl-refill-slider" min="0.5" max="5" step="0.5" value="${state.refillRate}" />
      </div>`
          : ""
      }

      <div class="btn-row">
        <button class="action-btn primary" id="rl-burst">Fire Burst (+10)</button>
      </div>
    `;

    ctx.controlsBody.querySelectorAll("#rl-algo-seg .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.algorithm = btn.dataset.a;
        state.tokens = state.capacity;
        state.fixedCount = 0;
        state.fixedElapsed = 0;
        state.slidingLog = [];
        ctx.log(`Algorithm: ${btn.textContent}`, "info");
        renderControls();
        renderGuide();
        drawNodes();
      });
    });

    const rpsSlider = document.getElementById("rl-rps-slider");
    const rpsVal = document.getElementById("rl-rps-val");
    rpsSlider.addEventListener("input", () => {
      state.rps = Number(rpsSlider.value);
      rpsVal.textContent = `${state.rps.toFixed(1)} req/s`;
    });

    const capSlider = document.getElementById("rl-cap-slider");
    const capVal = document.getElementById("rl-cap-val");
    capSlider.addEventListener("input", () => {
      state.capacity = Number(capSlider.value);
      state.tokens = Math.min(state.tokens, state.capacity);
      capVal.textContent = String(state.capacity);
      drawNodes();
    });

    const refillSlider = document.getElementById("rl-refill-slider");
    if (refillSlider) {
      const refillVal = document.getElementById("rl-refill-val");
      refillSlider.addEventListener("input", () => {
        state.refillRate = Number(refillSlider.value);
        refillVal.textContent = `${state.refillRate.toFixed(1)} /s`;
      });
    }

    document.getElementById("rl-burst").addEventListener("click", () => {
      for (let i = 0; i < 10; i++) setTimeout(() => spawnRequest(), i * 45);
      ctx.log("Burst: +10 API requests", "warn");
    });
  }

  function renderGuide() {
    const info = {
      "token-bucket":
        "<strong>Token Bucket:</strong> Refills tokens at a steady cadence up to capacity. Absorbs brief traffic bursts while bounding the sustained average rate. Used by Stripe and AWS API Gateway.",
      "fixed-window":
        "<strong>Fixed Window Counter:</strong> Tracks a single integer per time window. Tiny memory footprint, but susceptible to 2x traffic spikes right across window boundaries.",
      "sliding-window":
        "<strong>Sliding Window Log:</strong> Stores exact request timestamps and expires them continuously. Removes boundary bursts at the cost of higher memory per client.",
    };
    ctx.guideBody.innerHTML = `
      <div class="guide-callout">${info[state.algorithm]}</div>
      <ul class="guide-list">
        <li><strong>Defense in depth:</strong> Shields expensive downstream databases from noisy neighbors, scraping, and DDoS bursts.</li>
        <li><strong>Client feedback:</strong> Rejected requests return <code>HTTP 429</code> with a <code>Retry-After</code> header so well-behaved clients back off cleanly.</li>
      </ul>
    `;
  }

  function renderMetrics() {
    const total = state.allowed + state.throttled;
    const allowRate = total > 0 ? Math.round((state.allowed / total) * 100) : 100;
    const currentUsage =
      state.algorithm === "token-bucket"
        ? `${Math.floor(state.tokens)}/${state.capacity}`
        : state.algorithm === "fixed-window"
        ? `${state.fixedCount}/${state.capacity}`
        : `${state.slidingLog.length}/${state.capacity}`;

    ctx.metricsGrid.innerHTML = `
      <div class="metric-box">
        <div class="metric-label">Allowed 200</div>
        <div class="metric-value emerald">${state.allowed}</div>
      </div>
      <div class="metric-box">
        <div class="metric-label">Throttled 429</div>
        <div class="metric-value ${state.throttled > 0 ? "vermilion" : ""}">${state.throttled}</div>
      </div>
      <div class="metric-box">
        <div class="metric-label">Pass Rate</div>
        <div class="metric-value ${allowRate >= 70 ? "emerald" : "amber"}">${allowRate}%</div>
      </div>
      <div class="metric-box">
        <div class="metric-label">${state.algorithm === "token-bucket" ? "Tokens Left" : "Window"}</div>
        <div class="metric-value cobalt">${currentUsage}</div>
      </div>
    `;
  }

  return {
    id: "rate-limiter",
    eyebrow: "CHAPTER 03 — BACKPRESSURE & QUOTAS",
    title: "Rate Limiting",
    subtitle:
      "Shape incoming request rates at the API edge to enforce fair usage quotas and protect upstream services from cascading overload.",
    hint: "Observe the live data structure inside the gateway",
    legend: [
      { color: "#2563eb", label: "Incoming" },
      { color: "#059669", label: "200 OK" },
      { color: "#dc2626", label: "429 Throttled" },
    ],
    experiments: [
      {
        label: "Burst +10 Requests",
        run: () => {
          for (let i = 0; i < 10; i++) setTimeout(() => spawnRequest(), i * 45);
          ctx.log("Burst fired — excess requests deflect to 429", "warn");
        },
      },
      {
        label: "Fixed Window Fill",
        run: () => {
          state.algorithm = "fixed-window";
          state.fixedCount = 0;
          state.fixedElapsed = 0;
          renderControls();
          renderGuide();
          drawNodes();
          for (let i = 0; i < 8; i++) setTimeout(() => spawnRequest(), i * 80);
        },
      },
      {
        label: "Sliding Window Log",
        run: () => {
          state.algorithm = "sliding-window";
          state.slidingLog = [];
          renderControls();
          renderGuide();
          drawNodes();
          ctx.log("Sliding log — watch timestamps expire continuously", "info");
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
      state.simTime += dt;

      if (state.algorithm === "token-bucket") {
        state.tokens = Math.min(state.capacity, state.tokens + dt * state.refillRate);
      } else if (state.algorithm === "fixed-window") {
        state.fixedElapsed += dt;
        if (state.fixedElapsed >= state.windowSec) {
          state.fixedElapsed = 0;
          state.fixedCount = 0;
          ctx.log("Fixed window reset -> 0", "info");
        }
      } else if (state.algorithm === "sliding-window") {
        const cutoff = state.simTime - state.windowSec;
        state.slidingLog = state.slidingLog.filter((t) => t > cutoff);
      }

      state.spawnAcc += dt * state.rps;
      while (state.spawnAcc >= 1) {
        state.spawnAcc -= 1;
        spawnRequest();
      }

      const next = [];
      for (const p of state.packets) {
        p.t += dt * 1.9;
        if (p.stage === "to-limiter" && p.t >= 1) {
          const ok = evaluateRequest();
          p.t = 0;
          if (ok) {
            p.stage = "to-backend";
            p.color = "#059669";
            state.allowed++;
          } else {
            p.stage = "to-rejected";
            p.color = "#dc2626";
            state.throttled++;
            ctx.log("429 Too Many Requests", "err");
          }
          next.push(p);
        } else if (p.t < 1) {
          next.push(p);
        }
      }
      state.packets = next;

      drawNodes();
      renderPackets();
      renderMetrics();
    },
  };
}
