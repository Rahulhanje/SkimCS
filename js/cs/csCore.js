import { el, createSvg, drawBox, setMetrics } from "../svgUtils.js";

export const CS_TOPICS = [
  /* ==================== 1. DBMS (5 CHAPTERS) ==================== */
  {
    id: "cs-dbms-acid",
    group: "1. DBMS Cheat Sheets",
    eyebrow: "DBMS 01 — TRANSACTIONS & ISOLATION",
    title: "ACID & Isolation Levels",
    subtitle: "Guarantee transactional integrity and know exactly which read anomalies each SQL isolation level prevents.",
    tag: "DBMS CORE",
    boxes: [
      { title: "Read Uncommitted", sub: "Dirty / Non-Rep / Phantom", accent: "#dc2626" },
      { title: "Read Committed", sub: "Blocks Dirty (PG Default)", accent: "#d97706" },
      { title: "Repeatable Read", sub: "Blocks Non-Rep (MySQL Def)", accent: "#2563eb" },
      { title: "Serializable", sub: "Blocks ALL (Slowest)", accent: "#059669" },
    ],
    summary: "<strong>ACID:</strong> <strong>A</strong>tomicity (all-or-nothing via Undo log), <strong>C</strong>onsistency (constraints/FKs hold), <strong>I</strong>solation (concurrent txns don't corrupt each other), <strong>D</strong>urability (survives crash via WAL / Redo log).",
    tableHeaders: ["Isolation Level", "Dirty Read", "Non-Repeatable", "Phantom Read"],
    tableRows: [
      ["Read Uncommitted", "Possible", "Possible", "Possible"],
      ["Read Committed (Postgres default)", "Prevented", "Possible", "Possible"],
      ["Repeatable Read (MySQL InnoDB default)", "Prevented", "Prevented", "Prevented (Next-Key Lock)"],
      ["Serializable", "Prevented", "Prevented", "Prevented"],
    ],
    code: `-- Set isolation level explicitly for sensitive financial txns
SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;
BEGIN;
  SELECT balance FROM accounts WHERE id = 1 FOR UPDATE;
  UPDATE accounts SET balance = balance - 100 WHERE id = 1;
COMMIT;`,
    qa: [
      { q: "Dirty Read vs Non-Repeatable Read vs Phantom Read?", a: "Dirty Read = reading uncommitted data that later rolls back. Non-Repeatable = same row read twice returns different value (UPDATE). Phantom = same range query returns new/missing rows (INSERT/DELETE)." },
      { q: "How does MVCC achieve high concurrency without blocking readers?", a: "Each row stores hidden version timestamps (xmin/xmax). Readers see a consistent snapshot without waiting on writers, and writers don't block readers." }
    ],
  },
  {
    id: "cs-dbms-indexing",
    group: "1. DBMS Cheat Sheets",
    eyebrow: "DBMS 02 — QUERY PERFORMANCE",
    title: "Indexing & B+ Trees",
    subtitle: "Turn O(N) full table scans into O(log N) disk seeks—and know when an index actually hurts performance.",
    tag: "B+ TREE",
    boxes: [
      { title: "B+ Tree Root", sub: "Keys only (high fan-out)", accent: "#161614" },
      { title: "Internal Nodes", sub: "3–4 levels = Billions rows", accent: "#2563eb" },
      { title: "Linked Leaf Pages", sub: "Sorted DLL -> Fast Range!", accent: "#059669" },
    ],
    summary: "<strong>Why B+ Tree over B-Tree?</strong> B+ Trees store data pointers <em>only</em> in leaf nodes (higher branching factor = shallower tree = fewer disk I/Os) and link leaves as a Doubly Linked List for blazing-fast <code>BETWEEN</code> / <code>ORDER BY</code> range scans.",
    tableHeaders: ["Index Concept", "What It Does / Interview Rule"],
    tableRows: [
      ["Clustered Index", "Physically sorts table rows on disk (only 1 per table, usually Primary Key)."],
      ["Secondary (Non-Clustered)", "Separate B+ Tree storing (indexed_col -> PK). Requires 2nd lookup unless Covering."],
      ["Covering Index", "Index contains ALL columns in SELECT + WHERE -> Index-Only Scan (0 table hits!)."],
      ["Leftmost Prefix Rule", "Index on (a, b, c) speeds up (a), (a,b), (a,b,c) — NOT (b) or (c) alone!"],
      ["Trade-off", "Speeds up SELECT, slows down INSERT/UPDATE/DELETE and consumes RAM/disk."],
    ],
    code: `-- Composite index: put equality (=) columns FIRST, range (>, <) LAST!
CREATE INDEX idx_orders_user_date ON orders (user_id, created_at DESC);
-- Uses index: WHERE user_id = 42 AND created_at > '2026-01-01'
-- Ignores index: WHERE LOWER(email) = 'a@b.com' (function wraps column!)`,
    qa: [
      { q: "Why didn't my query use an existing index?", a: "Common traps: wrapping indexed column in a function (YEAR(date)=2026), leading wildcard LIKE '%abc', violating leftmost prefix rule, or low cardinality (boolean column) where full scan is cheaper." }
    ],
  },
  {
    id: "cs-dbms-normalization",
    group: "1. DBMS Cheat Sheets",
    eyebrow: "DBMS 03 — SCHEMA DESIGN",
    title: "Normalization (1NF → BCNF)",
    subtitle: "Eliminate insert, update, and delete anomalies via normal forms—and know when to denormalize for read speed.",
    tag: "SCHEMA",
    boxes: [
      { title: "1NF", sub: "Atomic values, no arrays", accent: "#2563eb" },
      { title: "2NF", sub: "No Partial Dependency", accent: "#7c3aed" },
      { title: "3NF", sub: "No Transitive Dep", accent: "#059669" },
      { title: "BCNF", sub: "Every determ. is Superkey", accent: "#161614" },
    ],
    summary: "Memory hook for 1NF–3NF: <em>'Every non-key attribute must provide a fact about <strong>the key</strong> (1NF), <strong>the whole key</strong> (2NF), and <strong>nothing but the key</strong> (3NF).'</em>",
    tableHeaders: ["Normal Form", "Rule", "Eliminates"],
    tableRows: [
      ["1NF", "Single atomic value per cell; unique rows", "Repeating groups / CSV strings in cells"],
      ["2NF", "1NF + no non-key col depends on PART of a composite PK", "Partial dependency anomalies"],
      ["3NF", "2NF + no non-key col depends on another non-key col (A->B->C)", "Transitive dependency (e.g. zip -> city)"],
      ["BCNF", "For every functional dependency X -> Y, X must be a Superkey", "Overlapping candidate key anomalies"],
    ],
    code: `-- When to DENORMALIZE in production?
-- Read-heavy OLAP / Feeds: store 'like_count' on posts table
-- instead of running COUNT(*) JOIN likes on every page load!`,
    qa: [
      { q: "OLTP vs OLAP schema preference?", a: "OLTP (banking, orders) prefers 3NF to avoid write anomalies. OLAP (analytics, star schema) intentionally denormalizes to eliminate expensive multi-table JOINs." }
    ],
  },
  {
    id: "cs-dbms-locks",
    group: "1. DBMS Cheat Sheets",
    eyebrow: "DBMS 04 — CONCURRENCY CONTROL",
    title: "DB Locks, 2PL & MVCC",
    subtitle: "Understand Shared vs Exclusive locks, Two-Phase Locking, and how databases resolve lock deadlocks.",
    tag: "LOCKING",
    boxes: [
      { title: "Shared Lock (S)", sub: "Multiple readers OK", accent: "#059669" },
      { title: "Exclusive Lock (X)", sub: "1 writer, blocks S & X", accent: "#dc2626" },
      { title: "Strict 2PL", sub: "Hold X locks till COMMIT", accent: "#161614" },
    ],
    summary: "<strong>Lock Compatibility:</strong> S+S = Compatible; S+X = Conflict; X+X = Conflict. <strong>Strict 2PL</strong> holds all Exclusive locks until COMMIT/ABORT to prevent cascading rollbacks.",
    tableHeaders: ["Mechanism", "How It Works", "Best For"],
    tableRows: [
      ["Pessimistic (SELECT FOR UPDATE)", "Locks row before editing; others wait", "High contention (inventory, banking)"],
      ["Optimistic (Version CAS)", "Check WHERE version = old_v on UPDATE", "Low contention, high read throughput"],
      ["MVCC (Postgres/InnoDB)", "Multi-version snapshots; readers never block writers", "Modern mixed OLTP workloads"],
    ],
    code: `-- Pessimistic row lock (blocks concurrent writers until COMMIT)
SELECT * FROM seats WHERE id = 'B3' FOR UPDATE;
-- Optimistic lock (zero lock wait; retry on 0 rows updated)
UPDATE seats SET owner='A', ver=ver+1 WHERE id='B3' AND ver=1;`,
    qa: [
      { q: "How does Postgres/MySQL handle a DB Deadlock?", a: "It maintains a Wait-For Graph; a background detector finds cycles and automatically aborts (rolls back) the younger/cheaper victim transaction." }
    ],
  },
  {
    id: "cs-dbms-sql",
    group: "1. DBMS Cheat Sheets",
    eyebrow: "DBMS 05 — SQL EXECUTION & WINDOW FNS",
    title: "SQL Execution & Window Fns",
    subtitle: "Master exact SQL clause evaluation order, JOIN types, and RANK/DENSE_RANK/ROW_NUMBER interview queries.",
    tag: "SQL",
    boxes: [
      { title: "1. FROM / JOIN", sub: "Gather & join tables", accent: "#161614" },
      { title: "2. WHERE / GROUP", sub: "Filter rows -> bucket", accent: "#2563eb" },
      { title: "3. HAVING / SELECT", sub: "Filter groups -> project", accent: "#059669" },
      { title: "4. ORDER / LIMIT", sub: "Sort & slice final rows", accent: "#d97706" },
    ],
    summary: "<strong>Execution Order Trap:</strong> You cannot use a <code>SELECT</code> alias inside <code>WHERE</code> because <code>WHERE</code> executes <em>before</em> <code>SELECT</code>! (Use <code>WHERE</code> for raw rows, <code>HAVING</code> for aggregated groups.)",
    tableHeaders: ["Window Function", "Ties Behavior on [100, 90, 90, 80]"],
    tableRows: [
      ["ROW_NUMBER()", "1, 2, 3, 4 (always unique)"],
      ["RANK()", "1, 2, 2, 4 (skips 3 after tie)"],
      ["DENSE_RANK()", "1, 2, 2, 3 (no gaps — best for 'Nth highest salary'!)"],
      ["LAG() / LEAD()", "Access previous / next row value without a self-JOIN!"],
    ],
    code: `-- Top 2 salaries per department (Classic SQL Interview Question)
WITH ranked AS (
  SELECT dept_id, name, salary,
         DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk
  FROM employees
)
SELECT dept_id, name, salary FROM ranked WHERE rnk <= 2;`,
    qa: [
      { q: "WHERE vs HAVING vs QUALIFY?", a: "WHERE filters rows before GROUP BY; HAVING filters grouped aggregates; QUALIFY (Snowflake/BigQuery) filters window function outputs." }
    ],
  },

  /* ==================== 2. OPERATING SYSTEMS (5 CHAPTERS) ==================== */
  {
    id: "cs-os-process-thread",
    group: "2. Operating Systems Cheat Sheets",
    eyebrow: "OS 01 — EXECUTION UNITS",
    title: "Processes vs Threads",
    subtitle: "Know exactly what memory segments threads share vs isolate, and why thread context switches are much cheaper.",
    tag: "OS CORE",
    boxes: [
      { title: "Process (PCB)", sub: "Isolated Virtual Addr Space", accent: "#161614" },
      { title: "Shared by Threads", sub: "Heap, Code, Data, Open FDs", accent: "#059669" },
      { title: "Private per Thread", sub: "Stack, Registers, PC (TCB)", accent: "#2563eb" },
    ],
    summary: "A <strong>Process</strong> is an isolated program in execution with its own Virtual Address Space. <strong>Threads</strong> inside one process share Heap, Code, Global Data, and File Descriptors, while each thread has its own <strong>Stack, Registers, and Program Counter</strong>.",
    tableHeaders: ["Dimension", "Process", "Thread"],
    tableRows: [
      ["Memory Isolation", "Fully isolated (crash doesn't kill others)", "Shared heap (1 crash kills whole process)"],
      ["Context Switch Cost", "High (flushes TLB / switches page table CR3)", "Low (saves only registers + stack pointer)"],
      ["Communication", "IPC (Pipes, Sockets, Shared Memory)", "Direct shared memory (needs Mutex/Locks)"],
    ],
    code: `// Process Lifecycle States:
// NEW -> READY <-> RUNNING -> TERMINATED
//              ^       | (I/O wait)
//              +-- WAITING/BLOCKED`,
    qa: [
      { q: "Why is a Process context switch much slower than a Thread context switch?", a: "Switching processes changes the page-table base register (CR3), invalidating the CPU's TLB (Translation Lookaside Buffer) and causing cold cache misses." }
    ],
  },
  {
    id: "cs-os-scheduling",
    group: "2. Operating Systems Cheat Sheets",
    eyebrow: "OS 02 — CPU SCHEDULING",
    title: "CPU Scheduling Algorithms",
    subtitle: "Compare throughput, turnaround time, response time, convoy effect, and starvation across OS schedulers.",
    tag: "SCHEDULER",
    boxes: [
      { title: "FCFS", sub: "Simple, Convoy Effect", accent: "#d97706" },
      { title: "SJF / SRTF", sub: "Min Avg Wait, Starvation", accent: "#2563eb" },
      { title: "Round Robin", sub: "Fair Time Quantum (q)", accent: "#059669" },
      { title: "MLFQ (Linux CFS)", sub: "Priority + Aging", accent: "#161614" },
    ],
    summary: "<strong>Key Metrics:</strong> Turnaround = Completion − Arrival; Waiting = Turnaround − Burst; Response = First CPU Run − Arrival. Fix Priority starvation with <strong>Aging</strong> (gradually boosting priority of waiting processes).",
    tableHeaders: ["Algorithm", "Preemptive?", "Pros / Cons"],
    tableRows: [
      ["FCFS", "No", "Simple queue; suffers from Convoy Effect (1 huge job blocks short jobs)."],
      ["SJF / SRTF", "No / Yes", "Provably minimum average waiting time; can starve long jobs."],
      ["Round Robin", "Yes (Quantum q)", "Great interactive response time. Tiny q = high switch overhead; huge q = FCFS."],
      ["MLFQ", "Yes", "Boosts I/O-bound interactive tasks; demotes CPU-bound hogs; periodic priority boost."],
    ],
    code: `// Rule of thumb for Round Robin time quantum (q):
// 80% of CPU bursts should be shorter than q (~10–100ms)
// so interactive jobs finish without excessive context switching.`,
    qa: [
      { q: "What is Priority Inversion and how is it solved?", a: "A high-priority task waits for a lock held by a low-priority task that gets preempted by a medium-priority task (caused Mars Pathfinder resets!). Fix: Priority Inheritance." }
    ],
  },
  {
    id: "cs-os-deadlock",
    group: "2. Operating Systems Cheat Sheets",
    eyebrow: "OS 03 — RESOURCE ALLOCATION",
    title: "Deadlocks & Coffman Conditions",
    subtitle: "Memorize the 4 necessary conditions for Deadlock—breaking ANY ONE of the four makes deadlock mathematically impossible.",
    tag: "DEADLOCK",
    boxes: [
      { title: "1. Mutual Exclusion", sub: "Non-shareable resource", accent: "#dc2626" },
      { title: "2. Hold & Wait", sub: "Holds A, waits for B", accent: "#d97706" },
      { title: "3. No Preemption", sub: "Cannot forcibly take", accent: "#2563eb" },
      { title: "4. Circular Wait", sub: "P1->P2->...->P1 cycle", accent: "#161614" },
    ],
    summary: "<strong>Deadlock occurs IFF all 4 Coffman conditions hold simultaneously.</strong> In real software engineering, the #1 practical fix is breaking <strong>Circular Wait</strong> via <strong>Lock Ordering</strong> (always acquire locks in ascending resource ID order).",
    tableHeaders: ["Strategy", "How It Works"],
    tableRows: [
      ["Prevention", "Break 1 of the 4 conditions (e.g., global lock ordering breaks Circular Wait)."],
      ["Avoidance (Banker's Algo)", "Simulate allocation before granting; only allow if system stays in a Safe State."],
      ["Detection & Recovery", "Run cycle detection on Wait-For Graph; kill/rollback a victim process."],
      ["Ostrich Algorithm", "Ignore rare deadlocks (used by Linux/Windows kernels for performance!)."],
    ],
    code: `// Break Circular Wait: Always lock smaller ID first!
Account first = a.id < b.id ? a : b;
Account second = a.id < b.id ? b : a;
synchronized (first) { synchronized (second) { transfer(a, b, amt); } }`,
    qa: [
      { q: "Deadlock vs Livelock vs Starvation?", a: "Deadlock = threads blocked forever waiting on each other. Livelock = threads actively changing state in response to each other without making progress. Starvation = a thread never gets CPU/lock due to unfair scheduling." }
    ],
  },
  {
    id: "cs-os-sync",
    group: "2. Operating Systems Cheat Sheets",
    eyebrow: "OS 04 — CONCURRENCY PRIMITIVES",
    title: "Mutex, Semaphore & Monitors",
    subtitle: "Distinguish ownership-based Mutexes from signaling Semaphores and know when Spinlocks beat blocking locks.",
    tag: "SYNC",
    boxes: [
      { title: "Mutex", sub: "Lock with Ownership (1)", accent: "#161614" },
      { title: "Semaphore", sub: "Counter Signal (N slots)", accent: "#2563eb" },
      { title: "Spinlock", sub: "Busy-Wait (Tiny CS)", accent: "#d97706" },
    ],
    summary: "<strong>Golden Distinction:</strong> A <strong>Mutex</strong> has <em>ownership</em>—only the thread that locked it can unlock it. A <strong>Semaphore</strong> is a <em>signaling counter</em> (<code>wait()/P</code> decrements, <code>signal()/V</code> increments)—Thread A can signal Thread B!",
    tableHeaders: ["Primitive", "Ownership?", "Use Case"],
    tableRows: [
      ["Mutex", "Yes (locking thread unlocks)", "Protecting a critical section (mutual exclusion)."],
      ["Counting Semaphore", "No (any thread can signal)", "Limiting pool concurrency (e.g., max 10 DB connections) or Producer-Consumer."],
      ["Spinlock", "Yes (busy-loops CPU)", "Very short kernel critical sections (< context-switch cost) on multi-core CPUs."],
      ["Monitor", "Language construct (Java synchronized)", "Combines Mutex + Condition Variables cleanly."],
    ],
    code: `// Producer-Consumer with 2 Semaphores + 1 Mutex
Semaphore emptySlots = new Semaphore(N), fullSlots = new Semaphore(0);
// Producer: emptySlots.acquire() -> lock -> push -> unlock -> fullSlots.release()
// Consumer: fullSlots.acquire()  -> lock -> pop  -> unlock -> emptySlots.release()`,
    qa: [
      { q: "Why not use a Spinlock on a single-core CPU?", a: "If Thread A holds the lock and Thread B spins on the same single core, Thread B burns 100% CPU preventing Thread A from ever running to release the lock!" }
    ],
  },
  {
    id: "cs-os-memory",
    group: "2. Operating Systems Cheat Sheets",
    eyebrow: "OS 05 — VIRTUAL MEMORY & PAGING",
    title: "Virtual Memory, Paging & TLB",
    subtitle: "Understand virtual-to-physical address translation, TLB caching, Page Faults, and Thrashing.",
    tag: "MEMORY",
    boxes: [
      { title: "Virtual Addr", sub: "[Page # | Offset]", accent: "#2563eb" },
      { title: "TLB (Hardware Cache)", sub: "Hit: ~1ns (99% hit)", accent: "#059669" },
      { title: "Page Table -> RAM", sub: "Miss -> Disk Page Fault", accent: "#161614" },
    ],
    summary: "<strong>Virtual Memory</strong> gives every process the illusion of huge contiguous RAM while eliminating external fragmentation via fixed-size <strong>4KB Pages</strong>. <strong>Thrashing</strong> occurs when working sets exceed RAM and the OS spends >90% time swapping pages to disk.",
    tableHeaders: ["Term", "Interview Definition"],
    tableRows: [
      ["TLB", "Fast associative hardware cache storing recent Virtual Page -> Physical Frame mappings."],
      ["Page Fault", "Trap to OS when requested page isn't in RAM -> OS loads it from disk swap."],
      ["Internal vs External Frag", "Paging has tiny Internal frag (last page); Segmentation suffers External frag."],
      ["Belady's Anomaly", "In FIFO page replacement, giving MORE RAM frames can weirdly cause MORE page faults! (LRU never suffers this.)"],
    ],
    code: `// Effective Access Time (EAT) with 98% TLB hit rate:
// TLB = 1ns, RAM = 100ns
// EAT = 0.98 * (1 + 100) + 0.02 * (1 + 100 + 100) = 103 ns (nearly 1x RAM!)`,
    qa: [
      { q: "How does Linux copy memory efficiently on fork()?", a: "Copy-on-Write (CoW): parent and child share the exact same physical pages marked read-only; a page is copied only when one of them writes to it." }
    ],
  },

  /* ==================== 3. COMPUTER NETWORKS (5 CHAPTERS) ==================== */
  {
    id: "cs-cn-osi",
    group: "3. Computer Networks Cheat Sheets",
    eyebrow: "CN 01 — LAYERED ARCHITECTURE",
    title: "OSI vs TCP/IP Layers",
    subtitle: "Know every layer's responsibility, PDU unit, and real-world protocols for rapid network troubleshooting.",
    tag: "NETWORKING",
    boxes: [
      { title: "L7 Application", sub: "HTTP, DNS, SMTP, gRPC", accent: "#2563eb" },
      { title: "L4 Transport", sub: "TCP / UDP (Ports)", accent: "#059669" },
      { title: "L3 Network", sub: "IP, ICMP, BGP (Routers)", accent: "#d97706" },
      { title: "L2 Data Link", sub: "Ethernet, MAC, ARP", accent: "#161614" },
    ],
    summary: "Mnemonic (Bottom→Top): <em><strong>P</strong>lease <strong>D</strong>o <strong>N</strong>ot <strong>T</strong>hrow <strong>S</strong>ausage <strong>P</strong>izza <strong>A</strong>way</em> (Physical, Data Link, Network, Transport, Session, Presentation, Application).",
    tableHeaders: ["Layer", "PDU", "Key Protocols / Devices"],
    tableRows: [
      ["L7 Application", "Data", "HTTP/HTTPS, DNS, SSH, WebSockets, L7 Load Balancer (NGINX/ALB)"],
      ["L4 Transport", "Segment / Datagram", "TCP, UDP, QUIC, Port numbers, L4 Load Balancer (NLB)"],
      ["L3 Network", "Packet", "IPv4/IPv6, ICMP (ping), BGP, NAT, Routers"],
      ["L2 Data Link", "Frame", "Ethernet, Wi-Fi, MAC addresses, ARP, Switches"],
    ],
    code: `// Encapsulation going DOWN the sender stack:
// [Data] -> [TCP Hdr | Data] -> [IP Hdr | TCP | Data] -> [MAC Hdr | IP | TCP | Data | FCS]`,
    qa: [
      { q: "Why do we need BOTH IP addresses (L3) and MAC addresses (L2)?", a: "IP routes packets globally end-to-end across networks (like a mailing address); MAC delivers frames hop-by-hop across a single local LAN link." }
    ],
  },
  {
    id: "cs-cn-tcp-udp",
    group: "3. Computer Networks Cheat Sheets",
    eyebrow: "CN 02 — TRANSPORT LAYER",
    title: "TCP vs UDP & 3-Way Handshake",
    subtitle: "Master reliable ordered delivery, 3-way handshake, flow vs congestion control, and when UDP wins.",
    tag: "TCP / UDP",
    boxes: [
      { title: "1. SYN (seq=x)", sub: "Client -> Server", accent: "#2563eb" },
      { title: "2. SYN-ACK", sub: "seq=y, ack=x+1", accent: "#059669" },
      { title: "3. ACK (ack=y+1)", sub: "Connection ESTABLISHED", accent: "#161614" },
    ],
    summary: "<strong>Flow Control</strong> (Receiver Window <code>rwnd</code>) prevents a fast sender from overwhelming a slow receiver. <strong>Congestion Control</strong> (<code>cwnd</code>: Slow Start → Congestion Avoidance → AIMD halving on packet loss) prevents overwhelming the network routers!",
    tableHeaders: ["Feature", "TCP", "UDP"],
    tableRows: [
      ["Reliability", "Guaranteed delivery, ordered, retries", "Best-effort, may drop/reorder"],
      ["Header Overhead", "20–60 bytes + 3-way handshake", "Tiny 8 bytes, 0-RTT connectionless"],
      ["Use Cases", "HTTP/1.1 & 2, Databases, Email, SSH", "Video calls (WebRTC), Gaming, DNS, HTTP/3 (QUIC)"],
    ],
    code: `// 4-Way Connection Teardown:
// Client -> FIN -> Server -> ACK -> Server -> FIN -> Client -> ACK (TIME_WAIT 2*MSL)
// Why TIME_WAIT? Ensures delayed duplicate packets die & final ACK arrives!`,
    qa: [
      { q: "Why is TCP handshake 3-way instead of 2-way?", a: "Both sides must verify TWO-WAY reachability and synchronize their initial sequence numbers (ISN). A 2-way handshake wouldn't let the server know the client received its SYN-ACK." }
    ],
  },
  {
    id: "cs-cn-http",
    group: "3. Computer Networks Cheat Sheets",
    eyebrow: "CN 03 — WEB PROTOCOLS",
    title: "HTTP/1.1 → HTTP/2 → HTTP/3",
    subtitle: "Understand how HTTP evolved to crush Head-of-Line blocking, plus REST status codes & idempotency.",
    tag: "HTTP",
    boxes: [
      { title: "HTTP/1.1", sub: "Text, 1 req/conn (HOL)", accent: "#d97706" },
      { title: "HTTP/2", sub: "Binary Multiplexed TCP", accent: "#2563eb" },
      { title: "HTTP/3 (QUIC)", sub: "UDP + 0-RTT (No TCP HOL)", accent: "#059669" },
    ],
    summary: "<strong>HTTP/2</strong> solved HTTP-level Head-of-Line blocking via binary multiplexing over 1 TCP socket—but 1 lost TCP packet still stalls ALL streams! <strong>HTTP/3 (QUIC)</strong> moves streams onto <strong>UDP</strong> with built-in TLS 1.3 so packet loss only stalls that single stream.",
    tableHeaders: ["Status Code", "Meaning (Interview Essentials)"],
    tableRows: [
      ["200 / 201 / 204", "OK / Created / No Content"],
      ["301 / 302 / 304", "Perm Redirect / Temp Redirect / Not Modified (ETag cache hit)"],
      ["400 / 401 / 403 / 404 / 429", "Bad Req / Unauthenticated / Forbidden / Not Found / Rate Limited"],
      ["500 / 502 / 503 / 504", "Internal Error / Bad Gateway / Unavailable / Gateway Timeout"],
    ],
    code: `// Idempotency Cheat Sheet:
// GET, PUT, DELETE -> Idempotent (calling 5x has same state as 1x)
// POST             -> NOT idempotent (use Idempotency-Key header!)`,
    qa: [
      { q: "401 Unauthorized vs 403 Forbidden?", a: "401 means 'Who are you?' (missing/invalid auth token — Authentication). 403 means 'I know who you are, but you don't have permission' (Authorization)." }
    ],
  },
  {
    id: "cs-cn-tls",
    group: "3. Computer Networks Cheat Sheets",
    eyebrow: "CN 04 — SECURITY & ENCRYPTION",
    title: "HTTPS & TLS 1.3 Handshake",
    subtitle: "How browsers establish an encrypted tunnel in 1-RTT using Asymmetric key exchange + fast Symmetric AES.",
    tag: "TLS 1.3",
    boxes: [
      { title: "1. ClientHello", sub: "TLS 1.3 + KeyShare", accent: "#2563eb" },
      { title: "2. ServerHello + Cert", sub: "CA Verified + KeyShare", accent: "#059669" },
      { title: "3. Symmetric AES-GCM", sub: "Fast Encrypted Traffic", accent: "#161614" },
    ],
    summary: "<strong>Why both Asymmetric AND Symmetric?</strong> Asymmetric crypto (RSA/ECDHE) solves key distribution securely over an untrusted network but is ~1000x slower. So TLS uses Asymmetric ECDHE once during the handshake to agree on a shared session key, then switches to blazing-fast <strong>Symmetric AES-GCM</strong> for all data!",
    tableHeaders: ["Property", "How HTTPS Guarantees It"],
    tableRows: [
      ["Confidentiality", "Symmetric AES-256-GCM encryption of all HTTP payloads."],
      ["Integrity", "AEAD / MAC authentication tags detect any mid-flight tampering."],
      ["Authenticity", "Server X.509 Certificate signed by a trusted Root CA in your OS/Browser."],
      ["Forward Secrecy", "TLS 1.3 mandates ephemeral ECDHE keys — stolen server private key cannot decrypt past traffic."],
    ],
    code: `// TLS 1.2 took 2-RTT before sending HTTP data.
// TLS 1.3 cuts handshake to 1-RTT (and 0-RTT on session resumption)!`,
    qa: [
      { q: "How does a browser verify the server's SSL certificate isn't fake?", a: "It verifies the digital signature chain up to a pre-installed Root CA certificate and checks the domain name (SAN) and expiry date." }
    ],
  },
  {
    id: "cs-cn-google",
    group: "3. Computer Networks Cheat Sheets",
    eyebrow: "CN 05 — THE CLASSIC INTERVIEW QUESTION",
    title: "What Happens on google.com?",
    subtitle: "The complete end-to-end networking journey from typing a URL to rendering pixels on screen.",
    tag: "END-TO-END",
    boxes: [
      { title: "1. DNS + ARP", sub: "Domain -> IP -> Router MAC", accent: "#7c3aed" },
      { title: "2. TCP + TLS 1.3", sub: "3-Way + Encrypted Tunnel", accent: "#2563eb" },
      { title: "3. HTTP GET -> LB", sub: "Edge CDN / Server -> HTML", accent: "#059669" },
      { title: "4. DOM + Paint", sub: "Parse -> CSSOM -> Pixels", accent: "#161614" },
    ],
    summary: "Hit all 6 checkpoints cleanly in an interview: <strong>(1) DNS Lookup</strong> (Browser → OS → Recursive Resolver → Root → .com TLD → Authoritative), <strong>(2) ARP</strong> (find gateway MAC), <strong>(3) TCP 3-Way Handshake</strong>, <strong>(4) TLS 1.3 Handshake</strong>, <strong>(5) HTTP GET through CDN/LB</strong>, <strong>(6) Browser DOM/CSSOM/Render Tree Paint</strong>.",
    tableHeaders: ["Protocol", "Role in the Journey"],
    tableRows: [
      ["DNS (UDP 53)", "Resolves 'google.com' -> Anycast IP (e.g. 142.250.x.x)."],
      ["NAT", "Home router rewrites your private IP (192.168.x.x) to its public IP."],
      ["ARP", "Maps local gateway IP to its L2 MAC address so Ethernet frames can leave LAN."],
      ["BGP", "Routes your IP packets across Autonomous Systems (ISPs) globally."],
    ],
    code: `URL -> DNS Cache -> (Miss: Root -> TLD -> Auth) -> IP
    -> TCP SYN/SYN-ACK/ACK -> TLS 1.3 -> HTTP/2 GET /
    -> 200 OK HTML -> Parse DOM + CSSOM -> Layout -> Paint!`,
    qa: [
      { q: "Why does DNS mostly use UDP instead of TCP?", a: "DNS queries are tiny single-packet lookups where UDP avoids TCP's 3-way handshake latency. DNS falls back to TCP for large responses (>512 bytes / DNSSEC) or zone transfers." }
    ],
  },

  /* ==================== +5 NEW DBMS (6..10) ==================== */
  {
    id: "cs-dbms-wal",
    group: "1. DBMS Cheat Sheets",
    eyebrow: "DBMS 06 — CRASH RECOVERY",
    title: "WAL, Checkpoints & ARIES",
    subtitle: "How relational databases guarantee ACID Durability & Atomicity even if power dies mid-transaction.",
    tag: "RECOVERY",
    boxes: [
      { title: "1. Append WAL", sub: "Sequential fsync() first!", accent: "#059669" },
      { title: "2. Dirty Buffer Pool", sub: "RAM page modified", accent: "#2563eb" },
      { title: "3. Checkpoint", sub: "Flush dirty pages to disk", accent: "#161614" },
    ],
    summary: "<strong>Write-Ahead Logging (WAL) Rule:</strong> Every change MUST be appended and <code>fsync()</code>'d to the sequential WAL file on disk <em>before</em> returning COMMIT or flushing random data pages. On crash, <strong>ARIES</strong> runs 3 phases: <strong>Analysis → Redo (repeat history) → Undo (rollback uncommitted)</strong>.",
    tableHeaders: ["Concept", "Role in Crash Recovery"],
    tableRows: [
      ["Redo Log", "Replays committed transactions whose dirty RAM pages weren't flushed before crash (Durability)."],
      ["Undo Log", "Reverses uncommitted transactions that wrote dirty pages to disk (Atomicity)."],
      ["Checkpoint", "Periodically flushes dirty pages so recovery doesn't replay WAL from day 1."],
      ["STEAL / NO-FORCE", "ARIES allows dirty pages to flush early (STEAL) and skips flushing on commit (NO-FORCE) for speed."],
    ],
    code: `-- Why is WAL fast?
-- Data page writes = slow random disk I/O
-- WAL writes       = blazing-fast sequential append I/O!`,
    qa: [
      { q: "Why not just flush the modified B+ Tree data page on every COMMIT?", a: "Updating scattered 4KB B+ Tree pages causes massive random disk I/O. Appending a tiny log record to a sequential WAL file is 10–100x faster." }
    ],
  },
  {
    id: "cs-dbms-optimizer",
    group: "1. DBMS Cheat Sheets",
    eyebrow: "DBMS 07 — QUERY EXECUTION PLANS",
    title: "Join Algorithms & EXPLAIN",
    subtitle: "Understand how the Cost-Based Optimizer picks Nested Loop, Hash Join, or Sort-Merge Join under the hood.",
    tag: "OPTIMIZER",
    boxes: [
      { title: "Nested Loop Join", sub: "Small outer + Indexed inner", accent: "#2563eb" },
      { title: "Hash Join", sub: "Unsorted big equi-joins", accent: "#059669" },
      { title: "Sort-Merge Join", sub: "Pre-sorted / Range joins", accent: "#161614" },
    ],
    summary: "Run <code>EXPLAIN ANALYZE</code> to inspect actual vs estimated rows, Seq Scan vs Index Scan, and Join strategy. Watch out for stale table statistics causing bad plans (fix with <code>ANALYZE table</code>).",
    tableHeaders: ["Join Algorithm", "Complexity", "When Optimizer Picks It"],
    tableRows: [
      ["Nested Loop Join", "O(N * log M) w/ index", "Tiny outer table + indexed inner join key."],
      ["Hash Join", "O(N + M)", "Large unsorted tables with equality (=) join; builds hash table on smaller table."],
      ["Sort-Merge Join", "O(N log N + M log M)", "Inputs already sorted by index or non-equality / ordered output needed."],
    ],
    code: `EXPLAIN ANALYZE
SELECT u.name, o.total FROM users u JOIN orders o ON u.id = o.user_id
WHERE u.country = 'IN'; -- Look for 'Index Scan' vs 'Seq Scan'!`,
    qa: [
      { q: "Why does Hash Join NOT work for 'ON a.time < b.time'?", a: "Hash tables only support exact equality lookups (=). Range joins (<, >, BETWEEN) require Nested Loop or Sort-Merge Join." }
    ],
  },
  {
    id: "cs-dbms-keys-views",
    group: "1. DBMS Cheat Sheets",
    eyebrow: "DBMS 08 — KEYS & VIEWS",
    title: "SQL Keys & Materialized Views",
    subtitle: "Distinguish Superkey, Candidate, Primary, Surrogate keys, and Virtual vs Materialized Views.",
    tag: "KEYS & VIEWS",
    boxes: [
      { title: "Superkey", sub: "Any unique col subset", accent: "#7c3aed" },
      { title: "Candidate Key", sub: "Minimal Superkey", accent: "#2563eb" },
      { title: "Primary / Foreign", sub: "Chosen ID + Ref Integrity", accent: "#059669" },
    ],
    summary: "<strong>View</strong> = saved virtual SQL query (re-runs on every SELECT, 0 storage). <strong>Materialized View</strong> = precomputed query result persisted on disk (instant reads for analytics dashboards, requires periodic <code>REFRESH</code>).",
    tableHeaders: ["Key / Object", "Definition"],
    tableRows: [
      ["Superkey vs Candidate Key", "Candidate Key is a MINIMAL Superkey (removing any column breaks uniqueness)."],
      ["Natural vs Surrogate Key", "Natural = real-world (email/SSN, can change); Surrogate = synthetic (BIGINT/UUID, preferred)."],
      ["ON DELETE CASCADE", "Automatically deletes child rows when referenced parent row is deleted."],
      ["Materialized View", "Disk-cached aggregation refreshed via CONCURRENTLY or cron/CDC."],
    ],
    code: `CREATE MATERIALIZED VIEW daily_sales AS
SELECT date_trunc('day', created_at) AS day, SUM(amount) FROM orders GROUP BY 1;
REFRESH MATERIALIZED VIEW CONCURRENTLY daily_sales;`,
    qa: [
      { q: "UUIDv4 vs BIGINT Auto-Increment / UUIDv7 as Primary Key?", a: "Random UUIDv4 causes B+ Tree page splits and fragmentation on inserts. Sequential BIGINT or time-ordered UUIDv7 keeps B+ Tree appends fast." }
    ],
  },
  {
    id: "cs-dbms-nosql",
    group: "1. DBMS Cheat Sheets",
    eyebrow: "DBMS 09 — POLYGLOT PERSISTENCE",
    title: "SQL vs NoSQL Data Models",
    subtitle: "Choose the right database family (Relational, Key-Value, Document, Wide-Column, Graph) with clear trade-offs.",
    tag: "NOSQL",
    boxes: [
      { title: "Relational (SQL)", sub: "ACID, Joins (Postgres)", accent: "#2563eb" },
      { title: "Document / KV", sub: "MongoDB / Redis", accent: "#059669" },
      { title: "Wide-Column / Graph", sub: "Cassandra / Neo4j", accent: "#161614" },
    ],
    summary: "Default to <strong>SQL (Postgres)</strong> for structured relational data & ACID transactions. Reach for <strong>NoSQL</strong> when you need sub-ms KV caching (Redis), flexible nested catalogs (MongoDB), massive write-heavy time-series/chat logs (Cassandra), or deep multi-hop social graphs (Neo4j).",
    tableHeaders: ["DB Family", "Examples", "Ideal Workload"],
    tableRows: [
      ["Relational (RDBMS)", "PostgreSQL, MySQL", "Payments, Orders, Inventory — strong ACID & complex JOINs."],
      ["Key-Value", "Redis, DynamoDB", "Sessions, Caching, Rate Limits, Shopping Carts."],
      ["Document", "MongoDB, Firestore", "Product catalogs, CMS, rapidly evolving JSON schemas."],
      ["Wide-Column", "Cassandra, HBase, ScyllaDB", "Write-heavy chat history, IoT telemetry, activity logs."],
      ["Graph", "Neo4j, Amazon Neptune", "Fraud rings, 3-hop LinkedIn/social friend recommendations."],
    ],
    code: `// Interview Rule: Never say "NoSQL is faster than SQL"!
// Say: "Cassandra's LSM-Tree + leaderless partitioning scales writes
// horizontally, trading off multi-row ACID joins."`,
    qa: [
      { q: "When is a Graph DB better than SQL JOINs?", a: "When traversing variable-depth multi-hop relationships (e.g., friends-of-friends-of-friends or fraud networks), where SQL requires expensive recursive CTEs." }
    ],
  },
  {
    id: "cs-dbms-pooling",
    group: "1. DBMS Cheat Sheets",
    eyebrow: "DBMS 10 — PRODUCTION SCALING",
    title: "Connection Pooling & Partitioning",
    subtitle: "Why 10,000 raw app connections crash Postgres—and how PgBouncer & Table Partitioning keep DBs fast.",
    tag: "PROD DB",
    boxes: [
      { title: "100 App Pods", sub: "10,000 concurrent reqs", accent: "#2563eb" },
      { title: "Connection Pooler", sub: "PgBouncer / HikariCP (50)", accent: "#059669" },
      { title: "Partitioned Postgres", sub: "Range by Month (Pruning)", accent: "#161614" },
    ],
    summary: "Each PostgreSQL connection spawns an OS process (~5–10MB RAM + context-switch contention). A <strong>Connection Pool</strong> (HikariCP / PgBouncer in Transaction Mode) multiplexes thousands of app requests over ~50 warm DB connections. <strong>Table Partitioning</strong> splits giant tables by date so old partitions drop instantly and queries prune unused chunks.",
    tableHeaders: ["Technique", "Why It Matters"],
    tableRows: [
      ["Connection Pool (HikariCP)", "Reuses open TCP/TLS DB connections; avoids 20ms handshake per query."],
      ["PgBouncer Transaction Mode", "Returns DB connection to pool the instant COMMIT finishes (10x concurrency)."],
      ["Declarative Partitioning", "Split 1B-row table by month -> Partition Pruning scans 1 month + DROP PARTITION is O(1)."],
    ],
    code: `-- Optimal DB pool size formula (HikariCP / PostgreSQL):
-- connections = (core_count * 2) + effective_spindle_count
-- Usually 20–50 connections beats 500 connections due to CPU thrashing!`,
    qa: [
      { q: "Table Partitioning vs Sharding?", a: "Partitioning splits a table into smaller chunks on the SAME database server (improves index fit & pruning). Sharding distributes chunks across MULTIPLE independent servers." }
    ],
  },

  /* ==================== +5 NEW OS (6..10) ==================== */
  {
    id: "cs-os-ipc",
    group: "2. Operating Systems Cheat Sheets",
    eyebrow: "OS 06 — INTER-PROCESS COMMUNICATION",
    title: "IPC (Pipes, Shared Mem, Sockets)",
    subtitle: "Compare every OS mechanism for passing data between isolated processes—and why Shared Memory is fastest.",
    tag: "IPC",
    boxes: [
      { title: "Pipes / FIFO", sub: "Unidirectional Byte Stream", accent: "#2563eb" },
      { title: "Shared Memory (mmap)", sub: "Zero-Copy Fastest IPC!", accent: "#059669" },
      { title: "Unix / TCP Sockets", sub: "Bi-directional Local/Net", accent: "#161614" },
    ],
    summary: "<strong>Shared Memory (<code>shmget</code> / <code>mmap</code>)</strong> is the fastest IPC because once the OS maps the same physical frames into both processes' page tables, data transfers require <strong>zero kernel copies</strong> (just synchronize with a Semaphore/Mutex!).",
    tableHeaders: ["IPC Mechanism", "Speed", "Key Trait"],
    tableRows: [
      ["Anonymous Pipe", "Medium (2 kernel copies)", "Parent-child only, unidirectional (e.g. ls | grep)."],
      ["Shared Memory (mmap)", "Fastest (0 kernel copies)", "Processes read/write same RAM; requires explicit Mutex/Semaphore sync."],
      ["Message Queue", "Medium", "Structured typed messages persisted in kernel buffer."],
      ["Unix Domain Socket", "Fast (skips TCP/IP stack)", "Full-duplex local IPC (used by Docker daemon & local Postgres)."],
    ],
    code: `// Shared Memory requires 0 syscalls after initial mmap() setup,
// whereas Pipes/Sockets copy: UserA -> Kernel Buffer -> UserB.`,
    qa: [
      { q: "Why isn't Shared Memory used for everything if it's fastest?", a: "It only works on the same physical machine and offers zero built-in synchronization—bugs can corrupt another process's memory." }
    ],
  },
  {
    id: "cs-os-alloc-gc",
    group: "2. Operating Systems Cheat Sheets",
    eyebrow: "OS 07 — MEMORY ALLOCATORS & GC",
    title: "Stack vs Heap, Slab & GC",
    subtitle: "Understand Stack frame speed vs Heap fragmentation, Kernel Slab/Buddy allocators, and Generational GC.",
    tag: "ALLOCATION",
    boxes: [
      { title: "Stack (LIFO)", sub: "O(1) ptr bump, per-thread", accent: "#059669" },
      { title: "Heap (malloc/new)", sub: "Shared, fragmented, GC/free", accent: "#d97706" },
      { title: "Generational GC", sub: "Young (Eden) -> Old Gen", accent: "#161614" },
    ],
    summary: "<strong>Stack</strong> allocation is a single CPU instruction (move stack pointer) and auto-freed on function return. <strong>Heap</strong> allows dynamic lifetimes across threads but suffers fragmentation and requires manual <code>free()</code> or Garbage Collection.",
    tableHeaders: ["Allocator / GC", "How It Works"],
    tableRows: [
      ["Buddy Allocator", "Splits RAM in powers of 2 (64KB->32KB->16KB); fast coalescing of free neighbors."],
      ["Slab Allocator (Linux)", "Caches pre-sized kernel objects (inodes, task_structs) with 0 internal fragmentation."],
      ["Generational GC (JVM)", "Most objects die young! Minor GC cleans Young Gen fast; survivors promote to Old Gen."],
      ["G1GC / ZGC", "Concurrent low-pause collectors targeting <10ms Stop-The-World pauses."],
    ],
    code: `// Memory Leak in GC languages (Java/JS):
// Unbounded static Map / forgotten event listeners keep strong GC roots alive!`,
    qa: [
      { q: "What causes a StackOverflowError vs OutOfMemoryError?", a: "StackOverflowError = unbounded recursion exhausting the thread's fixed stack (~1MB). OutOfMemoryError = Heap exhausted or memory leak." }
    ],
  },
  {
    id: "cs-os-filesystems",
    group: "2. Operating Systems Cheat Sheets",
    eyebrow: "OS 08 — STORAGE & FILE SYSTEMS",
    title: "Inodes, Page Cache & Zero-Copy",
    subtitle: "How Linux stores files via Inodes, accelerates reads with Page Cache, and streams Kafka/NGINX via Zero-Copy.",
    tag: "FILESYSTEM",
    boxes: [
      { title: "Directory Entry", sub: "filename -> Inode #", accent: "#2563eb" },
      { title: "Inode Metadata", sub: "perms, size, block ptrs", accent: "#161614" },
      { title: "Zero-Copy sendfile()", sub: "Disk -> PageCache -> NIC", accent: "#059669" },
    ],
    summary: "An <strong>Inode</strong> stores all file metadata (owner, permissions, timestamps, data block pointers)—NOT the filename! A <strong>Hard Link</strong> points another filename to the same Inode (incrementing link count); a <strong>Symlink</strong> stores a path string and breaks if target moves.",
    tableHeaders: ["Concept", "Why Systems Engineers Love It"],
    tableRows: [
      ["Hard Link vs Symlink", "Hard link shares Inode (survives rename/delete of original); Symlink crosses filesystems."],
      ["OS Page Cache", "Linux uses free RAM to cache disk blocks (Kafka relies heavily on Page Cache!)."],
      ["Zero-Copy (sendfile)", "Transfers Disk -> Kernel Page Cache -> NIC directly, skipping 2 user-space copies + switches."],
      ["Journaling (ext4)", "Logs metadata ops before applying so power loss never corrupts the filesystem tree."],
    ],
    code: `// Standard read()+write(): 4 context switches + 4 data copies (2 CPU copies)
// Zero-Copy sendfile():    2 context switches + 0 CPU copies (DMA straight to NIC!)`,
    qa: [
      { q: "Why is Kafka so fast even though it writes every message to disk?", a: "Sequential disk appends + OS Page Cache + Zero-Copy sendfile() directly from Page Cache to the network socket." }
    ],
  },
  {
    id: "cs-os-syscalls",
    group: "2. Operating Systems Cheat Sheets",
    eyebrow: "OS 09 — KERNEL ARCHITECTURE",
    title: "Syscalls, Ring 0/3 & fork()",
    subtitle: "Understand User Mode vs Kernel Mode protection rings, interrupts, and Zombie vs Orphan processes.",
    tag: "KERNEL",
    boxes: [
      { title: "User Mode (Ring 3)", sub: "Restricted app code", accent: "#2563eb" },
      { title: "TRAP / Syscall", sub: "Context switch to kernel", accent: "#d97706" },
      { title: "Kernel Mode (Ring 0)", sub: "Full hardware / I/O access", accent: "#161614" },
    ],
    summary: "Apps run in restricted <strong>User Mode (Ring 3)</strong> so buggy code cannot corrupt hardware or other processes. To read disk/network, the app triggers a <strong>System Call</strong> (trap instruction) switching CPU into privileged <strong>Kernel Mode (Ring 0)</strong>.",
    tableHeaders: ["Process Concept", "Exact Definition"],
    tableRows: [
      ["fork() + exec()", "fork() clones process (via Copy-on-Write); exec() replaces address space with new binary."],
      ["Zombie Process", "Child exited, but parent hasn't called wait() yet -> entry stays in process table (no RAM, holds PID)."],
      ["Orphan Process", "Parent died first -> child is immediately adopted by PID 1 (init / systemd)."],
      ["Interrupt vs Trap", "Interrupt = async hardware event (NIC packet, timer); Trap = sync software syscall/exception."],
    ],
    code: `// Why can't you kill -9 a Zombie process?
// Because it's ALREADY dead! You must reap it via wait() or kill its parent.`,
    qa: [
      { q: "What is the cost of a System Call?", a: "Saving user registers, switching CPU privilege Ring 3 -> Ring 0, potential KPTI page-table switch (Spectre/Meltdown mitigation), and cache pollution (~100–500ns)." }
    ],
  },
  {
    id: "cs-os-epoll",
    group: "2. Operating Systems Cheat Sheets",
    eyebrow: "OS 10 — HIGH-CONCURRENCY I/O",
    title: "I/O Multiplexing & epoll",
    subtitle: "How NGINX, Redis, and Node.js handle 100,000+ concurrent connections on a single thread using epoll.",
    tag: "EPOLL / C10K",
    boxes: [
      { title: "100k Sockets", sub: "Non-blocking FDs", accent: "#2563eb" },
      { title: "epoll (RB-Tree)", sub: "O(1) Ready-List Callback", accent: "#059669" },
      { title: "Event Loop Thread", sub: "Processes ONLY active FDs", accent: "#161614" },
    ],
    summary: "Thread-per-connection dies at ~10k connections (C10K problem) due to RAM & context-switch thrashing. <code>select()</code>/<code>poll()</code> scan ALL FDs in <strong>O(N)</strong> on every wake. Linux <strong><code>epoll</code></strong> registers FDs once in a kernel Red-Black Tree and returns ONLY the ready sockets in <strong>O(1)</strong>!",
    tableHeaders: ["Mechanism", "Complexity", "Limit / Notes"],
    tableRows: [
      ["Blocking Thread-per-Conn", "1 thread / socket", "Explodes RAM & CPU context switches past ~5–10k conns."],
      ["select() / poll()", "O(N) scan per call", "Copies full FD array to kernel every time; select capped at 1024 FDs."],
      ["epoll (Linux) / kqueue (BSD)", "O(1) per ready event", "Kernel callback pushes ready FDs to ready-list (powers NGINX, Redis, Netty)."],
      ["io_uring (Modern Linux)", "Zero-syscall async ring", "Shared submission/completion ring buffers for ultra-low-latency async I/O."],
    ],
    code: `// Level-Triggered (default): notifies as long as buffer has unread data
// Edge-Triggered (EPOLLET):  notifies ONCE when new data arrives (must drain loop!)`,
    qa: [
      { q: "Why is Redis single-threaded yet handles 100k+ QPS?", a: "All operations are in-memory (nanoseconds) + epoll event loop multiplexes tens of thousands of non-blocking sockets with zero lock contention." }
    ],
  },

  /* ==================== +5 NEW CN (6..10) ==================== */
  {
    id: "cs-cn-subnetting",
    group: "3. Computer Networks Cheat Sheets",
    eyebrow: "CN 06 — IP ADDRESSING & ROUTING",
    title: "IPv4, IPv6 & CIDR Subnetting",
    subtitle: "Calculate subnet sizes instantly from CIDR prefixes, know RFC 1918 private ranges, and understand BGP routing.",
    tag: "CIDR / IP",
    boxes: [
      { title: "CIDR /24", sub: "2^(32-24) = 256 IPs", accent: "#2563eb" },
      { title: "RFC 1918 Private", sub: "10.x / 172.16.x / 192.168.x", accent: "#059669" },
      { title: "Longest Prefix Match", sub: "Router forwarding rule", accent: "#161614" },
    ],
    summary: "<strong>CIDR Formula:</strong> A <code>/k</code> subnet has <code>2^(32 - k)</code> total IPv4 addresses (usable hosts = <code>2^(32-k) - 2</code>, reserving Network ID & Broadcast). Routers always forward using <strong>Longest Prefix Match</strong>.",
    tableHeaders: ["CIDR / Range", "Size / Purpose"],
    tableRows: [
      ["/32  |  /24  |  /16", "1 IP (single host)  |  256 IPs  |  65,536 IPs"],
      ["10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16", "Private RFC 1918 VPC/LAN ranges (not routable on public internet)."],
      ["127.0.0.1  |  0.0.0.0", "Loopback (localhost only)  |  Bind to ALL network interfaces."],
      ["IPv4 (32-bit) vs IPv6 (128-bit)", "4.3 Billion (exhausted -> NAT) vs 3.4 × 10^38 addresses."],
    ],
    code: `// Quick AWS VPC Subnetting mental math:
// VPC = 10.0.0.0/16 (65,536 IPs)
// Public Subnet AZ-1 = 10.0.1.0/24 (251 usable IPs in AWS; AWS reserves 5!)`,
    qa: [
      { q: "What is the difference between binding a server to 127.0.0.1 vs 0.0.0.0?", a: "127.0.0.1 only accepts connections from the same machine. 0.0.0.0 listens on all available network interfaces (required inside Docker containers!)." }
    ],
  },
  {
    id: "cs-cn-dns",
    group: "3. Computer Networks Cheat Sheets",
    eyebrow: "CN 07 — DOMAIN NAME SYSTEM",
    title: "DNS Records & Resolution",
    subtitle: "Know every DNS record type (A, AAAA, CNAME, MX, TXT, NS), recursive vs iterative lookups, and Anycast routing.",
    tag: "DNS",
    boxes: [
      { title: "Recursive Resolver", sub: "ISP / 8.8.8.8 / 1.1.1.1", accent: "#2563eb" },
      { title: "Root -> TLD -> Auth", sub: "Iterative hierarchy", accent: "#161614" },
      { title: "TTL Cache + Anycast", sub: "Geo-routing to nearest PoP", accent: "#059669" },
    ],
    summary: "Your laptop sends 1 <strong>Recursive</strong> query to 8.8.8.8; the resolver performs <strong>Iterative</strong> queries down the tree (<code>.</code> Root → <code>.com</code> TLD → <code>example.com</code> Authoritative) and caches the result for <code>TTL</code> seconds.",
    tableHeaders: ["Record", "Maps To"],
    tableRows: [
      ["A / AAAA", "Hostname -> IPv4 address / IPv6 address."],
      ["CNAME", "Alias domain -> another canonical domain (cannot be used on bare root apex!)."],
      ["MX", "Mail server hostname + priority for email delivery."],
      ["TXT", "Arbitrary text used for SPF/DKIM email auth & domain ownership verification."],
      ["NS / SOA", "Authoritative Name Servers / Start of Authority zone metadata."],
    ],
    code: `// DNS Load Balancing caveat:
// Clients & ISPs often ignore short TTLs and cache stale IPs!
// Always pair Geo-DNS with Anycast / L4 Load Balancers for instant failover.`,
    qa: [
      { q: "Why can't you put a CNAME on the root domain (example.com)?", a: "DNS RFC forbids CNAME from coexisting with other records (like NS/SOA) at the zone apex. Cloud providers solve this with ALIAS / ANAME flattening." }
    ],
  },
  {
    id: "cs-cn-nat-proxy",
    group: "3. Computer Networks Cheat Sheets",
    eyebrow: "CN 08 — EDGE & TRANSLATION",
    title: "NAT, Firewalls & Proxies",
    subtitle: "Understand how NAT lets billions share IPv4, plus Forward vs Reverse Proxy and Stateful Firewalls.",
    tag: "NAT / PROXY",
    boxes: [
      { title: "Forward Proxy", sub: "Hides Clients (VPN/Corp)", accent: "#2563eb" },
      { title: "NAT / PAT Router", sub: "Private IP:Port -> Public", accent: "#d97706" },
      { title: "Reverse Proxy", sub: "Protects Servers (NGINX)", accent: "#059669" },
    ],
    summary: "<strong>PAT (Port Address Translation / NAT)</strong> rewrites outbound private <code>192.168.1.5:54321</code> to public <code>203.0.113.9:40001</code> and tracks the mapping in a NAT table so return packets route back to the right laptop.",
    tableHeaders: ["Component", "Who It Sits In Front Of & Purpose"],
    tableRows: [
      ["Forward Proxy", "Sits in front of CLIENTS — content filtering, anonymity, outbound caching."],
      ["Reverse Proxy", "Sits in front of SERVERS — TLS termination, load balancing, WAF, DDoS shield, caching."],
      ["Stateless Firewall (NACL)", "Checks every packet independently against IP/Port rules (fast, needs explicit return rule)."],
      ["Stateful Firewall (AWS SG)", "Tracks active TCP connections; automatically allows return traffic."],
    ],
    code: `// NAT Traversal problem (WebRTC / P2P):
// Two devices behind separate NATs use STUN (discover public IP:port)
// and TURN (relay fallback) to establish peer-to-peer media!`,
    qa: [
      { q: "Forward Proxy vs Reverse Proxy in 1 sentence?", a: "A Forward Proxy acts on behalf of clients (the server doesn't know the real client); a Reverse Proxy acts on behalf of servers (the client doesn't know which backend server responded)." }
    ],
  },
  {
    id: "cs-cn-security",
    group: "3. Computer Networks Cheat Sheets",
    eyebrow: "CN 09 — WEB & API SECURITY",
    title: "CORS, CSRF, XSS & JWT Auth",
    subtitle: "Defend web apps against the top OWASP attacks and know JWT stateless auth vs Server-Side Sessions.",
    tag: "WEB SEC",
    boxes: [
      { title: "XSS (Inject JS)", sub: "Fix: Escape + CSP + HttpOnly", accent: "#dc2626" },
      { title: "CSRF (Forge Req)", sub: "Fix: SameSite + CSRF Token", accent: "#d97706" },
      { title: "JWT vs Session", sub: "Stateless vs Revocable", accent: "#059669" },
    ],
    summary: "<strong>CORS</strong> is a <em>browser</em> Same-Origin security check (not a server firewall)—non-simple cross-origin requests trigger an <code>OPTIONS</code> preflight checking <code>Access-Control-Allow-Origin</code>.",
    tableHeaders: ["Attack / Auth", "How It Works & Exact Fix"],
    tableRows: [
      ["XSS (Cross-Site Scripting)", "Attacker injects malicious JS into page -> steals localStorage. Fix: Escape HTML, CSP, HttpOnly cookies."],
      ["CSRF (Cross-Site Req Forgery)", "Evil site tricks browser into auto-sending your session cookie. Fix: SameSite=Lax/Strict + CSRF token."],
      ["SQL Injection", "Untrusted input alters SQL query. Fix: ALWAYS use Parameterized Queries / Prepared Statements."],
      ["JWT vs Stateful Session", "JWT = stateless (fast, hard to revoke early -> use short 15m TTL + Refresh Token). Session = instant Redis revoke."],
    ],
    code: `Set-Cookie: sid=abc123; HttpOnly; Secure; SameSite=Lax; Path=/
// HttpOnly blocks JS (XSS) | Secure = HTTPS only | SameSite blocks CSRF!`,
    qa: [
      { q: "Where should you store auth tokens in a browser — localStorage or HttpOnly Cookie?", a: "HttpOnly + Secure + SameSite cookies! Any XSS script can steal tokens from localStorage, whereas JavaScript cannot read HttpOnly cookies." }
    ],
  },
  {
    id: "cs-cn-sockets",
    group: "3. Computer Networks Cheat Sheets",
    eyebrow: "CN 10 — PRODUCTION NETWORKING",
    title: "Keep-Alive, Nagle & Circuit Breakers",
    subtitle: "Eliminate tail-latency spikes in microservice networks with connection reuse, TCP_NODELAY, and resilience patterns.",
    tag: "RESILIENCE",
    boxes: [
      { title: "HTTP Keep-Alive", sub: "Reuse TCP+TLS sockets", accent: "#059669" },
      { title: "TCP_NODELAY", sub: "Disable Nagle 40ms stall", accent: "#2563eb" },
      { title: "Circuit Breaker", sub: "Closed -> Open -> Half-Open", accent: "#dc2626" },
    ],
    summary: "Creating a new TCP+TLS connection per microservice call wastes 2–3 RTTs! Use <strong>HTTP Keep-Alive connection pools</strong>, set <strong><code>TCP_NODELAY</code></strong> to avoid Nagle + Delayed-ACK 40ms stalls, and protect downstreams with <strong>Exponential Backoff + Jitter</strong> and <strong>Circuit Breakers</strong>.",
    tableHeaders: ["Pattern", "What Problem It Solves"],
    tableRows: [
      ["HTTP Keep-Alive", "Reuses persistent TCP socket for multiple HTTP requests (saves SYN + TLS overhead)."],
      ["TCP_NODELAY", "Disables Nagle's buffering so small RPC packets flush immediately (no 40ms delay)."],
      ["Exponential Backoff + Jitter", "Randomizes retry delays so 10k failing clients don't create a synchronized retry storm."],
      ["Circuit Breaker", "Trips OPEN after error threshold -> fails fast (0ms) so a dying downstream can recover."],
    ],
    code: `// Retry with Full Jitter (AWS Architecture Best Practice):
sleep = random(0, min(cap, base * 2^attempt));`,
    qa: [
      { q: "Why is Jitter mandatory on top of Exponential Backoff?", a: "Without random jitter, 10,000 clients that failed at t=0 all retry simultaneously at t=1s, t=2s, t=4s—creating repeated Thundering Herd spikes." }
    ],
  },
];

export function createCsTopicConcept(ctx, topic) {
  let highlightIdx = 0;

  function render() {
    const svg = createSvg(ctx.stageContainer);
    const n = topic.boxes.length;
    const boxW = Math.min(205, Math.floor(840 / n) - 24);
    const gap = 28;
    const totalW = n * boxW + (n - 1) * gap;
    const startX = (960 - totalW) / 2;

    const head = el("text", { x: 480, y: 65, "text-anchor": "middle", class: "svg-label", "font-size": 15 });
    head.textContent = `${topic.title} — Quick Visual Architecture`;
    svg.appendChild(head);

    topic.boxes.forEach((b, i) => {
      const x = startX + i * (boxW + gap);
      const isAct = i === highlightIdx;
      const g = drawBox(svg, {
        x,
        y: 145,
        w: boxW,
        h: 105,
        title: b.title,
        sub: b.sub,
        dark: isAct,
        accent: b.accent || "#161614",
        clickable: true,
      });
      g.addEventListener("click", () => { highlightIdx = i; render(); });
      if (i < n - 1) {
        svg.appendChild(el("line", { x1: x + boxW + 4, y1: 198, x2: x + boxW + gap - 4, y2: 198, stroke: "#161614", "stroke-width": 1.8, "marker-end": "url(#arrow-ink)" }));
      }
    });

    // Bottom takeaway strip inside canvas
    svg.appendChild(el("rect", { x: 90, y: 310, width: 780, height: 54, rx: 6, fill: "#ffffff", stroke: "#c4bfb2", "stroke-width": 1.3 }));
    const note = el("text", { x: 480, y: 342, "text-anchor": "middle", fill: "#161614", "font-family": "var(--font-mono)", "font-size": 12, "font-weight": 600 });
    note.textContent = `Selected: ${topic.boxes[highlightIdx].title}  —  ${topic.boxes[highlightIdx].sub}`;
    svg.appendChild(note);

    setMetrics(ctx, [
      { label: "Subject", value: topic.tag, tone: "cobalt" },
      { label: "Key Rows", value: topic.tableRows.length },
      { label: "Interview Q&A", value: topic.qa.length, tone: "emerald" },
    ]);

    ctx.guideBody.innerHTML = `
      <div class="guide-callout">${topic.summary}</div>
      <pre class="code-snippet">${topic.code.replace(/</g, "&lt;")}</pre>
    `;
  }

  function renderControls() {
    ctx.controlsBody.innerHTML = `
      <div class="control-group">
        <div class="control-row"><span class="control-label">Quick Comparison Cheat Sheet</span></div>
        <div class="lc-table">
          ${topic.tableRows
            .map(
              (row) => `
            <div class="lc-row" style="grid-template-columns: 1fr;">
              <div class="lc-main">
                <strong style="font-size:12.5px">${row[0]}</strong>
                <span class="lc-hint">${row.slice(1).join("  ·  ")}</span>
              </div>
            </div>`
            )
            .join("")}
        </div>
      </div>
    `;
  }

  return {
    id: topic.id,
    eyebrow: topic.eyebrow,
    title: topic.title,
    subtitle: topic.subtitle,
    hint: "Click any stage box or press M for full Read Mode cheat sheet & Q&A",
    legend: [{ color: "#161614", label: "Selected Stage" }, { color: "#2563eb", label: "Core Concept" }],
    experiments: [{ label: "Next Stage", run: () => { highlightIdx = (highlightIdx + 1) % topic.boxes.length; render(); } }],
    csMeta: topic,
    mount() { highlightIdx = 0; renderControls(); render(); },
    reset() { this.mount(); },
    tick() {},
  };
}

export function renderCsReadMode(container, t) {
  const escCode = t.code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  container.innerHTML = `
    <div class="read-card">
      <h2>Core Summary <span class="read-tag">${t.tag}</span></h2>
      <p class="read-prose">${t.summary}</p>
    </div>

    <div class="read-card">
      <h2>Rapid-Revision Cheat Sheet <span class="read-tag">TABLE</span></h2>
      <div class="lc-table">
        ${t.tableRows
          .map(
            (row) => `
          <div class="lc-row" style="grid-template-columns: 200px 1fr;">
            <strong style="font-size:13px">${row[0]}</strong>
            <span class="lc-hint" style="font-size:12.5px;color:var(--ink)">${row.slice(1).join("  |  ")}</span>
          </div>`
          )
          .join("")}
      </div>
    </div>

    <div class="read-card">
      <h2>Reference Snippet / Diagram <span class="read-tag">NOTES</span></h2>
      <div class="read-code-wrap">
        <button class="copy-code-btn" id="btn-copy-code">Copy</button>
        <pre class="read-code">${escCode}</pre>
      </div>
    </div>

    <div class="read-card">
      <h2>Top Interview Questions <span class="read-tag">Q&amp;A</span></h2>
      <div class="qa-list">
        ${t.qa
          .map(
            (item) => `
          <div class="qa-item">
            <div class="qa-q">Q: ${item.q}</div>
            <div class="qa-a">${item.a}</div>
          </div>`
          )
          .join("")}
      </div>
    </div>
  `;

  const copyBtn = document.getElementById("btn-copy-code");
  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      navigator.clipboard?.writeText(t.code);
      copyBtn.textContent = "Copied!";
      setTimeout(() => (copyBtn.textContent = "Copy"), 1400);
    });
  }
}
