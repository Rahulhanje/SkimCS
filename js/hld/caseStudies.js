import { el, createSvg, drawBox, lerp, setMetrics } from "../svgUtils.js";

/**
 * Reusable Animated Architecture Blueprint Engine for HLD Case Studies.
 * Renders crisp architectural nodes, directed links, and live animated request packets
 * across selectable Read/Write/Edge flows.
 */
function createBlueprintStudy(ctx, spec) {
  let state = { flowKey: spec.flows[0].key, packets: [], ops: 0, spawnAcc: 0, auto: true };
  let svg, linksLayer, packetsLayer, nodesLayer;
  let pid = 0;

  function activeFlow() {
    return spec.flows.find((f) => f.key === state.flowKey) || spec.flows[0];
  }

  function firePacket() {
    const flow = activeFlow();
    state.packets.push({ id: ++pid, path: flow.path, color: flow.color, seg: 0, t: 0, label: flow.packetLabel });
    state.ops++;
  }

  function renderSkeleton() {
    svg = createSvg(ctx.stageContainer);
    linksLayer = el("g");
    packetsLayer = el("g");
    nodesLayer = el("g");
    svg.appendChild(linksLayer);
    svg.appendChild(packetsLayer);
    svg.appendChild(nodesLayer);
    drawBlueprint();
  }

  function drawBlueprint() {
    linksLayer.innerHTML = "";
    nodesLayer.innerHTML = "";
    const flow = activeFlow();
    const activeNodes = new Set(flow.path);

    // Draw all edges
    spec.edges.forEach(([aId, bId]) => {
      const a = spec.nodes[aId];
      const b = spec.nodes[bId];
      const isHot = flow.path.some((n, idx) => n === aId && flow.path[idx + 1] === bId);
      linksLayer.appendChild(
        el("line", {
          x1: a.x,
          y1: a.y,
          x2: b.x,
          y2: b.y,
          stroke: isHot ? flow.color : "#d4cfc3",
          "stroke-width": isHot ? 2.4 : 1.4,
          "stroke-dasharray": isHot ? "none" : "4 4",
        })
      );
    });

    // Draw all nodes
    Object.entries(spec.nodes).forEach(([id, n]) => {
      const isHot = activeNodes.has(id);
      drawBox(nodesLayer, {
        x: n.x - 82,
        y: n.y - 34,
        w: 164,
        h: 68,
        title: n.title,
        sub: n.sub,
        dark: Boolean(n.dark),
        accent: isHot ? flow.color : "#c4bfb2",
        fill: isHot && !n.dark ? "#ffffff" : "#faf9f5",
      });
    });

    setMetrics(ctx, [
      { label: "Active Flow", value: flow.short, tone: "cobalt" },
      { label: "Est. Latency", value: flow.latency, tone: "emerald" },
      { label: "Scale Target", value: spec.scale },
      { label: "Traced Ops", value: state.ops },
    ]);

    ctx.guideBody.innerHTML = `
      <div class="guide-callout">${flow.callout}</div>
      <ul class="guide-list">${spec.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>
    `;
  }

  function renderPackets() {
    packetsLayer.innerHTML = "";
    state.packets.forEach((p) => {
      const a = spec.nodes[p.path[p.seg]];
      const b = spec.nodes[p.path[p.seg + 1]];
      if (!a || !b) return;
      const x = lerp(a.x, b.x, p.t);
      const y = lerp(a.y, b.y, p.t);
      packetsLayer.appendChild(el("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: 6, fill: p.color, stroke: "#ffffff", "stroke-width": 1.6 }));
    });
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group">
        <div class="control-row"><span class="control-label">Architecture Path</span></div>
        <div class="segmented-control" id="cs-flow">
          ${spec.flows.map((f) => `<button class="seg-btn ${state.flowKey === f.key ? "active" : ""}" data-f="${f.key}">${f.label}</button>`).join("")}
        </div>
      </div>
      <div class="btn-row">
        <button class="action-btn primary" id="cs-fire">Trace Single Request</button>
        <button class="action-btn" id="cs-auto">Auto Flow: ${state.auto ? "ON" : "OFF"}</button>
      </div>
    `;
    ctx.controlsBody.querySelectorAll("#cs-flow .seg-btn").forEach((b) =>
      b.addEventListener("click", () => {
        state.flowKey = b.dataset.f;
        state.packets = [];
        firePacket();
        ctx.log(`Tracing: ${activeFlow().label}`, "info");
        renderControls();
        drawBlueprint();
      })
    );
    document.getElementById("cs-fire").addEventListener("click", () => { firePacket(); drawBlueprint(); });
    document.getElementById("cs-auto").addEventListener("click", () => { state.auto = !state.auto; renderControls(); });
  }

  return {
    id: spec.id,
    eyebrow: spec.eyebrow,
    title: spec.title,
    subtitle: spec.subtitle,
    hint: "Switch between architecture paths to trace packets hop-by-hop",
    legend: spec.flows.map((f) => ({ color: f.color, label: f.label })),
    experiments: spec.flows.map((f) => ({
      label: `Trace ${f.short}`,
      run: () => {
        state.flowKey = f.key;
        state.packets = [];
        firePacket();
        renderControls();
        drawBlueprint();
      },
    })),
    mount() {
      state = { flowKey: spec.flows[0].key, packets: [], ops: 0, spawnAcc: 0, auto: true };
      renderSkeleton();
      renderControls();
      firePacket();
    },
    reset() { this.mount(); },
    tick(dt) {
      if (state.auto) {
        state.spawnAcc += dt * 0.9;
        if (state.spawnAcc >= 1) { state.spawnAcc = 0; firePacket(); drawBlueprint(); }
      }
      const next = [];
      for (const p of state.packets) {
        p.t += dt * 1.45;
        if (p.t >= 1) {
          p.t = 0;
          p.seg++;
          if (p.seg < p.path.length - 1) next.push(p);
        } else {
          next.push(p);
        }
      }
      state.packets = next;
      renderPackets();
    },
  };
}

/* ============================================================
   HLD 11: URL Shortener (TinyURL)
   ============================================================ */
export const createUrlShortenerConcept = (ctx) =>
  createBlueprintStudy(ctx, {
    id: "hld-url-shortener",
    eyebrow: "HLD 11 — CASE STUDY I",
    title: "URL Shortener (TinyURL)",
    subtitle: "Handle 100:1 read-heavy traffic with pre-generated Base62 keys, Redis read-through caching, and 301/302 redirects.",
    scale: "100M DAU / 10k RPS",
    nodes: {
      client: { x: 110, y: 220, title: "Client", sub: "GET /x9K2a" },
      gw: { x: 320, y: 220, title: "API Gateway", sub: "Rate Limit + LB", dark: true },
      kgs: { x: 560, y: 95, title: "Key Gen (KGS)", sub: "Base62 / Snowflake" },
      redis: { x: 560, y: 220, title: "Redis Cache", sub: "80% Hot URLs" },
      db: { x: 810, y: 220, title: "NoSQL (DynamoDB)", sub: "short -> longURL" },
    },
    edges: [["client", "gw"], ["gw", "kgs"], ["kgs", "db"], ["gw", "redis"], ["redis", "db"]],
    flows: [
      { key: "read", label: "Read Path (Cache Hit)", short: "302 Redirect", latency: "8 ms", color: "#059669", path: ["client", "gw", "redis", "gw", "client"], callout: "<strong>Read Path (100x Writes):</strong> Redis serves hot short URLs in &lt;10ms with HTTP <code>302 Found</code> (tracks analytics) or <code>301 Moved</code> (browser-cached)." },
      { key: "write", label: "Write Path (Shorten)", short: "Base62 Write", latency: "45 ms", color: "#2563eb", path: ["client", "gw", "kgs", "db"], callout: "<strong>Write Path:</strong> KGS hands out collision-free 7-char Base62 IDs (<code>62^7 ≈ 3.5 Trillion</code> URLs) and persists to sharded NoSQL." },
    ],
    bullets: [
      "<strong>301 vs 302:</strong> Use 301 to offload servers to browser cache; use 302 when click analytics matter.",
      "<strong>Key Generation:</strong> Pre-allocate ranges via ZooKeeper/Snowflake to avoid DB auto-increment bottlenecks.",
    ],
  });

/* ============================================================
   HLD 12: WhatsApp / Chat System
   ============================================================ */
export const createWhatsappConcept = (ctx) =>
  createBlueprintStudy(ctx, {
    id: "hld-whatsapp",
    eyebrow: "HLD 12 — CASE STUDY II",
    title: "Chat System (WhatsApp)",
    subtitle: "Deliver low-latency 1:1 and group messages via stateful WebSocket gateways, presence tracking, and offline push queues.",
    scale: "50M Concurrent WS",
    nodes: {
      alice: { x: 105, y: 220, title: "Alice (Sender)", sub: "WebSocket Conn" },
      ws1: { x: 330, y: 220, title: "Chat Gateway", sub: "Stateful WS", dark: true },
      kafka: { x: 565, y: 110, title: "Message Bus", sub: "Kafka + Cassandra" },
      push: { x: 565, y: 330, title: "Push Service", sub: "APNs / FCM" },
      bob: { x: 825, y: 220, title: "Bob (Receiver)", sub: "Online / Offline" },
    },
    edges: [["alice", "ws1"], ["ws1", "kafka"], ["kafka", "bob"], ["ws1", "push"], ["push", "bob"]],
    flows: [
      { key: "online", label: "Online Delivery (WS)", short: "Live WS", latency: "35 ms", color: "#059669", path: ["alice", "ws1", "kafka", "bob"], callout: "<strong>Online Path:</strong> Chat Gateway persists message to Cassandra (ordered by Snowflake ID) and routes directly to Bob's active WebSocket server." },
      { key: "offline", label: "Offline Push (APNs/FCM)", short: "Offline Push", latency: "220 ms", color: "#d97706", path: ["alice", "ws1", "push", "bob"], callout: "<strong>Offline Path:</strong> Presence service sees Bob has no active heartbeat, stores message in inbox table, and fires APNs/FCM push notification." },
    ],
    bullets: [
      "<strong>Storage:</strong> Cassandra / HBase partitioned by <code>(channel_id, message_id)</code> for fast sequential chat history scans.",
      "<strong>Presence Heartbeats:</strong> Clients ping every 5s; missing 3 heartbeats flips status to Offline.",
    ],
  });

/* ============================================================
   HLD 13: Twitter / News Feed (Hybrid Fan-Out)
   ============================================================ */
export const createTwitterConcept = (ctx) =>
  createBlueprintStudy(ctx, {
    id: "hld-twitter",
    eyebrow: "HLD 13 — CASE STUDY III",
    title: "News Feed (Twitter / X)",
    subtitle: "Balance write amplification against read latency using Hybrid Fan-Out (Push for normal users, Pull for celebrities).",
    scale: "300M DAU / Hybrid",
    nodes: {
      author: { x: 105, y: 220, title: "Author Posts", sub: "Normal / Celeb" },
      svc: { x: 325, y: 220, title: "Tweet Service", sub: "Fan-Out Router", dark: true },
      fanout: { x: 570, y: 105, title: "Fan-Out Workers", sub: "Push -> Redis Lists" },
      celeb: { x: 570, y: 335, title: "Celebrity DB", sub: "Pull on Read" },
      reader: { x: 825, y: 220, title: "Follower Feed", sub: "Merged Timeline" },
    },
    edges: [["author", "svc"], ["svc", "fanout"], ["fanout", "reader"], ["svc", "celeb"], ["celeb", "reader"]],
    flows: [
      { key: "push", label: "Normal User (Fan-Out Write)", short: "Push Fan-Out", latency: "12 ms Read", color: "#059669", path: ["author", "svc", "fanout", "reader"], callout: "<strong>Fan-Out on Write (Push):</strong> Pre-computes home timelines into followers' Redis lists. Reads are instant O(1) fetches!" },
      { key: "pull", label: "Celebrity 10M+ (Fan-Out Read)", short: "Pull Merge", latency: "65 ms Read", color: "#dc2626", path: ["author", "svc", "celeb", "reader"], callout: "<strong>Celebrity Hybrid (Pull):</strong> Pushing 1 tweet to 50M Redis lists causes a hotkey storm. Instead, celebrity tweets are merged at read time!" },
    ],
    bullets: [
      "<strong>Hybrid Sweet Spot:</strong> Push for accounts with &lt;10k followers; Pull &amp; merge on read for mega-celebrities.",
    ],
  });

/* ============================================================
   HLD 14: Uber / Geo-Spatial Dispatch
   ============================================================ */
export const createUberConcept = (ctx) =>
  createBlueprintStudy(ctx, {
    id: "hld-uber",
    eyebrow: "HLD 14 — CASE STUDY IV",
    title: "Ride Dispatch (Uber)",
    subtitle: "Ingest millions of driver GPS pings per second and match nearby riders in milliseconds using Geohash / QuadTree indexes.",
    scale: "1M GPS Pings/sec",
    nodes: {
      driver: { x: 105, y: 120, title: "Drivers GPS", sub: "Ping every 4s" },
      rider: { x: 105, y: 320, title: "Rider Request", sub: "lat/lng pickup" },
      loc: { x: 375, y: 120, title: "Location Service", sub: "Redis Geo / H3", dark: true },
      match: { x: 520, y: 320, title: "Dispatch Engine", sub: "ETA + Lock Driver", dark: true },
      eta: { x: 815, y: 220, title: "Routing / ETA", sub: "Graph Shortest Path" },
    },
    edges: [["driver", "loc"], ["rider", "match"], ["loc", "match"], ["match", "eta"]],
    flows: [
      { key: "match", label: "Rider Match + ETA", short: "Geo Dispatch", latency: "85 ms", color: "#2563eb", path: ["rider", "match", "loc", "match", "eta"], callout: "<strong>Spatial Indexing:</strong> Queries neighboring Uber H3 hexagonal cells in Redis Geo to find available drivers within 3km, ranks by road ETA, and locks the winner." },
      { key: "ping", label: "Driver GPS Ingestion", short: "GPS Stream", latency: "5 ms", color: "#059669", path: ["driver", "loc"], callout: "<strong>High-Write GPS Stream:</strong> Drivers stream coordinates every 4s into in-memory spatial shards (no slow disk writes for ephemeral locations)." },
    ],
    bullets: [
      "<strong>Geohash vs H3:</strong> Uber uses H3 hexagonal grids because every neighbor hexagon is equidistant from the center cell.",
    ],
  });

/* ============================================================
   HLD 15: Netflix / Video Streaming
   ============================================================ */
export const createNetflixConcept = (ctx) =>
  createBlueprintStudy(ctx, {
    id: "hld-netflix",
    eyebrow: "HLD 15 — CASE STUDY V",
    title: "Video Streaming (Netflix)",
    subtitle: "Separate the heavy Upload/Transcoding DAG from ultra-fast Adaptive Bitrate (HLS/DASH) delivery via ISP-embedded CDN nodes.",
    scale: "200M+ Subscribers",
    nodes: {
      studio: { x: 105, y: 120, title: "Studio Upload", sub: "Raw 4K Master" },
      dag: { x: 380, y: 120, title: "Transcoding DAG", sub: "Split -> 1080/720/480p", dark: true },
      s3: { x: 655, y: 120, title: "Object Store (S3)", sub: "HLS Chunks" },
      cdn: { x: 655, y: 325, title: "Open Connect CDN", sub: "ISP Edge Cache", dark: true },
      viewer: { x: 165, y: 325, title: "Smart TV / App", sub: "Adaptive Bitrate" },
    },
    edges: [["studio", "dag"], ["dag", "s3"], ["s3", "cdn"], ["cdn", "viewer"]],
    flows: [
      { key: "stream", label: "Playback (ABR via CDN)", short: "CDN Stream", latency: "15 ms chunk", color: "#059669", path: ["cdn", "viewer"], callout: "<strong>Playback Path:</strong> Pre-positioned video chunks stream directly from ISP-embedded Open Connect appliances. Player adapts bitrate (4K <-> 720p) per chunk." },
      { key: "upload", label: "Ingest & Transcode DAG", short: "Encode DAG", latency: "Async Batch", color: "#2563eb", path: ["studio", "dag", "s3", "cdn"], callout: "<strong>Control / Upload Path:</strong> Raw master is split into 4-second scenes, encoded in parallel across codecs (AV1/H.265) and resolutions, then pushed to CDN overnight." },
    ],
    bullets: [
      "<strong>Control Plane vs Data Plane:</strong> AWS handles login/recommendations/billing; Open Connect CDN handles 100% of heavy video bytes.",
    ],
  });
