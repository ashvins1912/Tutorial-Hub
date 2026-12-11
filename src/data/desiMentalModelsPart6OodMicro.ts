import type { DesiMentalModelTopic } from './desiMentalModelsTypes';

export const DESI_MODELS_PART_6_OOD_MICRO: DesiMentalModelTopic[] = [
  {
    id: 'ood-oop-solid-principles',
    domain: 'ood-microservices',
    domainLabel: 'OOP, Design Patterns & Microservices',
    title: 'OOP Pillars & SOLID Principles',
    shortTitle: 'OOP & SOLID Principles',
    analogyTagline: 'ATM Machine Front Panel & Universal Indian 3-Pin Wall Socket',
    complexityOrSlo: 'Low coupling · High cohesion · Safe change velocity',
    desiStory: [
      'An **ATM machine** teaches OOP in 10 seconds: you only press "Withdraw ₹2,000" on the clean keypad (**Abstraction**); the cash vault and PIN encryption stay locked behind steel (**Encapsulation**); and whether you insert an HDFC, SBI, or ICICI card, the same `withdraw()` button runs that bank’s custom logic (**Polymorphism**).',
      '**SOLID** is why your house uses a standard 3-pin wall socket instead of soldering your phone charger directly into the house wiring! When you buy a new mixer, laptop, or TV, you never break open the wall (**Open/Closed Principle**: open for new appliances, closed for wall demolition). Your wall socket depends on the **3-pin interface**, never on a specific brand (**Dependency Inversion Principle**).',
    ],
    mappingTable: [
      {
        indianElement: 'Dedicated Cook, Driver & Accountant (not 1 overloaded guy)',
        technicalComponent: 'S — Single Responsibility Principle',
        roleInSystem: 'A class should have only one actor/reason to change',
      },
      {
        indianElement: 'Plugging new appliances without breaking wall plaster',
        technicalComponent: 'O — Open/Closed Principle',
        roleInSystem: 'Add new payment gateways via new classes, not editing giant if-else chains',
      },
      {
        indianElement: 'Any ISI-certified 3-pin plug fits safely without sparking',
        technicalComponent: 'L — Liskov Substitution Principle',
        roleInSystem: 'Subclasses must honor parent contracts without surprise exceptions',
      },
      {
        indianElement: 'Simple fan switch vs. giant airplane cockpit panel',
        technicalComponent: 'I — Interface Segregation Principle',
        roleInSystem: 'Prefer small focused interfaces over fat "god interfaces"',
      },
      {
        indianElement: 'House wiring depends on 3-pin socket standard, not Sony TV',
        technicalComponent: 'D — Dependency Inversion Principle',
        roleInSystem: 'High-level business rules depend on abstractions injected via constructor',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Composition Over Inheritance Saves You from Fragile Trees',
        detail:
          'Deep inheritance hierarchies (`Vehicle → FourWheeler → ElectricSUV → AutonomousTaxi`) shatter when requirements cross-cut. Compose small behaviors (`Engine`, `BillingPolicy`, `NavigationModule`) as injected fields instead.',
      },
      {
        stepTitle: 'Classic Liskov Violation: Square Extending Rectangle',
        detail:
          'Mathematically a Square is a Rectangle, yet mutating `setWidth(5)` on a Square silently alters height, breaking callers that expect width and height to vary independently. Model immutable shapes or separate abstractions.',
      },
      {
        stepTitle: 'Constructor Injection Makes Unit Testing Instant',
        detail:
          'Passing `PaymentGateway` via constructor (DIP) lets you swap real Razorpay/Stripe with an in-memory fake in unit tests—zero network flakiness and 5ms test suites.',
      },
      {
        stepTitle: 'Avoid Premature Over-Abstraction (YAGNI)',
        detail:
          'Do not create `AbstractSingletonProxyFactoryBean` for a single concrete class with one requirement. Apply SOLID where axes of change actually exist (payment providers, notification channels, storage engines).',
      },
    ],
    mermaidTitle: 'Dependency Inversion: Checkout Depends on PaymentPort Interface',
    mermaidCode: `flowchart LR
  Svc[OrderCheckoutService] -->|Depends on Interface| Port[interface PaymentGateway]
  UPI[UpiGatewayAdapter] -.->|implements| Port
  Card[CardGatewayAdapter] -.->|implements| Port
  Mock[InMemoryTestGateway] -.->|implements| Port`,
    codeLanguage: 'java',
    codeFileName: 'SolidPaymentGateway.java',
    codeSnippet: `// Open/Closed + Dependency Inversion: Add RuPay/UPI/Card without editing CheckoutService!
public interface PaymentGateway {
    PaymentReceipt charge(String orderId, long amountPaise);
}

public class CheckoutService {
    private final PaymentGateway gateway; // Depends on 3-pin socket, not specific brand

    public CheckoutService(PaymentGateway gateway) {
        this.gateway = gateway;
    }

    public PaymentReceipt completeOrder(String orderId, long amountPaise) {
        if (amountPaise <= 0) throw new IllegalArgumentException("Amount must be positive");
        return gateway.charge(orderId, amountPaise);
    }
}`,
    productionReality: {
      tatkalSpikeFailure:
        'A 2,500-line `OrderManager` god-class mixing PDF invoice formatting, Razorpay HTTP retries, and SQL queries causes an innocent invoice tweak to accidentally break UPI payment retries in production.',
      seniorEngineerFix:
        'Split responsibilities along business boundaries (Order, Billing, Notification), inject ports via constructor DI, and enforce boundaries with ArchUnit or module visibility.',
      beginnerJugaadMistake:
        'Writing a 15-branch `if (type.equals("UPI")) ... else if (type.equals("CARD")) ...` copy-pasted across 6 files instead of polymorphic strategy beans.',
    },
  },
  {
    id: 'ood-creational-structural-patterns',
    domain: 'ood-microservices',
    domainLabel: 'OOP, Design Patterns & Microservices',
    title: 'Creational & Structural Patterns (Factory, Builder, Adapter, Decorator)',
    shortTitle: 'Factory, Builder, Adapter & Decorator',
    analogyTagline: 'Custom Masala Dosa Order, Travel Plug Adapter & Add-On Filter Coffee Toppings',
    complexityOrSlo: 'Clean object creation · Runtime wrapping without subclass explosion',
    desiStory: [
      'Ever tried ordering a custom dosa at a Bengaluru Darshini? Instead of memorizing a 7-parameter constructor `new Dosa(true, false, true, 2, null, true, false)`, you use a **Builder**: `Dosa.builder().extraGhee().lessSpicy().withPodi().build()`. Readable, immutable, and impossible to mix up arguments!',
      'When you fly from Delhi to London, your Indian 3-pin laptop plug does not fit the UK wall socket—you do not buy a new laptop; you plug in a ₹300 **Adapter** that translates one interface into another. And a **Decorator** is like layering toppings or wrappers around a service: wrap your core `PaymentService` with `LoggingDecorator(RetryDecorator(MetricsDecorator(core)))` without modifying a single line of the core payment logic.',
    ],
    mappingTable: [
      {
        indianElement: 'Hotel kitchen counter producing South/North/Chinese thali by name',
        technicalComponent: 'Factory Method / Abstract Factory',
        roleInSystem: 'Centralizes object creation so callers never hardcode `new ConcreteImpl()`',
      },
      {
        indianElement: 'Step-by-step custom dosa order slip',
        technicalComponent: 'Builder Pattern',
        roleInSystem: 'Constructs complex immutable objects with optional fields safely',
      },
      {
        indianElement: 'India-to-UK travel plug converter',
        technicalComponent: 'Adapter Pattern',
        roleInSystem: 'Wraps incompatible 3rd-party SDKs (Razorpay/Stripe) behind your clean domain interface',
      },
      {
        indianElement: 'Layering gift wrap + bubble wrap + fragile sticker on a parcel',
        technicalComponent: 'Decorator / Proxy Pattern',
        roleInSystem: 'Adds caching, logging, auth, or retries dynamically around an object',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Decorator Prevents Exponential Subclass Explosion',
        detail:
          'If you need Cached + Encrypted + Compressed + Logged streams, inheritance requires 2⁴ = 16 subclasses (`CachedEncryptedStream`, etc.). Decorators let you compose 4 tiny wrappers in any order—just like Java `BufferedInputStream(GZIPInputStream(FileInputStream))` or Spring AI `Advisors`.',
      },
      {
        stepTitle: 'Adapter Isolates Vendor Lock-In (Anti-Corruption Layer)',
        detail:
          'Never leak third-party JSON payloads (`razorpay_v1_order_id`) deep into your domain layer. Translate them at the edge inside an Adapter so switching vendors touches only 1 file.',
      },
      {
        stepTitle: 'Thread-Safe Singleton via DI Container, Not Global Statics',
        detail:
          'Hand-rolled `Singleton.getInstance()` hides dependencies and breaks parallel tests. Let Spring/NestJS manage singleton bean lifecycles cleanly via Dependency Injection.',
      },
      {
        stepTitle: 'Facade Simplifies Chaotic Subsystems',
        detail:
          'Like a wedding planner hiding 15 vendors behind one phone number, a Facade exposes one crisp method (`placeOrder()`) that coordinates Inventory, Pricing, Payment, and Shipping internally.',
      },
    ],
    mermaidTitle: 'Decorator Onion Wrapping Around Core Service + Adapter Edge',
    mermaidCode: `flowchart LR
  Caller[API Controller] --> D1[Metrics Decorator]
  D1 --> D2[Retry Decorator]
  D2 --> Core[Core Payment Service]
  Core --> Port[PaymentPort Interface]
  Port --> Adp[Razorpay SDK Adapter]
  Adp --> Ext[External Razorpay API]`,
    codeLanguage: 'typescript',
    codeFileName: 'decoratorAndAdapter.ts',
    codeSnippet: `// Decorator Pattern: Layer Timing + Caching cleanly around any repository
export interface PriceLookup {
  getPriceInr(sku: string): Promise<number>;
}

export class CachedPriceDecorator implements PriceLookup {
  private cache = new Map<string, number>();
  constructor(private inner: PriceLookup) {}

  async getPriceInr(sku: string): Promise<number> {
    if (this.cache.has(sku)) return this.cache.get(sku)!; // Fast wrap!
    const price = await this.inner.getPriceInr(sku);
    this.cache.set(sku, price);
    return price;
  }
}

export class TimedPriceDecorator implements PriceLookup {
  constructor(private inner: PriceLookup) {}
  async getPriceInr(sku: string): Promise<number> {
    const start = performance.now();
    const res = await this.inner.getPriceInr(sku);
    console.info(\`[price] sku=\${sku} ms=\${(performance.now() - start).toFixed(1)}\`);
    return res;
  }
}`,
    productionReality: {
      tatkalSpikeFailure:
        'Third-party SMS/OTP vendor changes their JSON response field names during an upgrade; because their SDK objects were imported in 47 files without an Adapter, OTP login breaks across the whole app.',
      seniorEngineerFix:
        'Wrap every external vendor behind an Adapter implementing your own domain interface, and stack cross-cutting concerns (timeouts, retries, metrics) via Decorators or Interceptors.',
      beginnerJugaadMistake:
        'Passing 9 boolean flags into a single constructor (`new HttpClient(true, false, true, 3000, ...)`), causing silent bugs when two booleans get swapped.',
    },
  },
  {
    id: 'ood-behavioral-circuit-breaker',
    domain: 'ood-microservices',
    domainLabel: 'OOP, Design Patterns & Microservices',
    title: 'Behavioral Patterns: Observer, Strategy & Circuit Breaker',
    shortTitle: 'Observer, Strategy & Circuit Breaker',
    analogyTagline: 'Society WhatsApp Broadcast, UPI Route Switcher & Home MCB Fuse Trip',
    complexityOrSlo: 'Closed → Open → Half-Open · Fails fast in <1ms vs. 30s hang',
    desiStory: [
      'An **Observer (Pub/Sub)** is your housing society’s WhatsApp announcement group: when water supply stops, the Secretary posts ONCE instead of dialing 400 flats individually; every subscribed resident reacts independently. **Strategy** is choosing your commute mode (Metro vs. Auto vs. Cab) at runtime using the exact same `commute(home, office)` contract.',
      'A **Circuit Breaker (Resilience4j)** is the **MCB fuse box** inside every Indian home. If your geyser short-circuits, the MCB trips **OPEN** immediately to save the entire house wiring from burning down. After a cool-off period (**Half-Open**), you flip the switch once to test if the fault is fixed: if power holds, it goes back to **Closed**; if it sparks again, it trips Open immediately!',
    ],
    mappingTable: [
      {
        indianElement: 'Society Secretary posting once to 400 residents',
        technicalComponent: 'Observer / EventEmitter / Pub-Sub',
        roleInSystem: 'Decouples event producer from multiple independent downstream listeners',
      },
      {
        indianElement: 'Swapping Metro / Auto / Cab at runtime',
        technicalComponent: 'Strategy Pattern',
        roleInSystem: 'Swaps pricing, routing, or retry algorithms dynamically without `if/else`',
      },
      {
        indianElement: 'Home MCB fuse tripping during geyser short-circuit',
        technicalComponent: 'Circuit Breaker (Closed → Open → Half-Open)',
        roleInSystem: 'Stops cascading thread-pool exhaustion when a downstream API hangs',
      },
      {
        indianElement: 'Watertight ship compartments so 1 leak doesn’t sink all',
        technicalComponent: 'Bulkhead Pattern',
        roleInSystem: 'Isolates thread/connection pools per downstream dependency',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Why Retries Without Circuit Breakers Cause Retry Storms',
        detail:
          'When a struggling downstream bank API slows to 10s, naive clients retry 3× each—quadrupling load and killing it completely! Combine Exponential Backoff + Full Jitter + Circuit Breaker so failed dependencies get breathing room to recover.',
      },
      {
        stepTitle: 'The 3 Circuit Breaker States',
        detail:
          'CLOSED (normal traffic flowing, tracking sliding-window failure rate); OPEN (failure threshold breached—immediately return fallback in <1ms without calling network); HALF-OPEN (after wait duration, send 3–5 probe requests to test recovery).',
      },
      {
        stepTitle: 'Bulkheads Isolate Slow Dependencies',
        detail:
          'If your Recommendation engine hangs and shares the same Tomcat/HTTP pool as Checkout, Checkout dies too! Give Recommendations a bounded 10-call Bulkhead so Checkout stays 100% healthy.',
      },
      {
        stepTitle: 'Graceful Fallbacks Keep Checkout Alive',
        detail:
          'When the Circuit Breaker trips on Reviews or Recommendations, return cached popular items or an empty widget instead of crashing the entire product page with HTTP 500.',
      },
    ],
    mermaidTitle: 'MCB Circuit Breaker State Machine (Resilience4j)',
    mermaidCode: `stateDiagram-v2
  [*] --> CLOSED
  CLOSED --> OPEN: Failure Rate > 50% (MCB Trips!)
  OPEN --> HALF_OPEN: Wait Duration Elapsed (30s)
  HALF_OPEN --> CLOSED: Probe Calls Succeed
  HALF_OPEN --> OPEN: Probe Fails (Trip Again)`,
    codeLanguage: 'java',
    codeFileName: 'Resilience4jCircuitBreakerConfig.java',
    codeSnippet: `// Spring Boot + Resilience4j Circuit Breaker (MCB Fuse for flaky Bank API)
@Service
public class BankVerificationClient {
    private final RestClient restClient;

    @CircuitBreaker(name = "bankKycApi", fallbackMethod = "queueForAsyncCheck")
    @Retry(name = "bankKycApi") // Always combine with jitter + idempotent calls only!
    public KycStatus verifyPan(String pan) {
        return restClient.get()
                .uri("/v1/kyc/{pan}", pan)
                .retrieve()
                .body(KycStatus.class);
    }

    // Fast <1ms fallback when MCB is OPEN—keeps main app threads free!
    private KycStatus queueForAsyncCheck(String pan, Throwable ex) {
        return KycStatus.pendingManualOrAsyncRetry("Bank KYC temporarily degraded");
    }
}`,
    productionReality: {
      tatkalSpikeFailure:
        'A third-party courier tracking API hangs for 60 seconds per request with no timeout configured; within 15 seconds all 200 checkout threads block waiting on courier tracking and the entire e-commerce site goes dark.',
      seniorEngineerFix:
        'Set strict connect/read timeouts (e.g., 1s/3s) on EVERY outbound HTTP client, wrap external calls in Resilience4j Circuit Breakers + Bulkheads, and add jitter to retries.',
      beginnerJugaadMistake:
        'Putting a `while (retries < 5)` retry loop with zero sleep/jitter around a non-idempotent POST payment call—causing retry storms AND charging customers multiple times.',
    },
  },
  {
    id: 'ood-microservices-gateway-mesh',
    domain: 'ood-microservices',
    domainLabel: 'OOP, Design Patterns & Microservices',
    title: 'Microservices vs. Modular Monolith, API Gateway & Service Mesh',
    shortTitle: 'Microservices, Gateway & Mesh',
    analogyTagline: 'Single Master Kitchen vs. Mall Food Court + Reception & Security Intercom',
    complexityOrSlo: 'Start Modular Monolith · Split by team & scaling bottleneck',
    desiStory: [
      'A **Modular Monolith** is a well-organized restaurant with clean internal sections (Tandoor, South Indian, Sweets) inside one building—passing a plate between sections takes nanoseconds (in-process function call) and one cashier handles the bill (single ACID DB). **Microservices** turn that into a giant Mall Food Court where Pizza, Dosa, and Chai are separate shops with their own kitchens, own billing, and independent scaling—so if 500 people want Chai, you hire 5 more Chai staff without touching the Pizza shop!',
      'The **API Gateway** is the Mall Main Entrance checking tickets and routing visitors to the right floor. A **Service Mesh (Istio/Envoy Sidecars)** puts a standardized security guard beside every single shop door so every shop-to-shop delivery is automatically encrypted (**mTLS**), timed, and traced—without every chef having to learn cryptography.',
    ],
    mappingTable: [
      {
        indianElement: 'One kitchen with clean separate counters',
        technicalComponent: 'Modular Monolith',
        roleInSystem: 'Fastest velocity & simplest debugging for teams < 25 engineers',
      },
      {
        indianElement: 'Independent mall food-court outlets',
        technicalComponent: 'Microservices (Database-per-Service)',
        roleInSystem: 'Independent deployments, fault isolation, and per-service auto-scaling',
      },
      {
        indianElement: 'Mall entrance reception & directory board',
        technicalComponent: 'API Gateway (Kong / AWS API GW / Envoy)',
        roleInSystem: 'AuthN/AuthZ, rate limiting, TLS termination, and request routing',
      },
      {
        indianElement: 'Uniformed security guard next to every outlet door',
        technicalComponent: 'Service Mesh Sidecar Proxy (Istio / Linkerd)',
        roleInSystem: 'Zero-trust mTLS, retries, canary splitting, and OpenTelemetry traces transparently',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Database-per-Service Is Non-Negotiable',
        detail:
          'If 8 microservices read and write the exact same PostgreSQL tables directly, you built a "Distributed Monolith"—all the network pain of microservices with none of the independent deployability. Communicate strictly via versioned APIs or events.',
      },
      {
        stepTitle: 'Strangler Fig Pattern for Safe Migration',
        detail:
          'Never do a "Big Bang" rewrite of a working monolith. Place an API Gateway in front and peel off ONE high-pain module at a time (e.g., Search or Notifications) while legacy routes continue untouched.',
      },
      {
        stepTitle: 'BFF (Backend-for-Frontend) Prevents Chatty Mobile Networks',
        detail:
          'An Indian 4G/5G mobile app should not make 14 separate REST calls to render one Swiggy screen. A BFF aggregates downstream microservice calls server-side over low-latency LAN and returns one compact payload.',
      },
      {
        stepTitle: 'Service Mesh Data Plane vs. Control Plane',
        detail:
          'Envoy sidecars (or eBPF ambient mesh) handle live packets (Data Plane), while Istiod pushes rotated SPIFFE mTLS certificates and routing rules dynamically (Control Plane).',
      },
    ],
    mermaidTitle: 'API Gateway → BFF → Microservices with Sidecar mTLS Mesh',
    mermaidCode: `flowchart LR
  App[Mobile App] --> GW[API Gateway: Auth + Rate Limit]
  GW --> BFF[Mobile BFF]
  subgraph Mesh[Zero-Trust mTLS Service Mesh]
    BFF -->|mTLS| Ord[Order Service + Own DB]
    BFF -->|mTLS| Inv[Inventory Service + Own DB]
    Ord -.->|Async Event| Kafka[(Kafka)]
    Kafka -.-> Notif[Notification Service]
  end`,
    codeLanguage: 'yaml',
    codeFileName: 'istio-mtls-canary.yaml',
    codeSnippet: `# Istio Service Mesh: Enforce STRICT mTLS + 90/10 Canary Split transparently
apiVersion: security.istio.io/v1beta1
kind: PeerAuthentication
metadata:
  name: default-strict-mtls
  namespace: payments
spec:
  mtls:
    mode: STRICT # Every shop-to-shop call inside namespace requires verified mTLS cert
---
apiVersion: networking.istio.io/v1beta1
kind: VirtualService
metadata:
  name: checkout-routing
  namespace: payments
spec:
  hosts: [checkout-svc]
  http:
    - route:
        - destination: { host: checkout-svc, subset: v1 }
          weight: 90
        - destination: { host: checkout-svc, subset: v2 }
          weight: 10`,
    productionReality: {
      tatkalSpikeFailure:
        'A 5-person startup splits their MVP into 18 microservices with synchronous REST chains (`A → B → C → D → E`); p99 latency jumps from 40ms to 1,200ms and a single 1% failure rate per hop drops overall reliability to 95%.',
      seniorEngineerFix:
        'Start as a clean Modular Monolith with strict package boundaries; extract a microservice ONLY when a domain hits distinct team ownership, scaling physics (e.g., GPU AI vs. CRUD), or compliance boundaries.',
      beginnerJugaadMistake:
        'Sharing one common database schema across microservices or chaining 6 synchronous HTTP calls instead of asynchronous Kafka events.',
    },
  },
  {
    id: 'ood-saga-outbox-distributed-tx',
    domain: 'ood-microservices',
    domainLabel: 'OOP, Design Patterns & Microservices',
    title: 'Distributed Transactions: 2PC vs. Saga & Transactional Outbox',
    shortTitle: 'Saga & Outbox Pattern',
    analogyTagline: 'Goa Trip Booking Cancellation Chain & Post-Box Inside the Bank Branch',
    complexityOrSlo: 'Zero cross-service DB locks · Guaranteed at-least-once delivery',
    desiStory: [
      'When you book a Goa holiday across 3 separate companies—Flight (IndiGo), Hotel (Taj), and Cab (Uber)—there is no single database locking all 3 companies together (**2-Phase Commit / 2PC** would hold locks across airlines while waiting on cabs and collapse at scale!). Instead, you run a **Saga**: Book Flight → Book Hotel → Book Cab. If the Cab fails, you run **Compensating Transactions** in reverse: Cancel Hotel → Refund Flight.',
      'Now spot the classic **Dual-Write Bug**: if your Order Service saves the order in PostgreSQL and then tries to publish `OrderCreated` to Kafka, what if the pod crashes in the 2 milliseconds *between* DB commit and Kafka publish? Money is deducted, but Shipping never gets notified! The **Transactional Outbox Pattern** fixes this by writing the Kafka message into an `outbox_events` table inside the *exact same PostgreSQL transaction*, and a background relay (Debezium CDC) reliably ships it to Kafka.',
    ],
    mappingTable: [
      {
        indianElement: 'Booking Flight → Hotel → Cab sequentially',
        technicalComponent: 'Saga Forward Local Transactions',
        roleInSystem: 'Each microservice commits locally without holding distributed locks',
      },
      {
        indianElement: 'Canceling Hotel & Refunding Flight if Cab fails',
        technicalComponent: 'Compensating Transactions',
        roleInSystem: 'Semantically undoes earlier steps to restore business consistency',
      },
      {
        indianElement: 'Dropping dispatch slip inside the bank’s own sealed tray',
        technicalComponent: 'Transactional Outbox Table',
        roleInSystem: 'Atomically binds DB state change + outgoing event in 1 ACID commit',
      },
      {
        indianElement: 'Dedicated postman reading the sealed tray continuously',
        technicalComponent: 'Debezium CDC (WAL Log Tailing)',
        roleInSystem: 'Publishes outbox rows to Kafka with guaranteed at-least-once delivery',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Choreography vs. Orchestration Sagas',
        detail:
          'Choreography lets services react to each other’s Kafka events (simple for 2–3 steps, spaghetti for 8+ steps). Orchestration uses a dedicated Saga Coordinator (Temporal.io / Camunda) that explicitly tracks state, retries, and compensations.',
      },
      {
        stepTitle: 'Idempotent Consumers Handle Duplicate Outbox Deliveries',
        detail:
          'Outbox + Debezium guarantees *at-least-once* delivery—never *exactly-once* over an unreliable network. Every downstream consumer stores `processed_event_id` in a unique table to ignore duplicates safely.',
      },
      {
        stepTitle: 'Pivot Transaction Divides Retryable vs. Compensatable Steps',
        detail:
          'Before the Pivot (e.g., Payment Captured), failures trigger backward compensations. After the Pivot succeeds, downstream steps (Send Receipt, Dispatch Courier) must be retried forward until completion.',
      },
      {
        stepTitle: 'Why 2PC (XA) Fails in Modern Cloud Microservices',
        detail:
          '2PC holds database locks across network round-trips; if the coordinator crashes mid-prepare, every participant remains stuck holding locks indefinitely, killing availability.',
      },
    ],
    mermaidTitle: 'Transactional Outbox + Saga Compensation Flow',
    mermaidCode: `flowchart LR
  subgraph AtomicDB[Single PostgreSQL ACID Commit]
    O[INSERT orders]
    OB[INSERT outbox_events]
  end
  OB -->|Debezium WAL CDC| K[(Kafka)]
  K --> Pay[Payment Service]
  Pay -->|Success| Ship[Shipping Service]
  Pay -->|Failed!| Comp[Compensating Event: Cancel Order & Release Seat]`,
    codeLanguage: 'sql',
    codeFileName: 'transactional_outbox.sql',
    codeSnippet: `-- Atomic Order Creation + Outbox Event in ONE PostgreSQL Transaction (Zero Dual-Write Bug!)
BEGIN;

INSERT INTO orders (id, user_id, total_paise, status)
VALUES ('ord_7741', 1029, 149900, 'PENDING_PAYMENT');

INSERT INTO outbox_events (id, aggregate_type, aggregate_id, event_type, payload)
VALUES (
  gen_random_uuid(),
  'Order',
  'ord_7741',
  'OrderCreated.v1',
  '{"orderId":"ord_7741","userId":1029,"totalPaise":149900}'::jsonb
);

COMMIT;
-- Debezium tails Postgres WAL -> publishes outbox_events row to Kafka -> marks relayed!`,
    productionReality: {
      tatkalSpikeFailure:
        'A pod OOM-kills right after committing a Razorpay payment to Postgres but before calling `kafka.send()`, leaving 1,400 paid customers with "Order Pending Forever" during a flash sale.',
      seniorEngineerFix:
        'Use the Transactional Outbox + Debezium CDC for all state-to-event publishing, orchestrate complex multi-step checkouts with Temporal/Saga state machines, and enforce consumer idempotency.',
      beginnerJugaadMistake:
        'Calling `db.save(order); kafka.publish(order);` sequentially without an outbox—creating ghost orders and silent financial discrepancies whenever Kafka blips.',
    },
  },
  {
    id: 'ood-polyglot-runtimes-jvm-node-go-python',
    domain: 'ood-microservices',
    domainLabel: 'OOP, Design Patterns & Microservices',
    title: 'Polyglot Runtimes: JVM Virtual Threads, Node Event Loop, Python GIL & Go Goroutines',
    shortTitle: 'JVM, Node, Python GIL & Go',
    analogyTagline: 'Multi-Counter Bank vs. One Ultra-Fast Chai-Wala vs. Single-Spoon Kitchen',
    complexityOrSlo: 'Match runtime concurrency model to CPU-bound vs. I/O-bound workload',
    desiStory: [
      'Why do top companies run Java, Node.js, Go, and Python together? Picture 4 different Indian kitchens! **Node.js (Single-Threaded Event Loop)** is one super-fast chai-wala: he puts 50 kettles on the stove (async I/O) and immediately takes the next customer’s order while water boils—blazing fast for I/O, but if someone asks him to peel 10 kg of garlic by hand (CPU-heavy loop), the entire line freezes!',
      '**Python’s GIL (Global Interpreter Lock)** is a kitchen with 4 chefs but only ONE cooking spoon for pure Python bytecode—great when chefs hand heavy math to C/CUDA GPU helpers (PyTorch/NumPy release the GIL!), bad for pure-Python CPU threads (use multiprocessing or Python 3.13+ free-threaded builds). **Go Goroutines & Java 21+ Virtual Threads** are lightweight 2 KB helpers multiplexed onto OS cores by a smart M:N scheduler—handling 100,000+ concurrent network calls effortlessly with simple synchronous code!',
    ],
    mappingTable: [
      {
        indianElement: 'One fast chai-wala juggling 50 boiling kettles',
        technicalComponent: 'Node.js Single-Threaded Event Loop (libuv)',
        roleInSystem: 'Non-blocking I/O via callbacks/async-await; never block with sync CPU loops',
      },
      {
        indianElement: '4 chefs sharing 1 wooden spoon (except GPU/C extensions)',
        technicalComponent: 'CPython GIL (Global Interpreter Lock)',
        roleInSystem: 'Serializes Python bytecode; release via NumPy/C/PyTorch or multiple processes',
      },
      {
        indianElement: '100,000 nimble 2KB waiters sharing 8 OS kitchen doors',
        technicalComponent: 'Go Goroutines (GMP) & Java 21+ Virtual Threads',
        roleInSystem: 'M:N user-space scheduling gives massive I/O concurrency with clean sync code',
      },
      {
        indianElement: 'Zero-waste assembly machine with strict compile-time safety',
        technicalComponent: 'Rust Ownership / Borrow Checker (Tokio)',
        roleInSystem: 'No Garbage Collector pauses + memory safety for proxies, DBs, and engines',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Node.js Event Loop Starvation Trap',
        detail:
          'Running `JSON.parse()` on a 50MB payload, bcrypt hashing synchronously, or a catastrophic regex blocks the single JS thread—freezing health checks and all 5,000 other connected users. Offload CPU tasks to `worker_threads`.',
      },
      {
        stepTitle: 'Java 21+ Virtual Threads Carrier Pinning (Fixed in Java 24!)',
        detail:
          'In Java 21, blocking I/O inside a `synchronized` block pinned the underlying OS carrier thread; use `ReentrantLock` on Java 21, or upgrade to Java 24+ (JEP 491) where synchronized unmounts virtual threads cleanly.',
      },
      {
        stepTitle: 'Go Channels & Context Cancellation',
        detail:
          'Always pass `context.Context` with timeouts into every goroutine and ensure channels have clear owners—forgetting to cancel or close leaks goroutines silently until RAM runs out.',
      },
      {
        stepTitle: 'Choosing the Right Tool for the Layer',
        detail:
          'AI/ML orchestration & notebooks → Python (FastAPI + C++/CUDA kernels); Enterprise FinTech/APIs → Java 21+/Spring Boot 4 or Go; High-concurrency BFF/UI → TypeScript/Node; Edge proxies/Storage engines → Rust/Go.',
      },
    ],
    mermaidTitle: 'M:N Scheduling (Go Goroutines / Java Virtual Threads) vs. Node Event Loop',
    mermaidCode: `flowchart LR
  subgraph MN[Go / Java 21+ M:N Scheduler]
    V1[100k Virtual Threads / Goroutines] --> Sched[Runtime Scheduler]
    Sched --> C1[OS Core 1]
    Sched --> C2[OS Core 2]
  end
  subgraph Node[Node.js Event Loop]
    Q[Callback / Promise Queue] --> EL[1 Main JS Thread]
    EL -->|Async I/O| LibUV[OS epoll / Thread Pool]
  end`,
    codeLanguage: 'go',
    codeFileName: 'goroutine_fanout_timeout.go',
    codeSnippet: `// Go M:N Goroutine Fan-Out with strict Context Timeout (Zero Goroutine Leaks!)
package pricing

import (
	"context"
	"time"
)

func FetchFastestQuote(ctx context.Context, fetchers []func(context.Context) int) (int, error) {
	ctx, cancel := context.WithTimeout(ctx, 250*time.Millisecond)
	defer cancel() // Automatically cancels slower couriers once winner replies

	ch := make(chan int, len(fetchers)) // Buffered so losers never leak on send!
	for _, fn := range fetchers {
		go func(f func(context.Context) int) {
			ch <- f(ctx)
		}(fn)
	}

	select {
	case price := <-ch:
		return price, nil
	case <-ctx.Done():
		return 0, ctx.Err()
	}
}`,
    productionReality: {
      tatkalSpikeFailure:
        'A Node.js API server runs synchronous PDF generation on the main event loop during end-of-month billing, blocking all `/health` probes and causing Kubernetes to reboot every pod.',
      seniorEngineerFix:
        'Keep Node.js strictly for I/O orchestration (offload CPU work to worker threads/queues), use Java 21+ Virtual Threads or Go for high-throughput backends, and use `gunicorn -k uvicorn.workers.UvicornWorker` with multi-process workers for Python.',
      beginnerJugaadMistake:
        'Spawning 100 Python `threading.Thread` workers to speed up pure-Python image/math loops—making it *slower* due to GIL contention instead of using `ProcessPoolExecutor` or NumPy.',
    },
  },
  {
    id: 'ood-ddd-hexagonal-clean',
    domain: 'ood-microservices',
    domainLabel: 'OOP, Design Patterns & Microservices',
    title: 'Domain-Driven Design (DDD), Bounded Contexts & Hexagonal Architecture',
    shortTitle: 'DDD & Hexagonal Architecture',
    analogyTagline: 'How "Customer" Means Different Things at Sales, Billing & Delivery Desks',
    complexityOrSlo: 'Zero framework leakage · Long-term codebase maintainability',
    desiStory: [
      'In a big Indian e-commerce company like Flipkart, the word **"Order"** means totally different things to different teams: to the **Cart Team**, it’s coupons and discounts; to **Payments**, it’s paise and UPI reference IDs; to the **Warehouse**, it’s box weight and PIN-code barcode. Trying to cram all 150 fields into ONE giant `Order` class creates chaos. **DDD Bounded Contexts** give each team its own clean, focused model with its own Ubiquitous Language.',
      '**Hexagonal (Ports & Adapters) Architecture** puts your precious business rules inside an inner temple sanctum (Domain Core). Whether requests arrive via REST, gRPC, Kafka, or CLI—and whether data lives in PostgreSQL, MongoDB, or an in-memory test map—all external tech stays outside on the walls as pluggable **Adapters**.',
    ],
    mappingTable: [
      {
        indianElement: 'Sales vs. Warehouse having their own focused "Order" slip',
        technicalComponent: 'Bounded Context',
        roleInSystem: 'Clear linguistic & model boundary preventing tangled god-models',
      },
      {
        indianElement: 'Immutable ₹500 note (any two ₹500 notes are equal)',
        technicalComponent: 'Value Object (Money, PinCode, Email)',
        roleInSystem: 'Defined by attributes, validated on construction, zero identity mutation',
      },
      {
        indianElement: 'Order Head enforcing "total cannot exceed credit limit"',
        technicalComponent: 'Aggregate Root',
        roleInSystem: 'Single consistency boundary guarding invariants across child entities',
      },
      {
        indianElement: 'Inner temple sanctum vs. outer entrance doors',
        technicalComponent: 'Hexagonal Core + Inbound/Outbound Ports',
        roleInSystem: 'Keeps core business logic 100% pure—no `@Entity` or HTTP annotations inside',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Rich Domain Models Beat Anemic Getter/Setter Bags',
        detail:
          'Don’t let random services do `order.setStatus("SHIPPED")` bypassing rules. Put `order.ship(trackingId)` on the Aggregate Root so it enforces invariants (`must be PAID before SHIPPED`) in one guaranteed place.',
      },
      {
        stepTitle: 'Value Objects Eliminate Primitive Obsession Bugs',
        detail:
          'Passing raw `double` for money causes floating-point ₹0.01 rounding errors (`0.1 + 0.2 = 0.30000000000000004`) and currency mix-ups. Create an immutable `Money(long paise, Currency)` Value Object.',
      },
      {
        stepTitle: 'One Transaction = One Aggregate Root',
        detail:
          'Modify only ONE Aggregate per database transaction; update other Aggregates asynchronously via Domain Events (`OrderPaidEvent`). This keeps locks small and prepares cleanly for future service splits.',
      },
      {
        stepTitle: 'Pragmatic Hexagonal (Don’t Over-Boilerplate Simple CRUD)',
        detail:
          'Use full DDD + Hexagonal for complex core business domains (Pricing, Lending, Settlement, Booking). Simple Admin/Settings screens can stay straightforward 3-layer CRUD.',
      },
    ],
    mermaidTitle: 'Hexagonal Architecture (Ports & Adapters) Around Domain Core',
    mermaidCode: `flowchart LR
  REST[REST Controller Adapter] --> InPort[Inbound Port: PlaceOrderUseCase]
  KafkaIn[Kafka Consumer Adapter] --> InPort
  subgraph Core[Pure Domain Core - Zero Framework Imports]
    InPort --> Agg[Order Aggregate + Money Value Object]
    Agg --> OutPort[Outbound Port: OrderRepository]
  end
  OutPort --> PG[PostgreSQL JPA Adapter]
  OutPort --> Mem[In-Memory Unit Test Adapter]`,
    codeLanguage: 'java',
    codeFileName: 'MoneyValueObjectAndAggregate.java',
    codeSnippet: `// DDD Value Object (Java 21 Record): Impossible to create invalid or float-corrupted Money!
public record Money(long paise, String currency) {
    public Money {
        if (paise < 0) throw new IllegalArgumentException("Money cannot be negative");
        if (currency == null || currency.length() != 3) throw new IllegalArgumentException("ISO-4217 currency required");
    }

    public Money add(Money other) {
        if (!this.currency.equals(other.currency)) {
            throw new IllegalStateException("Currency mismatch: " + currency + " vs " + other.currency);
        }
        return new Money(Math.addExact(this.paise, other.paise), this.currency);
    }
}`,
    productionReality: {
      tatkalSpikeFailure:
        'Using `double` for prices across an international marketplace causes USD and INR values to be accidentally added together and introduces rounding drift that fails RBI/GST financial audits.',
      seniorEngineerFix:
        'Model money as integer minor units (`paise`/`cents`) inside an immutable `Money` Value Object, enforce state transitions on Aggregate Roots, and separate Bounded Contexts cleanly.',
      beginnerJugaadMistake:
        'Putting `@Entity`, `@JsonProperty`, and `@Valid` all on one single class shared across DB, API, and Kafka—so renaming one database column accidentally breaks mobile apps worldwide.',
    },
  },
];
