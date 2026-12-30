import { el, createSvg, drawUmlBox, setMetrics } from "../svgUtils.js";

/* ============================================================
   LLD 01: OOP & UML Class Relationships
   ============================================================ */
export function createOopUmlConcept(ctx) {
  const RELS = {
    composition: {
      name: "Composition (Part-Of)",
      symbol: "Filled Diamond",
      owner: "House",
      child: "Room",
      ownerFields: ["- rooms: List<Room>"],
      childFields: ["- areaSqFt: int"],
      survivesDelete: false,
      summary: "<strong>Strong ownership:</strong> Rooms cannot exist without a House. Deleting the House automatically destroys all its Rooms.",
      code: "class House {\n  private final List<Room> rooms = List.of(new Room());\n  // Room lifecycle is bound to House\n}",
    },
    aggregation: {
      name: "Aggregation (Has-A)",
      symbol: "Hollow Diamond",
      owner: "Department",
      child: "Professor",
      ownerFields: ["- faculty: List<Professor>"],
      childFields: ["- name: String"],
      survivesDelete: true,
      summary: "<strong>Weak ownership:</strong> A Department has Professors, but deleting the Department leaves the Professor objects alive independently.",
      code: "class Department {\n  private List<Professor> faculty; // injected\n  Department(List<Professor> f) { this.faculty = f; }\n}",
    },
    inheritance: {
      name: "Inheritance (Is-A)",
      symbol: "Hollow Triangle",
      owner: "Vehicle",
      child: "ElectricCar",
      ownerFields: ["# speed: int"],
      childFields: ["- batteryKwh: int"],
      survivesDelete: true,
      summary: "<strong>Subtyping:</strong> ElectricCar inherits behavior & fields from Vehicle. Prefer composition over deep inheritance trees.",
      code: "class ElectricCar extends Vehicle {\n  void charge() { ... }\n}",
    },
    association: {
      name: "Association (Uses-A)",
      symbol: "Solid Arrow",
      owner: "Doctor",
      child: "Patient",
      ownerFields: ["- patients: List<Patient>"],
      childFields: ["- recordId: String"],
      survivesDelete: true,
      summary: "<strong>Peer link:</strong> Both classes exist independently and reference each other (1-to-1, 1-to-many, or many-to-many).",
      code: "class Doctor {\n  void treat(Patient p) { ... }\n}",
    },
    dependency: {
      name: "Dependency (Temporary)",
      symbol: "Dashed Arrow",
      owner: "OrderService",
      child: "InvoicePrinter",
      ownerFields: ["- repo: OrderRepo"],
      childFields: ["+ print(Order)"],
      survivesDelete: true,
      summary: "<strong>Loosest coupling:</strong> OrderService uses InvoicePrinter only inside a method parameter or local variable—no stored field.",
      code: "class OrderService {\n  void checkout(Order o, InvoicePrinter p) { p.print(o); }\n}",
    },
  };

  let state = { rel: "composition", ownerAlive: true, childAlive: true };

  function render() {
    const r = RELS[state.rel];
    const svg = createSvg(ctx.stageContainer);

    // Owner box
    if (state.ownerAlive) {
      drawUmlBox(svg, {
        x: 130,
        y: 135,
        w: 230,
        title: r.owner,
        stereotype: "<<class>>",
        fields: r.ownerFields,
        methods: ["+ getStatus()"],
        accent: "#161614",
      });
    } else {
      const g = el("g", { transform: "translate(130, 155)" });
      g.appendChild(el("rect", { width: 230, height: 90, rx: 6, fill: "#fef2f2", stroke: "#fca5a5", "stroke-dasharray": "5 5" }));
      const t = el("text", { x: 115, y: 48, "text-anchor": "middle", fill: "#dc2626", "font-family": "var(--font-mono)", "font-size": 12, "font-weight": 600 });
      t.textContent = `${r.owner} DESTROYED`;
      g.appendChild(t);
      svg.appendChild(g);
    }

    // Child box
    if (state.childAlive) {
      drawUmlBox(svg, {
        x: 590,
        y: 135,
        w: 230,
        title: r.child,
        stereotype: "<<class>>",
        fields: r.childFields,
        methods: ["+ info()"],
        accent: state.ownerAlive ? "#2563eb" : "#059669",
      });
    } else {
      const g = el("g", { transform: "translate(590, 155)" });
      g.appendChild(el("rect", { width: 230, height: 90, rx: 6, fill: "#fef2f2", stroke: "#fca5a5", "stroke-dasharray": "5 5" }));
      const t = el("text", { x: 115, y: 42, "text-anchor": "middle", fill: "#dc2626", "font-family": "var(--font-mono)", "font-size": 12, "font-weight": 600 });
      t.textContent = `${r.child} CASCADE-DELETED`;
      g.appendChild(t);
      const t2 = el("text", { x: 115, y: 62, "text-anchor": "middle", fill: "#991b1b", "font-family": "var(--font-mono)", "font-size": 10.5 });
      t2.textContent = "(Composition lifecycle bound)";
      g.appendChild(t2);
      svg.appendChild(g);
    }

    // Relationship connector
    if (state.ownerAlive && state.childAlive) {
      const y = 195;
      const lineAttrs = {
        x1: 365,
        y1: y,
        x2: 585,
        y2: y,
        stroke: "#161614",
        "stroke-width": 2,
      };
      if (state.rel === "dependency") lineAttrs["stroke-dasharray"] = "6 5";
      if (state.rel === "association" || state.rel === "dependency") lineAttrs["marker-end"] = "url(#arrow-ink)";
      if (state.rel === "inheritance") lineAttrs["marker-start"] = "url(#arrow-hollow)";
      svg.appendChild(el("line", lineAttrs));

      if (state.rel === "composition" || state.rel === "aggregation") {
        svg.appendChild(
          el("polygon", {
            points: `362,${y} 376,${y - 8} 390,${y} 376,${y + 8}`,
            fill: state.rel === "composition" ? "#161614" : "#ffffff",
            stroke: "#161614",
            "stroke-width": 1.8,
          })
        );
      }

      const lbl = el("text", { x: 475, y: y - 14, "text-anchor": "middle", fill: "#2563eb", "font-family": "var(--font-mono)", "font-size": 11.5, "font-weight": 600 });
      lbl.textContent = r.name;
      svg.appendChild(lbl);

      const sym = el("text", { x: 475, y: y + 22, "text-anchor": "middle", class: "svg-muted", "font-size": 10.5 });
      sym.textContent = `UML: ${r.symbol}`;
      svg.appendChild(sym);
    }

    setMetrics(ctx, [
      { label: "Relationship", value: state.rel.toUpperCase(), tone: "cobalt" },
      { label: "Coupling", value: state.rel === "dependency" ? "Loose" : state.rel === "composition" || state.rel === "inheritance" ? "Tight" : "Medium" },
      { label: r.owner, value: state.ownerAlive ? "ALIVE" : "DELETED", tone: state.ownerAlive ? "emerald" : "vermilion" },
      { label: r.child, value: state.childAlive ? "ALIVE" : "DESTROYED", tone: state.childAlive ? "emerald" : "vermilion" },
    ]);

    ctx.guideBody.innerHTML = `
      <div class="guide-callout">${r.summary}</div>
      <pre class="code-snippet">${r.code}</pre>
      <ul class="guide-list">
        <li><strong>Interview rule of thumb:</strong> Favor <strong>Composition</strong> over Inheritance to avoid fragile base-class hierarchies.</li>
      </ul>
    `;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group">
        <div class="control-row"><span class="control-label">UML Relationship Type</span></div>
        <div class="segmented-control" id="uml-rel-seg">
          ${Object.keys(RELS)
            .map((k) => `<button class="seg-btn ${state.rel === k ? "active" : ""}" data-r="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`)
            .join("")}
        </div>
      </div>
      <div class="btn-row">
        <button class="action-btn danger" id="uml-del-owner">Destroy ${RELS[state.rel].owner}</button>
        <button class="action-btn primary" id="uml-restore">Restore Objects</button>
      </div>
    `;

    ctx.controlsBody.querySelectorAll("#uml-rel-seg .seg-btn").forEach((b) => {
      b.addEventListener("click", () => {
        state = { rel: b.dataset.r, ownerAlive: true, childAlive: true };
        ctx.log(`Inspecting ${RELS[state.rel].name}`, "info");
        renderControls();
        render();
      });
    });

    document.getElementById("uml-del-owner").addEventListener("click", () => {
      const r = RELS[state.rel];
      state.ownerAlive = false;
      state.childAlive = r.survivesDelete;
      ctx.log(
        r.survivesDelete ? `${r.owner} deleted — ${r.child} survives independently` : `${r.owner} deleted — ${r.child} cascade-destroyed!`,
        r.survivesDelete ? "ok" : "err"
      );
      render();
    });

    document.getElementById("uml-restore").addEventListener("click", () => {
      state.ownerAlive = true;
      state.childAlive = true;
      ctx.log("Objects restored", "info");
      render();
    });
  }

  return {
    id: "lld-oop-uml",
    eyebrow: "LLD 01 — OBJECT-ORIENTED FOUNDATIONS",
    title: "OOP & UML Relationships",
    subtitle: "Understand how classes collaborate, own each other's lifecycles, and map directly to UML notation in LLD interviews.",
    hint: "Destroy the parent object to see lifecycle ownership differences",
    legend: [
      { color: "#161614", label: "Owner / Base Class" },
      { color: "#2563eb", label: "Related Class" },
      { color: "#dc2626", label: "Destroyed" },
    ],
    experiments: [
      {
        label: "Test Composition Delete",
        run: () => {
          state = { rel: "composition", ownerAlive: false, childAlive: false };
          renderControls();
          render();
          ctx.log("House deleted -> Room destroyed too", "err");
        },
      },
      {
        label: "Test Aggregation Delete",
        run: () => {
          state = { rel: "aggregation", ownerAlive: false, childAlive: true };
          renderControls();
          render();
          ctx.log("Department deleted -> Professor still lives", "ok");
        },
      },
    ],
    mount() {
      state = { rel: "composition", ownerAlive: true, childAlive: true };
      renderControls();
      render();
    },
    reset() {
      this.mount();
    },
    tick() {},
  };
}

/* ============================================================
   LLD 02: SOLID Principles Interactive Refactor
   ============================================================ */
export function createSolidConcept(ctx) {
  const PRINCIPLES = {
    S: {
      name: "Single Responsibility (SRP)",
      badTitle: "InvoiceManager (God Class)",
      badMethods: ["+ calcTotal()", "+ saveToPostgres()", "+ sendEmailPDF()"],
      good: [
        { title: "InvoiceCalculator", methods: ["+ calcTotal()"] },
        { title: "InvoiceRepository", methods: ["+ save(inv)"] },
        { title: "EmailNotifier", methods: ["+ sendPDF(inv)"] },
      ],
      why: "A class should have only <strong>one reason to change</strong>. Splitting calculation, persistence, and email prevents DB schema edits from breaking billing math.",
      code: "// Clean: each class has 1 axis of change\nInvoiceCalculator -> InvoiceRepository -> EmailNotifier",
    },
    O: {
      name: "Open / Closed (OCP)",
      badTitle: "DiscountService",
      badMethods: ["if (type == VIP) ...", "else if (type == FESTIVAL) ...", "// edit class for every promo!"],
      good: [
        { title: "DiscountStrategy", stereotype: "<<interface>>", methods: ["+ apply(price)"] },
        { title: "VipDiscount", methods: ["+ apply(price)"] },
        { title: "FestivalDiscount", methods: ["+ apply(price)"] },
      ],
      why: "<strong>Open for extension, closed for modification.</strong> Add new discount rules by creating a new class instead of editing risky `if/else` chains.",
      code: "interface DiscountStrategy { double apply(double price); }",
    },
    L: {
      name: "Liskov Substitution (LSP)",
      badTitle: "Ostrich extends Bird",
      badMethods: ["Bird.fly()", "Ostrich.fly() -> throws Error!"],
      good: [
        { title: "Bird", methods: ["+ eat()"] },
        { title: "FlyingBird", methods: ["+ fly()"] },
        { title: "Ostrich", methods: ["+ run()"] },
      ],
      why: "Subtypes must be <strong>drop-in replaceable</strong> for their base type without throwing unexpected exceptions or breaking caller assumptions.",
      code: "// Separate FlyingBird so Ostrich never breaks fly() contracts",
    },
    I: {
      name: "Interface Segregation (ISP)",
      badTitle: "FatMachine <<interface>>",
      badMethods: ["+ print()", "+ scan()", "+ fax() // SimplePrinter forced!"],
      good: [
        { title: "Printer", stereotype: "<<interface>>", methods: ["+ print()"] },
        { title: "Scanner", stereotype: "<<interface>>", methods: ["+ scan()"] },
        { title: "SimplePrinter", methods: ["impl Printer only"] },
      ],
      why: "Clients should not be forced to implement methods they do not use. Split fat interfaces into small, role-focused contracts.",
      code: "class SimplePrinter implements Printer { void print() {} }",
    },
    D: {
      name: "Dependency Inversion (DIP)",
      badTitle: "Checkout -> StripeSDK",
      badMethods: ["new StripeSDK() // hardcoded!", "Cannot swap or unit-test"],
      good: [
        { title: "CheckoutService", methods: ["- gw: PaymentGateway"] },
        { title: "PaymentGateway", stereotype: "<<interface>>", methods: ["+ charge(amt)"] },
        { title: "Stripe / Razorpay", methods: ["+ charge(amt)"] },
      ],
      why: "High-level modules should depend on <strong>abstractions (interfaces)</strong>, not concrete SDKs. Enables painless mocking and provider swaps.",
      code: "CheckoutService(PaymentGateway gw) { this.gw = gw; }",
    },
  };

  let state = { key: "S", refactored: true };

  function render() {
    const p = PRINCIPLES[state.key];
    const svg = createSvg(ctx.stageContainer);

    // Status banner inside canvas
    const banner = el("text", {
      x: 480,
      y: 42,
      "text-anchor": "middle",
      fill: state.refactored ? "#059669" : "#dc2626",
      "font-family": "var(--font-mono)",
      "font-size": 12.5,
      "font-weight": 600,
    });
    banner.textContent = state.refactored
      ? `CLEAN DESIGN — ${p.name.toUpperCase()} APPLIED`
      : `ANTI-PATTERN — ${p.name.toUpperCase()} VIOLATED`;
    svg.appendChild(banner);

    if (!state.refactored) {
      drawUmlBox(svg, {
        x: 310,
        y: 120,
        w: 340,
        title: p.badTitle,
        stereotype: "<<tightly coupled>>",
        methods: p.badMethods,
        accent: "#dc2626",
        bg: "#fef2f2",
      });
    } else {
      const xs = [70, 370, 670];
      p.good.forEach((box, idx) => {
        drawUmlBox(svg, {
          x: xs[idx],
          y: 145,
          w: 220,
          title: box.title,
          stereotype: box.stereotype || "<<class>>",
          methods: box.methods,
          accent: idx === 0 ? "#161614" : "#059669",
        });
      });
      // Connecting arrows
      svg.appendChild(el("line", { x1: 295, y1: 195, x2: 365, y2: 195, stroke: "#161614", "stroke-width": 1.8, "marker-end": "url(#arrow-ink)" }));
      svg.appendChild(el("line", { x1: 595, y1: 195, x2: 665, y2: 195, stroke: "#059669", "stroke-width": 1.8, "marker-end": "url(#arrow-emerald)" }));
    }

    setMetrics(ctx, [
      { label: "Principle", value: state.key, tone: "cobalt" },
      { label: "State", value: state.refactored ? "CLEAN" : "COUPLED", tone: state.refactored ? "emerald" : "vermilion" },
      { label: "Testability", value: state.refactored ? "HIGH" : "LOW", tone: state.refactored ? "emerald" : "amber" },
      { label: "Blast Radius", value: state.refactored ? "ISOLATED" : "WIDE" },
    ]);

    ctx.guideBody.innerHTML = `
      <div class="guide-callout">${p.why}</div>
      <pre class="code-snippet">${p.code}</pre>
    `;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group">
        <div class="control-row"><span class="control-label">Select SOLID Principle</span></div>
        <div class="segmented-control" id="solid-seg">
          ${["S", "O", "L", "I", "D"]
            .map((k) => `<button class="seg-btn ${state.key === k ? "active" : ""}" data-k="${k}">${k}</button>`)
            .join("")}
        </div>
      </div>
      <div class="btn-row">
        <button class="action-btn danger" id="solid-bad">Show Violation</button>
        <button class="action-btn primary" id="solid-good">Apply Refactor</button>
      </div>
    `;
    ctx.controlsBody.querySelectorAll("#solid-seg .seg-btn").forEach((b) => {
      b.addEventListener("click", () => {
        state.key = b.dataset.k;
        ctx.log(`Viewing ${PRINCIPLES[state.key].name}`, "info");
        renderControls();
        render();
      });
    });
    document.getElementById("solid-bad").addEventListener("click", () => {
      state.refactored = false;
      ctx.log(`Showing ${state.key} anti-pattern`, "err");
      render();
    });
    document.getElementById("solid-good").addEventListener("click", () => {
      state.refactored = true;
      ctx.log(`Applied ${PRINCIPLES[state.key].name}`, "ok");
      render();
    });
  }

  return {
    id: "lld-solid",
    eyebrow: "LLD 02 — CLEAN ARCHITECTURE PRINCIPLES",
    title: "SOLID Principles",
    subtitle: "The five core design rules that keep object-oriented codebases modular, extensible, and easy to unit-test.",
    hint: "Toggle Violation vs Refactor across S, O, L, I, and D",
    legend: [
      { color: "#dc2626", label: "Tight Coupling / Violation" },
      { color: "#059669", label: "Decoupled / Refactored" },
    ],
    experiments: [
      { label: "See SRP God Class", run: () => { state = { key: "S", refactored: false }; renderControls(); render(); } },
      { label: "Apply DIP Interface", run: () => { state = { key: "D", refactored: true }; renderControls(); render(); } },
    ],
    mount() {
      state = { key: "S", refactored: true };
      renderControls();
      render();
    },
    reset() { this.mount(); },
    tick() {},
  };
}
