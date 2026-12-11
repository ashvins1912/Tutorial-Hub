import type { NetworkModuleId } from './computerNetworkingMasteryData';
import type {
  AdvancedInternalPoint,
  MaturityApproach,
  ProductionPitfall,
} from './springAi2AdvancedDepthData';

export interface NetworkModuleAdvancedDepth {
  updated2026Standard: string;
  goodBetterBest: [MaturityApproach, MaturityApproach, MaturityApproach];
  advancedInternals: AdvancedInternalPoint[];
  productionPitfalls: ProductionPitfall[];
}

export const NETWORKING_ADVANCED_DEPTH: Record<NetworkModuleId, NetworkModuleAdvancedDepth> = {
  'net-01-internet-backbone': {
    updated2026Standard:
      '2026 Standard: Multi-Homed BGP Anycast + Regional IXP Peering + RPKI Route Origin Validation (ROV) + Cloud Private Optical Backbones (Google/AWS/Cloudflare).',
    goodBetterBest: [
      {
        tier: 'good',
        badgeLabel: 'Good · Single-Region App',
        headline: 'Single Cloud Region + Default Public Internet Routing',
        architecture: 'Application hosted in one cloud region (e.g., ap-south-1) using default ISP transit with a single public IP.',
        springImplementation: 'Standard DNS A/AAAA record -> Cloud Load Balancer -> Regional App Servers.',
        metricsAndSlo: 'Global RTT: 180–320ms for distant users · Single-region blast radius',
        whenToUse: 'Regional MVPs, internal dashboards, and early-stage SaaS.',
        tradeoff: 'Subsea fiber cuts or regional ISP congestion immediately spike latency for remote users.',
      },
      {
        tier: 'better',
        badgeLabel: 'Better · Production Global App',
        headline: 'Global Anycast CDN Edge + Cloud Premium Tier Backbone Routing',
        architecture: 'Terminate TLS at the nearest Anycast Edge PoP (within ~15ms of user), then carry traffic across the cloud provider’s private global fiber WAN to origin.',
        springImplementation: 'Cloudflare / CloudFront / GCP Global Anycast Load Balancer + HTTP/3 QUIC termination at edge + persistent keep-alive origin pools.',
        metricsAndSlo: '40%–65% lower global TTFB · absorbs L3/L4 floods at 300+ edge PoPs',
        whenToUse: 'Consumer web apps, e-commerce, APIs, and SaaS serving multiple continents.',
        tradeoff: 'Dynamic uncacheable writes still traverse origin RTT unless read replicas exist.',
      },
      {
        tier: 'best',
        badgeLabel: 'Best · Staff / Hyperscale',
        headline: 'Multi-Region Active-Active Anycast + Direct IXP Peering + Automated BGP Failover',
        architecture: 'Active-active regional compute + Anycast ingress + latency-based GeoDNS health checks + RPKI-signed BGP prefixes + private optical interconnect (Direct Connect / Dedicated Interconnect).',
        springImplementation: 'Multi-region EKS/GKE + CockroachDB/Spanner/Aurora Global + automated synthetic RUM routing failover in <15s.',
        metricsAndSlo: '99.995% availability · <50ms p95 edge latency worldwide · zero manual failover on subsea fiber cut',
        whenToUse: 'Global payments, real-time collaboration, ad-tech, and mission-critical consumer platforms.',
        tradeoff: 'Requires active-active data replication discipline and continuous chaos failover drills.',
      },
    ],
    advancedInternals: [
      {
        title: 'Cold-Potato vs. Hot-Potato Inter-AS Routing',
        mechanism:
          'Cheap ISPs use Hot-Potato routing (dumping your packets onto the neighbor AS at the earliest exit to save backbone cost). Hyperscalers use Cold-Potato routing—carrying packets across their own uncongested private fiber all the way to the user’s metro IXP.',
        impact: 'Cold-potato routing eliminates unpredictable transit jitter and packet loss across continents.',
      },
      {
        title: 'Speed-of-Light Refractive Index Physics in Fiber',
        mechanism:
          'Light in silica glass fiber slows to c / 1.47 ≈ 204,000 km/s. Mumbai to Frankfurt (~6,500 km fiber path) has an irreducible physical floor of ~64ms RTT before router serialization or TLS overhead.',
        impact: 'You cannot optimize physics with faster CPUs—only edge termination, fewer RTT handshakes (QUIC/TLS 1.3), and regional replicas reduce global latency.',
      },
    ],
    productionPitfalls: [
      {
        symptom: 'Users in India experience 280ms latency to a Mumbai server because traffic detours through Europe.',
        rootCause: 'Local ISP does not peer at Mumbai IXP (NIXI) or origin lacks regional Anycast PoPs.',
        fix: 'Front the origin with an Anycast CDN/Edge network that peers directly at local Indian IXPs.',
      },
    ],
  },
  'net-02-lan-man-wan-vlan': {
    updated2026Standard:
      '2026 Standard: Wi-Fi 7 (802.11be Multi-Link Operation) · 2.5G/10GbE Multi-Gig LAN · EVPN-VXLAN Leaf-Spine Fabrics · Identity-Driven SD-WAN & SASE.',
    goodBetterBest: [
      {
        tier: 'good',
        badgeLabel: 'Good · Flat Office / Small LAN',
        headline: 'Single Unsegmented LAN Subnet + Static ISP Router',
        architecture: 'All laptops, printers, IoT cameras, and guest phones share one 192.168.1.0/24 broadcast domain.',
        springImplementation: 'Single DHCP pool on ISP router with WPA3-Personal Wi-Fi.',
        metricsAndSlo: 'Zero switch config · Fast setup for <30 devices',
        whenToUse: 'Home offices and tiny teams without compliance obligations.',
        tradeoff: 'One compromised IoT printer can ARP-spoof or laterally scan every engineering laptop.',
      },
      {
        tier: 'better',
        badgeLabel: 'Better · Enterprise Campus',
        headline: '802.1Q VLAN Segmentation + 802.1X NAC + Dual-ISP SD-WAN',
        architecture: 'Separate VLANs for Corp (VLAN 10), Guest (VLAN 20), IoT/Printers (VLAN 30), and Servers (VLAN 40) with stateful inter-VLAN firewall rules and active-active fiber + 5G SD-WAN.',
        springImplementation: 'Managed L2/L3 switches with 802.1Q trunks, RADIUS/802.1X certificate auth, and SD-WAN app-aware path steering.',
        metricsAndSlo: 'Zero broadcast storms · automatic <1s failover on primary fiber cut · lateral movement blocked',
        whenToUse: 'Mid-to-large corporate offices, hospitals, and SOC2/ISO-27001 environments.',
        tradeoff: 'Requires maintaining switch port VLAN assignments and RADIUS certificates.',
      },
      {
        tier: 'best',
        badgeLabel: 'Best · Staff / Cloud-Native Fabric',
        headline: 'Leaf-Spine EVPN-VXLAN + Microsegmented Zero-Trust LAN + Cloud SASE',
        architecture: 'Data centers replace Spanning Tree (STP) with L3 ECMP Leaf-Spine + EVPN-VXLAN overlays; offices treat the corporate Wi-Fi/LAN as untrusted ("like a coffee shop") enforcing identity-based SASE/ZTNA per app.',
        springImplementation: 'BGP EVPN Leaf-Spine (Arista/SONiC) + Cilium eBPF host microsegmentation + Wi-Fi 7 MLO + SASE edge.',
        metricsAndSlo: 'Zero blocked STP links (100% bisection bandwidth) · zero implicit LAN trust',
        whenToUse: 'Data centers, Kubernetes bare-metal clusters, and distributed zero-trust enterprises.',
        tradeoff: 'Higher initial engineering rigor for BGP EVPN underlay automation.',
      },
    ],
    advancedInternals: [
      {
        title: 'Why Data Centers Abandoned Spanning Tree (STP) for Leaf-Spine EVPN-VXLAN',
        mechanism:
          'Classic STP disables redundant links to prevent L2 broadcast loops, wasting 50% of expensive fiber capacity. Leaf-Spine runs L3 BGP ECMP across every link simultaneously, encapsulating L2/L3 tenant segments inside UDP VXLAN tunnels.',
        impact: 'Doubles usable fabric bandwidth and gives deterministic 2-hop east-west latency between any two servers.',
      },
      {
        title: 'Wi-Fi 7 (802.11be) Multi-Link Operation (MLO)',
        mechanism:
          'Unlike Wi-Fi 6 which binds a client to a single 5 GHz or 6 GHz channel, Wi-Fi 7 MLO simultaneously aggregates 5 GHz + 6 GHz channels for sub-5ms jitter and seamless roaming.',
        impact: 'Eliminates Wi-Fi micro-stutters on real-time video, cloud IDEs, and AR/VR workloads.',
      },
    ],
    productionPitfalls: [
      {
        symptom: 'Large packets hang across a VXLAN/SD-WAN/VPN link while tiny pings succeed (PMTU Black Hole).',
        rootCause: '50-byte VXLAN or 60-byte WireGuard outer headers push 1,500-byte frames over MTU while a firewall silently drops ICMP Fragmentation Needed packets.',
        fix: 'Never drop ICMP Type 3 Code 4 (IPv4) or ICMPv6 Type 2 (Packet Too Big), and enable TCP MSS clamping on tunnel interfaces.',
      },
    ],
  },
  'net-03-osi-tcpip-arp': {
    updated2026Standard:
      '2026 Standard: Kernel Bypass (eBPF / XDP / DPDK) · NIC Offloads (TSO/GSO/RSS) · IPv6 Neighbor Discovery (NDP) Replacing Legacy ARP.',
    goodBetterBest: [
      {
        tier: 'good',
        badgeLabel: 'Good · Standard Linux Stack',
        headline: 'Default Kernel TCP/IP Socket Path',
        architecture: 'Packets traverse NIC -> IRQ -> NAPI -> sk_buff allocation -> Linux IP/TCP stack -> epoll userspace copy.',
        springImplementation: 'Standard Linux sysctls + Java/Go/Node epoll event loops.',
        metricsAndSlo: 'Cleanly handles 50k–150k RPS per modern server',
        whenToUse: '95% of web applications and standard microservices.',
        tradeoff: 'Per-packet kernel memory allocations and context switches bottleneck at >1M packets/sec.',
      },
      {
        tier: 'better',
        badgeLabel: 'Better · High-Throughput Production',
        headline: 'RSS Multi-Queue NIC Pinning + TSO/GRO Offloads + io_uring',
        architecture: 'Spread incoming flow hashes across all CPU cores (RSS), coalesce packets in hardware (GRO/TSO), and batch syscalls with Linux io_uring.',
        springImplementation: 'ethtool RSS tuning + irqbalance / NUMA pinning + Netty io_uring transport.',
        metricsAndSlo: '3x–5x packet throughput · 40% lower CPU usage under heavy TLS/HTTP load',
        whenToUse: 'High-traffic API gateways, reverse proxies, Kafka brokers, and Redis clusters.',
        tradeoff: 'Requires careful NUMA topology verification on bare-metal/large cloud instances.',
      },
      {
        tier: 'best',
        badgeLabel: 'Best · Staff / Wire-Speed Systems',
        headline: 'eBPF / XDP Driver-Level Processing & DPDK Kernel Bypass',
        architecture: 'XDP drops DDoS packets or forwards L4 load-balanced traffic right inside the NIC driver BEFORE Linux even allocates an sk_buff; ultra-low-latency trading uses DPDK/Solarflare OpenOnload.',
        springImplementation: 'Cilium eBPF XDP (Kubernetes Service LB & DDoS drop) or Katran XDP load balancer.',
        metricsAndSlo: '20M–40M+ packets/sec per core · sub-microsecond forwarding jitter',
        whenToUse: 'Edge load balancers (Cloudflare/Meta Katran), DDoS mitigation, and HFT/exchange gateways.',
        tradeoff: 'Complex eBPF verifier constraints and specialized observability tooling.',
      },
    ],
    advancedInternals: [
      {
        title: 'ARP Cache Exhaustion & IPv6 NDP (RFC 4861)',
        mechanism:
          'In massive L2 subnets (>1,024 hosts), default Linux gc_thresh3=1024 overflows the ARP neighbor table, silently dropping outbound packets with "neighbor table overflow". IPv6 replaces broadcast ARP with multicast ICMPv6 Neighbor Discovery.',
        impact: 'Tune net.ipv4.neigh.default.gc_thresh3 on dense Kubernetes nodes and prefer L3 routed pods.',
      },
    ],
    productionPitfalls: [
      {
        symptom: 'Random 1-second connection stalls between Kubernetes pods on the same VPC.',
        rootCause: 'Linux conntrack table full (nf_conntrack: table full, dropping packet) or ARP neighbor cache eviction.',
        fix: 'Monitor node_nf_conntrack_entries vs limit, raise nf_conntrack_max, or replace iptables kube-proxy with Cilium eBPF.',
      },
    ],
  },
  'net-04-ip-cidr-dhcp-nat': {
    updated2026Standard:
      '2026 Standard: Dual-Stack / IPv6-Mostly Enterprise Networks (RFC 8925 + NAT64/DNS64) · AWS/GCP IPAM Non-Overlapping CIDR Governance · CGNAT & Ephemeral Port Hygiene.',
    goodBetterBest: [
      {
        tier: 'good',
        badgeLabel: 'Good · Single VPC Setup',
        headline: 'Single 10.0.0.0/16 VPC + One NAT Gateway',
        architecture: 'Public subnets for ALB/NAT Gateway, private subnets for apps/DBs using RFC 1918 IPv4.',
        springImplementation: 'Terraform VPC module across 2–3 AZs with a single shared NAT Gateway.',
        metricsAndSlo: 'Low baseline NAT cost (~$32/mo) · Clean private isolation',
        whenToUse: 'Dev/staging environments and non-critical workloads.',
        tradeoff: 'Single AZ NAT outage breaks outbound internet for ALL AZs and incurs cross-AZ data fees.',
      },
      {
        tier: 'better',
        badgeLabel: 'Better · Production Cloud VPC',
        headline: 'Per-AZ NAT Gateways + VPC Gateway/Interface Endpoints + Centralized IPAM',
        architecture: 'One NAT Gateway per AZ for fault isolation, VPC Gateway Endpoints for S3/DynamoDB/GCS (0 NAT data-processing fees!), and centralized IPAM preventing CIDR overlaps before VPC peering.',
        springImplementation: 'AWS VPC IPAM / GCP VPC IP allocation + S3/ECR/Secrets Manager VPC Endpoints.',
        metricsAndSlo: 'AZ-independent resiliency · 60%–90% cut in NAT Gateway GB processing charges',
        whenToUse: 'Production AWS/GCP workloads pulling container images or streaming S3/GCS objects.',
        tradeoff: 'Still constrained by 55,000 ephemeral SNAT ports per NAT IP per destination.',
      },
      {
        tier: 'best',
        badgeLabel: 'Best · Staff / Enterprise Multi-Cloud',
        headline: 'Dual-Stack IPv6-First VPC + Egress-Only Internet Gateway + Zero-NAT Internal Mesh',
        architecture: 'Assign global /56 IPv6 blocks to VPCs and Kubernetes pods (eliminating RFC 1918 exhaustion and NAT Gateway bottlenecks entirely), using free Egress-Only Internet Gateways for outbound IPv6 and NAT64 only for legacy IPv4 APIs.',
        springImplementation: 'EKS/GKE IPv6 Dual-Stack clusters + AWS Egress-Only IGW + DNS64/NAT64 gateway.',
        metricsAndSlo: 'Unlimited pod IP scaling · $0 NAT Gateway charges for IPv6 traffic · zero CIDR peering conflicts',
        whenToUse: 'Large Kubernetes platforms (>10,000 pods), multi-region acquisitions, and cost-optimized clouds.',
        tradeoff: 'Requires auditing legacy third-party SaaS vendors that still lack IPv6 endpoints.',
      },
    ],
    advancedInternals: [
      {
        title: 'NAT Gateway SNAT Port Exhaustion Math (55,000-Port Ceiling)',
        mechanism:
          'A single NAT public IP maps outbound flows using (SrcIP, SrcPort, DstIP, DstPort, Proto). If 500 microservices open 120 concurrent connections each to the same external API IP (60,000 > 55,000), NAT silently drops SYN packets.',
        impact: 'Enable HTTP/2 multiplexing + connection pooling and attach multiple Elastic IPs (or move to IPv6) on high-egress NAT Gateways.',
      },
    ],
    productionPitfalls: [
      {
        symptom: 'Two acquired companies or staging/prod VPCs cannot peer because both used 10.0.0.0/16.',
        rootCause: 'No upfront CIDR IPAM plan; every team copied the default 10.0.0.0/16 tutorial.',
        fix: 'Allocate non-overlapping /16 blocks per region/environment via IPAM (e.g., 10.10.0.0/16 prod-us, 10.20.0.0/16 prod-ap) or bridge overlapping VPCs with PrivateLink.',
      },
    ],
  },
  'net-05-routing-ospf-bgp': {
    updated2026Standard:
      '2026 Standard: RPKI Route Origin Validation (ROV) + BGPsec / ASPA Anti-Leak Protection + BFD Sub-Second Failover + BGP ECMP in Kubernetes (Cilium/Calico).',
    goodBetterBest: [
      {
        tier: 'good',
        badgeLabel: 'Good · Small Network',
        headline: 'Static Routes & Default Gateway',
        architecture: 'Manually configured 0.0.0.0/0 default route on edge routers and cloud route tables.',
        springImplementation: 'Static VPC route table pointing 0.0.0.0/0 -> IGW/NAT.',
        metricsAndSlo: 'Simple mental model · Zero control-plane overhead',
        whenToUse: 'Small single-link branches and simple cloud VPCs.',
        tradeoff: 'Zero automatic rerouting when an upstream link fails.',
      },
      {
        tier: 'better',
        badgeLabel: 'Better · Enterprise Multi-Site',
        headline: 'OSPF Internal + Dual-Homed eBGP With BFD Sub-Second Detection',
        architecture: 'OSPF computes shortest paths internally; dual eBGP sessions to two independent ISPs with Bidirectional Forwarding Detection (BFD) dropping dead links in <300ms instead of waiting 90–180s for BGP hold timers.',
        springImplementation: 'FRRouting / Cisco / Cloud Router BGP + BFD (300ms intervals) + strict prefix-list filters.',
        metricsAndSlo: '<1s link failover · immune to single-ISP fiber cuts',
        whenToUse: 'Enterprise campuses, hybrid cloud Direct Connect / Cloud Interconnect links.',
        tradeoff: 'Misconfigured BGP export filters can accidentally leak internal prefixes.',
      },
      {
        tier: 'best',
        badgeLabel: 'Best · Staff / Carrier & Cloud Scale',
        headline: 'RPKI ROV + ASPA Route-Leak Defense + BGP EVPN & Automated Prefix Validation',
        architecture: 'Cryptographically sign all owned IP prefixes with RPKI ROAs, drop RPKI-Invalid routes at border routers, enforce max-prefix limits, and automate BGP route updates via GitOps + Batfish pre-deploy verification.',
        springImplementation: 'RPKI Routinator validators + IRR/RPKI strict import policies + Cilium BGP Control Plane for bare-metal K8s.',
        metricsAndSlo: 'Immune to global BGP hijacks & accidental route leaks · zero manual CLI fat-finger outages',
        whenToUse: 'ISPs, fintech exchanges, CDNs, and multi-region hybrid cloud networks.',
        tradeoff: 'Requires continuous RPKI ROA lifecycle management whenever reallocating subnets.',
      },
    ],
    advancedInternals: [
      {
        title: 'Why BGP Hold Timers (90s–180s) Are Too Slow Without BFD',
        mechanism:
          'If a fiber cut happens two hops away without dropping your local optical transceiver, BGP waits up to 3 minutes before declaring the peer dead. BFD sends lightweight UDP echo probes every 50–100ms to trigger instant BGP reconvergence.',
        impact: 'Cuts hybrid-cloud Direct Connect failover time from 180 seconds down to ~300 milliseconds.',
      },
    ],
    productionPitfalls: [
      {
        symptom: 'A single BGP config typo withdraws all routes and takes the entire company offline globally (even DNS!).',
        rootCause: 'Direct CLI edit on border routers without automated prefix-count guardrails or out-of-band management.',
        fix: 'Always enforce BGP max-prefix limits, test changes in Batfish/staging, and keep an independent out-of-band cellular/management plane.',
      },
    ],
  },
  'net-06-tcp-udp-quic': {
    updated2026Standard:
      '2026 Standard: HTTP/3 over QUIC (RFC 9000/9114) · BBRv3 Congestion Control · TLS 1.3 0-RTT & Post-Quantum ML-KEM-768 Key Exchange · MPTCP / QUIC Connection Migration.',
    goodBetterBest: [
      {
        tier: 'good',
        badgeLabel: 'Good · Standard HTTP/1.1 & HTTP/2',
        headline: 'TCP CUBIC + TLS 1.3 + HTTP/2 Multiplexing',
        architecture: 'Single TCP connection per origin multiplexing parallel HTTP/2 streams with standard Linux CUBIC congestion control.',
        springImplementation: 'Nginx / Envoy / ALB with HTTP/2 + TLS 1.3 + persistent keep-alive pools.',
        metricsAndSlo: 'Great on stable wired fiber · 1-RTT TLS 1.3 setup',
        whenToUse: 'Internal datacenter east-west RPCs and desktop enterprise apps.',
        tradeoff: 'On lossy 4G/5G mobile networks, 1 dropped TCP packet stalls ALL HTTP/2 streams (Head-of-Line blocking).',
      },
      {
        tier: 'better',
        badgeLabel: 'Better · Modern Mobile & Global Web',
        headline: 'HTTP/3 (QUIC) + BBRv3 Congestion Control + Connection Migration',
        architecture: 'Enable UDP/443 HTTP/3 (Alt-Svc header) at the edge so independent streams never HoL-block each other, users keep sessions alive walking from Wi-Fi to 5G (QUIC Connection ID), and BBRv3 maximizes throughput without bufferbloat.',
        springImplementation: 'CloudFront/Cloudflare/Envoy HTTP/3 + Linux net.ipv4.tcp_congestion_control=bbr.',
        metricsAndSlo: '25%–50% faster p95 page loads on lossy mobile networks · 0-RTT repeat connects',
        whenToUse: 'Consumer mobile apps, streaming video, global e-commerce, and real-time AI token streaming.',
        tradeoff: ' ~3%–5% corporate firewalls block UDP/443—browsers automatically fall back to HTTP/2 over TCP.',
      },
      {
        tier: 'best',
        badgeLabel: 'Best · Staff / High-Scale Realtime & AI Streaming',
        headline: 'Edge HTTP/3 QUIC + BBRv3 + Post-Quantum Hybrid TLS 1.3 (X25519MLKEM768) + gRPC/HTTP2 Origin',
        architecture: 'Terminate HTTP/3 + Post-Quantum Hybrid TLS 1.3 at global Anycast edge, use BBRv3 with ECN/L4S pacing, and bridge over warm HTTP/2/gRPC connection pools to backend microservices.',
        springImplementation: 'Envoy / Cloudflare edge with X25519MLKEM768 + HTTP/3 + tuned TCP initial cwnd & pacing.',
        metricsAndSlo: 'Harvest-now-decrypt-later quantum resistant · lowest achievable tail latency globally',
        whenToUse: 'Fintech, messaging, AI streaming assistants, and regulated global SaaS.',
        tradeoff: 'PQ key shares add ~1.2 KB to ClientHello; ensure middleboxes do not choke on multi-packet TLS ClientHello.',
      },
    ],
    advancedInternals: [
      {
        title: 'Why BBR Outperforms Loss-Based CUBIC on High-BDP WAN Links',
        mechanism:
          'CUBIC fills router buffers until packets drop (causing bufferbloat latency spikes) and then slashes its window by 30%. BBR directly models bottleneck bandwidth and minimum RTT, keeping queues nearly empty while sustaining full line rate even at 1% random loss.',
        impact: 'Often increases long-haul cross-ocean TCP throughput by 2x–10x while cutting p99 queueing delay.',
      },
    ],
    productionPitfalls: [
      {
        symptom: 'Microservices exhaust all 28,000 ephemeral ports in TIME_WAIT during high RPS bursts.',
        rootCause: 'Opening a brand-new TCP/TLS connection per HTTP call instead of reusing pooled keep-alive connections.',
        fix: 'Configure HTTP/2 or persistent HTTP/1.1 connection pooling in RestClient/OkHttp/Axios and tune tcp_tw_reuse.',
      },
    ],
  },
  'net-07-vpn-tunneling-ztna': {
    updated2026Standard:
      '2026 Standard: WireGuard Kernel Mesh (Tailscale/NetBird/Cilium) + Identity-Aware ZTNA (BeyondCorp / Cloudflare Access) + Post-Quantum PSK (Rosenpass) Replacing Legacy Concentrator VPNs.',
    goodBetterBest: [
      {
        tier: 'good',
        badgeLabel: 'Good · Legacy Remote Access',
        headline: 'Hub-and-Spoke IPsec / OpenVPN Concentrator',
        architecture: 'Remote employees tunnel into one central firewall VPN gateway to reach the private office/VPC subnet.',
        springImplementation: 'AWS Client VPN / OpenVPN Access Server with MFA + split tunneling for Zoom/SaaS.',
        metricsAndSlo: 'Familiar IT model · Works with legacy non-HTTP TCP apps',
        whenToUse: 'Small teams needing quick temporary access to private RDS/SSH hosts.',
        tradeoff: 'Single VPN bottleneck (hairpin latency), slow reconnects on Wi-Fi/5G switch, and overly broad L3 subnet trust.',
      },
      {
        tier: 'better',
        badgeLabel: 'Better · Modern Engineering Org',
        headline: 'WireGuard Peer-to-Peer Mesh + Short-Lived SSO Certificates',
        architecture: 'Zero-config kernel-space WireGuard mesh establishes direct encrypted peer-to-peer tunnels across NAT (STUN/DERP), authenticated via Okta/Google OIDC with 24-hour key expiry and device posture checks.',
        springImplementation: 'Tailscale / NetBird / Headscale with WireGuard ACL policies (tag:eng -> tag:staging:5432) + Kill Switch.',
        metricsAndSlo: '4x–6x faster throughput than OpenVPN · instant Wi-Fi->5G roaming · zero central hairpin bottleneck',
        whenToUse: 'Cloud-native engineering teams accessing Kubernetes clusters, private DBs, and multi-cloud VPCs.',
        tradeoff: 'Still requires client agent enrollment on developer endpoints.',
      },
      {
        tier: 'best',
        badgeLabel: 'Best · Staff / Zero-Trust Enterprise (ZTNA)',
        headline: 'Identity-Aware ZTNA Per-App Proxy + Post-Quantum WireGuard/mTLS + Just-In-Time (JIT) Access',
        architecture: 'Eliminate broad network-layer VPN access altogether. Every internal web app, SSH host, and DB requires per-request SSO + hardware FIDO2/WebAuthn + healthy EDR device posture + time-boxed 2-hour JIT approval; server-to-server uses SPIFFE/SPIRE mTLS + PQ-hardened WireGuard.',
        springImplementation: 'Google IAP / Cloudflare Access / Teleport / Boundary + SPIFFE mTLS + Rosenpass PQ WireGuard PSK rotation.',
        metricsAndSlo: 'Zero implicit lateral movement · full per-query SQL/SSH session audit recording · quantum-resilient tunnels',
        whenToUse: 'Fintech, banks, defense, healthcare, and high-security enterprises.',
        tradeoff: 'Requires inventorying internal apps and migrating legacy fixed-IP scripts to identity-aware proxies.',
      },
    ],
    advancedInternals: [
      {
        title: 'WireGuard Cryptokey Routing & Silent Stealth Mode',
        mechanism:
          'WireGuard runs in ~4,000 lines of Linux kernel code using ChaCha20-Poly1305 & Curve25519. Unauthenticated UDP packets receive ZERO response (stealth drop), eliminating port-scan fingerprinting and pre-auth CVEs that plague legacy SSL VPN appliances.',
        impact: 'Cuts attack surface by 99% compared to 400,000-line legacy SSL/IPsec VPN firewalls.',
      },
    ],
    productionPitfalls: [
      {
        symptom: 'VPN connected, yet internal *.corp.internal DNS names fail or leak to public ISP DNS.',
        rootCause: 'Split-DNS resolver order sends corporate domains to public 8.8.8.8 instead of the tunnel DNS forwarder (DNS Leak).',
        fix: 'Configure strict Split-DNS domains (corp.internal -> 10.0.0.2) and block non-tunnel UDP/53 on firewall kill switch.',
      },
    ],
  },
  'net-08-protocols-firewalls': {
    updated2026Standard:
      '2026 Standard: Encrypted DNS (DoH / DoT / DoQ + DNSSEC) · eBPF L7 Microsegmentation (Cilium) · Automatic SPIFFE mTLS · Anycast L3/L4/L7 DDoS & Bot Mitigation.',
    goodBetterBest: [
      {
        tier: 'good',
        badgeLabel: 'Good · Perimeter Defense',
        headline: 'Cloud Security Groups + Basic Managed WAF',
        architecture: 'Default-deny inbound Security Groups (only 443 public), private DB subnets, and OWASP Top-10 managed WAF rules on the ALB.',
        springImplementation: 'AWS Security Groups + AWS WAF Core Rule Set + HTTPS/TLS 1.3.',
        metricsAndSlo: 'Blocks trivial SQLi/XSS scans and accidental public DB exposure',
        whenToUse: 'Standard SaaS apps and early production deployments.',
        tradeoff: 'Flat east-west trust inside the VPC—if one web pod is compromised, it can reach every internal microservice.',
      },
      {
        tier: 'better',
        badgeLabel: 'Better · Defense-in-Depth Production',
        headline: 'Anycast DDoS Scrubbing + Adaptive Rate Limiting + Kubernetes NetworkPolicies + DNSSEC',
        architecture: 'Anycast edge absorbs volumetric SYN/UDP floods before they hit your VPC; per-IP/per-JWT WAF rate limits protect expensive API/LLM routes; Kubernetes NetworkPolicies enforce default-deny east-west pod isolation.',
        springImplementation: 'Cloudflare/Cloud Armor + DNSSEC + nftables/Cilium L3/L4 NetworkPolicy + SYN Cookies.',
        metricsAndSlo: 'Survives multi-Tbps L3/L4 floods & credential-stuffing spikes · contains pod compromises',
        whenToUse: 'Public high-traffic e-commerce, fintech, and AI APIs.',
        tradeoff: 'Requires maintaining explicit egress/ingress allowlists as microservices evolve.',
      },
      {
        tier: 'best',
        badgeLabel: 'Best · Staff / Zero-Trust Production',
        headline: 'eBPF L7 Identity Firewall + Automatic mTLS (SPIFFE) + Encrypted DNS (DoH/DoQ) + Behavioral Bot Defense',
        architecture: 'Every east-west call is mutually authenticated with auto-rotated 1-hour SPIFFE X.509 certificates; Cilium eBPF enforces L7 rules ("checkout-svc may ONLY call POST /v1/charge on payments-svc"); edge WAF uses JA4 TLS fingerprinting & ML bot scoring.',
        springImplementation: 'Cilium L7 CiliumNetworkPolicy + Istio Ambient / SPIRE mTLS + DNSSEC + DoH/DoT + JA4 adaptive edge WAF.',
        metricsAndSlo: 'Cryptographic zero-trust across every packet · stops HTTP/2 Rapid Reset & credential-stuffing bots cleanly',
        whenToUse: 'Banks, payment switches (UPI/SEPA/FedNow), exchanges, and hyperscale multi-tenant clouds.',
        tradeoff: 'Requires platform engineering investment in service-mesh observability and cert rotation monitoring.',
      },
    ],
    advancedInternals: [
      {
        title: 'HTTP/2 Rapid Reset & L7 Flood Mitigation',
        mechanism:
          'Modern L7 DDoS attacks open valid TLS connections and fire millions of stream-reset frames per second (bypassing naive L4 SYN cookies). Edge proxies mitigate this with per-connection stream-reset velocity budgets and JA4 TLS client fingerprinting.',
        impact: 'Keeps origin CPUs idle even during 100M+ RPS application-layer DDoS attacks.',
      },
    ],
    productionPitfalls: [
      {
        symptom: 'Default-deny egress firewall accidentally breaks TLS cert revocation checks, DNS, or AWS STS calls.',
        rootCause: 'Strict outbound firewall blocked UDP/TCP 53, VPC endpoints, or 169.254.169.254 IMDSv2 metadata.',
        fix: 'Roll out new NetworkPolicies in Audit/Dry-Run mode first (Hubble / VPC Flow Logs) to verify legitimate dependencies before enforcing.',
      },
    ],
  },
};
