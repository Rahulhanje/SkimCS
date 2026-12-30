// LLD Modules (20 chapters)
import { createOopUmlConcept, createSolidConcept } from "./lld/foundations.js";
import {
  createSingletonFactoryConcept,
  createBuilderPrototypeConcept,
  createStructural1Concept,
  createStructural2Concept,
  createBehavioral1Concept,
  createBehavioral2Concept,
} from "./lld/patterns.js";
import {
  createParkingLotConcept,
  createElevatorConcept,
  createVendingMachineConcept,
  createLruCacheLldConcept,
  createBookMyShowConcept,
  createSplitwiseConcept,
} from "./lld/machineCoding.js";
import {
  createConcurrencyLldConcept,
  createLoggerLldConcept,
  createBoardGameLldConcept,
  createRateLimiterLldConcept,
  createPubSubLldConcept,
  createAtmLldConcept,
} from "./lld/extraLld.js";

// HLD Modules (21 chapters)
import { createLoadBalancerConcept } from "./concepts/loadBalancer.js";
import { createCachingConcept } from "./concepts/caching.js";
import { createRateLimiterConcept } from "./concepts/rateLimiter.js";
import {
  createConsistentHashingConcept,
  createShardingReplicationConcept,
  createKafkaQueueConcept,
  createCdnDnsConcept,
} from "./hld/coreBlocks.js";
import { createCapTheoremConcept, createRaftConcept, createSaga2pcConcept } from "./hld/distributed.js";
import {
  createUrlShortenerConcept,
  createWhatsappConcept,
  createTwitterConcept,
  createUberConcept,
  createNetflixConcept,
} from "./hld/caseStudies.js";
import {
  createStorageEngineConcept,
  createApiProtocolsConcept,
  createSnowflakeBloomConcept,
  createTypeaheadConcept,
  createWebCrawlerConcept,
  createPaymentSystemConcept,
} from "./hld/extraHld.js";

// Study, DSA & CS Core Modules
import { STUDY_CONTENT, renderReadMode } from "./studyContent.js";
import { DSA_PATTERNS, createDsaPatternConcept, renderDsaReadMode } from "./dsa/dsaPatterns.js";
import { createGodModeDsaConcept, renderGodModeReadMode } from "./dsa/godMode.js";
import { CS_TOPICS, createCsTopicConcept, renderCsReadMode } from "./cs/csCore.js";
import { OOPS_TOPICS } from "./cs/oopsTopics.js";
import { OOPS_THEORY, renderTheoryMode } from "./cs/oopsTheory.js";
import { COMPANY_LIST, LEVEL_LIST, getCompanyMeta } from "./companyTags.js";

export function initSkimCs() {
  const dom = {
    wordmark: document.querySelector(".wordmark"),
    homeView: document.getElementById("home-view"),
    appBody: document.getElementById("app-body"),
    headerControls: document.querySelector(".header-controls"),
    homeTrackCards: document.querySelectorAll("[data-open-track]"),
    btnThemeToggle: document.getElementById("btn-theme-toggle"),
    themeLabel: document.getElementById("theme-label"),
    sidebar: document.getElementById("sidebar"),
    sidebarToggle: document.getElementById("btn-sidebar-toggle"),
    sidebarHeading: document.getElementById("sidebar-heading"),
    progressText: document.getElementById("progress-text"),
    sidebarProgFill: document.getElementById("sidebar-prog-fill"),
    levelFilterBar: document.getElementById("level-filter-bar"),
    companyFilterBar: document.getElementById("company-filter-bar"),
    syllabusList: document.getElementById("syllabus-list"),
    btnMarkComplete: document.getElementById("btn-mark-complete"),
    completeIcon: document.getElementById("complete-icon"),
    completeLabel: document.getElementById("complete-label"),
    eyebrow: document.getElementById("concept-eyebrow"),
    title: document.getElementById("concept-title"),
    subtitle: document.getElementById("concept-subtitle"),
    companyTagsRow: document.getElementById("company-tags-row"),
    experimentsList: document.getElementById("experiments-list"),
    scenarioStrip: document.querySelector(".scenario-strip"),
    interactiveView: document.getElementById("interactive-view"),
    readModeView: document.getElementById("read-mode-view"),
    btnModeInteractive: document.getElementById("btn-mode-interactive"),
    btnModeTheory: document.getElementById("btn-mode-theory"),
    btnModeRevision: document.getElementById("btn-mode-revision"),
    btnAnimToggle: document.getElementById("btn-anim-toggle"),
    animLabel: document.getElementById("anim-label"),
    stageLegend: document.getElementById("stage-legend"),
    stageHint: document.getElementById("stage-hint"),
    stageContainer: document.getElementById("stage-container"),
    metricsGrid: document.getElementById("metrics-grid"),
    controlsBody: document.getElementById("controls-body"),
    guideBody: document.getElementById("guide-body"),
    eventLog: document.getElementById("event-log"),
    btnPlayPause: document.getElementById("btn-play-pause"),
    playPauseLabel: document.getElementById("play-pause-label"),
    btnReset: document.getElementById("btn-reset"),
  };

  if (!dom.homeView || !dom.appBody) return () => {};

  const listeners = [];
  function on(el, evt, fn) {
    if (!el) return;
    el.addEventListener(evt, fn);
    listeners.push(() => el.removeEventListener(evt, fn));
  }

  const logs = [];
  function log(message, type = "info") {
    logs.unshift({ message, type });
    if (logs.length > 3) logs.pop();
    if (dom.eventLog) {
      dom.eventLog.innerHTML = logs
        .map((item) => `<span class="log-chip ${item.type}">${item.message}</span>`)
        .join("");
    }
  }

  const ctx = {
    stageContainer: dom.stageContainer,
    metricsGrid: dom.metricsGrid,
    controlsBody: dom.controlsBody,
    guideBody: dom.guideBody,
    log,
  };

  const SYLLABUS = {
    lld: [
      {
        group: "1. OOP & SOLID Foundations",
        items: [
          { id: "lld-oop-uml", label: "OOP & UML Relations", factory: createOopUmlConcept },
          { id: "lld-solid", label: "SOLID Principles", factory: createSolidConcept },
        ],
      },
      {
        group: "2. GoF Design Patterns",
        items: [
          { id: "lld-singleton-factory", label: "Singleton & Factory", factory: createSingletonFactoryConcept },
          { id: "lld-builder-prototype", label: "Builder & Prototype", factory: createBuilderPrototypeConcept },
          { id: "lld-structural-1", label: "Adapter, Decorator, Proxy", factory: createStructural1Concept },
          { id: "lld-structural-2", label: "Facade & Composite", factory: createStructural2Concept },
          { id: "lld-behavioral-1", label: "Observer & Strategy", factory: createBehavioral1Concept },
          { id: "lld-behavioral-2", label: "Command & Chain", factory: createBehavioral2Concept },
        ],
      },
      {
        group: "3. Machine Coding & Concurrency",
        items: [
          { id: "lld-concurrency", label: "Concurrency & ThreadPool", factory: createConcurrencyLldConcept },
          { id: "lld-parking-lot", label: "Parking Lot System", factory: createParkingLotConcept },
          { id: "lld-elevator", label: "Elevator System", factory: createElevatorConcept },
          { id: "lld-vending-machine", label: "Vending Machine (State)", factory: createVendingMachineConcept },
          { id: "lld-lru-cache", label: "LRU Cache (Map + DLL)", factory: createLruCacheLldConcept },
          { id: "lld-bookmyshow", label: "BookMyShow Concurrency", factory: createBookMyShowConcept },
          { id: "lld-splitwise", label: "Splitwise Debt Graph", factory: createSplitwiseConcept },
          { id: "lld-logger", label: "Logging Framework", factory: createLoggerLldConcept },
          { id: "lld-board-game", label: "Snake & Ladder Engine", factory: createBoardGameLldConcept },
          { id: "lld-rate-limiter", label: "Rate Limiter (LLD)", factory: createRateLimiterLldConcept },
          { id: "lld-pubsub", label: "Pub-Sub Queue (LLD)", factory: createPubSubLldConcept },
          { id: "lld-atm", label: "ATM Machine (State+Chain)", factory: createAtmLldConcept },
        ],
      },
    ],
    hld: [
      {
        group: "1. Core Building Blocks",
        items: [
          { id: "load-balancer", label: "Load Balancing", factory: createLoadBalancerConcept },
          { id: "caching", label: "Caching Strategies", factory: createCachingConcept },
          { id: "rate-limiter", label: "Rate Limiting", factory: createRateLimiterConcept },
          { id: "hld-consistent-hashing", label: "Consistent Hashing", factory: createConsistentHashingConcept },
          { id: "hld-sharding-replication", label: "Sharding & Replication", factory: createShardingReplicationConcept },
          { id: "hld-storage-engines", label: "B-Tree vs LSM-Tree", factory: createStorageEngineConcept },
          { id: "hld-kafka", label: "Message Queues & Kafka", factory: createKafkaQueueConcept },
          { id: "hld-cdn-dns", label: "CDN & DNS Resolution", factory: createCdnDnsConcept },
          { id: "hld-protocols", label: "REST, gRPC, WS & SSE", factory: createApiProtocolsConcept },
          { id: "hld-snowflake-bloom", label: "Snowflake ID & Bloom", factory: createSnowflakeBloomConcept },
        ],
      },
      {
        group: "2. Distributed Systems",
        items: [
          { id: "hld-cap", label: "CAP Theorem & PACELC", factory: createCapTheoremConcept },
          { id: "hld-raft", label: "Raft Leader Election", factory: createRaftConcept },
          { id: "hld-saga-2pc", label: "2PC vs Saga Pattern", factory: createSaga2pcConcept },
        ],
      },
      {
        group: "3. System Design Case Studies",
        items: [
          { id: "hld-url-shortener", label: "URL Shortener (TinyURL)", factory: createUrlShortenerConcept },
          { id: "hld-whatsapp", label: "Chat System (WhatsApp)", factory: createWhatsappConcept },
          { id: "hld-twitter", label: "News Feed (Twitter/X)", factory: createTwitterConcept },
          { id: "hld-uber", label: "Ride Dispatch (Uber)", factory: createUberConcept },
          { id: "hld-netflix", label: "Video Streaming (Netflix)", factory: createNetflixConcept },
          { id: "hld-typeahead", label: "Search Autocomplete", factory: createTypeaheadConcept },
          { id: "hld-web-crawler", label: "Web Crawler & Index", factory: createWebCrawlerConcept },
          { id: "hld-payment-system", label: "Payment System & Ledger", factory: createPaymentSystemConcept },
        ],
      },
    ],
    dsa: [
      ...[
        "1. Linear & Array Patterns",
        "2. Search, Stack & Linked Lists",
        "3. Trees, Graphs & Heaps",
        "4. Recursion, DP, Greedy & Advanced",
      ].map((group) => ({
        group,
        items: DSA_PATTERNS.filter((p) => p.group === group).map((p) => ({
          id: p.id,
          label: p.title,
          factory: (c) => createDsaPatternConcept(c, p),
        })),
      })),
      {
        group: "5. Master Playbook",
        items: [
          {
            id: "dsa-god-mode",
            label: "GOD-Level Pattern Decoder",
            factory: (c) => createGodModeDsaConcept(c, (targetId) => switchConcept(targetId)),
          },
        ],
      },
    ],
    dbms: [
      {
        group: "DBMS Revision Sheets",
        items: CS_TOPICS.filter((t) => t.group === "1. DBMS Cheat Sheets").map((t) => ({
          id: t.id,
          label: t.title,
          factory: (c) => createCsTopicConcept(c, t),
        })),
      },
    ],
    os: [
      {
        group: "Operating Systems Sheets",
        items: CS_TOPICS.filter((t) => t.group === "2. Operating Systems Cheat Sheets").map((t) => ({
          id: t.id,
          label: t.title,
          factory: (c) => createCsTopicConcept(c, t),
        })),
      },
    ],
    cn: [
      {
        group: "Computer Networks Sheets",
        items: CS_TOPICS.filter((t) => t.group === "3. Computer Networks Cheat Sheets").map((t) => ({
          id: t.id,
          label: t.title,
          factory: (c) => createCsTopicConcept(c, t),
        })),
      },
    ],
    oops: [
      "1. Core OOPS (L1)",
      "2. Intermediate OOPS (L2)",
      "3. Advanced OOPS (L3)",
    ].map((group) => ({
      group,
      items: OOPS_TOPICS.filter((t) => t.group === group).map((t) => ({
        id: t.id,
        label: t.title,
        factory: (c) => createCsTopicConcept(c, t),
      })),
    })),
  };

  const ALL_TRACKS = ["lld", "hld", "dsa", "dbms", "os", "cn", "oops"];
  const COMPLETED_KEY = "skimcs_completed_chapters_v1";
  const DSA_SOLVED_KEY = "skimcs_dsa_solved_v1";
  const NAV_STATE_KEY = "skimcs_nav_state_v1";
  const THEME_KEY = "skimcs_theme_v1";

  // Seamless 1-time migration from old sysviz_* localStorage keys
  [
    ["sysviz_completed_chapters_v1", COMPLETED_KEY],
    ["sysviz_dsa_solved_v1", DSA_SOLVED_KEY],
    ["sysviz_nav_state_v1", NAV_STATE_KEY],
    ["sysviz_theme_v1", THEME_KEY],
  ].forEach(([oldK, newK]) => {
    try {
      if (!localStorage.getItem(newK) && localStorage.getItem(oldK)) {
        localStorage.setItem(newK, localStorage.getItem(oldK));
      }
    } catch {}
  });

  const loadCompleted = () => {
    try { return new Set(JSON.parse(localStorage.getItem(COMPLETED_KEY) || "[]")); } catch { return new Set(); }
  };
  const saveCompleted = (set) => {
    try { localStorage.setItem(COMPLETED_KEY, JSON.stringify([...set])); } catch {}
  };
  const loadDsaSolvedCount = () => {
    try { return JSON.parse(localStorage.getItem(DSA_SOLVED_KEY) || "[]").length; } catch { return 0; }
  };
  const loadNavState = () => {
    try { return JSON.parse(localStorage.getItem(NAV_STATE_KEY) || "null"); } catch { return null; }
  };

  const conceptMap = {};
  const completed = loadCompleted();
  let activeTrack = "home";
  let activeCompanyFilter = "All";
  let activeLevelFilter = "All";
  let activeConcept = null;
  let isPaused = false;
  let animationsEnabled = true;
  let viewMode = "interactive";
  let lastFrameTime = performance.now();
  let rafId = null;

  function saveNavState() {
    try {
      localStorage.setItem(
        NAV_STATE_KEY,
        JSON.stringify({
          track: activeTrack,
          conceptId: activeConcept ? activeConcept.id : null,
          viewMode,
          animationsEnabled,
        })
      );
    } catch {}
  }

  const LEVEL_TEXT = { 1: "L1 · Junior / SDE-1", 2: "L2 · SDE-2", 3: "L3 · SDE-3+" };

  function renderCompanyTags(conceptId) {
    if (!dom.companyTagsRow) return;
    const meta = getCompanyMeta(conceptId);
    dom.companyTagsRow.innerHTML = `
      <span class="lvl-badge lvl-${meta.level}">${LEVEL_TEXT[meta.level] || "L2"}</span>
      <span class="co-label">Asked Frequently:</span>
      ${meta.companies.map((c) => `<span class="co-badge ${c}">${c}</span>`).join("")}
      <span class="co-focus-note">— ${meta.focus}</span>
    `;
  }

  function renderActiveReadMode(concept) {
    if (!concept) return;
    if (concept.isGodMode) renderGodModeReadMode(dom.readModeView);
    else if (concept.dsaMeta) renderDsaReadMode(dom.readModeView, concept.dsaMeta);
    else if (concept.csMeta) renderCsReadMode(dom.readModeView, concept.csMeta);
    else renderReadMode(dom.readModeView, concept, STUDY_CONTENT[concept.id]);

    const meta = getCompanyMeta(concept.id);
    if (meta && meta.skim && meta.skim.length) {
      const skimEl = document.createElement("div");
      skimEl.className = "skim-banner";
      skimEl.innerHTML = `
        <div class="skim-banner-head">
          <span class="skim-title">60-Second Interview Skim Sheet</span>
          <div>
            <span class="lvl-badge lvl-${meta.level}">${LEVEL_TEXT[meta.level] || "L2"}</span>
            ${meta.companies.map((c) => `<span class="co-badge ${c}" style="margin-left:4px">${c}</span>`).join("")}
          </div>
        </div>
        <ul class="guide-list">${meta.skim.map((s) => `<li><strong>${s}</strong></li>`).join("")}</ul>
      `;
      dom.readModeView.prepend(skimEl);
    }
  }

  function renderActiveTheoryMode(concept) {
    if (!concept) return;
    renderTheoryMode(dom.readModeView, concept, OOPS_THEORY[concept.id]);
    const jumpRev = document.getElementById("btn-jump-revision");
    if (jumpRev) jumpRev.addEventListener("click", () => setViewMode("revision"));
    const jumpOops = document.getElementById("btn-jump-oops-theory");
    if (jumpOops) {
      jumpOops.addEventListener("click", () => {
        switchTrack("oops", "oops-class-object");
        setViewMode("theory");
      });
    }
  }

  function setViewMode(mode) {
    const normalized = mode === "read" ? "revision" : mode;
    viewMode = normalized;
    const isInteractive = normalized === "interactive";
    const isTheory = normalized === "theory";
    const isRevision = normalized === "revision";

    dom.btnModeInteractive.classList.toggle("active", isInteractive);
    if (dom.btnModeTheory) dom.btnModeTheory.classList.toggle("active", isTheory);
    if (dom.btnModeRevision) dom.btnModeRevision.classList.toggle("active", isRevision);

    dom.interactiveView.classList.toggle("hidden", !isInteractive);
    dom.readModeView.classList.toggle("hidden", isInteractive);
    if (dom.scenarioStrip) dom.scenarioStrip.classList.toggle("hidden", !isInteractive);
    dom.btnAnimToggle.classList.toggle("hidden", !isInteractive);
    dom.btnPlayPause.classList.toggle("hidden", !isInteractive);
    dom.btnReset.classList.toggle("hidden", !isInteractive);

    if (isTheory && activeConcept) renderActiveTheoryMode(activeConcept);
    else if (isRevision && activeConcept) renderActiveReadMode(activeConcept);
    saveNavState();
  }

  function toggleAnimations() {
    animationsEnabled = !animationsEnabled;
    dom.animLabel.textContent = animationsEnabled ? "Anim: ON" : "Anim: OFF";
    dom.btnAnimToggle.classList.toggle("primary", !animationsEnabled);
    log(animationsEnabled ? "Motion animations enabled" : "Motion animations turned OFF (static mode)", "info");
    saveNavState();
  }

  function getConcept(id) {
    if (conceptMap[id]) return conceptMap[id];
    for (const track of ALL_TRACKS) {
      for (const grp of SYLLABUS[track]) {
        const found = grp.items.find((i) => i.id === id);
        if (found) {
          conceptMap[id] = found.factory(ctx);
          return conceptMap[id];
        }
      }
    }
    return null;
  }

  function updateHomeProgress() {
    ALL_TRACKS.forEach((track) => {
      const all = SYLLABUS[track].flatMap((g) => g.items);
      const done = all.filter((i) => completed.has(i.id)).length;
      const pct = all.length ? Math.round((done / all.length) * 100) : 0;
      const bar = document.getElementById(`home-prog-${track}`);
      const txt = document.getElementById(`home-prog-${track}-txt`);
      if (bar) bar.style.width = `${pct}%`;
      if (txt) {
        if (track === "dsa") {
          const totalLc = DSA_PATTERNS.reduce((acc, p) => acc + p.problems.length, 0);
          const solvedLc = loadDsaSolvedCount();
          txt.textContent = `${done} / ${all.length} chapters (${pct}%) · ${solvedLc} / ${totalLc} LC solved`;
        } else {
          txt.textContent = `${done} / ${all.length} completed (${pct}%)`;
        }
      }
    });
  }

  function updateCompleteButton() {
    if (!activeConcept || !dom.btnMarkComplete) return;
    const isDone = completed.has(activeConcept.id);
    dom.btnMarkComplete.classList.toggle("done", isDone);
    dom.completeIcon.textContent = isDone ? "✓" : "○";
    dom.completeLabel.textContent = isDone ? "Completed" : "Mark Completed";
  }

  function toggleChapterCompleted(id) {
    if (completed.has(id)) completed.delete(id);
    else completed.add(id);
    saveCompleted(completed);
    updateCompleteButton();
    updateHomeProgress();
    if (activeTrack !== "home") renderSidebar();
  }

  function renderLevelFilterBar() {
    if (!dom.levelFilterBar) return;
    dom.levelFilterBar.innerHTML = LEVEL_LIST.map(
      (lv) => `<button class="cf-pill ${activeLevelFilter === lv.id ? "active" : ""}" data-lv="${lv.id}">${lv.label}</button>`
    ).join("");
    dom.levelFilterBar.querySelectorAll(".cf-pill").forEach((b) => {
      b.addEventListener("click", () => {
        activeLevelFilter = b.dataset.lv;
        renderSidebar();
      });
    });
  }

  function renderCompanyFilterBar() {
    if (!dom.companyFilterBar) return;
    dom.companyFilterBar.innerHTML = COMPANY_LIST.map(
      (co) => `<button class="cf-pill ${activeCompanyFilter === co ? "active" : ""}" data-co="${co}">${co}</button>`
    ).join("");
    dom.companyFilterBar.querySelectorAll(".cf-pill").forEach((b) => {
      b.addEventListener("click", () => {
        activeCompanyFilter = b.dataset.co;
        renderSidebar();
      });
    });
  }

  function renderSidebar() {
    renderLevelFilterBar();
    renderCompanyFilterBar();
    const groups = SYLLABUS[activeTrack];
    if (!groups) return;
    const allItems = groups.flatMap((g) => g.items);
    const doneCount = allItems.filter((i) => completed.has(i.id)).length;
    const pct = allItems.length ? Math.round((doneCount / allItems.length) * 100) : 0;
    dom.sidebarHeading.textContent = `${activeTrack.toUpperCase()} SYLLABUS`;
    dom.progressText.textContent = `${doneCount}/${allItems.length} (${pct}%)`;
    if (dom.sidebarProgFill) dom.sidebarProgFill.style.width = `${pct}%`;

    dom.syllabusList.innerHTML = groups
      .map((grp) => {
        const visibleItems = grp.items.filter((item) => {
          const meta = getCompanyMeta(item.id);
          const coOk = activeCompanyFilter === "All" || meta.companies.includes(activeCompanyFilter);
          const lvOk = activeLevelFilter === "All" || String(meta.level) === activeLevelFilter;
          return coOk && lvOk;
        });
        if (!visibleItems.length) return "";
        return `
        <div>
          <div class="syllabus-group-title">${grp.group}</div>
          <div class="syllabus-items">
            ${visibleItems
              .map((item) => {
                const isAct = activeConcept && activeConcept.id === item.id;
                const isDone = completed.has(item.id);
                const lvl = getCompanyMeta(item.id).level;
                return `
                  <div class="syllabus-row">
                    <button class="item-done-toggle ${isDone ? "done" : ""}" data-check="${item.id}" title="Toggle completed" aria-label="Mark ${item.label} completed">✓</button>
                    <button class="syllabus-item ${isAct ? "active" : ""}" data-id="${item.id}">
                      <span class="lvl-badge lvl-${lvl}" title="${LEVEL_TEXT[lvl]}">L${lvl}</span>
                      <span>${item.label}</span>
                    </button>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>`;
      })
      .join("");

    dom.syllabusList.querySelectorAll(".syllabus-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchConcept(btn.dataset.id);
        dom.sidebar.classList.remove("open");
      });
    });

    dom.syllabusList.querySelectorAll(".item-done-toggle").forEach((cb) => {
      cb.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleChapterCompleted(cb.dataset.check);
      });
    });
  }

  function switchTrack(track, targetConceptId = null) {
    activeTrack = track;
    const isHome = track === "home";
    dom.homeView.classList.toggle("hidden", !isHome);
    dom.appBody.classList.toggle("hidden", isHome);
    dom.headerControls.classList.toggle("hidden", isHome);
    if (isHome) {
      updateHomeProgress();
      saveNavState();
      return;
    }
    if (!SYLLABUS[track]) return;
    const firstId = SYLLABUS[track][0].items[0].id;
    switchConcept(targetConceptId || firstId);
  }

  function switchConcept(conceptId) {
    const next = getConcept(conceptId);
    if (!next) return;

    activeConcept = next;
    logs.length = 0;
    updateCompleteButton();

    dom.eyebrow.textContent = next.eyebrow || "";
    dom.title.textContent = next.title;
    dom.subtitle.textContent = next.subtitle;
    dom.stageHint.textContent = next.hint || "";
    renderCompanyTags(next.id);

    dom.stageLegend.innerHTML = (next.legend || [])
      .map((item) => `<span class="legend-item"><span class="legend-dot" style="background:${item.color}"></span>${item.label}</span>`)
      .join("");

    dom.experimentsList.innerHTML = "";
    (next.experiments || []).forEach((exp) => {
      const btn = document.createElement("button");
      btn.className = "exp-pill";
      btn.textContent = exp.label;
      btn.addEventListener("click", () => {
        if (isPaused) togglePause();
        exp.run();
      });
      dom.experimentsList.appendChild(btn);
    });

    renderSidebar();
    next.mount();
    if (viewMode === "theory") renderActiveTheoryMode(next);
    else if (viewMode === "revision") renderActiveReadMode(next);
    saveNavState();
    log(`Loaded ${next.title}`, "info");
  }

  function togglePause() {
    isPaused = !isPaused;
    dom.playPauseLabel.textContent = isPaused ? "Resume" : "Pause";
    log(isPaused ? "Simulation paused" : "Simulation resumed", "info");
  }

  // Event bindings
  dom.homeTrackCards.forEach((c) => on(c, "click", () => switchTrack(c.dataset.openTrack)));
  on(dom.wordmark, "click", (e) => { e.preventDefault(); switchTrack("home"); });
  on(dom.btnModeInteractive, "click", () => setViewMode("interactive"));
  on(dom.btnModeTheory, "click", () => setViewMode("theory"));
  on(dom.btnModeRevision, "click", () => setViewMode("revision"));
  on(dom.btnAnimToggle, "click", toggleAnimations);
  on(dom.btnPlayPause, "click", togglePause);
  on(dom.btnReset, "click", () => { if (activeConcept) activeConcept.reset(); });
  on(dom.btnMarkComplete, "click", () => { if (activeConcept) toggleChapterCompleted(activeConcept.id); });
  on(dom.sidebarToggle, "click", () => dom.sidebar.classList.toggle("open"));

  on(window, "keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (e.code === "Space" && viewMode === "interactive" && activeTrack !== "home") {
      e.preventDefault();
      togglePause();
    } else if ((e.key === "r" || e.key === "R") && viewMode === "interactive" && activeTrack !== "home") {
      if (activeConcept) activeConcept.reset();
    } else if ((e.key === "m" || e.key === "M") && activeTrack !== "home") {
      const order = ["interactive", "theory", "revision"];
      const nextMode = order[(order.indexOf(viewMode) + 1) % order.length];
      setViewMode(nextMode);
    }
  });

  // Theme persistence
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    if (dom.themeLabel) dom.themeLabel.textContent = theme === "dark" ? "Light" : "Dark";
    try { localStorage.setItem(THEME_KEY, theme); } catch {}
  }
  const savedTheme = (() => { try { return localStorage.getItem(THEME_KEY); } catch { return null; } })();
  applyTheme(savedTheme || "light");
  on(dom.btnThemeToggle, "click", () => {
    const cur = document.documentElement.getAttribute("data-theme") || "light";
    applyTheme(cur === "dark" ? "light" : "dark");
  });

  // Restore saved navigation state
  const savedNav = loadNavState();
  if (savedNav) {
    if (savedNav.animationsEnabled === false) {
      animationsEnabled = false;
      dom.animLabel.textContent = "Anim: OFF";
      dom.btnAnimToggle.classList.add("primary");
    }
    const savedMode = savedNav.viewMode === "read" ? "revision" : savedNav.viewMode;
    if (savedMode === "theory" || savedMode === "revision") viewMode = savedMode;
    if (savedNav.track && (savedNav.track === "home" || SYLLABUS[savedNav.track])) {
      switchTrack(savedNav.track, savedNav.conceptId);
      if (savedNav.track !== "home" && (savedMode === "theory" || savedMode === "revision")) {
        setViewMode(savedMode);
      }
    } else {
      switchTrack("home");
    }
  } else {
    switchTrack("home");
  }

  function animationLoop(now) {
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;
    if (viewMode === "interactive" && animationsEnabled && !isPaused && activeConcept && typeof activeConcept.tick === "function") {
      activeConcept.tick(dt);
    }
    rafId = requestAnimationFrame(animationLoop);
  }
  rafId = requestAnimationFrame(animationLoop);

  return () => {
    if (rafId !== null) cancelAnimationFrame(rafId);
    listeners.forEach((off) => off());
  };
}
