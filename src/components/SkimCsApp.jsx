"use client";

import { useEffect } from "react";
import { initSkimCs } from "../lib/bootApp";

export default function SkimCsApp() {
  useEffect(() => {
    const cleanup = initSkimCs();
    return () => {
      if (typeof cleanup === "function") cleanup();
    };
  }, []);

  return (
    <div className="page">
      {/* Top Bar */}
      <header className="header">
        <div className="header-inner">
          <div className="header-left">
            <button id="btn-sidebar-toggle" className="tool-btn ghost mobile-only" aria-label="Toggle syllabus">
              Menu
            </button>
            <a href="#" className="wordmark" aria-label="SkimCS home" title="Back to Home">
              <span className="wordmark-mark" aria-hidden="true"></span>
              <span>
                SkimCS<span className="wordmark-dot">.</span>
              </span>
            </a>
          </div>

          <div className="header-right">
            <button id="btn-theme-toggle" className="tool-btn ghost" title="Toggle Light / Dark theme">
              <span id="theme-label">Dark</span>
            </button>
            <div className="header-controls hidden">
              <div className="mode-switch" role="group" aria-label="View Mode">
                <button id="btn-mode-interactive" className="mode-btn active" title="Interactive Simulator (M)">
                  Sim
                </button>
                <button id="btn-mode-theory" className="mode-btn" title="Deep Interview Theory (M)">
                  Theory
                </button>
                <button id="btn-mode-revision" className="mode-btn" title="Quick Revision Sheet (M)">
                  Revision
                </button>
              </div>
              <button id="btn-anim-toggle" className="tool-btn ghost" title="Toggle motion animations">
                <span id="anim-label">Anim: ON</span>
              </button>
              <button id="btn-play-pause" className="tool-btn" title="Pause or resume (Space)">
                <span id="play-pause-label">Pause</span>
                <kbd>Space</kbd>
              </button>
              <button id="btn-reset" className="tool-btn ghost" title="Reset simulation (R)">
                <span>Reset</span>
                <kbd>R</kbd>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Home Page Landing Hub */}
      <section id="home-view" className="home-view">
        <div className="home-hero">
          <div className="eyebrow">INTERACTIVE ENGINEERING &amp; INTERVIEW PREP</div>
          <h1>Master System Design &amp; DSA visually—without the fluff.</h1>
          <p>
            Pick a track below. Every chapter includes an interactive step-through visualizer, an Animation-OFF static
            mode, and a distraction-free Interview Read Mode with code templates and curated problems.
          </p>
        </div>

        <div className="home-grid">
          <button className="track-card" data-open-track="lld">
            <div className="track-card-top">
              <span className="track-pill">TRACK 01 · LLD</span>
              <span className="track-card-count">20 Chapters</span>
            </div>
            <h2>Low-Level Design</h2>
            <p>
              OOP &amp; UML relationships, SOLID principles, GoF Design Patterns, Concurrency, and 12 classic Machine
              Coding problems (Parking Lot, Elevator, LRU, BookMyShow, Splitwise, ATM).
            </p>
            <div className="track-prog-wrap">
              <div className="track-prog-bar">
                <div className="track-prog-fill" id="home-prog-lld"></div>
              </div>
              <span className="track-prog-label" id="home-prog-lld-txt">
                0 / 20 completed
              </span>
            </div>
            <div className="track-card-foot">Open LLD Track →</div>
          </button>

          <button className="track-card" data-open-track="hld">
            <div className="track-card-top">
              <span className="track-pill">TRACK 02 · HLD</span>
              <span className="track-card-count">21 Chapters</span>
            </div>
            <h2>High-Level Design</h2>
            <p>
              Load Balancing, Caching, Rate Limiting, Consistent Hashing, Sharding, B-Tree vs LSM, Kafka, CAP, Raft,
              2PC vs Saga, and 8 end-to-end Case Studies (TinyURL, WhatsApp, Twitter, Uber, Netflix, Payments).
            </p>
            <div className="track-prog-wrap">
              <div className="track-prog-bar">
                <div className="track-prog-fill" id="home-prog-hld"></div>
              </div>
              <span className="track-prog-label" id="home-prog-hld-txt">
                0 / 21 completed
              </span>
            </div>
            <div className="track-card-foot">Open HLD Track →</div>
          </button>

          <button className="track-card featured" data-open-track="dsa">
            <div className="track-card-top">
              <span className="track-pill cobalt">TRACK 03 · DSA</span>
              <span className="track-card-count">17 Chapters · 162 LeetCode</span>
            </div>
            <h2>DSA Coding Patterns</h2>
            <p>
              Learn how to spot the exact pattern in 30 seconds: trigger keywords, constraint cheatsheets, reusable
              templates, step-by-step visuals, and 10+ curated LeetCode problems per pattern with progress tracking.
            </p>
            <div className="track-prog-wrap">
              <div className="track-prog-bar">
                <div className="track-prog-fill" id="home-prog-dsa"></div>
              </div>
              <span className="track-prog-label" id="home-prog-dsa-txt">
                0 / 17 chapters · 0 / 162 LC
              </span>
            </div>
            <div className="track-card-foot">Open DSA Patterns →</div>
          </button>

          <button className="track-card" data-open-track="dbms">
            <div className="track-card-top">
              <span className="track-pill">TRACK 04 · DBMS</span>
              <span className="track-card-count">10 Cheat Sheets</span>
            </div>
            <h2>DBMS</h2>
            <p>
              ACID &amp; Isolation, MVCC, B+ Trees, Normalization, Locks &amp; 2PL, SQL Window Fns, WAL/ARIES Recovery,
              Join Optimizer, NoSQL Models &amp; Connection Pooling.
            </p>
            <div className="track-prog-wrap">
              <div className="track-prog-bar">
                <div className="track-prog-fill" id="home-prog-dbms"></div>
              </div>
              <span className="track-prog-label" id="home-prog-dbms-txt">
                0 / 10 completed
              </span>
            </div>
            <div className="track-card-foot">Open DBMS Sheets →</div>
          </button>

          <button className="track-card" data-open-track="os">
            <div className="track-card-top">
              <span className="track-pill">TRACK 05 · OS</span>
              <span className="track-card-count">10 Cheat Sheets</span>
            </div>
            <h2>Operating Systems</h2>
            <p>
              Processes vs Threads, CPU Scheduling, Deadlocks, Mutex/Semaphore, Virtual Memory &amp; TLB, IPC (mmap),
              Slab/GC, Inodes &amp; Zero-Copy, Syscalls &amp; epoll.
            </p>
            <div className="track-prog-wrap">
              <div className="track-prog-bar">
                <div className="track-prog-fill" id="home-prog-os"></div>
              </div>
              <span className="track-prog-label" id="home-prog-os-txt">
                0 / 10 completed
              </span>
            </div>
            <div className="track-card-foot">Open OS Sheets →</div>
          </button>

          <button className="track-card" data-open-track="cn">
            <div className="track-card-top">
              <span className="track-pill">TRACK 06 · CN</span>
              <span className="track-card-count">10 Cheat Sheets</span>
            </div>
            <h2>Computer Networks</h2>
            <p>
              OSI/TCP-IP, TCP Handshake &amp; Congestion, HTTP/3 (QUIC), TLS 1.3, google.com flow, CIDR Subnetting,
              DNS Records, NAT/Proxies, CORS/XSS/CSRF &amp; Circuit Breakers.
            </p>
            <div className="track-prog-wrap">
              <div className="track-prog-bar">
                <div className="track-prog-fill" id="home-prog-cn"></div>
              </div>
              <span className="track-prog-label" id="home-prog-cn-txt">
                0 / 10 completed
              </span>
            </div>
            <div className="track-card-foot">Open CN Sheets →</div>
          </button>

          <button className="track-card" data-open-track="oops">
            <div className="track-card-top">
              <span className="track-pill">TRACK 07 · OOPS</span>
              <span className="track-card-count">12 Sheets · A→Z (L1 → L3)</span>
            </div>
            <h2>OOPS (Basic → Advanced)</h2>
            <p>
              Class &amp; Object basics, 4 Pillars, Constructors, Binding, Abstract vs Interface, Relationships,
              vtable Layout, Copy/Move, Generics/PECS, Clean OOP, Double Dispatch &amp; Thread-Safe OOP.
            </p>
            <div className="track-prog-wrap">
              <div className="track-prog-bar">
                <div className="track-prog-fill" id="home-prog-oops"></div>
              </div>
              <span className="track-prog-label" id="home-prog-oops-txt">
                0 / 12 completed
              </span>
            </div>
            <div className="track-card-foot">Open OOPS Sheets →</div>
          </button>
        </div>
      </section>

      {/* App Body: Syllabus Sidebar + Interactive Workspace */}
      <div className="app-body hidden" id="app-body">
        <aside className="sidebar" id="sidebar" aria-label="Syllabus Index">
          <div className="sidebar-top">
            <div className="sidebar-top-row">
              <div className="sidebar-heading" id="sidebar-heading">
                LLD SYLLABUS
              </div>
              <div className="progress-text" id="progress-text">
                0 / 20 done
              </div>
            </div>
            <div className="sidebar-prog-bar">
              <div className="sidebar-prog-fill" id="sidebar-prog-fill"></div>
            </div>
            <div className="company-filter-bar" id="level-filter-bar" aria-label="Filter by seniority level"></div>
            <div className="company-filter-bar" id="company-filter-bar" aria-label="Filter by company"></div>
          </div>
          <div className="sidebar-scroll" id="syllabus-list"></div>
        </aside>

        <main className="container">
          {/* Chapter Intro */}
          <section className="intro">
            <div className="intro-copy">
              <div className="intro-eyebrow-row">
                <div className="eyebrow" id="concept-eyebrow">
                  LLD — MODULE 01
                </div>
                <button
                  id="btn-mark-complete"
                  className="complete-btn"
                  title="Mark this chapter as completed (saved locally)"
                >
                  <span className="complete-icon" id="complete-icon">
                    ○
                  </span>
                  <span id="complete-label">Mark Completed</span>
                </button>
              </div>
              <h1 id="concept-title">Loading...</h1>
              <p id="concept-subtitle"></p>
              <div className="company-tags-row" id="company-tags-row"></div>
            </div>

            <div className="scenario-strip">
              <span className="scenario-label">Scenarios</span>
              <div id="experiments-list" className="scenario-buttons"></div>
            </div>
          </section>

          {/* Interactive Mode Wrapper */}
          <div id="interactive-view" className="interactive-view">
            <section className="stage-frame">
              <div className="stage-topbar">
                <div className="legend" id="stage-legend"></div>
                <div className="stage-note" id="stage-hint"></div>
              </div>

              <div className="stage-canvas" id="stage-container"></div>

              <div className="stage-footer">
                <div id="metrics-grid" className="telemetry-strip"></div>
                <div className="trace-strip">
                  <span className="trace-label">TRACE</span>
                  <div id="event-log" className="trace-items"></div>
                </div>
              </div>
            </section>

            <section className="workbench">
              <div className="panel controls-panel">
                <div className="panel-head">
                  <h2>Parameters</h2>
                  <span className="panel-meta">Interactive controls</span>
                </div>
                <div id="controls-body" className="controls-grid"></div>
              </div>

              <div className="panel notes-panel">
                <div className="panel-head">
                  <h2>Field Notes</h2>
                  <span className="panel-meta">Mental model &amp; trade-offs</span>
                </div>
                <div id="guide-body" className="notes-body"></div>
              </div>
            </section>
          </div>

          {/* Read Mode */}
          <article id="read-mode-view" className="read-view hidden" aria-label="Interview Study Guide"></article>
        </main>
      </div>
    </div>
  );
}
