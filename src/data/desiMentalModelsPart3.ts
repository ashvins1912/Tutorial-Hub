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
      'When you type `zomato.com`, your phone first opens the global phonebook (**DNS**) to turn that human name into a numeric address like `104.18.22.4`. Then your message is sliced into 1,500-byte postcards (**Packets**). Just like India Post sorts letters by PIN code—first State, then City, then Post Office (**BGP Autonomous Systems & Longest Prefix Match**)—routers hop your packets across undersea fiber cables and Indian IXPs in milliseconds.',
      'And why is modern **HTTP/3 (QUIC)** so much faster on Indian 4G/5G trains than old TCP? On a single-lane road (TCP HTTP/2), if ONE auto-rickshaw stalls (1 lost packet), every car behind it freezes (Head-of-Line Blocking). HTTP/3 over UDP builds independent parallel express lanes—if Lane 2 drops a packet, Lanes 1, 3, and 4 keep cruising at full speed, and your session stays alive seamlessly when you step out of home Wi-Fi onto Jio/Airtel 5G!',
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
          'BBR measures actual link bandwidth and minimum RTT rather than waiting for router bufferbloat packet drops—boosting cross-ocean throughput 2x–5x on mobile networks.',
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
    codeSnippet: `# Inspect DNS resolution, HTTP/3 QUIC handshake & exact hop latency (India Post trace!)
dig +short A zomato.com
curl --http3 -w "DNS:%{time_namelookup}s TLS:%{time_appconnect}s TTFB:%{time_starttransfer}s\n" -o /dev/null -s https://cloudflare.com
mtr -r -c 10 1.1.1.1 # Live hop-by-hop packet loss & RTT profiler`,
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
      'When you check in at Bengaluru Airport, the airline counter verifies your Aadhaar once (Login / OAuth2 Identity Provider) and prints a **digitally stamped Boarding Pass** saying "Passenger: Asha, Flight: 6E-204, Seat: 12A, Valid till 4 PM." At Security, Lounge, and Boarding Gate (your Microservices), officers do NOT phone the check-in desk every time to ask who you are—they simply verify the tamper-proof stamp signature right on the pass in 1 second (**Stateless JWT**)!',
      'What if someone edits "Seat 12A" to "Business 1A" with a pen? The cryptographic signature (RS256/ES256) instantly breaks, and the gate rejects the forged pass! And because you cannot easily recall a printed pass mid-air, Access Tokens expire quickly (15 minutes) while a secure HttpOnly Refresh Token silently fetches a fresh boarding pass.',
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
          'Loading 100 Orders and looping `order.getItems()` lazily fires 1 + 100 = 101 SQL round-trips! Use `JOIN FETCH` or `@EntityGraph` to fetch everything in 1 clean SQL query.',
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
      'In old Java (Platform Threads), each HTTP request locked up one full human waiter standing frozen at the kitchen window for 2 seconds waiting for the dosa to cook (waiting on DB or LLM HTTP I/O). With 200 waiters (Tomcat thread pool = 200), customer #201 had to wait outside even though the restaurant had plenty of space! **Java 21/25 Virtual Threads** let one waiter take customer #1’s order, instantly walk away to serve 50 other tables while the dosa cooks, and come back the millisecond the bell rings—scaling to 100,000 concurrent waiting calls using simple readable code.',
      'Meanwhile on the user’s phone, the browser turns raw HTML/CSS/JS into pixels like a **Thali Assembly Line (Critical Rendering Path)**: parse HTML (DOM) + parse CSS (CSSOM) -> combine into Render Tree -> measure exact bowl positions (**Layout/Reflow**) -> fill colors (**Paint**) -> layer glass plates on GPU (**Composite**). Animating `transform` & `opacity` glides smoothly on the GPU at 60fps; animating `width` or `top` forces the chef to re-measure the entire thali 60 times a second (jank!).',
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
    ],
    mermaidTitle: 'Backend Virtual Threads -> Browser Critical Rendering Path (CRP)',
    mermaidCode: `flowchart LR
  VT["Spring Boot 4 Virtual Threads (10k I/O Calls)"] --> HTML["Stream HTML/JSON over HTTP/3"]
  HTML --> DOM["DOM + CSSOM -> Render Tree"]
  DOM --> Lay["Layout -> Paint -> GPU Composite (60fps)"]`,
    codeLanguage: 'yaml',
    codeFileName: 'application-virtual-threads.yml',
    codeSnippet: `# Spring Boot 4: Enable Project Loom Virtual Threads across Tomcat & @Async!
spring:
  threads:
    virtual:
      enabled: true
server:
  shutdown: graceful # Finish active orders cleanly before Kubernetes pod exit`,
    productionReality: {
      tatkalSpikeFailure:
        'Enabling Virtual Threads lets 5,000 requests hit your backend simultaneously—immediately overwhelming a downstream PostgreSQL database with only 20 connections unless guarded by a Semaphore/Bulkhead!',
      seniorEngineerFix:
        'Virtual Threads eliminate thread-pool starvation, NOT downstream DB/API limits—always pair Virtual Threads with bounded HikariCP pools, Resilience4j bulkheads, and GPU-composited frontend code-splitting.',
      beginnerJugaadMistake:
        'Pooling Virtual Threads inside a `ThreadPoolExecutor` (never pool Virtual Threads—create one cheap virtual thread per task!) or animating CSS `height`/`left` inside a React scroll handler.',
    },
  },
];
