export const SVG_NS = "http://www.w3.org/2000/svg";

export function el(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function createSvg(container, viewBox = "0 0 960 440") {
  container.innerHTML = "";
  const svg = el("svg", { class: "stage-svg", viewBox, preserveAspectRatio: "xMidYMid meet" });
  const defs = el("defs");
  defs.innerHTML = `
    <marker id="arrow-ink" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#161614"/>
    </marker>
    <marker id="arrow-muted" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#8a867c"/>
    </marker>
    <marker id="arrow-cobalt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#2563eb"/>
    </marker>
    <marker id="arrow-emerald" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#059669"/>
    </marker>
    <marker id="arrow-vermilion" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#dc2626"/>
    </marker>
    <marker id="arrow-hollow" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="9" markerHeight="9" orient="auto">
      <path d="M 1 1 L 11 6 L 1 11 z" fill="#ffffff" stroke="#161614" stroke-width="1.5"/>
    </marker>
  `;
  svg.appendChild(defs);
  container.appendChild(svg);
  return svg;
}

export function drawUmlBox(parent, { x, y, w = 210, title, stereotype = "", fields = [], methods = [], accent = "#161614", dark = false, bg = "#ffffff", clickable = false }) {
  const headerH = stereotype ? 42 : 30;
  const fieldH = fields.length ? fields.length * 16 + 10 : 0;
  const methodH = methods.length ? methods.length * 16 + 10 : 0;
  const h = headerH + fieldH + methodH + (fields.length === 0 && methods.length === 0 ? 12 : 0);

  const g = el("g", { class: clickable ? "node-card clickable" : "node-card", transform: `translate(${x}, ${y})` });
  g.appendChild(el("rect", { x: 3, y: 3, width: w, height: h, rx: 6, fill: "#ebe7dd" }));
  g.appendChild(el("rect", { class: "node-box", width: w, height: h, rx: 6, fill: dark ? "#161614" : bg, stroke: accent, "stroke-width": 1.5 }));

  // Header strip
  if (!dark) {
    g.appendChild(el("rect", { x: 0, y: 0, width: w, height: headerH, rx: 5, fill: "#f6f4ef" }));
    g.appendChild(el("line", { x1: 0, y1: headerH, x2: w, y2: headerH, stroke: "#dedad0", "stroke-width": 1 }));
  }

  let cy = 15;
  if (stereotype) {
    const st = el("text", { x: w / 2, y: cy, "text-anchor": "middle", fill: dark ? "#9ca3af" : "#8a867c", "font-family": "var(--font-mono)", "font-size": 9.5 });
    st.textContent = stereotype;
    g.appendChild(st);
    cy += 16;
  } else {
    cy = 20;
  }

  const tt = el("text", { x: w / 2, y: cy, "text-anchor": "middle", fill: dark ? "#ffffff" : "#161614", "font-family": "var(--font-display)", "font-weight": 700, "font-size": 13 });
  tt.textContent = title;
  g.appendChild(tt);

  let yOff = headerH + 15;
  fields.forEach((f) => {
    const t = el("text", { x: 11, y: yOff, fill: dark ? "#d1d5db" : "#57544c", "font-family": "var(--font-mono)", "font-size": 10.5 });
    t.textContent = f;
    g.appendChild(t);
    yOff += 16;
  });

  if (fields.length && methods.length) {
    g.appendChild(el("line", { x1: 0, y1: yOff - 7, x2: w, y2: yOff - 7, stroke: dark ? "#2e2e2b" : "#efece4", "stroke-width": 1 }));
    yOff += 5;
  }

  methods.forEach((m) => {
    const t = el("text", { x: 11, y: yOff, fill: dark ? "#93c5fd" : "#161614", "font-family": "var(--font-mono)", "font-size": 10.5 });
    t.textContent = m;
    g.appendChild(t);
    yOff += 16;
  });

  parent.appendChild(g);
  return { g, h };
}

export function drawBox(parent, { x, y, w, h, title, sub = "", accent = "#c4bfb2", fill = "#ffffff", dark = false, clickable = false }) {
  const g = el("g", { class: clickable ? "node-card clickable" : "node-card", transform: `translate(${x}, ${y})` });
  g.appendChild(el("rect", { x: 3, y: 3, width: w, height: h, rx: 6, fill: "#ebe7dd" }));
  g.appendChild(el("rect", { class: "node-box", width: w, height: h, rx: 6, fill: dark ? "#161614" : fill, stroke: dark ? "#161614" : accent, "stroke-width": 1.5 }));
  const t = el("text", { x: w / 2, y: sub ? h / 2 - 4 : h / 2 + 5, "text-anchor": "middle", fill: dark ? "#ffffff" : "#161614", "font-family": "var(--font-display)", "font-weight": 700, "font-size": 13 });
  t.textContent = title;
  g.appendChild(t);
  if (sub) {
    const s = el("text", { x: w / 2, y: h / 2 + 15, "text-anchor": "middle", fill: dark ? "#9ca3af" : "#57544c", "font-family": "var(--font-mono)", "font-size": 10.5 });
    s.textContent = sub;
    g.appendChild(s);
  }
  parent.appendChild(g);
  return g;
}

export function setMetrics(ctx, items) {
  ctx.metricsGrid.innerHTML = items
    .map(
      (m) => `
      <div class="metric-box">
        <div class="metric-label">${m.label}</div>
        <div class="metric-value ${m.tone || ""}">${m.value}</div>
      </div>`
    )
    .join("");
}
