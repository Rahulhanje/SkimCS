import { renderCodeBlock, bindCodeBlock } from "../codeBlock.js";

export const OOPS_THEORY = {
  "oops-class-object": {
    readTime: "4 min read",
    levelNote: "L1 · A-to-Z Basics (Every beginner & SDE-1 screen starts here)",
    definition:
      "A <strong>Class</strong> is a user-defined blueprint that groups data (fields) and actions (methods) together. An <strong>Object</strong> is a real instance created from that class in memory, holding its own data values.",
    mentalModel:
      "Think of a <strong>Class</strong> like a house blueprint drawn on paper—it takes no land. An <strong>Object</strong> is an actual house built from that blueprint—you can build 100 houses from 1 blueprint, and each house can have a different paint color (its own field values).",
    mechanics: [
      {
        heading: "1. Class vs Object in Memory",
        body: "A class itself does not allocate object memory. When you create an object, memory is reserved for its instance fields. Methods are NOT copied into every object—all objects of the same class share one copy of the method code.",
      },
      {
        heading: "2. Stack vs Heap Objects",
        body: "In <strong>C++</strong>, you can create an object on the <strong>Stack</strong> (<code>Car c;</code> — super fast, auto-deleted when the function ends) or on the <strong>Heap</strong> (<code>std::make_unique&lt;Car&gt;()</code> — lives until freed). In <strong>Java</strong> and <strong>Python</strong>, objects always live on the Heap, while the variable on the Stack just holds a reference (address) to them.",
      },
      {
        heading: "3. What is the 'this' (or 'self') Pointer?",
        body: "Since all objects share the same method code, how does <code>c1.drive()</code> know to print <code>c1</code>'s model instead of <code>c2</code>'s? The compiler secretly passes the address of the calling object as a hidden first argument called <strong><code>this</code></strong> (C++/Java) or <strong><code>self</code></strong> (Python).",
      },
      {
        heading: "4. Instance Members vs Static Members",
        body: "<strong>Instance fields</strong> belong to each individual object (each <code>Car</code> has its own <code>speed</code>). <strong><code>static</code> fields</strong> belong to the class itself—there is only ONE shared copy across all objects (like <code>totalCars</code>). A <code>static</code> method can run without creating any object, which is why it has NO <code>this</code> pointer.",
      },
    ],
    codeTitle: "Class, Object, Stack vs Heap, this & static",
    code: {
      cpp: `#include <iostream>
#include <memory>
#include <string>

class Car {
  std::string model_;        // Instance field: every Car gets its own copy
  static int totalCars_;     // Static field: ONE shared copy for the whole class

public:
  explicit Car(std::string model) : model_(std::move(model)) {
    totalCars_++;
  }

  void drive() const {
    // 'this' points to the exact Car object calling drive()
    std::cout << this->model_ << " is driving\\n";
  }

  static int getTotalCars() {
    // No 'this' pointer here! Can only access static members.
    return totalCars_;
  }
};
int Car::totalCars_ = 0;

int main() {
  Car c1("Tesla");                         // Stack object (auto-deleted at end of scope)
  auto c2 = std::make_unique<Car>("BMW");  // Heap object (smart pointer frees it safely)
  c1.drive();
  c2->drive();
  std::cout << Car::getTotalCars();        // Prints 2
}`,
      java: `class Car {
  private String model;          // Instance field: unique per object
  private static int totalCars;  // Static field: ONE copy shared by all Cars

  Car(String model) {
    this.model = model;          // 'this' distinguishes field from parameter
    totalCars++;
  }

  void drive() {
    System.out.println(this.model + " is driving");
  }

  static int getTotalCars() {
    return totalCars;            // Cannot use 'this' inside a static method!
  }
}

// Reference 'c1' is on Stack; the actual Car object lives on the Heap:
Car c1 = new Car("Tesla");
Car c2 = new Car("BMW");
System.out.println(Car.getTotalCars()); // Prints 2`,
      python: `class Car:
    total_cars = 0  # Class (static) attribute shared by all instances

    def __init__(self, model: str):
        self.model = model  # Instance attribute (unique per object)
        Car.total_cars += 1

    def drive(self) -> None:
        print(f"{self.model} is driving")

    @classmethod
    def get_total_cars(cls) -> int:
        return cls.total_cars

c1 = Car("Tesla")
c2 = Car("BMW")
print(Car.get_total_cars())  # Prints 2`,
    },
    traps: [
      "<strong>Trap 1 — Empty Class Size in C++:</strong> <code>sizeof(EmptyClass)</code> is <strong>1 byte</strong>, NOT 0! C++ gives it 1 byte so that two different objects in an array have two different memory addresses.",
      "<strong>Trap 2 — Accessing Instance Fields Inside a Static Method:</strong> This fails to compile because a <code>static</code> method does not know which object's field you mean (there is no <code>this</code>).",
      "<strong>Trap 3 — Confusing Object Reference with Object Copy:</strong> In Java/Python, <code>Car b = a;</code> does NOT copy the car—both variables point to the exact same object on the heap.",
    ],
    interviewScript:
      "\"A <strong>Class</strong> is a blueprint that groups data and behavior, while an <strong>Object</strong> is a real instance created in memory from that blueprint. All objects share the same method code, and the hidden <strong><code>this</code></strong> pointer tells a method which object called it. <strong>Instance</strong> members belong to each object, whereas <strong><code>static</code></strong> members are shared across the entire class.\"",
    followUps: [
      {
        q: "Why is sizeof(EmptyClass) equal to 1 byte in C++?",
        a: "So every distinct object in memory gets a unique address. If its size were 0, two adjacent objects in an array would share the exact same memory address.",
      },
      {
        q: "When should you allocate a C++ object on the Stack vs the Heap?",
        a: "Default to the Stack—it is faster and automatically cleaned up with zero leak risk. Use the Heap (with smart pointers like unique_ptr) only when the object is huge, needs dynamic lifetime, or is stored polymorphically.",
      },
    ],
  },

  "oops-pillars": {
    readTime: "4 min read",
    levelNote: "L1 · Core Foundation (Asked in almost every SDE-1 & phone screen)",
    definition:
      "OOP rests on 4 pillars: <strong>Encapsulation</strong> (protecting data inside a class), <strong>Abstraction</strong> (hiding complex details behind a simple interface), <strong>Inheritance</strong> (reusing a parent class in a child class), and <strong>Polymorphism</strong> (one interface behaving differently for different types).",
    mentalModel:
      "Think of driving a car. You only touch the brake pedal without knowing how hydraulic fluid works—that is <strong>Abstraction</strong>. The engine is locked under the hood so you cannot accidentally break it while driving—that is <strong>Encapsulation</strong>. An ElectricCar builds on a basic Car—that is <strong>Inheritance</strong>. Pressing 'start' behaves differently for a PetrolCar vs ElectricCar—that is <strong>Polymorphism</strong>.",
    mechanics: [
      {
        heading: "1. Encapsulation = Protecting Your Data",
        body: "Encapsulation means keeping fields <code>private</code> and letting outside code change them ONLY through safe methods. Adding blind getters and setters for every field breaks encapsulation! Instead, expose clear actions like <code>withdraw(amount)</code> that check rules (like <code>balance >= amount</code>) before updating data.",
      },
      {
        heading: "2. Abstraction = Hiding Complexity",
        body: "Abstraction shows the user <em>what</em> an object can do and hides <em>how</em> it does it. When you call <code>payment.pay(500)</code>, you do not care about HTTP retries, encryption, or bank APIs. Simple split: <strong>Abstraction</strong> hides complexity (design); <strong>Encapsulation</strong> hides data (code).",
      },
      {
        heading: "3. Inheritance = Reusing a Parent Class (IS-A)",
        body: "Inheritance lets a child class reuse fields and methods from a parent class (for example, <code>Dog</code> is an <code>Animal</code>). Use it only for true <strong>IS-A</strong> relationships. Deep inheritance chains are fragile—changing one method in a parent can accidentally break many child classes.",
      },
      {
        heading: "4. Polymorphism = One Name, Many Forms",
        body: "Polymorphism lets one piece of code work with many different classes. Instead of writing <code>if (type == EMAIL) ... else if (type == SMS) ...</code>, you just call <code>notifier.send(msg)</code>. Each class runs its own version. Adding a new channel later requires zero changes to existing caller code.",
      },
    ],
    codeTitle: "Bad (Unprotected Data) vs Good (Encapsulation + Polymorphism)",
    code: {
      cpp: `// BAD: Public field lets anyone set an invalid negative balance!
struct BankAccountBad { double balance; };

// GOOD: Encapsulation protects balance + Polymorphism removes if/else
class BankAccount final {
  long long balanceCents_; // private: cannot be set to -999 directly
public:
  explicit BankAccount(long long initial) : balanceCents_(initial) {
    if (initial < 0) throw std::invalid_argument("Balance cannot be negative");
  }
  void withdraw(long long cents) {
    if (cents <= 0 || cents > balanceCents_)
      throw std::logic_error("Invalid withdrawal");
    balanceCents_ -= cents;
  }
};

// Polymorphism: one interface, many concrete implementations
struct Notifier {
  virtual void send(const std::string& msg) = 0;
  virtual ~Notifier() = default;
};
struct EmailNotifier : Notifier {
  void send(const std::string& msg) override { /* send email */ }
};
struct SmsNotifier : Notifier {
  void send(const std::string& msg) override { /* send SMS */ }
};

void alertAll(const std::vector<std::unique_ptr<Notifier>>& channels, const std::string& msg) {
  for (const auto& ch : channels) ch->send(msg); // calls each class's own send()!
}`,
      java: `// BAD: Public field lets anyone set an invalid negative balance!
class BankAccountBad { public double balance; }

// GOOD: Encapsulation protects balance + Polymorphism removes if/else
final class BankAccount {
  private long balanceCents;

  public BankAccount(long initialCents) {
    if (initialCents < 0) throw new IllegalArgumentException("Balance cannot be negative");
    this.balanceCents = initialCents;
  }

  public void withdraw(long cents) {
    if (cents <= 0 || cents > balanceCents)
      throw new IllegalStateException("Invalid withdrawal");
    balanceCents -= cents;
  }
}

interface Notifier { void send(String msg); }
class EmailNotifier implements Notifier { public void send(String msg) { /* send email */ } }
class SmsNotifier   implements Notifier { public void send(String msg) { /* send SMS */ } }

void alertAll(List<Notifier> channels, String msg) {
  for (Notifier ch : channels) ch.send(msg); // calls each class's own send()!
}`,
      python: `from abc import ABC, abstractmethod

class BankAccount:
    def __init__(self, initial_cents: int):
        if initial_cents < 0:
            raise ValueError("Balance cannot be negative")
        self.__balance_cents = initial_cents  # private state

    def withdraw(self, cents: int) -> None:
        if cents <= 0 or cents > self.__balance_cents:
            raise ValueError("Invalid withdrawal")
        self.__balance_cents -= cents

class Notifier(ABC):
    @abstractmethod
    def send(self, msg: str) -> None: ...

class EmailNotifier(Notifier):
    def send(self, msg: str) -> None: ...  # send email

class SmsNotifier(Notifier):
    def send(self, msg: str) -> None: ...  # send SMS

def alert_all(channels: list[Notifier], msg: str) -> None:
    for ch in channels:
        ch.send(msg)  # calls each class's own send()!`,
    },
    traps: [
      "<strong>Trap 1 — Saying 'Encapsulation = private fields + getters/setters':</strong> Blind setters still allow invalid values like <code>setBalance(-500)</code>. Always say: <em>Encapsulation protects valid object state</em>.",
      "<strong>Trap 2 — Mixing Up Encapsulation and Abstraction:</strong> Abstraction hides <em>how</em> something works (complexity). Encapsulation hides the <em>data</em> itself (safety).",
      "<strong>Trap 3 — Using Inheritance Just to Copy Code:</strong> Never inherit if the relationship is not a true IS-A (for example, Java's <code>Stack extends Vector</code> was a famous mistake). Use Composition instead.",
    ],
    interviewScript:
      "\"OOP helps us keep large codebases easy to change. <strong>Encapsulation</strong> keeps data private and guards it with validation. <strong>Abstraction</strong> hides messy details behind a simple interface. <strong>Inheritance</strong> lets a child reuse a parent for true IS-A cases, though we keep trees shallow. <strong>Polymorphism</strong> lets us call one method on different types without writing big <code>if/else</code> blocks.\"",
    followUps: [
      {
        q: "Can you have Abstraction without Encapsulation?",
        a: "Not really. If your fields are public, callers will use them directly. Then you can never change how the class works inside without breaking everyone's code.",
      },
      {
        q: "Why is Java's Stack extending Vector considered bad OOP?",
        a: "A Stack is NOT a random-access list. Extending Vector let users call get(index) or remove(index), breaking the LIFO rule of a Stack.",
      },
    ],
  },

  "oops-constructors": {
    readTime: "4 min read",
    levelNote: "L1 · Object Lifecycle & Access Rules (Amazon / Microsoft favorite)",
    definition:
      "A <strong>Constructor</strong> is a special function that runs automatically when an object is created to set up its initial valid state. A <strong>Destructor</strong> runs automatically when an object is destroyed to free its resources (memory, files, locks). <strong>Access Modifiers</strong> control who can see fields and methods.",
    mentalModel:
      "Think of building a 2-story house: you MUST build the ground floor (Parent) before the second floor (Child). When demolishing it, you take down the second floor (Child) before the ground floor (Parent). Objects work the exact same way!",
    mechanics: [
      {
        heading: "1. Creation & Destruction Order",
        body: "When you create a <code>Child</code> object: (1) Static variables initialize once → (2) Parent fields & Parent constructor run → (3) Child fields & Child constructor run. When destroyed (in C++), it runs in <strong>reverse</strong>: Child destructor first, then Parent destructor.",
      },
      {
        heading: "2. Types of Constructors & Initializer Lists",
        body: "Common types: <strong>Default</strong> (no args), <strong>Parameterized</strong> (takes values), <strong>Copy</strong> (copies another object), and <strong>Move</strong> (steals resources in C++). In C++, always use a <strong>member initializer list</strong> (<code>: x_(x)</code>) because it initializes fields directly instead of creating them empty and overwriting them.",
      },
      {
        heading: "3. Access Modifiers (private, protected, public)",
        body: "<strong><code>private</code></strong>: visible only inside the same class (use this for all fields by default). <strong><code>protected</code></strong>: visible to the class and its subclasses. <strong><code>public</code></strong>: visible everywhere. Private constructors are useful for Singletons, Factory methods, and Utility classes.",
      },
      {
        heading: "4. const / final & Immutability",
        body: "<code>const</code> (C++) and <code>final</code> (Java) stop values from changing after creation. Immutable objects are much easier to reason about and are automatically safe across threads. Note: a <code>final</code> list reference in Java cannot point to a new list, but items inside the list can still be added unless you wrap it as unmodifiable.",
      },
    ],
    codeTitle: "The Classic Trap: Calling a Virtual/Overridable Method in a Constructor",
    code: {
      cpp: `class Base {
public:
  Base() {
    // TRAP: Child is NOT built yet!
    // In C++, this calls Base::init(), NOT Child::init()!
    init();
  }
  virtual void init() { std::cout << "Base::init\\n"; }
  virtual ~Base() = default;
};

class Child : public Base {
  const std::string apiKey_;
public:
  Child() : Base(), apiKey_("sk_live_123") {} // Member initializer list (fast & clean)
  void init() override { std::cout << "Child key=" << apiKey_ << "\\n"; }
};

// FIX: Never call virtual methods in constructors.
// Use a static factory method if you need post-build setup!`,
      java: `class Base {
  Base() {
    // DANGER in Java: calls Child.init() BEFORE Child's fields are set!
    init();
  }
  void init() {}
}

class Child extends Base {
  private final String apiKey = "sk_live_123"; // NOT set yet during Base()!

  @Override
  void init() {
    // Prints NULL (or throws NullPointerException if you call apiKey.length())!
    System.out.println("Key = " + apiKey);
  }
}

// FIX: Only call private/final methods inside a constructor.`,
      python: `class Base:
    def __init__(self):
        self.init()  # DANGER: calls Child.init() before Child.__init__ finishes!

    def init(self) -> None:
        pass

class Child(Base):
    def __init__(self):
        super().__init__()          # Crashes with AttributeError!
        self.api_key = "sk_live_123"

    def init(self) -> None:
        print("Key =", self.api_key)  # self.api_key does not exist yet!`,
    },
    traps: [
      "<strong>Trap 1 — C++ vs Java Constructor Virtual Call:</strong> In C++, calling a virtual method inside <code>Base()</code> runs <code>Base</code>'s version (because Child doesn't exist yet). In Java/Python, it runs <code>Child</code>'s version while Child's fields are still <code>null</code>!",
      "<strong>Trap 2 — C++ Member Init Order:</strong> Fields initialize in the order they are <strong>declared in the class</strong>, NOT the order you write them in the initializer list.",
      "<strong>Trap 3 — Forgetting That final != Deeply Immutable:</strong> In Java, <code>final List&lt;String&gt; a</code> still allows <code>a.add(\"x\")</code>. Use <code>List.copyOf(a)</code> for true immutability.",
    ],
    interviewScript:
      "\"A constructor sets up a new object in a valid state, and a destructor cleans up its resources. Construction always runs Parent-first, then Child; destruction runs Child-first, then Parent. Because the Child is not ready while the Parent constructor runs, we must never call virtual or overridable methods inside a constructor.\"",
    followUps: [
      {
        q: "In C++, why is a member initializer list better than assigning inside the constructor body?",
        a: "Assigning in the body first creates every field with its default constructor and then overwrites it. An initializer list builds each field directly in one step, and it is required for const and reference members.",
      },
      {
        q: "When should you use a Static Factory Method instead of a public Constructor?",
        a: "When you want a clear name (like Money::fromDollars(10)), want to reuse cached objects, or want to return a subclass/interface.",
      },
    ],
  },

  "oops-polymorphism": {
    readTime: "4 min read",
    levelNote: "L1 · Compile-Time vs Runtime Binding (Classic output-prediction questions)",
    definition:
      "<strong>Method Overloading</strong> (Compile-Time Polymorphism) means having multiple methods with the same name but different parameters. <strong>Method Overriding</strong> (Runtime Polymorphism) means a child class replaces a parent's method with the exact same signature.",
    mentalModel:
      "When you write <code>Animal* a = new Dog();</code>, look at both sides: the <strong>Left side</strong> (<code>Animal*</code>) is the static/declared type known at compile time. The <strong>Right side</strong> (<code>Dog</code>) is the real object type known at runtime. Overloading checks the <strong>Left</strong>; Overriding checks the <strong>Right</strong>!",
    mechanics: [
      {
        heading: "1. Overloading = Decided at Compile Time",
        body: "The compiler looks at the <em>declared types</em> of the arguments you pass and picks the matching function before the program even runs. Changing only the return type is NOT valid overloading.",
      },
      {
        heading: "2. Overriding = Decided at Runtime",
        body: "When a method is <code>virtual</code> (C++) or non-static/non-final (Java), the program checks the <em>actual object in memory</em> at runtime and runs the child's version. Always add <code>override</code> (C++) or <code>@Override</code> (Java) so the compiler catches typos.",
      },
      {
        heading: "3. What Is NEVER Polymorphic?",
        body: "Four things always bind to the Left (declared) type: (1) <strong>non-virtual methods in C++</strong>, (2) <strong><code>static</code> methods</strong> (called Method Hiding), (3) <strong><code>private</code> / <code>final</code> methods</strong>, and (4) <strong>member fields</strong> (Field Shadowing).",
      },
      {
        heading: "4. Safe Overriding Rules (Liskov Substitution)",
        body: "A child's overriding method must never surprise callers expecting the parent: it can return a <strong>narrower child type</strong> (covariant return), make visibility <strong>wider</strong> (<code>protected → public</code>), and throw <strong>fewer/narrower</strong> exceptions—never the reverse.",
      },
    ],
    codeTitle: "The Output Question That Trips Up 70% of Candidates",
    code: {
      cpp: `struct Animal {
  std::string name = "Animal";
  static void tag() { std::cout << "Static Animal\\n"; }
  void nonVirtual() { std::cout << "Animal::nonVirtual\\n"; }
  virtual void speak() { std::cout << "Animal sound\\n"; }
  virtual ~Animal() = default;
};
struct Dog : Animal {
  std::string name = "Dog";
  static void tag() { std::cout << "Static Dog\\n"; }
  void nonVirtual() { std::cout << "Dog::nonVirtual\\n"; }
  void speak() override { std::cout << "Bark\\n"; }
};

void print(Animal*) { std::cout << "Overload: Animal*\\n"; }
void print(Dog*)    { std::cout << "Overload: Dog*\\n"; }

Animal* a = new Dog();
a->speak();           // "Bark"               (virtual -> checks RIGHT: Dog)
a->nonVirtual();      // "Animal::nonVirtual" (not virtual -> checks LEFT: Animal*)
a->tag();             // "Static Animal"      (static -> checks LEFT: Animal*)
std::cout << a->name; // "Animal"             (field -> checks LEFT: Animal*)
print(a);             // "Overload: Animal*"  (overload -> checks LEFT: Animal*!)
delete a;`,
      java: `class Animal {
  String name = "Animal";
  static void tag() { System.out.println("Static Animal"); }
  void speak()      { System.out.println("Animal sound"); }
}
class Dog extends Animal {
  String name = "Dog";
  static void tag() { System.out.println("Static Dog"); }
  @Override void speak() { System.out.println("Bark"); }
}
class Printer {
  void print(Animal a) { System.out.println("Overload: Animal"); }
  void print(Dog d)    { System.out.println("Overload: Dog"); }
}

Animal a = new Dog();
a.speak();                  // "Bark"             (override -> checks RIGHT: Dog)
a.tag();                    // "Static Animal"    (static -> checks LEFT: Animal)
System.out.println(a.name); // "Animal"           (field -> checks LEFT: Animal)
new Printer().print(a);     // "Overload: Animal" (overload -> checks LEFT: Animal!)`,
      python: `from functools import singledispatch

class Animal:
    def speak(self): print("Animal sound")

class Dog(Animal):
    def speak(self): print("Bark")  # All Python methods are dynamic!

# Python has no compile-time overloading; use @singledispatch for type dispatch:
@singledispatch
def show(x): print("Animal")
@show.register
def _(x: Dog): print("Dog")

a: Animal = Dog()
a.speak()  # "Bark"
show(a)    # "Dog"`,
    },
    traps: [
      "<strong>Trap 1 — Passing a Parent Pointer to an Overloaded Function:</strong> <code>Animal* a = new Dog(); print(a);</code> calls <code>print(Animal*)</code>, NOT <code>print(Dog*)</code>!",
      "<strong>Trap 2 — C++ Default Arguments Are Static:</strong> If <code>Base::f(int x = 10)</code> is overridden with <code>Derived::f(int x = 20)</code>, calling <code>basePtr->f()</code> runs <code>Derived::f</code> with <code>x = 10</code>! Never change default arguments in overrides.",
      "<strong>Trap 3 — Missing override / @Override:</strong> A tiny typo in a parameter silently creates an overload instead of an override.",
    ],
    interviewScript:
      "\"<strong>Overloading</strong> is compile-time polymorphism—the compiler picks the method based on the declared type and parameters. <strong>Overriding</strong> is runtime polymorphism—the program checks the actual object in memory via its vtable. Static methods, fields, and non-virtual C++ methods are never polymorphic; they always bind to the declared type.\"",
    followUps: [
      {
        q: "Why does C++ make you write 'virtual' while Java makes methods virtual by default?",
        a: "C++ avoids paying for features you don't use—non-virtual calls are direct jumps with zero extra memory. Java prioritizes convenience and lets the JIT compiler optimize away virtual calls at runtime.",
      },
      {
        q: "What is Name Hiding in C++?",
        a: "If a child class defines a method with the same name as a parent method, it hides ALL parent overloads of that name unless you add 'using Base::methodName;'.",
      },
    ],
  },

  "oops-abstract-interface": {
    readTime: "4 min read",
    levelNote: "L1 · Contracts, Diamond Problem & Composition over Inheritance",
    definition:
      "An <strong>Interface</strong> is a pure contract listing what methods a class must provide (no mutable state). An <strong>Abstract Class</strong> is an incomplete base class that cannot be instantiated directly—it shares common fields and helper code with its subclasses.",
    mentalModel:
      "Ask one simple question: Are you describing a <strong>skill/role</strong> that unrelated classes can share (like <code>Flyable</code> for both <code>Bird</code> and <code>Airplane</code>)? Use an <strong>Interface</strong>. Are you sharing <strong>common fields and half-written logic</strong> among closely related classes (like <code>Vehicle → Car, Bike</code>)? Use an <strong>Abstract Class</strong>.",
    mechanics: [
      {
        heading: "1. Interface = CAN-DO Contract",
        body: "A class can implement many interfaces at once. In C++, an interface is a class with only pure virtual methods (<code>= 0</code>) and a <code>virtual ~Interface() = default;</code>. In Java, interfaces can also have <code>default</code> methods so libraries can add new methods without breaking old classes.",
      },
      {
        heading: "2. Abstract Class = IS-A Shared Base",
        body: "An abstract class can have normal fields, constructors, and implemented helper methods, plus abstract methods that subclasses must fill in. It is ideal for the <strong>Template Method Pattern</strong> (parent defines the main steps, child fills in 1–2 custom steps).",
      },
      {
        heading: "3. The Diamond Problem (Multiple Inheritance)",
        body: "Suppose <code>D</code> inherits from both <code>B</code> and <code>C</code>, and both inherit from <code>A</code>. Now <code>D</code> gets TWO copies of <code>A</code>, causing ambiguity! <strong>C++</strong> fixes this using <code>virtual</code> inheritance (<code>class B : virtual public A</code>) so only one shared <code>A</code> exists. <strong>Java/C#</strong> ban multiple class inheritance and allow multiple interfaces instead. <strong>Python</strong> resolves it with MRO (Method Resolution Order).",
      },
      {
        heading: "4. Prefer Composition over Inheritance",
        body: "Inheritance locks your class to a parent at compile time. <strong>Composition</strong> (holding an interface as a field—HAS-A) lets you swap behavior at runtime and easily plug in mocks during unit testing.",
      },
    ],
    codeTitle: "Solving the Diamond Problem & Using Composition",
    code: {
      cpp: `// 1. C++ Diamond Problem solved with 'virtual' inheritance:
struct Device  { int id = 42; virtual ~Device() = default; };
struct Scanner : virtual public Device {}; // shares ONE Device copy!
struct Printer : virtual public Device {};
struct AllInOne : Scanner, Printer {};     // AllInOne().id works cleanly!

// 2. Composition (HAS-A): easy to swap storage or pass a mock in tests!
struct Storage {
  virtual void save(const std::string& data) = 0;
  virtual ~Storage() = default;
};

class AuditService {
  Storage& storage_; // Composed interface
public:
  explicit AuditService(Storage& s) : storage_(s) {}
  void logEvent(const std::string& e) { storage_.save(e); }
};`,
      java: `// 1. Java Diamond Resolution for default interface methods:
interface A { default void hi() { System.out.println("A"); } }
interface B { default void hi() { System.out.println("B"); } }
class C implements A, B {
  @Override public void hi() { A.super.hi(); } // Compiler forces you to choose!
}

// 2. Composition (HAS-A): safe even if HashSet's internals change!
class CountingSet<E> {
  private final Set<E> delegate;
  private int added = 0;

  public CountingSet(Set<E> delegate) { this.delegate = delegate; }
  public boolean add(E e) { added++; return delegate.add(e); }
  public boolean addAll(Collection<? extends E> c) {
    added += c.size();
    return delegate.addAll(c);
  }
}`,
      python: `from typing import Protocol

# 1. Python Diamond Problem -> MRO (C3 Linearization) calls A.hi() only ONCE:
class A:
    def hi(self): print("A")
class B(A):
    def hi(self): print("B"); super().hi()
class C(A):
    def hi(self): print("C"); super().hi()
class D(B, C): pass

# 2. Composition with Protocol (Python's clean interface):
class Storage(Protocol):
    def save(self, data: str) -> None: ...

class AuditService:
    def __init__(self, storage: Storage): self._storage = storage
    def log_event(self, e: str) -> None: self._storage.save(e)`,
    },
    traps: [
      "<strong>Trap 1 — C++ Interface Without Virtual Destructor:</strong> Always add <code>virtual ~IFoo() = default;</code> to every C++ interface, or deleting through an interface pointer leaks memory.",
      "<strong>Trap 2 — Outdated Java Answer:</strong> Don't say 'interfaces cannot have method bodies'—Java 8+ allows <code>default</code> and <code>static</code> methods. Focus on <strong>state, constructors, and multiple inheritance</strong>.",
      "<strong>Trap 3 — Inheriting from Concrete Classes:</strong> Inheriting from a library class like <code>HashSet</code> breaks if its internal methods call each other. Wrap it with Composition instead.",
    ],
    interviewScript:
      "\"Use an <strong>Interface</strong> for a CAN-DO capability shared across unrelated classes, and an <strong>Abstract Class</strong> for an IS-A family that shares fields and base code. For the Diamond Problem, C++ uses <code>virtual</code> inheritance while Java restricts multiple inheritance to interfaces. In general, I prefer <strong>Composition over Inheritance</strong> so dependencies stay swappable and testable.\"",
    followUps: [
      {
        q: "Can an abstract class have a constructor even though you cannot instantiate it directly?",
        a: "Yes! Child classes call it via super(...) / base initializer to set up the abstract class's shared fields.",
      },
      {
        q: "In Java, if a class inherits the same method from a parent class AND a default interface method, which one wins?",
        a: "The parent class always wins ('Class wins' rule).",
      },
    ],
  },

  "oops-relationships": {
    readTime: "3 min read",
    levelNote: "L1 · Core LLD Vocabulary (Asked in almost every Low-Level Design round)",
    definition:
      "OOP connects classes in 4 main ways: <strong>Association</strong> (two classes use each other), <strong>Aggregation</strong> (weak HAS-A where the child survives without the parent), <strong>Composition</strong> (strong PART-OF where the child dies with the parent), and <strong>Inheritance</strong> (IS-A).",
    mentalModel:
      "To tell Aggregation and Composition apart in 2 seconds, ask: <em>'If I destroy the parent, does the child still exist?'</em> If a <strong>Team</strong> disbands, the <strong>Players</strong> still exist → <strong>Aggregation</strong>. If a <strong>House</strong> is demolished, its <strong>Rooms</strong> are gone → <strong>Composition</strong>.",
    mechanics: [
      {
        heading: "1. Association (USES-A)",
        body: "Two independent classes know about each other and interact, with no ownership. Example: a <code>Doctor</code> treats many <code>Patient</code>s, and a <code>Patient</code> visits many <code>Doctor</code>s.",
      },
      {
        heading: "2. Aggregation (Weak HAS-A)",
        body: "One class holds references to another, but does NOT own its lifetime. The child object is usually created <em>outside</em> and passed into the parent. Example: <code>Library</code> has <code>Book</code>s, or <code>Department</code> has <code>Teacher</code>s.",
      },
      {
        heading: "3. Composition (Strong PART-OF)",
        body: "The parent creates and strictly owns the child. When the parent is destroyed, the child is destroyed too. Example: <code>Order</code> owns <code>OrderItem</code>s, or <code>House</code> owns <code>Room</code>s. In C++, store composed children by value or <code>std::unique_ptr</code>.",
      },
      {
        heading: "4. Inheritance (IS-A)",
        body: "A child class is a specialized version of a parent class (<code>SavingsAccount</code> is a <code>BankAccount</code>). Always verify that the child can safely replace the parent everywhere.",
      },
    ],
    codeTitle: "Aggregation (Weak HAS-A) vs Composition (Strong PART-OF)",
    code: {
      cpp: `struct Teacher { std::string name; };
struct Room    { std::string label; };

// AGGREGATION (Weak HAS-A): Teacher is created outside & outlives Department
class Department {
  Teacher* lead_; // Non-owning pointer: Department does NOT delete lead_!
public:
  explicit Department(Teacher* lead) : lead_(lead) {}
};

// COMPOSITION (Strong PART-OF): House OWNS its Rooms -> dies together!
class House {
  std::vector<Room> rooms_; // Stored by value (or std::unique_ptr): auto-destroyed with House!
public:
  House() { rooms_.push_back(Room{"Kitchen"}); rooms_.push_back(Room{"Bedroom"}); }
};`,
      java: `// AGGREGATION (Weak HAS-A): Teacher exists independently
class Department {
  private final Teacher lead;
  Department(Teacher lead) { this.lead = lead; } // passed in from outside
}

// COMPOSITION (Strong PART-OF): House creates & owns its Rooms
class House {
  private final List<Room> rooms = List.of(new Room("Kitchen"), new Room("Bedroom"));
}`,
      python: `# AGGREGATION (Weak HAS-A): Teacher exists independently
class Department:
    def __init__(self, lead):
        self.lead = lead  # passed in from outside

# COMPOSITION (Strong PART-OF): House creates & owns its Rooms
class House:
    def __init__(self):
        self._rooms = [Room("Kitchen"), Room("Bedroom")]`,
    },
    traps: [
      "<strong>Trap 1 — Deleting an Aggregated Pointer in C++:</strong> Never call <code>delete</code> on a pointer your class does not own! Use raw pointers/references for non-owning Aggregation, and value types or <code>std::unique_ptr</code> for owning Composition.",
      "<strong>Trap 2 — Mixing Up Association and Dependency:</strong> If Class A stores Class B as a <em>field</em>, that is Association. If Class A only uses Class B temporarily as a <em>method parameter</em>, that is a weaker Dependency.",
    ],
    interviewScript:
      "\"<strong>Association</strong> is a general USES-A link between independent objects. <strong>Aggregation</strong> is a weak HAS-A where the child outlives the parent (like Team and Player). <strong>Composition</strong> is a strong PART-OF where the parent owns the child's lifetime (like House and Room). In C++, I show Composition using value members or <code>unique_ptr</code>, and Aggregation using non-owning references or pointers.\"",
    followUps: [
      {
        q: "How do you show Aggregation vs Composition on a UML class diagram?",
        a: "Aggregation uses a hollow (white) diamond on the parent side; Composition uses a filled (black) diamond on the parent side.",
      },
    ],
  },

  "oops-vtable": {
    readTime: "5 min read",
    levelNote: "L2 · Runtime Internals (Google / Rubrik / C++ & JVM Systems interviews)",
    definition:
      "A <strong>vtable</strong> (virtual table) is a lookup table of function pointers created once per class. A <strong>vptr</strong> (virtual pointer) is a hidden pointer stored inside each object that points to its class's vtable, allowing virtual calls to resolve in O(1) time.",
    mentalModel:
      "Imagine every object wearing a name badge (<code>vptr</code>) that points to its job manual (<code>vtable</code>) on the wall. When you say 'speak!', the CPU glances at the badge, opens page 0 of that manual, and jumps straight to the right function—fast and O(1)!",
    mechanics: [
      {
        heading: "1. What Is Inside an Object in Memory?",
        body: "In <strong>C++</strong>, adding any <code>virtual</code> method adds one hidden 8-byte <code>vptr</code> to every object, followed by its normal fields. In the <strong>JVM</strong>, every heap object has a 12-byte header: an 8-byte Mark Word (hash, GC, locks) + a 4-byte Klass pointer pointing to its class metadata and vtable.",
      },
      {
        heading: "2. How a Virtual Call Runs in O(1)",
        body: "There is only <strong>one vtable per class</strong> (not per object). Both <code>Animal</code> and <code>Dog</code> put <code>speak()</code> in the same slot (say slot 0). So <code>a->speak()</code> simply runs <code>a->vptr[0](a)</code>—one lookup, O(1) speed even in deep inheritance trees.",
      },
      {
        heading: "3. Why C++ Base Destructors MUST Be Virtual",
        body: "If you write <code>Base* p = new Derived(); delete p;</code> and <code>~Base()</code> is NOT virtual, C++ only runs <code>~Base()</code>. <code>~Derived()</code> never runs, leaking every buffer, file, or lock owned by <code>Derived</code>!",
      },
      {
        heading: "4. Cost & Devirtualization",
        body: "A virtual call takes ~1–2 nanoseconds (one extra pointer jump). Marking a C++ class <code>final</code> lets the compiler skip the vtable and inline the call directly. In Java, the HotSpot JIT does this automatically when only one child class is loaded.",
      },
    ],
    codeTitle: "vtable Memory Layout & The C++ Virtual Destructor Rule",
    code: {
      cpp: `// Memory Layout for: Animal* a = new Dog();
//
// Stack: a ─────► Heap (Dog object):
//                 ┌──────────────────────┐
//                 │ vptr ────────────────┼──► Dog's vtable (shared by all Dogs):
//                 │ age   = 3            │    [0] &Dog::speak
//                 │ breed = "Husky"      │    [1] &Dog::~Dog
//                 └──────────────────────┘
//
// a->speak() compiles to: a->vptr[0](a); // O(1) lookup!

class Connection {
public:
  virtual void close() = 0;
  virtual ~Connection() = default; // ALWAYS virtual on polymorphic base classes!
};

class TlsConnection final : public Connection { // 'final' lets compiler inline calls
  int* sslBuffer_ = new int[4096];
public:
  void close() override { /* flush TLS */ }
  ~TlsConnection() override { delete[] sslBuffer_; } // Runs safely on 'delete basePtr'!
};`,
      java: `// JVM Object Header (12 bytes with Compressed OOPs):
// [ 8B Mark Word (hash/GC/lock) | 4B Klass Ptr -> vtable | instance fields ]

abstract class Connection { abstract void close(); }

final class TlsConnection extends Connection {
  @Override void close() { /* flush TLS */ } // JIT inlines monomorphic calls!
}`,
      python: `# Python uses PyTypeObject + MRO instead of a C++ vtable:
class Connection:
    __slots__ = ("host",)  # Compact fixed layout (removes per-object __dict__!)
    def __init__(self, host: str): self.host = host
    def close(self) -> None: raise NotImplementedError`,
    },
    traps: [
      "<strong>Trap 1 — Saying 'Every object has its own vtable':</strong> Wrong! Each <em>object</em> has an 8-byte <code>vptr</code>; each <em>class</em> has ONE shared <code>vtable</code>.",
      "<strong>Trap 2 — 'Can a constructor be virtual?':</strong> No! The constructor itself sets the <code>vptr</code>—you cannot use a vptr before the constructor creates it.",
      "<strong>Trap 3 — Object Slicing in C++:</strong> Doing <code>Animal a = dog;</code> by <em>value</em> cuts off <code>Dog</code>'s extra fields and turns it into a plain <code>Animal</code>! Always pass polymorphic objects by pointer or reference (<code>const Animal&amp;</code>).",
    ],
    interviewScript:
      "\"Runtime polymorphism works via a per-class <strong>vtable</strong> of function pointers and a hidden per-object <strong>vptr</strong> set during construction. A virtual call indexes a fixed slot in the vtable in O(1) time. In C++, any base class with virtual methods must have a virtual destructor to prevent memory leaks, and marking leaf classes <code>final</code> lets compilers devirtualize calls.\"",
    followUps: [
      {
        q: "What is Object Slicing in C++?",
        a: "Assigning a Derived object to a Base value variable copies only the Base fields, slicing off Derived's fields and resetting its vptr to Base.",
      },
      {
        q: "How does Java dispatch interface methods (itable) vs class methods (vtable)?",
        a: "Unrelated classes can implement interfaces in any order, so interface methods don't have one fixed vtable slot. The JVM uses an interface table (itable) lookup cached by inline caches.",
      },
    ],
  },

  "oops-copy-equality": {
    readTime: "4 min read",
    levelNote: "L2 · Copying Safely, Move Semantics & Hash Tables (Amazon / Microsoft / Meta)",
    definition:
      "A <strong>Shallow Copy</strong> copies only field values and pointers (both objects share the same inner memory). A <strong>Deep Copy</strong> duplicates the inner data too so both objects are completely independent. <strong>Move Semantics</strong> (C++) transfer ownership of memory in O(1) without copying.",
    mentalModel:
      "Sharing a Google Doc link is a <strong>Shallow Copy</strong>—if your friend edits it, your copy changes too. Downloading a fresh file copy is a <strong>Deep Copy</strong>—both are independent. Handing over the only key to a locker is a <strong>Move</strong>—fast O(1), and you no longer own it.",
    mechanics: [
      {
        heading: "1. Why Shallow Copy Causes Bugs",
        body: "If two objects point to the same heap array or list, editing one silently corrupts the other. Worse, in C++, when both objects are destroyed, both run <code>delete[]</code> on the same memory address—causing a <strong>Double-Free crash</strong>!",
      },
      {
        heading: "2. C++ Move Semantics & Rule of Five / Rule of Zero",
        body: "Copying a 10MB buffer takes O(N) time. If the source object is temporary, a <strong>Move Constructor</strong> (<code>Buffer(Buffer&amp;&amp; other) noexcept</code>) simply steals its pointer in <strong>O(1)</strong> and sets the old pointer to <code>nullptr</code>. Rule of Zero: prefer <code>std::vector</code> and <code>std::unique_ptr</code> so you never manage raw <code>new/delete</code> yourself!",
      },
      {
        heading: "3. The Equality & Hash Contract",
        body: "Hash tables (<code>unordered_map</code>, <code>HashMap</code>) use the hash to pick a bucket, then use equality (<code>==</code> / <code>equals</code>) inside that bucket. Golden Rule: <strong>If <code>a == b</code> is true, <code>hash(a) == hash(b)</code> MUST be true.</strong>",
      },
      {
        heading: "4. Never Mutate a Key Inside a Hash Table",
        body: "If you put an object in a <code>HashMap</code> and then change a field used in its hash, future lookups hash to a different bucket and return not found—even though the object is still sitting in the old bucket!",
      },
    ],
    codeTitle: "Deep Copy, O(1) Move Semantics & Hash Equality Contract",
    code: {
      cpp: `// C++ Deep Copy + O(1) Move Semantics + Custom Hash Key
class Buffer {
  size_t size_;
  int* data_;
public:
  explicit Buffer(size_t n) : size_(n), data_(new int[n]()) {}
  ~Buffer() { delete[] data_; }

  // Deep Copy: allocates fresh memory (prevents double-free!)
  Buffer(const Buffer& o) : size_(o.size_), data_(new int[o.size_]) {
    std::copy(o.data_, o.data_ + size_, data_);
  }

  // O(1) Move: steals pointer; 'noexcept' lets std::vector move on resize!
  Buffer(Buffer&& o) noexcept : size_(o.size_), data_(o.data_) {
    o.size_ = 0; o.data_ = nullptr;
  }
  Buffer& operator=(const Buffer&) = delete;
};

// Custom key for std::unordered_map (== and hash inspect the exact same fields):
struct Money {
  long long cents;
  std::string currency;
  bool operator==(const Money&) const = default;
};
struct MoneyHash {
  size_t operator()(const Money& m) const noexcept {
    return std::hash<long long>{}(m.cents) ^ (std::hash<std::string>{}(m.currency) << 1);
  }
};`,
      java: `// Java Record = immutable Value Object with auto equals() & hashCode()!
public record Period(Date start, Date end) {
  public Period {
    // Defensive copy BEFORE checking so caller cannot mutate our internal Date!
    start = new Date(start.getTime());
    end   = new Date(end.getTime());
    if (start.after(end)) throw new IllegalArgumentException("start > end");
  }
  @Override public Date start() { return new Date(start.getTime()); }
  @Override public Date end()   { return new Date(end.getTime()); }
}`,
      python: `from dataclasses import dataclass
import copy

# frozen=True makes it immutable + auto-generates __eq__ & __hash__:
@dataclass(frozen=True)
class Money:
    cents: int
    currency: str

original = {"tags": ["cpp", "oop"]}
shallow  = copy.copy(original)      # Shares inner list (editing one edits both!)
deep     = copy.deepcopy(original)  # Completely independent copy`,
    },
    traps: [
      "<strong>Trap 1 — Forgetting noexcept on C++ Move Constructors:</strong> <code>std::vector</code> falls back to slow O(N) copying when resizing unless your move constructor is marked <code>noexcept</code>.",
      "<strong>Trap 2 — Overriding equals() Without hashCode() in Java:</strong> Equal objects land in different buckets, so <code>map.get(key)</code> returns <code>null</code>.",
      "<strong>Trap 3 — Using Java's Cloneable:</strong> Avoid <code>Object.clone()</code>—it skips constructors and does shallow copies. Write a clean Copy Constructor instead.",
    ],
    interviewScript:
      "\"A <strong>shallow copy</strong> only copies pointers, which causes aliasing bugs or C++ double-frees. A <strong>deep copy</strong> clones owned data, and C++ <strong>Move Semantics</strong> transfer pointer ownership in O(1) when copying temporaries. For hash maps, equality and hashing must use the exact same immutable fields so equal keys always land in the same bucket.\"",
    followUps: [
      {
        q: "Why does std::vector refuse to move objects if the move constructor is not noexcept?",
        a: "For exception safety: if a move threw an error halfway through resizing, the old array would already be corrupted. Copying keeps the old array intact if an error happens.",
      },
      {
        q: "What is the C++ Rule of Zero?",
        a: "Use RAII classes like std::vector and std::unique_ptr for resource ownership so your class needs zero custom destructors, copy constructors, or move constructors.",
      },
    ],
  },

  "oops-generics-variance": {
    readTime: "5 min read",
    levelNote: "L2 · Reusable Type-Safe Code (Google / Rubrik / Senior)",
    definition:
      "<strong>Generics / Templates</strong> let you write one class or function that works safely with any data type (like <code>vector&lt;T&gt;</code>). <strong>Variance</strong> controls whether a container of child types (<code>List&lt;Dog&gt;</code>) can be used where a container of parent types (<code>List&lt;Animal&gt;</code>) is expected.",
    mentalModel:
      "If <code>Dog</code> is an <code>Animal</code>, why can't you pass a <code>List&lt;Dog&gt;</code> as a <code>List&lt;Animal&gt;</code>? Because someone holding the <code>List&lt;Animal&gt;</code> could put a <strong>Cat</strong> inside your list of Dogs! That single example explains Invariance, Covariance, and Contravariance.",
    mechanics: [
      {
        heading: "1. Invariance (Default for Mutable Lists)",
        body: "Because you can both read and write to a mutable list, <code>List&lt;Dog&gt;</code> is NOT a subtype of <code>List&lt;Animal&gt;</code> (and <code>vector&lt;Dog*&gt;</code> is NOT a <code>vector&lt;Animal*&gt;</code>). This stops heap-corruption bugs at compile time.",
      },
      {
        heading: "2. Covariance (Read-Only) & Contravariance (Write-Only) — PECS",
        body: "If a function ONLY <strong>reads</strong> items (a <strong>Producer</strong>), passing a list of Dogs where Animals are expected is safe → use <code>? extends Animal</code> (Java) or <code>Sequence[Animal]</code> (Python). If a function ONLY <strong>writes</strong> Dogs (a <strong>Consumer</strong>), passing a list of Animals is safe → use <code>? super Dog</code>. Mnemonic: <strong>PECS = Producer Extends, Consumer Super</strong>.",
      },
      {
        heading: "3. C++ Templates vs Java Type Erasure",
        body: "<strong>C++ Templates</strong> generate separate, super-fast machine code for each type at compile time (works with <code>int</code>, zero runtime cost, larger binary). <strong>Java Generics</strong> erase type info at compile time (<code>List&lt;String&gt;</code> becomes raw <code>List</code> at runtime), so you cannot do <code>new T()</code> or <code>List&lt;int&gt;</code>.",
      },
      {
        heading: "4. C++20 Concepts",
        body: "Modern C++20 <code>concepts</code> (like <code>std::derived_from&lt;Animal&gt;</code>) let you state clear rules on template types so mistakes give short, readable compiler errors.",
      },
    ],
    codeTitle: "Templates/Concepts (C++), PECS Wildcards (Java) & Variance (Python)",
    code: {
      cpp: `#include <concepts>
#include <vector>

struct Animal { virtual void speak() const = 0; virtual ~Animal() = default; };
struct Dog : Animal { void speak() const override {} };

// C++20 Concept: accepts vector<T> for any T derived from Animal (zero runtime overhead!)
template <std::derived_from<Animal> T>
void feedAll(const std::vector<T>& producer) {
  for (const T& a : producer) a.speak(); // Read-only Producer
}

// Generic copy from any input iterator to any output iterator:
template <typename SrcIter, typename DestIter>
void copyRange(SrcIter first, SrcIter last, DestIter dest) {
  while (first != last) *dest++ = *first++;
}`,
      java: `// PECS: Producer Extends (read), Consumer Super (write)
public static <T> void copy(List<? super T> dest, List<? extends T> src) {
  for (T item : src) {
    dest.add(item); // Safe read from src, safe write into dest!
  }
}

List<Dog> dogs = List.of(new Dog());
List<Animal> animals = new ArrayList<>();
copy(animals, dogs); // Compiles cleanly thanks to PECS!`,
      python: `from typing import Sequence

class Animal: ...
class Dog(Animal): ...

# list[T] is invariant; Sequence[T] is read-only (covariant):
def feed_all(animals: Sequence[Animal]) -> None:
    for a in animals:
        pass

dogs: list[Dog] = [Dog()]
feed_all(dogs)  # Safe and type-checks cleanly!`,
    },
    traps: [
      "<strong>Trap 1 — Adding Items to ? extends T:</strong> You CANNOT add anything (except <code>null</code>) to a <code>List&lt;? extends Animal&gt;</code> because at runtime it might actually be a <code>List&lt;Cat&gt;</code>.",
      "<strong>Trap 2 — Java Overload Clash from Type Erasure:</strong> <code>void f(List&lt;String&gt;)</code> and <code>void f(List&lt;Integer&gt;)</code> fail to compile because both erase to <code>f(List)</code>.",
      "<strong>Trap 3 — C++ Template Bodies in .cpp Files:</strong> Keep template definitions in headers (<code>.h</code>) so the compiler can generate code whenever a file instantiates them.",
    ],
    interviewScript:
      "\"Mutable generic containers are <strong>invariant</strong> so you cannot accidentally insert a <code>Cat</code> into a list of <code>Dog</code>s. For flexible APIs, we follow <strong>PECS</strong>: read-only producers are covariant (<code>? extends T</code>) and write-only consumers are contravariant (<code>? super T</code>). Under the hood, C++ templates generate specialized code per type at compile time, while Java erases generic types at runtime.\"",
    followUps: [
      {
        q: "What is CRTP (Static Polymorphism) in C++?",
        a: "Curiously Recurring Template Pattern (class Derived : Base<Derived>) resolves polymorphic calls at compile time with zero vtable overhead—popular in low-latency systems.",
      },
      {
        q: "Why are Java arrays covariant while Java Lists are invariant?",
        a: "Arrays existed in Java 1.0 before generics, so they were made covariant (catching bad inserts at runtime with ArrayStoreException). Generics were added later and made invariant to catch bugs at compile time.",
      },
    ],
  },

  "oops-cohesion-lod": {
    readTime: "4 min read",
    levelNote: "L2 · Senior Design Quality (Amazon / Uber / Google Machine Coding rubric)",
    definition:
      "<strong>Cohesion</strong> measures how focused a single class is on one job (High = good). <strong>Coupling</strong> measures how much one class depends on another class's internals (Low = good). <strong>Law of Demeter</strong> says: only talk to your direct neighbors, never chain long getter calls.",
    mentalModel:
      "Think of a restaurant. You tell the waiter 'I want pasta' (<strong>Tell, Don't Ask</strong>). You do NOT walk into the kitchen, open the fridge, grab tomatoes, and tell the stove to turn on (<strong>Train Wreck / Law of Demeter violation</strong>)!",
    mechanics: [
      {
        heading: "1. High Cohesion = One Clear Job",
        body: "Keep related data and logic together. An <code>Invoice</code> class should calculate totals and taxes—it should NOT also send emails or write SQL queries.",
      },
      {
        heading: "2. Low Coupling = Depend on Interfaces, Not Concrete Classes",
        body: "If <code>CheckoutService</code> directly creates <code>new StripeClient()</code>, switching to Razorpay or writing a unit test is painful. Pass a small <code>PaymentGateway</code> interface through the constructor instead (<strong>Constructor Dependency Injection</strong>).",
      },
      {
        heading: "3. Law of Demeter (Avoid Train Wrecks)",
        body: "Avoid chains like <code>order.getCustomer().getWallet().getCard().charge(100)</code>. If <code>Wallet</code> changes tomorrow, your caller breaks. Instead, ask the direct object: <code>customer.pay(100)</code>.",
      },
      {
        heading: "4. Tell, Don't Ask (Fix Anemic Domain Models)",
        body: "Don't make classes that are just empty bags of getters/setters while all rules live in a giant <code>OrderService</code>. Move the rule into the class that owns the data: call <code>order.cancel()</code> instead of checking <code>order.getStatus()</code> outside and calling <code>order.setStatus(CANCELLED)</code>.",
      },
    ],
    codeTitle: "Messy Train-Wreck vs Clean Cohesive OOP",
    code: {
      cpp: `// BAD: Reaching deep into nested objects + editing state from outside
void checkoutBad(Order& o) {
  if (o.status() == Status::New && o.customer().wallet().balance() >= o.total()) {
    o.customer().wallet().setBalance(o.customer().wallet().balance() - o.total());
    o.setStatus(Status::Paid);
  }
}

// GOOD: High Cohesion + Tell Don't Ask + Constructor Injection
struct PaymentGateway {
  virtual bool charge(long long cents) = 0;
  virtual ~PaymentGateway() = default;
};

class CheckoutService {
  PaymentGateway& gateway_; // Injected interface -> easy to swap & mock!
public:
  explicit CheckoutService(PaymentGateway& gw) : gateway_(gw) {}
  void checkout(Order& order) {
    order.markPaid(gateway_); // Order checks & updates its own state!
  }
};`,
      java: `// BAD: Train Wreck + Anemic Model
class CheckoutServiceBad {
  void checkout(Order order) {
    if (order.getStatus() == Status.NEW && order.getCustomer().getWallet().getBalance() >= order.getTotal()) {
      order.getCustomer().getWallet().setBalance(
          order.getCustomer().getWallet().getBalance() - order.getTotal());
      order.setStatus(Status.PAID);
    }
  }
}

// GOOD: Tell Don't Ask + Constructor Dependency Injection
class CheckoutService {
  private final PaymentGateway gateway;
  public CheckoutService(PaymentGateway gateway) { this.gateway = gateway; }

  public void checkout(Order order) {
    order.markPaid(gateway); // Order enforces its own rules!
  }
}`,
      python: `# BAD: Train Wreck + reaching into internal state
def checkout_bad(order):
    if order.status == "NEW" and order.customer.wallet.balance >= order.total:
        order.customer.wallet.balance -= order.total
        order.status = "PAID"

# GOOD: Tell Don't Ask + Constructor DI
class CheckoutService:
    def __init__(self, gateway):
        self._gateway = gateway

    def checkout(self, order) -> None:
        order.mark_paid(self._gateway)  # Order guards its own state!`,
    },
    traps: [
      "<strong>Trap 1 — Fluent Builders Are NOT Train Wrecks:</strong> Code like <code>HttpRequest.newBuilder().uri(u).GET().build()</code> is fine—every step returns the same builder type, not digging into hidden sub-objects.",
      "<strong>Trap 2 — Feature Envy:</strong> If a function in Service A calls 5 getters on Object B, that function belongs inside Object B.",
      "<strong>Trap 3 — Hidden Global Singletons:</strong> Calling <code>DB::getInstance()</code> inside a class hides dependencies and makes unit testing hard. Always pass dependencies into the constructor.",
    ],
    interviewScript:
      "\"I aim for <strong>high cohesion</strong> (each class owns one clear job) and <strong>low coupling</strong> (passing small interfaces via Constructor Injection). To keep code clean, I avoid <strong>Train Wrecks</strong> using the Law of Demeter, and I follow <strong>Tell, Don't Ask</strong> so domain objects enforce their own rules instead of becoming empty bags of getters.\"",
    followUps: [
      {
        q: "When should logic live in a Service class instead of an Entity?",
        a: "When an action coordinates multiple separate entities or talks to external systems (database, payment API, message queue) that a pure entity should not know about.",
      },
    ],
  },

  "oops-double-dispatch": {
    readTime: "5 min read",
    levelNote: "L3 · Staff / Framework Internals (Google / Rubrik / Compilers & Proxies)",
    definition:
      "<strong>Single Dispatch</strong> chooses a method based on the runtime type of <em>one</em> object (the caller). <strong>Double Dispatch</strong> chooses a method based on the runtime types of <em>two</em> objects at once. A <strong>Dynamic Proxy</strong> is a runtime wrapper class that intercepts method calls to add behavior like transactions or logging.",
    mentalModel:
      "Imagine a 2D game where a <code>Shape* a</code> hits a <code>Shape* b</code>. Both might be a <code>Circle</code> or a <code>Square</code>. Normal virtual calls only check <code>a</code>'s real type—not <code>b</code>'s! Double Dispatch bounces the call once (<code>a</code> calls back to <code>b</code>) so BOTH real types are known.",
    mechanics: [
      {
        heading: "1. Why Single Dispatch Is Not Enough for Two Polymorphic Types",
        body: "When you call <code>a->collide(b)</code>, C++ and Java check <code>a</code>'s real type at runtime, but pick the parameter <code>b</code>'s type at compile time (as <code>Shape*</code>). So you lose <code>b</code>'s concrete type.",
      },
      {
        heading: "2. How the Visitor Pattern Achieves Double Dispatch",
        body: "Two quick bounces: (1) <code>node->accept(visitor)</code> uses virtual dispatch to land inside the exact node class (say <code>AddNode</code>). (2) Inside <code>AddNode::accept(v)</code>, <code>*this</code> is known to be an <code>AddNode</code>, so calling <code>v.visit(*this)</code> dispatches on <code>v</code>'s real type AND calls <code>visit(AddNode)</code>!",
      },
      {
        heading: "3. Modern Alternative: std::variant + std::visit (C++17)",
        body: "If you know all possible types upfront (like <code>Circle</code> and <code>Square</code>), C++17's <code>std::variant</code> + <code>std::visit</code> gives you clean Double Dispatch on the stack with zero heap allocations and zero Visitor boilerplate!",
      },
      {
        heading: "4. Dynamic Proxies & The Spring Self-Invocation Trap",
        body: "Frameworks like Spring wrap your class in a runtime <strong>Proxy</strong> subclass (CGLIB) or interface wrapper (JDK Proxy). When an outside caller invokes <code>orderService.save()</code>, the Proxy opens a DB transaction first. <strong>Trap:</strong> calling <code>this.save()</code> from inside the same class skips the Proxy—so <code>@Transactional</code> silently does nothing!",
      },
    ],
    codeTitle: "Double Dispatch (Visitor / std::visit) & Proxy Self-Invocation Trap",
    code: {
      cpp: `// 1. Classic Double Dispatch via Visitor (no dynamic_cast needed!):
struct NumNode; struct AddNode;
struct AstVisitor {
  virtual void visit(const NumNode&) = 0;
  virtual void visit(const AddNode&) = 0;
  virtual ~AstVisitor() = default;
};
struct AstNode {
  virtual void accept(AstVisitor& v) const = 0;
  virtual ~AstNode() = default;
};
struct NumNode : AstNode {
  int val;
  explicit NumNode(int x) : val(x) {}
  void accept(AstVisitor& v) const override { v.visit(*this); } // 2nd dispatch: NumNode!
};
struct AddNode : AstNode {
  const AstNode *left, *right;
  void accept(AstVisitor& v) const override { v.visit(*this); } // 2nd dispatch: AddNode!
};

// 2. Modern C++17 Double Dispatch (zero heap, zero vtables!):
// using Shape = std::variant<Circle, Square>;
// std::visit(CollideFn{}, shapeA, shapeB);`,
      java: `// 1. Double Dispatch via Visitor:
interface AstVisitor { void visit(NumNode n); void visit(AddNode a); }
interface AstNode    { void accept(AstVisitor v); }

class NumNode implements AstNode {
  final int val;
  NumNode(int v) { this.val = v; }
  public void accept(AstVisitor v) { v.visit(this); } // 2nd dispatch: NumNode!
}
class AddNode implements AstNode {
  final AstNode left, right;
  AddNode(AstNode l, AstNode r) { left = l; right = r; }
  public void accept(AstVisitor v) { v.visit(this); } // 2nd dispatch: AddNode!
}

// 2. Spring Proxy Self-Invocation Trap:
class OrderService {
  public void placeOrder() {
    this.saveToDb(); // BUG: bypasses Proxy -> @Transactional WILL NOT RUN!
  }
  @Transactional public void saveToDb() { /* DB writes */ }
}`,
      python: `from dataclasses import dataclass

@dataclass(frozen=True)
class Circle: r: float
@dataclass(frozen=True)
class Square: side: float

# Python 3.10+ match checks BOTH runtime types cleanly:
def collide(a, b) -> str:
    match (a, b):
        case (Circle(), Circle()): return "circle-circle"
        case (Circle(), Square()) | (Square(), Circle()): return "circle-square"
        case (Square(), Square()): return "square-square"
        case _: raise TypeError("Unknown shape pair")`,
    },
    traps: [
      "<strong>Trap 1 — @Transactional on private or final Methods:</strong> CGLIB proxies work by subclassing—they cannot override <code>private</code> or <code>final</code> methods, so annotations on them silently fail.",
      "<strong>Trap 2 — Visitor Trade-off:</strong> Visitor makes adding new <em>operations</em> easy, but adding a new <em>data type</em> forces updating every Visitor class.",
    ],
    interviewScript:
      "\"C++ and Java only support single dispatch on the receiver object. To dispatch on two runtime types at once, we use <strong>Double Dispatch</strong>—either via the Visitor pattern (<code>a.accept(v) → v.visit(*this)</code>) or modern tools like C++17 <code>std::visit</code>. For framework features like <code>@Transactional</code>, runtime <strong>Dynamic Proxies</strong> intercept external calls, which is why internal <code>this.method()</code> calls skip the proxy.\"",
    followUps: [
      {
        q: "When is C++17 std::variant + std::visit better than Visitor?",
        a: "When the set of types is fixed and known upfront. std::variant lives on the stack with no heap allocation or vtables, and supports multi-dispatch directly.",
      },
      {
        q: "JDK Dynamic Proxy vs CGLIB Proxy?",
        a: "JDK Proxy wraps an interface; CGLIB generates a runtime subclass so it works on concrete classes (Spring Boot's default), but cannot proxy final classes or final/private methods.",
      },
    ],
  },

  "oops-concurrency": {
    readTime: "5 min read",
    levelNote: "L3 · Staff / Concurrent Object Design (Google / Rubrik / Uber / Meta)",
    definition:
      "A <strong>Thread-Safe Class</strong> keeps its data valid even when multiple threads call its methods at the same time. <strong>Safe Publication</strong> guarantees that when one thread creates an object and shares it, other threads never see a half-built object.",
    mentalModel:
      "Two cashiers updating the same paper ledger at once will overwrite each other's numbers. You can fix this in three ways: (1) Print read-only receipts that never change (<strong>Immutability</strong>), (2) Give each cashier their own counter and sum them later (<strong>Striping / Padding</strong>), or (3) Put one private lock on the ledger (<strong>Lock Confinement</strong>).",
    mechanics: [
      {
        heading: "1. Safe Publication (Avoiding Half-Built Objects)",
        body: "CPUs can reorder instructions for speed. Without a memory barrier, Thread B can see a non-null pointer to an object whose constructor has not finished yet! Fix: share objects via <code>std::atomic</code> (release/acquire), a mutex, or make fields <code>const</code>/<code>final</code>.",
      },
      {
        heading: "2. Keep Locks Private (Lock Confinement)",
        body: "Never expose your lock to outside callers (like Java <code>synchronized</code> on <code>this</code> or a public <code>std::mutex</code>). If an outsider locks your object too, you can deadlock! Always keep a <code>private</code> mutex inside the class and lock with RAII (<code>std::scoped_lock</code>).",
      },
      {
        heading: "3. Combine Check-Then-Act Into One Atomic Method",
        body: "Even if <code>empty()</code> and <code>pop()</code> are each locked, calling <code>if (!q.empty()) q.pop();</code> is STILL a race bug—another thread can empty the queue in between! Combine them into one atomic method: <code>bool tryPop(T&amp; out)</code>.",
      },
      {
        heading: "4. False Sharing (64-Byte CPU Cache Lines)",
        body: "CPUs load memory in <strong>64-byte cache lines</strong>. If two threads update two different variables that sit next to each other on the same 64-byte line, their CPU cores constantly invalidate each other's L1 cache—making code 5–10x slower! Fix: pad each counter to 64 bytes (<code>alignas(64)</code> in C++, <code>LongAdder</code> in Java).",
      },
    ],
    codeTitle: "Clean Thread-Safe Class (Private Lock + Atomic tryPop + 64B Padding)",
    code: {
      cpp: `#include <atomic>
#include <mutex>
#include <queue>

// 1. Avoid False Sharing: give each hot atomic its own 64-byte cache line
struct AlignedCounter {
  alignas(64) std::atomic<long long> count{0};
};

// 2. Thread-Safe Queue: Private Mutex + Atomic tryPop()
template <typename T>
class ThreadSafeQueue {
  mutable std::mutex mu_; // Private lock: outsiders can never deadlock us!
  std::queue<T> q_;
public:
  void push(T val) {
    std::scoped_lock lk(mu_); // RAII unlocks automatically even on exception
    q_.push(std::move(val));
  }
  bool tryPop(T& out) {       // Combined check + pop in ONE lock!
    std::scoped_lock lk(mu_);
    if (q_.empty()) return false;
    out = std::move(q_.front());
    q_.pop();
    return true;
  }
};`,
      java: `// 1. Immutable Snapshot (final fields = safe publication, lock-free reads!)
final class RateConfig {
  final int maxRps;
  final int burstLimit;
  RateConfig(int maxRps, int burstLimit) { this.maxRps = maxRps; this.burstLimit = burstLimit; }
}

// 2. High-Throughput Metrics: Atomic computeIfAbsent + LongAdder (no false sharing!)
final class MetricsRegistry {
  private final ConcurrentHashMap<String, LongAdder> counters = new ConcurrentHashMap<>();
  private volatile RateConfig config;

  public void increment(String metric) {
    counters.computeIfAbsent(metric, k -> new LongAdder()).increment();
  }
  public void updateConfig(int rps, int burst) {
    this.config = new RateConfig(rps, burst);
  }
}`,
      python: `import threading
from collections import deque

class ThreadSafeQueue:
    def __init__(self):
        self._lock = threading.Lock()  # Private lock
        self._q = deque()

    def push(self, item) -> None:
        with self._lock:
            self._q.append(item)

    def try_pop(self):  # Atomic check-and-pop
        with self._lock:
            return self._q.popleft() if self._q else None`,
    },
    traps: [
      "<strong>Trap 1 — C++ volatile Is NOT for Threads:</strong> C++ <code>volatile</code> is only for hardware registers—it gives NO atomicity and NO memory barrier. Always use <code>std::atomic</code>.",
      "<strong>Trap 2 — Java volatile Does Not Make count++ Safe:</strong> <code>count++</code> is 3 steps (read, add, write). Use <code>AtomicLong</code> or <code>LongAdder</code>.",
      "<strong>Trap 3 — Returning References to Locked Internals:</strong> Returning a pointer/reference to an internal vector after unlocking lets callers break your thread safety.",
    ],
    interviewScript:
      "\"I build thread-safe classes in three steps: first, prefer <strong>Immutability</strong> so readers need zero locks. Second, use <strong>atomic compound methods</strong> (like <code>tryPop</code>) and 64-byte padding (<code>alignas(64)</code> / <code>LongAdder</code>) to avoid races and false sharing. Third, when locks are needed, keep a <code>private</code> mutex with RAII and never leak references to internal data.\"",
    followUps: [
      {
        q: "Why is LongAdder (or striped counters) faster than AtomicLong under heavy writes?",
        a: "With one atomic, all CPU cores fight over the same 64-byte cache line. Striping gives each thread its own counter cell and sums them only when read.",
      },
      {
        q: "How do you write a thread-safe Singleton cleanly in C++11+?",
        a: "Use a function-local static variable: 'static MyClass instance; return instance;' — the C++11 standard guarantees it is initialized safely by exactly one thread.",
      },
    ],
  },
};

export function renderTheoryMode(container, concept, theory) {
  if (!theory) {
    container.innerHTML = `
      <div class="read-card theory-empty-card">
        <div class="theory-kicker">DEEP THEORY MODE</div>
        <h2>Deep Theory for "${concept.title}" is coming soon</h2>
        <p class="read-prose">
          Right now, full A-to-Z <strong>Deep Theory</strong> chapters are live for all <strong>12 OOPS topics</strong> so you can review the format first.
          Use the <strong>Revision</strong> tab for this chapter's 60-Second Skim Sheet, cheat-sheet table, code, and interview Q&amp;A.
        </p>
        <div class="theory-empty-actions">
          <button class="tool-btn" id="btn-jump-revision">Open Revision Sheet →</button>
          <button class="tool-btn ghost" id="btn-jump-oops-theory">Preview OOPS Deep Theory</button>
        </div>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    ${
      theory.definition
        ? `<div class="theory-def-card">
            <div class="theory-banner-top">
              <span class="theory-kicker">PROPER DEFINITION (SIMPLE WORDS)</span>
              <span class="theory-meta">${theory.readTime} · ${theory.levelNote}</span>
            </div>
            <p class="theory-def-prose">${theory.definition}</p>
          </div>`
        : ""
    }

    <div class="theory-banner">
      <div class="theory-mental-label">Simple Intuition &amp; Real-Life Analogy</div>
      <p class="theory-mental-prose">${theory.mentalModel}</p>
    </div>

    <div class="read-card">
      <h2>Step-by-Step Concepts <span class="read-tag">CORE MECHANICS</span></h2>
      <div class="theory-mechanics">
        ${theory.mechanics
          .map(
            (m) => `
          <div class="theory-mech-item">
            <h3>${m.heading}</h3>
            <p>${m.body}</p>
          </div>`
          )
          .join("")}
      </div>
    </div>

    <div class="read-card">
      <h2>${theory.codeTitle} <span class="read-tag">C++ · JAVA · PYTHON</span></h2>
      ${renderCodeBlock(theory.code, "theory-code")}
    </div>

    <div class="read-card">
      <h2>Common Mistakes &amp; Interview Traps <span class="read-tag">WATCH OUT</span></h2>
      <ul class="theory-traps">
        ${theory.traps.map((tr) => `<li>${tr}</li>`).join("")}
      </ul>
    </div>

    <div class="theory-script-card">
      <div class="theory-script-head">
        <span class="theory-kicker">HOW TO EXPLAIN IN AN INTERVIEW</span>
        <span class="theory-meta">Simple 30–45s Answer</span>
      </div>
      <blockquote class="theory-script-quote">${theory.interviewScript}</blockquote>
    </div>

    <div class="read-card">
      <h2>Follow-Up Interview Questions <span class="read-tag">Q&amp;A</span></h2>
      <div class="qa-list">
        ${theory.followUps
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

  bindCodeBlock(container, theory.code, "theory-code");
}
