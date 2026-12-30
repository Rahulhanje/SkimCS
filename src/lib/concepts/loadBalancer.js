const SVG_NS = "http://www.w3.org/2000/svg";

const CLIENTS = [
  { id: "c1", label: "Web Client", ip: "10.0.1.4", y: 115, color: "#2563eb" },
  { id: "c2", label: "Mobile App", ip: "10.0.2.9", y: 235, color: "#7c3aed" },
  { id: "c3", label: "API Partner", ip: "10.0.3.7", y: 355, color: "#059669" },
];

const SERVER_NAMES = ["Server A", "Server B", "Server C", "Server D", "Server E"];
const DEFAULT_WEIGHTS = [3, 2, 1, 2, 1];

function el(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

function cubicPoint(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
  };
}

export function createLoadBalancerConcept(ctx) {
  let state = {};
  let svg = null;
  let linksLayer = null;
  let packetsLayer = null;
  let nodesLayer = null;
  let packetId = 0;

  function initState() {
    state = {
      algorithm: "round-robin",
      rps: 4,
      rrIndex: 0,
      weightedSeq: [],
      weightedIdx: 0,
      spawnAcc: 0,
      servers: [
        { id: 0, name: "Server A", weight: 3, active: 0, capacity: 8, handled: 0, healthy: true, processMs: 750 },
        { id: 1, name: "Server B", weight: 2, active: 0, capacity: 8, handled: 0, healthy: true, processMs: 750 },
        { id: 2, name: "Server C", weight: 1, active: 0, capacity: 8, handled: 0, healthy: true, processMs: 750 },
      ],
      packets: [],
      totalRequests: 0,
      completed: 0,
      dropped: 0,
      latencySum: 0,
    };
    rebuildWeightedSeq();
  }

  function rebuildWeightedSeq() {
    const seq = [];
    state.servers.forEach((s, idx) => {
      for (let i = 0; i < s.weight; i++) seq.push(idx);
    });
    state.weightedSeq = seq;
  }

  function getServerPositions() {
    const n = state.servers.length;
    const top = 66;
    const bottom = 404;
    const step = n === 1 ? 0 : (bottom - top) / (n - 1);
    return state.servers.map((s, i) => ({
      ...s,
      x: 755,
      y: n === 1 ? 235 : top + i * step,
    }));
  }

  function chooseServer(client) {
    const healthy = state.servers.filter((s) => s.healthy);
    if (healthy.length === 0) return null;

    if (state.algorithm === "round-robin") {
      for (let tries = 0; tries < state.servers.length; tries++) {
        const s = state.servers[state.rrIndex % state.servers.length];
        state.rrIndex++;
        if (s.healthy) return s;
      }
      return healthy[0];
    }

    if (state.algorithm === "least-conn") {
      let best = healthy[0];
      for (const s of healthy) {
        if (s.active < best.active) best = s;
      }
      return best;
    }

    if (state.algorithm === "ip-hash") {
      let hash = 0;
      for (let i = 0; i < client.ip.length; i++) {
        hash = (hash * 31 + client.ip.charCodeAt(i)) >>> 0;
      }
      return healthy[hash % healthy.length];
    }

    if (state.algorithm === "weighted") {
      if (state.weightedSeq.length === 0) return healthy[0];
      for (let tries = 0; tries < state.weightedSeq.length; tries++) {
        const idx = state.weightedSeq[state.weightedIdx % state.weightedSeq.length];
        state.weightedIdx++;
        const s = state.servers[idx];
        if (s && s.healthy) return s;
      }
      return healthy[0];
    }

    return healthy[0];
  }

  function spawnRequest(clientIndex = null) {
    const client =
      clientIndex !== null
        ? CLIENTS[clientIndex % CLIENTS.length]
        : CLIENTS[Math.floor(Math.random() * CLIENTS.length)];
    state.totalRequests++;
    state.packets.push({
      id: ++packetId,
      client,
      stage: "to-lb",
      t: 0,
      targetServerId: null,
      color: client.color,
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
    drawStaticAndNodes();
  }

  function drawStaticAndNodes() {
    linksLayer.innerHTML = "";
    nodesLayer.innerHTML = "";

    const lbX = 455;
    const lbY = 235;
    const servers = getServerPositions();

    // Links: Clients -> LB
    CLIENTS.forEach((c) => {
      const d = `M 192 ${c.y} C 295 ${c.y}, 305 ${lbY}, ${lbX - 86} ${lbY}`;
      linksLayer.appendChild(
        el("path", {
          d,
          fill: "none",
          stroke: "#d4cfc3",
          "stroke-width": "1.75",
        })
      );
    });

    // Links: LB -> Servers
    servers.forEach((s) => {
      const d = `M ${lbX + 86} ${lbY} C 600 ${lbY}, 610 ${s.y}, ${s.x - 95} ${s.y}`;
      linksLayer.appendChild(
        el("path", {
          d,
          fill: "none",
          stroke: s.healthy ? "#b8b2a6" : "#fca5a5",
          "stroke-width": s.healthy ? "1.8" : "1.5",
          "stroke-dasharray": s.healthy ? "none" : "5 5",
        })
      );
    });

    // Client Nodes
    CLIENTS.forEach((c) => {
      const g = el("g", { class: "node-card", transform: `translate(52, ${c.y - 31})` });
      // Crisp hard offset shadow
      g.appendChild(el("rect", { x: "3", y: "3", width: "140", height: "62", rx: "6", fill: "#ebe7dd" }));
      g.appendChild(
        el("rect", {
          class: "node-box",
          width: "140",
          height: "62",
          rx: "6",
          fill: "#ffffff",
          stroke: "#c4bfb2",
          "stroke-width": "1.4",
        })
      );
      g.appendChild(el("rect", { x: "0", y: "10", width: "3.5", height: "42", rx: "1.5", fill: c.color }));

      const title = el("text", { x: "16", y: "27", class: "svg-label", "font-size": "13" });
      title.textContent = c.label;
      g.appendChild(title);

      const ip = el("text", { x: "16", y: "46", class: "svg-sub", "font-size": "11" });
      ip.textContent = c.ip;
      g.appendChild(ip);

      nodesLayer.appendChild(g);
    });

    // Load Balancer Node
    const lbG = el("g", { class: "node-card", transform: `translate(${lbX - 86}, ${lbY - 62})` });
    lbG.appendChild(el("rect", { x: "4", y: "4", width: "172", height: "124", rx: "8", fill: "#e6e1d6" }));
    lbG.appendChild(
      el("rect", {
        width: "172",
        height: "124",
        rx: "8",
        fill: "#161614",
        stroke: "#161614",
        "stroke-width": "1.5",
      })
    );

    const lbTag = el("text", {
      x: "86",
      y: "26",
      "text-anchor": "middle",
      fill: "#9ca3af",
      "font-family": "var(--font-mono)",
      "font-size": "9.5",
      "letter-spacing": "0.08em",
    });
    lbTag.textContent = "L7 PROXY / LB";
    lbG.appendChild(lbTag);

    const lbTitle = el("text", {
      x: "86",
      y: "54",
      "text-anchor": "middle",
      fill: "#ffffff",
      "font-family": "var(--font-display)",
      "font-weight": "700",
      "font-size": "15",
    });
    lbTitle.textContent = "Load Balancer";
    lbG.appendChild(lbTitle);

    const algoMap = {
      "round-robin": "Round Robin",
      "least-conn": "Least Conn",
      "ip-hash": "IP Hash",
      weighted: "Weighted RR",
    };

    lbG.appendChild(el("rect", { x: "20", y: "68", width: "132", height: "22", rx: "4", fill: "#272725" }));
    const lbAlgo = el("text", {
      x: "86",
      y: "83",
      "text-anchor": "middle",
      fill: "#f6f4ef",
      "font-family": "var(--font-mono)",
      "font-size": "11",
    });
    lbAlgo.textContent = algoMap[state.algorithm];
    lbG.appendChild(lbAlgo);

    const healthyCount = state.servers.filter((s) => s.healthy).length;
    const lbHealth = el("text", {
      x: "86",
      y: "110",
      "text-anchor": "middle",
      fill: healthyCount > 0 ? "#34d399" : "#f87171",
      "font-family": "var(--font-mono)",
      "font-size": "10.5",
    });
    lbHealth.textContent = `${healthyCount}/${state.servers.length} targets healthy`;
    lbG.appendChild(lbHealth);
    nodesLayer.appendChild(lbG);

    // Server Nodes
    servers.forEach((s) => {
      const loadRatio = Math.min(1, s.active / s.capacity);
      const isOverloaded = s.healthy && s.active >= s.capacity;
      const accent = !s.healthy ? "#dc2626" : isOverloaded ? "#d97706" : "#059669";

      const g = el("g", {
        class: "node-card clickable",
        transform: `translate(${s.x - 95}, ${s.y - 35})`,
      });

      g.appendChild(el("rect", { x: "3", y: "3", width: "194", height: "70", rx: "6", fill: "#ebe7dd" }));
      g.appendChild(
        el("rect", {
          class: "node-box",
          width: "194",
          height: "70",
          rx: "6",
          fill: s.healthy ? "#ffffff" : "#fef2f2",
          stroke: s.healthy ? "#c4bfb2" : "#fca5a5",
          "stroke-width": "1.4",
        })
      );

      const nameTxt = el("text", { x: "14", y: "22", class: "svg-label", "font-size": "13" });
      nameTxt.textContent = state.algorithm === "weighted" ? `${s.name} (${s.weight}x)` : s.name;
      g.appendChild(nameTxt);

      const statusTxt = el("text", {
        x: "180",
        y: "21",
        "text-anchor": "end",
        fill: accent,
        "font-family": "var(--font-mono)",
        "font-size": "10",
        "font-weight": "600",
      });
      statusTxt.textContent = !s.healthy ? "DOWN" : isOverloaded ? "SATURATED" : "HEALTHY";
      g.appendChild(statusTxt);

      // Load bar track
      g.appendChild(el("rect", { x: "14", y: "31", width: "166", height: "8", rx: "2", fill: "#efece4" }));

      if (s.healthy && loadRatio > 0) {
        g.appendChild(
          el("rect", {
            x: "14",
            y: "31",
            width: String(Math.max(4, loadRatio * 166)),
            height: "8",
            rx: "2",
            fill: loadRatio > 0.8 ? "#d97706" : "#2563eb",
          })
        );
      }

      const statsTxt = el("text", { x: "14", y: "57", class: "svg-sub", "font-size": "10.5" });
      statsTxt.textContent = s.healthy
        ? `active ${s.active}/${s.capacity}   served ${s.handled}`
        : "click node to restore";
      g.appendChild(statsTxt);

      g.addEventListener("click", () => toggleServerHealth(s.id));
      nodesLayer.appendChild(g);
    });
  }

  function toggleServerHealth(id) {
    const s = state.servers.find((srv) => srv.id === id);
    if (!s) return;
    s.healthy = !s.healthy;
    if (!s.healthy) {
      s.active = 0;
      ctx.log(`${s.name} offline — health check rerouting`, "err");
    } else {
      ctx.log(`${s.name} restored to pool`, "ok");
    }
    drawStaticAndNodes();
  }

  function renderPackets() {
    packetsLayer.innerHTML = "";
    const lbX = 455;
    const lbY = 235;
    const servers = getServerPositions();

    state.packets.forEach((p) => {
      let pt;
      let fill = p.color;
      let radius = 5;
      let opacity = 1;

      if (p.stage === "to-lb") {
        pt = cubicPoint(
          { x: 192, y: p.client.y },
          { x: 295, y: p.client.y },
          { x: 305, y: lbY },
          { x: lbX - 86, y: lbY },
          p.t
        );
      } else if (p.stage === "to-server") {
        const srv = servers.find((s) => s.id === p.targetServerId);
        if (!srv) return;
        pt = cubicPoint(
          { x: lbX + 86, y: lbY },
          { x: 600, y: lbY },
          { x: 610, y: srv.y },
          { x: srv.x - 95, y: srv.y },
          p.t
        );
      } else if (p.stage === "dropped") {
        pt = { x: lbX + p.t * 42, y: lbY + 62 + p.t * 58 };
        fill = "#dc2626";
        opacity = Math.max(0, 1 - p.t);
        radius = 5.5;
      }

      if (!pt) return;
      packetsLayer.appendChild(
        el("circle", {
          cx: pt.x.toFixed(1),
          cy: pt.y.toFixed(1),
          r: String(radius),
          fill,
          stroke: "#ffffff",
          "stroke-width": "1.5",
          opacity: opacity.toFixed(2),
        })
      );
    });
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group">
        <div class="control-row">
          <span class="control-label">Routing Algorithm</span>
        </div>
        <div class="segmented-control" id="lb-algo-seg">
          <button class="seg-btn ${state.algorithm === "round-robin" ? "active" : ""}" data-algo="round-robin">Round Robin</button>
          <button class="seg-btn ${state.algorithm === "least-conn" ? "active" : ""}" data-algo="least-conn">Least Conn</button>
          <button class="seg-btn ${state.algorithm === "ip-hash" ? "active" : ""}" data-algo="ip-hash">IP Hash</button>
          <button class="seg-btn ${state.algorithm === "weighted" ? "active" : ""}" data-algo="weighted">Weighted</button>
        </div>
      </div>

      <div class="control-group">
        <div class="control-row">
          <span class="control-label">Request Rate</span>
          <span class="control-val" id="lb-rps-val">${state.rps} req/s</span>
        </div>
        <input type="range" id="lb-rps-slider" min="1" max="15" step="1" value="${state.rps}" />
      </div>

      <div class="btn-row">
        <button class="action-btn primary" id="lb-burst">Send Burst (+15)</button>
        <button class="action-btn" id="lb-add-srv">+ Add Server</button>
        <button class="action-btn danger" id="lb-rem-srv">- Remove Server</button>
      </div>
    `;

    ctx.controlsBody.querySelectorAll("#lb-algo-seg .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.algorithm = btn.dataset.algo;
        ctx.log(`Algorithm: ${btn.textContent}`, "info");
        renderControls();
        renderGuide();
        drawStaticAndNodes();
      });
    });

    const slider = document.getElementById("lb-rps-slider");
    const valEl = document.getElementById("lb-rps-val");
    slider.addEventListener("input", () => {
      state.rps = Number(slider.value);
      valEl.textContent = `${state.rps} req/s`;
    });

    document.getElementById("lb-burst").addEventListener("click", () => {
      for (let i = 0; i < 15; i++) setTimeout(() => spawnRequest(), i * 45);
      ctx.log("Burst: +15 concurrent requests", "warn");
    });

    document.getElementById("lb-add-srv").addEventListener("click", () => {
      if (state.servers.length >= 5) {
        ctx.log("Pool capped at 5 servers", "warn");
        return;
      }
      const id = state.servers.length;
      state.servers.push({
        id,
        name: SERVER_NAMES[id],
        weight: DEFAULT_WEIGHTS[id],
        active: 0,
        capacity: 8,
        handled: 0,
        healthy: true,
        processMs: 750,
      });
      rebuildWeightedSeq();
      ctx.log(`Scaled out: added ${SERVER_NAMES[id]}`, "ok");
      drawStaticAndNodes();
    });

    document.getElementById("lb-rem-srv").addEventListener("click", () => {
      if (state.servers.length <= 2) {
        ctx.log("Minimum 2 servers required", "warn");
        return;
      }
      const removed = state.servers.pop();
      rebuildWeightedSeq();
      ctx.log(`Scaled in: removed ${removed.name}`, "info");
      drawStaticAndNodes();
    });
  }

  function renderGuide() {
    const explanations = {
      "round-robin":
        "<strong>Round Robin</strong> distributes requests sequentially across healthy nodes. Predictable and stateless, assuming homogeneous server capacity.",
      "least-conn":
        "<strong>Least Connections</strong> inspects live in-flight work and routes to the least busy server—crucial when request durations vary widely.",
      "ip-hash":
        "<strong>IP Hash</strong> hashes the client IP to pin each client (notice matching packet colors) to one target server for session affinity.",
      weighted:
        "<strong>Weighted Round Robin</strong> proportions traffic according to machine specs (Server A 3x, Server B 2x, Server C 1x).",
    };

    ctx.guideBody.innerHTML = `
      <div class="guide-callout">${explanations[state.algorithm]}</div>
      <ul class="guide-list">
        <li><strong>Active Failover:</strong> Click any server box to take it offline. Health checks immediately drain traffic to surviving nodes.</li>
        <li><strong>Horizontal Scaling:</strong> Adding nodes increases total concurrency linearly and prevents HTTP <code>503</code> drops under bursts.</li>
        <li><strong>Production equivalents:</strong> Envoy, NGINX, HAProxy, AWS ALB.</li>
      </ul>
    `;
  }

  function renderMetrics() {
    const avgLat = state.completed > 0 ? Math.round(state.latencySum / state.completed) : 0;
    const healthy = state.servers.filter((s) => s.healthy).length;
    ctx.metricsGrid.innerHTML = `
      <div class="metric-box">
        <div class="metric-label">Served</div>
        <div class="metric-value cobalt">${state.completed}</div>
      </div>
      <div class="metric-box">
        <div class="metric-label">Dropped 503</div>
        <div class="metric-value ${state.dropped > 0 ? "vermilion" : "emerald"}">${state.dropped}</div>
      </div>
      <div class="metric-box">
        <div class="metric-label">Avg Latency</div>
        <div class="metric-value ${avgLat > 120 ? "amber" : ""}">${avgLat} ms</div>
      </div>
      <div class="metric-box">
        <div class="metric-label">Pool Health</div>
        <div class="metric-value">${healthy}/${state.servers.length}</div>
      </div>
    `;
  }

  return {
    id: "load-balancer",
    eyebrow: "CHAPTER 01 — TRAFFIC DISTRIBUTION",
    title: "Load Balancing",
    subtitle:
      "Spread incoming requests across a pool of backend servers so no single machine becomes a bottleneck or single point of failure.",
    hint: "Click any server node to simulate failure",
    legend: [
      { color: "#2563eb", label: "Web Client" },
      { color: "#7c3aed", label: "Mobile App" },
      { color: "#059669", label: "API Partner" },
      { color: "#dc2626", label: "Dropped / Offline" },
    ],
    experiments: [
      {
        label: "Kill Server B",
        run: () => {
          const s = state.servers[1];
          if (s && s.healthy) toggleServerHealth(s.id);
          else ctx.log("Server B is already offline — click it to restore", "info");
        },
      },
      {
        label: "Traffic Spike",
        run: () => {
          state.rps = 12;
          renderControls();
          for (let i = 0; i < 16; i++) setTimeout(() => spawnRequest(), i * 40);
          ctx.log("Spike triggered — add servers to avoid 503 drops", "warn");
        },
      },
      {
        label: "Sticky IP Hash",
        run: () => {
          state.algorithm = "ip-hash";
          renderControls();
          renderGuide();
          drawStaticAndNodes();
          ctx.log("IP Hash active — each client color pins to one server", "info");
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
      drawStaticAndNodes();
      renderControls();
      renderGuide();
      renderMetrics();
      ctx.log("Simulation reset", "info");
    },
    tick(dt) {
      state.spawnAcc += dt * state.rps;
      while (state.spawnAcc >= 1) {
        state.spawnAcc -= 1;
        spawnRequest();
      }

      let nodesDirty = false;
      const nextPackets = [];

      for (const p of state.packets) {
        p.t += dt * (p.stage === "dropped" ? 1.8 : 1.7);

        if (p.stage === "to-lb" && p.t >= 1) {
          const srv = chooseServer(p.client);
          if (!srv || srv.active >= srv.capacity) {
            p.stage = "dropped";
            p.t = 0;
            state.dropped++;
            ctx.log(srv ? `503 dropped — ${srv.name} saturated` : "503 dropped — pool empty", "err");
          } else {
            p.stage = "to-server";
            p.t = 0;
            p.targetServerId = srv.id;
          }
          nextPackets.push(p);
        } else if (p.stage === "to-server" && p.t >= 1) {
          const srv = state.servers.find((s) => s.id === p.targetServerId);
          if (srv && srv.healthy && srv.active < srv.capacity) {
            srv.active++;
            srv.handled++;
            nodesDirty = true;
            const loadFactor = 1 + (srv.active / srv.capacity) * 1.4;
            const simulatedLatency = Math.round(28 * loadFactor);
            state.completed++;
            state.latencySum += simulatedLatency;
            setTimeout(() => {
              if (srv.active > 0) srv.active--;
              drawStaticAndNodes();
            }, srv.processMs * loadFactor * 0.65);
          } else {
            state.dropped++;
          }
        } else if (p.stage === "dropped" && p.t >= 1) {
          // done
        } else {
          nextPackets.push(p);
        }
      }

      state.packets = nextPackets;
      if (nodesDirty) drawStaticAndNodes();
      renderPackets();
      renderMetrics();
    },
  };
}
