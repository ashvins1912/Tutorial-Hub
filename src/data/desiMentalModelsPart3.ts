import type { DesiMentalModelTopic } from './desiMentalModelsTypes';

export const DESI_MODELS_PART_3: DesiMentalModelTopic[] = [
  /* =========================================================================
   * DOMAIN 5: FULL-STACK ARCHITECTURE & COMPUTER NETWORKING
   * ========================================================================= */
  {
    id: 'fs-internet-dns-quic',
    domain: 'fullstack-network',
    domainLabel: 'Full-Stack & Networking',
    title: 'How the Internet, DNS & HTTP/3 QUIC Work End-to-End',
    shortTitle: 'Internet, DNS & QUIC',
    analogyTagline: 'India Post PIN-Code Sorting + Multi-Lane Express Highway With Zero Toll Stops',
    complexityOrSlo: 'DNS Cached: <5ms · HTTP/3 QUIC 0-RTT Mobile Gain: 30%–50%',
    desiStory: [
      'When you type `zomato.com`, your phone first checks the global phonebook (**DNS**) to turn that name into an IP like `104.18.22.4`. Next, your request splits into 1,500-byte postcards (**Packets**). Just like India Post sorts letters by PIN code—State, then City, then Post Office—routers use **BGP** and Longest Prefix Match to hop packets across fiber cables in milliseconds.',
      'Why is **HTTP/3 (QUIC)** so much faster on Indian 4G/5G trains than older TCP? On a single-lane road (TCP HTTP/2), one stalled auto-rickshaw (one lost packet) freezes every car behind it (**Head-of-Line Blocking**). HTTP/3 over UDP builds independent express lanes. If Lane 2 drops a packet, Lanes 1, 3, and 4 keep cruising—and your session stays alive as you switch from home Wi-Fi to Jio or Airtel 5G.',
    ],
    mappingTable: [
      {
        indianElement: 'Phonebook converting "Zomato" -> numeric street address',
        technicalComponent: 'DNS Recursive Resolver (Browser -> OS -> 1.1.1.1 -> Auth NS)',
        roleInSystem: 'Maps domain names to IPv4/IPv6 Anycast edge addresses',
      },
      {
        indianElement: 'India Post sorting by PIN code hierarchy',
        technicalComponent: 'BGP Autonomous Systems & Longest Prefix Match Routing',
        roleInSystem: 'Steers packets across ~75,000 global networks without central control',
      },
      {
        indianElement: 'One stalled auto blocking the whole single-lane street',
        technicalComponent: 'TCP Head-of-Line (HoL) Blocking in HTTP/2',
        roleInSystem: 'Stalls all multiplexed streams on 1 dropped mobile packet',
      },
      {
        indianElement: 'Independent FASTag multi-lane expressway',
        technicalComponent: 'HTTP/3 over QUIC (UDP/443 + TLS 1.3 + Connection ID)',
        roleInSystem: 'Eliminates stream HoL blocking and survives Wi-Fi <-> 5G switches',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'TLS 1.3 + QUIC Cuts Handshake RTTs in Half',
        detail:
          'Legacy TCP (1 RTT) + TLS 1.2 (2 RTT) needed 3 round-trips before sending 1 byte of HTTP. QUIC folds transport + TLS 1.3 encryption into 1 RTT (and 0-RTT on repeat visits).',
      },
      {
        stepTitle: 'BBRv3 Congestion Control Beats Loss-Based CUBIC',
        detail:
          'BBR measures actual link bandwidth and minimum RTT rather than waiting for router bufferbloat packet drops—boosting cross-ocean throughput 2×–5× on mobile networks.',
      },
      {
        stepTitle: 'QUIC Connection Migration Across Wi-Fi and 5G',
        detail:
          'TCP identifies a session by `(srcIP, srcPort, dstIP, dstPort)`, so stepping out of home Wi-Fi onto 5G breaks every open socket. QUIC uses a 64-bit `Connection ID` so video calls and checkouts migrate seamlessly.',
      },
      {
        stepTitle: 'DNS Caching Hierarchy & Anycast Edge Selection',
        detail:
          'Lookups check Browser cache → OS stub resolver → ISP/1.1.1.1 recursive resolver → Root/TLD/Authoritative NS. Anycast advertises one IP from 300+ cities so BGP routes Chennai users straight to the Chennai edge.',
      },
    ],
    mermaidTitle: 'India Post PIN-Code BGP Routing & Multi-Lane QUIC Express',
    mermaidCode: `flowchart LR
  Phone["Phone on 5G"] -->|"DNS -> Anycast IP"| ISP["Jio/Airtel ISP"]
  ISP --> IXP["Mumbai IXP (NIXI)"]
  IXP -->|"HTTP/3 QUIC (1-RTT TLS 1.3)"| Edge["Cloud Edge PoP"]
  Edge --> Origin["Backend API"]`,
    codeLanguage: 'bash',
    codeFileName: 'network-xray.sh',
    codeSnippet: `# 1. Phonebook Lookup (DNS): check authoritative IPv4/IPv6 + TTL seconds
dig +noall +answer A zomato.com AAAA zomato.com

# 2. Multi-Lane Expressway (HTTP/3 QUIC): measure exact DNS, TLS 1.3, and TTFB timings
curl --http3 -s -o /dev/null \\
  -w "HTTP/%{http_version} | DNS:%{time_namelookup}s | TLS:%{time_appconnect}s | TTFB:%{time_starttransfer}s\\n" \\
  https://cloudflare.com

# 3. Verify TLS 1.3 cipher & certificate chain expiry before an outage hits
openssl s_client -connect zomato.com:443 -servername zomato.com -tls1_3 </dev/null 2>/dev/null \\
  | openssl x509 -noout -subject -dates

# 4. India Post Hop-by-Hop Trace: pinpoint exact ISP/IXP router dropping packets
mtr --report --report-cycles 10 1.1.1.1`,
    productionReality: {
      tatkalSpikeFailure:
        'A misconfigured DNS TTL of 24 hours prevents quick failover when a primary regional load balancer degrades—leaving 60% of users stuck on the dead IP for hours.',
      seniorEngineerFix:
        'Use short DNS TTLs (60s) with active health-checked Anycast/GeoDNS, enable HTTP/3 + TLS 1.3 + BBR at the edge, and compress payloads with Brotli/zstd.',
      beginnerJugaadMistake:
        'Blocking all UDP/443 on corporate firewalls without realizing HTTP/3 falls back cleanly—or blocking ICMP Packet-Too-Big and creating mysterious PMTU black holes.',
    },
  },
  {
    id: 'fs-lan-vlan-nat-vpn',
    domain: 'fullstack-network',
    domainLabel: 'Full-Stack & Networking',
    title: 'LAN, VLAN, NAT & WireGuard VPN Tunneling',
    shortTitle: 'LAN, VLAN, NAT & VPN',
    analogyTagline: 'Gated Society Intercom + Main Gate Guard (NAT) + Armored Cash Van (VPN)',
    complexityOrSlo: 'WireGuard Kernel Overhead: ~60 Bytes · Throughput: Multi-Gbps',
    desiStory: [
      'Your home Wi-Fi or office floor is a gated apartment society (**LAN**). Every flat has a private intercom number like `192.168.1.10` (**RFC 1918 Private IP**)—useful inside the society, but meaningless to a courier outside! When Flat 10 orders from Amazon, the Society Main Gate Guard (**NAT Router**) swaps the return address to the building’s single public street address and jots down a slip: "Order #54211 belongs to Flat 10" (**PAT Port Mapping**).',
      'Now suppose you are working from a Bengaluru airport cafe Wi-Fi and need to access your bank’s private database. Sending plain packets over cafe Wi-Fi is like shouting your ATM PIN across the terminal. Turning on a **WireGuard VPN** wraps your entire private packet inside an encrypted, tamper-proof **Armored Cash Van** (Outer UDP Header + ChaCha20-Poly1305 ciphertext). The airport Wi-Fi and ISP can only see an armored van driving to your office VPN gate—zero visibility into what websites, DNS queries, or SQL tables are inside!',
    ],
    mappingTable: [
      {
        indianElement: 'Apartment intercom numbers (`Flat 101`, `Flat 102`)',
        technicalComponent: 'Private LAN / VPC CIDR (`192.168.1.0/24`, `10.0.0.0/16`)',
        roleInSystem: 'Reusable private addresses isolated from the public internet',
      },
      {
        indianElement: 'Separate intercom lines for Residents vs. CCTV vs. Guests',
        technicalComponent: '802.1Q VLAN Segmentation',
        roleInSystem: 'Stops a hacked CCTV camera from scanning engineering laptops',
      },
      {
        indianElement: 'Main Gate Guard swapping Flat #10 to Building Street Address',
        technicalComponent: 'NAT / PAT (Port Address Translation)',
        roleInSystem: 'Lets 100 devices share 1 public IPv4 address cleanly',
      },
      {
        indianElement: 'Sealed Armored Cash Van crossing public roads',
        technicalComponent: 'WireGuard / IPsec VPN Encapsulation (`wg0` Tunnel)',
        roleInSystem: 'Encrypts inner IP + TCP + DNS payload end-to-end across untrusted Wi-Fi',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Outer vs. Inner Packet Encapsulation',
        detail:
          'WireGuard takes your entire original IP packet (Inner Src/Dst + TCP + Payload), encrypts it with ChaCha20-Poly1305, and slaps a brand-new Outer IP + UDP/51820 header pointing strictly to the VPN Gateway.',
      },
      {
        stepTitle: 'Split Tunnel vs. Full Tunnel + DNS Leak Kill Switch',
        detail:
          'Split Tunnel (`AllowedIPs = 10.20.0.0/16`) routes only office VPC traffic through VPN while Zoom/YouTube stays fast on local fiber. Full Tunnel (`0.0.0.0/0`) routes everything—mandatory on untrusted cafe Wi-Fi paired with a firewall Kill Switch.',
      },
      {
        stepTitle: 'VPC Subnets, Route Tables & Stateful Security Groups',
        detail:
          'Public subnets attach an Internet Gateway for ALBs; private subnets hold app pods and RDS databases with outbound-only NAT Gateway access. Security Groups enforce least-privilege port rules per tier.',
      },
      {
        stepTitle: 'MTU Overhead & NAT Traversal (`PersistentKeepalive`)',
        detail:
          'WireGuard headers add ~60 bytes per packet, so tuning tunnel MTU to `1420` prevents silent IP fragmentation drops. `PersistentKeepalive = 25` sends tiny heartbeats so home/hotel NAT pinholes never time out.',
      },
    ],
    mermaidTitle: 'Gated Society NAT & Armored Cash Van WireGuard Tunnel',
    mermaidCode: `flowchart LR
  Laptop["Cafe Laptop (wg0: 10.8.0.2)"] -->|"Encrypted Outer UDP/51820 (Armored Van)"| Cafe["Untrusted Airport Wi-Fi / ISP (Sees Ciphertext Only)"]
  Cafe --> GW["Office WireGuard / ZTNA Gateway"]
  GW -->|"Unwrap Inner Packet"| DB[("Private VPC Postgres 10.20.4.15")]`,
    codeLanguage: 'ini',
    codeFileName: 'wg0-split-tunnel.conf',
    codeSnippet: `[Interface]
PrivateKey = <CLIENT_CURVE25519_PRIVATE_KEY>
Address = 10.8.0.2/32
DNS = 10.20.0.2 # Internal VPC DNS -> prevents public ISP DNS leaks!

[Peer]
PublicKey = <OFFICE_GATEWAY_PUBLIC_KEY>
Endpoint = vpn.acme.in:51820
# Split Tunnel: ONLY office private VPC enters the Armored Cash Van!
AllowedIPs = 10.20.0.0/16
PersistentKeepalive = 25 # Keeps Society NAT pinhole alive every 25s`,
    productionReality: {
      tatkalSpikeFailure:
        'Putting 2,000 remote employees on Full-Tunnel OpenVPN through a single office firewall saturates the office fiber uplink during company All-Hands Zoom calls!',
      seniorEngineerFix:
        'Migrate to WireGuard Mesh (Tailscale/NetBird) or Identity-Aware ZTNA (Cloudflare Access / IAP) with Split Tunneling for SaaS/video and per-app OIDC + FIDO2 authorization.',
      beginnerJugaadMistake:
        'Exposing PostgreSQL port 5432 or SSH port 22 to `0.0.0.0/0` in AWS Security Groups for "quick debugging" instead of using a private subnet + WireGuard/SSM Session Manager.',
    },
  },
  {
    id: 'fs-rest-jwt-oauth2',
    domain: 'fullstack-network',
    domainLabel: 'Full-Stack & Networking',
    title: 'REST APIs, OAuth2 & JWT Authentication (Stateless Security)',
    shortTitle: 'APIs, OAuth2 & JWT',
    analogyTagline: 'Tamper-Proof Airport Boarding Pass Signed by CISF + Short Validity',
    complexityOrSlo: 'JWT Signature Verify: <0.2ms (Zero DB Hit) · Access TTL: 15 min',
    desiStory: [
      'At Bengaluru Airport check-in, the airline verifies your Aadhaar once (Login / OAuth2 Identity Provider) and prints a **digitally stamped Boarding Pass**. It lists your name, flight `6E-204`, Seat `12A`, and expiry time. At Security, the Lounge, and the Boarding Gate (your Microservices), officers never phone the check-in desk. They simply verify the tamper-proof stamp right on the pass in under a millisecond (**Stateless JWT**).',
      'What if someone alters "Seat 12A" to "Business 1A" with a pen? The cryptographic signature (RS256/ES256) breaks immediately, and the gate rejects the pass. Because a printed pass cannot be recalled easily, Access Tokens expire fast (15 minutes) while an `HttpOnly` Refresh Token silently fetches a fresh one.',
    ],
    mappingTable: [
      {
        indianElement: 'Airline Check-in verifying Aadhaar once',
        technicalComponent: 'OAuth 2.1 Authorization Server (Keycloak / Auth0 / Google)',
        roleInSystem: 'Authenticates user & issues cryptographically signed tokens',
      },
      {
        indianElement: 'Digitally stamped Boarding Pass checked at Lounge & Gate',
        technicalComponent: 'Short-Lived Signed JWT Access Token (RS256 / JWKS)',
        roleInSystem: 'Lets microservices verify identity & scopes in <0.2ms without DB call',
      },
      {
        indianElement: 'Tamper-proof stamp breaking if Seat 12A is altered',
        technicalComponent: 'Asymmetric HMAC / RSA / ECDSA Signature Verification',
        roleInSystem: 'Guarantees claims were never modified by client',
      },
      {
        indianElement: 'Keeping passport locked inside safe pocket, flashing only pass',
        technicalComponent: 'HttpOnly Secure SameSite Refresh Token Cookie',
        roleInSystem: 'Prevents XSS JavaScript from stealing long-lived credentials',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'JWT Payload Is Base64-Encoded, NOT Encrypted!',
        detail:
          'Anyone can decode the middle section of a JWT in 1 second. Never store passwords, PAN, Aadhaar, or sensitive secrets inside JWT claims—put only `sub`, `tenantId`, `scope`, and `exp`.',
      },
      {
        stepTitle: 'Instant Logout / Revocation Pattern',
        detail:
          'Keep Access Token TTL short (10–15 min). On logout or stolen device, revoke the Refresh Token in PostgreSQL/Redis and optionally check a lightweight Redis revocation list for high-risk banking transfers.',
      },
      {
        stepTitle: 'OAuth 2.1 Authorization Code + PKCE Flow',
        detail:
          'SPAs and mobile apps generate a one-time `code_verifier` and send its SHA-256 `code_challenge` during login. Even if an attacker intercepts the redirect `code`, they cannot exchange it for tokens without the secret verifier.',
      },
      {
        stepTitle: 'Asymmetric JWKS Key Rotation Without Downtime',
        detail:
          'Sign tokens with RS256/ES256 private keys in the Auth Server and publish public keys at `/.well-known/jwks.json` tagged by `kid`. Microservices cache JWKS locally and rotate signing keys smoothly with zero restarts.',
      },
    ],
    mermaidTitle: 'Airport Boarding Pass OAuth 2.1 + Stateless Microservice Verification',
    mermaidCode: `flowchart LR
  User["User Login"] --> IdP["Auth Server (Verify Identity Once)"]
  IdP -->|"15m JWT + HttpOnly Refresh"| App["Web / Mobile Client"]
  App -->|"Authorization: Bearer JWT"| API["Spring Boot Resource Server"]
  API -->|"Verify RS256 via Cached JWKS (<0.2ms)"| Ok["Authorized Business Logic"]`,
    codeLanguage: 'java',
    codeFileName: 'SecurityJwtConfig.java',
    codeSnippet: `@Bean
SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    return http
            .csrf(csrf -> csrf.disable()) // Stateless Bearer JWT API
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                    .requestMatchers("/actuator/health/**").permitAll()
                    .requestMatchers("/api/v1/billing/**").hasAuthority("SCOPE_billing:read")
                    .anyRequest().authenticated())
            .oauth2ResourceServer(oauth -> oauth.jwt(Customizer.withDefaults()))
            .build();
}`,
    productionReality: {
      tatkalSpikeFailure:
        'Storing a 30-day JWT in browser `localStorage` lets a single compromised npm analytics script (XSS) steal every logged-in user’s account with no way to invalidate the token for 30 days!',
      seniorEngineerFix:
        'Use short-lived (15m) JWT Access Tokens + rotating `HttpOnly; Secure; SameSite=Strict` Refresh Tokens (or Backend-for-Frontend session cookies) + RS256/ES256 JWKS rotation.',
      beginnerJugaadMistake:
        'Accepting `alg: "none"` or trusting unverified Base64-decoded JWT headers without verifying signature, `iss`, `aud`, and `exp` claims.',
    },
  },
  {
    id: 'fs-postgres-indexes-pooling',
    domain: 'fullstack-network',
    domainLabel: 'Full-Stack & Networking',
    title: 'PostgreSQL ACID, B-Tree Indexes & HikariCP Connection Pooling',
    shortTitle: 'DB Indexes & Pooling',
    analogyTagline: 'Textbook Back-of-Book Index + SBI Limited Teller Desks (HikariCP)',
    complexityOrSlo: 'B-Tree Lookup on 10M Rows: 4 Disk Hops (<2ms) · Pool Size: ~2×CPU',
    desiStory: [
      'Imagine hunting for the topic "GST Input Credit" inside a 1,200-page tax textbook with NO index at the back. You must flip page 1, page 2, page 3... all the way to page 918 (**Full Table Scan — O(N)**). Now open a textbook with a sorted alphabetical index (**B-Tree Index**): you jump straight to "G", see "Page 918", and land on the exact paragraph in 3 seconds (**O(log N)**)!',
      'And why do we use **HikariCP Connection Pooling** instead of opening 1,000 fresh PostgreSQL connections? Opening a brand-new PostgreSQL connection forks an OS backend process (~10 MB RAM + TLS handshake). Just like a bank keeps 12 pre-seated expert tellers (**HikariCP Pool Size = 10–20**) serving 1,000 customers smoothly in milliseconds, a tiny warm pool beats 500 fighting connections every single time!',
    ],
    mappingTable: [
      {
        indianElement: 'Flipping all 1,200 pages sequentially',
        technicalComponent: 'Sequential Table Scan (`Seq Scan` — O(N))',
        roleInSystem: 'Destroys disk IOPS & CPU on million-row tables',
      },
      {
        indianElement: 'Alphabetical Index jumping straight to Page 918',
        technicalComponent: 'Composite B-Tree Index (`(tenant_id, created_at DESC)`)',
        roleInSystem: 'Finds rows in 3–4 tree levels (~1ms) regardless of table size',
      },
      {
        indianElement: '12 seated tellers serving 1,000 quick customers',
        technicalComponent: 'HikariCP / PgBouncer Connection Pool',
        roleInSystem: 'Reuses warm DB sockets & avoids Postgres CPU context-switch thrashing',
      },
      {
        indianElement: 'Kirana Khata ledger ensuring debit & credit match completely',
        technicalComponent: 'ACID Transaction + Write-Ahead Log (WAL)',
        roleInSystem: 'Guarantees zero half-written UPI transfers even if power cuts mid-write',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Leftmost Prefix Rule for Composite Indexes',
        detail:
          'An index on `(tenant_id, status, created_at)` speeds up queries filtering by `tenant_id` or `(tenant_id, status)`—but does NOT help a query filtering ONLY by `status` (just like a phonebook sorted by Last Name cannot search by First Name!).',
      },
      {
        stepTitle: 'Eliminating the Hibernate N+1 Query Trap',
        detail:
          'Loading 100 Orders and looping `order.getItems()` lazily fires `1 + 100 = 101` SQL round-trips! Use `JOIN FETCH` or `@EntityGraph` to fetch everything in 1 clean SQL query.',
      },
      {
        stepTitle: 'Covering Indexes (`INCLUDE`) & Index-Only Scans',
        detail:
          'Adding `INCLUDE (total_inr)` stores the extra column in B-Tree leaf pages. PostgreSQL answers the entire query straight from the index without ever reading main table heap pages.',
      },
      {
        stepTitle: 'Two-Tier Pooling: HikariCP Inside Pods + PgBouncer at Fleet Scale',
        detail:
          'Keep per-pod HikariCP small (`10–15` connections). Once you scale to 40 Kubernetes pods (`40 × 15 = 600` connections), place PgBouncer in Transaction Pooling mode in front of Postgres to multiplex 600 app sockets onto 40 backend DB workers.',
      },
    ],
    mermaidTitle: 'HikariCP Seated Tellers + B-Tree Textbook Index Lookup',
    mermaidCode: `flowchart LR
  Reqs["2,000 Concurrent HTTP Virtual Threads"] --> Pool["HikariCP Pool (16 Warm Connections)"]
  Pool --> PG["PostgreSQL B-Tree Index (3 Hops)"]
  PG -->|"Index Scan (<2ms)"| Pool`,
    codeLanguage: 'sql',
    codeFileName: 'index_and_hikari.sql',
    codeSnippet: `-- Covering Composite Index: Equality columns FIRST, Range/Sort column LAST!
CREATE INDEX CONCURRENTLY idx_orders_tenant_status_created
  ON orders (tenant_id, status, created_at DESC)
  INCLUDE (total_inr); -- Index-Only Scan: never even touches main heap table!

-- Always verify with real query plan before deploying:
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, total_inr FROM orders
WHERE tenant_id = 'acme' AND status = 'PAID'
ORDER BY created_at DESC LIMIT 20;`,
    productionReality: {
      tatkalSpikeFailure:
        'Running plain `CREATE INDEX` (without `CONCURRENTLY`) on a 50M-row orders table locks ALL writes on the entire table for 8 minutes—bringing checkout to a total standstill!',
      seniorEngineerFix:
        'Always create production indexes with `CREATE INDEX CONCURRENTLY`, size HikariCP small (`maximum-pool-size: 10–20` per pod + PgBouncer in front), and kill N+1 queries via Hibernate query-count assertions in tests.',
      beginnerJugaadMistake:
        'Cranking HikariCP `maximum-pool-size` up to 300 thinking "more connections = faster"—which actually collapses PostgreSQL performance due to RAM exhaustion and lock contention!',
    },
  },
  {
    id: 'fs-virtual-threads-browser-crp',
    domain: 'fullstack-network',
    domainLabel: 'Full-Stack & Networking',
    title: 'Spring Boot 4 Virtual Threads & Browser Rendering Pipeline (CRP)',
    shortTitle: 'Virtual Threads & Browser CRP',
    analogyTagline: 'Smart Multi-Tasking Counter Staff + Restaurant Thali Plating Line',
    complexityOrSlo: 'JVM Concurrency: 100k Virtual Threads · Browser Target: 60fps (16.6ms/frame)',
    desiStory: [
      'In older Java (Platform Threads), each HTTP request pinned one human waiter standing frozen at the kitchen window for two seconds while a dosa cooked (waiting on DB or LLM I/O). With 200 waiters in the Tomcat pool, customer #201 waited outside even with empty tables! **Java 21/25 Virtual Threads** fix this cleanly. One waiter takes Table 1’s order, walks away to serve 50 other tables while the dosa cooks, and returns the instant the bell rings—scaling to 100,000 concurrent calls with simple readable code.',
      'On the user’s phone, the browser turns code into pixels like a **Thali Assembly Line (Critical Rendering Path)**. First, it parses HTML (DOM) and CSS (CSSOM) into a Render Tree. Next, it measures every bowl position (**Layout**), fills colors (**Paint**), and layers plates on the GPU (**Composite**). Animating `transform` and `opacity` glides on the GPU at 60fps. Animating `width` or `top` forces the chef to re-measure the whole thali 60 times a second, causing mobile jank.',
    ],
    mappingTable: [
      {
        indianElement: 'Waiter serving 50 tables instead of staring at the stove',
        technicalComponent: 'Java 21/25 Virtual Threads (JVM M:N Scheduling)',
        roleInSystem: 'Unmounts blocking I/O (DB, REST, LLM) off OS carrier threads automatically',
      },
      {
        indianElement: 'Thali blueprint + spice colors combined',
        technicalComponent: 'DOM + CSSOM -> Render Tree',
        roleInSystem: 'Determines every visible element and computed style',
      },
      {
        indianElement: 'Re-measuring every bowl position on the thali',
        technicalComponent: 'Browser Layout / Reflow (Expensive Main Thread)',
        roleInSystem: 'Triggered by width/height/top edits; causes frame drops on mobile',
      },
      {
        indianElement: 'Sliding an already-plated tray smoothly on wheels',
        technicalComponent: 'GPU Compositor (`transform`, `opacity`)',
        roleInSystem: 'Delivers silky 60fps/120fps animations without blocking JS main thread',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Spring Boot 4 Virtual Threads One-Liner + Pinning Awareness',
        detail:
          'Flip `spring.threads.virtual.enabled=true`. On Java 21, avoid long network calls inside `synchronized` blocks (use `ReentrantLock`); on Java 24/25 LTS (JEP 491), even `synchronized` unmounts cleanly without pinning!',
      },
      {
        stepTitle: 'Core Web Vitals (LCP <2.5s, INP <200ms, CLS <0.1)',
        detail:
          'Reserve explicit `width`/`height` on images (stops CLS layout shift), code-split heavy studio bundles (`React.lazy`), and keep animations strictly on compositor properties (`transform`, `opacity`).',
      },
      {
        stepTitle: 'Structured Concurrency & Downstream Semaphores',
        detail:
          'Virtual threads let 10,000 requests run concurrently—use a `Semaphore` or Resilience4j Bulkhead around Postgres and external payment gateways so boundless concurrency never DDoSes your own database.',
      },
      {
        stepTitle: 'Avoiding Layout Thrashing in Browser JS',
        detail:
          'Reading `el.offsetHeight` right after writing `el.style.width` inside a loop forces synchronous browser reflows on every iteration. Batch all DOM reads first, then batch DOM writes inside `requestAnimationFrame`.',
      },
    ],
    mermaidTitle: 'Backend Virtual Threads → Browser Critical Rendering Path (CRP)',
    mermaidCode: `flowchart LR
  VT["Spring Boot 4 Virtual Threads (10k I/O Calls)"] --> HTML["Stream HTML/JSON over HTTP/3"]
  HTML --> DOM["DOM + CSSOM -> Render Tree"]
  DOM --> Lay["Layout -> Paint -> GPU Composite (60fps)"]`,
    codeLanguage: 'yaml',
    codeFileName: 'application-virtual-threads.yml',
    codeSnippet: `# Spring Boot 4: Project Loom Virtual Threads + Bounded DB Bulkhead
spring:
  threads:
    virtual:
      enabled: true # Waiter unmounts on blocking DB/REST/LLM I/O automatically
  datasource:
    hikari:
      maximum-pool-size: 16       # Never let 10k virtual threads overwhelm Postgres!
      connection-timeout: 3000    # Fail fast in 3s instead of hanging users
      leak-detection-threshold: 10000

server:
  shutdown: graceful              # Finish active orders cleanly before K8s SIGTERM
  compression:
    enabled: true                 # Gzip/Brotli shrinks JSON/HTML for faster browser CRP
    min-response-size: 1024

management:
  endpoints:
    web:
      exposure:
        include: health,metrics,prometheus`,
    productionReality: {
      tatkalSpikeFailure:
        'Virtual Threads let 5,000 requests enter your backend at once. Without a Semaphore or Bulkhead, that wave immediately overwhelms a PostgreSQL database that only allows 20 connections.',
      seniorEngineerFix:
        'Virtual Threads fix thread-pool starvation, not downstream DB limits. Always pair them with bounded HikariCP pools, Resilience4j bulkheads, and GPU-composited frontend animations.',
      beginnerJugaadMistake:
        'Pooling Virtual Threads inside a `ThreadPoolExecutor`—never pool them, just spawn one cheap virtual thread per task. On the frontend, avoid animating CSS `height` or `left` inside scroll handlers.',
    },
  },
];
