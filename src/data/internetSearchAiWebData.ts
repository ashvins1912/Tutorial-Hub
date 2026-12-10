export type WebLifecyclePartId =
  | 'part-1-networking'
  | 'part-2-google-search'
  | 'part-3-backend-forwarding'
  | 'part-4-browser-crp'
  | 'part-5-ai-web';

export type ZoomLabId =
  | 'lab-networking'
  | 'lab-backend-proxy'
  | 'lab-ai-search-rag'
  | 'lab-browser-crp';

export interface LifecycleConceptItem {
  id: string;
  title: string;
  subtitle: string;
  explanation: string;
  mechanics: string[];
  exampleBadge: string;
}

export interface WebLifecyclePart {
  id: WebLifecyclePartId;
  partNumber: number;
  title: string;
  shortTitle: string;
  latencySlice: string;
  summary: string;
  concepts: LifecycleConceptItem[];
  mermaidTitle: string;
  mermaidSubtitle: string;
  mermaidCode: string;
}

export interface AiWebLayerRow {
  layer: string;
  traditional: string;
  modernAi: string;
  productionExamples: string;
}

export interface WalkthroughHop {
  id: string;
  stageNumber: number;
  phase: '1. DNS & Connection' | '2. AI Search' | '3. Click & Forward' | '4. Browser Render';
  title: string;
  durationMs: number;
  cumulativeMs: number;
  actor: string;
  summary: string;
  wireInspect: string;
}

export interface CrpStageSpec {
  step: number;
  name: string;
  input: string;
  output: string;
  engine: string;
  detail: string;
  bottleneckRisk: string;
}

export interface InvertedIndexDoc {
  docId: string;
  title: string;
  url: string;
  tokens: string[];
  semanticTags: string[];
  snippet: string;
}

export interface HandsOnZoomLab {
  id: ZoomLabId;
  title: string;
  shortTitle: string;
  focusLayer: string;
  summary: string;
  keyInsights: string[];
  language: string;
  codeTitle: string;
  code: string;
}

export const WEB_LIFECYCLE_5_PARTS: WebLifecyclePart[] = [
  {
    id: 'part-1-networking',
    partNumber: 1,
    title: 'Part 1: Physical Infrastructure & Networking',
    shortTitle: '1. Physical & TCP/TLS',
    latencySlice: '~35–95 ms',
    summary:
      'Before any web server or AI model runs, your keystroke turns into electrical, radio, or fiber-optic light pulses routed across ISPs and subsea cables using IP addresses, DNS lookups, TCP packet switching, and TLS encryption.',
    concepts: [
      {
        id: 'physical-layer',
        title: 'Physical Layer (Subsea Cables, Fiber & ISPs)',
        subtitle: 'Copper · Fiber-Optic Light · Wi-Fi / 5G',
        explanation:
          'Pressing Enter encodes bytes into Wi-Fi/5G radio waves, copper voltage, or laser light pulses in fiber-optic cables. Signals traverse your local ISP, regional backbone routers (BGP peering), and transoceanic subsea fiber cables to reach target data centers.',
        mechanics: [
          'Last-mile Wi-Fi/5G → Home Router → Local ISP PoP → IXP (Internet Exchange Point).',
          'BGP (Border Gateway Protocol) selects optimal autonomous-system paths across continents.',
          'Subsea optical cables carry >98% of international internet traffic at ~200,000 km/s in glass fiber.',
        ],
        exampleBadge: 'Bengaluru ISP → Mumbai IXP → Data Center',
      },
      {
        id: 'ip-addresses',
        title: 'IP Addresses (Digital Home Address)',
        subtitle: 'IPv4 (32-bit) & IPv6 (128-bit Hex)',
        explanation:
          'Every networked device receives a routable IP address (such as 142.250.190.46 for IPv4 or 2404:6800:4007:81a::200e for IPv6). Routers inspect the destination IP prefix like a postal code at every hop.',
        mechanics: [
          'IPv4 provides ~4.3 billion addresses (using NAT to share public IPs); IPv6 supports 3.4×10³⁸ addresses.',
          'Anycast routing advertises the same IP from dozens of global edge PoPs so packets hit the nearest server.',
        ],
        exampleBadge: '142.250.190.46 (IPv4)',
      },
      {
        id: 'dns-phonebook',
        title: 'DNS (The Internet’s Phonebook)',
        subtitle: 'Recursive Cache → Root → TLD → Authoritative',
        explanation:
          'Because humans remember domain names like google.com instead of IPs, the browser resolves the domain through layered caches before querying global nameservers.',
        mechanics: [
          'Cache cascade checked first: Browser DNS cache → OS resolver → Home Router → ISP Recursive Resolver.',
          'On cache miss, resolver walks: Root (.) → Top-Level Domain (.com) → Authoritative Nameserver.',
          'TTL (Time To Live) governs how long resolvers cache the returned A/AAAA record.',
        ],
        exampleBadge: 'google.com → 142.250.190.46',
      },
      {
        id: 'tcp-packets',
        title: 'TCP/IP & Packet Switching (3-Way Handshake)',
        subtitle: 'SYN → SYN-ACK → ACK · Ordered Reliability',
        explanation:
          'Requests and web pages are sliced into small MTU-sized packets (~1,500 bytes), each carrying source/destination IP headers and a TCP sequence number so packets can traverse independent network paths and reassemble cleanly.',
        mechanics: [
          '3-Way Handshake establishes a reliable connection: Client SYN → Server SYN-ACK → Client ACK.',
          'Missing packets trigger selective retransmission; congestion control (CUBIC / BBR) adapts throughput.',
          'HTTP/3 (QUIC over UDP) combines transport + TLS setup into 1-RTT / 0-RTT for faster mobile connections.',
        ],
        exampleBadge: 'SYN → SYN-ACK → ACK (1 RTT)',
      },
      {
        id: 'tls-handshake',
        title: 'TLS/SSL Handshake (HTTPS Encryption)',
        subtitle: 'X.509 Certificate Verification & Ephemeral Keys',
        explanation:
          'Before any search query, cookie, or password leaves the browser, client and server verify the server’s Certificate Authority chain and negotiate symmetric session keys (TLS 1.3 ECDHE) to guarantee confidentiality and tamper-proofing.',
        mechanics: [
          'Prevents ISP snooping, Wi-Fi man-in-the-middle interception, and payload injection.',
          'TLS 1.3 completes key agreement in a single round trip using Forward Secrecy (ECDHE + AES-GCM).',
        ],
        exampleBadge: 'TLS 1.3 · AES-256-GCM · HTTPS',
      },
    ],
    mermaidTitle: 'Part 1: DNS Resolution, TCP 3-Way Handshake & TLS 1.3 Flow',
    mermaidSubtitle:
      'Your device resolves the domain via layered caches, establishes reliable TCP packets, and negotiates encrypted HTTPS keys before sending HTTP bytes.',
    mermaidCode: `flowchart LR
  DEV["Browser / Device"] -->|"1. DNS Lookup"| CACHE["Browser · OS · Router · ISP Cache"]
  CACHE -->|"Cache Miss"| DNS["Root -> .com TLD -> Authoritative DNS"]
  DNS -->|"IP: 142.250.190.46"| DEV
  DEV -->|"2. TCP SYN / SYN-ACK / ACK"| NET["ISP Backbone & Subsea Fiber"]
  NET -->|"3. TLS 1.3 Cert + Key Exchange"| EDGE["HTTPS Server Edge"]
  EDGE -->|"4. Encrypted HTTP Request"| APP["Application Ready"]`,
  },
  {
    id: 'part-2-google-search',
    partNumber: 2,
    title: 'Part 2: How Google Searches & Ranks the Web',
    shortTitle: '2. Crawl, Index & Rank',
    latencySlice: '~40–120 ms (Serving)',
    summary:
      'Search engines never crawl the live web while you wait. They continuously crawl pages ahead of time, render and store signals in a massive Inverted Index, and rank candidates in milliseconds using hundreds of intent, authority, and usability signals.',
    concepts: [
      {
        id: 'crawling',
        title: '1. Crawling (Discovery by Googlebot)',
        subtitle: 'Crawl Queue · Sitemaps · robots.txt',
        explanation:
          'Distributed automated crawlers (Googlebot) start from known seed URLs and XML sitemaps, fetch HTML documents, extract every <a href="..."> hyperlink, and schedule newly discovered URLs into a prioritized crawl queue.',
        mechanics: [
          'Honors site robots.txt rules specifying allowed/disallowed paths and crawl-rate politeness.',
          'Prioritizes high-freshness domains (news, weather, stock feeds) for frequent re-crawling.',
        ],
        exampleBadge: 'Googlebot → Crawl Queue',
      },
      {
        id: 'indexing',
        title: '2. Indexing (Rendering & Inverted Index)',
        subtitle: 'Headless Chromium JS Execution → Token Posting Lists',
        explanation:
          'Crawled pages pass through a rendering pipeline that executes JavaScript just like Chrome to inspect final text, headings, image alt text, structured schema, and language—then writes tokens into a distributed Inverted Index.',
        mechanics: [
          'Forward view ("Page A has words X, Y, Z") is slow to query across billions of pages.',
          'Inverted Index flips it ("Word X → [Page A, Page B, Page F]") for sub-millisecond posting-list intersections.',
          'Deduplicates canonical URLs and clusters near-duplicate mirrors.',
        ],
        exampleBadge: '"bengaluru" → [Doc12, Doc45, Doc88]',
      },
      {
        id: 'ranking-serving',
        title: '3. Ranking & Serving (Sub-Second Retrieval)',
        subtitle: 'Intent · Relevance · E-E-A-T & PageRank · Context',
        explanation:
          'When you submit a query, candidate documents retrieved from the Inverted Index and vector indexes are scored in milliseconds across hundreds of classical and neural ranking signals.',
        mechanics: [
          'Intent & Meaning: Distinguishes transactional ("buy shoes"), informational ("what is TCP"), and live local ("weather in Bengaluru") intent.',
          'Relevance: Evaluates keyword alignment, headings, entities, and semantic embeddings.',
          'Quality & Authority (E-E-A-T): Experience, Expertise, Authoritativeness, Trustworthiness + PageRank link graph authority.',
          'Usability & Context: Core Web Vitals speed, mobile-friendliness, HTTPS security, and user geography/language.',
        ],
        exampleBadge: '200+ Signals · < 100ms Serving',
      },
    ],
    mermaidTitle: 'Part 2: Search Engine Pipeline — Crawl, Render, Inverted Index & Rank',
    mermaidSubtitle:
      'Offline crawling and JS rendering populate the Inverted & Vector Indexes so live queries rank and serve results in milliseconds.',
    mermaidCode: `flowchart LR
  WEB["Public Web & Sitemaps"] -->|"robots.txt check"| BOT["Googlebot Crawler"]
  BOT --> QUEUE["URL Frontier / Crawl Queue"]
  BOT --> REND["JS Renderer & Signal Extractor"]
  REND --> IDX["Inverted Index + Vector Index"]
  Q["Live User Query"] --> INTENT["Intent & Entity NLP (BERT / MUM)"]
  INTENT --> RANK["Multi-Stage Ranker (E-E-A-T · PageRank · Speed)"]
  IDX --> RANK
  RANK --> SERP["Ranked Results + AI Overview"]`,
  },
  {
    id: 'part-3-backend-forwarding',
    partNumber: 3,
    title: 'Part 3: Request Forwarding & Backend Architecture',
    shortTitle: '3. CDN, LB & Backend',
    latencySlice: '~25–140 ms',
    summary:
      'Clicking a search result routes static assets to nearby CDN edge nodes (Bengaluru/Mumbai) while dynamic API/HTML requests pass through a Reverse Proxy, WAF, Load Balancer, stateless Application servers, Redis cache, and primary databases.',
    concepts: [
      {
        id: 'cdn-edge',
        title: '1. CDN (Content Delivery Network)',
        subtitle: 'Bengaluru / Mumbai Edge PoPs · Cache-Control',
        explanation:
          'Images, videos, CSS stylesheets, and JS bundles are replicated across global edge servers physically close to users. A local Bengaluru or Mumbai PoP serves cached assets in <15ms without touching origin servers.',
        mechanics: [
          'Offloads 80–95% of bandwidth from origin infrastructure.',
          'Uses immutable content-hashed URLs (app.9f3a.js) for long edge caching and instant invalidation on deploys.',
        ],
        exampleBadge: 'Edge Cache HIT · ~12 ms',
      },
      {
        id: 'reverse-proxy-lb',
        title: '2. Reverse Proxy, WAF & Load Balancer',
        subtitle: 'TLS Termination · Bot/DDoS Blocking · Traffic Distribution',
        explanation:
          'Dynamic requests (shopping cart, live forecast, account dashboard) hit the cloud Reverse Proxy and Load Balancer, which hides internal IPs, filters SQLi/XSS/bots via WAF, and spreads traffic across healthy backend replicas.',
        mechanics: [
          'Health checks (/healthz) automatically eject failing instances within seconds.',
          'Supports Round-Robin, Least-Connections, and consistent-hash routing algorithms.',
        ],
        exampleBadge: 'WAF + L7 Load Balancer',
      },
      {
        id: 'app-cache-db',
        title: '3. Application, Redis Cache & Database Layer',
        subtitle: 'Cache-Aside Lookup → SQL/NoSQL → HTTP 200 OK',
        explanation:
          'Stateless application code (Node.js, Python, Java, Go) runs business logic, checks Redis in-memory cache (<1ms) first, falls back to PostgreSQL or MongoDB on cache miss, and returns an HTTP 200 OK HTML/JSON response back down the chain.',
        mechanics: [
          'Cache-Aside protects databases from hot-key read spikes (e.g., thousands requesting Bengaluru weather simultaneously).',
          'Response streams back compressed with Brotli/Gzip over persistent HTTP/2 or HTTP/3 connections.',
        ],
        exampleBadge: 'Redis HIT (~1ms) → HTTP 200 OK',
      },
    ],
    mermaidTitle: 'Part 3: Edge CDN, WAF Reverse Proxy, Load Balancer & Backend Data Flow',
    mermaidSubtitle:
      'Static files short-circuit at nearby CDN PoPs while dynamic data routes through WAF, Load Balancer, App Pods, Redis, and PostgreSQL.',
    mermaidCode: `flowchart LR
  BR["Browser Click"] --> CDN["CDN Edge PoP (Bengaluru / Mumbai)"]
  CDN -->|"Static CSS / JS / Images (HIT)"| BR
  CDN -->|"Dynamic Request (MISS)"| WAF["Reverse Proxy + WAF + Load Balancer"]
  WAF --> APP1["App Server Pod 1"]
  WAF --> APP2["App Server Pod 2"]
  APP1 <--> REDIS["Redis In-Memory Cache"]
  APP2 <--> REDIS
  APP1 -->|"Cache Miss"| DB["PostgreSQL / MongoDB"]
  APP1 -->|"HTTP 200 OK (HTML / JSON)"| WAF`,
  },
  {
    id: 'part-4-browser-crp',
    partNumber: 4,
    title: 'Part 4: Browser Rendering (Critical Rendering Path)',
    shortTitle: '4. Browser Pixels (CRP)',
    latencySlice: '~40–160 ms',
    summary:
      'Receiving HTML, CSS, and JavaScript text is only the start. The browser engine runs the 6-stage Critical Rendering Path to parse trees, execute V8 JavaScript, compute box coordinates, and paint GPU-composited pixels at 60–120 FPS.',
    concepts: [
      {
        id: 'dom-cssom',
        title: 'Stages 1 & 2: DOM + CSSOM Construction',
        subtitle: 'HTML Byte Stream → DOM Tree · CSS Rules → CSSOM Tree',
        explanation:
          'The HTML parser tokenizes tags (<div>, <h1>, <p>) top-to-bottom into an in-memory Document Object Model (DOM), while the CSS parser builds the CSS Object Model (CSSOM) resolving cascade specificity and inherited styles.',
        mechanics: [
          'HTML parsing is incremental (streaming bytes build DOM progressively).',
          'CSS is render-blocking: the browser waits for critical CSSOM to prevent Flash of Unstyled Content (FOUC).',
        ],
        exampleBadge: 'HTML → DOM · CSS → CSSOM',
      },
      {
        id: 'js-v8',
        title: 'Stage 3: JavaScript Execution (V8 Engine)',
        subtitle: 'Parser-Blocking vs. defer/async · Dynamic API Fetch',
        explanation:
          'When encountering a synchronous <script> tag, parsing pauses while the JS engine (e.g., Chrome V8) parses, JIT-compiles, and executes code—potentially mutating the DOM or issuing async fetch()/AJAX API calls.',
        mechanics: [
          'Use `defer` or `type="module"` so scripts download in parallel without blocking initial HTML parsing.',
          'Long JS tasks (>50ms) block the main thread and degrade Interaction to Next Paint (INP).',
        ],
        exampleBadge: 'V8 Engine · async / defer',
      },
      {
        id: 'render-layout-paint',
        title: 'Stages 4–6: Render Tree → Layout (Reflow) → Paint & Composite',
        subtitle: 'Visible Nodes Only · (x, y, w, h) Geometry · 60–120 FPS GPU Layers',
        explanation:
          'The browser merges DOM + CSSOM into a Render Tree containing only visible elements (dropping <head> and display:none), calculates exact pixel box geometry in Layout, rasterizes pixels in Paint, and composites GPU layers onto your screen.',
        mechanics: [
          'Layout (Reflow) recomputes geometry when dimensions/viewport change—avoid reading offsetHeight right after DOM writes (layout thrashing).',
          'Animating compositor-only properties (`transform`, `opacity`) skips Layout and Paint for silky 60–120 FPS motion.',
        ],
        exampleBadge: 'Render Tree → Layout → 60–120 FPS Paint',
      },
    ],
    mermaidTitle: 'Part 4: Browser Critical Rendering Path (HTML Bytes to 60–120 FPS Pixels)',
    mermaidSubtitle:
      'HTML and CSS build DOM and CSSOM, V8 executes scripts, visible nodes form the Render Tree, Layout computes coordinates, and GPU Compositing paints pixels.',
    mermaidCode: `flowchart LR
  HTML["HTML Bytes"] --> DOM["1. DOM Tree"]
  CSS["CSS Bytes"] --> CSSOM["2. CSSOM Tree"]
  JS["JS Bundle (V8)"] -->|"Mutate / Fetch"| DOM
  DOM --> RT["4. Render Tree (Visible Only)"]
  CSSOM --> RT
  RT --> LAY["5. Layout / Reflow (x, y, w, h)"]
  LAY --> PAINT["6. Paint & GPU Composite (60-120 FPS)"]`,
  },
  {
    id: 'part-5-ai-web',
    partNumber: 5,
    title: 'Part 5: How AI Powers Every Layer of the Modern Web',
    shortTitle: '5. AI-Powered Web',
    latencySlice: 'Embedded Across All Layers',
    summary:
      'Modern AI operates across the entire web stack—transforming exact keyword search into semantic vector matching, 10 blue links into RAG AI Overviews, static firewalls into ML anomaly detection, and static pages into real-time deep-learning recommendations.',
    concepts: [
      {
        id: 'ai-semantic-search',
        title: 'Semantic Vector Search (RankBrain · BERT · MUM)',
        subtitle: 'Multi-Dimensional Embeddings Instead of Exact Keywords',
        explanation:
          'Encoder transformers project queries and documents into high-dimensional vector spaces so searches match user intent, synonyms, and multi-hop context even when exact query strings never appear on the page.',
        mechanics: [
          'Hybrid retrieval blends BM25 inverted-index precision with cosine-similarity dense embeddings.',
          'Multilingual/multimodal models (MUM) transfer knowledge across languages and images.',
        ],
        exampleBadge: 'Cosine Similarity + BM25 Hybrid',
      },
      {
        id: 'ai-overviews-rag',
        title: 'Generative AI Overviews & RAG Synthesis',
        subtitle: 'Retrieve Top Indexed Sources → Grounded Cited LLM Answer',
        explanation:
          'Rather than returning only 10 blue links, Retrieval-Augmented Generation pulls top-ranked indexed passages and synthesizes a concise, directly cited answer above organic results.',
        mechanics: [
          'Strict grounding checks verify claims against retrieved passages to suppress hallucinations.',
          'Latency budgets use distilled/speculative decoding so overviews stream in parallel with organic links.',
        ],
        exampleBadge: 'RAG Pipeline · Cited Synthesis',
      },
      {
        id: 'ai-edge-security',
        title: 'Edge Security & Real-Time ML Anomaly Detection',
        subtitle: 'Zero-Day DDoS · Credential Stuffing · Bot Fingerprinting',
        explanation:
          'Instead of brittle static IP blocklists, CDN and Load Balancer edges score request telemetry (TLS JA3/JA4 fingerprints, velocity, navigation entropy) with low-latency ML models to halt zero-day attacks automatically.',
        mechanics: [
          'Adapts dynamically to rotating residential botnets without blocking legitimate users.',
          'Combines automated adaptive rate limiting with invisible proof-of-work/turnstile challenges.',
        ],
        exampleBadge: 'Real-Time Edge ML WAF',
      },
      {
        id: 'ai-recsys',
        title: 'Deep Learning Recommendation & Personalization',
        subtitle: 'Candidate Retrieval → Multi-Tower Ranking → Live Clickstream',
        explanation:
          'Platforms like YouTube, Netflix, and Amazon embed user clickstreams and item catalogs in real time to personalize homepages, feeds, and next-item rankings per session.',
        mechanics: [
          'Two-tower neural retrieval narrows millions of items to hundreds in <15ms via ANN vector search.',
          'Multi-objective rankers balance engagement, freshness, diversity, and long-term user satisfaction.',
        ],
        exampleBadge: 'Two-Tower ANN + Live Clickstream',
      },
    ],
    mermaidTitle: 'Part 5: AI Embedded Across Search, Edge Security & Personalization',
    mermaidSubtitle:
      'Every tier of the modern web augments classical deterministic systems with real-time ML/LLM intelligence.',
    mermaidCode: `flowchart TD
  REQ["User Request / Query"] --> SEC["Edge ML Anomaly Detection (Zero-Day DDoS / Bots)"]
  SEC --> SEM["Semantic Vector Search (BERT / MUM / Hybrid)"]
  SEM --> RAG["RAG Generative AI Overview (Cited LLM Synthesis)"]
  SEC --> REC["Real-Time Deep Learning RecSys (Two-Tower + Clickstream)"]
  RAG --> UX["Personalized, Grounded Web Experience"]
  REC --> UX`,
  },
];

export const AI_WEB_COMPARISON_ROWS: AiWebLayerRow[] = [
  {
    layer: 'Search Matching',
    traditional: 'Exact keyword matching ("best shoes" only matches literal "best shoes").',
    modernAi:
      'Vector Embeddings & Semantic Search: Text maps into multi-dimensional vectors (RankBrain, BERT, MUM) capturing intent, synonyms, and context.',
    productionExamples: 'Google Search (BERT/MUM), Hybrid BM25 + HNSW vector search',
  },
  {
    layer: 'Search Results',
    traditional: 'A static vertical list of 10 blue links requiring manual clicking and synthesis.',
    modernAi:
      'Generative AI Overviews & RAG: Retrieves top indexed passages and uses LLMs to synthesize a direct, source-cited answer at the top.',
    productionExamples: 'Google AI Overviews, Perplexity, Enterprise Agentic RAG',
  },
  {
    layer: 'Web Security & Routing',
    traditional: 'Static firewall rules blocking manually curated bad IP addresses.',
    modernAi:
      'Real-Time ML Anomaly Detection: Scores request patterns at CDN/LB edges to stop zero-day DDoS, credential stuffing, and headless scraping bots.',
    productionExamples: 'Cloud Armor Adaptive Protection, AWS WAF Bot Control, Cloudflare ML',
  },
  {
    layer: 'User Experience',
    traditional: 'Every visitor receives the exact same static homepage and navigation order.',
    modernAi:
      'Deep Learning Recommendation Engines: Predict what each user wants to watch, read, or buy next from real-time clickstreams and embeddings.',
    productionExamples: 'YouTube Home, Netflix Rows, Amazon Real-Time Product Feeds',
  },
];

export const CRP_6_STAGES: CrpStageSpec[] = [
  {
    step: 1,
    name: 'DOM Construction',
    input: 'Raw HTML byte stream',
    output: 'Document Object Model (DOM Tree)',
    engine: 'HTML Tokenizer & Tree Builder',
    detail: 'Parses HTML tags (<div>, <h1>, <p>) top-to-bottom into parent-child node objects in memory.',
    bottleneckRisk: 'Overly deep DOM trees (>1,500 nodes) slow style recalculation and layout.',
  },
  {
    step: 2,
    name: 'CSSOM Construction',
    input: 'External & inline CSS rules',
    output: 'CSS Object Model (CSSOM Tree)',
    engine: 'CSS Parser & Cascade Resolver',
    detail: 'Resolves selectors, specificity, media queries, and inherited typography/colors.',
    bottleneckRisk: 'Render-blocking stylesheets delay First Contentful Paint (FCP) until downloaded.',
  },
  {
    step: 3,
    name: 'JavaScript Execution',
    input: '<script> tags & ES modules',
    output: 'DOM/CSSOM mutations + async fetch() data',
    engine: 'V8 / SpiderMonkey / JavaScriptCore',
    detail: 'Executes interactive logic, hydrates UI frameworks, and fetches dynamic JSON over APIs.',
    bottleneckRisk: 'Synchronous <script> blocks HTML parsing; long >50ms tasks freeze user clicks (INP).',
  },
  {
    step: 4,
    name: 'Render Tree Assembly',
    input: 'DOM Tree + CSSOM Tree',
    output: 'Visible Render Tree',
    engine: 'Blink / Gecko / WebKit Style Engine',
    detail: 'Combines only visible elements with computed styles—omitting <head>, <script>, and display:none.',
    bottleneckRisk: 'Complex universal CSS selectors and huge unused CSS bundles increase style calc time.',
  },
  {
    step: 5,
    name: 'Layout (Reflow)',
    input: 'Render Tree + Viewport Size',
    output: 'Exact (x, y, width, height) Box Geometry',
    engine: 'LayoutNG / Box Layout Engine',
    detail: 'Computes pixel coordinates and dimensions for every visible box, flex item, and grid track.',
    bottleneckRisk: 'Missing image width/height causes Cumulative Layout Shift (CLS); interleaved DOM reads/writes trigger thrashing.',
  },
  {
    step: 6,
    name: 'Paint & Composite',
    input: 'Positioned Boxes & GPU Layers',
    output: 'Rasterized Screen Pixels (60–120 FPS)',
    engine: 'Skia Rasterizer + GPU Compositor',
    detail: 'Fills text, colors, borders, and shadows onto layers and composites them on the GPU every 8.3–16.6ms.',
    bottleneckRisk: 'Animating top/left/width forces full reflow+repaint; stick to transform/opacity for GPU compositing.',
  },
];

export const BENGALURU_WEATHER_WALKTHROUGH: WalkthroughHop[] = [
  {
    id: 'hop-1-dns',
    stageNumber: 1,
    phase: '1. DNS & Connection',
    title: 'DNS Lookup for google.com',
    durationMs: 14,
    cumulativeMs: 14,
    actor: 'Chrome → OS → ISP Resolver',
    summary: 'Chrome checks its local DNS cache, hits the ISP recursive resolver in Bengaluru, and receives an Anycast IP.',
    wireInspect: 'DNS QUERY A google.com  →  142.250.190.46 (TTL 300s · Local PoP)',
  },
  {
    id: 'hop-2-tcp-tls',
    stageNumber: 2,
    phase: '1. DNS & Connection',
    title: 'TCP 3-Way + TLS 1.3 Handshake',
    durationMs: 38,
    cumulativeMs: 52,
    actor: 'Browser ↔ Google Edge PoP',
    summary: 'Establishes reliable packet sequence numbers (SYN/SYN-ACK/ACK), validates X.509 cert, and negotiates AES-256-GCM keys.',
    wireInspect: 'SYN → SYN-ACK → ACK | TLS 1.3 ClientHello → Finished (Encrypted Channel Ready)',
  },
  {
    id: 'hop-3-ai-intent',
    stageNumber: 3,
    phase: '2. AI Search',
    title: 'NLP Intent & Entity Recognition',
    durationMs: 42,
    cumulativeMs: 94,
    actor: 'Google Search NLP (BERT / MUM)',
    summary: 'Recognizes "weather" as a live real-time intent and "Bengaluru" as a geo-entity, triggering live meteorological feeds alongside organic ranking.',
    wireInspect: 'Intent: LIVE_WEATHER (0.99) · Entity: Bengaluru, IN (12.97°N, 77.59°E)',
  },
  {
    id: 'hop-4-serp-rag',
    stageNumber: 4,
    phase: '2. AI Search',
    title: 'Instant Widget + Ranked Organic Results',
    durationMs: 54,
    cumulativeMs: 148,
    actor: 'Inverted Index + Ranker + SERP',
    summary: 'Intersects posting lists, scores E-E-A-T + freshness + local relevance, and streams the live Bengaluru weather card plus ranked links.',
    wireInspect: 'HTTP/3 200 OK · Live Widget (27°C Partly Cloudy) + 10 Ranked Forecast Sites',
  },
  {
    id: 'hop-5-cdn-edge',
    stageNumber: 5,
    phase: '3. Click & Forward',
    title: 'Click Result → Bengaluru CDN Edge PoP',
    durationMs: 28,
    cumulativeMs: 176,
    actor: 'Browser → CloudFront / Cloud CDN (BLR)',
    summary: 'You click a forecast site. Static CSS, weather SVG icons, and JS bundles serve straight from the local Bengaluru CDN PoP.',
    wireInspect: 'GET /assets/weather-ui.css → 200 OK (x-cache: HIT from blr50-edge · 11ms)',
  },
  {
    id: 'hop-6-lb-redis',
    stageNumber: 6,
    phase: '3. Click & Forward',
    title: 'WAF Load Balancer → Microservice → Redis',
    durationMs: 62,
    cumulativeMs: 238,
    actor: 'WAF/LB → Node/Python API → Redis Cache',
    summary: 'Dynamic 7-day forecast request passes WAF anomaly checks, hits an app replica, and reads pre-computed Bengaluru JSON from Redis in <1ms.',
    wireInspect: 'GET /api/forecast?city=bengaluru → Redis GET weather:blr (HIT 0.8ms) → HTTP 200 JSON',
  },
  {
    id: 'hop-7-dom-cssom',
    stageNumber: 7,
    phase: '4. Browser Render',
    title: 'DOM + CSSOM + V8 Hydration',
    durationMs: 96,
    cumulativeMs: 334,
    actor: 'Browser HTML/CSS Parsers + V8 Engine',
    summary: 'Chrome parses HTML into the DOM, resolves CSS rules into the CSSOM, and hydrates the 7-day interactive forecast component with API JSON.',
    wireInspect: 'DOMContentLoaded: 312ms · Render Tree: 184 visible nodes (<head> & hidden pruned)',
  },
  {
    id: 'hop-8-paint',
    stageNumber: 8,
    phase: '4. Browser Render',
    title: 'Layout Geometry & 60–120 FPS GPU Paint',
    durationMs: 104,
    cumulativeMs: 438,
    actor: 'Layout Engine + Skia + GPU Compositor',
    summary: 'Computes exact (x, y, w, h) coordinates for the 7-day forecast cards, paints pixels, and composites onto your display—under the 500ms budget.',
    wireInspect: 'LCP: 438ms · CLS: 0.00 · Composited at 60 FPS (< 500ms End-to-End Target Met)',
  },
];

export const INVERTED_INDEX_CORPUS: InvertedIndexDoc[] = [
  {
    docId: 'Doc-01',
    title: 'Bengaluru 7-Day Weather Forecast & AQI',
    url: 'forecast.example.in/bengaluru',
    tokens: ['weather', 'bengaluru', 'forecast', 'rain', 'temperature', 'humidity', 'aqi'],
    semanticTags: ['bangalore', 'climate', 'monsoon', 'karnataka', 'today', 'celsius'],
    snippet: 'Live Bengaluru meteorological forecast updated every 15 minutes from IMD sensors.',
  },
  {
    docId: 'Doc-02',
    title: 'Best Running Shoes & Marathon Sneakers 2026',
    url: 'runners.example.com/best-shoes',
    tokens: ['best', 'running', 'shoes', 'marathon', 'sneakers', 'cushioning', 'buy'],
    semanticTags: ['footwear', 'jogging', 'athletic', 'trainers', 'lightweight', 'review'],
    snippet: 'Lab-tested cushioning and durability rankings for road running footwear and trainers.',
  },
  {
    docId: 'Doc-03',
    title: 'TCP 3-Way Handshake & TLS 1.3 Packet Guide',
    url: 'netinternals.example.dev/tcp-tls',
    tokens: ['tcp', 'handshake', 'syn', 'ack', 'tls', 'https', 'packets', 'dns'],
    semanticTags: ['networking', 'encryption', 'ssl', 'latency', 'sockets', 'security'],
    snippet: 'Deep dive into SYN/SYN-ACK/ACK sequence numbers, congestion control, and HTTPS keys.',
  },
  {
    docId: 'Doc-04',
    title: 'Chrome Critical Rendering Path & Core Web Vitals',
    url: 'webperf.example.dev/crp-rendering',
    tokens: ['browser', 'dom', 'cssom', 'render', 'layout', 'reflow', 'paint', 'v8'],
    semanticTags: ['performance', 'lcp', 'cls', 'fps', 'pixels', 'frontend', 'devtools'],
    snippet: 'How Chrome transforms HTML, CSS, and JavaScript into 120 FPS composited screen frames.',
  },
];

export const HANDS_ON_ZOOM_LABS: HandsOnZoomLab[] = [
  {
    id: 'lab-networking',
    title: '1. Networking & Protocols Lab (Live DNS, TCP & TLS Inspection)',
    shortTitle: 'Networking & Protocols',
    focusLayer: 'Part 1 · Physical, DNS, TCP & TLS',
    summary:
      'Inspect the real DNS delegation tree, measure exact DNS/TCP/TLS/TTFB milliseconds, and verify TLS 1.3 cipher suites right from your terminal.',
    keyInsights: [
      '`dig +trace` walks the exact Root → .com TLD → Authoritative nameserver delegation path.',
      '`curl -w` prints per-stage timing breakdown so you can tell whether latency came from DNS, TLS, or slow backend SQL.',
      '`openssl s_client` reveals the negotiated TLS 1.3 protocol, cipher suite, and certificate chain.',
    ],
    language: 'bash',
    codeTitle: 'Live DNS Trace, HTTP Timing Waterfall & TLS Certificate Inspection',
    code: `# 1. Walk the full DNS hierarchy (Root -> .com TLD -> Authoritative)
dig +trace google.com

# 2. Measure exact DNS, TCP, TLS, and Server TTFB latency in milliseconds
curl -s -o /dev/null -w "\\
  DNS Lookup:    %{time_namelookup}s\\n\\
  TCP Connect:   %{time_connect}s\\n\\
  TLS Handshake: %{time_appconnect}s\\n\\
  TTFB (Server): %{time_starttransfer}s\\n\\
  Total Time:    %{time_total}s\\n" https://google.com

# 3. Inspect TLS 1.3 handshake, X.509 cert chain & negotiated cipher
openssl s_client -connect google.com:443 -servername google.com -tls1_3 < /dev/null | head -n 25`,
  },
  {
    id: 'lab-backend-proxy',
    title: '2. Backend & System Design Lab (Reverse Proxy + Redis Cache-Aside)',
    shortTitle: 'Backend & Cache Flow',
    focusLayer: 'Part 3 · Reverse Proxy, Load Balancer, Redis & DB',
    summary:
      'Minimal production pattern showing an Nginx reverse proxy/load balancer forwarding dynamic traffic to a Node.js API backed by Redis cache-aside and PostgreSQL.',
    keyInsights: [
      'Static assets set immutable `Cache-Control` headers so CDN PoPs absorb 90%+ of traffic.',
      'Cache-Aside checks Redis first (<1ms) and populates with a 60s TTL on miss to protect PostgreSQL.',
      'Reverse proxy strips internal host details and enforces per-IP rate limits at the edge.',
    ],
    language: 'typescript',
    codeTitle: 'Express API with Redis Cache-Aside & PostgreSQL Fallback',
    code: `import express from 'express';
import { createClient } from 'redis';
import { Pool } from 'pg';

const app = express();
const redis = createClient({ url: process.env.REDIS_URL });
const db = new Pool({ connectionString: process.env.DATABASE_URL });

app.get('/api/forecast/:city', async (req, res) => {
  const city = req.params.city.toLowerCase().replace(/[^a-z-]/g, '');
  const cacheKey = \`weather:\${city}\`;

  // 1. Sub-millisecond Redis Cache Check
  const cached = await redis.get(cacheKey);
  if (cached) {
    res.set('X-Cache', 'HIT');
    res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
    return res.json(JSON.parse(cached));
  }

  // 2. Cache Miss -> Query Primary PostgreSQL
  const { rows } = await db.query(
    'SELECT city, temp_c, condition, updated_at FROM forecasts WHERE city = $1 LIMIT 1',
    [city]
  );
  if (!rows[0]) return res.status(404).json({ error: 'City not found' });

  // 3. Populate Redis with 60s TTL so concurrent users hit memory
  await redis.setEx(cacheKey, 60, JSON.stringify(rows[0]));
  res.set('X-Cache', 'MISS');
  return res.json(rows[0]);
});`,
  },
  {
    id: 'lab-ai-search-rag',
    title: '3. AI Search Internals Lab (Inverted Index + Vector Embeddings + RAG)',
    shortTitle: 'AI Search & RAG',
    focusLayer: 'Parts 2 & 5 · Crawling, Inverted Index, Semantic Vectors & RAG',
    summary:
      'Clean Python implementation showing how modern search combines an Inverted Index with cosine-similarity vector embeddings and a grounded RAG prompt.',
    keyInsights: [
      'Inverted Index gives O(1) keyword posting-list lookup; dense vectors catch synonyms like "sneakers" ↔ "running shoes".',
      'Reciprocal Rank Fusion (RRF) merges lexical and semantic rankings cleanly without fragile score calibration.',
      'RAG injects only top-k verified passages into the LLM context with mandatory inline source citations.',
    ],
    language: 'python',
    codeTitle: 'Hybrid Inverted Index + Vector Cosine Search + Grounded RAG (Python)',
    code: `from collections import defaultdict
import numpy as np

# 1. Build a Classic Inverted Index: word -> set of doc_ids
docs = {
    "doc1": "Bengaluru weather forecast 27C partly cloudy with light evening rain",
    "doc2": "Best cushioned running shoes and marathon trainers for road athletes",
    "doc3": "TCP 3-way handshake SYN SYN-ACK ACK and TLS 1.3 HTTPS encryption",
}
inverted_index = defaultdict(set)
for doc_id, text in docs.items():
    for token in text.lower().split():
        inverted_index[token].add(doc_id)

def lexical_search(query: str) -> set[str]:
    terms = query.lower().split()
    hits = [inverted_index[t] for t in terms if t in inverted_index]
    return set.union(*hits) if hits else set()

# 2. Vector Cosine Similarity (Dense Embeddings from BERT / text-embedding model)
def cosine_similarity(a: np.ndarray, b: np.ndarray) -> float:
    return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9))

# 3. Grounded RAG Synthesis Prompt (Top-K Hybrid Context)
def build_rag_prompt(query: str, top_docs: list[tuple[str, str]]) -> str:
    context = "\\n".join(f"[{doc_id}] {text}" for doc_id, text in top_docs)
    return (
        f"Answer strictly from the cited sources below. Cite [doc_id].\\n\\n"
        f"Sources:\\n{context}\\n\\nQuestion: {query}"
    )`,
  },
  {
    id: 'lab-browser-crp',
    title: '4. Browser Internals Lab (Critical Rendering Path & 120 FPS Optimization)',
    shortTitle: 'Browser CRP & DevTools',
    focusLayer: 'Part 4 · DOM, CSSOM, Layout Reflow & GPU Compositing',
    summary:
      'Eliminate layout thrashing, render-blocking scripts, and janky animations so pages render inside <500ms LCP and maintain smooth 60–120 FPS frames.',
    keyInsights: [
      'Never interleave layout reads (`el.offsetHeight`) with DOM style writes inside a loop—batch reads first, then writes.',
      'Animate `transform` and `opacity` instead of `top`/`left`/`width` to stay strictly on the GPU compositor thread.',
      'Add explicit `width`/`height` on media and `defer` on non-critical scripts to hit 0.00 CLS and fast FCP.',
    ],
    language: 'typescript',
    codeTitle: 'Fixing Layout Thrashing & Enforcing Compositor-Only 120 FPS Animations',
    code: `// BAD: Layout Thrashing (forces synchronous Reflow on EVERY loop iteration)
function moveCardsSlow(cards: HTMLElement[]) {
  for (const card of cards) {
    const h = card.offsetHeight;          // Forces Layout calculation
    card.style.top = \`\${h + 12}px\`;       // Invalidates Layout again!
  }
}

// GOOD: Batch DOM reads first, then apply GPU compositor-only transforms
function moveCardsFast(cards: HTMLElement[]) {
  // Phase 1: Batch all layout reads together (1 reflow max)
  const heights = cards.map((card) => card.offsetHeight);

  // Phase 2: Apply writes in requestAnimationFrame using GPU transform
  requestAnimationFrame(() => {
    cards.forEach((card, i) => {
      card.style.transform = \`translate3d(0, \${heights[i] + 12}px, 0)\`;
      card.style.opacity = '1';
    });
  });
}`,
  },
];
