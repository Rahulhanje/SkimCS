// Curated world-class LLD & HLD resources
const RES = {
  refGuru: { title: "Refactoring.Guru — Design Patterns", meta: "REFACTORING.GURU", desc: "Best visual catalog of all 22 GoF patterns, UML, and multi-language code.", url: "https://refactoring.guru/design-patterns" },
  awesomeLld: { title: "Awesome Low-Level Design (GitHub)", meta: "ASHISHPS1 / GITHUB", desc: "Top open-source LLD interview repo with clean UML + Java/Python/C++ solutions.", url: "https://github.com/ashishps1/awesome-low-level-design" },
  headFirst: { title: "Head First Design Patterns (O'Reilly)", meta: "CLASSIC BOOK", desc: "Industry-standard intuitive deep dive into OO design & patterns.", url: "https://www.oreilly.com/library/view/head-first-design/9781492077992/" },
  fowler: { title: "Martin Fowler — Architecture & Refactoring", meta: "MARTINFOWLER.COM", desc: "Canonical essays on clean OO design, SOLID, and enterprise patterns.", url: "https://martinfowler.com/architecture/" },
  ddia: { title: "Designing Data-Intensive Applications", meta: "MARTIN KLEPPMANN", desc: "The gold standard on replication, partitioning, consensus, and transactions.", url: "https://dataintensive.net/" },
  sdPrimer: { title: "The System Design Primer (GitHub)", meta: "DONNEMARTIN / GITHUB", desc: "Most starred HLD interview guide covering scaling, caching, and case studies.", url: "https://github.com/donnemartin/system-design-primer" },
  byteByteGo: { title: "ByteByteGo — System Design Visuals", meta: "ALEX XU", desc: "Clear HLD blueprints and interview walkthroughs for real-world systems.", url: "https://bytebytego.com/" },
  raftPaper: { title: "The Secret Lives of Data — Raft", meta: "RAFT VISUALIZATION", desc: "Definitive visual walkthrough of Raft leader election & log replication.", url: "https://thesecretlivesofdata.com/raft/" },
};

export const STUDY_CONTENT = {
  /* ==================== LLD (14 CHAPTERS) ==================== */
  "lld-oop-uml": {
    theory: [
      "In an LLD interview, your first 5 minutes are spent identifying <strong>Core Entities</strong> and mapping their <strong>UML Class Relationships</strong>. Interviewers specifically check whether you distinguish ownership strength: <strong>Composition</strong> (strong part-of, cascade delete) vs <strong>Aggregation</strong> (weak has-a, independent lifecycle) vs <strong>Association</strong> (peer uses-a).",
      "Always default to <strong>Composition over Inheritance</strong>. Deep inheritance trees couple subclasses tightly to base-class implementation details, whereas composing small interfaces lets you swap behavior cleanly at runtime."
    ],
    diagram: [
      { title: "House", sub: "1 (Filled Diamond)", x: 60 },
      { title: "Room", sub: "1..* (Lifecycle Bound)", x: 340 },
      { title: "Department <>-- Professor", sub: "Hollow Diamond (Independent)", x: 620 },
    ],
    code: `// Composition: House creates & owns Room lifecycle
class House {
  private final List<Room> rooms = List.of(new Room("Living"));
}

// Aggregation: Professors exist outside Department
class Department {
  private final List<Professor> faculty;
  Department(List<Professor> faculty) { this.faculty = faculty; }
}`,
    qa: [
      { q: "When should I use an Abstract Class vs an Interface in LLD?", a: "Use an Interface to define a capability/contract (e.g., PaymentStrategy, Flyable) across unrelated classes. Use an Abstract Class when subclasses share common state/fields and template boilerplate." },
      { q: "Why do interviewers dislike deep inheritance hierarchies?", a: "Fragile base-class problem: changing a parent method silently breaks subclasses, and single-inheritance languages prevent mixing multiple orthogonal behaviors." }
    ],
    resources: [RES.awesomeLld, RES.headFirst, RES.fowler],
  },

  "lld-solid": {
    theory: [
      "<strong>SOLID</strong> is the backbone of maintainable LLD. <strong>SRP</strong> ensures each class has one axis of change; <strong>OCP</strong> lets you add new features via new classes instead of editing risky if/else chains; <strong>LSP</strong> guarantees subtypes honor base contracts; <strong>ISP</strong> splits fat interfaces; <strong>DIP</strong> injects abstractions instead of concrete SDKs.",
      "In machine coding rounds, the fastest way to signal Senior-level LLD is applying <strong>OCP + DIP</strong>: define an interface for every volatile requirement (pricing, notifications, payment gateway) and inject it via constructor."
    ],
    diagram: [
      { title: "OrderService", sub: "High-level Policy", x: 60 },
      { title: "<<interface>> PaymentGW", sub: "DIP Abstraction", x: 340 },
      { title: "Stripe / Razorpay", sub: "OCP Extensions", x: 620 },
    ],
    code: `interface PaymentGateway { boolean charge(double amount); }

class CheckoutService {
  private final PaymentGateway gateway; // DIP: depend on abstraction
  CheckoutService(PaymentGateway gw) { this.gateway = gw; }
  void checkout(double amt) { gateway.charge(amt); }
}`,
    qa: [
      { q: "Give a real violation of Liskov Substitution (LSP).", a: "Square extending Rectangle where setWidth() also mutates height—breaking a caller that expects area == width * height independently." },
      { q: "Does SRP mean a class can only have one method?", a: "No! It means one cohesive responsibility (one stakeholder/reason to change). A Repository class can have save(), findById(), and delete()." }
    ],
    resources: [RES.fowler, RES.refGuru, RES.awesomeLld],
  },

  "lld-singleton-factory": {
    theory: [
      "<strong>Singleton</strong> ensures a class has exactly one global instance (e.g., ConnectionPool, ConfigManager, Logger). Always mention <strong>Thread Safety</strong>: use Double-Checked Locking with <code>volatile</code> (in Java) or an Enum/Static Holder singleton so two threads never race to instantiate duplicates.",
      "<strong>Factory Method</strong> encapsulates object creation logic behind a creator method so client code depends only on the product interface, satisfying Open/Closed and Dependency Inversion."
    ],
    diagram: [
      { title: "Client Code", sub: "PaymentFactory.create(type)", x: 60 },
      { title: "PaymentFactory", sub: "Encapsulates new()", x: 340 },
      { title: "UPI / Card / Wallet", sub: "implements Payment", x: 620 },
    ],
    code: `class ConnectionPool {
  private static volatile ConnectionPool instance;
  private ConnectionPool() {}
  public static ConnectionPool getInstance() {
    if (instance == null) {
      synchronized (ConnectionPool.class) {
        if (instance == null) instance = new ConnectionPool();
      }
    }
    return instance;
  }
}`,
    qa: [
      { q: "Why is 'volatile' mandatory in Java Double-Checked Locking?", a: "Without volatile, JVM instruction reordering can publish a partially constructed object reference to another thread before the constructor finishes." },
      { q: "Factory Method vs Abstract Factory?", a: "Factory Method creates one product (e.g., Payment). Abstract Factory creates families of related products (e.g., DarkButton + DarkCheckbox vs LightButton + LightCheckbox)." }
    ],
    resources: [RES.refGuru, RES.headFirst, RES.awesomeLld],
  },

  "lld-builder-prototype": {
    theory: [
      "<strong>Builder</strong> solves the telescoping-constructor anti-pattern when an object has 4+ optional parameters (like <code>HttpRequest</code> or <code>ParkingTicket</code>) and guarantees <strong>immutability</strong> once <code>.build()</code> validates and returns the object.",
      "<strong>Prototype</strong> creates new objects by cloning a pre-configured template when initialization is expensive (e.g., DB-loaded game assets). Be careful to distinguish <strong>Shallow Copy</strong> (shared nested references) vs <strong>Deep Copy</strong>."
    ],
    diagram: [
      { title: "HttpRequest.Builder", sub: ".url().auth().timeout()", x: 60 },
      { title: ".build()", sub: "Validates Invariants", x: 340 },
      { title: "Immutable HttpRequest", sub: "Thread-Safe Object", x: 620 },
    ],
    code: `class HttpRequest {
  final String url; final int timeoutMs;
  private HttpRequest(Builder b) { this.url = b.url; this.timeoutMs = b.timeoutMs; }
  static class Builder {
    String url; int timeoutMs = 3000;
    Builder url(String u) { this.url = u; return this; }
    Builder timeout(int ms) { this.timeoutMs = ms; return this; }
    HttpRequest build() { return new HttpRequest(this); }
  }
}`,
    qa: [
      { q: "Why prefer Builder over JavaBeans setters?", a: "Setters leave the object in a mutable, half-constructed state across threads. Builder validates all invariants once inside build() and produces an immutable object." }
    ],
    resources: [RES.refGuru, RES.awesomeLld],
  },

  "lld-structural-1": {
    theory: [
      "These three structural wrappers look identical in UML (all wrap another object), so interviewers love asking their difference: <strong>Adapter</strong> <em>changes</em> the interface to make incompatible code work together; <strong>Decorator</strong> keeps the same interface and <em>stacks</em> new behaviors dynamically; <strong>Proxy</strong> keeps the same interface to <em>control access</em> (caching, auth, lazy init).",
      "Classic real-world examples: Java I/O streams (<code>BufferedInputStream(FileInputStream)</code>) are Decorators; Spring <code>@Transactional</code> / <code>@Cacheable</code> are Proxies; third-party payment SDK wrappers are Adapters."
    ],
    diagram: [
      { title: "Client", sub: "calls DataSource", x: 60 },
      { title: "EncryptionDecorator", sub: "wraps Compression", x: 340 },
      { title: "FileDataSource", sub: "Core Implementation", x: 620 },
    ],
    code: `interface DataSource { void write(String data); }

class CompressionDecorator implements DataSource {
  private final DataSource wrappee;
  CompressionDecorator(DataSource s) { this.wrappee = s; }
  public void write(String d) { wrappee.write(gzip(d)); }
}`,
    qa: [
      { q: "Decorator vs Proxy in one sentence?", a: "Decorators are composed by the caller to add layers of behavior; Proxies usually manage the real service lifecycle internally to enforce access control, caching, or remote calls." }
    ],
    resources: [RES.refGuru, RES.headFirst],
  },

  "lld-structural-2": {
    theory: [
      "<strong>Facade</strong> provides a clean, high-level entry point over a complex web of subsystems (e.g., <code>OrderFacade.placeOrder()</code> coordinating Inventory, Payment, Shipping, and Notifications) without preventing power users from accessing subsystems directly.",
      "<strong>Composite</strong> lets you build recursive tree structures (File/Folder, UI Component/Container, Org Chart) where leaves and containers share one interface (<code>getSize()</code>, <code>render()</code>)."
    ],
    diagram: [
      { title: "Client", sub: "orderFacade.placeOrder()", x: 60 },
      { title: "OrderFacade", sub: "Orchestrates 4 Services", x: 340 },
      { title: "Inv / Pay / Ship / Mail", sub: "Subsystems", x: 620 },
    ],
    code: `interface FileNode { int getSize(); }
class Folder implements FileNode {
  List<FileNode> children = new ArrayList<>();
  public int getSize() {
    return children.stream().mapToInt(FileNode::getSize).sum();
  }
}`,
    qa: [
      { q: "When can a Facade become an anti-pattern?", a: "When it turns into a God Object containing business logic instead of simply delegating and orchestrating subsystem calls." }
    ],
    resources: [RES.refGuru, RES.awesomeLld],
  },

  "lld-behavioral-1": {
    theory: [
      "<strong>Observer</strong> defines a 1-to-many subscription mechanism so when a Subject changes state (e.g., <code>OrderPaid</code>, stock price tick), all registered listeners are notified automatically without tight coupling.",
      "<strong>Strategy</strong> extracts interchangeable algorithms (Surge Pricing, Parking Allocation, Route Sorting) into separate classes behind one interface so behavior swaps cleanly at runtime."
    ],
    diagram: [
      { title: "PricingContext", sub: "has-a PricingStrategy", x: 60 },
      { title: "<<interface>> Strategy", sub: "calculate(fare)", x: 340 },
      { title: "Regular / Surge / Promo", sub: "Pluggable Algos", x: 620 },
    ],
    code: `interface PricingStrategy { double calc(double base); }

class RideService {
  private PricingStrategy strategy;
  void setStrategy(PricingStrategy s) { this.strategy = s; }
  double quote(double base) { return strategy.calc(base); }
}`,
    qa: [
      { q: "Strategy vs State Pattern?", a: "Structurally identical! In Strategy, the client explicitly chooses and injects the algorithm. In State, the object transitions itself automatically between states based on internal events." }
    ],
    resources: [RES.refGuru, RES.headFirst],
  },

  "lld-behavioral-2": {
    theory: [
      "<strong>Command</strong> encapsulates a request as an object with <code>execute()</code> and <code>undo()</code>, powering text-editor undo stacks, transactional job queues, and remote controls.",
      "<strong>Chain of Responsibility</strong> links handlers sequentially (<code>Auth -> RateLimit -> Validator -> Controller</code>), letting each handler either process, enrich, or short-circuit the request."
    ],
    diagram: [
      { title: "AuthHandler", sub: "verify JWT", x: 60 },
      { title: "RateLimitHandler", sub: "check quota", x: 340 },
      { title: "Controller", sub: "handle business logic", x: 620 },
    ],
    code: `interface Command { void execute(); void undo(); }

class CommandHistory {
  Deque<Command> undoStack = new ArrayDeque<>();
  void run(Command c) { c.execute(); undoStack.push(c); }
  void undo() { if (!undoStack.isEmpty()) undoStack.pop().undo(); }
}`,
    qa: [
      { q: "Where is Chain of Responsibility used in real frameworks?", a: "Express.js middleware (next()), Java Servlet Filters, Netty ChannelPipeline, and Logger frameworks (DEBUG -> INFO -> ERROR)." }
    ],
    resources: [RES.refGuru, RES.awesomeLld],
  },

  "lld-parking-lot": {
    theory: [
      "<strong>Parking Lot</strong> is the #1 most common LLD machine coding interview question. Start by clarifying: multiple floors? multiple entry/exit gates? spot types (Compact, Large, EV, Handicap)? hourly vs flat pricing?",
      "Design clean separation: <code>ParkingLot</code> (Singleton) owns <code>Floor</code>s -> <code>ParkingSpot</code>s; <code>ParkingStrategy</code> (Strategy Pattern) picks the optimal spot (e.g., MinHeap by distance to entry gate); <code>PaymentService</code> computes fees on exit."
    ],
    diagram: [
      { title: "EntryGate", sub: "assigns via Strategy", x: 60 },
      { title: "ParkingLot -> Floor", sub: "List<ParkingSpot>", x: 340 },
      { title: "Ticket + ExitGate", sub: "FeeCalculator + Unpark", x: 620 },
    ],
    code: `interface SpotStrategy { Optional<Spot> find(List<Floor> floors, VehicleType t); }

synchronized Ticket park(Vehicle v) {
  Spot spot = strategy.find(floors, v.type).orElseThrow(LotFullException::new);
  spot.assign(v);
  return new Ticket(spot, Instant.now());
}`,
    qa: [
      { q: "How do you handle 2 cars entering different gates at the same millisecond?", a: "Lock at the spot/floor level (or use ConcurrentHashMap / DB optimistic locking WHERE occupied = false) instead of a coarse global lock on the entire lot." },
      { q: "How do you find the nearest spot in O(log N)?", a: "Maintain a Min-Heap (PriorityQueue) of free spots per EntryGate ordered by distance." }
    ],
    resources: [RES.awesomeLld, RES.refGuru],
  },

  "lld-elevator": {
    theory: [
      "An <strong>Elevator System</strong> tests your grasp of state modeling, concurrency, and scheduling algorithms. Key classes: <code>ElevatorController</code>, <code>ElevatorCar</code> (floor, direction, state), <code>InternalButton</code>, <code>ExternalButton</code>, and <code>DispatchStrategy</code>.",
      "Use the <strong>LOOK / SCAN algorithm</strong>: each car maintains a Min-Heap for UP requests and a Max-Heap for DOWN requests so it serves every request along its current direction before reversing—eliminating floor starvation."
    ],
    diagram: [
      { title: "FloorPanel (F0..F5)", sub: "ExternalRequest(floor, dir)", x: 60 },
      { title: "ElevatorController", sub: "LOOK / Nearest Dispatcher", x: 340 },
      { title: "ElevatorCar [A, B]", sub: "upMinHeap + downMaxHeap", x: 620 },
    ],
    code: `class ElevatorCar {
  int currentFloor = 0; Direction dir = Direction.IDLE;
  PriorityQueue<Integer> upQueue = new PriorityQueue<>();
  PriorityQueue<Integer> downQueue = new PriorityQueue<>(Collections.reverseOrder());
}`,
    qa: [
      { q: "Why is LOOK better than FCFS (First-Come First-Served)?", a: "FCFS causes wild zig-zagging (F1 -> F10 -> F2 -> F9), wasting power and maximizing average wait time. LOOK sweeps smoothly in one direction." }
    ],
    resources: [RES.awesomeLld, RES.headFirst],
  },

  "lld-vending-machine": {
    theory: [
      "<strong>Vending Machine</strong> is the textbook interview question for the <strong>State Design Pattern</strong>. Instead of sprawling <code>if (state == IDLE) ... else if (state == HAS_MONEY)</code> conditionals, every state is a dedicated class implementing <code>VendingState</code>.",
      "Each state cleanly enforces legal transitions (e.g., <code>IdleState</code> rejects <code>selectItem()</code>, while <code>DispensingState</code> rejects <code>insertCoin()</code> and <code>refund()</code>)."
    ],
    diagram: [
      { title: "IdleState", sub: "insertCoin() ->", x: 60 },
      { title: "HasMoneyState", sub: "selectItem() ->", x: 340 },
      { title: "DispensingState", sub: "dispense() -> Idle/OOS", x: 620 },
    ],
    code: `interface VendingState {
  void insertCoin(VendingMachine m, int amt);
  void selectItem(VendingMachine m, String code);
  void dispense(VendingMachine m);
}`,
    qa: [
      { q: "How do you handle exact change / coin inventory?", a: "Keep a CoinInventory map (denomination -> count) and run a greedy/DP change-making check before transitioning to DispensingState." }
    ],
    resources: [RES.awesomeLld, RES.refGuru],
  },

  "lld-lru-cache": {
    theory: [
      "<strong>LRU Cache</strong> is both a classic DSA and LLD concurrency question. To achieve strict <strong>O(1) get()</strong> and <strong>O(1) put()</strong>, combine a <code>HashMap&lt;K, Node&gt;</code> (O(1) lookup) with a <strong>Doubly Linked List</strong> (O(1) node removal, move-to-head, and tail eviction).",
      "Use dummy <code>head</code> and <code>tail</code> sentinel nodes to eliminate all null-pointer edge cases during unlink/insert operations. In multithreaded LLD, wrap with a <code>ReentrantReadWriteLock</code> or striped locks."
    ],
    diagram: [
      { title: "HashMap<K, Node*>", sub: "O(1) Direct Pointer", x: 60 },
      { title: "HEAD <-> [MRU] <-> [..]", sub: "Doubly Linked List", x: 340 },
      { title: "[LRU] <-> TAIL", sub: "O(1) Evict on Full", x: 620 },
    ],
    code: `public V get(K key) {
  Node<K,V> node = map.get(key);
  if (node == null) return null;
  dll.moveToHead(node); // O(1) unlink + attach after dummy head
  return node.val;
}`,
    qa: [
      { q: "How would you extend this to support TTL expiration?", a: "Store expiresAt on each Node. Perform lazy expiration inside get(), plus an optional background cleaner thread or timing wheel for proactive eviction." }
    ],
    resources: [RES.awesomeLld, RES.fowler],
  },

  "lld-bookmyshow": {
    theory: [
      "<strong>BookMyShow / Ticket Booking</strong> centers on one critical LLD challenge: <strong>Concurrency & Seat Locking</strong>. Two users selecting seat <code>B3</code> simultaneously must never both succeed.",
      "Production solution: use a temporary <strong>Seat Lock with TTL (e.g., 10 minutes)</strong> stored in Redis (<code>SET seat:show1:B3 userA NX EX 600</code>) or DB Optimistic Locking (<code>version</code> column) during payment checkout. If payment fails or times out, the seat auto-releases."
    ],
    diagram: [
      { title: "User A & User B", sub: "Concurrent book(B3)", x: 60 },
      { title: "SeatLockManager", sub: "Redis NX EX 600 / CAS", x: 340 },
      { title: "Booking + Payment", sub: "Confirm -> BOOKED", x: 620 },
    ],
    code: `// Optimistic Concurrency Control in SQL
UPDATE show_seats
SET status = 'BOOKED', user_id = :uid, version = version + 1
WHERE show_id = :sid AND seat_id = :seat AND status = 'FREE' AND version = :v;
// If rowsAffected == 0 -> throw SeatAlreadyBookedException`,
    qa: [
      { q: "Pessimistic vs Optimistic Locking for ticket booking?", a: "Optimistic locking (version CAS) scales better under normal load without holding DB row locks; Pessimistic/Redis TTL locks give better UX during checkout so a user's seat isn't stolen while typing card details." }
    ],
    resources: [RES.awesomeLld, RES.ddia],
  },

  "lld-splitwise": {
    theory: [
      "<strong>Splitwise</strong> combines clean OO modeling (<code>SplitStrategy</code> for EQUAL, EXACT, PERCENTAGE splits) with a graph optimization problem: <strong>Simplify Debts (Minimum Cash Flow)</strong>.",
      "To simplify group debts, compute each member's <strong>net balance</strong> (total paid − total owed). Put net creditors in a Max-Heap and net debtors in a Min-Heap, then greedily settle the largest debtor against the largest creditor until both heaps empty."
    ],
    diagram: [
      { title: "Expense + SplitStrategy", sub: "Equal / Exact / %", x: 60 },
      { title: "Net Balance Sheet", sub: "Alice:+60, Dave:-50...", x: 340 },
      { title: "Min-Cash-Flow Heaps", sub: "Minimal Transfers", x: 620 },
    ],
    code: `while (!debtors.isEmpty() && !creditors.isEmpty()) {
  var d = debtors.poll(); var c = creditors.poll();
  int amt = Math.min(-d.bal, c.bal);
  transfers.add(new Transfer(d.user, c.user, amt));
  if (d.bal + amt < 0) debtors.add(new Bal(d.user, d.bal + amt));
  if (c.bal - amt > 0) creditors.add(new Bal(c.user, c.bal - amt));
}`,
    qa: [
      { q: "Is greedy heap matching always mathematically optimal?", a: "It produces at most N-1 transactions in O(N log N). Finding the absolute minimum number of transactions is NP-Complete (Subset Sum), so greedy heap matching is the practical production standard." }
    ],
    resources: [RES.awesomeLld, RES.refGuru],
  },

  /* ==================== HLD (15 CHAPTERS) ==================== */
  "load-balancer": {
    theory: [
      "A <strong>Load Balancer</strong> sits between clients and backend pools to distribute traffic, terminate TLS, run active health checks, and enable zero-downtime deployments. Know the difference between <strong>L4 (TCP/UDP)</strong> (fast, packet-level, AWS NLB) and <strong>L7 (HTTP/gRPC)</strong> (content-aware routing by path/headers, NGINX/Envoy/ALB).",
      "Choose algorithms deliberately: <strong>Round Robin</strong> for uniform stateless work, <strong>Least Connections</strong> for long-lived or uneven requests, <strong>IP Hash</strong> for sticky sessions (though externalizing state to Redis is preferred)."
    ],
    diagram: [
      { title: "Clients", sub: "HTTPS Requests", x: 60 },
      { title: "L7 Load Balancer", sub: "TLS + Health Checks", x: 340 },
      { title: "Stateless App Pool", sub: "Auto-Scaled Nodes", x: 620 },
    ],
    code: `upstream api_pool {
  least_conn;
  server 10.0.1.11:8080 max_fails=3 fail_timeout=10s;
  server 10.0.1.12:8080 max_fails=3 fail_timeout=10s;
}`,
    qa: [
      { q: "Isn't the Load Balancer itself a Single Point of Failure?", a: "Avoid SPOF with Active-Passive (VRRP/Keepalived floating IP) or Active-Active multi-LB pools fronted by Geo-DNS / BGP Anycast." }
    ],
    resources: [RES.sdPrimer, RES.byteByteGo],
  },

  "caching": {
    theory: [
      "<strong>Caching</strong> exploits locality of reference: RAM reads (~1–3ms) are ~30–50x faster than DB disk reads (~50–100ms). Master the 3 core patterns: <strong>Cache-Aside</strong> (lazy load on miss, invalidate on write), <strong>Write-Through</strong> (sync write to cache+DB), and <strong>Write-Back</strong> (fast cache write + async DB flush).",
      "In HLD interviews, always proactively address 3 cache hazards: <strong>Cache Stampede / Thundering Herd</strong> (fix via request coalescing / mutex locks), <strong>Cache Penetration</strong> (fix via Bloom Filters / caching nulls), and <strong>Hot Keys</strong> (fix via local L1 cache + key salting)."
    ],
    diagram: [
      { title: "App Server", sub: "1. Check Redis first", x: 60 },
      { title: "Redis (RAM)", sub: "Hit: ~3ms | TTL + LRU", x: 340 },
      { title: "Postgres (Disk)", sub: "Miss Fallback: ~85ms", x: 620 },
    ],
    code: `// Cache-Aside Read Path
val = redis.get(key);
if (val == null) {
  val = db.query("SELECT * FROM users WHERE id = ?", id);
  redis.setex(key, 300, val); // 5-min TTL
}
return val;`,
    qa: [
      { q: "On a write, should you update the cache or invalidate (delete) it?", a: "Usually invalidate (delete) the key after updating the DB. Concurrent updates can write stale values out-of-order if you try to update both." }
    ],
    resources: [RES.sdPrimer, RES.ddia, RES.byteByteGo],
  },

  "rate-limiter": {
    theory: [
      "A <strong>Rate Limiter</strong> protects downstream services from DDoS, runaway retry storms, and noisy neighbors by returning <code>HTTP 429 Too Many Requests</code> with a <code>Retry-After</code> header.",
      "<strong>Token Bucket</strong> (Stripe, AWS) allows controlled short bursts; <strong>Fixed Window</strong> uses minimal memory but suffers 2x boundary spikes; <strong>Sliding Window Counter</strong> blends accuracy with O(1) Redis memory. In distributed setups, execute check-and-decrement atomically via a <strong>Redis Lua script</strong>."
    ],
    diagram: [
      { title: "API Client", sub: "Burst Requests", x: 60 },
      { title: "API Gateway + Redis Lua", sub: "Atomic Token Bucket", x: 340 },
      { title: "200 OK / 429 Reject", sub: "Protects Upstream", x: 620 },
    ],
    code: `-- Atomic Redis Lua Token Bucket check
local tokens = tonumber(redis.call("GET", KEYS[1]) or ARGV[1])
if tokens < 1 then return 0 end
redis.call("DECR", KEYS[1])
return 1`,
    qa: [
      { q: "How do you rate limit across 20 stateless API Gateway nodes?", a: "Use a centralized Redis cluster with atomic Lua scripts (to avoid read-then-write race conditions across gateways) or sticky routing per client key." }
    ],
    resources: [RES.byteByteGo, RES.sdPrimer],
  },

  "hld-consistent-hashing": {
    theory: [
      "Standard modular hashing (<code>hash(key) % N</code>) breaks during scaling because changing <code>N</code> remaps almost every key, causing massive cache misses. <strong>Consistent Hashing</strong> places both servers and keys on a circular <code>0..2^32-1</code> hash ring, routing each key clockwise to the first server.",
      "Adding or removing a node remaps only <strong>K / N</strong> keys on average. Adding <strong>Virtual Nodes</strong> (100–200 points per physical server) smooths out key distribution and spreads failover load evenly."
    ],
    diagram: [
      { title: "hash(key) -> Ring Angle", sub: "0 .. 2^32 - 1", x: 60 },
      { title: "Clockwise Walk", sub: "Binary Search TreeMap", x: 340 },
      { title: "Virtual Node -> Server", sub: "Only K/N keys move", x: 620 },
    ],
    code: `// O(log N) lookup using a sorted TreeMap
Map.Entry<Long, String> entry = ring.ceilingEntry(hash(key));
if (entry == null) entry = ring.firstEntry(); // wrap around ring
return entry.getValue();`,
    qa: [
      { q: "How many virtual nodes per physical server is typical?", a: "Usually 100–200 virtual nodes per server reduces standard deviation of load distribution to under 5–10%." }
    ],
    resources: [RES.ddia, RES.byteByteGo, RES.sdPrimer],
  },

  "hld-sharding-replication": {
    theory: [
      "<strong>Replication</strong> copies the same data across nodes for read scaling and high availability (Primary handles writes, Replicas serve reads). Watch out for <strong>Replication Lag</strong>—fix 'read-your-own-writes' by routing a user's reads to Primary for 2 seconds after they write.",
      "<strong>Sharding (Partitioning)</strong> splits data across independent databases to scale writes and storage. Pick a high-cardinality shard key (e.g., <code>user_id</code>) to avoid hot shards, and know that cross-shard JOINs and distributed transactions become expensive."
    ],
    diagram: [
      { title: "Shard Router", sub: "hash(user_id) % N", x: 60 },
      { title: "Shard 1..N Primaries", sub: "Write Scaling", x: 340 },
      { title: "Async Read Replicas", sub: "Read Scaling + HA", x: 620 },
    ],
    code: `-- Pick a shard key with high cardinality & co-located queries
-- Good: shard by tenant_id or user_id
-- Bad: shard by created_at (all today's writes hit 1 hot shard!)`,
    qa: [
      { q: "How do you handle a celebrity user causing a hot shard?", a: "Append a small random salt (0..9) to the hot key on writes, and scatter-gather reads across those 10 salted keys." }
    ],
    resources: [RES.ddia, RES.sdPrimer],
  },

  "hld-kafka": {
    theory: [
      "<strong>Apache Kafka</strong> is a distributed, append-only commit log organized into <strong>Topics</strong> split into ordered <strong>Partitions</strong>. Unlike traditional queues that delete messages on read, Kafka retains events on disk and lets each <strong>Consumer Group</strong> track its own offset.",
      "Crucial interview rule: ordering is guaranteed <em>only within a single partition</em> (use a partition key like <code>order_id</code>), and max parallelism inside one consumer group equals the <strong>number of partitions</strong>."
    ],
    diagram: [
      { title: "Producers", sub: "key=orderId -> Partition", x: 60 },
      { title: "Topic [P0, P1, P2]", sub: "Append-Only Disk Log", x: 340 },
      { title: "Consumer Group", sub: "1 Partition per Consumer", x: 620 },
    ],
    code: `// Guarantee ordering for all events of the same orderId:
kafkaProducer.send(new ProducerRecord<>("orders", orderId, payload));
// Enable idempotent consumers using processed_event_id table`,
    qa: [
      { q: "How do you achieve at-least-once vs exactly-once processing?", a: "Kafka defaults to at-least-once (commit offset after processing). Make consumers idempotent (deduplicate by event_id) for effective exactly-once outcomes." }
    ],
    resources: [RES.ddia, RES.byteByteGo],
  },

  "hld-cdn-dns": {
    theory: [
      "<strong>DNS</strong> translates hostnames to IPs via hierarchical caching (Browser -> OS -> Recursive Resolver -> Root -> TLD -> Authoritative). <strong>Geo-DNS / Anycast</strong> directs users to the closest regional cluster.",
      "A <strong>CDN</strong> (Cloudflare, CloudFront, Akamai) caches static assets, images, and HLS video segments at global Edge PoPs—slashing latency from ~200ms (Origin) to ~15ms and offloading >90% of bandwidth from your origin servers."
    ],
    diagram: [
      { title: "User Browser", sub: "Geo-DNS -> Nearest PoP", x: 60 },
      { title: "CDN Edge PoP", sub: "Cache-Control: max-age", x: 340 },
      { title: "Origin / S3", sub: "Pulled only on Miss", x: 620 },
    ],
    code: `Cache-Control: public, max-age=31536000, immutable
# Versioned assets (/app.8f2a9c.js) cache safely for 1 year!`,
    qa: [
      { q: "Push CDN vs Pull CDN?", a: "Pull CDN fetches from Origin on first miss (simpler, great for most websites). Push CDN pre-uploads heavy content ahead of time (e.g., Netflix Open Connect)." }
    ],
    resources: [RES.sdPrimer, RES.byteByteGo],
  },

  "hld-cap": {
    theory: [
      "<strong>CAP Theorem</strong> states that during a <strong>Network Partition (P)</strong>, a distributed data store must sacrifice either <strong>Consistency (C)</strong> (every read returns the latest write or errors) or <strong>Availability (A)</strong> (every non-failing node returns a response, possibly stale).",
      "<strong>PACELC</strong> extends CAP: <em>if Partition -> choose A or C; Else (normal operation) -> choose Latency (L) or Consistency (C)</em>. Even without partitions, synchronous replication adds latency."
    ],
    diagram: [
      { title: "Network Partition (P)", sub: "Inevitable in Distributed", x: 60 },
      { title: "CP Systems", sub: "Spanner, ZooKeeper, etcd", x: 340 },
      { title: "AP Systems", sub: "Cassandra, DynamoDB", x: 620 },
    ],
    code: `// Tunable Quorum (Dynamo / Cassandra):
// W + R > N guarantees strong consistency (e.g., N=3, W=2, R=2)
// W=1, R=1 gives lowest latency & high availability (eventual)`,
    qa: [
      { q: "Why can't a distributed system be 'CA'?", a: "Networks always drop packets or split eventually. You cannot prevent partitions (P), so you only get to pick CP or AP when one happens." }
    ],
    resources: [RES.ddia, RES.sdPrimer],
  },

  "hld-raft": {
    theory: [
      "<strong>Raft</strong> is an understandable consensus algorithm (equivalent to Paxos) used by etcd, CockroachDB, and Consul. Every node is either a <strong>Leader</strong>, <strong>Follower</strong>, or <strong>Candidate</strong>, advancing through monotonically increasing <strong>Terms</strong>.",
      "If followers stop receiving Leader heartbeats, a randomized election timeout fires, a Candidate requests votes, and the first node to gather a <strong>majority quorum (N/2 + 1)</strong> becomes Leader and replicates log entries."
    ],
    diagram: [
      { title: "Leader (Term T)", sub: "AppendEntries Heartbeats", x: 60 },
      { title: "Quorum (3 of 5)", sub: "Commits Log Entry", x: 340 },
      { title: "Failover Election", sub: "Randomized Timeout -> T+1", x: 620 },
    ],
    code: `// Raft Quorum Math:
// 3 nodes -> tolerates 1 failure (quorum = 2)
// 5 nodes -> tolerates 2 failures (quorum = 3)
// Always deploy an ODD number of consensus nodes!`,
    qa: [
      { q: "Why does Raft use randomized election timeouts (e.g. 150–300ms)?", a: "To prevent split votes where all followers time out simultaneously and become candidates at the exact same millisecond." }
    ],
    resources: [RES.raftPaper, RES.ddia],
  },

  "hld-saga-2pc": {
    theory: [
      "Across microservices with separate databases, you cannot use a single SQL <code>BEGIN...COMMIT</code>. <strong>Two-Phase Commit (2PC)</strong> provides strict ACID atomicity via Prepare/Commit phases, but holds locks and blocks if the coordinator crashes.",
      "Modern microservices use the <strong>Saga Pattern</strong>: each service commits locally and publishes an event; if a downstream step fails, earlier services execute <strong>compensating transactions</strong> (e.g., <code>RefundCard</code>, <code>CancelOrder</code>). Pair with the <strong>Transactional Outbox Pattern</strong> to avoid dual-write bugs."
    ],
    diagram: [
      { title: "Order Created", sub: "Local Commit + Outbox", x: 60 },
      { title: "Payment Charged", sub: "Compensate: Refund()", x: 340 },
      { title: "Inventory Failed", sub: "Triggers Rollback Chain", x: 620 },
    ],
    code: `// Transactional Outbox prevents DB-commit + Kafka-crash mismatch:
BEGIN;
  INSERT INTO orders ...;
  INSERT INTO outbox_events (type, payload) VALUES ('OrderCreated', ...);
COMMIT; -- CDC (Debezium) relays outbox_events reliably to Kafka`,
    qa: [
      { q: "Orchestration Saga vs Choreography Saga?", a: "Choreography uses decentralized events (simple for 2–3 steps, messy for 8+). Orchestration uses a central state machine (Temporal / Step Functions) for visibility and complex retries." }
    ],
    resources: [RES.ddia, RES.fowler, RES.byteByteGo],
  },

  "hld-url-shortener": {
    theory: [
      "<strong>URL Shortener</strong> is a classic 100:1 read-heavy system. Back-of-the-envelope: 100M new URLs/month (~40 writes/sec) and ~4,000 reads/sec. A 7-character <strong>Base62</strong> key (<code>[a-zA-Z0-9]</code>) yields <code>62^7 ≈ 3.5 trillion</code> unique URLs—enough for decades.",
      "Generate collision-free IDs via Snowflake or a pre-allocated Key Generation Service (KGS), cache hot mappings in Redis, and serve redirects via HTTP <code>302</code> (if analytics required) or <code>301</code> (browser-cached)."
    ],
    diagram: [
      { title: "POST /shorten", sub: "KGS Base62 -> DynamoDB", x: 60 },
      { title: "GET /{code}", sub: "Redis Cache (~8ms)", x: 340 },
      { title: "HTTP 302 Redirect", sub: "Async Click Analytics", x: 620 },
    ],
    code: `function toBase62(num) {
  const chars = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let s = "";
  while (num > 0) { s = chars[num % 62] + s; num = Math.floor(num / 62); }
  return s.padStart(7, "0");
}`,
    qa: [
      { q: "Why not just use MD5(longUrl).substring(0, 7)?", a: "Hash truncation causes collisions, requiring a DB read-before-write check. Unique counter/Snowflake + Base62 guarantees zero collisions." }
    ],
    resources: [RES.byteByteGo, RES.sdPrimer],
  },

  "hld-whatsapp": {
    theory: [
      "<strong>WhatsApp / Chat</strong> requires persistent bi-directional <strong>WebSocket</strong> connections held by stateful Chat Gateways. Maintain a Redis session map (<code>userId -> gatewayNodeId</code>) so Sender's gateway knows which gateway holds Receiver's socket.",
      "Persist messages in a wide-column store like <strong>Cassandra / HBase</strong> partitioned by <code>channel_id</code> and clustered by time-sortable <strong>Snowflake message_id</strong>. Offline users receive APNs/FCM push alerts and sync missed messages on reconnect."
    ],
    diagram: [
      { title: "WebSocket Gateway", sub: "500k Conns / Server", x: 60 },
      { title: "Message Router + Kafka", sub: "Online vs Offline Split", x: 340 },
      { title: "Cassandra + APNs/FCM", sub: "Ordered History + Push", x: 620 },
    ],
    code: `-- Cassandra schema for fast chronological chat pagination
CREATE TABLE messages (
  channel_id bigint,
  message_id bigint, -- Snowflake ID (time-ordered)
  sender_id  bigint,
  body       text,
  PRIMARY KEY ((channel_id), message_id)
) WITH CLUSTERING ORDER BY (message_id DESC);`,
    qa: [
      { q: "How do group chats scale to 500 members?", a: "Each member subscribes to a group inbox queue; fan-out writes message pointers to active members' gateways while storing the payload once." }
    ],
    resources: [RES.byteByteGo, RES.ddia],
  },

  "hld-twitter": {
    theory: [
      "<strong>Twitter / News Feed</strong> is defined by the <strong>Fan-Out Trade-off</strong>: <strong>Fan-Out on Write (Push)</strong> pre-computes every follower's home timeline in Redis so reads are instant O(1), but breaks when a celebrity with 50M followers tweets.",
      "The winning interview answer is <strong>Hybrid Fan-Out</strong>: Push tweets to Redis lists for normal users (&lt;10k followers), and Pull + merge celebrity tweets dynamically at read time."
    ],
    diagram: [
      { title: "Tweet Service", sub: "Check Follower Count", x: 60 },
      { title: "Push Workers (<10k)", sub: "LPUSH -> Redis Feeds", x: 340 },
      { title: "Pull Merge (>10k)", sub: "Merge Celeb on Read", x: 620 },
    ],
    code: `// Hybrid Timeline Read
const precomputed = redis.lrange("feed:" + userId, 0, 50);
const celebTweets = fetchRecentFromFollowedCelebrities(userId);
return mergeAndSortByTimestamp(precomputed, celebTweets).slice(0, 50);`,
    qa: [
      { q: "What about inactive users who haven't logged in for months?", a: "Skip Redis fan-out for users inactive >30 days to save massive RAM; compute their feed on demand if they return." }
    ],
    resources: [RES.byteByteGo, RES.sdPrimer, RES.ddia],
  },

  "hld-uber": {
    theory: [
      "<strong>Uber Dispatch</strong> ingests ~1M+ driver GPS pings/sec. Never write ephemeral GPS pings to disk-backed SQL—keep active driver locations in sharded <strong>in-memory spatial indexes</strong> (Redis Geo / QuadTree / Uber's <strong>H3 Hexagonal Grid</strong>).",
      "When a rider requests a trip, query the rider's H3 cell + 6 surrounding hexagons, filter available drivers, call the ETA Routing Service, and lock the selected driver with a short TTL offer so two riders never match the same car."
    ],
    diagram: [
      { title: "Driver GPS (4s ping)", sub: "In-Memory H3 Shards", x: 60 },
      { title: "Dispatch Matcher", sub: "K-Ring Hexagon Search", x: 340 },
      { title: "ETA + Driver Lock", sub: "Atomic Trip Offer", x: 620 },
    ],
    code: `// Redis Geospatial lookup within 3km radius
GEOSEARCH drivers:city:sf FROMLONLAT -122.419 37.774 BYRADIUS 3 km ASC COUNT 10`,
    qa: [
      { q: "Why does Uber prefer H3 Hexagons over square Geohashes?", a: "Every hexagon has 6 equidistant neighbors, avoiding the diagonal distortion and edge-case discontinuities of rectangular grids." }
    ],
    resources: [RES.byteByteGo, RES.sdPrimer],
  },

  "hld-netflix": {
    theory: [
      "<strong>Netflix</strong> splits cleanly into a <strong>Control Plane</strong> (AWS microservices: auth, recommendations, playback metadata) and a <strong>Data Plane</strong> (<strong>Open Connect CDN</strong> appliances embedded directly inside ISPs).",
      "On upload, raw studio masters go through an async <strong>Transcoding DAG</strong> splitting video into 4-second chunks across multiple resolutions (4K, 1080p, 720p, 480p) and codecs (AV1/H.265) for <strong>Adaptive Bitrate Streaming (HLS/DASH)</strong>."
    ],
    diagram: [
      { title: "Studio Upload -> S3", sub: "Async Transcode DAG", x: 60 },
      { title: "Multi-Bitrate Chunks", sub: "4K / 1080p / 720p HLS", x: 340 },
      { title: "ISP Open Connect CDN", sub: "Adaptive Player Fetch", x: 620 },
    ],
    code: `# HLS Adaptive Bitrate Manifest (.m3u8)
#EXT-X-STREAM-INF:BANDWIDTH=8000000,RESOLUTION=3840x2160
4k/playlist.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=2500000,RESOLUTION=1280x720
720p/playlist.m3u8`,
    qa: [
      { q: "How does Netflix avoid congesting the public internet at 8 PM?", a: "Predictive caching pushes popular/new releases overnight during off-peak hours directly onto ISP-embedded Open Connect servers." }
    ],
    resources: [RES.byteByteGo, RES.sdPrimer],
  },

  /* ==================== NEW EXPANDED SYLLABUS (12 CHAPTERS) ==================== */
  "lld-concurrency": {
    theory: [
      "SDE-2/3 LLD interviews heavily test <strong>Concurrency &amp; Thread Safety</strong>: Producer-Consumer queues, custom ThreadPools, Deadlock prevention (always acquire locks in global order), and choosing between <code>ReentrantLock</code>, <code>ReadWriteLock</code>, and lock-free <code>Atomic</code> CAS.",
      "Always use a <code>while</code> loop (never <code>if</code>) around <code>wait()</code> / <code>Condition.await()</code> to guard against spurious wakeups."
    ],
    diagram: [
      { title: "Producers", sub: "lock -> while(full) await", x: 60 },
      { title: "Bounded BlockingQueue", sub: "notFull / notEmpty Cond", x: 340 },
      { title: "Worker ThreadPool", sub: "take() -> signal notFull", x: 620 },
    ],
    code: `public void put(T item) throws InterruptedException {
  lock.lock();
  try {
    while (queue.size() == capacity) notFull.await();
    queue.add(item);
    notEmpty.signal();
  } finally { lock.unlock(); }
}`,
    qa: [
      { q: "How do you prevent Deadlocks in LLD (e.g., Bank Account Transfer)?", a: "Enforce strict lock ordering: always lock the account with the smaller accountId first, eliminating circular wait." }
    ],
    resources: [RES.awesomeLld, RES.fowler],
  },

  "lld-logger": {
    theory: [
      "A <strong>Logging Framework (Log4j)</strong> is a favorite machine-coding test because it cleanly combines 3 patterns: <strong>Singleton</strong> (LogManager), <strong>Chain of Responsibility</strong> (DEBUG -> INFO -> WARN -> ERROR level routing), and <strong>Observer/Strategy</strong> (multiple Appenders: Console, File, DB).",
      "For high throughput, decouple caller threads from slow disk I/O using an <strong>Async Appender</strong> backed by a bounded ring buffer / BlockingQueue."
    ],
    diagram: [
      { title: "Logger (Singleton)", sub: "log(level, msg)", x: 60 },
      { title: "Level Chain", sub: "DEBUG -> INFO -> ERROR", x: 340 },
      { title: "LogAppender Sink", sub: "Console / File / DB", x: 620 },
    ],
    code: `abstract class LogHandler {
  protected LogLevel level; protected LogHandler next;
  public void handle(LogLevel lvl, String msg) {
    if (lvl.ordinal() >= this.level.ordinal()) write(msg);
    if (next != null) next.handle(lvl, msg);
  }
}`,
    qa: [
      { q: "How do you avoid blocking API threads when writing logs to disk?", a: "Push LogEvent objects onto an in-memory bounded queue and flush batches asynchronously on a background flusher thread." }
    ],
    resources: [RES.awesomeLld, RES.refGuru],
  },

  "lld-board-game": {
    theory: [
      "Board games (<strong>Snake &amp; Ladder, Chess, Tic-Tac-Toe</strong>) test clean domain modeling and extensibility. Keep the game loop clean with a <code>Deque&lt;Player&gt;</code> for turns, a <code>Board</code> of <code>Cell</code>s, and a single <code>Jump(start, end)</code> entity for both snakes and ladders.",
      "For Chess, apply the <strong>Strategy Pattern</strong> per piece (<code>MoveValidator</code> for Rook/Knight/Bishop) and the <strong>Command Pattern</strong> for move undo/history."
    ],
    diagram: [
      { title: "GameController", sub: "Deque<Player> turn loop", x: 60 },
      { title: "Board + Cell[][]", sub: "Jump(start, end)", x: 340 },
      { title: "Dice / MoveValidator", sub: "Pluggable Rules", x: 620 },
    ],
    code: `class Jump { final int start, end; } // start < end = Ladder, start > end = Snake
Player cur = players.pollFirst();
int nextPos = board.resolveJump(cur.pos + dice.roll());
if (nextPos == board.size) declareWinner(cur);
players.addLast(cur);`,
    qa: [
      { q: "How do you check win condition in NxN Tic-Tac-Toe in O(1)?", a: "Maintain int[] rows, int[] cols, int diag, int antiDiag counters (+1 for P1, -1 for P2). A player wins the instant any counter reaches ±N." }
    ],
    resources: [RES.awesomeLld, RES.headFirst],
  },

  "lld-rate-limiter": {
    theory: [
      "In an <strong>LLD Rate Limiter</strong> interview, focus on clean interfaces, extensibility across algorithms (Token Bucket, Sliding Window), and <strong>fine-grained thread safety</strong> per user.",
      "Store per-user state in a <code>ConcurrentHashMap&lt;String, Bucket&gt;</code> and synchronize on the individual <code>Bucket</code> object (not the entire service!) so Alice's requests never block Bob's."
    ],
    diagram: [
      { title: "RateLimiterFactory", sub: "Builds Algo Strategy", x: 60 },
      { title: "ConcurrentHashMap", sub: "userId -> UserBucket", x: 340 },
      { title: "synchronized(bucket)", sub: "Lazy Token Refill", x: 620 },
    ],
    code: `public boolean allowRequest(String userId) {
  Bucket b = buckets.computeIfAbsent(userId, k -> new Bucket(cap, rate));
  synchronized (b) {
    b.refill(System.nanoTime());
    if (b.tokens >= 1) { b.tokens--; return true; }
    return false;
  }
}`,
    qa: [
      { q: "Why use Lazy Refill instead of a background timer thread per user?", a: "With 10M users, background timers burn CPU/threads. Lazy refill computes elapsed = now - lastRefillTime on demand inside allowRequest() in O(1)." }
    ],
    resources: [RES.awesomeLld, RES.refGuru],
  },

  "lld-pubsub": {
    theory: [
      "Designing an <strong>In-Memory Pub-Sub / Kafka</strong> is a top SDE-2 machine coding round. Core entities: <code>QueueMediator</code>, <code>Topic</code> (append-only list of Messages), and <code>TopicSubscriber</code> (wraps an <code>ISubscriber</code> + <code>AtomicInteger offset</code> + dedicated <code>SubscriberWorker</code> thread).",
      "Crucial feature: each subscriber reads independently at its own speed and can call <code>resetOffset(0)</code> to replay historical events."
    ],
    diagram: [
      { title: "Publisher", sub: "topic.publish(msg)", x: 60 },
      { title: "Topic (Append Log)", sub: "List<Message> + notify()", x: 340 },
      { title: "SubscriberWorkers", sub: "Independent Atomic Offsets", x: 620 },
    ],
    code: `// Inside SubscriberWorker run() loop:
synchronized (topicSub) {
  while (topicSub.offset.get() >= topic.messages.size()) topicSub.wait();
  Message m = topic.messages.get(topicSub.offset.getAndIncrement());
  topicSub.subscriber.consume(m);
}`,
    qa: [
      { q: "How do you prevent a slow subscriber from blocking fast subscribers?", a: "Each TopicSubscriber runs on its own worker thread (or executor task) reading from the shared immutable message list using its own offset." }
    ],
    resources: [RES.awesomeLld, RES.ddia],
  },

  "lld-atm": {
    theory: [
      "An <strong>ATM Machine</strong> combines two GoF patterns seamlessly: <strong>State Pattern</strong> for the card/PIN/menu lifecycle and <strong>Chain of Responsibility</strong> for the Cash Dispenser (<code>$2000 -> $500 -> $100</code>).",
      "Always validate total ATM cash balance and denomination availability <em>before</em> deducting the user's bank account, or roll back cleanly on failure."
    ],
    diagram: [
      { title: "ATMState (State Pattern)", sub: "Idle -> HasCard -> Withdraw", x: 60 },
      { title: "CashDispenser Chain", sub: "$2000 -> $500 -> $100", x: 340 },
      { title: "BankAccountService", sub: "Atomic Debit / Rollback", x: 620 },
    ],
    code: `abstract class CashDispenser {
  protected CashDispenser next;
  public void dispense(int rem) { /* take max notes, pass remainder to next */ }
}`,
    qa: [
      { q: "What if the ATM has $2000 and $100 notes, and the user asks for $500?", a: "The $2000 handler takes 0 notes and forwards $500 to the $500 handler (empty -> forwards to $100 handler which dispenses 5x$100)." }
    ],
    resources: [RES.awesomeLld, RES.refGuru],
  },

  "hld-storage-engines": {
    theory: [
      "From <strong>DDIA Chapter 3 (Kleppmann)</strong>: every database uses either a <strong>B-Tree</strong> (Postgres, MySQL InnoDB) or an <strong>LSM-Tree</strong> (Cassandra, RocksDB, LevelDB, ScyllaDB). B-Trees update fixed 4KB–16KB pages in-place—great for predictable O(log N) reads and ACID OLTP.",
      "<strong>LSM-Trees</strong> append writes sequentially to a WAL + RAM MemTable, then flush sorted immutable <strong>SSTables</strong> and merge them via background Compaction. Result: vastly higher write throughput at the cost of read amplification (mitigated by Bloom Filters)."
    ],
    diagram: [
      { title: "Write -> WAL + MemTable", sub: "Sequential Append (LSM)", x: 60 },
      { title: "Flush -> SSTables", sub: "Immutable Sorted Files", x: 340 },
      { title: "Background Compaction", sub: "Merge + Drop Tombstones", x: 620 },
    ],
    code: `-- Rule of thumb in HLD interviews:
-- Heavy random writes / time-series / chat logs -> LSM-Tree (Cassandra, RocksDB)
-- Complex queries / ACID / balanced read-write -> B-Tree (PostgreSQL, MySQL)`,
    qa: [
      { q: "How are DELETEs handled in an immutable LSM-Tree?", a: "Deletes append a special 'Tombstone' marker to the MemTable. The actual data is reclaimed later during SSTable compaction." }
    ],
    resources: [RES.ddia, RES.byteByteGo],
  },

  "hld-protocols": {
    theory: [
      "Know when to pick each network protocol: <strong>REST (HTTP/JSON)</strong> for public browser-facing APIs; <strong>gRPC (HTTP/2 + Protobuf)</strong> for ultra-low-latency internal microservice RPCs; <strong>SSE</strong> for one-way server-to-client streams (AI token streaming, live feeds); <strong>WebSockets</strong> for full-duplex real-time apps (chat, collaborative docs, gaming).",
      "Also distinguish <strong>Forward Proxy</strong> (protects/hides clients, e.g., corporate VPN) vs <strong>Reverse Proxy</strong> (protects/routes to backend servers, e.g., NGINX, Cloudflare)."
    ],
    diagram: [
      { title: "Public Edge: REST / SSE", sub: "HTTP/JSON + Caching", x: 60 },
      { title: "API Gateway (Rev Proxy)", sub: "TLS + Auth + Routing", x: 340 },
      { title: "Internal Mesh: gRPC", sub: "HTTP/2 Binary Protobuf", x: 620 },
    ],
    code: `// gRPC Protobuf contract (strongly typed, binary serialized)
service OrderService {
  rpc CreateOrder (OrderRequest) returns (OrderResponse);
}`,
    qa: [
      { q: "Why does ChatGPT use SSE instead of WebSockets for streaming responses?", a: "Token generation is strictly one-way (server -> client) after the prompt POST. SSE works cleanly over standard HTTP/2, proxies, and load balancers with built-in reconnection." }
    ],
    resources: [RES.byteByteGo, RES.sdPrimer],
  },

  "hld-snowflake-bloom": {
    theory: [
      "<strong>Twitter Snowflake</strong> solves distributed unique ID generation without a central DB bottleneck: 1 sign bit + <strong>41-bit timestamp</strong> + <strong>10-bit datacenter/machine ID</strong> + <strong>12-bit sequence</strong> = 4,096 unique, time-sortable 64-bit IDs per millisecond per machine.",
      "<strong>Bloom Filters</strong> are ultra-compact probabilistic bit arrays using <code>k</code> hash functions. They have <strong>0% false negatives</strong> (if a bit is 0, the key is definitely absent) and tunable ~1% false positives—saving millions of useless disk lookups in Cassandra, Bigtable, and Web Crawlers."
    ],
    diagram: [
      { title: "41b Timestamp", sub: "Roughly Time-Sortable", x: 60 },
      { title: "10b Node ID", sub: "1,024 Workers (No DB Lock)", x: 340 },
      { title: "12b Sequence", sub: "4,096 IDs / ms / node", x: 620 },
    ],
    code: `// 64-bit Snowflake bit-packing
const id = ((now - EPOCH) << 22n) | (datacenterId << 17n) | (workerId << 12n) | seq;`,
    qa: [
      { q: "What happens if NTP clock skew moves a Snowflake server's clock backward?", a: "Refuse to generate IDs until the clock catches up (if small skew <5ms), or fail over / alert if skew is large, to guarantee monotonic uniqueness." }
    ],
    resources: [RES.byteByteGo, RES.ddia],
  },

  "hld-typeahead": {
    theory: [
      "<strong>Search Autocomplete (Typeahead)</strong> must respond in &lt;20ms on every keystroke. Storing queries in a standard <strong>Trie</strong> still requires traversing huge subtrees—so pre-cache the <strong>Top-K (e.g., Top 5)</strong> most popular completions directly inside every Trie node!",
      "Decouple the hot read path from analytics: log raw searches to Kafka -> run periodic Spark/MapReduce aggregation -> build a fresh Trie snapshot offline and swap it atomically into read servers."
    ],
    diagram: [
      { title: "Client (Debounced 150ms)", sub: "GET /suggest?q=sys", x: 60 },
      { title: "In-Memory Sharded Trie", sub: "O(L) Top-5 at Node", x: 340 },
      { title: "Offline Spark Pipeline", sub: "Rebuilds Trie Hourly", x: 620 },
    ],
    code: `class TrieNode {
  Map<Character, TrieNode> children = new HashMap<>();
  List<String> topK = new ArrayList<>(5); // precomputed O(1) fetch!
}`,
    qa: [
      { q: "How do you scale the Trie if it doesn't fit on one server?", a: "Shard by prefix range (e.g., 'a'–'g' on Shard 1, 'h'–'n' on Shard 2) using historical query distribution rather than naive alphabetical splits." }
    ],
    resources: [RES.byteByteGo, RES.sdPrimer],
  },

  "hld-web-crawler": {
    theory: [
      "A <strong>Web Crawler</strong> balances <strong>Politeness</strong> (never hammer one host—respect <code>robots.txt</code> and route each domain to a dedicated FIFO queue with a delay) and <strong>Priority</strong> (re-crawl news sites frequently, static blogs rarely).",
      "Prevent infinite loops & wasted bandwidth using a <strong>Bloom Filter</strong> for URL-seen deduplication and <strong>SimHash / MD5</strong> for content deduplication."
    ],
    diagram: [
      { title: "URL Frontier", sub: "Priority + Host Politeness", x: 60 },
      { title: "Distributed Fetchers", sub: "Local DNS Cache + HTTP", x: 340 },
      { title: "Bloom + SimHash -> Index", sub: "Dedup + Extract Links", x: 620 },
    ],
    code: `// Politeness Queue: hash(hostname) -> dedicated worker queue
// Ensures at most 1 request per host every N seconds`,
    qa: [
      { q: "How do you avoid 'Spider Traps' (infinite dynamic calendar URLs)?", a: "Enforce max URL length, max crawl depth per domain, and anomaly detection on repetitive URL patterns." }
    ],
    resources: [RES.byteByteGo, RES.sdPrimer],
  },

  "hld-payment-system": {
    theory: [
      "A <strong>Payment System</strong> prioritizes <strong>Exactly-Once financial correctness</strong> over raw throughput. Protect against flaky mobile retries using a client-generated <strong>Idempotency-Key</strong> stored with a UNIQUE DB constraint so duplicate POSTs return the original result without double-charging.",
      "Record every movement of money in an immutable, append-only <strong>Double-Entry Ledger</strong> (every transaction writes a Debit row and a Credit row summing to 0) and run nightly <strong>PSP Reconciliation</strong> jobs against Stripe/bank settlement files."
    ],
    diagram: [
      { title: "Payment API + IdemKey", sub: "Blocks Duplicate Retries", x: 60 },
      { title: "Double-Entry Ledger", sub: "Sum(Debits + Credits) = 0", x: 340 },
      { title: "PSP + Reconciliation", sub: "Webhooks + Nightly Audit", x: 620 },
    ],
    code: `-- Append-only Double-Entry Ledger (never UPDATE balances directly!)
INSERT INTO ledger_entries (tx_id, account_id, amount) VALUES
  ('tx_99', 'buyer_12', -100.00),
  ('tx_99', 'merchant_5', +100.00);`,
    qa: [
      { q: "Why never store just a mutable 'balance' column?", a: "Mutable balances lose audit history and make debugging discrepancies impossible. Double-entry ledgers provide a cryptographic-grade audit trail." }
    ],
    resources: [RES.byteByteGo, RES.ddia],
  },
};

export function renderReadMode(container, concept, study) {
  const data = study || {
    theory: [concept.subtitle],
    diagram: [],
    code: "// Code example coming soon",
    qa: [],
    resources: [RES.awesomeLld, RES.sdPrimer],
  };

  // Build crisp static SVG diagram (zero animation!)
  let diagramSvg = "";
  if (data.diagram && data.diagram.length) {
    const boxes = data.diagram
      .map((n, i) => {
        const dark = i === 1;
        const arrow =
          i < data.diagram.length - 1
            ? `<line x1="${n.x + 224}" y1="95" x2="${data.diagram[i + 1].x - 6}" y2="95" stroke="#161614" stroke-width="1.8" marker-end="url(#rm-arr)" />`
            : "";
        return `
          <g transform="translate(${n.x}, 55)">
            <rect x="3" y="3" width="220" height="80" rx="6" fill="#ebe7dd" />
            <rect width="220" height="80" rx="6" fill="${dark ? "#161614" : "#ffffff"}" stroke="#161614" stroke-width="1.5" />
            <text x="110" y="35" text-anchor="middle" fill="${dark ? "#ffffff" : "#161614"}" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="13.5">${n.title}</text>
            <text x="110" y="57" text-anchor="middle" fill="${dark ? "#a1a1aa" : "#57544c"}" font-family="IBM Plex Mono, monospace" font-size="10.5">${n.sub}</text>
          </g>
          ${arrow}
        `;
      })
      .join("");

    diagramSvg = `
      <div class="read-card">
        <h2>Architecture &amp; Structure <span class="read-tag">STATIC DIAGRAM</span></h2>
        <div class="read-diagram-box">
          <svg viewBox="0 0 900 190" preserveAspectRatio="xMidYMid meet">
            <defs>
              <marker id="rm-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#161614"/>
              </marker>
            </defs>
            ${boxes}
          </svg>
        </div>
      </div>
    `;
  }

  const escCode = data.code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  container.innerHTML = `
    <div class="read-card">
      <h2>Core Theory &amp; Interview Mental Model <span class="read-tag">READ MODE</span></h2>
      ${data.theory.map((p) => `<p class="read-prose">${p}</p>`).join("")}
    </div>

    ${diagramSvg}

    <div class="read-card">
      <h2>Interview-Ready Code / Contract <span class="read-tag">REFERENCE CODE</span></h2>
      <div class="read-code-wrap">
        <button class="copy-code-btn" id="btn-copy-code">Copy</button>
        <pre class="read-code">${escCode}</pre>
      </div>
    </div>

    ${
      data.qa && data.qa.length
        ? `<div class="read-card">
            <h2>Top Interview Follow-Ups <span class="read-tag">Q&amp;A</span></h2>
            <div class="qa-list">
              ${data.qa
                .map(
                  (item) => `
                <div class="qa-item">
                  <div class="qa-q">Q: ${item.q}</div>
                  <div class="qa-a">${item.a}</div>
                </div>`
                )
                .join("")}
            </div>
          </div>`
        : ""
    }

    <div class="read-card">
      <h2>Best Curated Resources <span class="read-tag">FURTHER STUDY</span></h2>
      <div class="resources-grid">
        ${data.resources
          .map(
            (r) => `
          <a class="res-link" href="${r.url}" target="_blank" rel="noopener noreferrer">
            <span class="res-meta">${r.meta}</span>
            <span class="res-title">${r.title} ↗</span>
            <span class="res-desc">${r.desc}</span>
          </a>`
          )
          .join("")}
      </div>
    </div>
  `;

  const copyBtn = document.getElementById("btn-copy-code");
  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      navigator.clipboard?.writeText(data.code);
      copyBtn.textContent = "Copied!";
      setTimeout(() => (copyBtn.textContent = "Copy"), 1400);
    });
  }
}
