export const OOPS_TOPICS = [
  {
    id: "oops-pillars",
    group: "1. Core OOPS (L1)",
    eyebrow: "OOPS 01 — FOUNDATIONS (L1)",
    title: "4 Pillars & Real Intuition",
    subtitle: "Move past textbook definitions: explain Encapsulation, Abstraction, Inheritance, and Polymorphism with real production trade-offs.",
    tag: "OOPS L1",
    boxes: [
      { title: "Encapsulation", sub: "Protect invariants (private)", accent: "#2563eb" },
      { title: "Abstraction", sub: "Hide HOW, expose WHAT", accent: "#059669" },
      { title: "Inheritance", sub: "IS-A reuse (use sparingly)", accent: "#d97706" },
      { title: "Polymorphism", sub: "1 interface, many forms", accent: "#161614" },
    ],
    summary: "<strong>Encapsulation vs Abstraction:</strong> Encapsulation is <em>data hiding</em> (making <code>balance</code> private so nobody sets <code>balance = -500</code>). Abstraction is <em>complexity hiding</em> (calling <code>pay()</code> without knowing Stripe's HTTP/TLS internals).",
    tableHeaders: ["Pillar", "Real Engineering Purpose"],
    tableRows: [
      ["Encapsulation", "Enforces class invariants by guarding mutable state behind validated methods."],
      ["Abstraction", "Decouples callers from implementation details via clean interfaces."],
      ["Inheritance", "Shares code/subtyping via IS-A; deep trees cause fragile base-class bugs."],
      ["Polymorphism", "Eliminates switch/if-else chains by dispatching calls dynamically to subtypes."],
    ],
    code: `// Encapsulation protects invariants; Polymorphism removes if/else:
interface Notifier { void send(String msg); }
void alertAll(List<Notifier> channels, String msg) {
  for (Notifier n : channels) n.send(msg); // dynamic dispatch!
}`,
    qa: [
      { q: "Encapsulation vs Abstraction in one crisp sentence?", a: "Abstraction is the design-level view (hiding HOW something works behind an interface); Encapsulation is the implementation-level guard (hiding internal state behind private fields)." }
    ],
  },
  {
    id: "oops-constructors",
    group: "1. Core OOPS (L1)",
    eyebrow: "OOPS 02 — OBJECT LIFECYCLE (L1)",
    title: "Constructors, Access & Final",
    subtitle: "Master object initialization order, constructor chaining, access modifiers, and why immutability prevents subtle bugs.",
    tag: "OOPS L1",
    boxes: [
      { title: "Static Init", sub: "Class load (once)", accent: "#7c3aed" },
      { title: "Parent Ctor", sub: "super(...) runs first", accent: "#2563eb" },
      { title: "Child Ctor", sub: "this(...) & final fields", accent: "#059669" },
    ],
    summary: "<strong>Initialization Order Trap:</strong> Static blocks run once on class load → Parent fields &amp; constructor → Child fields &amp; constructor. <strong>Never call an overridable method inside a constructor</strong> — the child's fields are still uninitialized (null/0)!",
    tableHeaders: ["Modifier", "Visibility Scope"],
    tableRows: [
      ["private", "Same class only — default choice for all fields."],
      ["protected", "Same package + subclasses (even in other packages)."],
      ["package-private (default)", "Same package only — great for modular internal helpers."],
      ["final / const / readonly", "Field assigned once; class cannot be subclassed; method cannot be overridden."],
    ],
    code: `// Trap: calling overrideable method from Base constructor!
class Base { Base() { init(); } void init() {} }
class Sub extends Base {
  String name = "SkimCS"; // runs AFTER Base()!
  @Override void init() { System.out.println(name); } // prints NULL!
}`,
    qa: [
      { q: "Why should a constructor never leak 'this' or call overridable methods?", a: "The subclass hasn't finished initializing its fields yet, causing NullPointerExceptions or partially constructed objects to become visible to other threads." }
    ],
  },
  {
    id: "oops-polymorphism",
    group: "1. Core OOPS (L1)",
    eyebrow: "OOPS 03 — BINDING & DISPATCH (L1)",
    title: "Overloading vs Overriding",
    subtitle: "Understand Compile-Time (Static) vs Runtime (Dynamic) binding and why static/private methods are hidden, not overridden.",
    tag: "POLYMORPHISM",
    boxes: [
      { title: "Overloading", sub: "Compile-time (ref type)", accent: "#2563eb" },
      { title: "Overriding", sub: "Runtime (actual object)", accent: "#059669" },
      { title: "Method Hiding", sub: "static -> Compile-time!", accent: "#dc2626" },
    ],
    summary: "<strong>Overloading</strong> resolves at <strong>compile time</strong> using the <em>declared reference type</em>. <strong>Overriding</strong> resolves at <strong>runtime</strong> using the <em>actual object in heap</em>. Fields and <code>static</code> methods are NEVER polymorphic — they always bind to the reference type!",
    tableHeaders: ["Feature", "Overloading", "Overriding"],
    tableRows: [
      ["Binding Time", "Compile-time (Static)", "Runtime (Dynamic via vtable)"],
      ["Signature", "Same name, DIFFERENT parameters", "Exact same name & parameters"],
      ["Return Type", "Can differ (not alone sufficient)", "Same or narrower (Covariant return)"],
      ["static / private / final", "Can be overloaded", "Cannot be overridden (static is hidden)"],
    ],
    code: `Animal a = new Dog();
a.speak();     // Runtime -> Dog.speak() (Polymorphic!)
a.staticFn();  // Compile-time -> Animal.staticFn() (Method Hiding!)
// a.field     -> Animal.field (Fields are NEVER polymorphic!)`,
    qa: [
      { q: "Can an overriding method throw a broader checked exception or narrow visibility?", a: "No! Violates Liskov Substitution (LSP): overriding methods can only WIDEN visibility (protected -> public) and NARROW checked exceptions." }
    ],
  },
  {
    id: "oops-abstract-interface",
    group: "1. Core OOPS (L1)",
    eyebrow: "OOPS 04 — CONTRACTS & REUSE (L1)",
    title: "Abstract Class vs Interface",
    subtitle: "Know when to use an Abstract Class vs Interface, how languages solve the Diamond Problem, and Composition over Inheritance.",
    tag: "CONTRACTS",
    boxes: [
      { title: "Interface", sub: "CAN-DO capability (multi)", accent: "#059669" },
      { title: "Abstract Class", sub: "IS-A shared state + code", accent: "#2563eb" },
      { title: "Composition", sub: "HAS-A runtime swap", accent: "#161614" },
    ],
    summary: "<strong>Diamond Problem:</strong> Multiple class inheritance causes ambiguity when two parents hold conflicting state/methods. Java/C# ban multiple class inheritance and allow multiple <strong>Interfaces</strong> (if two interfaces share a <code>default</code> method, the class MUST explicitly override it). C++ solves it with <code>virtual</code> inheritance.",
    tableHeaders: ["Dimension", "Interface", "Abstract Class"],
    tableRows: [
      ["Instance State", "No mutable fields (constants only)", "Can hold instance fields & constructors"],
      ["Multiple Inheritance", "Yes (implements A, B, C)", "No (extends 1 class only in Java/C#)"],
      ["Best Used For", "Cross-cutting roles (Comparable, Payable)", "Shared template boilerplate + common state"],
    ],
    code: `// Java Diamond Resolution for default interface methods:
interface A { default void hi() {} }
interface B { default void hi() {} }
class C implements A, B {
  @Override public void hi() { A.super.hi(); } // mandatory disambiguation!
}`,
    qa: [
      { q: "Why does 'Effective Java' say Prefer Composition over Inheritance?", a: "Inheritance exposes parent internals (e.g. InstrumentedHashSet double-counting when addAll() internally calls add()). Composition wraps via interface so parent refactors never break you." }
    ],
  },
  {
    id: "oops-vtable",
    group: "2. Intermediate OOPS (L2)",
    eyebrow: "OOPS 05 — RUNTIME INTERNALS (L2)",
    title: "Memory Layout & vtable Dispatch",
    subtitle: "Look under the hood: how JVM/C++ objects lay out headers, vptr pointers, and vtables to execute virtual calls in O(1).",
    tag: "VTABLE",
    boxes: [
      { title: "Heap Object", sub: "[Header / vptr | fields]", accent: "#2563eb" },
      { title: "Class vtable", sub: "[slot0 -> Dog::speak]", accent: "#161614" },
      { title: "CPU Call", sub: "1 pointer deref (~1ns)", accent: "#059669" },
    ],
    summary: "Every polymorphic object stores a hidden <strong><code>vptr</code></strong> (or JVM Klass pointer) pointing to its class's shared <strong><code>vtable</code></strong> (array of method function pointers). Calling <code>a.speak()</code> compiles to <code>a->vptr[SLOT_SPEAK](a)</code> — O(1) lookup, plus JIT devirtualizes monomorphic call sites to 0 overhead!",
    tableHeaders: ["Mechanism", "What Happens Under the Hood"],
    tableRows: [
      ["vptr (per object)", "Adds 8 bytes (or 4B compressed OOPs in JVM) to every object instance."],
      ["vtable (per class)", "One static table per class shared by all instances; stores overridden function pointers."],
      ["Virtual Destructor (C++)", "MANDATORY on polymorphic base classes — without it, 'delete basePtr' leaks subclass fields!"],
      ["JIT Devirtualization", "HotSpot JVM sees only 1 subtype loaded -> inlines virtual call directly (monomorphic inline cache)."],
    ],
    code: `// C++ Interview Classic: ALWAYS mark base destructor virtual!
class Base { public: virtual ~Base() = default; };
class Derived : public Base { int* buf = new int[100]; ~Derived() { delete[] buf; } };
Base* p = new Derived();
delete p; // Without virtual ~Base(), ~Derived() NEVER runs -> Memory Leak!`,
    qa: [
      { q: "Why can't a constructor be virtual?", a: "The vptr is initialized INSIDE the constructor! Before the constructor runs, the object doesn't even have a vtable pointer yet." }
    ],
  },
  {
    id: "oops-copy-equality",
    group: "2. Intermediate OOPS (L2)",
    eyebrow: "OOPS 06 — VALUE SEMANTICS (L2)",
    title: "Shallow/Deep Copy & equals/hashCode",
    subtitle: "Avoid aliasing bugs, enforce the equals()/hashCode() HashMap contract, and understand C++ Move Semantics.",
    tag: "VALUE OBJ",
    boxes: [
      { title: "Shallow Copy", sub: "Copies refs (aliasing bug)", accent: "#dc2626" },
      { title: "Deep / Defensive Copy", sub: "Clones mutable internals", accent: "#059669" },
      { title: "equals & hashCode", sub: "Equal objs -> Same hash!", accent: "#161614" },
    ],
    summary: "<strong>The HashMap Contract:</strong> If <code>a.equals(b)</code> is true, <code>a.hashCode() == b.hashCode()</code> <strong>MUST</strong> be true (the reverse is not required — hash collisions are legal). If you override <code>equals()</code> without <code>hashCode()</code>, looking up an equal key in a <code>HashMap</code> returns <code>null</code>!",
    tableHeaders: ["Concept", "Production Rule"],
    tableRows: [
      ["Defensive Copy", "In immutable classes, clone mutable Date/List inputs in constructor AND getters."],
      ["Mutable HashMap Key Bug", "Never mutate a field used in hashCode() after inserting the object into a HashMap — it becomes lost forever!"],
      ["C++ Rule of 5 / Move", "std::move transfers heap pointer ownership in O(1) instead of O(N) deep-copying."],
      ["Value Object (Java Record)", "Immutable, identity-less objects compared by value (Money, Coordinate, DateRange)."],
    ],
    code: `// Java Record auto-generates final fields, equals(), hashCode(), toString():
public record Money(long cents, String currency) {
  public Money { if (cents < 0) throw new IllegalArgumentException(); }
}`,
    qa: [
      { q: "What happens if you put a mutable object in a HashSet and then mutate its field?", a: "Its hashCode changes, so contains() hashes to a different bucket and returns false—even though the object is still sitting in the old bucket!" }
    ],
  },
  {
    id: "oops-generics-variance",
    group: "2. Intermediate OOPS (L2)",
    eyebrow: "OOPS 07 — TYPE SYSTEMS (L2)",
    title: "Generics, Erasure & Variance (PECS)",
    subtitle: "Why List<Dog> is NOT a subtype of List<Animal>, how PECS wildcards work, and Type Erasure vs C#/C++ generics.",
    tag: "TYPE SYSTEM",
    boxes: [
      { title: "Invariant", sub: "List<Dog> != List<Animal>", accent: "#dc2626" },
      { title: "Covariant (? extends)", sub: "READ-only Producer", accent: "#059669" },
      { title: "Contravariant (? super)", sub: "WRITE-only Consumer", accent: "#2563eb" },
    ],
    summary: "<strong>Why is <code>List&lt;Dog&gt;</code> NOT a <code>List&lt;Animal&gt;</code>?</strong> Because if it were, you could do <code>animals.add(new Cat())</code> into a list of Dogs and corrupt type safety! Remember Joshua Bloch's <strong>PECS</strong>: <strong>P</strong>roducer <code>extends</code> (read), <strong>C</strong>onsumer <code>super</code> (write).",
    tableHeaders: ["Concept", "Exact Behavior"],
    tableRows: [
      ["Arrays (Java) vs Lists", "Java Arrays are Covariant (throws ArrayStoreException at runtime); Generics are Invariant (caught at compile time!)."],
      ["? extends T (Producer)", "Safe to READ as T; CANNOT add elements (except null)."],
      ["? super T (Consumer)", "Safe to WRITE T into it; reads only return Object."],
      ["Type Erasure (Java)", "Generic types erase to Object/bound at runtime -> can't do 'new T()' or 'instanceof List<String>'."],
    ],
    code: `// PECS in action (Collections.copy):
static <T> void copy(List<? super T> dest, List<? extends T> src) {
  for (T item : src) dest.add(item); // read from Producer, write to Consumer!
}`,
    qa: [
      { q: "Java Type Erasure vs C++ Templates vs C# Reified Generics?", a: "Java erases type args at runtime (1 bytecode class, backwards compatible). C++ monomorphizes per type at compile time (zero overhead, larger binary). C# preserves generic types at runtime (reified)." }
    ],
  },
  {
    id: "oops-cohesion-lod",
    group: "2. Intermediate OOPS (L2)",
    eyebrow: "OOPS 08 — MODULAR DESIGN (L2)",
    title: "Cohesion, Coupling & Law of Demeter",
    subtitle: "Write clean Senior-level OOP using High Cohesion, Low Coupling, Tell Don't Ask, and Dependency Injection.",
    tag: "CLEAN OOP",
    boxes: [
      { title: "High Cohesion", sub: "Related data + logic live together", accent: "#059669" },
      { title: "Low Coupling", sub: "Depend on small interfaces", accent: "#2563eb" },
      { title: "Tell, Don't Ask", sub: "order.applyDiscount() not getters!", accent: "#161614" },
    ],
    summary: "<strong>Law of Demeter (Principle of Least Knowledge):</strong> Avoid 'train wrecks' like <code>user.getWallet().getBank().getBalance()</code> — only talk to your immediate friends. Combine with <strong>Tell, Don't Ask</strong>: push behavior into the object that owns the data instead of pulling getters out into a bloated Service class (Anemic Domain Model).",
    tableHeaders: ["Code Smell", "Senior Refactor"],
    tableRows: [
      ["Train Wreck (a.getB().getC().doX())", "Delegate: a.doX() (Law of Demeter)."],
      ["Anemic Domain Model", "Move validation & state transitions from OrderService into Order itself."],
      ["Feature Envy", "If Method A uses 5 getters of Object B, move the method onto Object B!"],
      ["Service Locator Anti-Pattern", "Prefer explicit Constructor Dependency Injection so dependencies are visible and mockable."],
    ],
    code: `// BAD (Ask):  if (order.getStatus() == PAID) order.setStatus(SHIPPED);
// GOOD (Tell): order.ship(); // Order enforces its own state invariants!`,
    qa: [
      { q: "What is an Anemic Domain Model?", a: "Classes that are just dumb bags of getters/setters while all business rules live in giant procedural *Service classes—losing the core benefits of encapsulation." }
    ],
  },
  {
    id: "oops-double-dispatch",
    group: "3. Advanced OOPS (L3)",
    eyebrow: "OOPS 09 — ADVANCED DISPATCH (L3)",
    title: "Double Dispatch, Visitor & Proxies",
    subtitle: "Solve runtime dispatch on TWO polymorphic types simultaneously, and understand how Spring/Hibernate Dynamic Proxies work.",
    tag: "OOPS L3",
    boxes: [
      { title: "Single Dispatch", sub: "Only receiver 'this' is dynamic", accent: "#d97706" },
      { title: "Double Dispatch", sub: "a.accept(b) -> b.visit(this)", accent: "#2563eb" },
      { title: "Dynamic Proxy / AOP", sub: "Runtime bytecode wrap (@Tx)", accent: "#161614" },
    ],
    summary: "Java/C++/C# only support <strong>Single Dispatch</strong>: <code>a.collide(b)</code> resolves <code>a</code> at runtime, but resolves <code>b</code>'s overload at <em>compile time</em>! The <strong>Visitor Pattern</strong> achieves <strong>Double Dispatch</strong> by bouncing the call back: <code>a.accept(visitor)</code> calls <code>visitor.visit(this)</code> where <code>this</code> has its exact concrete type.",
    tableHeaders: ["Advanced Technique", "Where It's Used in Production"],
    tableRows: [
      ["Double Dispatch (Visitor)", "Compilers (AST type-checking/codegen), 2D physics collision engines, expression evaluators."],
      ["Dynamic Proxy (JDK / CGLIB)", "Spring @Transactional, @Cacheable, Mockito mocks, Hibernate lazy-loading entities."],
      ["Self-Invocation Proxy Trap", "Calling this.txMethod() inside the same Spring bean bypasses the Proxy — @Transactional silently DOES NOT RUN!"],
    ],
    code: `// Double Dispatch via Visitor:
interface AstNode { void accept(Visitor v); }
class AddNode implements AstNode {
  public void accept(Visitor v) { v.visitAdd(this); } // 'this' is exact AddNode!
}`,
    qa: [
      { q: "Why does calling an @Transactional method from another method in the SAME Spring class fail?", a: "Spring wraps the bean in a Proxy. Internal 'this.method()' calls bypass the proxy interceptor completely, so no transaction starts!" }
    ],
  },
  {
    id: "oops-concurrency",
    group: "3. Advanced OOPS (L3)",
    eyebrow: "OOPS 10 — CONCURRENT OBJECTS (L3)",
    title: "Thread-Safe OOP & Safe Publication",
    subtitle: "Design lock-free and thread-safe classes at Staff level: Safe Publication, final-field freeze, Monitor confinement, and False Sharing.",
    tag: "OOPS L3",
    boxes: [
      { title: "Immutable Object", sub: "final fields -> zero locks!", accent: "#059669" },
      { title: "Safe Publication", sub: "volatile / final / lock", accent: "#2563eb" },
      { title: "False Sharing", sub: "64B CPU Cache Line Padding", accent: "#dc2626" },
    ],
    summary: "<strong>Safe Publication:</strong> Simply storing a new object into a non-<code>volatile</code> shared field can expose a <em>partially constructed</em> object to another CPU core! Make classes thread-safe via: (1) <strong>Immutability</strong> (<code>final</code> fields get a JVM freeze barrier), (2) <strong>Confinement</strong> (private lock object, never lock on <code>this</code> or String literals!), or (3) <strong>Atomic CAS</strong>.",
    tableHeaders: ["Staff-Level Pitfall", "Exact Solution"],
    tableRows: [
      ["Locking on 'this'", "External callers can lock on your object and deadlock you! Always use 'private final Object lock = new Object()'"],
      ["Check-Then-Act Race", "if (!map.containsKey(k)) map.put(k, v) is NOT atomic even on ConcurrentHashMap! Use computeIfAbsent()."],
      ["False Sharing", "Two threads updating adjacent AtomicLongs on the same 64-byte CPU cache line ping-pong L1 caches -> use @Contended / LongAdder."],
      ["Immutable Snapshot", "Copy-on-Write or immutable Value Objects let readers run 100% lock-free."],
    ],
    code: `// Staff-grade thread-safe encapsulation: private lock + atomic ops
class Counter {
  private final LongAdder count = new LongAdder(); // avoids CAS & false-sharing contention!
  public void inc() { count.increment(); }
  public long get() { return count.sum(); }
}`,
    qa: [
      { q: "Why is LongAdder up to 10x faster than AtomicLong under heavy write contention?", a: "AtomicLong causes all CPU cores to fight over a single 64-byte cache line via CAS retries. LongAdder stripes counters across per-thread cells and sums them only on read()." }
    ],
  },
];
