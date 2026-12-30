// Authentic FAANG & Big-Tech Company Frequency Tags + L1/L2/L3 Seniority Levels + 60-Second Skim Bullets
// Level 1 = Junior / SDE-1 | Level 2 = Mid / SDE-2 | Level 3 = Senior / SDE-3+

export const COMPANY_LIST = ["All", "Google", "Amazon", "Microsoft", "Rubrik", "Meta", "Uber"];
export const LEVEL_LIST = [
  { id: "All", label: "All Levels" },
  { id: "1", label: "L1 · SDE-1" },
  { id: "2", label: "L2 · SDE-2" },
  { id: "3", label: "L3 · SDE-3+" },
];

export const CHAPTER_LEVELS = {
  // LLD (20)
  "lld-oop-uml": 1, "lld-solid": 1, "lld-singleton-factory": 1, "lld-builder-prototype": 1,
  "lld-structural-1": 2, "lld-structural-2": 1, "lld-behavioral-1": 1, "lld-behavioral-2": 2,
  "lld-concurrency": 3, "lld-parking-lot": 1, "lld-elevator": 2, "lld-vending-machine": 1,
  "lld-lru-cache": 2, "lld-bookmyshow": 2, "lld-splitwise": 2, "lld-logger": 2,
  "lld-board-game": 1, "lld-rate-limiter": 3, "lld-pubsub": 3, "lld-atm": 2,
  // HLD (21)
  "load-balancer": 1, "caching": 1, "rate-limiter": 2, "hld-consistent-hashing": 2,
  "hld-sharding-replication": 2, "hld-storage-engines": 3, "hld-kafka": 2, "hld-cdn-dns": 1,
  "hld-protocols": 1, "hld-snowflake-bloom": 2, "hld-cap": 2, "hld-raft": 3,
  "hld-saga-2pc": 3, "hld-url-shortener": 1, "hld-whatsapp": 2, "hld-twitter": 2,
  "hld-uber": 3, "hld-netflix": 2, "hld-typeahead": 2, "hld-web-crawler": 3, "hld-payment-system": 3,
  // DSA (17)
  "dsa-two-pointers": 1, "dsa-sliding-window": 1, "dsa-fast-slow": 1, "dsa-prefix-sum": 1,
  "dsa-hashmap": 1, "dsa-binary-search": 2, "dsa-monotonic-stack": 2, "dsa-linked-list": 1,
  "dsa-trees": 1, "dsa-graphs": 2, "dsa-shortest-path": 3, "dsa-heaps": 2,
  "dsa-backtracking": 2, "dsa-dp": 3, "dsa-greedy-intervals": 2, "dsa-trie-bits": 3, "dsa-god-mode": 2,
  // DBMS (10)
  "cs-dbms-acid": 1, "cs-dbms-indexing": 1, "cs-dbms-normalization": 1, "cs-dbms-locks": 2,
  "cs-dbms-sql": 1, "cs-dbms-wal": 3, "cs-dbms-optimizer": 2, "cs-dbms-keys-views": 1,
  "cs-dbms-nosql": 2, "cs-dbms-pooling": 3,
  // OS (10)
  "cs-os-process-thread": 1, "cs-os-scheduling": 1, "cs-os-deadlock": 1, "cs-os-sync": 2,
  "cs-os-memory": 2, "cs-os-ipc": 2, "cs-os-alloc-gc": 3, "cs-os-filesystems": 3,
  "cs-os-syscalls": 2, "cs-os-epoll": 3,
  // CN (10)
  "cs-cn-osi": 1, "cs-cn-tcp-udp": 1, "cs-cn-http": 1, "cs-cn-tls": 2, "cs-cn-google": 1,
  "cs-cn-subnetting": 2, "cs-cn-dns": 1, "cs-cn-nat-proxy": 2, "cs-cn-security": 2, "cs-cn-sockets": 3,
  // OOPS (12: A-to-Z L1 -> L3)
  "oops-class-object": 1, "oops-pillars": 1, "oops-constructors": 1, "oops-polymorphism": 1,
  "oops-abstract-interface": 1, "oops-relationships": 1, "oops-vtable": 2, "oops-copy-equality": 2,
  "oops-generics-variance": 2, "oops-cohesion-lod": 2, "oops-double-dispatch": 3, "oops-concurrency": 3,
};

export const CHAPTER_COMPANY_META = {
  /* ==================== LLD (20) ==================== */
  "lld-oop-uml": {
    companies: ["Amazon", "Microsoft", "Google"],
    focus: "Amazon & Microsoft test clean class boundaries & Composition-over-Inheritance in every LLD round.",
    skim: ["Composition = filled diamond (cascade delete)", "Aggregation = hollow diamond (independent lifecycle)", "Prefer Composition + Interfaces over deep inheritance"],
  },
  "lld-solid": {
    companies: ["Amazon", "Microsoft", "Uber"],
    focus: "Amazon Leadership Principles (Code Quality) & Microsoft LLD rounds heavily grill OCP + DIP refactors.",
    skim: ["SRP: 1 axis of change", "OCP: extend via new classes, never edit if/else", "DIP: inject Interfaces, never hardcode new StripeSDK()"],
  },
  "lld-singleton-factory": {
    companies: ["Amazon", "Microsoft", "Rubrik"],
    focus: "Rubrik & Microsoft love grilling Double-Checked Locking + 'volatile' memory visibility.",
    skim: ["volatile prevents JVM half-constructed object reorder", "Factory Method hides concrete 'new' behind interface", "Abstract Factory creates families of matching widgets"],
  },
  "lld-builder-prototype": {
    companies: ["Amazon", "Microsoft", "Google"],
    focus: "Common in Java/C++ LLD rounds for immutable request/config objects and deep-vs-shallow clone traps.",
    skim: ["Builder eliminates telescoping constructors & enforces immutability", "Shallow clone aliases nested heap lists/maps", "Deep clone isolates state across threads"],
  },
  "lld-structural-1": {
    companies: ["Amazon", "Microsoft", "Google"],
    focus: "Classic interview distinction: Adapter (changes interface) vs Decorator (stacks behavior) vs Proxy (controls access).",
    skim: ["Adapter translates incompatible 3rd-party API (XML->JSON)", "Decorator stacks runtime layers (Java I/O streams)", "Proxy intercepts same interface for cache/auth/lazy-load"],
  },
  "lld-structural-2": {
    companies: ["Amazon", "Microsoft"],
    focus: "Facade appears in checkout/orchestration LLD; Composite appears in File System / Menu / Org-Tree LLD.",
    skim: ["Facade hides multi-subsystem calls behind 1 entry method", "Composite treats File & Folder uniformly via getSize()", "Never turn a Facade into a God Class with business logic"],
  },
  "lld-behavioral-1": {
    companies: ["Amazon", "Uber", "Microsoft", "Google"],
    focus: "Strategy + Observer are the #1 most-used patterns in real machine coding (Pricing, Notifications, Dispatch).",
    skim: ["Observer = 1-to-many dynamic pub/sub listeners", "Strategy = swappable runtime algorithm (Surge/Promo)", "Strategy (client picks) vs State (object transitions itself)"],
  },
  "lld-behavioral-2": {
    companies: ["Google", "Microsoft", "Amazon"],
    focus: "Command is asked for Undo/Redo editors; Chain of Responsibility for Middleware & Logging pipelines.",
    skim: ["Command wraps execute() + undo() into stackable objects", "Chain passes request down pipeline; any node can short-circuit", "Used in Express middleware, Netty, Log4j"],
  },
  "lld-concurrency": {
    companies: ["Rubrik", "Google", "Uber", "Amazon"],
    focus: "Rubrik's #1 signature round! Deep dives into BlockingQueue, ThreadPool, Condition.await(), and Deadlock-free locks.",
    skim: ["Always wrap await() in a WHILE loop (spurious wakeups)", "Lock ordering (smaller ID first) breaks Circular Wait deadlock", "Know ReentrantLock vs ReadWriteLock vs Atomic CAS"],
  },
  "lld-parking-lot": {
    companies: ["Amazon", "Microsoft", "Uber"],
    focus: "Most frequent Amazon SDE-1/2 LLD question — expect follow-ups on multi-gate concurrency & nearest-spot MinHeap.",
    skim: ["Entities: ParkingLot -> Floor -> Spot, Ticket, Strategy", "Per-spot/floor lock or atomic CAS prevents double assignment", "MinHeap per entry gate gives O(log N) nearest spot"],
  },
  "lld-elevator": {
    companies: ["Microsoft", "Amazon", "Uber"],
    focus: "Tests SCAN/LOOK scheduling (MinHeap UP + MaxHeap DOWN) and multi-car dispatch strategy.",
    skim: ["LOOK sweeps one direction before reversing (no starvation)", "UpQueue = MinHeap, DownQueue = MaxHeap", "Separate ExternalButton (hall) vs InternalButton (car)"],
  },
  "lld-vending-machine": {
    companies: ["Amazon", "Microsoft"],
    focus: "The canonical State Pattern interview problem + coin change inventory follow-up.",
    skim: ["Each state (Idle, HasMoney, Dispensing, OOS) is a class", "Illegal transitions throw cleanly inside each state class", "Validate change inventory before dispensing item"],
  },
  "lld-lru-cache": {
    companies: ["Google", "Meta", "Amazon", "Rubrik", "Microsoft"],
    focus: "Asked across EVERY big-tech company — expect thread-safe follow-ups (ReadWriteLock / striped locks + TTL).",
    skim: ["HashMap<K, Node*> + Doubly Linked List = O(1) get & put", "Dummy head & tail sentinels eliminate null checks", "Thread-safe: ReentrantLock or ConcurrentHashMap + lock"],
  },
  "lld-bookmyshow": {
    companies: ["Amazon", "Uber", "Microsoft"],
    focus: "Tests seat-locking concurrency: Redis SET NX EX TTL locks vs SQL Optimistic Version CAS.",
    skim: ["Temporary seat lock (10-min TTL) during payment flow", "Optimistic SQL: WHERE id=? AND status='FREE' AND ver=1", "Auto-release seat on payment timeout/failure"],
  },
  "lld-splitwise": {
    companies: ["Uber", "Amazon", "Google"],
    focus: "Combines SplitStrategy (Equal/Exact/%) with Min-Cash-Flow greedy two-heap debt simplification.",
    skim: ["Compute net balance (paid - owed) per user", "Max-Heap creditors + Min-Heap debtors -> greedy settle", "Produces <= N-1 transfers in O(N log N)"],
  },
  "lld-logger": {
    companies: ["Amazon", "Microsoft", "Rubrik"],
    focus: "Tests combining Singleton + Chain of Responsibility + Async Ring-Buffer Appender for non-blocking I/O.",
    skim: ["Level Chain: DEBUG -> INFO -> WARN -> ERROR", "Pluggable Appenders: Console, File, DB", "Async queue prevents disk I/O from stalling API threads"],
  },
  "lld-board-game": {
    companies: ["Amazon", "Microsoft"],
    focus: "Tests clean extensible OOP (unified Jump class, Deque turn loop, O(1) Tic-Tac-Toe win check).",
    skim: ["Single Jump(start, end) models both Snakes & Ladders", "Deque<Player> cleanly rotates turns", "Chess: Piece MoveValidator Strategy + Command Undo"],
  },
  "lld-rate-limiter": {
    companies: ["Rubrik", "Uber", "Google", "Amazon"],
    focus: "Rubrik & Uber love thread-safe per-user Token Bucket / Sliding Window LLD with lazy refill.",
    skim: ["ConcurrentHashMap<userId, Bucket> + per-bucket lock", "Lazy refill on allowRequest() avoids 10M timer threads", "Strategy + Factory swaps TokenBucket / SlidingWindow"],
  },
  "lld-pubsub": {
    companies: ["Rubrik", "Amazon", "Uber"],
    focus: "Top SDE-2/3 concurrency LLD: independent subscriber offsets, worker threads, and offset replay.",
    skim: ["Topic holds append-only List<Message>", "Each Subscriber has AtomicInteger offset + own worker thread", "resetOffset(0) replays history without affecting other subs"],
  },
  "lld-atm": {
    companies: ["Amazon", "Microsoft"],
    focus: "Classic State Pattern + Chain of Responsibility ($2000 -> $500 -> $100) combo.",
    skim: ["State Pattern drives Idle -> Card -> PIN -> Withdraw", "Chain of Responsibility breaks down cash denominations", "Check ATM cash balance BEFORE debiting bank account"],
  },

  /* ==================== HLD (21) ==================== */
  "load-balancer": {
    companies: ["Amazon", "Google", "Meta", "Microsoft"],
    focus: "Foundation of every HLD interview — know L4 vs L7, health checks, and avoiding LB SPOF.",
    skim: ["L4 (TCP, ultra-fast) vs L7 (HTTP path/header routing)", "Least-Conn beats Round Robin when request latency varies", "Avoid SPOF via Active-Passive VRRP or Anycast multi-LB"],
  },
  "caching": {
    companies: ["Meta", "Amazon", "Google", "Uber"],
    focus: "Meta & Amazon grill Cache-Aside vs Write-Back + Thundering Herd, Cache Penetration, and Hot Keys.",
    skim: ["RAM (~3ms) is 30x faster than Disk (~85ms)", "Write = update DB then INVALIDATE cache (avoid races)", "Stampede -> mutex coalescing; Penetration -> Bloom Filter"],
  },
  "rate-limiter": {
    companies: ["Uber", "Amazon", "Google", "Meta"],
    focus: "Must know distributed Redis Lua atomic scripts + Token Bucket vs Sliding Window trade-offs.",
    skim: ["Token Bucket allows controlled bursts (Stripe/AWS)", "Use Redis Lua script for atomic check+decr across gateways", "Return HTTP 429 + Retry-After header"],
  },
  "hld-consistent-hashing": {
    companies: ["Amazon", "Rubrik", "Google", "Meta"],
    focus: "Core to DynamoDB/Cassandra/Discord — explain K/N minimal remapping and Virtual Nodes.",
    skim: ["hash(key)%N remaps ~100% keys on resize; Ring moves K/N", "100–200 Virtual Nodes per server eliminate skew", "O(log N) lookup via sorted TreeMap ceilingEntry"],
  },
  "hld-sharding-replication": {
    companies: ["Meta", "Amazon", "Google", "Rubrik"],
    focus: "Know read-your-own-writes under replication lag, choosing a shard key, and celebrity hot-shard salting.",
    skim: ["Replication scales READS; Sharding scales WRITES/storage", "Fix replica lag: route writer's reads to Primary for 2s", "Hot shard fix: salt key (0..9) + scatter-gather read"],
  },
  "hld-storage-engines": {
    companies: ["Rubrik", "Google", "Amazon", "Meta"],
    focus: "Rubrik & Google systems interviews LOVE DDIA Ch. 3: B-Tree vs LSM-Tree + SSTable compaction + tombstones.",
    skim: ["LSM-Tree (Cassandra/RocksDB): sequential WAL+MemTable = fast writes", "B-Tree (Postgres/MySQL): in-place 4KB pages = predictable reads", "Deletes in LSM write Tombstones, cleaned during Compaction"],
  },
  "hld-kafka": {
    companies: ["Uber", "Amazon", "Microsoft", "Meta"],
    focus: "Know partition ordering guarantee, consumer group parallelism ceiling, and idempotent consumers.",
    skim: ["Order guaranteed ONLY within 1 partition (key=orderId)", "Max consumers in a group = number of partitions", "At-least-once + dedup by event_id = effectively exactly-once"],
  },
  "hld-cdn-dns": {
    companies: ["Meta", "Google", "Amazon", "Microsoft"],
    focus: "Essential for media/global apps — Geo-DNS Anycast, Pull vs Push CDN, and Cache-Control immutable.",
    skim: ["Geo-DNS routes to nearest Edge PoP (~15ms vs ~200ms origin)", "Pull CDN fetches on miss; Push CDN pre-loads (Netflix)", "Versioned static assets cache for 1 year safely"],
  },
  "hld-protocols": {
    companies: ["Google", "Microsoft", "Uber", "Meta"],
    focus: "Know when to pick gRPC (internal mesh) vs REST (public) vs SSE (AI streaming) vs WebSockets (chat).",
    skim: ["gRPC = HTTP/2 + binary Protobuf (5–10x faster internal RPC)", "SSE = lightweight 1-way server push over HTTP (LLM streams)", "WebSockets = full-duplex persistent TCP (chat, gaming)"],
  },
  "hld-snowflake-bloom": {
    companies: ["Google", "Meta", "Uber", "Amazon"],
    focus: "Snowflake 64-bit layout (41+10+12) and Bloom Filter 0% false negatives show up in almost every HLD.",
    skim: ["Snowflake: 41b timestamp + 10b node + 12b seq (4096/ms)", "Bloom Filter: 0% false negatives, tunable ~1% false positives", "Saves useless SSTable/DB disk reads for absent keys"],
  },
  "hld-cap": {
    companies: ["Rubrik", "Google", "Amazon", "Meta"],
    focus: "Always mention PACELC + tunable Quorum (W + R > N) to stand out at Senior/Staff level.",
    skim: ["Partition (P) is inevitable -> choose CP or AP", "CP: Spanner, etcd, ZooKeeper | AP: Cassandra, DynamoDB", "Quorum W + R > N guarantees strong consistency"],
  },
  "hld-raft": {
    companies: ["Rubrik", "Google", "Microsoft"],
    focus: "Rubrik & Google infra rounds love Raft terms, majority quorum (N/2+1), and randomized election timeouts.",
    skim: ["5-node cluster tolerates 2 failures (quorum = 3)", "Randomized timeouts (150–300ms) prevent split votes", "Powers etcd (Kubernetes), CockroachDB, TiKV"],
  },
  "hld-saga-2pc": {
    companies: ["Amazon", "Uber", "Microsoft"],
    focus: "Must-know for E-Commerce / Booking / Payments — explain Saga compensations + Transactional Outbox.",
    skim: ["2PC holds blocking locks across DBs (fragile on coord crash)", "Saga = local commits + compensating rollbacks on failure", "Transactional Outbox + CDC (Debezium) prevents dual-write bugs"],
  },
  "hld-url-shortener": {
    companies: ["Amazon", "Microsoft", "Google"],
    focus: "Warm-up HLD classic — nail 100:1 read/write math, Base62 (62^7), KGS, and 301 vs 302.",
    skim: ["62^7 ≈ 3.5 Trillion unique 7-char Base62 URLs", "301 (browser cached, less server load) vs 302 (tracks clicks)", "Redis caches 80% hot URLs; KGS/Snowflake avoids collisions"],
  },
  "hld-whatsapp": {
    companies: ["Meta", "Amazon", "Microsoft"],
    focus: "Meta's signature HLD — Stateful WebSocket Gateways, Redis session map, Cassandra + Snowflake IDs.",
    skim: ["Redis maps userId -> GatewayNode holding their WebSocket", "Cassandra PK ((channel_id), message_id DESC) for fast history", "Offline users get APNs/FCM push + sync inbox on reconnect"],
  },
  "hld-twitter": {
    companies: ["Meta", "Google", "Amazon"],
    focus: "All about Hybrid Fan-Out: Push (<10k followers) vs Pull-on-Read (celebrities with 50M followers).",
    skim: ["Fan-Out Write (Push) = instant O(1) Redis feed read", "Celebrity Push melts Redis -> switch to Pull merge on read", "Skip fan-out for inactive users (>30 days) to save RAM"],
  },
  "hld-uber": {
    companies: ["Uber", "Google", "Amazon"],
    focus: "Uber's flagship HLD — ephemeral in-memory GPS ingestion (1M/sec) + H3 Hexagonal Spatial Index.",
    skim: ["Never write 4s GPS pings to disk SQL -> use in-memory H3/Redis Geo", "H3 Hexagons have 6 equidistant neighbors (beats square Geohash)", "Lock matched driver with short TTL offer to prevent double-match"],
  },
  "hld-netflix": {
    companies: ["Google", "Meta", "Amazon"],
    focus: "Separate Control Plane (AWS) from Data Plane (ISP Open Connect CDN) + Async Transcoding DAG.",
    skim: ["Split raw video into 4s chunks -> parallel encode 4K/1080/720p", "ABR (HLS/DASH) adapts quality per chunk to user bandwidth", "Overnight predictive push to ISP edge servers"],
  },
  "hld-typeahead": {
    companies: ["Google", "Amazon", "Meta"],
    focus: "Google classic — precomputed Top-K cached on every Trie node + offline Spark rebuild.",
    skim: ["Cache Top-5 queries directly on each Trie node -> O(L) <15ms", "Debounce client keystrokes (150ms) to cut QPS by 70%", "Shard Trie by historical prefix frequency, not naive A-Z"],
  },
  "hld-web-crawler": {
    companies: ["Google", "Microsoft", "Meta"],
    focus: "Google & Microsoft favorite — Politeness queues (1 req/host), Bloom Filter URL dedup, SimHash.",
    skim: ["Hash hostname -> dedicated queue for politeness (no DDoS)", "Bloom Filter deduplicates billions of seen URLs in RAM", "Guard against spider traps with max depth & URL length"],
  },
  "hld-payment-system": {
    companies: ["Uber", "Amazon", "Microsoft"],
    focus: "FinTech / E-Commerce staple — Idempotency Keys, immutable Double-Entry Ledger, nightly PSP reconciliation.",
    skim: ["Client Idempotency-Key + UNIQUE DB constraint blocks double-charge", "Double-Entry Ledger: every tx writes Debit + Credit summing to 0", "Nightly reconciliation job catches silent PSP/bank drift"],
  },

  /* ==================== DSA (17) ==================== */
  "dsa-two-pointers": {
    companies: ["Meta", "Amazon", "Google", "Microsoft"],
    focus: "Meta's #1 phone-screen warm-up — Trapping Rain Water, 3Sum, Valid Palindrome.",
    skim: ["Sorted array + pair/triplet -> squeeze L=0, R=N-1", "Skip duplicates in 3Sum/4Sum after sorting", "Trapping Rain Water: advance smaller leftMax/rightMax side"],
  },
  "dsa-sliding-window": {
    companies: ["Amazon", "Meta", "Google", "Microsoft"],
    focus: "Top Amazon & Meta pattern — Minimum Window Substring & Longest Substring Without Repeating Chars.",
    skim: ["Contiguous subarray + non-negatives -> expand R, shrink L", "Exact K distinct = atMost(K) - atMost(K - 1)", "Has negatives + sum==K? Switch to Prefix Sum + HashMap!"],
  },
  "dsa-fast-slow": {
    companies: ["Microsoft", "Amazon", "Meta"],
    focus: "Microsoft & Amazon love Floyd's cycle entry proof & Find the Duplicate Number in O(1) space.",
    skim: ["slow += 1, fast += 2 -> meet inside cycle", "Reset slow = head, move both +1 -> meet at cycle entry", "Fast/slow finds midpoint for Palindrome/Reorder Linked List"],
  },
  "dsa-prefix-sum": {
    companies: ["Meta", "Google", "Amazon"],
    focus: "Subarray Sum Equals K (LC 560) is one of Meta's top-5 most asked questions ever.",
    skim: ["Seed map with {0: 1} before loop!", "sum(L..R) == K  <=>  pref[R] - K in map", "Difference Array: diff[L]+=v, diff[R+1]-=v for range updates"],
  },
  "dsa-hashmap": {
    companies: ["Amazon", "Meta", "Google", "Microsoft"],
    focus: "LC 128 Longest Consecutive Sequence & LC 380 Insert/Delete/GetRandom O(1) are Uber/Meta favorites.",
    skim: ["Longest Consecutive: only expand when (x-1) NOT in Set", "GetRandom O(1): ArrayList + Map(val->idx), swap-with-last delete", "Use int[26] instead of HashMap for lowercase strings"],
  },
  "dsa-binary-search": {
    companies: ["Google", "Meta", "Uber", "Amazon", "Rubrik"],
    focus: "Google & Rubrik LOVE 'Binary Search on Answer' (Koko Bananas, Split Array Largest Sum, Median of 2 Arrays).",
    skim: ["'Minimize the maximum' -> Binary Search on Answer [lo..hi]", "mid = L + (R - L) / 2 avoids overflow", "Rotated array: one half is ALWAYS strictly sorted"],
  },
  "dsa-monotonic-stack": {
    companies: ["Google", "Amazon", "Meta", "Uber"],
    focus: "Largest Rectangle in Histogram & Sliding Window Maximum are classic Google/Amazon Hard filters.",
    skim: ["Always push INDICES onto stack (gives value + width)", "Next Greater -> monotonic decreasing stack", "Sliding Window Max -> Monotonic Decreasing Deque"],
  },
  "dsa-linked-list": {
    companies: ["Microsoft", "Amazon", "Meta"],
    focus: "Reverse Nodes in k-Group & Copy List with Random Pointer are frequent Microsoft/Amazon rounds.",
    skim: ["Always use Dummy Sentinel head to eliminate head edge cases", "3-pointer reverse: nxt=cur.next; cur.next=prev; prev=cur; cur=nxt", "Merge Sort on Linked List = O(N log N) time, O(1) extra space"],
  },
  "dsa-trees": {
    companies: ["Meta", "Amazon", "Google", "Microsoft"],
    focus: "Meta's #1 most tested DSA topic — LCA, Diameter, Max Path Sum, Right Side View, Serialize/Deserialize.",
    skim: ["Level info -> BFS Queue (capture levelSize)", "Diameter/MaxPath: return 1 branch up, update global L+R+val", "Validate BST: pass (minBound, maxBound) down recursion"],
  },
  "dsa-graphs": {
    companies: ["Google", "Meta", "Amazon", "Uber", "Rubrik"],
    focus: "Google & Uber's favorite — Multi-source BFS, Kahn's Topo Sort (Course Schedule), Union-Find, Word Ladder.",
    skim: ["Unweighted shortest path -> BFS (push ALL sources at t=0)", "Dependencies / cycle in DAG -> Kahn's Topo Sort (indegree==0)", "Dynamic components / redundant edge -> Union-Find (DSU)"],
  },
  "dsa-shortest-path": {
    companies: ["Google", "Uber", "Amazon", "Rubrik"],
    focus: "Uber & Google love Dijkstra on grids (Min Effort, Swim in Rising Water) and 0-1 BFS Deque.",
    skim: ["Positive weights -> Dijkstra Min-Heap (skip stale cur[0]>dist[u])", "Negative weights or <=K stops -> Bellman-Ford (copy prevDist)", "0/1 edge weights -> 0-1 BFS Deque in O(V+E)"],
  },
  "dsa-heaps": {
    companies: ["Meta", "Amazon", "Google", "Uber"],
    focus: "Merge K Sorted Lists, Top K Frequent, and Find Median from Data Stream (Two Heaps) are top-10 classics.",
    skim: ["Kth Largest -> Min-Heap of size K (answer at peek())", "Live Median -> Max-Heap (left) + Min-Heap (right)", "Merge K Lists -> Min-Heap of K list heads in O(N log K)"],
  },
  "dsa-backtracking": {
    companies: ["Meta", "Amazon", "Google", "Microsoft"],
    focus: "Whenever N <= 20 — Subsets II, Combination Sum, Word Search, Generate Parentheses, N-Queens.",
    skim: ["N <= 20 + 'generate all' -> Backtracking", "Choose -> recurse -> undo on shared path list", "Skip dupes: sort + if (i > start && a[i]==a[i-1]) continue"],
  },
  "dsa-dp": {
    companies: ["Google", "Amazon", "Rubrik", "Microsoft"],
    focus: "Google & Rubrik's #1 Hard filter — Coin Change, Edit Distance, Wildcard Matching, Burst Balloons, LIS.",
    skim: ["Define State + Recurrence + Base Case first", "0/1 Knapsack loops capacity BACKWARDS; Unbounded FORWARDS", "N <= 5000 -> O(N^2) 2D DP; write Top-Down Memo first"],
  },
  "dsa-greedy-intervals": {
    companies: ["Meta", "Google", "Amazon", "Uber"],
    focus: "Merge Intervals & Meeting Rooms II are top-3 most asked questions at Meta, Google, and Uber.",
    skim: ["Merge Intervals: sort by START, merge if cur.start <= prev.end", "Max Non-Overlapping: sort by END, keep earliest finish", "Meeting Rooms II: sort by start + Min-Heap of end times"],
  },
  "dsa-trie-bits": {
    companies: ["Google", "Amazon", "Microsoft", "Rubrik"],
    focus: "Google loves Word Search II (Trie + DFS) & Max XOR (Binary Trie); Rubrik loves Bit Manipulation.",
    skim: ["Trie gives O(L) prefix search; pair with DFS for Word Search II", "a ^ a = 0 -> XOR cancels all pairs in O(1) space", "n & (n-1) clears lowest set bit -> Power of 2 & bit count"],
  },
  "dsa-god-mode": {
    companies: ["Google", "Rubrik", "Amazon", "Microsoft", "Meta", "Uber"],
    focus: "Master 30-second decoder to identify the exact pattern for ANY unseen FAANG interview problem.",
    skim: ["Step 1: Read N constraints -> eliminate impossible Big-Os", "Step 2: Match trigger words via 18-row Signal Table", "Step 3: Brute force -> eliminate repeated work -> verify 4 edge cases"],
  },

  /* ==================== CS CORE: DBMS, OS, CN (15) ==================== */
  "cs-dbms-acid": {
    companies: ["Amazon", "Rubrik", "Microsoft", "Google"],
    focus: "Rubrik & Amazon grill MVCC snapshot isolation and Dirty vs Non-Repeatable vs Phantom reads.",
    skim: ["Postgres default = Read Committed; MySQL InnoDB = Repeatable Read", "MVCC lets readers never block writers (row version timestamps)", "Durability via Write-Ahead Log (WAL)"],
  },
  "cs-dbms-indexing": {
    companies: ["Amazon", "Microsoft", "Rubrik", "Uber"],
    focus: "Expect composite index ordering (equality first, range last) and why B+ Trees beat B-Trees.",
    skim: ["B+ Tree stores data only in linked leaves -> fast range scans", "Leftmost Prefix Rule: (a,b,c) covers (a), (a,b), (a,b,c) only", "Covering Index answers query from index alone (0 table hits)"],
  },
  "cs-dbms-normalization": {
    companies: ["Amazon", "Microsoft"],
    focus: "Know 1NF/2NF/3NF/BCNF definitions cleanly + when to denormalize for OLAP/read-heavy feeds.",
    skim: ["1NF atomic; 2NF no partial dep; 3NF no transitive dep", "BCNF: every determinant X in X->Y is a Superkey", "OLTP = 3NF (write safety); OLAP = denormalized (fast reads)"],
  },
  "cs-dbms-locks": {
    companies: ["Rubrik", "Amazon", "Uber", "Microsoft"],
    focus: "High-frequency for backend SDE-2 — SELECT FOR UPDATE vs Optimistic Version CAS & Wait-For Graph.",
    skim: ["S+S compatible; S+X and X+X conflict", "Strict 2PL holds X locks until COMMIT", "DB resolves deadlocks via Wait-For Graph cycle victim abort"],
  },
  "cs-dbms-sql": {
    companies: ["Amazon", "Meta", "Microsoft", "Uber"],
    focus: "Meta & Amazon SQL screens test logical execution order and DENSE_RANK() Nth-highest salary.",
    skim: ["Order: FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER -> LIMIT", "DENSE_RANK() has no gaps on ties (best for Nth highest)", "LAG/LEAD avoid expensive self-JOINs"],
  },
  "cs-os-process-thread": {
    companies: ["Rubrik", "Microsoft", "Google", "Amazon"],
    focus: "Rubrik & Microsoft OS staple — explain TLB flush on process switch vs shared heap in threads.",
    skim: ["Threads share Heap, Code, Data, FDs; isolate Stack, Registers, PC", "Process switch flushes TLB (CR3 change) -> much slower", "1 thread segfault crashes the entire process"],
  },
  "cs-os-scheduling": {
    companies: ["Microsoft", "Amazon", "Rubrik"],
    focus: "Know Round Robin quantum trade-off, Convoy Effect, Aging, and Priority Inversion.",
    skim: ["FCFS -> Convoy Effect; SJF/SRTF -> min avg wait (can starve)", "Round Robin: tiny q = high switch cost; huge q = FCFS", "Fix starvation with Aging; fix Priority Inversion with Inheritance"],
  },
  "cs-os-deadlock": {
    companies: ["Rubrik", "Microsoft", "Amazon", "Google"],
    focus: "Recite all 4 Coffman conditions + explain Lock Ordering in 10 seconds.",
    skim: ["4 Conditions: Mutual Exclusion, Hold&Wait, No Preemption, Circular Wait", "Break ANY 1 -> deadlock impossible", "Lock Ordering (lock min ID first) breaks Circular Wait"],
  },
  "cs-os-sync": {
    companies: ["Rubrik", "Google", "Microsoft", "Amazon"],
    focus: "Rubrik & Google love Mutex ownership vs Semaphore signaling + why Spinlocks fail on 1-core CPUs.",
    skim: ["Mutex has ownership (locker must unlock); Semaphore is a signal counter", "Counting Semaphore caps pool concurrency (e.g. N DB conns)", "Spinlock beats blocking lock ONLY for tiny CS on multi-core"],
  },
  "cs-os-memory": {
    companies: ["Rubrik", "Google", "Microsoft"],
    focus: "Rubrik & Google systems interviews grill TLB EAT math, Copy-on-Write fork(), and Thrashing.",
    skim: ["Virtual Addr = [Page # | Offset]; TLB caches translations (~1ns)", "Copy-on-Write (CoW) makes Linux fork() instant", "Belady's Anomaly happens in FIFO, NEVER in LRU"],
  },
  "cs-cn-osi": {
    companies: ["Amazon", "Microsoft", "Google"],
    focus: "Quick sanity check — know L2 (MAC/ARP) vs L3 (IP/Router) vs L4 (TCP/UDP) vs L7 (HTTP/DNS).",
    skim: ["L7 Data -> L4 Segment -> L3 Packet -> L2 Frame -> L1 Bits", "IP = global end-to-end; MAC = local hop-by-hop LAN delivery", "L4 LB routes by IP:Port; L7 LB inspects HTTP URL/headers"],
  },
  "cs-cn-tcp-udp": {
    companies: ["Google", "Rubrik", "Amazon", "Microsoft"],
    focus: "Know 3-way handshake, TIME_WAIT (2*MSL), and Flow Control (rwnd) vs Congestion Control (cwnd).",
    skim: ["3-Way: SYN -> SYN-ACK -> ACK (verifies 2-way reachability + ISN)", "Flow Control protects receiver; Congestion Control protects network", "UDP = 8B header, 0-RTT (WebRTC, DNS, Gaming, QUIC)"],
  },
  "cs-cn-http": {
    companies: ["Google", "Meta", "Amazon", "Microsoft"],
    focus: "Explain how HTTP/3 (QUIC over UDP) eliminates TCP Head-of-Line blocking + 401 vs 403.",
    skim: ["HTTP/2 multiplexes over 1 TCP conn (still has TCP HOL blocking)", "HTTP/3 uses QUIC over UDP + built-in TLS 1.3 (0/1-RTT)", "401 = Unauthenticated; 403 = Forbidden; PUT/DELETE = Idempotent"],
  },
  "cs-cn-tls": {
    companies: ["Google", "Amazon", "Microsoft", "Meta"],
    focus: "Explain why TLS uses BOTH Asymmetric (key exchange) and Symmetric (fast bulk AES-GCM).",
    skim: ["Asymmetric ECDHE agrees on session key; Symmetric AES encrypts data", "TLS 1.3 cuts handshake from 2-RTT to 1-RTT + Forward Secrecy", "Browser verifies X.509 cert signature chain up to Root CA"],
  },
  "cs-cn-google": {
    companies: ["Google", "Amazon", "Meta", "Microsoft", "Uber"],
    focus: "The #1 most famous end-to-end CS interview question — hit DNS, ARP, NAT, TCP, TLS, CDN, and Paint.",
    skim: ["DNS (UDP 53) resolves domain -> Anycast IP", "NAT translates private IP; ARP gets local router MAC", "TCP 3-Way -> TLS 1.3 -> HTTP GET -> DOM + CSSOM -> Paint"],
  },
  "cs-dbms-wal": {
    companies: ["Rubrik", "Google", "Amazon", "Microsoft"],
    focus: "Rubrik & Google infra rounds love WAL sequential append vs random B+ Tree writes and ARIES Redo/Undo.",
    skim: ["WAL fsync()s sequential log BEFORE returning COMMIT", "ARIES: Analysis -> Redo (Durability) -> Undo (Atomicity)", "Checkpoints flush dirty pages to bound crash recovery time"],
  },
  "cs-dbms-optimizer": {
    companies: ["Amazon", "Microsoft", "Rubrik", "Uber"],
    focus: "Know when the planner picks Hash Join vs Nested Loop vs Sort-Merge and how to read EXPLAIN ANALYZE.",
    skim: ["Hash Join = O(N+M) for big unsorted equality (=) joins", "Nested Loop = tiny outer + indexed inner; Sort-Merge = range/sorted", "Stale stats cause bad Seq Scans -> run ANALYZE"],
  },
  "cs-dbms-keys-views": {
    companies: ["Amazon", "Microsoft"],
    focus: "Clear definitions of Candidate vs Superkey, UUIDv7 vs UUIDv4 fragmentation, and Materialized Views.",
    skim: ["Candidate Key = minimal Superkey", "UUIDv4 fragments B+ Tree; BIGINT / UUIDv7 keeps inserts sequential", "Materialized View caches query on disk (needs REFRESH)"],
  },
  "cs-dbms-nosql": {
    companies: ["Amazon", "Meta", "Uber", "Google"],
    focus: "Every HLD & DBMS round asks why you picked Postgres vs DynamoDB/Cassandra vs Redis vs Neo4j.",
    skim: ["Default to SQL (ACID/Joins) unless write scale/model demands NoSQL", "Cassandra = LSM write-heavy logs; Redis = sub-ms KV; Neo4j = deep graphs", "Never say 'NoSQL is faster' — state the exact access-pattern trade-off"],
  },
  "cs-dbms-pooling": {
    companies: ["Uber", "Amazon", "Rubrik", "Microsoft"],
    focus: "Practical backend round: why 10k connections crash Postgres + PgBouncer Transaction Mode + Partition Pruning.",
    skim: ["Each Postgres conn spawns a ~10MB OS process -> pool to ~20–50 conns", "PgBouncer Transaction Mode multiplexes 10k reqs over 50 DB sockets", "Partition by date -> Partition Pruning + O(1) DROP PARTITION"],
  },
  "cs-os-ipc": {
    companies: ["Rubrik", "Google", "Microsoft"],
    focus: "Rubrik & Google systems staple — why mmap Shared Memory is zero-copy fastest and needs explicit sync.",
    skim: ["Shared Memory (mmap) = 0 kernel copies (fastest local IPC)", "Pipes/Sockets copy UserA -> Kernel -> UserB", "Unix Domain Sockets skip TCP/IP stack for fast local full-duplex IPC"],
  },
  "cs-os-alloc-gc": {
    companies: ["Rubrik", "Google", "Amazon", "Microsoft"],
    focus: "Know Stack pointer bump vs Heap fragmentation, Kernel Slab allocator, and JVM Generational GC.",
    skim: ["Stack = O(1) ptr bump per thread; Heap = shared, dynamic, fragmented", "Buddy splits powers of 2; Slab caches fixed-size kernel objects", "Generational GC cleans Young Gen fast (most objects die young)"],
  },
  "cs-os-filesystems": {
    companies: ["Rubrik", "Google", "Amazon", "Meta"],
    focus: "Rubrik's #1 systems favorite — Inodes, Hard vs Symlink, OS Page Cache, and Zero-Copy sendfile() (Kafka).",
    skim: ["Inode holds metadata + block ptrs (NOT filename!)", "Hard link shares Inode; Symlink stores path string", "Zero-Copy sendfile() streams Disk -> Page Cache -> NIC (0 CPU copies)"],
  },
  "cs-os-syscalls": {
    companies: ["Rubrik", "Microsoft", "Google"],
    focus: "Explain Ring 3 -> Ring 0 trap cost, Copy-on-Write fork(), and why kill -9 doesn't remove a Zombie.",
    skim: ["Syscalls trap Ring 3 (User) -> Ring 0 (Kernel) for protected I/O", "Zombie = dead child waiting for parent's wait() (holds PID only)", "Orphan = parent died -> adopted by PID 1 (init/systemd)"],
  },
  "cs-os-epoll": {
    companies: ["Rubrik", "Google", "Uber", "Meta"],
    focus: "Explains how NGINX, Redis, and Node.js solve C10K using epoll's O(1) ready-list instead of select()'s O(N) scan.",
    skim: ["select/poll scan ALL FDs in O(N) every wake (select max 1024)", "epoll uses kernel RB-Tree + ready-list -> O(1) active sockets only", "io_uring eliminates per-I/O syscalls via shared ring buffers"],
  },
  "cs-cn-subnetting": {
    companies: ["Google", "Amazon", "Microsoft"],
    focus: "Fast CIDR math (/24=256, /16=65536), RFC 1918 private IPs, and 127.0.0.1 vs 0.0.0.0.",
    skim: ["CIDR /k has 2^(32-k) total IPs; routers use Longest Prefix Match", "Private ranges: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16", "0.0.0.0 binds all interfaces (needed inside Docker)"],
  },
  "cs-cn-dns": {
    companies: ["Google", "Amazon", "Meta", "Microsoft"],
    focus: "Know A/AAAA/CNAME/MX/TXT records, recursive vs iterative queries, and root-apex CNAME limitation.",
    skim: ["Client -> Recursive Resolver -> Iterative (Root -> TLD -> Auth)", "A=IPv4, AAAA=IPv6, CNAME=alias, MX=mail, TXT=SPF/verify", "Cannot put CNAME on bare root domain -> use ALIAS flattening"],
  },
  "cs-cn-nat-proxy": {
    companies: ["Amazon", "Google", "Microsoft"],
    focus: "Distinguish Forward vs Reverse Proxy, PAT port rewriting, and Stateless NACL vs Stateful Security Group.",
    skim: ["Forward Proxy hides clients; Reverse Proxy protects/balances servers", "NAT/PAT maps private IP:port <-> public IP:port in router table", "Stateful firewall auto-allows return traffic; Stateless does not"],
  },
  "cs-cn-security": {
    companies: ["Google", "Meta", "Amazon", "Microsoft"],
    focus: "Must-know for full-stack/backend: XSS vs CSRF vs SQLi, CORS preflight, and HttpOnly Cookie vs localStorage.",
    skim: ["XSS (JS inject) -> Escape + CSP + HttpOnly; CSRF -> SameSite + token", "Never store JWT in localStorage if XSS risk -> use HttpOnly cookie", "CORS is a browser Same-Origin guard (OPTIONS preflight)"],
  },
  "cs-cn-sockets": {
    companies: ["Uber", "Google", "Amazon", "Rubrik"],
    focus: "Production microservice resilience: Keep-Alive pooling, TCP_NODELAY, Exponential Backoff + Jitter, Circuit Breakers.",
    skim: ["HTTP Keep-Alive reuses TCP+TLS sockets across requests", "TCP_NODELAY disables Nagle's 40ms small-packet stall", "Always add Random Jitter to Exponential Backoff (prevents retry storms)"],
  },

  /* ==================== OOPS (12: A-to-Z L1 -> L3) ==================== */
  "oops-class-object": {
    companies: ["Amazon", "Microsoft", "Google"],
    focus: "True A-to-Z warm-up — Class vs Object, Stack vs Heap, 'this' pointer, static vs instance, and sizeof(EmptyClass) == 1.",
    skim: ["Class = blueprint (0 object RAM); Object = real instance in memory", "'this' is a hidden pointer to the calling object (unavailable in static methods)", "static members belong to the class (1 shared copy for all objects)"],
  },
  "oops-pillars": {
    companies: ["Amazon", "Microsoft", "Google"],
    focus: "SDE-1 warm-up — explain Encapsulation vs Abstraction with real code invariants, not textbook slogans.",
    skim: ["Encapsulation hides mutable state (protects invariants)", "Abstraction hides HOW behind a clean interface", "Polymorphism kills switch/if-else chains via dynamic dispatch"],
  },
  "oops-constructors": {
    companies: ["Amazon", "Microsoft"],
    focus: "Classic trap: calling an overridable method from a Base constructor sees uninitialized Subclass fields (null/0).",
    skim: ["Order: Static -> Parent ctor -> Child fields -> Child ctor", "Never leak 'this' or call overridable methods inside a constructor", "Prefer private final fields for safe immutability"],
  },
  "oops-polymorphism": {
    companies: ["Amazon", "Microsoft", "Google"],
    focus: "Distinguish Compile-Time Overloading (ref type) from Runtime Overriding (heap object) + Static Method Hiding.",
    skim: ["Overloading = compile-time; Overriding = runtime vtable", "Fields & static methods are NEVER polymorphic (bind to ref type)", "Overriding can widen visibility & narrow checked exceptions only"],
  },
  "oops-abstract-interface": {
    companies: ["Amazon", "Microsoft", "Uber"],
    focus: "Know Diamond Problem resolution (default interface override / C++ virtual inheritance) & Composition over Inheritance.",
    skim: ["Interface = multiple CAN-DO roles; Abstract Class = shared state", "Diamond conflict in Java default methods forces explicit override", "Composition wraps via interface -> immune to fragile base class"],
  },
  "oops-relationships": {
    companies: ["Amazon", "Microsoft", "Uber"],
    focus: "Core LLD vocabulary — distinguish Association (USES-A), Aggregation (weak HAS-A), Composition (strong PART-OF), and IS-A.",
    skim: ["Aggregation: child survives if parent is deleted (Team -> Player)", "Composition: child dies with parent (House -> Room)", "C++: value/unique_ptr = Composition; non-owning ptr/ref = Aggregation"],
  },
  "oops-vtable": {
    companies: ["Rubrik", "Google", "Microsoft"],
    focus: "Rubrik & Microsoft C++/JVM deep-dive — object vptr -> vtable layout, virtual destructors, and JIT devirtualization.",
    skim: ["Every polymorphic object carries a vptr -> shared class vtable", "C++: ALWAYS make base destructor virtual to prevent subclass leaks", "Constructors can't be virtual because vptr isn't set yet"],
  },
  "oops-copy-equality": {
    companies: ["Amazon", "Microsoft", "Rubrik", "Google"],
    focus: "HashMap equals()/hashCode() contract, mutable key bugs, defensive copying, and C++ std::move.",
    skim: ["a.equals(b) MUST imply a.hashCode() == b.hashCode()", "Mutating a key inside a HashMap makes it permanently unfindable", "Defensive copy mutable List/Date fields in ctor AND getters"],
  },
  "oops-generics-variance": {
    companies: ["Google", "Microsoft", "Amazon"],
    focus: "Why List<Dog> is NOT a List<Animal>, PECS (? extends vs ? super), and Java Type Erasure vs C++/C#.",
    skim: ["PECS: Producer Extends (read), Consumer Super (write)", "Java Generics are invariant & erased at runtime (no new T())", "Java Arrays are covariant -> runtime ArrayStoreException risk"],
  },
  "oops-cohesion-lod": {
    companies: ["Amazon", "Uber", "Microsoft"],
    focus: "Distinguishes SDE-2 from SDE-1: Tell Don't Ask, Law of Demeter, fixing Anemic Domain Models & Feature Envy.",
    skim: ["Law of Demeter: kill train wrecks like a.getB().getC().run()", "Tell, Don't Ask: put order.ship() inside Order, not Service", "Constructor DI beats Service Locator for testability"],
  },
  "oops-double-dispatch": {
    companies: ["Google", "Rubrik", "Microsoft"],
    focus: "SDE-3+ deep-dive — Single vs Double Dispatch (Visitor Pattern) and Spring @Transactional self-invocation proxy bug.",
    skim: ["Java/C++ only dispatch dynamically on 'this' (Single Dispatch)", "Visitor bounces a.accept(v) -> v.visitA(this) for Double Dispatch", "Calling this.txMethod() bypasses Spring's Dynamic Proxy!"],
  },
  "oops-concurrency": {
    companies: ["Rubrik", "Google", "Uber", "Meta"],
    focus: "Staff/SDE-3 favorite — Safe Publication, private lock objects, ConcurrentHashMap computeIfAbsent, and False Sharing.",
    skim: ["Never lock on 'this' -> use private final Object lock", "final fields get a JVM freeze barrier for Safe Publication", "LongAdder beats AtomicLong by eliminating 64B cache-line false sharing"],
  },
};

export function getCompanyMeta(id) {
  const base = CHAPTER_COMPANY_META[id] || {
    companies: ["Google", "Amazon", "Microsoft"],
    focus: "Core big-tech interview concept.",
    skim: [],
  };
  return { ...base, level: CHAPTER_LEVELS[id] || 2 };
}
