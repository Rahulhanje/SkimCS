export const OOPS_TOPICS = [
  {
    id: "oops-class-object",
    group: "1. Core OOPS (L1)",
    eyebrow: "OOPS 01 — A-TO-Z BASICS (L1)",
    title: "Class, Object, Memory & this",
    subtitle: "Start from zero: what a Class and Object really are, Stack vs Heap memory, static vs instance members, and the 'this' pointer.",
    tag: "OOPS L1",
    boxes: [
      { title: "Class", sub: "Blueprint (0 runtime RAM)", accent: "#2563eb" },
      { title: "Object", sub: "Real instance in memory", accent: "#059669" },
      { title: "this / self", sub: "Points to current object", accent: "#d97706" },
      { title: "static", sub: "Shared by ALL objects", accent: "#161614" },
    ],
    summary: "<strong>Class</strong> = a blueprint that defines data (fields) and actions (methods). <strong>Object</strong> = a real item created from that blueprint in memory. <strong><code>this</code></strong> points to the current object calling a method, and <strong><code>static</code></strong> members belong to the class itself (shared across all objects).",
    tableHeaders: ["Term", "Simple Meaning"],
    tableRows: [
      ["Class", "A blueprint or template (like a house plan). Takes no object memory until instantiated."],
      ["Object (Instance)", "A real thing built from a class (like an actual house). Holds its own data in memory."],
      ["Stack vs Heap", "C++ objects can live on Stack (fast, auto-freed) or Heap (new / make_unique). Java/Python objects live on Heap."],
      ["this / self", "Hidden pointer/reference passed to every non-static method pointing to the calling object."],
      ["static Member", "Belongs to the class, not any single object. Only ONE copy exists for the whole program."],
    ],
    code: {
      cpp: `class Car {
  std::string model_;
  static int totalCars_; // Shared by ALL Car objects (1 copy total)
public:
  Car(std::string model) : model_(std::move(model)) { totalCars_++; }
  void drive() const { std::cout << this->model_ << " driving\\n"; }
  static int count() { return totalCars_; }
};
int Car::totalCars_ = 0;

Car c1("Tesla");                 // Stack object (auto-destroyed when out of scope)
auto c2 = std::make_unique<Car>("BMW"); // Heap object (smart pointer frees it)`,
      java: `class Car {
  private String model;
  private static int totalCars = 0; // Shared by ALL Car objects
  Car(String model) { this.model = model; totalCars++; }
  void drive() { System.out.println(this.model + " driving"); }
  static int count() { return totalCars; }
}
Car c1 = new Car("Tesla"); // Reference 'c1' on Stack -> Object on Heap`,
      python: `class Car:
    total_cars = 0  # Class (static) attribute shared by all instances
    def __init__(self, model: str):
        self.model = model  # Instance attribute (unique per object)
        Car.total_cars += 1
    def drive(self): print(f"{self.model} driving")

c1 = Car("Tesla")`,
    },
    qa: [
      { q: "Why can't a static method use the 'this' pointer?", a: "Because a static method belongs to the class, not to any specific object. When it runs, no object instance exists for 'this' to point to." }
    ],
  },
  {
    id: "oops-pillars",
    group: "1. Core OOPS (L1)",
    eyebrow: "OOPS 02 — 4 PILLARS (L1)",
    title: "4 Pillars of OOP (Simple & Clear)",
    subtitle: "Clear definitions of Encapsulation, Abstraction, Inheritance, and Polymorphism—explained in simple words with real examples.",
    tag: "OOPS L1",
    boxes: [
      { title: "Encapsulation", sub: "Protect data (private)", accent: "#2563eb" },
      { title: "Abstraction", sub: "Show WHAT, hide HOW", accent: "#059669" },
      { title: "Inheritance", sub: "IS-A reuse (child/parent)", accent: "#d97706" },
      { title: "Polymorphism", sub: "1 name, many behaviors", accent: "#161614" },
    ],
    summary: "<strong>Encapsulation</strong> = hiding data inside a class so it can only be changed safely. <strong>Abstraction</strong> = hiding complex steps behind a simple button/method. <strong>Inheritance</strong> = a child class reusing a parent class. <strong>Polymorphism</strong> = the same method name working differently for different objects.",
    tableHeaders: ["Pillar", "Simple Definition & Purpose"],
    tableRows: [
      ["Encapsulation", "Keep data private and allow changes only through safe, checked methods (e.g., withdraw())."],
      ["Abstraction", "Expose only what the user needs (pay()) and hide the messy internal steps."],
      ["Inheritance", "Child class gets fields/methods from a Parent class (IS-A). Keep trees shallow."],
      ["Polymorphism", "Call one method (send()) and let each object run its own version—no big if/else chains."],
    ],
    code: {
      cpp: `// Polymorphism removes if/else chains via a clean interface:
struct Notifier {
  virtual void send(const std::string& msg) = 0;
  virtual ~Notifier() = default;
};
void alertAll(const std::vector<Notifier*>& channels, const std::string& msg) {
  for (Notifier* n : channels) n->send(msg); // runs each class's own send()!
}`,
      java: `// Encapsulation protects data; Polymorphism removes if/else:
interface Notifier { void send(String msg); }
void alertAll(List<Notifier> channels, String msg) {
  for (Notifier n : channels) n.send(msg); // runs each class's own send()!
}`,
      python: `from typing import Protocol
class Notifier(Protocol):
    def send(self, msg: str) -> None: ...

def alert_all(channels: list[Notifier], msg: str) -> None:
    for n in channels: n.send(msg)  # runs each class's own send()!`,
    },
    qa: [
      { q: "Encapsulation vs Abstraction in one simple sentence?", a: "Abstraction hides HOW something works (the complex logic); Encapsulation hides the DATA itself so nobody can put the object in an invalid state." }
    ],
  },
  {
    id: "oops-constructors",
    group: "1. Core OOPS (L1)",
    eyebrow: "OOPS 03 — OBJECT LIFECYCLE (L1)",
    title: "Constructors, Destructors & Access",
    subtitle: "How objects are created and destroyed, initialization order, public/private/protected rules, and const/final.",
    tag: "OOPS L1",
    boxes: [
      { title: "Static Init", sub: "Runs once on load", accent: "#7c3aed" },
      { title: "Parent Ctor", sub: "Parent builds first", accent: "#2563eb" },
      { title: "Child Ctor", sub: "Child builds second", accent: "#059669" },
    ],
    summary: "A <strong>Constructor</strong> sets up a new object in a valid state; a <strong>Destructor</strong> cleans up resources (memory, files, locks) when the object dies. Creation runs <strong>Parent → Child</strong>; Destruction runs <strong>Child → Parent</strong>. Never call a virtual/overridable method inside a constructor!",
    tableHeaders: ["Modifier / Keyword", "Simple Rule"],
    tableRows: [
      ["private", "Only the same class can access it. Use this by default for all fields."],
      ["protected", "Same class + child classes can access it."],
      ["public", "Anyone can access it. Keep public methods small and clean."],
      ["const / final", "Value cannot be changed after setup; final class cannot be inherited."],
    ],
    code: {
      cpp: `// Trap: calling virtual method inside Base constructor!
class Base {
public:
  Base() { init(); } // Calls Base::init(), NOT Sub::init() (Sub isn't built yet!)
  virtual void init() {}
  virtual ~Base() = default;
};
class Sub : public Base {
  std::string name_{"SkimCS"};
public:
  void init() override { std::cout << name_; } // NEVER called from Base()!
};`,
      java: `// Trap: calling overridable method from Base constructor!
class Base { Base() { init(); } void init() {} }
class Sub extends Base {
  String name = "SkimCS"; // runs AFTER Base()!
  @Override void init() { System.out.println(name); } // prints NULL!
}`,
      python: `class Base:
    def __init__(self): self.init()  # Calls Sub.init() before Sub.__init__!
    def init(self): pass

class Sub(Base):
    def __init__(self):
        super().__init__()       # Crashes: self.name doesn't exist yet!
        self.name = "SkimCS"
    def init(self): print(self.name)`,
    },
    qa: [
      { q: "Why should a constructor never call a virtual or overridable method?", a: "Because the child class has not initialized its fields yet. In Java/Python you read null/uninitialized fields; in C++ it calls the base version instead of the child version." }
    ],
  },
  {
    id: "oops-polymorphism",
    group: "1. Core OOPS (L1)",
    eyebrow: "OOPS 04 — BINDING & DISPATCH (L1)",
    title: "Overloading vs Overriding",
    subtitle: "Simple guide to Compile-Time (Static) vs Runtime (Dynamic) polymorphism, plus why static methods are hidden, not overridden.",
    tag: "POLYMORPHISM",
    boxes: [
      { title: "Overloading", sub: "Same name, diff params", accent: "#2563eb" },
      { title: "Overriding", sub: "Child replaces parent", accent: "#059669" },
      { title: "Method Hiding", sub: "static -> Compile-time!", accent: "#dc2626" },
    ],
    summary: "<strong>Overloading</strong> = same method name with <em>different parameters</em> (picked at <strong>compile time</strong>). <strong>Overriding</strong> = child class rewrites a parent method with the <em>exact same parameters</em> (picked at <strong>runtime</strong>). Fields and <code>static</code> methods are never polymorphic!",
    tableHeaders: ["Feature", "Overloading", "Overriding"],
    tableRows: [
      ["When Decided", "Compile time (Static)", "Runtime (Dynamic via vtable)"],
      ["Parameters", "Must be DIFFERENT", "Must be EXACTLY the same"],
      ["Return Type", "Can differ (but params must differ)", "Same or narrower child type"],
      ["static / private / final", "Can be overloaded", "Cannot be overridden (static is hidden)"],
    ],
    code: {
      cpp: `Animal* a = new Dog();
a->speak();     // Runtime -> Dog::speak() (if virtual!)
a->staticFn();  // Compile-time -> Animal::staticFn() (Method Hiding!)
// a->field     -> Animal::field (Fields are NEVER polymorphic!)`,
      java: `Animal a = new Dog();
a.speak();     // Runtime -> Dog.speak() (Polymorphic!)
a.staticFn();  // Compile-time -> Animal.staticFn() (Method Hiding!)
// a.field     -> Animal.field (Fields are NEVER polymorphic!)`,
      python: `a: Animal = Dog()
a.speak()  # Runtime -> Dog.speak() (all Python methods are dynamic)
# Overloading is done via default args or @functools.singledispatch`,
    },
    qa: [
      { q: "Can a child's overriding method reduce visibility (e.g. public -> private)?", a: "No! That breaks Liskov Substitution. A child can only keep or widen visibility (protected -> public)." }
    ],
  },
  {
    id: "oops-abstract-interface",
    group: "1. Core OOPS (L1)",
    eyebrow: "OOPS 05 — CONTRACTS & REUSE (L1)",
    title: "Abstract Class vs Interface",
    subtitle: "When to pick an Abstract Class vs Interface, how languages fix the Diamond Problem, and Composition over Inheritance.",
    tag: "CONTRACTS",
    boxes: [
      { title: "Interface", sub: "CAN-DO rule (multi)", accent: "#059669" },
      { title: "Abstract Class", sub: "IS-A shared state + code", accent: "#2563eb" },
      { title: "Composition", sub: "HAS-A swap at runtime", accent: "#161614" },
    ],
    summary: "An <strong>Interface</strong> is a pure contract (what a class CAN-DO). An <strong>Abstract Class</strong> is a half-built base class that shares fields and helper code (IS-A). For the <strong>Diamond Problem</strong>, C++ uses <code>virtual</code> inheritance while Java allows multiple interfaces instead of multiple classes.",
    tableHeaders: ["Dimension", "Interface", "Abstract Class"],
    tableRows: [
      ["Instance Fields", "No mutable fields (pure contract)", "Yes, can hold fields & constructors"],
      ["Multiple Inheritance", "Yes (implement many)", "Single in Java/C#; virtual base in C++"],
      ["Best Used For", "Capabilities (Flyable, Payable)", "Shared base state + common steps"],
    ],
    code: {
      cpp: `// C++ Diamond Resolution via virtual inheritance:
struct Base { int id = 1; };
struct A : virtual public Base {};
struct B : virtual public Base {};
struct C : A, B {}; // Only 1 Base copy -> C().id has no ambiguity!`,
      java: `// Java Diamond Resolution for default interface methods:
interface A { default void hi() {} }
interface B { default void hi() {} }
class C implements A, B {
  @Override public void hi() { A.super.hi(); } // Must pick explicitly!
}`,
      python: `# Python resolves Diamond via MRO (C3 Linearization):
class Base: pass
class A(Base): pass
class B(Base): pass
class C(A, B): pass  # C.__mro__ = (C, A, B, Base, object)`,
    },
    qa: [
      { q: "Why do senior engineers prefer Composition over Inheritance?", a: "Inheritance locks you to a parent class at compile time and breaks if the parent changes internally. Composition holds an interface field so you can swap behaviors at runtime and test easily." }
    ],
  },
  {
    id: "oops-relationships",
    group: "1. Core OOPS (L1)",
    eyebrow: "OOPS 06 — CLASS RELATIONSHIPS (L1)",
    title: "Association, Aggregation & Composition",
    subtitle: "Know the exact difference between USES-A, HAS-A (weak), PART-OF (strong), and IS-A—essential for every LLD interview.",
    tag: "OOPS L1",
    boxes: [
      { title: "Association", sub: "USES-A (independent)", accent: "#2563eb" },
      { title: "Aggregation", sub: "HAS-A (survives death)", accent: "#d97706" },
      { title: "Composition", sub: "PART-OF (dies together)", accent: "#059669" },
      { title: "Inheritance", sub: "IS-A (parent / child)", accent: "#161614" },
    ],
    summary: "<strong>Association</strong> = two classes simply know/use each other (Doctor &amp; Patient). <strong>Aggregation</strong> = weak HAS-A where the child survives if the parent is deleted (Department &amp; Teacher). <strong>Composition</strong> = strong PART-OF where the child dies with the parent (House &amp; Room).",
    tableHeaders: ["Relationship", "Simple Test (What happens if Parent dies?)"],
    tableRows: [
      ["Association (USES-A)", "Both objects live completely independently (e.g., Driver uses Car)."],
      ["Aggregation (Weak HAS-A)", "Child STILL EXISTS if parent is deleted (e.g., Team deleted -> Players still exist)."],
      ["Composition (Strong PART-OF)", "Child is DESTROYED when parent is deleted (e.g., House destroyed -> Rooms gone)."],
      ["Inheritance (IS-A)", "Child IS a type of Parent (e.g., Dog is an Animal)."],
    ],
    code: {
      cpp: `// Aggregation (weak): Teacher passed in by pointer/ref -> outlives Department!
class Department { Teacher* lead_; /* does NOT delete lead_ */ };

// Composition (strong): House OWNS Room by value/unique_ptr -> dies with House!
class House {
  std::vector<Room> rooms_; // Destroyed automatically when House is destroyed!
};`,
      java: `// Aggregation (weak): Teacher created outside and passed in
class Department { private Teacher lead; Department(Teacher t) { this.lead = t; } }

// Composition (strong): House creates & owns its Rooms
class House { private final List<Room> rooms = List.of(new Room("Kitchen")); }`,
      python: `# Aggregation (weak): passed in from outside -> outlives Department
class Department:
    def __init__(self, lead): self.lead = lead

# Composition (strong): created & owned inside House
class House:
    def __init__(self): self._rooms = [Room("Kitchen")]`,
    },
    qa: [
      { q: "Quick way to tell Aggregation vs Composition in an interview?", a: "Ask one question: 'If I delete the parent object, does the child still make sense on its own?' Yes = Aggregation (Team -> Player). No = Composition (Order -> OrderItem)." }
    ],
  },
  {
    id: "oops-vtable",
    group: "2. Intermediate OOPS (L2)",
    eyebrow: "OOPS 07 — RUNTIME INTERNALS (L2)",
    title: "Memory Layout & vtable Dispatch",
    subtitle: "Look under the hood: how C++ and JVM use vptr and vtable to run virtual functions in O(1) time.",
    tag: "VTABLE",
    boxes: [
      { title: "Object", sub: "[vptr / Header | fields]", accent: "#2563eb" },
      { title: "Class vtable", sub: "[slot0 -> Dog::speak]", accent: "#161614" },
      { title: "CPU Call", sub: "1 pointer jump (~1ns)", accent: "#059669" },
    ],
    summary: "Every polymorphic object stores a hidden pointer (<strong><code>vptr</code></strong>) that points to its class's shared lookup table (<strong><code>vtable</code></strong>). Calling <code>a->speak()</code> just jumps to <code>a->vptr[0]</code> in O(1) time!",
    tableHeaders: ["Term", "Simple Explanation"],
    tableRows: [
      ["vptr (per object)", "Hidden 8-byte pointer inside each object pointing to its class's vtable."],
      ["vtable (per class)", "One shared table per class listing the addresses of its virtual functions."],
      ["Virtual Destructor (C++)", "ALWAYS needed on a base class with virtual methods—otherwise 'delete basePtr' leaks child memory!"],
      ["Devirtualization", "C++ 'final' or JVM JIT inlines virtual calls when only 1 child type is used."],
    ],
    code: {
      cpp: `// C++ Interview Classic: ALWAYS mark base destructor virtual!
class Base { public: virtual ~Base() = default; };
class Derived : public Base {
  int* buf = new int[100];
  ~Derived() override { delete[] buf; }
};
Base* p = new Derived();
delete p; // Without virtual ~Base(), ~Derived() NEVER runs -> Memory Leak!`,
      java: `// JVM HotSpot: Object Header (12B) = 8B Mark Word + 4B Compressed Klass Ptr -> vtable
abstract class Base { abstract void run(); }
final class Derived extends Base {
  @Override void run() {} // JIT devirtualizes monomorphic calls to ~0ns overhead!
}`,
      python: `# Python uses PyTypeObject + MRO instead of a C++ vtable:
class Point:
    __slots__ = ("x", "y")  # Fixed memory layout (no per-instance __dict__)!
    def __init__(self, x, y): self.x, self.y = x, y`,
    },
    qa: [
      { q: "Why can't a constructor be virtual?", a: "Because the constructor itself sets up the vptr! Before the constructor runs, the object has no vtable pointer yet." }
    ],
  },
  {
    id: "oops-copy-equality",
    group: "2. Intermediate OOPS (L2)",
    eyebrow: "OOPS 08 — VALUE SEMANTICS (L2)",
    title: "Shallow/Deep Copy & equals/hashCode",
    subtitle: "Avoid shared-pointer bugs, follow the hash/equality rule, and learn C++ Move Semantics.",
    tag: "VALUE OBJ",
    boxes: [
      { title: "Shallow Copy", sub: "Shares pointers (bug!)", accent: "#dc2626" },
      { title: "Deep / Move", sub: "Copies data or moves O(1)", accent: "#059669" },
      { title: "Hash Contract", sub: "Equal -> Same hash!", accent: "#161614" },
    ],
    summary: "<strong>Shallow Copy</strong> copies only pointers (both objects share the same memory). <strong>Deep Copy</strong> copies the actual data. <strong>Hash Rule:</strong> if <code>a == b</code>, they MUST have the same hash code!",
    tableHeaders: ["Concept", "Simple Rule"],
    tableRows: [
      ["Defensive Copy", "Copy mutable inputs inside constructors and getters so outsiders can't edit your data."],
      ["Mutable Hash Key Bug", "Never change a key's fields after putting it into a HashMap/unordered_map."],
      ["C++ Move (std::move)", "Steals a temporary object's heap pointer in O(1) instead of slow O(N) copying."],
      ["Value Object", "Immutable object compared by its fields (e.g., Money, Point, DateRange)."],
    ],
    code: {
      cpp: `// C++ O(1) Move Constructor (noexcept so std::vector uses move on resize!):
struct Buffer {
  int* data;
  Buffer(Buffer&& o) noexcept : data(o.data) { o.data = nullptr; }
  ~Buffer() { delete[] data; }
};`,
      java: `// Java Record auto-generates final fields, equals(), hashCode(), toString():
public record Money(long cents, String currency) {
  public Money { if (cents < 0) throw new IllegalArgumentException(); }
}`,
      python: `from dataclasses import dataclass
@dataclass(frozen=True)  # Immutable + auto __eq__ & __hash__!
class Money:
    cents: int
    currency: str`,
    },
    qa: [
      { q: "What happens if you put a mutable object in a HashSet and then mutate its field?", a: "Its hash changes, so lookup checks a different bucket and returns false—even though the object is still sitting in the old bucket!" }
    ],
  },
  {
    id: "oops-generics-variance",
    group: "2. Intermediate OOPS (L2)",
    eyebrow: "OOPS 09 — TYPE SYSTEMS (L2)",
    title: "Generics, Erasure & Variance (PECS)",
    subtitle: "Why List<Dog> is NOT a List<Animal>, what PECS means, and how C++ Templates differ from Java Generics.",
    tag: "TYPE SYSTEM",
    boxes: [
      { title: "Invariant", sub: "vector<Dog*> != vector<Animal*>", accent: "#dc2626" },
      { title: "Covariant (Read)", sub: "Producer (? extends)", accent: "#059669" },
      { title: "Contravariant (Write)", sub: "Consumer (? super)", accent: "#2563eb" },
    ],
    summary: "<strong>Why isn't <code>List&lt;Dog&gt;</code> a <code>List&lt;Animal&gt;</code>?</strong> Because you could add a <code>Cat</code> into a list of Dogs and break type safety! Remember <strong>PECS</strong>: <strong>P</strong>roducer <code>extends</code> (read-only), <strong>C</strong>onsumer <code>super</code> (write-only).",
    tableHeaders: ["Concept", "Simple Behavior"],
    tableRows: [
      ["C++ Templates", "Compiler generates fast separate code per type (works with int/double, no boxing)."],
      ["Java Type Erasure", "Generic types are erased to Object at runtime -> can't do 'new T()' or 'List<int>'."],
      ["? extends T (Producer)", "Safe to READ items as T; cannot add new items."],
      ["? super T (Consumer)", "Safe to WRITE T into it; reads only return Object."],
    ],
    code: {
      cpp: `// C++20 Concept-constrained template (zero-overhead):
template <std::derived_from<Animal> T>
void feedAll(const std::vector<T>& src) {
  for (const T& a : src) a.speak(); // read-only Producer
}`,
      java: `// PECS in action (Collections.copy):
static <T> void copy(List<? super T> dest, List<? extends T> src) {
  for (T item : src) dest.add(item); // read from Producer, write to Consumer!
}`,
      python: `from typing import Sequence
def feed_all(src: Sequence[Animal]) -> None:  # Sequence is Covariant (read-only)
    for a in src: a.speak()`,
    },
    qa: [
      { q: "Java Type Erasure vs C++ Templates vs C# Reified Generics?", a: "Java erases type args at runtime. C++ generates separate optimized code per type at compile time. C# keeps generic types available at runtime." }
    ],
  },
  {
    id: "oops-cohesion-lod",
    group: "2. Intermediate OOPS (L2)",
    eyebrow: "OOPS 10 — MODULAR DESIGN (L2)",
    title: "Cohesion, Coupling & Law of Demeter",
    subtitle: "Write clean Senior-level OOP: High Cohesion, Low Coupling, Tell Don't Ask, and Constructor Dependency Injection.",
    tag: "CLEAN OOP",
    boxes: [
      { title: "High Cohesion", sub: "1 class = 1 focused job", accent: "#059669" },
      { title: "Low Coupling", sub: "Depend on small interfaces", accent: "#2563eb" },
      { title: "Tell, Don't Ask", sub: "order.ship() not getters!", accent: "#161614" },
    ],
    summary: "<strong>Law of Demeter:</strong> Avoid long chains like <code>user.wallet().bank().balance()</code> — only talk to your direct neighbor. <strong>Tell, Don't Ask:</strong> tell the object to act (<code>order.ship()</code>) instead of pulling its data out with getters.",
    tableHeaders: ["Bad Code Smell", "Clean Fix"],
    tableRows: [
      ["Train Wreck (a.b().c().doX())", "Add a simple helper method: a.doX()."],
      ["Anemic Domain Model", "Move business rules from giant OrderService into Order itself."],
      ["Feature Envy", "If a method uses 5 getters of Object B, move it into Object B."],
      ["Hardcoded new Dependency()", "Pass dependencies into the constructor so they are easy to mock in tests."],
    ],
    code: {
      cpp: `// BAD (Ask):  if (order.status() == Status::Paid) order.setStatus(Status::Shipped);
// GOOD (Tell): order.ship(); // Order checks and updates its own state!`,
      java: `// BAD (Ask):  if (order.getStatus() == PAID) order.setStatus(SHIPPED);
// GOOD (Tell): order.ship(); // Order checks and updates its own state!`,
      python: `# BAD (Ask):  if order.status == "PAID": order.status = "SHIPPED"
# GOOD (Tell): order.ship()  # Order checks and updates its own state!`,
    },
    qa: [
      { q: "What is an Anemic Domain Model?", a: "Classes that only hold getters and setters while all logic lives in giant *Service classes—losing the real benefit of OOP." }
    ],
  },
  {
    id: "oops-double-dispatch",
    group: "3. Advanced OOPS (L3)",
    eyebrow: "OOPS 11 — ADVANCED DISPATCH (L3)",
    title: "Double Dispatch, Visitor & Proxies",
    subtitle: "How to dispatch on TWO runtime types at once, plus how Spring/Hibernate Dynamic Proxies wrap your classes.",
    tag: "OOPS L3",
    boxes: [
      { title: "Single Dispatch", sub: "Checks only 1 object", accent: "#d97706" },
      { title: "Double Dispatch", sub: "Checks BOTH objects", accent: "#2563eb" },
      { title: "Dynamic Proxy", sub: "Wraps calls (@Tx)", accent: "#161614" },
    ],
    summary: "C++ and Java only check the runtime type of <strong>one</strong> object (Single Dispatch). The <strong>Visitor Pattern</strong> bounces the call back (<code>a.accept(v) → v.visit(*this)</code>) so both types are resolved at runtime (<strong>Double Dispatch</strong>).",
    tableHeaders: ["Technique", "Where It Is Used"],
    tableRows: [
      ["Double Dispatch (Visitor)", "Compilers (AST trees), 2D game collisions, math expression evaluators."],
      ["C++17 std::variant + std::visit", "Fast, zero-heap Double Dispatch when all types are known upfront."],
      ["Dynamic Proxy (JDK / CGLIB)", "Spring @Transactional, @Cacheable, Mockito mocks, Hibernate lazy loading."],
      ["Self-Invocation Proxy Trap", "Calling this.txMethod() inside the same Spring class skips the Proxy—@Transactional won't run!"],
    ],
    code: {
      cpp: `// Double Dispatch via Visitor:
struct AstNode { virtual void accept(Visitor& v) const = 0; virtual ~AstNode() = default; };
struct AddNode : AstNode {
  void accept(Visitor& v) const override { v.visitAdd(*this); } // '*this' is exact AddNode!
};`,
      java: `// Double Dispatch via Visitor:
interface AstNode { void accept(Visitor v); }
class AddNode implements AstNode {
  public void accept(Visitor v) { v.visitAdd(this); } // 'this' is exact AddNode!
}`,
      python: `# Python 3.10+ match checks BOTH runtime types cleanly:
match (shape_a, shape_b):
    case (Circle(), Square()): handle_circle_square(shape_a, shape_b)`,
    },
    qa: [
      { q: "Why does calling an @Transactional method from another method in the SAME Spring class fail?", a: "Spring wraps the class in a Proxy. Calling this.method() jumps straight to the raw object and skips the proxy, so no transaction starts." }
    ],
  },
  {
    id: "oops-concurrency",
    group: "3. Advanced OOPS (L3)",
    eyebrow: "OOPS 12 — CONCURRENT OBJECTS (L3)",
    title: "Thread-Safe OOP & Safe Publication",
    subtitle: "Build thread-safe classes cleanly: Safe Publication, Private Locks, Atomic operations, and False Sharing.",
    tag: "OOPS L3",
    boxes: [
      { title: "Immutable Object", sub: "const/final -> no locks!", accent: "#059669" },
      { title: "Private Lock", sub: "Hide mutex inside class", accent: "#2563eb" },
      { title: "False Sharing", sub: "64B cache-line padding", accent: "#dc2626" },
    ],
    summary: "<strong>Safe Publication</strong> makes sure other threads never see a half-built object. Build thread-safe classes in this order: (1) Make objects <strong>Immutable</strong>, (2) Use <strong>Atomic</strong> compound methods (<code>tryPop</code>, <code>computeIfAbsent</code>), or (3) Hide a <strong>private mutex</strong>.",
    tableHeaders: ["Concurrency Trap", "Simple Fix"],
    tableRows: [
      ["Exposing Internal Locks", "Always keep your mutex/lock private so outsiders cannot deadlock your class."],
      ["Check-Then-Act Race", "Never split empty() and pop() across two calls—combine into one atomic tryPop()."],
      ["False Sharing", "Two threads editing neighbor variables on the same 64B cache line slow down -> pad with alignas(64) / LongAdder."],
      ["C++ volatile != atomic", "C++ volatile is NOT for threads! Always use std::atomic."],
    ],
    code: {
      cpp: `// Staff-grade C++: 64B cache-line aligned atomic avoids False Sharing!
struct AlignedCounter {
  alignas(64) std::atomic<long long> count{0};
  void inc() noexcept { count.fetch_add(1, std::memory_order_relaxed); }
};`,
      java: `// Staff-grade Java: LongAdder stripes counters to avoid contention!
class Counter {
  private final LongAdder count = new LongAdder();
  public void inc() { count.increment(); }
  public long get() { return count.sum(); }
}`,
      python: `import threading
class Counter:
    def __init__(self): self._lock, self._n = threading.Lock(), 0
    def inc(self):
        with self._lock: self._n += 1`,
    },
    qa: [
      { q: "Why is LongAdder / cache-line padding much faster than a single shared atomic under heavy writes?", a: "With one atomic, all CPU cores fight over the same 64-byte cache line. Giving each thread its own cache-line-aligned counter removes that fight." }
    ],
  },
];
